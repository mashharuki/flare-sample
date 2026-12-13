# FXRP Sample — Flare FAssets スタータープロジェクト

Flare Network の主要機能 **FXRP (FAssets)** を学ぶためのスタータープロジェクトです。

## FXRP とは

FXRP は Flare の **FAssets** システムが生み出す ERC-20 トークンで、XRP Ledger の XRP を Flare の EVM 上で使えるようにラップしたものです。

| 特徴 | 説明 |
|---|---|
| **トラストレス** | FDC（Flare Data Connector）による XRPL 上の XRP 支払い検証 |
| **過剰担保** | エージェントが FLR/ステーブルコインで担保を提供 |
| **償還可能** | FXRP → XRP にいつでも戻せる |
| **DeFi 対応** | 通常の ERC-20 として Flare DeFi で利用可能 |

## ミントフロー

> **注意（FAssets v1.3 以降）**: 標準のミント方式は、XRPL から Core Vault への 1 回の送金（Executor が FDC 証明を中継）に変わりました。以下は従来の担保予約フロー（legacy）で、このサンプルのスクリプトはその仕組みを学ぶためのものです。償還ではエージェントが引き続き必要です。最新の仕様は [Flare Developer Hub](https://dev.flare.network/fassets/overview) を参照してください。

```
Step 1: reserveCollateral()     (Flare トランザクション)
   ↓
Step 2: XRP を XRPL でエージェントに送付
   ↓
Step 3: FDC で XRP 支払いを証明（attestation）
   ↓
Step 4: executeMinting() → FXRP 受け取り
```

## 前提条件

- Node.js v22 以上
- [Bun](https://bun.sh) v1.0 以上

## セットアップ

```bash
cd packages/fxrp-sample
bun install
cp .env.example .env
```

テスト用トークンは [Coston2 フォーセット](https://faucet.flare.network/coston2) から取得してください。

## スクリプト一覧

| スクリプト | 内容 | 秘密鍵 |
|---|---|---|
| `01-get-fxrp-address.ts` | FXRP トークンアドレスの取得 | 不要 |
| `02-get-fassets-settings.ts` | ロットサイズ・XRP/USD 価格 | 不要 |
| `03-list-agents.ts` | 利用可能エージェント一覧 | 不要 |
| `04-reserve-collateral.ts` | 担保予約（ミント Step 1）| 必要 |
| `06-direct-mint.ts` | ダイレクトミント（XRPL → Core Vault の 1 回送金で FXRP を取得）| XRPL seed |

### 読み取り専用スクリプト（秘密鍵不要）

```bash
# FXRP のトークンアドレスを取得
bun run 01:get-fxrp-address

# ロットサイズと XRP/USD 価格を確認
bun run 02:get-fassets-settings

# エージェント一覧（手数料・空きロット数）を確認
bun run 03:list-agents
```

### 書き込みスクリプト（DRY RUN デフォルト）

```bash
# 担保予約のシミュレーション（送信なし）
bun run 04:reserve-collateral

# 実際に送信する場合
DRY_RUN=false bun run 04:reserve-collateral
```

> **注意**: `04-reserve-collateral.ts` は実行すると CRF（担保予約手数料）が発生します。  
> ミント失敗時も CRF は返金されません。まず Coston2 テストネットで試してください。

### ダイレクトミント（FXRP を手に入れる）

FAssets v1.3 以降の標準のミント方法です。XRPL から Core Vault に XRP を 1 回送るだけで、Executor が Flare 側で確定し、指定したアドレスに FXRP が届きます。`firelight-sample` の `03:deposit` に必要な FTestXRP は、この方法で用意できます。

1. [XRPL Testnet フォーセット](https://xrpl.org/resources/dev-tools/xrp-faucets) でテスト用ウォレットと XRP を取得する
2. `.env` に次を設定する（`XRPL_SEED` はテストネット専用の seed）

   ```
   XRPL_SEED=sXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   MINT_RECIPIENT=0x...   # FXRP を受け取る Flare アドレス（省略時は PRIVATE_KEY のアドレス）
   MINT_AMOUNT=2          # 受け取りたい FXRP の量（手数料は別途上乗せ。省略時は 2）
   ```

3. まず DRY RUN で送金額・手数料・メモを確認し、問題なければ実行する

   ```bash
   bun run 06:direct-mint                  # 送金なし（内容の確認のみ）
   DRY_RUN=false bun run 06:direct-mint    # XRPL へ送金し、FXRP の着金を待つ
   ```

> **注意**: 送金額が最低手数料を下回る、宛先やメモが誤っている場合、XRP は回収できません。Core Vault のアドレスと手数料はオンチェーンから取得して計算します。レート制限や大口ミント（100,000 FXRP 以上）は Executor の実行が遅延することがあります。

実際に発行したトランザクション

[0x1cf02862c84f2653500c3615b663aa5bde3a345337bd48bcdce15a52b189bc5f](https://coston2-explorer.flare.network/tx/0x1cf02862c84f2653500c3615b663aa5bde3a345337bd48bcdce15a52b189bc5f)

## プロジェクト構造

```
fxrp-sample/
├── src/
│   ├── constants.ts        # フィードID・ABI
│   ├── directMinting.ts    # ダイレクトミントのメモ生成・手数料計算
│   └── scripts/
│       ├── 01-get-fxrp-address.ts      # Registry → AssetManager → fAsset()
│       ├── 02-get-fassets-settings.ts  # getSettings() + FTSOv2 価格
│       ├── 03-list-agents.ts           # getAvailableAgentsDetailedList()
│       ├── 04-reserve-collateral.ts   # reserveCollateral() (DRY RUN)
│       └── 06-direct-mint.ts          # XRPL → Core Vault ダイレクトミント (DRY RUN)
├── .env.example
├── package.json
└── tsconfig.json
```

## 重要な概念

### FlareContractsRegistry

`0xaD67FE66660Fb8dFE9d6b1b4240d8650e30F6019`（全ネットワーク共通）

FXRP やその他 Flare コントラクトのアドレスはネットワークによって異なるため、**必ずレジストリ経由で取得**します。ハードコードは禁止。

```typescript
// 正しい方法: レジストリから動的に解決
const assetManagerAddress = await registry.read.getContractAddressByName(["AssetManagerFXRP"]);
const fxrpAddress = await assetManager.read.fAsset();
```

### ロット（Lot）

ミントの最小単位。`02-get-fassets-settings.ts` で確認できます（Coston2 では通常 10〜20 XRP）。

### エージェント

XRP を預かり担保を提供する参加者。ミント時は `feeBIPS`（手数料）と `freeCollateralLots`（空き容量）を基準に選択します。

## 参考リンク

- [FXRP 概要](https://dev.flare.network/fxrp/overview)
- [FAssets ミント](https://dev.flare.network/fassets/developer-guides/fassets-mint)
- [FAssets 設定値](https://dev.flare.network/fassets/developer-guides/fassets-settings-node)
- [エージェント一覧](https://dev.flare.network/fassets/developer-guides/fassets-list-agents)
- [Coston2 エクスプローラー](https://coston2-explorer.flare.network)
- [Coston2 フォーセット](https://faucet.flare.network/coston2)
