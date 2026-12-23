package app

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"strings"

	"github.com/ethereum/go-ethereum/accounts"
	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/common/hexutil"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/fce-go-scaffold/pkg/extension"
	"github.com/flare-foundation/fce-go-scaffold/pkg/payload"
)

// 断る理由は公開される。手の中身につながる情報は入れない。
var (
	errInvalid       = extension.PublicError("invalid payload", nil)
	errWrongTEE      = extension.PublicError("not for this TEE", nil)
	errNotPlayer     = extension.PublicError("not signed by a player", nil)
	errBadHand       = extension.PublicError("invalid hand", nil)
	errAlreadyPlayed = extension.PublicError("already played another hand", nil)
	errTooManyGames  = extension.PublicError("too many games", nil)
)

// handSize は暗号化前の長さ。どの手でも同じなので、暗号文の長さから手は分からない。
const handSize = 4 * 32

// ciphertextSize は handSize に ECIES の公開鍵(65)・IV(16)・MAC(32) を足した長さ。
const ciphertextSize = handSize + 65 + 16 + 32

// handTag は、暗号化した中身がこのサンプルの「手」であることを示す。
var handTag = tag("JANKEN_HAND_V1")

var (
	// handArgs は暗号化する中身: abi.encode(tag, gameId, player, hand)。
	// 試合と本人を含めるので、相手の暗号文をコピーして自分の手にはできない。
	handArgs = arguments("bytes32 tag", "uint64 gameId", "address player", "uint8 hand")
	// playArgs はプレイヤーが署名する中身:
	// abi.encode(opType, opCommand, teeId, gameId, playerA, playerB, ciphertext)。
	playArgs = arguments("bytes32 opType", "bytes32 opCommand", "address teeId", "uint64 gameId", "address playerA", "address playerB", "bytes ciphertext")
)

// playMessage は PLAY の JSON。プロキシを通るので、手は暗号文でしか入れない。
type playMessage struct {
	TEE        common.Address `json:"teeId"`
	GameID     uint64         `json:"gameId"`
	PlayerA    common.Address `json:"playerA"`
	PlayerB    common.Address `json:"playerB"`
	Ciphertext hexutil.Bytes  `json:"ciphertext"`
	Signature  hexutil.Bytes  `json:"signature"`
}

// played は PLAY の結果。結果は公開されるので、手は入れない。
type played struct {
	GameID uint64         `json:"gameId"`
	Player common.Address `json:"player"`
}

// play は手を1つ受け取る。同じ手の再送は何も変えず、別の手への変更は断る。
func (st *state) play(ctx context.Context, d *types.DirectInstruction) ([]byte, extension.Run, error) {
	var m playMessage
	if err := payload.DecodeJSON(d.Message, &m); err != nil {
		return nil, nil, extension.PublicError("invalid payload", err)
	}
	g := game{ID: m.GameID, PlayerA: m.PlayerA, PlayerB: m.PlayerB}
	if !g.valid() || len(m.Ciphertext) != ciphertextSize {
		return nil, nil, errInvalid
	}
	if m.TEE != st.tee {
		return nil, nil, errWrongTEE
	}

	// 誰が送ったかは署名でしか分からない
	digest, err := playDigest(m.TEE, g, m.Ciphertext)
	if err != nil {
		return nil, nil, extension.PublicError("invalid payload", err)
	}
	player, err := recoverSigner(digest, m.Signature)
	if err != nil || (player != g.PlayerA && player != g.PlayerB) {
		return nil, nil, errNotPlayer
	}

	h, err := st.openHand(ctx, m.Ciphertext, g.ID, player)
	if err != nil {
		return nil, nil, err
	}
	out, err := json.Marshal(played{GameID: g.ID, Player: player})
	if err != nil {
		return nil, nil, extension.PublicError("encoding the result", err)
	}
	if err := st.put(ctx, g, player, h); err != nil {
		return nil, nil, err
	}
	return out, nil, nil
}

// put は手を記録する。先に出した手が確定し、あとから変えられない。
func (st *state) put(ctx context.Context, g game, player common.Address, h hand) error {
	st.mu.Lock()
	defer st.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return extension.PublicError("timed out", err)
	}
	hs, known := st.games[g]
	slot := &hs.a
	if player == g.PlayerB {
		slot = &hs.b
	}
	switch {
	case *slot == h:
		return nil
	case *slot != noHand:
		return errAlreadyPlayed
	case !known && len(st.games) >= maxGames:
		return errTooManyGames
	}
	*slot = h
	st.games[g] = hs
	return nil
}

// openHand は TEE の鍵で手を復号し、この試合のこの本人の手かを確かめる。
func (st *state) openHand(ctx context.Context, ciphertext []byte, gameID uint64, player common.Address) (hand, error) {
	plain, err := st.key.Decrypt(ctx, ciphertext)
	if err != nil {
		return noHand, extension.PublicError("can't decrypt", err)
	}
	var p struct {
		Tag    common.Hash
		GameId uint64 //nolint:revive // abi の対応づけは gameId → GameId
		Player common.Address
		Hand   uint8
	}
	if err := payload.DecodeABI(handArgs, plain, &p); err != nil {
		return noHand, extension.PublicError("invalid hand", err)
	}
	h := hand(p.Hand)
	if p.Tag != handTag || p.GameId != gameID || p.Player != player || !h.valid() {
		return noHand, errBadHand
	}
	return h, nil
}

func (g game) valid() bool {
	zero := common.Address{}
	return g.ID != 0 && g.PlayerA != zero && g.PlayerB != zero && g.PlayerA != g.PlayerB
}

func playDigest(tee common.Address, g game, ciphertext []byte) (common.Hash, error) {
	b, err := playArgs.Pack(OPTypeJanken.Hash(), OPCommandPlay.Hash(), tee, g.ID, g.PlayerA, g.PlayerB, ciphertext)
	if err != nil {
		return common.Hash{}, err
	}
	return crypto.Keccak256Hash(b), nil
}

// recoverSigner は digest に署名したアドレスを返す（EIP-191。cast wallet sign と同じ）。
func recoverSigner(digest common.Hash, sig []byte) (common.Address, error) {
	if len(sig) != crypto.SignatureLength {
		return common.Address{}, errors.New("not a 65-byte signature")
	}
	s := bytes.Clone(sig)
	if s[crypto.RecoveryIDOffset] >= 27 {
		s[crypto.RecoveryIDOffset] -= 27
	}
	pub, err := crypto.SigToPub(accounts.TextHash(digest[:]), s)
	if err != nil {
		return common.Address{}, err
	}
	return crypto.PubkeyToAddress(*pub), nil
}

// tag は Solidity の bytes32("...") と同じ値を作る。
func tag(s string) (h common.Hash) {
	copy(h[:], s)
	return h
}

// arguments は abi.encode の並びを "型 名前" から作る。
func arguments(fields ...string) abi.Arguments {
	args := make(abi.Arguments, len(fields))
	for i, f := range fields {
		typeName, name, _ := strings.Cut(f, " ")
		t, err := abi.NewType(typeName, "", nil)
		if err != nil {
			panic(err)
		}
		args[i] = abi.Argument{Name: name, Type: t}
	}
	return args
}
