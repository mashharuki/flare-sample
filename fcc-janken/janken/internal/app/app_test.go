package app

import (
	"context"
	"crypto/ecdsa"
	"crypto/rand"
	"encoding/json"
	"net/http/httptest"
	"net/url"
	"strconv"
	"testing"

	"github.com/ethereum/go-ethereum/accounts"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/crypto/ecies"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/fce-go-scaffold/internal/fakenode"
	"github.com/flare-foundation/fce-go-scaffold/pkg/node"
	"github.com/flare-foundation/fce-go-scaffold/pkg/payload"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// テスト専用の鍵。文字列から作るので、毎回同じになる。
var (
	aliceKey = testKey("janken test alice")
	bobKey   = testKey("janken test bob")
	eveKey   = testKey("janken test eve")
	alice    = crypto.PubkeyToAddress(aliceKey.PublicKey)
	bob      = crypto.PubkeyToAddress(bobKey.PublicKey)
	tee      = fakenode.Address()
	game1    = game{ID: 1, PlayerA: alice, PlayerB: bob}
)

func testKey(seed string) *ecdsa.PrivateKey {
	k, err := crypto.ToECDSA(crypto.Keccak256([]byte(seed)))
	if err != nil {
		panic(err)
	}
	return k
}

// newTestState は、偽の署名ポート（スキャフォールド付属）につないだ state を返す。
func newTestState(t *testing.T) *state {
	t.Helper()
	srv := httptest.NewServer(fakenode.New())
	t.Cleanup(srv.Close)
	u, err := url.Parse(srv.URL)
	require.NoError(t, err)
	port, err := strconv.Atoi(u.Port())
	require.NoError(t, err)
	return newState(tee, node.New(port))
}

func encrypt(t *testing.T, plain []byte) []byte {
	t.Helper()
	ct, err := ecies.Encrypt(rand.Reader, fakenode.PublicKey(), plain, nil, nil)
	require.NoError(t, err)
	return ct
}

func plainHand(t *testing.T, gameID uint64, player common.Address, h hand) []byte {
	t.Helper()
	b, err := handArgs.Pack(handTag, gameID, player, uint8(h))
	require.NoError(t, err)
	return b
}

func playPayload(t *testing.T, key *ecdsa.PrivateKey, to common.Address, g game, ciphertext []byte) []byte {
	t.Helper()
	digest, err := playDigest(to, g, ciphertext)
	require.NoError(t, err)
	sig, err := crypto.Sign(accounts.TextHash(digest[:]), key)
	require.NoError(t, err)
	sig[crypto.RecoveryIDOffset] += 27
	b, err := json.Marshal(playMessage{
		TEE: to, GameID: g.ID, PlayerA: g.PlayerA, PlayerB: g.PlayerB, Ciphertext: ciphertext, Signature: sig,
	})
	require.NoError(t, err)
	return b
}

// handPayload は key の持ち主が h を出す PLAY。
func handPayload(t *testing.T, key *ecdsa.PrivateKey, g game, h hand) []byte {
	t.Helper()
	return playPayload(t, key, tee, g, encrypt(t, plainHand(t, g.ID, crypto.PubkeyToAddress(key.PublicKey), h)))
}

func resultPayload(t *testing.T, g game) []byte {
	t.Helper()
	b, err := json.Marshal(resultRequest{GameID: g.ID, PlayerA: g.PlayerA, PlayerB: g.PlayerB})
	require.NoError(t, err)
	return b
}

func play(st *state, msg []byte) ([]byte, error) {
	out, _, err := st.play(context.Background(), &types.DirectInstruction{Message: msg})
	return out, err
}

func result(st *state, msg []byte) ([]byte, error) {
	out, _, err := st.result(context.Background(), &types.DirectInstruction{Message: msg})
	return out, err
}

func TestJudge(t *testing.T) {
	t.Parallel()
	for _, tt := range []struct {
		a, b hand
		want outcome
	}{
		{rock, rock, draw}, {rock, scissors, aWins}, {rock, paper, bWins},
		{scissors, rock, bWins}, {scissors, scissors, draw}, {scissors, paper, aWins},
		{paper, rock, aWins}, {paper, scissors, bWins}, {paper, paper, draw},
	} {
		assert.Equal(t, tt.want, judge(tt.a, tt.b), "%d vs %d", tt.a, tt.b)
	}
}

func TestGame(t *testing.T) {
	t.Parallel()
	st := newTestState(t)
	_, err := result(st, resultPayload(t, game1))
	require.ErrorIs(t, err, errWaiting)

	out, err := play(st, handPayload(t, aliceKey, game1, rock))
	require.NoError(t, err)
	assert.JSONEq(t, `{"gameId":1,"player":"`+hexLower(alice)+`"}`, string(out), "手は結果に出ない")
	_, err = result(st, resultPayload(t, game1))
	require.ErrorIs(t, err, errWaiting, "片方だけでは結果を出さない")

	_, err = play(st, handPayload(t, bobKey, game1, scissors))
	require.NoError(t, err)
	out, err = result(st, resultPayload(t, game1))
	require.NoError(t, err)

	var r struct {
		GameId    uint64 //nolint:revive // abi の対応づけ
		Outcome   uint8
		Signature []byte
	}
	require.NoError(t, payload.DecodeABI(resultArgs, out, &r))
	assert.Equal(t, uint8(aWins), r.Outcome)

	msg, err := messageArgs.Pack(resultTag, uint64(1), alice, bob, r.Outcome)
	require.NoError(t, err)
	signer, err := recoverSigner(crypto.Keccak256Hash(msg), r.Signature)
	require.NoError(t, err)
	assert.Equal(t, tee, signer)

	again, err := result(st, resultPayload(t, game1))
	require.NoError(t, err)
	assert.Equal(t, out, again)
}

// 出す手が違っても、勝敗が同じなら結果は1バイトも変わらない。
func TestResultRevealsOnlyTheOutcome(t *testing.T) {
	t.Parallel()
	var want []byte
	for _, hs := range [][2]hand{{rock, scissors}, {scissors, paper}, {paper, rock}} {
		st := newTestState(t)
		_, err := play(st, handPayload(t, aliceKey, game1, hs[0]))
		require.NoError(t, err)
		_, err = play(st, handPayload(t, bobKey, game1, hs[1]))
		require.NoError(t, err)
		out, err := result(st, resultPayload(t, game1))
		require.NoError(t, err)
		if want == nil {
			want = out
		}
		assert.Equal(t, want, out)
	}
}

func TestCiphertextSize(t *testing.T) {
	t.Parallel()
	for _, h := range []hand{rock, scissors, paper} {
		assert.Len(t, encrypt(t, plainHand(t, 1, alice, h)), ciphertextSize)
	}
}

func TestReplay(t *testing.T) {
	t.Parallel()
	st := newTestState(t)
	msg := handPayload(t, aliceKey, game1, rock)
	for range 2 {
		_, err := play(st, msg)
		require.NoError(t, err)
	}
	_, err := play(st, handPayload(t, aliceKey, game1, paper))
	require.ErrorIs(t, err, errAlreadyPlayed)
	assert.Equal(t, hands{a: rock}, st.games[game1])
}

func TestRefused(t *testing.T) {
	t.Parallel()
	aliceCT := encrypt(t, plainHand(t, 1, alice, rock))
	otherGame := game{ID: 2, PlayerA: alice, PlayerB: bob}
	foreign, err := ecies.Encrypt(rand.Reader, ecies.ImportECDSAPublic(&eveKey.PublicKey), plainHand(t, 1, alice, rock), nil, nil)
	require.NoError(t, err)
	wrongTag, err := handArgs.Pack(resultTag, uint64(1), alice, uint8(rock))
	require.NoError(t, err)

	for _, tt := range []struct {
		name string
		msg  []byte
		want string
	}{
		{"相手の暗号文のコピー", playPayload(t, bobKey, tee, game1, aliceCT), "invalid hand"},
		{"別の試合の暗号文", playPayload(t, aliceKey, tee, otherGame, aliceCT), "invalid hand"},
		{"プレイヤー以外の署名", handPayload(t, eveKey, game1, rock), "not signed by a player"},
		{"別の TEE あて", playPayload(t, aliceKey, bob, game1, aliceCT), "not for this TEE"},
		{"別の鍵で暗号化", playPayload(t, aliceKey, tee, game1, foreign), "can't decrypt"},
		{"別の用途のデータ", playPayload(t, aliceKey, tee, game1, encrypt(t, wrongTag)), "invalid hand"},
		{"0番の手", handPayload(t, aliceKey, game1, noHand), "invalid hand"},
		{"4番の手", handPayload(t, aliceKey, game1, 4), "invalid hand"},
		{"短い暗号文", playPayload(t, aliceKey, tee, game1, []byte{1}), "invalid payload"},
		{"自分との対戦", handPayload(t, aliceKey, game{ID: 1, PlayerA: alice, PlayerB: alice}, rock), "invalid payload"},
		{"0番の試合", handPayload(t, aliceKey, game{PlayerA: alice, PlayerB: bob}, rock), "invalid payload"},
		{"JSON でない", []byte(`x`), "invalid payload"},
	} {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			st := newTestState(t)
			_, err := play(st, tt.msg)
			require.EqualError(t, err, tt.want)
			assert.Empty(t, st.games)
		})
	}
}

func TestTooManyGames(t *testing.T) {
	t.Parallel()
	st := newTestState(t)
	for i := range maxGames {
		st.games[game{ID: uint64(i) + 100, PlayerA: alice, PlayerB: bob}] = hands{a: rock}
	}
	_, err := play(st, handPayload(t, aliceKey, game1, rock))
	require.ErrorIs(t, err, errTooManyGames)
}

func hexLower(a common.Address) string {
	b, err := a.MarshalText()
	if err != nil {
		panic(err)
	}
	return string(b)
}
