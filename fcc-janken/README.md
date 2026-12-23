# 秘密のじゃんけん（Flare Confidential Compute）

**中が見えない計算機で計算して、結果だけを公開する。** それを一番小さな形で試すサンプルです。

2人のプレイヤーがグー・チョキ・パーを秘密のまま渡すと、TEE（Trusted Execution Environment。外から中をのぞけない隔離された実行環境）が勝敗を判定し、「Aの勝ち」「Bの勝ち」「あいこ」だけに署名して返します。コントラクトは、その署名が登録済みの TEE のものかを確かめてから記録します。

使うのはテストネットの Coston2 だけです。

> [!WARNING]
> **この手順で動くのはテスト用のマシンで、本物の TEE ではありません。** `fce run` は手元の Docker でテストモードの `fcc-node` を動かします。流れは本番と同じですが、マシンを動かしている人は鍵もメモリも読めるので、手を見ようと思えば見られます。本当に秘密にするには、[Google Cloud の Confidential Space で動かす](https://dev.flare.network/fcc/guides/deploy-on-gcp)必要があります（このサンプルでは未確認）。

## 流れ

```mermaid
sequenceDiagram
  autonumber
  actor P as プレイヤー A・B
  participant T as TEE（中は見えない）
  participant C as Janken コントラクト（Coston2）

  Note over P,C: 試合を作る。コントラクトが、判定する TEE を1台決める
  P->>T: ① 手を出す（TEE の公開鍵で暗号化 + 本人の署名）
  T->>T: ② TEE で判定（ここでだけ手を復号する）
  T-->>P: ③ 結果に署名（「Aの勝ち」だけ。手は入らない）
  P->>C: 結果と署名を送る
  C->>C: ④ チェーンで確認（登録済みの TEE の署名か）
  Note over C: 「Aの勝ち」だけが残る
```

①と③は FCC の [Direct Actions](https://dev.flare.network/fcc/guides/direct-actions-extension) を使います。チェーンを通らず、TEE の受付（`fcc-proxy`）に直接届くので、手は暗号文の形でもチェーンに残りません。

## 誰に何が見えるか

| 誰 | 見えるもの |
|---|---|
| チェーンを見る人 | 2人のアドレス、判定した TEE、勝敗 |
| 受付（`fcc-proxy`）の運営者 | 上に加えて、暗号化された手。中身は読めない |
| 対戦相手 | 勝敗。**ただし、自分の手と勝敗から相手の手を逆算できる** |
| TEE の中 | 2人の手。メモリの中だけに置く |

相手に手が分かってしまうのは、じゃんけんのルール上避けられません。このサンプルが守るのは、「出しそろうまで相手に見えないこと」と「第三者には最後まで見えないこと」です。

## 読むファイル

自作した部分は [`janken/`](janken/) だけです。短いので、上から順に読めます。

| ファイル | 役割 |
|---|---|
| [`janken/internal/app/play.go`](janken/internal/app/play.go) | 手を受け取る（署名の確認 → 復号 → 記録） |
| [`janken/internal/app/judge.go`](janken/internal/app/judge.go) | 勝敗の判定 |
| [`janken/internal/app/result.go`](janken/internal/app/result.go) | 結果だけに署名して返す |
| [`janken/contracts/src/Janken.sol`](janken/contracts/src/Janken.sol) | 試合の作成と、署名の確認・記録 |
| [`janken/scripts/play.sh`](janken/scripts/play.sh) | 1試合を通しで動かす |

それ以外（`pkg/`、`sol/`、`launcher/`、`internal/`、`conformance/`、`Makefile` など）は、公式スターター [`fce-go-scaffold`](https://github.com/flare-foundation/fce-go-scaffold) の共有部分を、コミット `d5b6973` からコピーしたものです（MIT、[`LICENSE`](LICENSE)）。[公式の fork 手順](https://github.com/flare-foundation/fce-go-scaffold/blob/main/docs/fork.md)で、触らないよう決められています。変更は、`go.mod` と `go.sum` から使わない依存を外した点だけです。

### ずるを防ぐ工夫

- **相手の暗号文をコピーして必ずあいこにする**: 暗号化する中身に、試合の番号と本人のアドレスを入れています。コピーは `invalid hand` で断られます。
- **暗号文の長さから手を当てる**: 中身はどの手でも同じ長さです。
- **他人になりすます、後出しで変える**: 手には本人の署名が必要で、最初に出した手が確定します。
- **うその結果を記録する**: コントラクトは、その試合に割り当てた TEE の署名しか受け付けません。

## 動かす

### 必要なもの

- [Go](https://go.dev/dl/) 1.27.4 以上、[Foundry](https://getfoundry.sh/) 1.7.1 以上
- [Docker](https://docs.docker.com/get-docker/)（buildx と Compose）、`jq`
- [Coston2 の faucet](https://faucet.flare.network/coston2) で入金した、**テスト専用**のアカウント

秘密鍵は `fcc-janken/.env` から読みます。`.env` は暗号化されず、git には入りません。**本物の資産がある鍵は書かないでください。** `fce` はキーストアでしか署名できないため、[`key.sh`](janken/scripts/key.sh) が一時的なキーストアを作り、終わったら消します。その作成時に、鍵が一瞬だけ `cast` の引数に渡ります。以下は `fcc-janken/` で実行します。

### 1. 準備（最初の1回）

```bash
git clone --branch v0.0.3 https://github.com/flare-foundation/fce-tooling.git /tmp/fce-tooling
(cd /tmp/fce-tooling && go install ./cmd/fce)
cp .env.example .env   # PRIVATE_KEY を書き換える
```

`fce` が見つからないときは、`$(go env GOPATH)/bin` を `PATH` に足してください。

### 2. テスト（ネットワークへの送信なし）

```bash
go test ./janken/...
fce conformance ./janken
(cd janken/contracts && forge soldeer install && forge test)
```

### 3. デプロイと登録（最初の1回）

このリポジトリの `janken/deployments/coston2.json` は、作者のデプロイの記録です。自分のアカウントで動かすときは、先にこのファイルを別の場所へ移してください。

```bash
./janken/scripts/fce.sh deploy
./janken/scripts/fce.sh add-version -test
./janken/scripts/fce.sh governance
```

[`fce.sh`](janken/scripts/fce.sh) は、公式の `fce` に Coston2 と鍵の指定を足すだけのものです。自分のデプロイの記録は、同じ `janken/deployments/coston2.json` に書かれます。

### 4. TEE を動かす

```bash
./janken/scripts/fce.sh run
```

`machine 0x… is in production` と出たら準備完了です。`fce run` は Cloudflare の一時トンネルで受付を公開します。

`didn't serve the machine in 3 minutes` で止まるときは、トンネルの名前が DNS に載るのが間に合っていません。トンネルを先に立て、`dig` で `NOERROR` になってから渡します。

```bash
cloudflared tunnel --url http://127.0.0.1:16664        # 別のターミナルで。URL が表示される
dig @1.1.1.1 <表示されたホスト名>                       # 数分待っても NXDOMAIN なら立て直す
./janken/scripts/fce.sh run -port 16664 -url https://<表示されたホスト名>
```

### 5. じゃんけんをする（別のターミナル）

```bash
./janken/scripts/play.sh グー チョキ
```

プレイヤー2人の鍵は、スクリプトが毎回作って捨てます。手を出すのにガスは要りません。本来は2人が別々の場所で手を暗号化しますが、ここでは1台で2人分を動かします。

### 6. 片づけ

`fce run` のターミナルで **Ctrl-C** を押します。チェーン上でマシンを停止してから、コンテナを消します。

## 実際のトランザクション（Coston2）

2026-12-23 に `play.sh グー チョキ` を実行した記録です（結果は「Aの勝ち」）。判定したのはテスト用マシンで、本物の TEE ではありません。

| 何をしたか | トランザクション |
|---|---|
| 試合を作る（`createGame`） | [`0x03706f51…`](https://coston2-explorer.flare.network/tx/0x03706f51bd3a7bbb88f14485a752ed29780d3e8ff2ce2fbfa0eaa296247afb41) |
| 署名を確かめて結果を記録する（`recordResult`） | [`0x2bae1ded…`](https://coston2-explorer.flare.network/tx/0x2bae1ded1a4fb9a05e9b72f812a10186cae0c11563358029eedce62bdeecdaed) |

コントラクトは [`0x2bcf9ca1…`](https://coston2-explorer.flare.network/address/0x2bcf9ca1a2d9085ba270dfbd1c3315f48b50e674)、拡張の ID は 67495 です。`recordResult` に渡したデータは、試合の番号 `1`、結果 `1`（Aの勝ち）、TEE の署名の3つだけです。グーもチョキも、暗号文も入っていません。

実行後、TEE は停止しました。

## 未確認のこと

- **本物の TEE（Confidential Space）での動作**: 試していません。
- **受付（`fcc-proxy`）の保存期間**: 結果は既定で30分残ると公式ドキュメントにあります。暗号化された手そのものがいつまで残るかは、確認できていません。

## 制限

- 手は TEE のメモリにだけあります。TEE が再起動すると鍵ごと消え、途中の試合は終えられません。新しい試合を作り直してください。
- TEE が覚えるのは1000試合までです。試合を消す処理はありません。
- 学習用のサンプルで、監査は受けていません。

## 参考

- [Build Your First Extension](https://dev.flare.network/fcc/guides/getting-started)
- [Direct Actions Extension](https://dev.flare.network/fcc/guides/direct-actions-extension)
- [TEE public and private keys](https://dev.flare.network/fcc/tee-keys)
- [`fce-go-scaffold`](https://github.com/flare-foundation/fce-go-scaffold) / [`fce-tooling`](https://github.com/flare-foundation/fce-tooling)
