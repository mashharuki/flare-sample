package app

import (
	"context"
	"flag"
	"testing"

	"github.com/ethereum/go-ethereum/common/hexutil"
	"github.com/flare-foundation/fcc-node/pkg/types"
	"github.com/flare-foundation/fce-go-scaffold/conformance"
	"github.com/flare-foundation/fce-go-scaffold/internal/golden"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

var update = flag.Bool("update", false, "rewrite the conformance fixtures")

const fixturesDir = "../../conformance"

// fce encrypt で、偽の署名ポートの鍵あてに暗号化した手。暗号化のたびに値が変わるので、固定しておく。
var (
	ciphertextAliceRock   = hexutil.MustDecode("0x0417f524558d67ef32b16d3f5b2f448307e782071b66a340a9526aa937c254a359238a1daafc64ba575d7991d99d9ee96fe0aa51fd10f799e458a63e21c77c37b91af71a7761ac22dbdbd7d209b643f1ff9cd8c7a0fe88ad254f2153e27e47b375637763d34918af74188cbf33bb8f72f176a949a17eac5ea4f37d1152ca2ee25f9719aa06bd26d48844056a73290afdcc0ac17e122d821f5a9860500c77f3762f361834c7b80cbf9303682ee17b044d8bb94802f93beabd1d0947fc9e76d848c0d76c61a08fd1b2bd50fcdd733386b3cd81af699c3d38874bf9d1e8745a14f72fcbcdc33224f2afa49c0fc182693ff5d8")
	ciphertextAlicePaper  = hexutil.MustDecode("0x042f7de98fe8eeff47698157d6718aebe6f62609aa7caf99d7311d4a8954ace4f535f717a1c5fddf88effe96aa26fe4feff46e9e2092f63928fb0041f778455fe11606ce7a9b16152df5ebb5673742f745248d418a7e416b74f2474a7fb86adc1586a0dff76a787f7bec5f8e9763879bbc932bf2f99407de1b11b40b6d31559e626c9361e8fd89e7e0a43e4aa0955eb0e2bf991ffe86311d2952e7233e60aebb96c0a276d0a22c73e281544c93dbf9f6f9aa0d478649123ceadb991df5c7ddaedf3396ee5e6534241291e5b70f3e2004da87197b6520eb29c9d3082f4f8a241a23e96c89d546d7e02bd80d94aeada5d791")
	ciphertextBobScissors = hexutil.MustDecode("0x041c504d5d259482dec90d3f4e5177ec98c16a92aacff24c1f10954ff9e281150f976ad05f0f7096174705dffe6e289899d1d02c53dc4cf12891d6634af1a1229de11aa0c7a639f0c385850a31a1052a080cc77ecb37d60a211fa504b9b10fcbda90957ed39ab89dd0f6b776bb31799585123adbec17ea54765fa2c13e356f2ff7484cc3dafa2d480ef57db48c08192945723e777e6460526d71d2df246bae1a4b79334a9cf4f410708a36385f3b9de18cd0e8641d7fb06fe5a6f93813b92eae557ff6f17cd237229e3a4c6efc3881ca5458dea279b2e1f1b3ad500b78d0d2d79e4c5ee0cc6132e6adcb10fcde4251256a")
)

func TestCiphertexts(t *testing.T) {
	t.Parallel()
	st := newTestState(t)
	for _, tt := range []struct{ ciphertext, want []byte }{
		{ciphertextAliceRock, plainHand(t, 1, alice, rock)},
		{ciphertextAlicePaper, plainHand(t, 1, alice, paper)},
		{ciphertextBobScissors, plainHand(t, 1, bob, scissors)},
	} {
		got, err := st.key.Decrypt(context.Background(), tt.ciphertext)
		require.NoError(t, err)
		assert.Equal(t, tt.want, got)
	}
}

// fixtures は fce conformance が使う正解データ。名前の順に、同じプロセスへ送られる。
func fixtures(t *testing.T) []conformance.Fixture {
	t.Helper()
	st := newTestState(t)
	must := func(b []byte, err error) []byte {
		require.NoError(t, err)
		return b
	}
	aliceRock := playPayload(t, aliceKey, tee, game1, ciphertextAliceRock)
	bobScissors := playPayload(t, bobKey, tee, game1, ciphertextBobScissors)
	return []conformance.Fixture{
		{
			Name: "01-result-waiting", Description: "refuses a result before both hands arrive",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandResult,
			Message: resultPayload(t, game1), Result: conformance.Expected{Status: 0, Log: "error: waiting for both hands"},
		},
		{
			Name: "02-play-alice", Description: "takes the hand of player A, and never repeats it",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandPlay,
			Message: aliceRock, Result: conformance.Expected{Status: 1, Log: "ok", Data: must(play(st, aliceRock))},
		},
		{
			Name: "03-play-copied", Description: "refuses a copy of the ciphertext of player A as the hand of player B",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandPlay,
			Message: playPayload(t, bobKey, tee, game1, ciphertextAliceRock), Result: conformance.Expected{Status: 0, Log: "error: invalid hand"},
		},
		{
			Name: "04-play-bob", Description: "takes the hand of player B",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandPlay,
			Message: bobScissors, Result: conformance.Expected{Status: 1, Log: "ok", Data: must(play(st, bobScissors))},
		},
		{
			Name: "05-result", Description: "answers the signed outcome only",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandResult,
			Message: resultPayload(t, game1), Result: conformance.Expected{Status: 1, Log: "ok", Data: must(result(st, resultPayload(t, game1)))},
		},
		{
			Name: "06-play-changed", Description: "refuses to change a hand once played",
			Channel: types.Direct, OPType: OPTypeJanken, OPCommand: OPCommandPlay,
			Message: playPayload(t, aliceKey, tee, game1, ciphertextAlicePaper), Result: conformance.Expected{Status: 0, Log: "error: already played another hand"},
		},
	}
}

// TestFixtures は、保存済みの正解データが最新かを確かめる。
// 書き直すとき: go test ./janken/internal/app -update
func TestFixtures(t *testing.T) {
	t.Parallel()
	require.NoError(t, golden.Check(fixturesDir, fixtures(t), *update))
}
