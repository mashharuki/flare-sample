# Firelight Sample — stXRP ボールトを viem で触る

Flare 上の **Firelight**（FXRP を預けて stXRP を受け取るボールト）の仕組みを、Coston2 テストネットで手を動かして理解するためのサンプルです。

すべての書き込みスクリプトは **DRY RUN がデフォルト** です。実際にトランザクションを送るのは `.env` で `DRY_RUN=false` にしたときだけです。テストネット専用の鍵を使ってください。

## Firelight をひとことで

| 用語 | 中身 |
|---|---|
| **FXRP** | XRP を Flare の EVM で使えるようにした FAsset（ERC-20） |
| **stXRP** | Firelight ボールトに FXRP を預けると受け取るシェア（ERC-4626） |
| **為替レート** | 1 stXRP が何 FXRP か。報酬で上がり、スラッシュで下がりうる |
| **ピリオド** | 引き出しの処理単位。リクエストしたピリオドが終わってから受け取れる |

普通の ERC-4626 と違うのは、`redeem` / `withdraw` が **その場で資産を返さない** ことです。stXRP はリクエスト時点で burn され、ピリオド終了後に `claimWithdraw(period)` で FXRP を受け取ります。公式ドキュメントでは、リクエストした時点で報酬が止まり、受け取るまでの間もスラッシュの対象になりうるとされています。

## 2 つの預け方とスクリプトの対応

```
ルート B（Firelight UI / EVM ウォレット）
  03: approve → deposit          ← stXRP を受け取る
  04: redeem                      ← 引き出しリクエスト（stXRP を burn）
       … ピリオド終了を待つ …
  05: claimWithdraw(period)       ← FXRP を受け取る

ルート A（Flare Smart Accounts / XRPL ウォレット、FLR 不要）
  06: XRPL の Payment の memo に 32 バイト命令を入れる
       0x11 deposit / 0x12 redeem / 0x13 claimWithdraw
```

## 前提条件

- Node.js v22 以上
- [Bun](https://bun.sh) v1.0 以上
- 書き込みを試す場合: Coston2 の C2FLR（ガス代）と FTestXRP（`../fxrp-sample` の `bun run 06:direct-mint` で用意できる）

## セットアップ

```bash
cd packages/firelight-sample
bun install
cp .env.example .env
```

## スクリプト一覧

| コマンド | 内容 | 送信 |
|---|---|---|
| `bun run 01:vault-info` | ボールトのアドレス・預かり総額・為替レート・ピリオドを表示 | なし |
| `bun run 02:check-position` | 自分の stXRP 残高、maxDeposit / maxRedeem、引き出しリクエストを表示 | なし |
| `bun run 03:deposit` | FXRP を approve して deposit | DRY RUN デフォルト |
| `bun run 04:request-redeem` | stXRP を redeem して引き出しリクエストを出す | DRY RUN デフォルト |
| `bun run 05:claim-withdraw` | 終わったピリオドの引き出しを受け取る | DRY RUN デフォルト |
| `bun run 06:encode-instructions` | Smart Accounts 用の Firelight 命令（32 バイト）をエンコード・デコード | なし |

## ボールトのアドレスの決め方

ハードコードせず、次の順で決めます（`src/constants.ts` の `resolveFirelightVault`）。

1. `.env` の `FIRELIGHT_VAULT_ADDRESS`（手動指定）
2. `FlareContractsRegistry` → `MasterAccountController.vaults()` で `vaultType = 1`（Firelight）のもの

2 の方法だと Smart Accounts の命令で使う `vaultId` も一緒に分かります。

## まだはっきりしていない点

公式ドキュメントの記述だけでは断定できなかったところです。コード内のコメントにも書いています。

- `withdrawalsOf(period, account)` の戻り値が資産量かシェア量か（スクリプトでは生の値も表示）
- Smart Accounts 命令の `value` の単位（deposit は「lots of FXRP」と書かれているが lot の定義が明記されていない）
- `0x13` claimWithdraw の `value` が量なのかピリオド番号なのか
- テストネットのピリオドの長さ（本番の目安とは違う可能性がある）

XRPL から実際に命令を送る前に、公式の smart-accounts CLI の出力と突き合わせてください。

## ファイル構成

```
firelight-sample/
├── .env.example
├── package.json
├── src/
│   ├── client.ts          # Coston2 の publicClient / walletClient
│   ├── constants.ts       # ABI、ボールトのアドレス解決、共通ヘルパー
│   └── scripts/
│       ├── 01-get-vault-info.ts
│       ├── 02-check-position.ts
│       ├── 03-deposit.ts
│       ├── 04-request-redeem.ts
│       ├── 05-claim-withdraw.ts
│       └── 06-encode-smart-account-instructions.ts
└── README.md
```

## 参考

- [Firelight Vaults（Flare Developer Hub）](https://dev.flare.network/fxrp/firelight)
- [Get Firelight Vault Status](https://dev.flare.network/fxrp/firelight/status)
- [Redeem Assets from Firelight Vault](https://dev.flare.network/fxrp/firelight/redeem)
- [Claim Withdrawals from Firelight Vault](https://dev.flare.network/fxrp/firelight/claim)
- [Smart Accounts: FAsset Instructions](https://dev.flare.network/smart-accounts/fasset-instructions)
- [Firelight 公式ドキュメント](https://docs.firelight.finance)
