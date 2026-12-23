package app

import (
	"context"

	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/fce-go-scaffold/pkg/extension"
	"github.com/flare-foundation/fce-go-scaffold/pkg/payload"
)

var errWaiting = extension.PublicError("waiting for both hands", nil)

// resultTag はコントラクトの RESULT_TAG。この署名が別の意味に使われるのを防ぐ。
var resultTag = tag("JANKEN_RESULT_V1")

var (
	// messageArgs は TEE が署名する中身: abi.encode(tag, gameId, playerA, playerB, outcome)。手は入らない。
	messageArgs = arguments("bytes32 tag", "uint64 gameId", "address playerA", "address playerB", "uint8 outcome")
	// resultArgs は RESULT の結果: abi.encode(gameId, outcome, signature)。
	resultArgs = arguments("uint64 gameId", "uint8 outcome", "bytes signature")
)

// resultRequest は RESULT の JSON。
type resultRequest struct {
	GameID  uint64         `json:"gameId"`
	PlayerA common.Address `json:"playerA"`
	PlayerB common.Address `json:"playerB"`
}

// result は、2人の手がそろった試合の結果に署名して返す。
// 読むだけで何も変えないので、誰が何度呼んでもよい。
func (st *state) result(ctx context.Context, d *types.DirectInstruction) ([]byte, extension.Run, error) {
	var m resultRequest
	if err := payload.DecodeJSON(d.Message, &m); err != nil {
		return nil, nil, extension.PublicError("invalid payload", err)
	}

	st.mu.Lock()
	hs := st.games[game{ID: m.GameID, PlayerA: m.PlayerA, PlayerB: m.PlayerB}]
	st.mu.Unlock()
	if hs.a == noHand || hs.b == noHand {
		return nil, nil, errWaiting
	}

	o := uint8(judge(hs.a, hs.b))
	msg, err := messageArgs.Pack(resultTag, m.GameID, m.PlayerA, m.PlayerB, o)
	if err != nil {
		return nil, nil, extension.PublicError("encoding the result", err)
	}
	sig, err := st.key.SignTEE(ctx, msg)
	if err != nil {
		return nil, nil, extension.PublicError("signing the result", err)
	}
	sig[crypto.RecoveryIDOffset] += 27 // 署名ポートの V は 0 か 1。ecrecover は 27 か 28
	out, err := resultArgs.Pack(m.GameID, o, sig)
	if err != nil {
		return nil, nil, extension.PublicError("encoding the result", err)
	}
	return out, nil, nil
}
