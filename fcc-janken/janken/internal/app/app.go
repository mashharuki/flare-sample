// Package app は「秘密のじゃんけん」の本体。TEE の中で動く。
//
//	PLAY   : プレイヤーが、TEE の公開鍵で暗号化した手を渡す
//	RESULT : 2人の手がそろったら、結果だけに TEE が署名して返す
//
// 手はメモリの中だけに置き、結果にもログにもエラーにも出さない。
package app

import (
	"context"
	"sync"

	"github.com/ethereum/go-ethereum/common"
	"github.com/flare-foundation/fce-go-scaffold/pkg/extension"
	"github.com/flare-foundation/go-flare-common/pkg/tee/op"
)

// どちらも Direct Action（チェーンを通らず、TEE のプロキシに直接届く）。
const (
	OPTypeJanken    op.Type    = "JANKEN"
	OPCommandPlay   op.Command = "PLAY"
	OPCommandResult op.Command = "RESULT"
)

// maxGames はメモリに置く試合数の上限。
const maxGames = 1000

// TEEKey は TEE の鍵で復号と署名をする。本番では *node.Client。
type TEEKey interface {
	Decrypt(ctx context.Context, ciphertext []byte) ([]byte, error)
	SignTEE(ctx context.Context, msg []byte) ([]byte, error)
}

// Register はハンドラーを登録する。tee はこの TEE のアドレス。
func Register(s *extension.Server, tee common.Address, key TEEKey) {
	st := newState(tee, key)
	s.RegisterDirectHandler(OPTypeJanken, OPCommandPlay, st.play)
	s.RegisterDirectHandler(OPTypeJanken, OPCommandResult, st.result)
}

// game は試合を表す。署名の対象にも、メモリの検索キーにもなる。
type game struct {
	ID      uint64
	PlayerA common.Address
	PlayerB common.Address
}

// hands は1試合の手。noHand はまだ出していないことを表す。
type hands struct{ a, b hand }

// state はメモリだけにある。TEE が再起動すると、鍵も手も消える。
type state struct {
	tee common.Address
	key TEEKey

	mu    sync.Mutex
	games map[game]hands
}

func newState(tee common.Address, key TEEKey) *state {
	return &state{tee: tee, key: key, games: map[game]hands{}}
}
