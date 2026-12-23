package main

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/ethereum/go-ethereum/accounts"
	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/common/hexutil"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/machinemanager"
	"github.com/flare-foundation/go-flare-common/pkg/contracts/tee/verification"
	"github.com/flare-foundation/go-flare-common/pkg/signing"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// testdata は fce-tooling v0.0.3（MIT）の internal/machine/testdata のコピー。
// Coston2 で実際に使われた /info、稼働確認の結果、トランザクションのデータ。
var (
	tee66988   = common.HexToAddress("0xd33948e8401cf5F49C12529e9b9C6E62557A11b8")
	proxy66988 = common.HexToAddress("0x2a3091e070E5DFa41c4f1a99BfcF77adC6b04B9D")
	checker    = common.HexToAddress("0x6f489B4954c65d9EA657ef373C0f4f87652BDA11")
)

func readJSON[T any](t *testing.T, name string) *T {
	t.Helper()
	b, err := os.ReadFile("testdata/" + name)
	require.NoError(t, err)
	v := new(T)
	require.NoError(t, json.Unmarshal(b, v))
	return v
}

func method(t *testing.T, md interface{ GetAbi() (*abi.ABI, error) }, name, file string) (*abi.ABI, []byte) {
	t.Helper()
	b, err := os.ReadFile("testdata/" + file)
	require.NoError(t, err)
	want, err := hexutil.Decode(strings.TrimSpace(string(b)))
	require.NoError(t, err)
	a, err := md.GetAbi()
	require.NoError(t, err)
	require.Equal(t, a.Methods[name].ID, want[:4])
	return a, want
}

// 実際に成功した register と同じデータになる。
func TestRegistrationMatchesChain(t *testing.T) {
	t.Parallel()
	info := readJSON[types.SignedTeeInfoResponse](t, "info-66988.json")
	id, err := teeID(info.MachineData.PublicKey)
	require.NoError(t, err)
	assert.Equal(t, tee66988, id)
	px, err := proxyID(info)
	require.NoError(t, err)
	assert.Equal(t, proxy66988, px)

	data, sig, err := registration(info)
	require.NoError(t, err)
	a, want := method(t, machinemanager.MachineManagerMetaData, "register", "register-66988.hex")
	args, err := a.Methods["register"].Inputs.Unpack(want[4:])
	require.NoError(t, err)
	got, err := a.Pack("register", data, sig, px, args[3], args[4])
	require.NoError(t, err)
	assert.Equal(t, want, got)

	info.DataSignature = info.DataSignature[:64]
	_, _, err = registration(info)
	require.Error(t, err)
}

// 実際に使われた稼働確認の証明と同じデータになる。
func TestProofMatchesChain(t *testing.T) {
	t.Parallel()
	r := readJSON[types.ActionResponse](t, "avail-result.json")
	require.NoError(t, verify(r, r.Result.ID, types.Threshold, 114, checker))
	require.Error(t, verify(r, r.Result.ID, types.Threshold, 114, tee66988), "別の TEE")
	require.Error(t, verify(r, r.Result.ID, types.Threshold, 14, checker), "別のチェーン")
	require.Error(t, verify(r, common.Hash{1}, types.Threshold, 114, checker), "別の要求")

	p, err := proof(r.Result.Data)
	require.NoError(t, err)
	a, want := method(t, verification.VerificationMetaData, "confirmAvailability", "confirm-availability.hex")
	got, err := a.Pack("confirmAvailability", p)
	require.NoError(t, err)
	assert.Equal(t, want, got)

	_, err = proof([]byte(`{"responseHeader":"0x01"}`))
	require.Error(t, err)
}

func TestCheckMachine(t *testing.T) {
	t.Parallel()
	hash, sender := common.Hash{7}, common.Address{8}
	sev, err := bytes32(platform)
	require.NoError(t, err)
	test, err := bytes32("TEST_PLATFORM")
	require.NoError(t, err)

	var rec record
	require.NoError(t, json.Unmarshal([]byte(`{"extensionId":67495,"versions":[
		{"codeHash":"0x0900000000000000000000000000000000000000000000000000000000000000","platforms":["TEST_PLATFORM"]},
		{"codeHash":"`+hash.Hex()+`","platforms":["GCP_AMD_SEV"]}]}`), &rec))

	good := types.MachineData{Platform: sev, CodeHash: hash, InitialOwner: sender, ExtensionID: common.BigToHash(common.Big1)}
	good.ExtensionID = common.HexToHash("0x107a7")
	check := func(change func(*types.MachineData)) error {
		m := good
		change(&m)
		return rec.checkMachine(&types.SignedTeeInfoResponse{MachineData: m}, sender)
	}
	require.NoError(t, check(func(*types.MachineData) {}))
	require.ErrorContains(t, check(func(m *types.MachineData) { m.Platform = test }), "テスト用")
	require.ErrorContains(t, check(func(m *types.MachineData) { m.CodeHash = common.Hash{9} }), "許可されていません")
	require.ErrorContains(t, check(func(m *types.MachineData) { m.ExtensionID = common.Hash{} }), "拡張")
	require.ErrorContains(t, check(func(m *types.MachineData) { m.InitialOwner = common.Address{} }), "所有者")
}

type revert string

func (revert) Error() string    { return "execution reverted" }
func (r revert) ErrorData() any { return string(r) }

// 未登録の TEE は「未登録」と扱い、ほかの revert は失敗のままにする。
func TestIsTeeNotFound(t *testing.T) {
	t.Parallel()
	assert.True(t, isTeeNotFound(revert("0xceb05b68"))) // Coston2 が返した値
	assert.False(t, isTeeNotFound(revert("0x12345678")))
	assert.False(t, isTeeNotFound(errors.New("接続できません")))
	assert.False(t, isTeeNotFound(nil))
}

// 手の送信: API キーを付けて送り、TEE の署名がない結果は受け取らない。
func TestAsk(t *testing.T) {
	t.Parallel()
	key, err := crypto.GenerateKey()
	require.NoError(t, err)
	tee := crypto.PubkeyToAddress(key.PublicKey)
	id := common.Hash{1, 2, 3}

	polls := 0
	mux := http.NewServeMux()
	mux.HandleFunc("POST /direct", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Api-Key") != "k" {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		var d types.DirectInstruction
		assert.NoError(t, json.NewDecoder(r.Body).Decode(&d))
		assert.Equal(t, []byte{0xab}, []byte(d.Message))
		var a types.Action
		a.Data.ID = id
		assert.NoError(t, json.NewEncoder(w).Encode(a))
	})
	mux.HandleFunc("GET /action/result/{id}", func(w http.ResponseWriter, r *http.Request) {
		if polls++; polls == 1 {
			http.NotFound(w, r)
			return
		}
		res := types.ActionResponse{Result: types.ActionResult{ID: id, SubmissionTag: types.Submit, Status: 1, Data: []byte{0xcd}}}
		h, err := signing.NewPayload(signing.TEEActionResult, 114, common.BytesToHash(res.Result.Hash())).Hash()
		assert.NoError(t, err)
		res.Signature, err = crypto.Sign(accounts.TextHash(h[:]), key)
		assert.NoError(t, err)
		assert.NoError(t, json.NewEncoder(w).Encode(res))
	})
	srv := httptest.NewServer(mux)
	defer srv.Close()
	p := newProxy(srv.URL + "/")
	p.poll = time.Millisecond

	ask := func(apiKey string, tee common.Address) ([]byte, error) {
		return p.ask(context.Background(), apiKey, "JANKEN", "PLAY", []byte{0xab}, 114, tee, time.Minute)
	}
	data, err := ask("k", tee)
	require.NoError(t, err)
	assert.Equal(t, []byte{0xcd}, data)
	assert.Equal(t, 2, polls, "404 の間は待つ")

	_, err = ask("wrong", tee)
	require.ErrorContains(t, err, "401")
	_, err = ask("k", common.Address{1})
	require.ErrorContains(t, err, "署名者")
}
