# 出典一覧（sources.md）

- 基準日：2026-12-13（JST）。確認日はすべて 2026-12-13。
- 取得方法：公式ページはWeb取得ツール経由で読んだ（このビルド環境のシェルからは docs.firelight.finance と dev.flare.network に直接つながらないため）。ページ本文の要約を読んだので、細かい言い回しは原文で再確認してください。
- 信頼度：**公式**（Firelight / Flare / 標準化団体の一次情報）、**リポジトリ**（このリポジトリのコード）、**二次**（報道・解説。参考扱い）。
- 「使用スライド」はスライド番号（表紙＝1）。付録は46〜59。

| ID | 種別 | タイトル | URL | 公開・更新日 | 確認日 | 根拠にした内容 | 使用スライド |
|---|---|---|---|---|---|---|---|
| S01 | 公式 | Firelight Docs: Introduction | https://docs.firelight.finance/introduction | 記載なし（docs v2） | 2026-12-13 | Firelightの目的、「保険ではない」旨、Phase 1（Launch Vault）とCoverage段階 | 3, 5, 6, 7 |
| S02 | 公式 | Firelight Docs: The Problem | https://docs.firelight.finance/introduction/the-problem | 記載なし | 2026-12-13 | DeFiの事故リスクと既存のカバーが薄い問題 | 4 |
| S03 | 公式 | Firelight Docs: How Firelight Works | https://docs.firelight.finance/introduction/how-firelight-works | 記載なし | 2026-12-13 | ステーカー・プログラム運営者・Risk Consortiumの関係、プレミアムと報酬の流れ | 5, 19, 20, 42 |
| S04 | 公式 | Core Concepts: Coverage Types | https://docs.firelight.finance/core-concepts/coverage-types | 記載なし | 2026-12-13 | 技術的事故（スマコン、オラクル、ガバナンス）と経済的事故（不良債権、デペッグ、償還失敗）、除外事項 | 6, 28 |
| S05 | 公式 | Core Concepts: Periods and Coverage Cycles | https://docs.firelight.finance/core-concepts/periods-and-coverage-cycles | 記載なし | 2026-12-13 | 30日の期間（旧称epoch）、期間境界でのマッチング、期中キャンセル不可 | 7, 19, 30–32 |
| S06 | 公式 | Core Concepts: Vault Architecture | https://docs.firelight.finance/core-concepts/vault-architecture | 記載なし | 2026-12-13 | ERC-4626、担保はFXRPのみ、保護枠（トランシェ）なし | 13, 24, 47 |
| S07 | 公式 | For Program Operators: How Coverage Works | https://docs.firelight.finance/for-program-operators/how-coverage-works | 記載なし | 2026-12-13 | 運営者が30日分のプレミアムを前払い（承認方式で境界時に引き落とし）、一部はvaultへ、一部はNetwork Treasuryへ（比率は非公開）、Cover Token | 19, 20, 22 |
| S08 | 公式 | For Program Operators: Claims Process | https://docs.firelight.finance/for-program-operators/claims-process | 記載なし | 2026-12-13 | 自動対象（請求不要）、期限、報告48h・損失確定24h・審査72h | 28 |
| S09 | 公式 | For Stakers: Staking Overview | https://docs.firelight.finance/for-stakers/staking-overview | 記載なし | 2026-12-13 | FXRPのみ、誰でも参加可、シェア数は増えず1シェアの償還量が増える、Phase 1ポジションの自動移行 | 10, 14–16, 38 |
| S10 | 公式 | For Stakers: Emission Mechanics | https://docs.firelight.finance/for-stakers/emission-mechanics | 記載なし | 2026-12-13 | Base Rate Emissions、Emission Boosts、プロトコル関連報酬（vault外で請求）、Points の式 | 20, 21, 22 |
| S11 | 公式 | For Stakers: Risk and Exposure | https://docs.firelight.finance/for-stakers/risk-and-exposure | 記載なし | 2026-12-13 | First-Loss Buffer→比例スラッシュの順、スラッシュ後もシェア数は同じで償還価値が下がる、DEX価格の乖離はスラッシュではない、同一期間の事故は順番に処理 | 23–27, 29, 33, 34 |
| S12 | 公式 | For Stakers: Deployments | https://docs.firelight.finance/for-stakers/deployments | 記載なし | 2026-12-13 | 審査後すぐ有効、報酬とスラッシュ対象は有効化時から、容量は次の期間境界から | 39, 40 |
| S13 | 公式 | Deployments: Routes to Acquire FXRP | https://docs.firelight.finance/for-stakers/deployments/routes-to-acquire-fxrp | 記載なし | 2026-12-13 | FSA経由（XRPのみ、FLR不要、「手数料はFXRPで」と記載）、FAssets経由（ガスにFLRが必要） | 38–40 |
| S14 | 公式 | Deployments: Guide to Deploying FXRP on Firelight | https://docs.firelight.finance/for-stakers/deployments/guide-to-deploying-fxrp-on-firelight | 記載なし | 2026-12-13 | アプリ手順（Connect Wallet→署名→Vaults→金額→Deposit and Stake→承認→Finish Staking） | 40 |
| S15 | 公式 | For Stakers: Unstaking and Withdrawals | https://docs.firelight.finance/for-stakers/unstaking-and-withdrawals | 記載なし | 2026-12-13 | 申請→スナップショット→待機（開始期間の残り＋1期間＝30〜60日）→手動で引き出し、申請時点で報酬停止、待機中のスラッシュ | 30–32 |
| S16 | 公式 | Risk Consortium: How Claims Are Assessed | https://docs.firelight.finance/risk-consortium/how-claims-are-assessed | 記載なし | 2026-12-13 | 5社・3-of-5、利益相反は不参加、判断は拘束力あり | 28, 59 |
| S17 | 公式 | Risk and Pricing Model: Economic Model | https://docs.firelight.finance/risk-and-pricing-model/economic-model | 記載なし | 2026-12-13 | プレミアムが報酬原資であること、レバレッジの考え方 | 19, 22 |
| S18 | 公式 | Risk and Pricing Model: Capital Adequacy | https://docs.firelight.finance/risk-and-pricing-model/capital-adequacy | 記載なし | 2026-12-13 | CAR＝(FLB＋ステーク資産の時価)／SCR、下限1.2、ローンチ時目標1.75〜2.0、実効レバレッジ1.5〜5.0倍（ローンチ時2.0〜2.5倍） | 27, 29 |
| S19 | 公式 | Protocol Architecture: On-chain Components | https://docs.firelight.finance/protocol-architecture/on-chain-components | 記載なし | 2026-12-13 | コントラクト名とFlareメインネットのアドレス、FLBはUSDT0のカストディ型ウォレット | 41, 44, 51 |
| S20 | 公式 | Protocol Architecture: Claims Liquidation | https://docs.firelight.finance/protocol-architecture/claims-liquidation | 記載なし | 2026-12-13 | 先着順、1事故1スラッシュ、支払能力＝FLB＋清算時の時価、Merkle root＋12時間のクールダウン、MVPではマルチシグが手動分配、回収分はステーカー→FLBの順に戻る | 26–28, 59 |
| S21 | 公式 | Resources: FAQ | https://docs.firelight.finance/resources/faq | 記載なし | 2026-12-13 | 支払いはステーブルコイン、期中キャンセル不可、Consortium構成（Hypernative, Cyfrin, Credora, GFX Labs, Native） | 6, 28 |
| S22 | 公式 | Resources: Glossary | https://docs.firelight.finance/resources/glossary | 記載なし | 2026-12-13 | Launch Vault、Period＝30日、Settlement cooldown 12h、Payout capacity、Recovery bounty、Risk Committee | 7, 28 |
| S23 | 公式 | Resources: Audits and Security | https://docs.firelight.finance/resources/audits-and-security | 記載なし | 2026-12-13 | Phase 1：OpenZeppelin（2025-07-21）、Coinspect（フロント、2025-09-01）、Immunefi競技（2025-12-01）。Phase 2：0xMacro（2026-07-29）、Immunefi競技（レポートリンクなし）。バグバウンティあり | 29, 44 |
| S24 | 公式 | Resources: Links and Contact | https://docs.firelight.finance/resources/links-and-contact | 記載なし | 2026-12-13 | 公式URL（firelight.finance, app, docs, X, Discord, Medium） | 41, 44 |
| S25 | 公式 | Understanding stXRP on Firelight: Share Price, Premiums and Redemption | https://firelight.finance/articles | 2026-11-17 | 2026-12-13 | ERC-4626の考え方、レートは1から始まる、4つの変動要因、DEXは市場価格・アンステークはスナップショット時のレート、Early Contributor RewardsはMerklでFXRPとして請求 | 14–16, 21, 22, 33, 34 |
| S26 | 公式 | How to Deposit into Firelight through Xaman | https://firelight.finance/articles | 2026-12-03 | 2026-12-13 | Flare Smart Accounts xApp→Firelight vault→Mint & Deposit FXRP、最小10 FXRP、1回の署名、手数料（Flareのmint/redeem手数料＋Xamanサービス手数料、送るXRPから差し引き）、FLR不要 | 35–39 |
| S27 | 公式 | Firelight is live: institutional-grade cover for DeFi | https://firelight.finance/articles/firelight-is-live-institutional-grade-cover-for-defi | 2026-10-06 | 2026-12-13 | Coverage開始、報酬はFXRP建てで継続的に流入、USDC建ての手数料をFXRPに変換 | 7, 20 |
| S28 | 公式（プレスリリース） | Chainwire: Firelight launch press release | https://chainwire.org/ | 2026-10-06 | 2026-12-13 | 最初のカバー対象（Sentora USD Protected / RWA vaults）、預入上限の合計$115M、Early Contributor RewardsはPoints比例 | 7, 21 |
| S29 | 公式（コード） | firelight-protocol/firelight-core README | https://github.com/firelight-protocol/firelight-core | 記載なし | 2026-12-13 | FirelightVault は「期間会計・支払い・出金・一時停止・ブロックリスト」を持つERC-4626互換vault、BUSL-1.1 | 47, 51 |
| S30 | 公式 | Flare Dev Hub: Smart Accounts Overview | https://dev.flare.network/smart-accounts/overview | 記載なし | 2026-12-13 | XRPL支払い→FDC→MasterAccountController→PersonalAccount、決定的アドレス、オペレーター | 35–38, 55, 59 |
| S31 | 公式 | Flare Dev Hub: FAsset Instructions | https://dev.flare.network/smart-accounts/fasset-instructions | 記載なし | 2026-12-13 | Firelight系命令（0x11 deposit、0x12 redeem、0x13 claimWithdraw）のバイト配置、valueはlot単位、旧来の担保予約命令は2026年末に廃止予定 | 57, 58 |
| S32 | 公式 | Flare Dev Hub: Custom Instructions / Memo Field | https://dev.flare.network/smart-accounts/custom-instruction | 記載なし | 2026-12-13 | 0xFE（ハッシュ方式、42バイト）と0xFF（PackedUserOperation本体、上限1024バイト）、検査されるのはsender・nonce・callDataのみ | 56, 57 |
| S33 | 公式 | Flare Dev Hub: IMasterAccountController Reference | https://dev.flare.network/smart-accounts/reference/IMasterAccountController | 記載なし | 2026-12-13 | getPersonalAccount、getVaults（型1＝Firelight、2＝Upshift）、手数料関数、executeInstruction | 55, 58 |
| S34 | 公式 | Flare Dev Hub: FAssets Overview | https://dev.flare.network/fassets/overview | 記載なし | 2026-12-13 | Core Vaultへの直接ミント、エージェント担保（vault担保とFLRプール担保）、清算人とチャレンジャー、対応ウォレット | 9, 11, 52 |
| S35 | 公式 | Flare Dev Hub: FDC Overview | https://dev.flare.network/fdc/overview | 記載なし（© Flare 2026） | 2026-12-13 | FdcHubへの要求、50%超の重みで合意、RelayにMerkle root、DAレイヤーから証明、FdcVerificationで検証、Payment型 | 36, 53 |
| S36 | 公式 | Flare Dev Hub: FTSO Overview | https://dev.flare.network/ftso/overview | 記載なし（© Flare 2026） | 2026-12-13 | ブロックごと（約1.1秒）の価格更新、約90秒ごとのアンカー、約100のデータ提供者 | 11, 54 |
| S37 | 標準 | ERC-4626: Tokenized Vaults | https://eips.ethereum.org/EIPS/eip-4626 | 2021-12-22作成、Final | 2026-12-13 | 関数一覧、丸め方向（vaultに有利）、preview関数を価格オラクルに使わない | 13, 47–49 |
| S38 | 標準 | ERC-7540: Asynchronous ERC-4626 Tokenized Vaults | https://eips.ethereum.org/EIPS/eip-7540 | Final | 2026-12-13 | requestDeposit / requestRedeem、Pending→Claimable→Claimed、非同期フローではpreview関数がrevert | 50 |
| S39 | 標準 | ERC-4337: Account Abstraction Using Alt Mempool | https://eips.ethereum.org/EIPS/eip-4337 | 2021-09-29作成、Final | 2026-12-13 | PackedUserOperationの9フィールド、EntryPoint・Bundler・Paymasterの役割、userOpHash | 56 |
| S40 | 公式 | XRPL.org: Consensus Protocol | https://xrpl.org/docs/concepts/consensus-protocol | 記載なし | 2026-12-13 | UNLに基づく合意形成で、資源の競争を必要としない。ステーキングの記述はない | 12 |
| S41 | 公式（ツール） | Marp CLI README / bespoke transitions | https://github.com/marp-team/marp-cli | v4.5.1 | 2026-12-13 | bespokeテンプレート、transitionディレクティブ、モーフィング、発表者ビュー | README |
| S42 | リポジトリ | mashharuki/flare-sample（AGENTS.md, README.md, aa-wallet-sample, fxrp-sample, fdc-hello-world） | https://github.com/mashharuki/flare-sample | HEAD 14ab084 | 2026-12-13 | Payment Referenceのエンコード、命令ID一覧、MasterAccountControllerのアドレス、FDC検証の流れ | 55, 57, 58 |
| S43 | 公式 | OpenZeppelin Docs: ERC-4626 | https://docs.openzeppelin.com/contracts/5.x/erc4626 | 5.x | 2026-12-13 | インフレーション（寄付）攻撃と仮想シェア・decimals offsetによる対策 | 49 |
| S44 | 公式 | Flare News: XRP one-click staking via Xaman（Upshift earnXRP） | https://flare.network/news | 2026-02-26 | 2026-12-13 | この時期のXamanワンクリックはUpshift earnXRP向け（Firelightではない）。混同防止のため記録 | 39（注記） |
| S45 | 二次 | edgex: Firelight launch coverage | （報道記事） | 2026-10 | 2026-12-13 | 最初の3件で$38M分のカバー・プレミアム約$56,913.70、FLB約$1M、TVL約$69.7M（10/14、DefiLlama） | FAQ参考のみ |
| S46 | 二次 | coinalertnews: Xaman one-signature flow | （報道記事） | 2026-12-01 | 2026-12-13 | Xamanサービス手数料0.5%、Smart Accounts約13,000 | FAQ参考のみ |

## 二次情報の扱い

- S45・S46 の数字はスライド本編には載せていない。FAQで触れる場合は「報道ベース・未確認」と明記した。
- First-Loss Buffer の金額（約$1M）は公式ドキュメントに記載がない。スライドの $1M は**架空の例**として依頼文の設定を使っている。

## イラスト素材（v2で追加）

- 本編のイラスト15点（`assets/illust/*.svg`）は、この資料のために描いたオリジナルのSVGです。外部の素材は使っていません。
- いらすとやの素材を使う予定でしたが、作業環境から `www.irasutoya.com` と画像配信元への接続が拒否され、ダウンロードできませんでした。利用規約（商用・非商用とも無料、商用の制作物で21点以上は要相談、クレジット不要、素材自体の再配布は不可）は2026-12-12時点の内容を確認済みです。
- 差し替え候補と手順は `assets/illust/IRASUTOYA.md` にまとめました。PNGを `assets/images/irasutoya/<同じ名前>.png` に置くと、ビルド時に自動で差し替わります。
