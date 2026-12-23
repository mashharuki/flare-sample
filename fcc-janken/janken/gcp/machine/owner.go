package main

import (
	"bytes"
	"context"
	"crypto/ecdsa"
	"errors"
	"fmt"
	"math/big"
	"os"
	"slices"
	"time"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/accounts/keystore"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/common/hexutil"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
	"github.com/ethereum/go-ethereum/rpc"
	teetypes "github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/contractregistry"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/fdc2/fdc2requestfeeconfigurations"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/system"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/machinemanager"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/operationfees"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/verification"
	"github.com/flare-foundation/go-flare-common/pkg/tee/op"
)

// platform は、公式の Terraform が作る AMD SEV の Confidential Space。
const platform = "GCP_AMD_SEV"

// マシンの状態（MachineManager が返す番号）
const (
	statusNone        = 0
	statusInitialized = 1
	statusProduction  = 2
	statusPaused      = 4
)

var flareContractsRegistry = common.HexToAddress("0xaD67FE66660Fb8dFE9d6b1b4240d8650e30F6019")

// owner は、マシンの所有者としてチェーンを操作する。
type owner struct {
	rec    *record
	client *ethclient.Client
	key    *ecdsa.PrivateKey
	addr   common.Address
	mm     *machinemanager.MachineManager
	v      *verification.Verification
	// confirm は confirmAvailability 用。証明の Go の型が mm と v で別なので、ABI から直接呼ぶ。
	confirm *bind.BoundContract
}

func newOwner(ctx context.Context, rec *record, keystorePath, passwordPath string) (*owner, error) {
	enc, err := os.ReadFile(keystorePath) //nolint:gosec // 利用者が指定したファイル
	if err != nil {
		return nil, err
	}
	pw, err := os.ReadFile(passwordPath) //nolint:gosec // 利用者が指定したファイル
	if err != nil {
		return nil, err
	}
	k, err := keystore.DecryptKey(enc, string(bytes.TrimSpace(pw)))
	if err != nil {
		return nil, err
	}
	client, err := ethclient.DialContext(ctx, coston2RPC)
	if err != nil {
		return nil, err
	}
	o := &owner{rec: rec, client: client, key: k.PrivateKey, addr: crypto.PubkeyToAddress(k.PrivateKey.PublicKey)}
	id, err := client.ChainID(ctx)
	if err == nil && id.Uint64() != rec.ChainID {
		err = fmt.Errorf("RPC のチェーンが違います（%s）", id)
	}
	if err == nil {
		o.mm, err = machinemanager.NewMachineManager(rec.FlareTeeManager, client)
	}
	if err == nil {
		o.v, err = verification.NewVerification(rec.FlareTeeManager, client)
	}
	if err == nil {
		var a *abi.ABI
		if a, err = verification.VerificationMetaData.GetAbi(); err == nil {
			o.confirm = bind.NewBoundContract(rec.FlareTeeManager, *a, client, client, client)
		}
	}
	if err != nil {
		client.Close()
		return nil, err
	}
	return o, nil
}

// checkMachine は、登録してよい本物の TEE かを、送金の前に確かめる。
func (r *record) checkMachine(info *teetypes.SignedTeeInfoResponse, sender common.Address) error {
	m := info.MachineData
	want, err := bytes32(platform)
	if err != nil {
		return err
	}
	allowed := false
	for _, v := range r.Versions {
		allowed = allowed || v.CodeHash == m.CodeHash && slices.Contains(v.Platforms, platform)
	}
	switch {
	case m.Platform != want:
		return fmt.Errorf("プラットフォームが %s ではありません（%q）。テスト用のマシンです", platform, bytes.TrimRight(m.Platform[:], "\x00"))
	case !allowed:
		return fmt.Errorf("コードハッシュ %s は %s で許可されていません。fce.sh add-version -platform %s を先に実行し、同じイメージを push してください", m.CodeHash, platform, platform)
	case m.ExtensionID.Big().Cmp(new(big.Int).SetUint64(r.ExtensionID)) != 0:
		return fmt.Errorf("拡張の ID が違います（%s）", m.ExtensionID.Big())
	case m.InitialOwner != sender:
		return fmt.Errorf("マシンの所有者は %s ですが、.env の鍵は %s です", m.InitialOwner, sender)
	}
	return nil
}

func (o *owner) call(ctx context.Context) *bind.CallOpts {
	return &bind.CallOpts{Context: ctx, From: o.addr}
}

// status はマシンの状態。未登録なら statusNone を返す。
func (o *owner) status(ctx context.Context, tee common.Address) (uint8, error) {
	s, err := o.mm.GetTeeMachineStatus(o.call(ctx), tee)
	if isTeeNotFound(err) {
		return statusNone, nil
	}
	return s, err
}

// isTeeNotFound は、未登録の TEE について聞いたときの revert（TeeNotFound()）かどうか。
func isTeeNotFound(err error) bool {
	var de rpc.DataError
	if !errors.As(err, &de) {
		return false
	}
	data, ok := de.ErrorData().(string)
	return ok && data == hexutil.Encode(crypto.Keccak256([]byte("TeeNotFound()"))[:4])
}

// send はトランザクションを1つ送り、成功するまで待つ。
func (o *owner) send(ctx context.Context, what string, value *big.Int, tx func(*bind.TransactOpts) (*types.Transaction, error)) (*types.Receipt, error) {
	opts, err := bind.NewKeyedTransactorWithChainID(o.key, new(big.Int).SetUint64(o.rec.ChainID))
	if err != nil {
		return nil, err
	}
	opts.Context, opts.Value = ctx, value
	t, err := tx(opts)
	if err != nil {
		return nil, fmt.Errorf("%s: %w", what, err)
	}
	r, err := bind.WaitMinedHash(ctx, o.client, t.Hash())
	if err != nil {
		return nil, fmt.Errorf("%s: %w", what, err)
	}
	if r.Status != types.ReceiptStatusSuccessful {
		return nil, fmt.Errorf("%s: トランザクション %s が失敗しました", what, t.Hash())
	}
	fmt.Printf("ok  %s: https://coston2-explorer.flare.network/tx/%s\n", what, t.Hash())
	return r, nil
}

func (o *owner) fee(ctx context.Context, t op.Type, c op.Command, tee common.Address) (*big.Int, error) {
	f, err := operationfees.NewOperationFeesCaller(o.rec.FlareTeeManager, o.client)
	if err != nil {
		return nil, err
	}
	return f.CalculateFeeByTeeIds(o.call(ctx), t.Hash(), c.Hash(), []common.Address{tee})
}

// instruction は、レシートに含まれる TEE への指示と、その時刻。
func (o *owner) instruction(ctx context.Context, r *types.Receipt) (*machinemanager.MachineManagerTeeInstructionsSent, time.Time, error) {
	for _, l := range r.Logs {
		if l.Address != o.rec.FlareTeeManager {
			continue
		}
		e, err := o.mm.ParseTeeInstructionsSent(*l)
		if err != nil {
			continue
		}
		h, err := o.client.HeaderByHash(ctx, r.BlockHash)
		if err != nil {
			return nil, time.Time{}, err
		}
		return e, time.Unix(int64(h.Time), 0), nil //nolint:gosec // ブロック時刻は int64 に収まる
	}
	return nil, time.Time{}, fmt.Errorf("%s に TEE への指示がありません", r.TxHash)
}

// currentInfo は、マシンが今の署名ポリシーに追いつくまで待って /info を返す。
// 古いままだと、データプロバイダーの署名を確かめられない。
func (o *owner) currentInfo(ctx context.Context, p proxy) (*teetypes.SignedTeeInfoResponse, error) {
	addr, err := o.lookup(ctx, "FlareSystemsManager")
	if err != nil {
		return nil, err
	}
	fsm, err := system.NewFlareSystemsManagerCaller(addr, o.client)
	if err != nil {
		return nil, err
	}
	deadline := time.Now().Add(10 * time.Minute)
	for {
		epoch, err := fsm.GetCurrentRewardEpochId(o.call(ctx))
		if err != nil {
			return nil, err
		}
		info, err := p.info(ctx)
		if err == nil && uint64(info.TeeInfo.LastSigningPolicyID) >= epoch.Uint64() {
			return info, nil
		}
		if err == nil {
			err = fmt.Errorf("マシンの署名ポリシーは %d、チェーンの報酬エポックは %s です", info.TeeInfo.LastSigningPolicyID, epoch)
		}
		if time.Now().After(deadline) {
			return nil, err
		}
		fmt.Println("待機中:", err)
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(15 * time.Second):
		}
	}
}

func (o *owner) lookup(ctx context.Context, name string) (common.Address, error) {
	reg, err := contractregistry.NewContractRegistryCaller(flareContractsRegistry, o.client)
	if err != nil {
		return common.Address{}, err
	}
	return reg.GetContractAddressByName(o.call(ctx), name)
}

// register はマシンを登録し、稼働確認を経て、本番（production）にする。
// すでに本番なら、報酬エポック1つ分（6時間）で切れる稼働確認を更新する。
func (o *owner) register(ctx context.Context, p proxy) error {
	info, err := o.currentInfo(ctx, p)
	if err != nil {
		return err
	}
	if err := o.rec.checkMachine(info, o.addr); err != nil {
		return err
	}
	tee, err := teeID(info.MachineData.PublicKey)
	if err != nil {
		return err
	}
	status, err := o.status(ctx, tee)
	if err != nil {
		return err
	}
	fmt.Printf("TEE %s（%s）\n", tee, platform)

	attestFee, err := o.fee(ctx, op.Reg, op.TEEAttestation, tee)
	if err != nil {
		return err
	}
	var r *types.Receipt
	switch status {
	case statusNone:
		data, sig, err := registration(info)
		if err != nil {
			return err
		}
		px, err := proxyID(info)
		if err != nil {
			return err
		}
		r, err = o.send(ctx, "マシンを登録", attestFee, func(t *bind.TransactOpts) (*types.Transaction, error) {
			return o.mm.Register(t, data, sig, px, p.url, o.addr)
		})
		if err != nil {
			return err
		}
	case statusInitialized, statusPaused, statusProduction:
		// 途中で止まった登録、停止したマシン、確認の更新。認証からやり直す。
		r, err = o.send(ctx, "認証を要求", attestFee, func(t *bind.TransactOpts) (*types.Transaction, error) {
			return o.v.RequestTeeAttestation(t, tee, o.addr)
		})
		if err != nil {
			return err
		}
	default:
		return fmt.Errorf("この状態のマシンは登録できません（status %d）", status)
	}

	attestation, at, err := o.instruction(ctx, r)
	if err != nil {
		return err
	}
	settings, err := o.v.GetSettings(o.call(ctx))
	if err != nil {
		return err
	}
	validity := time.Duration(settings.ChallengeValidityDurationSeconds.Int64()) * time.Second

	// データプロバイダーが指示をマシンに届け、Confidential Space が認証する。
	if _, err := p.wait(ctx, attestation.InstructionId, teetypes.Threshold, o.rec.ChainID, tee, at.Add(validity/2)); err != nil {
		return fmt.Errorf("認証: %w", err)
	}
	fmt.Println("ok  マシンが認証に応じました")

	pr, err := o.availability(ctx, tee, attestation.InstructionId, at.Add(validity-30*time.Second))
	if err != nil {
		return fmt.Errorf("稼働確認: %w", err)
	}
	if status == statusProduction {
		_, err = o.send(ctx, "稼働確認を更新", nil, func(t *bind.TransactOpts) (*types.Transaction, error) {
			return o.confirm.Transact(t, "confirmAvailability", pr)
		})
		return err
	}
	_, err = o.send(ctx, "本番に切り替え", nil, func(t *bind.TransactOpts) (*types.Transaction, error) {
		return o.mm.ToProduction(t, pr)
	})
	return err
}

// availability は、稼働中の拡張 0 のマシンに確認を頼み、その証明を返す。
func (o *owner) availability(ctx context.Context, tee common.Address, attestation common.Hash, deadline time.Time) (machinemanager.ITeeAvailabilityCheckProof, error) {
	var none machinemanager.ITeeAvailabilityCheckProof
	active, err := o.mm.GetActiveTeeMachines(o.call(ctx), new(big.Int))
	if err != nil {
		return none, err
	}
	if len(active.TeeIds) == 0 {
		return none, errors.New("確認を頼める拡張 0 のマシンがありません")
	}
	checker := active.TeeIds[time.Now().UnixNano()%int64(len(active.TeeIds))]

	fee, err := o.availabilityFee(ctx, checker)
	if err != nil {
		return none, err
	}
	r, err := o.send(ctx, "稼働確認を要求", fee, func(t *bind.TransactOpts) (*types.Transaction, error) {
		return o.v.RequestAvailabilityCheckAttestation(t, tee, attestation, checker, o.addr, o.addr)
	})
	if err != nil {
		return none, err
	}
	e, _, err := o.instruction(ctx, r)
	if err != nil {
		return none, err
	}
	if len(e.TeeMachines) != 1 {
		return none, fmt.Errorf("確認が %d 台に送られました", len(e.TeeMachines))
	}
	m := e.TeeMachines[0]
	data, err := newProxy(m.Url).wait(ctx, e.InstructionId, teetypes.Threshold, o.rec.ChainID, m.TeeId, deadline)
	if err != nil {
		return none, err
	}
	pr, err := proof(data)
	if err != nil {
		return none, err
	}
	if pr.RequestBody.TeeId != tee || pr.ResponseBody.Status != 0 {
		return none, fmt.Errorf("マシンは正常と判定されませんでした（TEE %s、status %d）", pr.RequestBody.TeeId, pr.ResponseBody.Status)
	}
	return pr, nil
}

func (o *owner) availabilityFee(ctx context.Context, checker common.Address) (*big.Int, error) {
	addr, err := o.lookup(ctx, "Fdc2RequestFeeConfigurations")
	if err != nil {
		return nil, err
	}
	fc, err := fdc2requestfeeconfigurations.NewFdc2RequestFeeConfigurationsCaller(addr, o.client)
	if err != nil {
		return nil, err
	}
	typ, err := bytes32("TeeAvailabilityCheck")
	if err != nil {
		return nil, err
	}
	src, err := bytes32("TEE")
	if err != nil {
		return nil, err
	}
	request, err := fc.GetTypeAndSourceFee(o.call(ctx), typ, src)
	if err != nil {
		return nil, err
	}
	prove, err := o.fee(ctx, op.FDC2, op.Prove, checker)
	if err != nil {
		return nil, err
	}
	return new(big.Int).Add(request, prove), nil
}

// pause はマシンを停止する。VM を消す前に呼ぶ。
func (o *owner) pause(ctx context.Context, p proxy) error {
	info, err := p.info(ctx)
	if err != nil {
		return err
	}
	tee, err := teeID(info.MachineData.PublicKey)
	if err != nil {
		return err
	}
	status, err := o.status(ctx, tee)
	if err != nil {
		return err
	}
	if status != statusProduction {
		fmt.Printf("ok  TEE %s は本番ではないので、停止は不要です（status %d）\n", tee, status)
		return nil
	}
	_, err = o.send(ctx, "マシンを停止", nil, func(t *bind.TransactOpts) (*types.Transaction, error) {
		return o.mm.Pause(t, tee)
	})
	return err
}
