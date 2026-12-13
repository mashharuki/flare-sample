# 調査メモ（research.md）

Flare Japan 第4回 X Space「Firelight 徹底解説」用の事実整理です。

- 基準日：2026-12-13（JST）。出典IDは [sources.md](./sources.md) を参照。
- 表記ルール
  - **確認済み**：公式情報で確認できた事項。
  - **推論**：公式情報から筆者が組み立てた説明。
  - **未確認**：一次情報で確かめられなかった事項。
  - **公式情報からは判断できない**：公式が触れていない事項。
- ローンチ期（Phase 1、2025年〜）の仕様と、現在（Coverage段階、2026-10-06〜）の仕様を分けて書いています。スライドは**現在の仕様**で説明します。

---

## 0. 依頼文の主張の検証結果

| 依頼文の主張 | 判定 | 根拠・補足 |
|---|---|---|
| Firelightは「XRPを預けて増やす」だけではなく、XRPをDeFiの経済的なセキュリティとして使い、リスクを引き受ける対価として報酬を得る仕組み | **確認済み（言い換えあり）** | 公式は「DeFiプロトコル向けのカバー（補償）をFXRPのステーキングで支える」と説明（S01, S03）。報酬の原資は運営者が払うプレミアム（S07, S10）。「保険ではない」と明記（S01, S21）。 |
| 2026年10月6日にカバー機能がローンチ | **確認済み** | Coverage（feature-complete）段階の開始。期間が1日→30日に変更（S05, S22, S27, S28）。 |
| stXRPは報酬で枚数が増えるのではなく、1枚あたりの価値が増える | **確認済み** | ERC-4626。シェア数は増えず、1シェアの償還量が増える（S09, S25）。 |
| 損失時はFirst-Loss Bufferが先に負担 | **確認済み** | 承認後、FLB→ステーカーへの比例スラッシュの順（S11, S20）。 |
| 引き出しに時間がかかる | **確認済み** | 開始期間の残り＋次の1期間＝**30〜60日**（S15）。 |
| XamanからFirelightに預けられる | **確認済み** | Flare Smart Accounts xApp 経由、最小10 FXRP、1回の署名（S26、2026-12-03）。 |
| ERC-7540に準拠 | **公式情報からは判断できない** | 公式はERC-4626互換と、独自の期間ベース出金申請を説明するのみ（S06, S15, S29）。 |
| 監査済み | **確認済み（ただし「監査済み＝安全」ではない）** | S23。Phase 2の Immunefi 競技はレポートリンクなし。 |

---

## 1. Firelightとは

- **目的（確認済み、S01–S03）**：DeFiプロトコルの事故（ハッキング、オラクル障害、デペッグなど）に備える「カバー」を提供する。原資は、FXRPをステークしたステーカーの資本。
- **保険ではない（確認済み、S01, S21）**：保険契約を作らない。支払いの可否は Risk Consortium が判断し、支払えるのは First-Loss Buffer＋ステーク資産の時価まで（S20）。
- **段階（確認済み）**
  - Phase 1：Launch Vault による単一資産ステーキング（stXRP）。期間は1日（S22）。
  - Coverage（feature-complete）：2026-10-06開始。期間は30日（旧称epoch）。Phase 1のポジションは自動で移行し、移行時点からスラッシュ対象（S09）。
- **最初のカバー（確認済み、S28）**：Sentora の USD Protected / RWA vaults。ローンチ時の預入上限は合計$115M。

### 登場人物（確認済み、S03, S16, S21, S22）

| 役割 | 何をするか |
|---|---|
| ステーカー | FXRPを預けてstXRPを受け取る。誰でも参加可（permissionless）。 |
| プログラム運営者（Program Operator） | カバーを買う側。MVPでは許可制（AML・制裁リスト審査）。30日分のプレミアムを前払いし、Cover Token（NFT）を受け取る。 |
| エンドユーザー | 運営者のサービス（例：保護付きvault）の利用者。 |
| Curator | 事故時に損失スケジュールを準備。 |
| Risk Consortium | Hypernative, Cyfrin, Credora, GFX Labs, Native の5者。3-of-5で承認または却下。利益相反のあるメンバーは投票しない。判断は拘束力があり、Networkは覆せない。 |
| Firelight Network(s) | 事故のオンチェーン登録、Treasury、First-Loss Bufferの保有。MVPではマルチシグが支払いを手動実行（S20）。 |
| Risk Committee | Consortiumとは別の組織（S22）。 |

---

## 2. XRP / FXRP / stXRP

| | XRP | FXRP | stXRP |
|---|---|---|---|
| 場所 | XRP Ledger | Flareネットワーク（EVM） | Flareネットワーク（EVM） |
| 正体 | XRPLのネイティブ資産 | FAssetsでXRPを1:1で裏付けたトークン | Firelight vault（ERC-4626）のシェア |
| 増え方 | — | — | 枚数は増えず、1枚の償還価値が変わる |
| 主なリスク | 価格 | FAssetsの仕組み（エージェント、担保、オラクル） | ＋スラッシュ、スマコン、出金待機 |

- **FAssets（確認済み、S34）**
  - v1.3ではXRPをCore Vault（資産ごとのマルチシグ）に送る「直接ミント」が中心。
  - エージェントがvault担保（USDTなど）とFLRのプール担保を差し入れる。
  - 清算人とチャレンジャーが不正を監視し、償還はエージェント経由。
  - FTSO（価格）とFDC（外部チェーンの証明）を使う。
- **XRPLにはネイティブのステーキングがない（推論）**：XRPLはUNL（信頼するバリデータのリスト）にもとづく合意形成で、資源の競争を必要としない（S40）。公式ページにステーキングの記述はない。FirelightでいうステーキングはXRPLの合意形成への参加ではなく、Flare上のvaultにFXRPを預けてリスクを引き受けることを指す。
- **stXRPは常にXRPと1:1ではない（確認済み）**：レートは1から始まり、報酬で上がり、スラッシュで下がる（S11, S25）。DEXでの価格はさらに市場で決まる。

---

## 3. ERC-4626

- **確認済み（S37）**：単一のERC-20資産を預けてシェア（これもERC-20）を受け取るvaultの標準。
  - 関数：asset / totalAssets / convertToShares / convertToAssets / max・preview・deposit / mint / withdraw / redeem。
  - 丸めは常にvaultに有利（発行シェアは切り捨て、必要量は切り上げ）。preview関数は操作されうるので価格オラクルに使わない。
- **インフレーション（寄付）攻撃（確認済み、S43）**：空のvaultで攻撃者が1単位だけ預け、大量に寄付してシェア価格をつり上げると、次の預入が0シェアに切り捨てられる。対策は仮想シェア・仮想資産とdecimals offset。
  - Firelightが具体的にどの対策を採用しているかは**未確認**（コントラクトのソースを取得できなかった）。
- **Firelightでの使い方（確認済み、S06, S09, S29）**
  - FirelightVaultはERC-4626互換で、「期間会計・支払い・出金・一時停止・ブロックリスト」を持つ（ライセンスBUSL-1.1）。
  - 担保資産はFXRPのみ。保護枠（トランシェ）はない。
- **ERC-7540との関係**：ERC-7540は非同期の申請（requestDeposit / requestRedeem、Pending→Claimable→Claimed）を標準化したもの（S38）。Firelightの出金申請は似た考え方だが、**ERC-7540準拠かどうかは公式情報からは判断できない**。

### 架空の数値例（依頼文の設定、価格一定）

- vault 1,000 FXRP / 1,000 stXRP → レート 1.00
- 報酬で 1,100 FXRP → レート 1.10（stXRPは1,000枚のまま）
- 200 FXRP の損失 → 900 FXRP → レート 0.90
- レート1.10のとき110 FXRPを預ける → 100 stXRP を発行（110 ÷ 1.10 = 100）。預入後は 1,210 FXRP / 1,100 stXRP で、レートは1.10のまま。

---

## 4. 報酬の経済学

- **原資はプレミアム（確認済み）**
  - 運営者が30日分のプレミアムを前払いする（承認方式で、期間境界に引き落とし）（S07）。
  - プレミアムは期中に固定で、期中キャンセルはできない（S05, S21）。
  - 一部はvaultへ複利で入り、一部は Network Treasury へ。**比率は非公開**（S07）。
- **報酬の種類（確認済み、S10, S25, S27, S28）**
  1. **Base Rate Emissions**：プレミアム原資。FXRPに変換して定期的にvaultへ流し込む → 償還価値が上がる。
  2. **Emission Boosts**：プレミアムへの上乗せ。同じくvault内に入る。
  3. **プロトコル関連報酬**：vaultの外。請求（claim）して受け取る。
  4. **Firelight Points**：(保有stXRP＋DeFiで使っているstXRP)×保有時間×weightedBoost。毎時スナップショット。プレミアムへの請求権ではない。
  5. **Early Contributor Rewards**：最初のプロトコル報酬をPoints比例で早期参加者へ。MerklのポータルでFXRPとして請求（S25, S28）。
- **利回りを動かす4つの要因（確認済み、S25）**：カバー需要、ブースト、変換時のXRP価格、総ステーク量。
  - レートの伸びはおおむね「年間に追加されるFXRP ÷ vault内の既存FXRP」と説明されている。
- **APYは公式に固定値として公表されていない**（スライドでは数字を出さない）。
- **なぜ運営者が払うのか（推論＋確認済み）**：運営者は自社の利用者向けにカバー付き商品を出せる（例：Sentora USD Protected、S28）。事故時に支払いを受けられる権利（Cover Token）の対価として払う。

---

## 5. スラッシングとリスク

- **スラッシング**：承認された事故の損失を、ステーカーのvault資産から差し引くこと（S11, S20）。
- **順番（確認済み）**
  1. First-Loss Buffer（FLB）
  2. ステーカーへの比例スラッシュ
  3. ステーブルコインへの清算（Liquidation Execution Service）
  4. Cover Tokenの受益者へ支払い

  清算のスリッページはFLBが吸収する（S11）。
- **FLB（確認済み、S19）**：USDT0を入れたカストディ型ウォレット。**金額は公式ドキュメントに記載なし**（報道では約$1M、S45、未確認）。
- **スラッシュの性質（確認済み、S11, S20）**
  - 金額は指示を生成した時点で確定する。
  - 同じ期間の事故は順番に処理し、1つの事故につきスラッシュは1回。
  - スラッシュ後もシェア数は同じで、償還価値が下がる。
- **上限**
  - 支払能力＝FLB＋清算時の時価。足りない場合は比例配分（S20）。
  - 期限は、事故が確認された期間の次の期間末。それまでに決着しない事故には支払いなし（S08, S21）。
- **最大損失**：ステーカー側の上限は公式に明示されていない（**公式情報からは判断できない**）。理論上は全額を失う可能性がある（推論）。
  - 資本の目安は、CAR下限1.2、ローンチ時目標1.75〜2.0（S18）。
- **回収（確認済み、S20）**：後から資金が回収された場合はステーカー→FLBの順に戻る。回収者へのバウンティあり。
- **審査の流れ（確認済み、S08, S16, S21）**

  | 段階 | 担当 | 目標時間 |
  |---|---|---|
  | 検知 | — | — |
  | 事故の登録（Cover Tokenの凍結、デプロイ停止） | Firelight Networks | — |
  | 報告 | ZeroShadow | 48時間 |
  | 損失スケジュール | Curator | 24時間 |
  | 承認または却下 | Consortium | 72時間 |
  | 精算（Merkle root＋12時間のクールダウン） | — | — |

  合計目標は144時間。
- **カバー対象（確認済み、S04）**
  - 技術的事故（スマコンの脆弱性、オラクル障害、ガバナンス攻撃）：上限まで。
  - 経済的事故（仕組みの失敗による不良債権、デペッグ、償還失敗）：サブリミットあり。
  - 除外事項多数。
- **リスク一覧（推論で整理）**
  - スラッシュ
  - スマートコントラクト（監査済みでもゼロではない）
  - FXRP / FAssetsの仕組み
  - オラクル
  - 運用・中央集権要素（マルチシグによる手動支払い、許可制の運営者、ブロックリストと一時停止）
  - 流動性（30〜60日待ち、DEX価格の乖離）
  - フィッシング
- **監査（確認済み、S23）**
  - OpenZeppelin（2025-07-21）
  - Coinspect（フロントエンド、2025-09-01）
  - Immunefi 競技（2025-12-01）
  - 0xMacro（2026-07-29）
  - Immunefi 競技（Phase 2、レポートリンクなし）
  - バグバウンティあり

---

## 6. アンステークと出金

- **流れ（確認済み、S15）**
  1. 申請（initiate）：stXRPを償還し、その時点の価値をスナップショット。
  2. 待機：開始期間の残り＋次の1期間。
  3. 引き出し（withdraw）：手動のトランザクション。
- **待機期間**：30〜60日。例：Period 0 の10日目でも29日目でも、引き出せるのは Period 1 の終了時。
- **申請時点で報酬は止まる。**
- **スナップショットは上限**：その後のスラッシュで減ることがある。
  - 申請した期間の残りは、新しい事故に対してもフルにさらされる。
  - 次の調整期間（reconciliation）は新規事故の対象外。ただし前の期間に起きた事故のスラッシュは受ける。
- **なぜ待つのか（推論）**：期間の途中で資本が抜けると、すでに売ったカバーの支払能力が下がる。申請分は次期間の容量から外される（S15）。
- **DEXで売る出口（確認済み、S11, S25）**：DEXでのstXRP価格は市場が決める。償還レートとのずれはスラッシュではない。すぐ現金化できる代わりに、割安で売る可能性がある。

---

## 7. Flare Smart Accounts

- **概要（確認済み、S30, S33）**：XRPLのアドレスごとに、Flare上のスマートアカウント（PersonalAccount）がある。
  - アドレスは決定的に計算できる（`getPersonalAccount`）。
  - XRPLのPaymentに命令（メモ / Payment Reference）を付けると、FDCの証明を使って MasterAccountController が PersonalAccount に実行させる。
- **流れ（確認済み、S30）**
  - 命令方式：XRPLでオペレーターのアドレスへ支払い（メモ付き）→ FDCのPayment証明 → `executeInstruction(IPayment.Proof, …)` → PersonalAccount が実行。
  - 直接ミント方式：Core Vaultへ支払い → AssetManager `executeDirectMinting` → `handleMintedFAssets` → PersonalAccount。
- **v2レビューでの追記（2026-12-13に公式ドキュメントを再確認、S30）**
  - 公式が勧めるのは直接ミント方式。XRPLでCore Vaultのアドレスへ支払う → エグゼキューターが `AssetManager.executeDirectMinting` を呼ぶ → ミントされたFXRPがまず MasterAccountController に届く → `handleMintedFAssets` が PersonalAccount を特定（なければ作成）し、エグゼキューター手数料をミント額から差し引いて、メモの命令を渡す。
  - 命令方式（オペレーターのアドレスへ支払い＋FDC証明）は、すでにFXRPを持つ人向けの経路。担保予約を使う古い経路は2026年末で廃止予定。
  - v1のシーケンス図（35–37）は命令方式だけを描き、FXRPのミント段とエグゼキューターが抜けていたため、v2で直接ミント方式の7段に描き直した。
  - ミントから預け入れまでが1つの取引で完結するかは、公式ドキュメントでは確認できなかった（**未確認**）。
- **安全確認（確認済み）**
  - transaction IDの再利用防止。
  - 受取先がオペレーターのアドレスであること。
  - 送金元がアカウントの持ち主であること。
- **Firelight命令（確認済み、S31）**
  - 0x11 deposit：byte 2–11 が value（**lot単位**）、14–15 が vaultId。
  - 0x12 redeem、0x13 claimWithdraw。
- **カスタム命令（確認済み、S32）**
  - 0xFE：42バイト（命令ID, walletId, executorFee（uint64）, userOpHash）。
  - 0xFF：10バイトのヘッダ＋`abi.encode(PackedUserOperation)`、上限1024バイト。
  - 検査されるのは sender・nonce・callData のみ。
- **ERC-4337との関係（推論）**：PackedUserOperationの形式は借りているが、EntryPoint・Bundler・Paymasterは使わない。「ERC-4337準拠のウォレット」と言うのは不正確。
- **CREATE2の入力（salt など）**：公式ドキュメントに記載なし（**未確認**）。付録では一般式のみを示す。
- **手数料（確認済み、S26）**
  - Xaman経由ではFlareのmint/redeem手数料＋Xamanのサービス手数料が、送るXRPから差し引かれる。FLRは不要。
  - 一方、docsのRoutesページは「手数料はFXRPで」と書いており、表記が揺れている（S13）。
  - Xamanの手数料率（0.5%）は報道のみ（S46、**未確認**）。
- **時期の注意（確認済み、S44）**：2026年2月のXamanワンクリックはUpshift earnXRP向けで、Firelight向けではない。Firelight向けは2026-12-03の記事。

---

## 8. 使い方

- **ルートA：XRPLウォレット（Xaman）＋Smart Accounts（確認済み、S26）**
  1. Xamanで Flare Smart Accounts xApp を開く。
  2. Firelight vault を選ぶ。
  3. 「Mint & Deposit FXRP」を選び、金額を入力（最小10 FXRP）。
  4. 1回署名する。
  - 出金：申請 → 待機 → 手動で引き出し → 任意でFXRP→XRPに償還。
- **ルートB：EVMウォレット（確認済み、S13, S14）**
  1. FXRPを用意する（FSA経由ならFLR不要。FAssets経由ならガス用のFLRが必要）。
  2. app.firelight.finance で Connect Wallet → 署名 → Vaults → 金額 → Deposit and Stake → 承認 → Finish Staking。
  - 最低額・手数料・対応ウォレットはこのページに記載なし。
- **安全チェック**
  - 公式URL（S24）を確認する。
  - ネットワークはFlareメインネット（chain ID 14）。
  - コントラクトのアドレスを確認する（S19）。
  - Mediumなどに公式と紛らわしいアカウントがある。
  - 秘密鍵・シードを入力させるサイトは詐欺。

---

## 8.5 Firelightのコントラクト（Flareメインネット、S19、2026-12-13にWeb取得ツールで確認）

| 名前 | アドレス |
|---|---|
| FirelightVault（stXRP） | `0x4C18Ff3C89632c3Dd62E796c0aFA5c07c4c1B2b3` |
| CoverNFT | `0x366c04e2EA7967f8ea72877f441D71D047441c78` |
| CoverOrderAllocator | `0x462790656e03DA468c1b939a5c3F7AD6F0Cd30aE` |
| IncidentManager | `0xE9041819be57C22f985Dc4237ba0B448e6Bb86aD` |
| VaultRewardDistributor | `0x62db69e2214e88d584fcB7dF38903059a364807a` |
| FtsoChainlinkAdapter（XRP/USD） | `0x51de9778367BF7A2632fdDbC5aD710f2B79CF20D` |
| First-Loss Buffer（USDT0） | `0xF948c82b0ecdFa75DAE72F135163C7c038405649` |

- FXRPのアドレスはこのページに記載なし。
- 公式リンク（S24）：https://x.com/Firelightfi 、https://medium.com/@Firelight 、Discord招待リンク。サイト・アプリ・ドキュメントは firelight.finance / app.firelight.finance / docs.firelight.finance。
- 注意：アドレスはWeb取得ツールの要約経由で読んだ。使う前に公式ページで1文字ずつ照合すること。

---

## 9. リポジトリ（flare-sample）との差分（S31–S33, S42）

| 項目 | リポジトリ | 現在の公式ドキュメント |
|---|---|---|
| Firelight deposit の value | コメントでは「wei」 | lot 単位 |
| getVaults の戻り値 | タプル配列 | 別々の配列（型1＝Firelight、2＝Upshift） |
| カスタム命令 | `registerCustomInstruction` を使う旧API | 現在のリファレンスにない。メモ 0xFE / 0xFF ＋ PackedUserOperation |
| 担保予約系命令（0x00 など） | 掲載あり | レガシー。2026年末に削除予定 |

いずれも付録スライド（58）で「サンプルは学習用。実装時は最新ドキュメントを優先」と注記。

---

## 10. 未確認・判断できない事項のまとめ

- First-Loss Bufferの正確な金額（公式記載なし）
- プレミアムのvault / Treasuryの配分比率
- APY（固定値の公表なし）
- アプリでの最低・最高預入額（Xaman経由のmint最小10 FXRPのみ確認）
- 現在の預入上限（ローンチ時$115Mのみ確認）
- コントラクトの正確な関数名・インフレーション攻撃対策（ソース未取得）
- PersonalAccountのCREATE2の入力
- stXRPを使える外部DeFi（公式の一覧を確認できず）
- Phase 2 Immunefi競技のレポート
- Xamanのサービス手数料率（報道のみ）
- ERC-7540準拠の有無（公式情報からは判断できない）
- Cover Tokenの規格表記揺れ（本文ERC-721、表ではERC-7621）
- Smart Accountsで、ミントからvaultへの預け入れまでが1つの取引で完結するか
- XRPL本体のSingle Asset Vault（XLS-65）の有効化状況（スライド8のノートでは「XRPL本体に今あるFirelightのvaultではない」とだけ述べる）
