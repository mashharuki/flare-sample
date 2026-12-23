#!/usr/bin/env bash
# .env の鍵で署名して、Coston2 に対して fce を動かす。
#
#   ./janken/scripts/fce.sh deploy
#   ./janken/scripts/fce.sh add-version -test
#   ./janken/scripts/fce.sh governance      # 署名者は自分だけ（しきい値 1）
#   ./janken/scripts/fce.sh run
set -euo pipefail
cd "$(dirname "$0")/../.." # fcc-janken/

[ $# -ge 1 ] || {
  echo "使い方: $0 <deploy|add-version|governance|run など> [fce のオプション]" >&2
  exit 1
}
command=$1
shift

source janken/scripts/key.sh
echo "署名するアカウント: $DEPLOYER"
[ "$command" != governance ] || [ $# -gt 0 ] || set -- -signers "$DEPLOYER" -threshold 1

fce "$command" -chain coston2 -keystore "$KEYSTORE" -password-file "$PASSWORD_FILE" "$@" ./janken
