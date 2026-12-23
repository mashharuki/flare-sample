#!/usr/bin/env bash
# Coston2 で1試合する。別のターミナルで fce run が動いている必要がある。
#
#   ./janken/scripts/play.sh グー チョキ
#
# トランザクションは .env の PRIVATE_KEY で署名する。
# Google Cloud の TEE で遊ぶときは gcp/gcp.sh play から呼ばれる（PROXY_URL と DIRECT_API_KEY が渡る）。
# プレイヤー2人の鍵は毎回作って捨てる。手を出すのにガスは要らないので、残高も要らない。
set -euo pipefail
cd "$(dirname "$0")/../.." # fcc-janken/

RPC=https://coston2-api.flare.network/ext/C/rpc
EXPLORER=https://coston2-explorer.flare.network/tx
RECORD=janken/deployments/coston2.json

usage() {
  echo "使い方: $0 <Aの手> <Bの手>   手は グー / チョキ / パー" >&2
  exit 1
}

hand() {
  case "$1" in
  グー) echo 1 ;;
  チョキ) echo 2 ;;
  パー) echo 3 ;;
  *) usage ;;
  esac
}

[ $# -eq 2 ] || usage
hand_a=$(hand "$1")
hand_b=$(hand "$2")
[ -f "$RECORD" ] || {
  echo "$RECORD がありません。先に ./janken/scripts/fce.sh deploy を実行してください" >&2
  exit 1
}

source janken/scripts/key.sh

contract=$(jq -r .instructionSender "$RECORD")
manager=$(jq -r .flareTeeManager "$RECORD")

# direct <コマンド> <hex>: TEE に直接送り、署名を確かめた結果のデータだけを返す
direct() {
  local out
  if [ -n "${PROXY_URL:-}" ]; then
    out=$(go run ./janken/gcp/machine direct JANKEN "$1" "$2")
  else
    out=$(fce direct -chain coston2 ./janken JANKEN "$1" "$2")
  fi || {
    echo "$out" >&2
    return 1
  }
  sed -n 's/^ *data \(0x[0-9a-f]*\)$/\1/p' <<<"$out"
}

# send <署名> <引数...>: トランザクションを送り、レシートを JSON で返す
send() {
  local receipt
  receipt=$(cast send --json --rpc-url "$RPC" --keystore "$KEYSTORE" --password-file "$PASSWORD_FILE" "$contract" "$@")
  [ "$(jq -r .status <<<"$receipt")" = 0x1 ] || {
    echo "トランザクションが失敗しました: $EXPLORER/$(jq -r .transactionHash <<<"$receipt")" >&2
    return 1
  }
  echo "$receipt"
}

key_a=$(cast wallet new --json | jq -r '.[0].private_key')
key_b=$(cast wallet new --json | jq -r '.[0].private_key')
PLAYER_A=$(cast wallet address --private-key "$key_a")
PLAYER_B=$(cast wallet address --private-key "$key_b")

echo "1. 試合を作る（チェーン）"
created=$(send 'createGame(address,address)' "$PLAYER_A" "$PLAYER_B")
topic=$(cast keccak 'GameCreated(uint64,address,address,address)')
event=$(jq -c --arg t "$topic" '.logs[] | select(.topics[0] == $t)' <<<"$created")
GAME_ID=$(cast to-dec "$(jq -r '.topics[1]' <<<"$event")")
TEE_ID=$(cast abi-decode 'f()(address)' "$(jq -r .data <<<"$event")")
echo "   試合 $GAME_ID / 判定する TEE $TEE_ID"

proxy=$(cast call --json --rpc-url "$RPC" "$manager" 'getTeeMachine(address)((address,address,string))' "$TEE_ID" |
  jq -r '.[0]' | grep -o 'https\{0,1\}://[^" )]*')
# 別のマシンが選ばれたら、そこへ API キーを送らずに止める
[ -z "${PROXY_URL:-}" ] || [ "$proxy" = "$PROXY_URL" ] || {
  echo "Google Cloud のマシンではなく $proxy が選ばれました。ほかのマシンを停止してください" >&2
  exit 1
}
TEE_PUBKEY=$(curl -fsS "$proxy/info" | jq -c .teeInfo.publicKey)
export TEE_ID TEE_PUBKEY GAME_ID PLAYER_A PLAYER_B

echo "2. 2人の手を暗号化して TEE に送る（チェーンは通らない）"
direct PLAY "$(PLAYER_KEY=$key_a HAND=$hand_a ./janken/scripts/hand.sh)" >/dev/null
direct PLAY "$(PLAYER_KEY=$key_b HAND=$hand_b ./janken/scripts/hand.sh)" >/dev/null

echo "3. TEE が判定し、結果だけに署名する"
request=$(printf '{"gameId":%s,"playerA":"%s","playerB":"%s"}' "$GAME_ID" "$PLAYER_A" "$PLAYER_B" | xxd -p | tr -d '\n')
result=$(direct RESULT "0x$request")
decoded=$(cast abi-decode --json 'f()(uint64,uint8,bytes)' "$result")
outcome=$(jq -r '.[1]' <<<"$decoded")
signature=$(jq -r '.[2]' <<<"$decoded")

echo "4. 署名を確かめて記録する（チェーン）"
recorded=$(send 'recordResult(uint64,uint8,bytes)' "$GAME_ID" "$outcome" "$signature")

names=("" "Aの勝ち" "Bの勝ち" "あいこ")
echo
echo "結果: ${names[$outcome]}"
echo "試合の作成: $EXPLORER/$(jq -r .transactionHash <<<"$created")"
echo "結果の記録: $EXPLORER/$(jq -r .transactionHash <<<"$recorded")"
