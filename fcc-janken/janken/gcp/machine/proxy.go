package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/ethereum/go-ethereum/accounts"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/flare-foundation/fcc-node/pkg/fdc"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/go-flare-common/pkg/abicoder"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/machinemanager"
	"github.com/flare-foundation/go-flare-common/pkg/signing"
	"github.com/flare-foundation/go-flare-common/pkg/tee/structs/fdc2"
)

// 応答の形、署名の検証、証明の組み立ては fce-tooling v0.0.3（MIT）の
// internal/machine に合わせている。

const (
	maxBody      = 32 << 20
	pollInterval = 2 * time.Second
	// statusDeclined は、データプロバイダーが断ったときに tee-proxy が返す印。
	statusDeclined = 255
)

var errNotFound = errors.New("まだ結果がありません")

// proxy は tee-proxy の公開 API。
type proxy struct {
	url    string
	client *http.Client
	poll   time.Duration
}

func newProxy(url string) proxy {
	return proxy{url: strings.TrimRight(url, "/"), client: &http.Client{Timeout: 30 * time.Second}, poll: pollInterval}
}

func (p proxy) do(ctx context.Context, method, path, apiKey string, body []byte, out any) error {
	req, err := http.NewRequestWithContext(ctx, method, p.url+path, bytes.NewReader(body))
	if err != nil {
		return err
	}
	if apiKey != "" {
		req.Header.Set("X-Api-Key", apiKey)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := p.client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close() //nolint:errcheck // 読み終えた後の失敗は結果に影響しない
	b, err := io.ReadAll(io.LimitReader(resp.Body, maxBody))
	if err != nil {
		return err
	}
	switch resp.StatusCode {
	case http.StatusOK:
		return json.Unmarshal(b, out)
	case http.StatusNotFound:
		return errNotFound
	default:
		return fmt.Errorf("%s %s: %s: %.200s", method, path, resp.Status, bytes.TrimSpace(b))
	}
}

// info はマシンの公開鍵や状態。TEE と tee-proxy が署名している。
func (p proxy) info(ctx context.Context) (*types.SignedTeeInfoResponse, error) {
	info := new(types.SignedTeeInfoResponse)
	if err := p.do(ctx, http.MethodGet, "/info", "", nil, info); err != nil {
		return nil, fmt.Errorf("%s/info: %w", p.url, err)
	}
	return info, nil
}

// wait は、TEE が署名した最終結果を待つ。
func (p proxy) wait(ctx context.Context, id common.Hash, tag types.SubmissionTag, chainID uint64, tee common.Address, deadline time.Time) ([]byte, error) {
	var last error
	for {
		r := new(types.ActionResponse)
		err := p.do(ctx, http.MethodGet, "/action/result/"+id.Hex()+"?submissionTag="+string(tag), "", nil, r)
		switch {
		case err != nil:
			last = err // 404 は準備中、ほかの失敗も一時的なことがある
		case r.Result.Status == statusDeclined && len(r.Signature) == 0:
			return nil, fmt.Errorf("データプロバイダーが %s を断りました", id)
		default:
			if err := verify(r, id, tag, chainID, tee); err != nil {
				return nil, err
			}
			switch r.Result.Status {
			case 1:
				return r.Result.Data, nil
			case 0:
				return nil, fmt.Errorf("TEE が失敗を返しました: %s", r.Result.Log)
			}
			last = fmt.Errorf("処理中（status %d）", r.Result.Status)
		}
		if time.Now().After(deadline) {
			return nil, fmt.Errorf("%s の結果が時間内に届きません: %w", id, last)
		}
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(p.poll):
		}
	}
}

// ask は Direct Action を送り、結果のデータを返す。
func (p proxy) ask(ctx context.Context, apiKey, opType, opCommand string, message []byte, chainID uint64, tee common.Address, timeout time.Duration) ([]byte, error) {
	t, err := bytes32(opType)
	if err != nil {
		return nil, err
	}
	c, err := bytes32(opCommand)
	if err != nil {
		return nil, err
	}
	body, err := json.Marshal(types.DirectInstruction{OPType: t, OPCommand: c, Message: message})
	if err != nil {
		return nil, err
	}
	var a types.Action
	if err := p.do(ctx, http.MethodPost, "/direct", apiKey, body, &a); err != nil {
		return nil, fmt.Errorf("%s を送れません: %w", opCommand, err)
	}
	return p.wait(ctx, a.Data.ID, types.Submit, chainID, tee, time.Now().Add(timeout))
}

func bytes32(s string) (common.Hash, error) {
	var h common.Hash
	if s == "" || len(s) > len(h) {
		return h, fmt.Errorf("%q は 1〜32 バイトではありません", s)
	}
	copy(h[:], s)
	return h, nil
}

// signer は、fcc-node と fcc-proxy の署名から署名者を復元する。
func signer(prefix signing.Prefix, chainID uint64, dataHash common.Hash, sig []byte) (common.Address, error) {
	h, err := signing.NewPayload(prefix, chainID, dataHash).Hash()
	if err != nil {
		return common.Address{}, err
	}
	pub, err := crypto.SigToPub(accounts.TextHash(h[:]), sig)
	if err != nil {
		return common.Address{}, err
	}
	return crypto.PubkeyToAddress(*pub), nil
}

// verify は、頼んだものへの答えであることと、tee の署名であることを確かめる。
func verify(r *types.ActionResponse, id common.Hash, tag types.SubmissionTag, chainID uint64, tee common.Address) error {
	if r.Result.ID != id || r.Result.SubmissionTag != tag {
		return fmt.Errorf("%s を頼みましたが、%s の結果が返りました", id, r.Result.ID)
	}
	got, err := signer(signing.TEEActionResult, chainID, common.BytesToHash(r.Result.Hash()), r.Signature)
	if err != nil {
		return fmt.Errorf("結果の署名: %w", err)
	}
	if got != tee {
		return fmt.Errorf("結果の署名者が TEE %s ではありません（%s）", tee, got)
	}
	return nil
}

func teeID(k types.PublicKey) (common.Address, error) {
	pub, err := crypto.UnmarshalPubkey(append([]byte{4}, append(k.X[:], k.Y[:]...)...))
	if err != nil {
		return common.Address{}, fmt.Errorf("TEE の公開鍵: %w", err)
	}
	return crypto.PubkeyToAddress(*pub), nil
}

// proxyID は tee-proxy の ID（/info に署名した鍵のアドレス）。
func proxyID(info *types.SignedTeeInfoResponse) (common.Address, error) {
	h, err := info.TeeInfo.Hash()
	if err != nil {
		return common.Address{}, err
	}
	a, err := signer(signing.ProxyTeeInfo, info.TeeInfo.ChainID, common.BytesToHash(h), info.ProxySignature)
	if err != nil {
		return common.Address{}, fmt.Errorf("tee-proxy の署名: %w", err)
	}
	return a, nil
}

// registration は /info から、コントラクトの register に渡す値を作る。
func registration(info *types.SignedTeeInfoResponse) (machinemanager.IMachineManagerTeeMachineData, machinemanager.Signature, error) {
	m := info.MachineData
	data := machinemanager.IMachineManagerTeeMachineData{
		ExtensionId:    m.ExtensionID.Big(),
		InitialOwner:   m.InitialOwner,
		CodeHash:       m.CodeHash,
		Platform:       m.Platform,
		PublicKey:      machinemanager.PublicKey{X: m.PublicKey.X, Y: m.PublicKey.Y},
		GovernanceHash: m.GovernanceHash,
	}
	s := info.DataSignature
	if len(s) != 65 || s[64] > 1 {
		return data, machinemanager.Signature{}, fmt.Errorf("マシン情報の署名の形が違います: %s", s)
	}
	// fcc-node の V は 0 か 1、コントラクトが受け取る V は 27 か 28
	return data, machinemanager.Signature{V: s[64] + 27, R: [32]byte(s[:32]), S: [32]byte(s[32:64])}, nil
}

// proof は、稼働確認の結果から toProduction に渡す証明を作る。
func proof(result []byte) (machinemanager.ITeeAvailabilityCheckProof, error) {
	var out machinemanager.ITeeAvailabilityCheckProof
	var pr fdc.ProveResponse
	if err := json.Unmarshal(result, &pr); err != nil {
		return out, fmt.Errorf("稼働確認の結果: %w", err)
	}
	header, err := fdc.DecodeResponse(pr.ResponseHeader)
	if err != nil {
		return out, fmt.Errorf("稼働確認のヘッダー: %w", err)
	}
	args := fdc2.AttestationTypeArguments[fdc2.AvailabilityCheck]
	var req fdc2.ITeeAvailabilityCheckRequestBody
	if err := abicoder.DecodeTo(args.Request, pr.RequestBody, &req); err != nil {
		return out, fmt.Errorf("稼働確認の要求: %w", err)
	}
	var resp fdc2.ITeeAvailabilityCheckResponseBody
	if err := abicoder.DecodeTo(args.Response, pr.ResponseBody, &resp); err != nil {
		return out, fmt.Errorf("稼働確認の応答: %w", err)
	}
	return machinemanager.ITeeAvailabilityCheckProof{
		Signatures:  machinemanager.IFdc2VerificationFdc2Signatures{SigningPolicySignatures: pr.DataProviderSignatures},
		Header:      machinemanager.IFdc2HubFdc2ResponseHeader(header),
		RequestBody: machinemanager.ITeeAvailabilityCheckRequestBody(req),
		ResponseBody: machinemanager.ITeeAvailabilityCheckResponseBody{
			Status:                 resp.Status,
			TeeTimestamp:           resp.TeeTimestamp,
			CodeHash:               resp.CodeHash,
			Platform:               resp.Platform,
			InitialSigningPolicyId: resp.InitialSigningPolicyId,
			LastSigningPolicyId:    resp.LastSigningPolicyId,
			State:                  machinemanager.ITeeAvailabilityCheckTeeState(resp.State),
		},
	}, nil
}
