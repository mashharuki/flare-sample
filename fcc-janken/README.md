# 秘密のじゃんけん（Flare Confidential Compute）

**中が見えない計算機で計算して、結果だけを公開する。** それを一番小さな形で試すサンプルです。

2人のプレイヤーがグー・チョキ・パーを秘密のまま渡すと、TEE（Trusted Execution Environment。外から中をのぞけない隔離された実行環境）が勝敗を判定し、「Aの勝ち」「Bの勝ち」「あいこ」だけに署名して返します。コントラクトは、その署名が登録済みの TEE のものかを確かめてから記録します。

使うのはテストネットの Coston2 だけです。

> [!WARNING]
> **この手順で動くのはテスト用のマシンで、本物の TEE ではありません。** `fce run` は手元の Docker でテストモードの `fcc-node` を動かします。流れは本番と同じですが、マシンを動かしている人は鍵もメモリも読めるので、手を見ようと思えば見られます。本当に秘密にするには、Google Cloud の Confidential Space で動かす必要があります。そのための Terraform と、実際に動かした記録は [`janken/gcp/`](janken/gcp/) にあります。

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
| [`janken/gcp/`](janken/gcp/) | 本物の TEE（Google Cloud）で動かす。任意 |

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

2026-12-23 22:28（日本時間）に `play.sh グー チョキ` を実行した記録です（結果は「Aの勝ち」）。判定したのはテスト用マシンで、本物の TEE ではありません。

| 何をしたか | トランザクション |
|---|---|
| 拡張を登録する（`fce.sh deploy`） | [`0x9af6f426…`](https://coston2-explorer.flare.network/tx/0x9af6f426ed233e5866b044692dcd404caca09ce8f3073f624d2065f110dfeafa) |
| 試合を作る（`createGame`） | [`0x03706f51…`](https://coston2-explorer.flare.network/tx/0x03706f51bd3a7bbb88f14485a752ed29780d3e8ff2ce2fbfa0eaa296247afb41) |
| 署名を確かめて結果を記録する（`recordResult`） | [`0x2bae1ded…`](https://coston2-explorer.flare.network/tx/0x2bae1ded1a4fb9a05e9b72f812a10186cae0c11563358029eedce62bdeecdaed) |

コントラクトは [`0x2bcf9ca1…`](https://coston2-explorer.flare.network/address/0x2bcf9ca1a2d9085ba270dfbd1c3315f48b50e674)、拡張の ID は 67495 です。`recordResult` に渡したデータは、試合の番号 `1`、結果 `1`（Aの勝ち）、TEE の署名の3つだけです。グーもチョキも、暗号文も入っていません。

### 実行時の出力

`fce` は v0.0.3 です。長い行とビルドのログは省いています。

デプロイと登録（`fce.sh deploy` / `add-version -test` / `governance`）:

```text
ok    deploy: instructionSender 0x2Bcf9ca1A2d9085bA270dFBd1c3315F48B50e674
ok    register: extension 67495
ok    machine owner: 0xcA341CE4902756bF9e96e145014DD0aB36A0Fe8E allowed
ok    PostRegister.s.sol: run
ok    version: 0.1.0, 0x194844cf…10fdc2 on TEST_PLATFORM
ok    governance: 1 of [0xcA341CE4902756bF9e96e145014DD0aB36A0Fe8E] (set)
```

TEE の起動（`fce.sh run -port 16664 -url …`）:

```text
ok    stack: up; fcc-proxy's external API at http://127.0.0.1:16664
ok    machine: TEE 0x932f977D625f8cD94eb609e1AC7CA51470AaD588, …
ok    url: https://….trycloudflare.com serves the machine
ok    register: machine 0x932f977D625f8cD94eb609e1AC7CA51470AaD588 registered; …
ok    attestation: the machine attested 0x4336e76d…40d5ed
ok    availability: requested 0x3f547325…b21d90 from https://tee-proxy-coston2-1.flare.rocks
ok    availability: proved
```

対戦（`play.sh グー チョキ`）:

```text
1. 試合を作る（チェーン）
   試合 1 / 判定する TEE 0x932f977D625f8cD94eb609e1AC7CA51470AaD588
2. 2人の手を暗号化して TEE に送る（チェーンは通らない）
3. TEE が判定し、結果だけに署名する
4. 署名を確かめて記録する（チェーン）

結果: Aの勝ち
```

停止（Ctrl-C）:

```text
ok    pause: machine 0x932f977D625f8cD94eb609e1AC7CA51470AaD588 paused
ok    stop: stack removed
```

最初の2回の `fce run` は、トンネルの名前が DNS に載る前に時間切れになりました。3回目に、上の「4. TEE を動かす」の回避手順で起動できました。デプロイから対戦までに使ったのは、失敗した分も含めて約3 C2FLR です（停止の手数料は含みません）。

### 本物の TEE での記録

2026-12-24 に、Google Cloud の Confidential Space でも2試合を動かしました（パー vs グーで「Aの勝ち」、チョキ vs チョキで「あいこ」）。Google の証明とトランザクションは [`janken/gcp/README.md`](janken/gcp/README.md#実際に動かした記録2026-12-24) にあります。

## 未確認のこと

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
