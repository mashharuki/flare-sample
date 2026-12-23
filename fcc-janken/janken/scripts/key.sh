# fcc-janken/.env の PRIVATE_KEY を読む。fce.sh と play.sh が source して使う。
#
# fce はキーストアからしか署名できない。そこで、鍵を使い捨てのパスワードで暗号化した
# キーストアを一時フォルダに作り、終わったら消す。
# KEYSTORE（ファイル）、PASSWORD_FILE、DEPLOYER（アドレス）を設定する。

fail() {
  echo "$1" >&2
  exit 1
}

[ -f .env ] || fail ".env がありません。.env.example を .env にコピーして PRIVATE_KEY を書いてください"
private_key=$(sed -n 's/^PRIVATE_KEY=//p' .env | tail -1 | tr -d "\"' \r")
private_key=0x${private_key#0x}
[[ $private_key =~ ^0x[0-9a-fA-F]{64}$ ]] || fail ".env の PRIVATE_KEY が正しい形ではありません（16進数64桁）"

key_dir=$(mktemp -d)
KEYSTORE=$key_dir/key
PASSWORD_FILE=$key_dir/password
trap 'rm -f "$KEYSTORE" "$PASSWORD_FILE"; rmdir "$key_dir"' EXIT

openssl rand -hex 32 | tr -d '\n' >"$PASSWORD_FILE"
CAST_UNSAFE_PASSWORD=$(cat "$PASSWORD_FILE") \
  cast wallet import --keystore-dir "$key_dir" --private-key "$private_key" key >/dev/null
unset private_key
DEPLOYER=$(cast wallet address --keystore "$KEYSTORE" --password-file "$PASSWORD_FILE")
