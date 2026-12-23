#!/usr/bin/env bash
# 1人分の手を暗号化・署名し、PLAY のメッセージ（hex）を標準出力に出す。通信はしない。
#
# 入力は環境変数:
#   TEE_ID, TEE_PUBKEY      判定する TEE のアドレスと公開鍵
#   GAME_ID, PLAYER_A, PLAYER_B
#   PLAYER_KEY              プレイヤーの使い捨ての鍵
#   HAND                    1:グー 2:チョキ 3:パー
set -euo pipefail

b32() { cast format-bytes32-string "$1"; }

player=$(cast wallet address --private-key "$PLAYER_KEY")

# 1. 手を TEE の公開鍵で暗号化する。開けるのは、この TEE だけ
ciphertext=$(cast abi-encode 'f(bytes32,uint64,address,uint8)' "$(b32 JANKEN_HAND_V1)" "$GAME_ID" "$player" "$HAND" |
  xxd -r -p | fce encrypt -pubkey "$TEE_PUBKEY" -tee "$TEE_ID")

# 2. 暗号文に、プレイヤー本人が署名する
digest=$(cast keccak "$(cast abi-encode 'f(bytes32,bytes32,address,uint64,address,address,bytes)' \
  "$(b32 JANKEN)" "$(b32 PLAY)" "$TEE_ID" "$GAME_ID" "$PLAYER_A" "$PLAYER_B" "$ciphertext")")
signature=$(cast wallet sign --private-key "$PLAYER_KEY" "$digest")

printf '{"teeId":"%s","gameId":%s,"playerA":"%s","playerB":"%s","ciphertext":"%s","signature":"%s"}' \
  "$TEE_ID" "$GAME_ID" "$PLAYER_A" "$PLAYER_B" "$ciphertext" "$signature" | xxd -p | tr -d '\n' | sed 's/^/0x/'
