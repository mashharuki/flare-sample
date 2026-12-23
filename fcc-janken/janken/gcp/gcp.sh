#!/usr/bin/env bash
# terraform apply で作った TEE を、Coston2 に登録して使う。
#
#   ./janken/gcp/gcp.sh register           # 登録する。登録済みなら稼働確認を更新する（6時間ごと）
#   ./janken/gcp/gcp.sh play グー チョキ    # 1試合する
#   ./janken/gcp/gcp.sh pause              # 停止する。terraform destroy の前に必ず実行する
#
# トランザクションは .env の PRIVATE_KEY で署名する。
set -euo pipefail
cd "$(dirname "$0")/../.." # fcc-janken/

usage() {
  sed -n '4,6s/^# *//p' "$0" >&2
  exit 1
}

# output <名前>: terraform output の値。まだ apply していなければ止まる
output() {
  terraform -chdir=janken/gcp output -json "$1" | jq -r . || {
    echo "terraform output $1 を読めません。先に terraform apply を実行してください" >&2
    return 1
  }
}

command=${1:-}
case "$command" in
register | pause) [ $# -eq 1 ] || usage ;;
play) [ $# -eq 3 ] || usage ;;
*) usage ;;
esac

PROXY_URL=$(output proxy_url)

if [ "$command" = play ]; then
  DIRECT_API_KEY=$(output direct_api_key)
  export PROXY_URL DIRECT_API_KEY
  exec ./janken/scripts/play.sh "$2" "$3"
fi

if [ "$command" = register ] && [ "$(output debug)" = true ]; then
  echo "debug 版は登録できません。terraform.tfvars の debug を外し、2台の VM を作り直してください" >&2
  exit 1
fi

source janken/scripts/key.sh
echo "署名するアカウント: $DEPLOYER"
go run ./janken/gcp/machine "$command" -url "$PROXY_URL" -keystore "$KEYSTORE" -password-file "$PASSWORD_FILE"
