---
marp: true
theme: firelight
lang: ja
title: Firelight 徹底解説 — Flare Japan X Space #4
description: XRP保有者のためのFirelight学習資料（コミュニティ学習用・投資助言ではありません）
author: Flare Japan コミュニティ
paginate: true
transition: fade 0.35s
footer: Flare Japan X Space #4｜コミュニティ学習資料（非公式・投資助言ではありません）
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

<div class="kicker">FLARE JAPAN X SPACE #4 ｜ AMA</div>

# Firelight 徹底解説

<p class="mid" style="margin-top:10px">XRPを「DeFiを守る資本」として働かせる仕組み</p>

<div class="row" style="margin-top:34px;gap:18px">
<div class="tok xrp sm">XRP</div><div class="arr"></div>
<div class="tok fxrp sm">FXRP</div><div class="arr"></div>
<div class="tok st sm">stXRP</div>
</div>

<div class="meta">進行：Taro ／ 解説：Haruki ／ XRPL開発者の視点：Masuda<br>情報は2026年12月13日時点。コミュニティによる学習資料で、投資助言や勧誘ではありません。</div>

<!--
【話すこと】こんばんは、Flare Japanの第4回X Spaceへようこそ。今日のテーマはFirelightです。XRPを預けると報酬がもらえるサービス、という印象を持っている方が多いと思いますが、今日は一歩踏み込んで、その報酬がどこから来て、どんなリスクと引き換えなのかまで、順番にほどいていきます。進行はTaroさん、解説は私Haruki、XRPLの開発者目線のコメントをMasudaさんにお願いしています。
【言い換え】XRPを「働かせる」ときに、何をして、何を背負うのかを知る時間です。
【補足】このスライドはコミュニティが公式情報をもとに作った学習資料です。数字や仕様は2026年12月13日時点で、変わることがあります。
【誤解】この配信は特定の金融商品をすすめるものではありません。
【想定質問】「スライドはどこで見られる？」→配信後に共有します。
【出典】sources.md 全体
【つなぎ】まず、今日答えたい10の問いを見てみましょう。
-->

---

<!-- _header: "**第0章** はじめに" -->

## 今日は、この10の問いに答えます

<div class="stage">
<div class="grid g5" style="font-size:24px;line-height:1.4">
<div class="card"><span class="num" style="color:var(--st)">Q1</span><br>Firelightとは？何の問題を解く？</div>
<div class="card"><span class="num" style="color:var(--st)">Q2</span><br>XRP・FXRP・stXRPの違いは？</div>
<div class="card"><span class="num" style="color:var(--st)">Q3</span><br>なぜXRPLのXRPでステーキングできる？</div>
<div class="card"><span class="num" style="color:var(--st)">Q4</span><br>ERC-4626って何？</div>
<div class="card"><span class="num" style="color:var(--st)">Q5</span><br>stXRPの枚数が増えないのに、なぜ報酬？</div>
<div class="card"><span class="num" style="color:var(--st)">Q6</span><br>報酬は誰が、なぜ払う？</div>
<div class="card"><span class="num" style="color:var(--st)">Q7</span><br>スラッシングとは？</div>
<div class="card"><span class="num" style="color:var(--st)">Q8</span><br>なぜ引き出しに時間がかかる？</div>
<div class="card"><span class="num" style="color:var(--st)">Q9</span><br>Smart Accountsは何をしてくれる？</div>
<div class="card"><span class="num" style="color:var(--st)">Q10</span><br>どんなリスクがある？</div>
</div>
</div>

<!--
【話すこと】今日のゴールは、この10個の問いに自分の言葉で答えられるようになることです。前半はFirelightの全体像とトークンの関係、真ん中で報酬とリスク、後半で実際の使い方とSmart Accountsを扱います。最後のQ&Aでは、ここに入っていない質問も歓迎します。
【言い換え】「何を預けて、何を受け取り、何を背負うのか」を順番に見ていきます。
【補足】最後のまとめスライドで、10問すべてに一言ずつ答えを返します。
【誤解】全部を覚えなくて大丈夫です。資料は配信後に読み返せます。
【想定質問】「エンジニア向けの話は？」→付録に、ERC-4626の関数やSmart Accountsの命令のバイト配置をまとめています。
【出典】—
【つなぎ】では最初に、今日いちばん伝えたいことを一言で言います。
-->

---

<!-- _header: "**第0章** はじめに" -->

## 「預けて増やす」ではなく「リスクを引き受けて報酬を得る」

<div class="stage">
<div class="card ng center" style="width:360px">
<span class="tag warn">よくある理解</span>
<p class="mid" style="margin-top:18px">預けると<br>増える？</p>
</div>
<div class="arrbox"><div class="arr w"></div><span class="label">正しくは</span></div>
<div class="card hl a-in row" style="width:680px;gap:18px">
<img src="assets/illust/shield.svg" class="illu l" alt="">
<div><span class="tag ok">Firelightの実際</span>
<p class="say" style="margin-top:12px">XRPで<em>DeFiを守る側</em>に立ち、<br>リスクの<em>対価</em>として<br>報酬を得る</p></div>
</div>
<div class="src">出典：S01, S03, S07</div>
</div>

<!--
【話すこと】今日いちばん持ち帰ってほしいのはこの一文です。Firelightは、単にXRPを預けて増やすサービスではありません。XRPをDeFiの経済的なセキュリティとして活用し、リスクを引き受ける対価として報酬を得る仕組みです。つまり、ステーカーは守られる側ではなく、守る側に立ちます。事故が起きて支払いが必要になれば、ステーカーの資産から差し引かれることがあります。
【言い換え】火災保険の会社に資本を出す側、に近い立場です。ただしFirelightは保険ではない、という点は後で詳しく説明します。
【補足】公式ドキュメントは、DeFiプロトコル向けの「カバー」をFXRPのステーキングで支える、と説明しています。報酬の原資はカバーを買う運営者が払うプレミアムです。
【アニメ】右のカードがふわっと現れます。
【誤解】「元本が保証されている」「必ず増える」ではありません。
【想定質問】「じゃあ危ないの？」→リスクの中身と、それを抑える仕組みの両方を後半で説明します。
【スライドから移した説明】画面では「預けると増える？」と「守る側に立ち、リスクの対価として報酬を得る」だけを残しました。公式の言い方は「XRPをDeFiの経済的なセキュリティとして差し出す」です。
【出典】S01, S03, S07
【つなぎ】なぜこういう仕組みが必要なのか、DeFiの事故から見ていきます。
-->

---

<!-- _header: "**第1章** なぜFirelight？" -->

## DeFiで事故が起きると、損をかぶるのは利用者

<div class="stage col">
<div class="row" style="gap:16px;align-items:center">
<div class="card center" style="width:230px"><p style="font-size:30px;font-weight:700">DeFi<br>プロトコル</p></div>
<div class="who"><img src="assets/illust/hacker.svg" class="illu" alt=""><span class="label" style="color:var(--loss-text)">ハッキング・<br>オラクル障害</span></div>
<div class="arr r w"></div>
<div class="who"><img src="assets/illust/user-sad.svg" class="illu l" alt=""><h3 style="color:var(--loss-text)">利用者が損をする</h3></div>
</div>
<div class="card" style="width:900px;text-align:center;margin-top:18px"><p class="say" style="font-size:30px">備えがないと、<em>大口の資金</em>は入ってこない</p></div>
<div class="src">出典：S02</div>
</div>

<!--
【話すこと】DeFiでは、プロトコルがハッキングされたり、価格を伝えるオラクルが壊れたりすると、預けていた利用者の資金が失われることがあります。個人なら「自己責任」で済ませがちですが、機関投資家やファンドにとっては、事故に備える手段がないこと自体が、大きな資金を入れられない理由になります。Firelightはここに目をつけたプロジェクトです。
【言い換え】お店に保険や補償がないと、大口の客は来にくい、という話です。
【補足】公式ドキュメントの「The Problem」では、DeFiの事故リスクに対して、規模があり素早く判断できるカバーが足りていない点を課題として挙げています。
【誤解】Firelightが事故そのものを防ぐわけではありません。起きたときの損失をどう埋めるか、の仕組みです。
【想定質問】「既存の分散型保険と何が違う？」→判断の仕組みと、XRPの資本を使う点が違います。次の2枚で説明します。
【スライドから移した説明】以前の版の2枚のカード「機関投資家の悩み：事故に備える手段がないと、大きな資金を入れにくい」「既存のカバーの悩み：規模が小さく、オンチェーンで素早く判断・支払いする仕組みが少ない」はここで話してください。
【出典】S02
【つなぎ】では、Firelightはこの問題をどう解くのか、登場人物から見ていきます。
-->

---

<!-- _header: "**第1章** なぜFirelight？" -->

## 運営者がプレミアムを払い、ステーカーの資本が支える

<div class="stage col">
<div class="row" style="gap:10px;align-items:center">
<div class="who" style="width:230px"><img src="assets/illust/operator.svg" class="illu l" alt=""><h3>運営者</h3><span class="label">カバーを買う</span></div>
<div class="arrbox"><span class="label" style="color:var(--reward)">プレミアム</span><div class="arr g w"></div><div style="height:14px"></div><div class="arr r w" style="transform:scaleX(-1)"></div><span class="label" style="color:var(--loss-text)">事故時の支払い</span></div>
<div class="who card hl" style="width:260px"><img src="assets/illust/safe.svg" class="illu" alt=""><h3 style="color:var(--st)">Firelight vault</h3><span class="label">＋ First-Loss Buffer</span></div>
<div class="arrbox"><span class="label">FXRP</span><div class="arr w" style="transform:scaleX(-1)"></div></div>
<div class="who" style="width:230px"><img src="assets/illust/staker.svg" class="illu l" alt=""><h3>ステーカー</h3><span class="label">リスクを引き受ける</span></div>
</div>
<div class="row" style="gap:14px;margin-top:6px"><img src="assets/illust/judges.svg" class="illu s" alt=""><p class="say" style="font-size:26px"><span style="color:var(--sa)">Risk Consortium</span>：払うかどうかを 5者中3者で判定</p></div>
<div class="src">出典：S03, S07, S16</div>
</div>

<!--
【話すこと】登場人物は大きく4者です。カバーを買う「プログラム運営者」は、自分の利用者向けに保護つきの商品を出したい会社で、30日分のプレミアムを前払いします。そのお金がステーカーの報酬の元になります。ステーカーはFXRPを預けて、事故が起きたときの支払い原資を提供します。支払うかどうかは、外部の専門家5者でつくる「Risk Consortium」が、3者以上の賛成で決めます。損失は、まず「First-Loss Buffer」という別枠が受け止めます。
【言い換え】お客さん（運営者）が会費を払い、出資者（ステーカー）が万一の支払いに備え、審判（Consortium）が支払いを判定する、という三角形です。
【補足】運営者はMVPの段階では許可制で、AMLや制裁リストの審査があります。ステーカーは誰でも参加できます。
【誤解】ステーカー自身が補償を受け取る側ではありません。
【想定質問】「Consortiumのメンバーは？」→Hypernative、Cyfrin、Credora、GFX Labs、Nativeの5者です。
【スライドから移した説明】運営者は30日分のプレミアムを前払いします。エンドユーザーは運営者の「保護つき商品」を使う人です。First-Loss Bufferは最初に損失を受け止める別枠です。
【出典】S03, S07, S16, S21
【つなぎ】ここで「それって保険でしょう？」という疑問が出ると思います。
-->

---

<!-- _header: "**第1章** なぜFirelight？" -->

## Firelightは「保険」ではない

<div class="stage">
<div class="who" style="width:300px"><img src="assets/illust/not-insurance.svg" class="illu xl" alt=""><span class="label">保険契約は作らない</span></div>
<div class="col" style="width:760px;gap:14px">
<div class="card sa row" style="gap:20px"><span class="label" style="width:150px">払うか決める</span><p class="say" style="font-size:30px">Risk Consortium（5者中3者）</p></div>
<div class="card row" style="gap:20px"><span class="label" style="width:150px">払える上限</span><p class="say" style="font-size:30px">FLB ＋ ステーク資産の時価</p></div>
<div class="card ng row" style="gap:20px"><span class="label" style="width:150px">損をかぶる</span><p class="say" style="font-size:30px">① FLB　② <span style="color:var(--loss-text)">ステーカー</span></p></div>
</div>
<div class="src">出典：S01, S04, S16, S20, S21</div>
</div>

<!--
【話すこと】Firelightの公式ドキュメントは、はっきり「保険ではない」と書いています。保険契約をつくらず、規制された保険とも違います。支払うかどうかは保険会社ではなくRisk Consortiumが判断し、払える額も、First-Loss Bufferとステーク資産のその時点の時価が上限です。そして損をかぶるのは、まずFirst-Loss Buffer、足りなければステーカーです。
【言い換え】ステーカーは保険の加入者ではなく、補償の原資を出す側です。
【補足】対象になる事故は、スマートコントラクトの脆弱性、オラクル障害、ガバナンス攻撃といった技術的な事故と、仕組みの失敗による不良債権やデペッグなどの経済的な事故です。経済的な事故には上限の小枠があり、除外事項もたくさんあります。
【誤解】「ステーカーは自動的に守られる」は誤りです。守る側です。
【想定質問】「規制は？」→法的な位置づけは国ごとに違い、このスライドでは判断できません。
【スライドから移した説明】一般的な保険では、契約は保険契約、判断と損は保険会社、上限は保険会社の資本・準備金です。Firelightの対象は、スマコン・オラクル・ガバナンスの事故や、仕組みの失敗による不良債権など（除外あり）です。FLB＝First-Loss Buffer。
【出典】S01, S04, S16, S20, S21
【つなぎ】次に、Firelightがどんな段階を経て今の形になったかを確認します。
-->

---

<!-- _header: "**第1章** なぜFirelight？" -->

## ローンチ期から、30日単位の「Coverage」段階へ

<div class="stage col" style="gap:30px">
<div class="row" style="gap:0;width:1120px">
<div class="card center" style="width:300px"><span class="tag">Phase 1</span><p class="say" style="margin-top:12px;font-size:30px">ステーキングだけ</p><p class="label">期間は1日</p></div>
<div class="arr w"></div>
<div class="card hl center a-in" style="width:340px;--d:.2s"><span class="tag ok">2026-10-06</span><p class="say" style="margin-top:12px;font-size:30px">カバー販売が開始</p><p class="label">期間は30日・スラッシュあり</p></div>
<div class="arr w"></div>
<div class="card sa center a-in" style="width:320px;--d:.5s"><span class="tag">2026-12-03</span><p class="say" style="margin-top:12px;font-size:30px">Xamanから預け入れ</p><p class="label">最小10 FXRP</p></div>
</div>
<p class="label">この資料は<strong>今の段階（Coverage）</strong>の仕様で説明します</p>
<div class="src">出典：S05, S09, S22, S26, S27</div>
</div>

<!--
【話すこと】Firelightには段階があります。最初のPhase 1はローンチ期で、FXRPを預けてstXRPを受け取る単純なステーキングでした。2026年10月6日に「Coverage」と呼ばれる本番の段階が始まり、カバーの販売、報酬、スラッシュの仕組みがそろいました。このとき期間の単位が1日から30日に変わっています。12月3日には、XamanからSmart Accountsを使って預け入れる方法の記事も出ました。
【言い換え】試運転の期間が終わり、本番の営業が始まった、というイメージです。
【補足】Phase 1でstXRPを持っていた人のポジションは自動で新しい仕組みに移り、その時点からスラッシュの対象になっています。古い解説記事の「1日」「epoch」といった言葉は、今の「30日のPeriod」に置き換えて読んでください。
【アニメ】右の2つのカードが順に現れます。
【誤解】ローンチ期の説明（スラッシュがない、期間が短い）をそのまま今に当てはめないでください。
【想定質問】「2月のXamanワンクリックはFirelight？」→あれはUpshiftのearnXRP向けで、Firelightとは別です。
【スライドから移した説明】Phase 1ではLaunch VaultでFXRPを預けてstXRPを受け取りました。Phase 1のポジションはCoverage段階へ自動で移り、その時点からスラッシュの対象になりました。12/3の預け入れはSmart Accounts経由です。
【出典】S05, S09, S22, S26, S27, S44
【つなぎ】ここからは、トークンの関係を順番に見ていきます。
-->

---

<!-- _header: "**第2章** XRP・FXRP・stXRP　｜　アニメ① 1/3" -->

## XRPは、まずXRP Ledgerの上にある

<div class="stage col" style="gap:22px">
<div class="grid g3" style="width:1120px;gap:44px">
<div class="card center" style="min-height:300px"><p class="label">XRP Ledger</p><div class="row" style="justify-content:center;height:220px"><div class="tok xrp" style="view-transition-name:coin">XRP<small>XRPLの資産</small></div></div></div>
<div class="card center" style="min-height:300px;border-style:dashed"><p class="label">Flare（EVM）</p><div class="row" style="justify-content:center;height:220px"><p class="sub small">まだ何もない</p></div></div>
<div class="card center" style="min-height:300px;border-style:dashed"><p class="label">Firelight vault</p><div class="row" style="justify-content:center;height:220px"><p class="sub small">まだ何もない</p></div></div>
</div>
<p class="center say" style="font-size:30px">FirelightのvaultはFlare（EVM）の上。<strong>XRPのままでは入れない</strong></p>
<div class="src">出典：S34, S40</div>
</div>

<!--
【話すこと】ここから、XRPがFirelightで使われるまでの旅を3段階で追います。出発点は、皆さんがXamanなどで持っているXRP Ledger上のXRPです。XRP Ledgerは送金や取引所の機能は得意ですが、イーサリアムのように任意のスマートコントラクトでvaultをつくって運用する仕組みはありません。そこで、XRPを一度Flareのネットワークに連れていく必要があります。
【言い換え】日本円の現金のままでは使えないお店に入るために、まず両替所に行く、という最初の一歩です。
【補足】XRPLにはAMMやDEXなどの機能はありますが、FirelightのvaultはFlareのEVM上にあります。
【アニメ】次のスライドに進むと、XRPの丸がFlareの列に移動して、形と色が変わります。
【誤解】「XRPLのXRPがそのままvaultに入る」わけではありません。
【想定質問】「ブリッジと同じ？」→FAssetsという、担保と証明でXRPを裏付ける仕組みを使います。次で説明します。
【スライドから移した説明】以前の画面の文「XRP Ledgerには、XRPをvaultに預けて運用するスマートコントラクトの仕組みがない」は、XRPLで提案・投票中のSingle Asset Vault（XLS-65）などの状況により不正確になり得るため、「FirelightのvaultはFlare上にあり、XRPのままでは入れない」に言い換えました。XLS-65/66の有効化状況はこの資料では確認していません。
【出典】S34, S40
【つなぎ】では、XRPがFlareに渡るとどうなるかを見てみましょう。
-->

---

<!-- _header: "**第2章** XRP・FXRP・stXRP　｜　アニメ① 2/3" -->

## FAssetsで、XRPに1:1で裏付けられたFXRPになる

<div class="stage col" style="gap:22px">
<div class="grid g3" style="width:1120px;gap:44px">
<div class="card center" style="min-height:300px"><p class="label">XRP Ledger</p><div class="row" style="justify-content:center;height:220px"><div class="tok xrp ghost">XRP<small>Core Vaultへ</small></div></div></div>
<div class="card fx center" style="min-height:300px"><p class="label">Flare（EVM）</p><div class="row" style="justify-content:center;height:220px"><div class="tok fxrp" style="view-transition-name:coin">FXRP<small>ERC-20</small></div></div></div>
<div class="card center" style="min-height:300px;border-style:dashed"><p class="label">Firelight vault</p><div class="row" style="justify-content:center;height:220px"><p class="sub small">まだ何もない</p></div></div>
</div>
<p class="center say" style="font-size:30px">XRPを送ると、同じ量の<strong>FXRP</strong>がミントされる（手数料を除く）</p>
<div class="src">出典：S34</div>
</div>

<!--
【話すこと】XRPはFAssetsという仕組みでFlareに渡ります。XRP Ledgerで決められた先にXRPを送ると、Flare上に同じ量のFXRPがミントされます。FXRPはFlareのEVM上のトークンなので、DeFiのアプリやvaultに預けることができます。逆に、FXRPを償還すれば、XRP Ledger上のXRPに戻せます。
【言い換え】XRPの「預かり証」がFlare上で発行されるイメージです。ただし銀行の預かり証ではなく、担保と証明の仕組みで裏付けられています。
【補足】現在のFAssets v1.3では、XRPをCore Vaultというマルチシグのアドレスに送る「直接ミント」が中心です。ミントや償還には手数料がかかります。
【アニメ】XRPの丸がFlareの列に移り、角丸の四角のFXRPに変わります。元のXRPの位置には薄い丸が残ります。
【誤解】FXRPはXRPそのものではありません。FAssetsの仕組みがうまく働くことが前提です。
【想定質問】「FXRPが1XRPを下回ることは？」→市場価格は動きえます。裏付けの仕組みは次の次のスライドで説明します。
【出典】S34
【つなぎ】FXRPをFirelightのvaultに預けると、最後の形になります。
-->

---

<!-- _header: "**第2章** XRP・FXRP・stXRP　｜　アニメ① 3/3" -->

## vaultに預けると、持ち分の証明「stXRP」を受け取る

<div class="stage col" style="gap:22px">
<div class="grid g3" style="width:1120px;gap:44px">
<div class="card center" style="min-height:300px"><p class="label">XRP Ledger</p><div class="row" style="justify-content:center;height:220px"><div class="tok xrp ghost">XRP<small>Core Vault</small></div></div></div>
<div class="card center" style="min-height:300px"><p class="label">Flare（EVM）</p><div class="row" style="justify-content:center;height:220px"><div class="tok fxrp ghost">FXRP<small>vaultの中へ</small></div></div></div>
<div class="card hl center" style="min-height:300px"><p class="label">Firelight vault</p><div class="row" style="justify-content:center;height:220px"><div class="tok st" style="view-transition-name:coin">stXRP<small>vaultの持ち分</small></div></div></div>
</div>
<p class="center say" style="font-size:30px">stXRP＝vaultの<strong>持ち分</strong>。1枚の価値は変わる</p>
<div class="legend" style="justify-content:center"><span><span class="sw xrp"></span>円＝XRP</span><span><span class="sw fxrp"></span>角丸＝FXRP</span><span><span class="sw st"></span>切り欠き＝stXRP</span></div>
<div class="src">出典：S09, S25</div>
</div>

<!--
【話すこと】FXRPをFirelightのvaultに預けると、代わりにstXRPを受け取ります。stXRPは、vaultの中身に対する「持ち分の証明」です。ここが今日の大事なポイントで、1枚のstXRPで受け取れるFXRPの量は固定ではありません。報酬が入れば増え、損失が出れば減ります。つまりstXRPは、常にXRPと1対1というわけではありません。
【言い換え】共同の貯金箱に入れたときにもらう「持ち分券」です。貯金箱の中身が増えれば、1枚の券の価値が上がります。
【補足】stXRPはERC-4626という規格のシェアトークンで、それ自体もERC-20として送ったり、対応するDeFiで使ったりできます。
【アニメ】FXRPの四角が右の列に移り、切り欠きのあるチケット形のstXRPに変わります。
【誤解】「stXRPは常に1:1でXRPに戻せる」は誤りです。
【想定質問】「stXRPを持っているだけで報酬？」→はい、vaultの中身が増える形で反映されます。第3章で数字を使って説明します。
【出典】S09, S25
【つなぎ】その前に、FXRPがどうやってXRPに裏付けられているのか、少しだけ中を見ます。
-->

---

<!-- _header: "**第2章** XRP・FXRP・stXRP" -->

## FXRPは、エージェントの担保と2つのオラクルで支えられている

<div class="stage">
<div class="grid" style="grid-template-columns:1fr 260px 1fr;gap:18px 30px;width:1100px;align-items:center;margin-bottom:30px">
<div class="card center"><h3>エージェント・Core Vault</h3><p class="label">XRPを預かり、担保を積む</p></div>
<div class="row" style="justify-content:center;grid-row:span 2"><div class="tok fxrp">FXRP<small>1:1を目指す</small></div></div>
<div class="card sa center"><h3>FDC</h3><p class="label">送金を証明</p></div>
<div class="card center"><h3>清算人</h3><p class="label">担保不足を罰する</p></div>
<div class="card sa center"><h3>FTSO</h3><p class="label">価格を届ける</p></div>
</div>
<div class="corner"><span class="tag warn">仕組みの障害・担保価格の急落は残るリスク</span></div>
<div class="src">出典：S34, S35, S36</div>
</div>

<!--
【話すこと】FXRPの裏付けを支える部品は大きく4つです。ユーザーがXRPを送るCore Vault、担保を差し入れて償還に応じるエージェント、XRPLで本当に送金があったことを証明するFDC、そして価格を提供するFTSOです。担保が足りなくなったり不正があったりすると、清算人やチャレンジャーが見つけて罰する仕組みもあります。
【言い換え】預かり証の裏に、担保を積んだ保証人と、取引を確認する公証人と、相場を知らせる掲示板がいる、という構図です。
【補足】FDCとFTSOはどちらもFlareのプロトコルに組み込まれたオラクルです。担保はvault担保とFLRのプール担保の二段構えで、一定の比率を保つ必要があります。
【誤解】FXRPに「絶対に1:1」の保証はありません。仕組みがうまく働くことが前提です。
【想定質問】「エージェントが逃げたら？」→担保が清算され、償還を受けられなかった人に支払われる設計です。詳しくは付録をご覧ください。
【スライドから移した説明】Core Vault：ユーザーはXRPをマルチシグのアドレスへ送って直接ミントできる。エージェント：担保（vault担保＋FLRのプール担保）を差し入れ、償還に応じる。FDC：「XRPLで本当に送金があった」ことを証明する。FTSO：XRPやFLRの価格を提供し、担保の計算に使う。清算人・チャレンジャー：担保不足や不正を見つけて罰する。
【出典】S34, S35, S36
【つなぎ】ここで、XRP保有者からよく出る素朴な疑問に答えておきます。
-->

---

<!-- _header: "**第2章** XRP・FXRP・stXRP" -->

## XRPLにはステーキングがない。だからFlareで働かせる

<div class="stage">
<div class="card center" style="width:470px;min-height:330px">
<p class="label">XRP Ledger</p>
<p class="say" style="margin-top:16px">合意はUNLのバリデータ</p>
<p class="mid" style="margin-top:22px;color:var(--loss-text)">✕ PoSの<br>ステーキング報酬</p>
</div>
<div class="arrbox"><div class="arr w"></div><span class="label">FXRPとして<br>Flareへ</span></div>
<div class="card hl center" style="width:470px;min-height:330px">
<p class="label">Flare ＋ Firelight</p>
<p class="say" style="margin-top:16px;color:var(--st)">vaultで<br>カバーの原資になる</p>
<p class="label" style="margin-top:22px">＝ここでいう「ステーキング」</p>
</div>
<div class="corner"><span class="tag unk">一部は推論</span></div>
<div class="src">出典：S40, S09</div>
</div>

<!--
【話すこと】「XRPはステーキングできないはずでは？」という質問をよくいただきます。その通りで、XRP Ledgerの合意形成は、各サーバーが信頼するバリデータのリストで合意する方式で、保有量をステークして投票する仕組みではありません。だからXRPL自体に、預けて報酬をもらう機能はありません。Firelightの「ステーキング」は意味が違い、FXRPをvaultに預けて、DeFiのカバーの原資になることを指します。
【言い換え】同じ「ステーキング」という言葉でも、ネットワークの番人になることではなく、補償の資本を出すことです。
【補足】XRPL公式の合意形成の説明に、ステーキングは出てきません。「ネイティブのステーキングがない」は、その説明からの整理です。Masudaさん、XRPLの開発者から見て補足があればお願いします。
【誤解】FirelightにXRPを入れても、XRPLのバリデータを応援することにはなりません。
【想定質問】「XRPLのAMMに預けるのと何が違う？」→AMMは取引の流動性を出して手数料を得るもの、Firelightは事故のリスクを引き受けてプレミアムを得るものです。
【スライドから移した説明】XRPLは、各サーバーが信頼するバリデータのリスト（UNL）で合意する。保有量をステークして投票する仕組みではないので、PoSのようなステーキング報酬はない。Firelightでいう「ステーキング」はDeFiのカバーの原資になることで、XRPLの合意形成に参加するわけではない。
【出典】S40, S09
【つなぎ】次は、stXRPを支えるERC-4626という規格を見ます。
-->

---

<!-- _header: "**第3章** ERC-4626 vault" -->

## ERC-4626は、「金庫と持ち分券」の共通ルール

<div class="stage col" style="gap:30px">
<div class="row" style="gap:26px">
<div class="tok fxrp">FXRP<small>預ける資産</small></div>
<div class="col" style="align-items:center;gap:4px"><span class="label">預ける</span><div class="arr g w"></div><div class="arr w dim" style="transform:scaleX(-1)"></div><span class="label">戻す</span></div>
<div class="who card hl" style="width:280px"><img src="assets/illust/safe.svg" class="illu" alt=""><h3 style="font-size:30px">ERC-4626 vault</h3></div>
<div class="col" style="align-items:center;gap:4px"><span class="label">発行</span><div class="arr g w"></div><div class="arr w dim" style="transform:scaleX(-1)"></div><span class="label">焼却</span></div>
<div class="tok st">stXRP<small>持ち分券</small></div>
</div>
<p class="say center" style="font-size:30px">どの金庫も<strong>同じ関数名</strong>で操作できる</p>
<div class="src">出典：S37, S06, S29</div>
</div>

<!--
【話すこと】ERC-4626は、イーサリアム系のチェーンで「金庫と持ち分券」の作り方をそろえた共通ルールです。資産を預けるとdeposit、持ち分券を返して資産を戻すとredeem、といった関数の名前と動きが決まっています。FirelightのvaultはこのERC-4626に対応していて、預ける資産がFXRP、持ち分券がstXRPです。
【言い換え】どこの銀行でも、通帳と印鑑の扱い方が同じなら迷わない、というのと似ています。
【補足】公式のコードの説明では、FirelightVaultはERC-4626互換で、期間ごとの会計、支払い、出金、一時停止、ブロックリストの機能を持っています。
【誤解】ERC-4626対応だからといって、すべてのDeFiでそのまま使えるわけではありません。対応しているアプリだけです。
【想定質問】「規格に合っていれば安全？」→規格は形をそろえるだけで、中身の安全性は別です。
【スライドから移した説明】共通の関数名：deposit・redeem・convertToAssets など（付録A1）。持ち分もトークン：stXRPはERC-20として持ち運べる。ただし使える場所は規格に対応したアプリに限られる。
【出典】S37, S06, S29
【つなぎ】では、この金庫に報酬が入ると何が起きるのか、数字で見てみます。
-->

---

<!-- _header: "**第3章** ERC-4626 vault　｜　アニメ② 1/3" -->

## スタート：1,000 FXRPに、1,000 stXRP

<div class="stage" style="gap:60px">
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="amount">1,000<small>FXRP</small></div></div>
<div class="col" style="gap:22px">
<div class="rate" style="view-transition-name:rate"><div class="k">1 stXRP で受け取れる量</div><div class="v">1.00</div><div class="u">FXRP</div></div>
<div class="card" style="view-transition-name:tickets"><p class="label">発行済みの stXRP</p><p class="num mid">1,000 枚</p><div class="tickets" style="margin-top:8px"><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span></div><p class="label">1枚の絵＝100 stXRP</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">レート＝vault内のFXRP ÷ stXRPの枚数</div>
</div>

<!--
【話すこと】ここからは架空の数字で説明します。vaultに1,000 FXRPが入っていて、stXRPが1,000枚発行されているとします。このとき、1 stXRPで受け取れるFXRPは、1,000割る1,000で1.00です。このレートが、stXRPの価値を決める物差しになります。
【言い換え】貯金箱に1,000円、持ち分券が1,000枚なら、券1枚は1円分です。
【補足】実際のレートはvaultの総資産と発行済みシェアから計算されます。公式記事でも、stXRPのレートは1から始まると説明されています。
【アニメ】ここから3枚で、金庫の水位、レート、チケットの枚数がどう動くかを追います。
【誤解】この数字は例です。実際の残高や利回りではありません。
【想定質問】「今の実際のレートは？」→アプリやエクスプローラーで確認できます。このスライドでは扱いません。
【出典】S25, S37
【つなぎ】ここに報酬が入ってくると、どうなるでしょうか。
-->

---

<!-- _header: "**第3章** ERC-4626 vault　｜　アニメ② 2/3" -->

## 報酬はFXRPとして、vaultに流れ込む

<div class="stage" style="gap:60px">
<div class="vault" style="view-transition-name:vault"><div class="drops"><span class="drop"></span><span class="drop"></span><span class="drop"></span></div><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="fill gain a-rise" style="bottom:58%;height:6%"></div><div class="amount">1,000<small>＋100 FXRP（報酬）</small></div></div>
<div class="col" style="gap:22px">
<div class="rate" style="view-transition-name:rate"><div class="k">1 stXRP で受け取れる量</div><div class="v">1.00 → ?</div><div class="u">FXRP</div></div>
<div class="card" style="view-transition-name:tickets"><p class="label">発行済みの stXRP</p><p class="num mid">1,000 枚</p><div class="tickets" style="margin-top:8px"><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span></div><p class="label">新しいstXRPは発行されない</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="legend" style="position:absolute;left:0;bottom:30px"><span><span class="sw rw"></span>緑の縞＝報酬で増えた分</span></div>
</div>

<!--
【話すこと】では報酬が入るところです。運営者が払ったプレミアムは、FXRPに変換されて、少しずつvaultに流し込まれます。ここでは合計100 FXRPが入ったとします。ポイントは、このときstXRPは1枚も新しく発行されないことです。持っている人のウォレットの枚数は何も変わらず、金庫の中身だけが増えます。
【言い換え】貯金箱にお金が足されたけれど、持ち分券は増やさない、という状態です。
【補足】公式の説明では、Base Rate Emissionsは定期的にvaultへ流し込まれ、償還価値を押し上げます。毎日ドカンと入るのではなく、ストリーミングに近い形です。
【アニメ】緑の粒が金庫に落ちて、水位の上に緑の縞の層が積み上がります。
【誤解】報酬が「stXRPの枚数が増える形」で届くわけではありません。
【想定質問】「どのくらいの頻度で入る？」→定期的に流し込むと説明されていますが、正確な間隔はこの資料では扱いません。
【出典】S10, S27
【つなぎ】では、レートはいくつになるでしょうか。
-->

---

<!-- _header: "**第3章** ERC-4626 vault　｜　アニメ② 3/3" -->

## stXRPの枚数はそのまま、レートが1.10に上がる

<div class="stage" style="gap:60px">
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="fill gain" style="bottom:58%;height:6%"></div><div class="amount">1,100<small>FXRP</small></div></div>
<div class="col" style="gap:22px">
<div class="rate a-pop" style="view-transition-name:rate"><div class="k">1 stXRP で受け取れる量</div><div class="v up">▲ 1.10</div><div class="u">FXRP（1,100 ÷ 1,000）</div></div>
<div class="card" style="view-transition-name:tickets"><p class="label">発行済みの stXRP</p><p class="num mid">1,000 枚</p><div class="tickets" style="margin-top:8px"><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span></div><p class="label">枚数はそのまま＝報酬は「1枚の重さ」に入る</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S09, S25</div>
</div>

<!--
【話すこと】vaultの中身は1,100 FXRP、stXRPは1,000枚のままなので、レートは1,100割る1,000で1.10になります。100 stXRPを持っていた人は、枚数は100枚のままですが、受け取れるFXRPは110になっています。これが「stXRPの枚数は増えないのに報酬がもらえる」理由です。
【言い換え】券の枚数ではなく、券1枚の重さが増える仕組みです。
【補足】ウォレットに表示されるstXRPの枚数だけを見ていると、報酬に気づきにくいです。アプリでは償還できるFXRPの量を確認しましょう。
【アニメ】レートの数字が1.00から1.10に変わり、少し弾みます。チケットの枚数は変わりません。
【誤解】逆に、レートは下がることもあります。それが第5章のスラッシュです。
【想定質問】「枚数が増える方式と何が違う？」→計算の仕方が違うだけで、受け取れる価値の考え方は同じです。この方式はDeFiで扱いやすいのが利点です。
【出典】S09, S25
【つなぎ】では、この状態で新しく預ける人が来たらどうなるでしょうか。
-->

---

<!-- _header: "**第3章** ERC-4626 vault　｜　アニメ③ 1/2" -->

## 新しく預ける人は「今のレート」でstXRPを受け取る

<div class="stage" style="gap:36px">
<div class="col" style="align-items:center"><p class="label">新しく来た人</p><div class="tok fxrp" style="view-transition-name:newcoin">110<small>FXRP</small></div></div>
<div class="arr g w"></div>
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="fill gain" style="bottom:58%;height:6%"></div><div class="amount">1,100<small>FXRP</small></div></div>
<div class="col" style="gap:18px">
<div class="rate" style="view-transition-name:rate"><div class="k">いまのレート</div><div class="v">1.10</div></div>
<div class="card hl a-in" style="width:330px"><p class="label">受け取る stXRP</p><p class="num mid">110 ÷ 1.10<br>＝ <span style="color:var(--st)">100</span> 枚</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S37</div>
</div>

<!--
【話すこと】レートが1.10になった状態で、新しい人が110 FXRPを預けに来たとします。この人が受け取るstXRPは、預けた110を今のレート1.10で割って、100枚です。110枚ではありません。先にいた人たちが受け取った報酬ぶんだけ、1枚の価値がすでに上がっているからです。後から来た人は、その上がった値段で持ち分を受け取ります。
【言い換え】すでに中身が増えた貯金箱に後から入る人は、そのぶん券の値段が上がった状態で買う、ということです。
【補足】ERC-4626では、預けたときに発行されるシェアは切り捨てで計算され、端数はvault側に有利になります。付録で丸めのルールを説明しています。
【アニメ】右側の計算カードが現れます。次のスライドで、FXRPの四角が金庫に吸い込まれます。
【誤解】「後から来た人が先にいた人の報酬を横取りする」ことはありません。次のスライドで確認します。
【想定質問】「レートが高いときに入ると損？」→同じ価値の券を受け取るので、入った時点では損も得もしません。
【出典】S37
【つなぎ】預けた後の金庫を見てみましょう。
-->

---

<!-- _header: "**第3章** ERC-4626 vault　｜　アニメ③ 2/2" -->

## 預けた後もレートは1.10。先にいた人の取り分は変わらない

<div class="stage" style="gap:50px">
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="fill gain" style="bottom:58%;height:6%"></div><div class="fill a-rise" style="bottom:64%;height:7%;view-transition-name:newcoin;background:repeating-linear-gradient(135deg,rgba(255,255,255,.18) 0 6px,transparent 6px 12px),var(--flare)"></div><div class="amount">1,210<small>FXRP</small></div></div>
<div class="col" style="gap:18px">
<div class="rate" style="view-transition-name:rate"><div class="k">預けた後のレート</div><div class="v">1.10</div><div class="u">1,210 ÷ 1,100</div></div>
<div class="card" style="view-transition-name:tickets"><p class="label">発行済みの stXRP</p><p class="num mid">1,100 枚</p><div class="tickets" style="margin-top:8px"><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket"></span><span class="ticket new a-in"></span></div><p class="label">破線のチケット＝新規の100枚</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S37</div>
</div>

<!--
【話すこと】預けた後、vaultには1,210 FXRP、stXRPは1,100枚。レートは1,210割る1,100で、やはり1.10です。先にいた人の1,000枚は、引き続き1枚あたり1.10 FXRPの価値があり、取り分は変わっていません。新しく来た人も、預けた110 FXRPぶんの価値をきちんと受け取っています。
【言い換え】途中参加でも、公平な値段で券を買うので、誰も得も損もしない仕組みです。
【補足】この公平さが、ERC-4626のような「シェア方式」の基本です。ただし、空に近いvaultでは丸めを悪用する攻撃が知られていて、付録で扱います。
【アニメ】FXRPの四角が金庫の中に入り、水位が上がります。破線のチケットが1枚増えます。
【誤解】レートが変わるのは報酬と損失のときで、預け入れや引き出しそのものではレートは変わりません。
【想定質問】「スラッシュの直前に入った人は？」→入った後に損失が出れば、その人も同じ割合で影響を受けます。
【出典】S37
【つなぎ】では、そもそもこの報酬はどこから来るのか、お金の流れを追いかけます。
-->

---

<!-- _header: "**第4章** 報酬の経済学　｜　アニメ⑤ 1/2" -->

## 報酬の原資は、カバーを買う運営者のプレミアム

<div class="stage col" style="gap:30px">
<div class="row" style="gap:20px">
<div class="card fx" style="width:290px;view-transition-name:op"><p class="ico" style="color:var(--flare-text)">[ OPERATOR ]</p><h3>プログラム運営者</h3><p>例：保護つきvaultを出す会社</p></div>
<div class="arrbox"><span class="label">30日分を<strong>前払い</strong><br>（ステーブルコイン）</span><div class="arr g w a-grow"></div></div>
<div class="card hl center" style="width:290px;view-transition-name:fl"><p class="ico" style="color:var(--st)">[ FIRELIGHT ]</p><h3>期間の境界で<br>受け取る</h3></div>
<div class="col" style="gap:18px;opacity:.35"><div class="card" style="width:250px"><p>→ vaultへ？</p></div><div class="card" style="width:250px"><p>→ ほかには？</p></div></div>
</div>
<div class="row" style="gap:20px">
<div class="arrbox"><div class="arr" style="transform:scaleX(-1);min-width:300px"></div><span class="label">運営者は <strong>Cover Token（NFT）</strong> を受け取る＝事故時に支払いを受ける権利</span></div>
</div>
<div class="src">出典：S07, S05</div>
</div>

<!--
【話すこと】報酬はどこから来るのか。答えは、カバーを買うプログラム運営者が払うプレミアムです。運営者は30日の期間ごとに、その期間分のプレミアムを前払いします。代わりにCover Tokenという、事故が起きたら支払いを受ける権利を表すNFTを受け取ります。プレミアムは期間中は固定で、途中で解約はできません。
【言い換え】運営者が「会費」を先に払い、その会費がステーカーの報酬の財布になります。
【補足】支払いは承認方式で、期間の境界でまとめて引き落とされます。カバーの枠は、更新が優先され、新規の申し込みは残りの枠を按分して割り当てられます。
【アニメ】緑の矢印が伸びて、プレミアムがFirelightに届きます。
【誤解】報酬はFirelightがどこかから「刷って」配っているわけではありません。
【想定質問】「運営者はなぜ払うの？」→自社の利用者に保護つきの商品を出せるからです。次のスライドの後で詳しく。
【出典】S05, S07
【つなぎ】受け取ったプレミアムがどこに行くのかを見ます。
-->

---

<!-- _header: "**第4章** 報酬の経済学　｜　アニメ⑤ 2/2" -->

## プレミアムはFXRPに変えて、vaultへ少しずつ流し込む

<div class="stage" style="gap:18px">
<div class="card fx" style="width:250px;flex:none;view-transition-name:op"><p class="ico" style="color:var(--flare-text)">[ OPERATOR ]</p><h3>プログラム運営者</h3><p>プレミアムを前払い</p></div>
<div class="arr g"></div>
<div class="card hl center" style="width:200px;flex:none;view-transition-name:fl"><p class="ico" style="color:var(--st)">[ FIRELIGHT ]</p><h3>FXRPに<br>変換</h3></div>
<div class="col" style="gap:26px">
<div class="row" style="gap:16px"><div class="arr g w a-grow"></div><div class="card ok" style="width:310px"><h3>Firelight vault</h3><p><strong>Base Rate Emissions</strong>として継続的に流し込む → <strong style="color:var(--reward)">レート▲</strong></p><p class="label">＋ Emission Boosts もvaultへ</p></div></div>
<div class="row" style="gap:16px"><div class="arr w a-grow" style="--d:.5s"></div><div class="card" style="width:310px"><h3>Network Treasury</h3><p>一部はこちらへ</p><p class="label"><span class="tag unk">配分の比率は公表されていない</span></p></div></div>
</div>
<div class="src">出典：S07, S10, S27</div>
</div>

<!--
【話すこと】受け取ったプレミアムは、FXRPに変換されて、Base Rate Emissionsとしてvaultに継続的に流し込まれます。これが第3章で見た「レートが上がる」の正体です。プレミアムへの上乗せであるEmission Boostsも、同じようにvaultに入ります。一方で、プレミアムの一部はFirelightのNetwork Treasuryにも入ります。この配分の比率は公表されていません。
【言い換え】会費をXRP建てに両替して、貯金箱に毎日少しずつ入れていく、というイメージです。
【補足】10月6日の公式記事では、USDCで受け取った手数料をFXRPに変換し、FXRP建てで継続的にストリーミングすると説明しています。変換するときのXRPの価格によって、入ってくるFXRPの量が変わります。
【アニメ】2本の矢印が順に伸びて、vaultとTreasuryに分かれます。
【誤解】「APYが固定で決まっている」わけではありません。プレミアムの量とXRP価格で変わります。
【想定質問】「Treasuryのお金は何に使う？」→このスライドの範囲では公式情報から判断できません。
【出典】S07, S10, S27
【つなぎ】報酬にはこれ以外にも種類があるので、整理しておきます。
-->

---

<!-- _header: "**第4章** 報酬の経済学" -->

## 報酬は5種類。「vaultの中」と「vaultの外」に分かれる

<div class="stage" style="gap:30px;align-items:flex-start;margin-bottom:60px">
<div class="card ok center" style="width:500px">
<img src="assets/illust/safe.svg" class="illu" style="width:72px;height:72px" alt="">
<p class="say" style="color:var(--reward);margin-top:6px">vaultの中</p>
<p class="label">何もしなくても <strong>レートに反映</strong></p>
<div class="col" style="margin-top:10px;gap:8px"><div class="card" style="padding:8px 14px"><h3 style="font-size:24px">① Base Rate Emissions</h3></div><div class="card" style="padding:8px 14px"><h3 style="font-size:24px">② Emission Boosts</h3></div></div>
</div>
<div class="card center" style="width:560px;border-style:dashed">
<p class="ico" style="font-size:44px;line-height:72px">✋</p>
<p class="say" style="margin-top:6px">vaultの外</p>
<p class="label">自分で <strong>請求する／記録される</strong></p>
<div class="col" style="margin-top:10px;gap:8px"><div class="card" style="padding:8px 14px"><h3 style="font-size:24px">③ プロトコル関連の報酬</h3></div><div class="card" style="padding:8px 14px"><h3 style="font-size:24px">④ Firelight Points</h3></div><div class="card" style="padding:8px 14px"><h3 style="font-size:24px">⑤ Early Contributor Rewards</h3></div></div>
</div>
<div class="src">出典：S10, S25, S28</div>
</div>

<!--
【話すこと】報酬は全部で5種類あり、大きく2つのグループに分けると分かりやすいです。1つ目はvaultの中に入るもの。Base Rate EmissionsとEmission Boostsで、これはレートに反映されるので、持っているだけで効いてきます。2つ目はvaultの外のもの。プロトコル関連の報酬は自分で請求して受け取ります。Firelight Pointsは保有量と時間とブーストから毎時記録されるポイントで、プレミアムを受け取る権利ではありません。初期参加者向けのEarly Contributor Rewardsは、Pointsに比例してFXRPで配られ、Merklというサイトで請求します。
【言い換え】自動で貯金箱に入るお金と、自分で取りに行くおまけ、の2種類です。
【補足】Pointsの計算には、vaultの外のDeFiで使っているstXRPも含まれる、と説明されています。
【誤解】Pointsは将来の何かを約束するものではありません。
【想定質問】「請求を忘れたら？」→請求の期限や条件は公式の案内を確認してください。このスライドでは判断できません。
【スライドから移した説明】①はプレミアムが原資で、FXRPとしてvaultに継続的に流れ込む。②はプレミアムへの上乗せで、同じくvaultへ。③はvaultとは別に請求（claim）して受け取る。④は保有量×時間×ブーストで毎時記録され、プレミアムを受け取る権利ではない。⑤は初期参加者へPointsに比例してFXRPが配られ、Merklで請求する。
【出典】S10, S25, S28
【つなぎ】では、利回りは何で決まるのでしょうか。
-->

---

<!-- _header: "**第4章** 報酬の経済学" -->

## 利回りを動かすのは、4つの要因

<div class="stage col" style="gap:24px">
<div class="grid g4" style="width:1140px">
<div class="card ok center"><p class="mid" style="color:var(--reward)">▲</p><h3>カバーの需要</h3></div>
<div class="card ok center"><p class="mid" style="color:var(--reward)">▲</p><h3>ブースト</h3></div>
<div class="card ng center"><p class="mid" style="color:var(--loss-text)">▲▼</p><h3>変換時のXRP価格</h3></div>
<div class="card ng center"><p class="mid" style="color:var(--loss-text)">▼</p><h3>総ステーク量</h3></div>
</div>
<div class="card hl center" style="width:900px"><p class="label">公式記事の目安</p><p style="font-size:32px;font-weight:700">レートの伸び ≒ 1年で増えるFXRP ÷ vault内のFXRP</p></div>
<span class="tag unk">固定のAPYは公表されていない。過去の実績は将来を約束しない</span>
<div class="src">出典：S25</div>
</div>

<!--
【話すこと】stXRPのレートの伸び方は、公式記事によると4つの要因で動きます。カバーの需要が増えればプレミアムが増え、ブーストがあれば上乗せされます。一方で、変換するときのXRP価格が高いと、同じプレミアムで買えるFXRPが減ります。そして、預ける人が増えるほど、1枚あたりの取り分は薄まります。目安としては、1年でvaultに追加されるFXRPを、vaultの中のFXRPで割ったものが、レートの伸びになります。
【言い換え】お客さんの数と、出資者の数のバランスで決まる、ということです。
【補足】固定のAPYは公表されていません。アプリに表示される数字は、その時点の状況から計算した目安と考えてください。
【誤解】「年利○％が約束されている」は誤りです。
【想定質問】「この仕組みは続くの？」→運営者がカバーを買い続けることが前提です。需要が減れば報酬も減ります。
【スライドから移した説明】カバーの需要：買われるカバーが増えるほどプレミアムが増える。ブースト：上乗せの報酬があると増える。変換時のXRP価格：プレミアムはドル建てのため、XRPが高いと同じプレミアムで買えるFXRPが減る（安ければ増える）。総ステーク量：預ける人が増えるほど1枚あたりは薄まる。
【出典】S25
【つなぎ】ここまでが報酬の話でした。次は、その対価として引き受けているリスク、スラッシングです。
-->

---

<!-- _header: "**第5章** スラッシングとリスク　｜　アニメ④ 1/2" -->

## 事故の支払いが承認されると、vaultから差し引かれる

<div class="stage" style="gap:50px">
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:58%;view-transition-name:fill"></div><div class="amount">1,000<small>FXRP</small></div></div>
<div class="col" style="gap:18px">
<div class="rate" style="view-transition-name:rate"><div class="k">1 stXRP で受け取れる量</div><div class="v">1.00</div><div class="u">FXRP</div></div>
<div class="card ng a-in" style="width:360px"><span class="tag warn">事故が承認された</span><p style="font-size:28px;margin-top:8px">支払いのため<br><strong style="color:var(--loss-text)">200 FXRP</strong>が必要に</p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定・FLBを省いた単純化</span></div>
<div class="src">出典：S11</div>
</div>

<!--
【話すこと】ここからはリスクの話です。スラッシングとは、事故の支払いが承認されたときに、その損失をステーカーのvaultの資産から差し引くことです。例として、さっきと同じ1,000 FXRP、レート1.00のvaultで、200 FXRPの支払いが必要になったとします。説明を簡単にするため、この例ではFirst-Loss Bufferを省いています。
【言い換え】出資していた共同の財布から、補償金が出ていく場面です。
【補足】スラッシュの金額は、支払いの指示を作った時点で確定します。同じ期間に複数の事故があれば、順番に処理されます。
【アニメ】赤いカードが現れます。次のスライドで、金庫の水位が下がります。
【誤解】スラッシングは、Firelightの運営が自由に資産を取り上げる仕組みではなく、審査を経た事故の支払いです。
【想定質問】「誰が承認するの？」→Risk Consortiumです。数枚後のスライドで手順を見ます。
【出典】S11
【つなぎ】差し引かれた後を見てみましょう。
-->

---

<!-- _header: "**第5章** スラッシングとリスク　｜　アニメ④ 2/2" -->

## 枚数は変わらず、レートが0.90に下がる

<div class="stage" style="gap:50px">
<div class="vault" style="view-transition-name:vault"><div class="vlabel">Firelight vault</div><div class="fill" style="--lvl:52%;view-transition-name:fill"></div><div class="fill lossmark a-in" style="bottom:52%;height:6%"></div><div class="amount">900<small>FXRP（−200）</small></div></div>
<div class="col" style="gap:18px">
<div class="rate a-pop" style="view-transition-name:rate"><div class="k">1 stXRP で受け取れる量</div><div class="v down">▼ 0.90</div><div class="u">FXRP（900 ÷ 1,000）</div></div>
<div class="card" style="width:360px"><p class="label">発行済みの stXRP</p><p class="num mid">1,000 枚</p><p class="label">枚数は同じ。<strong>1枚が軽くなる</strong></p></div>
</div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定・FLBを省いた単純化</span></div>
<div class="legend" style="position:absolute;left:0;bottom:30px"><span><span class="sw ls"></span>赤い破線＝失われた分</span></div>
<div class="src">出典：S11</div>
</div>

<!--
【話すこと】200 FXRPが差し引かれると、vaultの中身は900 FXRPになります。stXRPの枚数は1,000枚のままなので、レートは900割る1,000で0.90に下がります。100 stXRPを持っていた人は、枚数は100枚のままですが、受け取れるFXRPは90になります。報酬のときと同じ仕組みが、逆向きに働くわけです。
【言い換え】券の枚数は同じでも、券1枚の重さが軽くなります。
【補足】ウォレットの枚数が減らないので、スラッシュに気づきにくい点に注意してください。償還できる量で確認するのが確実です。
【アニメ】水位が下がり、失われた部分が赤い破線の斜線で残ります。レートの数字が下向きに変わります。
【誤解】「stXRPは減らないから元本は守られる」は誤りです。元本は保証されません。
【想定質問】「どこまで下がりうる？」→ステーカー側の損失の上限は公式に明示されていません。理論上は大きな損失もありえます。
【出典】S11
【つなぎ】実際のFirelightでは、ステーカーより先に損失を受け止める「緩衝材」があります。
-->

---

<!-- _header: "**第5章** スラッシングとリスク　｜　First-Loss Buffer 1/3" -->

## 実際は、First-Loss Bufferが先に損失を受け止める

<div class="stage" style="gap:40px;align-items:flex-end;padding-bottom:20px">
<div class="card ng center" style="width:250px;align-self:center;view-transition-name:losscard"><span class="tag warn">承認された損失</span><p class="num big" style="color:var(--loss-text);margin-top:8px">$2M</p></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">First-Loss Buffer</p><div class="stack" style="view-transition-name:flb"><div class="seg flb" style="height:38px">$1M</div></div></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">ステーカーの資産</p><div class="stack" style="view-transition-name:stk"><div class="seg stk" style="height:342px">$9M</div><div class="seg stk" style="height:38px;border-bottom:2px solid rgba(0,0,0,.25)">$1M</div></div><p class="num" style="font-size:28px">合計 $10M</p></div>
<div class="card hl" style="width:330px;align-self:center;view-transition-name:fltext"><p style="font-size:28px">損失$2Mを<br>誰がどれだけ負担する？</p></div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S11, S20</div>
</div>

<!--
【話すこと】実際のFirelightでは、損失はいきなりステーカーにかかるわけではありません。First-Loss Buffer、略してFLBという別枠の資金が先に受け止めます。ここでも架空の数字で考えます。ステーカーの資産が合計1,000万ドル、FLBが100万ドル、承認された損失が200万ドルだとします。価格は一定とします。
【言い換え】自動車保険の「免責」とは逆で、最初の損失を引き受ける専用のクッションがある、と考えてください。
【補足】公式ドキュメントでは、FLBはFirelightのネットワーク側が持つステーブルコインで、vaultとは別のウォレットにあると説明されています。実際の金額は公式ドキュメントには書かれていません。この100万ドルは依頼にもとづく例の数字です。
【アニメ】ここから3枚で、まずFLB、次にステーカーの順に削れていきます。
【誤解】FLBがあるから損失がゼロになる、わけではありません。
【想定質問】「FLBの本当の額は？」→公式ドキュメントでは確認できません。報道で約100万ドルという数字がありますが、未確認です。
【出典】S11, S19, S20
【つなぎ】まずFLBが動きます。
-->

---

<!-- _header: "**第5章** スラッシングとリスク　｜　First-Loss Buffer 2/3" -->

## ① まず、First-Loss Bufferが$1Mを負担する

<div class="stage" style="gap:40px;align-items:flex-end;padding-bottom:20px">
<div class="card ng center" style="width:250px;align-self:center;view-transition-name:losscard"><span class="tag warn">残りの損失</span><p class="num big" style="color:var(--loss-text);margin-top:8px">$1M</p><p class="label">$2M − $1M</p></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">First-Loss Buffer</p><div class="stack" style="view-transition-name:flb"><div class="seg cut a-in" style="height:38px">−$1M</div></div></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">ステーカーの資産</p><div class="stack" style="view-transition-name:stk"><div class="seg stk" style="height:342px">$9M</div><div class="seg stk" style="height:38px;border-bottom:2px solid rgba(0,0,0,.25)">$1M</div></div><p class="num" style="font-size:28px">合計 $10M</p></div>
<div class="card hl" style="width:330px;align-self:center;view-transition-name:fltext"><p style="font-size:28px">FLBは<strong>使い切り</strong>。<br>まだ$1Mが残っている</p></div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S11, S20</div>
</div>

<!--
【話すこと】損失の精算では、最初にFLBが使われます。この例では、FLBの100万ドルがすべて損失に充てられます。これで、損失200万ドルのうち半分の100万ドルが埋まりました。ただ、まだ100万ドルが残っています。FLBはここで使い切ってしまったので、残りの100万ドルはステーカーが負担することになります。ステーカーから見ると、FLBは自分より前に立つ1枚目の壁、ということです。
【言い換え】クッションが全部つぶれても、まだ衝撃が残っている状態です。
【補足】清算のときに価格が滑って足りなくなる分、いわゆるスリッページも、FLBが吸収すると説明されています。
【アニメ】FLBの箱が赤い破線の斜線に変わり、損失のカードの数字が200万ドルから100万ドルに減ります。
【誤解】FLBが使われた後、すぐに元の額に戻る保証はありません。
【想定質問】「後で回収できたら？」→回収された資金は、まずステーカー、次にFLBの順に戻る仕組みです。
【出典】S11, S20
【つなぎ】残りの100万ドルがステーカーにかかります。
-->

---

<!-- _header: "**第5章** スラッシングとリスク　｜　First-Loss Buffer 3/3" -->

## ② 残りの$1Mを、ステーカー全員が持ち分に応じて負担する

<div class="stage" style="gap:40px;align-items:flex-end;padding-bottom:20px">
<div class="card center" style="width:250px;align-self:center;view-transition-name:losscard"><span class="tag ok">損失はすべて充当</span><p class="num big" style="margin-top:8px">$0</p></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">First-Loss Buffer</p><div class="stack" style="view-transition-name:flb"><div class="seg cut" style="height:38px">−$1M</div></div></div>
<div class="col" style="align-items:center;gap:8px"><p class="label">ステーカーの資産</p><div class="stack" style="view-transition-name:stk"><div class="seg stk" style="height:342px">$9M</div><div class="seg cut a-in" style="height:38px">−$1M</div></div><p class="num" style="font-size:28px">$10M → <span style="color:var(--loss-text)">$9M</span></p></div>
<div class="card ng a-pop" style="width:330px;align-self:center;view-transition-name:fltext"><p class="label">ステーカーの資産の変化</p><p class="num big" style="color:var(--loss-text)">−10%</p><p class="label">$1M ÷ $10M。全員が同じ割合</p></div>
<div class="corner"><span class="tag ex">架空の数値例・価格一定</span></div>
<div class="src">出典：S11, S18, S20</div>
</div>

<!--
【話すこと】残りの100万ドルは、ステーカー全員が持ち分に応じて負担します。ステーカーの資産1,000万ドルに対して100万ドルなので、全員が同じく10パーセント減ります。stXRPの枚数は変わらず、レートが10パーセント下がる形です。100万円分を預けていた人なら、90万円分になる、ということです。
【言い換え】FLBのおかげで2割の損が1割で済んだ、という計算です。
【補足】支払える上限は、FLBと、清算するときのステーク資産の時価の合計です。足りなければ支払いは比例配分になります。資本の厚みを測る指標として、公式は自己資本比率のような値の下限を1.2、ローンチ時の目標を1.75から2.0としています。
【アニメ】ステーカーの棒の一番上が赤い破線に変わり、マイナス10パーセントの表示が弾みます。
【誤解】「FLBがあるからステーカーは損をしない」は誤りです。
【想定質問】「損失がもっと大きかったら？」→その分だけステーカーの損失も大きくなります。上限は明示されていません。
【出典】S11, S18, S20
【つなぎ】では、この支払いを誰が、どんな手順で決めるのでしょうか。
-->

---

<!-- _header: "**第5章** スラッシングとリスク" -->

## 支払うかどうかは、Risk Consortiumが手順に沿って決める

<div class="stage col" style="gap:20px">
<div class="row" style="gap:8px;align-items:stretch">
<div class="card center" style="width:128px;padding:12px 6px"><p class="num" style="color:var(--st)">1</p><h3>検知</h3></div>
<div class="arr" style="min-width:18px;width:18px;align-self:center"></div>
<div class="card center" style="width:128px;padding:12px 6px"><p class="num" style="color:var(--st)">2</p><h3>登録</h3><p class="label">デプロイ停止</p></div>
<div class="arr" style="min-width:18px;width:18px;align-self:center"></div>
<div class="card center" style="width:128px;padding:12px 6px"><p class="num" style="color:var(--st)">3</p><h3>報告</h3><span class="tag">48h</span></div>
<div class="arr" style="min-width:18px;width:18px;align-self:center"></div>
<div class="card center" style="width:128px;padding:12px 6px"><p class="num" style="color:var(--st)">4</p><h3>損失確定</h3><span class="tag">24h</span></div>
<div class="arr" style="min-width:18px;width:18px;align-self:center"></div>
<div class="card sa center" style="width:160px;padding:12px 6px"><img src="assets/illust/judges.svg" class="illu s" alt=""><h3>判定</h3><span class="tag">72h・3/5</span></div>
<div class="arr r" style="min-width:18px;width:18px;align-self:center"></div>
<div class="card ng center" style="width:140px;padding:12px 6px"><p class="num" style="color:var(--loss-text)">6</p><h3>FLB→<br>スラッシュ</h3></div>
</div>
<div class="row" style="gap:28px"><div class="card hl center" style="width:330px"><p class="label">目標の合計</p><p class="num mid">約6日（144h）</p></div><div class="card ok center" style="width:500px"><p class="say" style="font-size:28px;color:var(--reward)">7 支払いは自動。請求は不要</p></div></div>
<div class="src">出典：S08, S16, S20, S21</div>
</div>

<!--
【話すこと】支払いの判断は、決まった手順で進みます。事故が見つかると、Firelight Networksがオンチェーンで事故を登録し、その時点のCover Tokenを確定して、新しいデプロイを止めます。セキュリティ企業が48時間を目安に報告し、24時間で損失を確定し、Risk Consortiumの5者のうち3者以上が72時間以内に承認か却下を決めます。承認されれば、FLB、スラッシュ、ステーブルコインへの換金の順で精算され、12時間の確認期間を経て支払われます。全体の目標は144時間、約6日です。
【言い換え】審判団が多数決で判定し、その判定は運営でも覆せない、というルールです。
【補足】Cover Tokenを持つ運営者は請求の手続きをしなくても自動で対象になります。一方で、期限までに決着しない事故には支払いがありません。MVPの段階では、最後の分配はマルチシグが手動で実行します。
【誤解】ステーカーが投票で支払いを止められるわけではありません。
【想定質問】「Consortiumが間違えたら？」→その判断に拘束力があるので、Consortiumを信頼する必要があります。付録の信頼モデルで整理しています。
【スライドから移した説明】1 検知：監視や報告で事故を見つける。2 登録：Firelight Networksがオンチェーンで登録し、Cover Tokenを確定してデプロイを止める。3 報告（48時間）：セキュリティ企業ZeroShadowが報告。4 損失の確定（24時間）：損失のスケジュールを作る。5 判断（72時間）：Risk Consortium 5者のうち3者で承認か却下。利益相反のある者は不参加。6 精算：FLB→スラッシュ→ステーブルコインへ換金、12時間の確認期間。7 支払い：Cover Tokenの受益者へ、請求手続きは不要。Consortiumは Hypernative、Cyfrin、Credora、GFX Labs、Native。判断には拘束力があり、Firelight Network側は覆せない。確認された期間の次の期間末までに決着しない事故には支払いがない。
【出典】S08, S16, S20, S21
【つなぎ】スラッシュ以外のリスクもまとめて見ておきましょう。
-->

---

<!-- _header: "**第5章** スラッシングとリスク" -->

## お金の通り道に、7つのリスクがある

<div class="stage col" style="gap:8px">
<svg viewBox="0 0 1160 470" role="img" aria-label="お金の流れの上に7つのリスクを置いた図" style="width:1160px;height:470px"><defs><marker id="rk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><image href="assets/illust/staker.svg" x="10" y="150" width="130" height="130"/><text x="75" y="305" text-anchor="middle" font-size="22" font-weight="700" style="fill:#AAB6CA">あなた</text><path class="a-draw" pathLength="1" d="M150,225 L290,225" stroke="#94A3B8" stroke-width="4" fill="none" marker-end="url(#rk)"/><rect x="300" y="180" width="130" height="90" rx="14" fill="#151D30" stroke="#E83E63" stroke-width="3"/><text x="365" y="234" text-anchor="middle" font-size="30" font-weight="800" style="fill:#F8FAFC">FXRP</text><path class="a-draw" pathLength="1" d="M440,225 L530,225" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#rk)"/><rect x="540" y="140" width="250" height="170" rx="14" fill="#151D30" stroke="#F59E0B" stroke-width="3"/><image href="assets/illust/safe.svg" x="560" y="160" width="90" height="90"/><text x="715" y="212" text-anchor="middle" font-size="24" font-weight="800" style="fill:#F8FAFC">Firelight</text><text x="715" y="242" text-anchor="middle" font-size="24" font-weight="800" style="fill:#F8FAFC">vault</text><text x="665" y="290" text-anchor="middle" font-size="20" font-weight="500" style="fill:#AAB6CA">stXRP＝持ち分</text><path class="a-draw" pathLength="1" d="M800,225 L920,225" stroke="#38BDF8" stroke-width="4" fill="none" marker-end="url(#rk)"/><rect x="930" y="170" width="210" height="110" rx="14" fill="#151D30" stroke="#38BDF8" stroke-width="3"/><text x="1035" y="215" text-anchor="middle" font-size="26" font-weight="800" style="fill:#F8FAFC">出金</text><text x="1035" y="252" text-anchor="middle" font-size="22" font-weight="700" style="fill:#F59E0B">30〜60日待つ</text><path class="a-draw" pathLength="1" d="M665,320 L665,395" stroke="#EF4444" stroke-width="5" fill="none" marker-end="url(#rk)"/><rect x="560" y="400" width="210" height="56" rx="14" fill="#2A1420" stroke="#EF4444" stroke-width="3"/><text x="665" y="436" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FF8B8B">事故の支払い</text><g class="a-pop" style="animation-delay:100ms"><circle cx="170" cy="120" r="20" fill="#EF4444"/><text x="170" y="128" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">⑦</text><text x="198" y="128" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">偽サイト・偽DM</text></g><g class="a-pop" style="animation-delay:250ms"><circle cx="330" cy="80" r="20" fill="#EF4444"/><text x="330" y="88" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">③</text><text x="358" y="88" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">FXRPの仕組み</text></g><g class="a-pop" style="animation-delay:400ms"><circle cx="300" cy="330" r="20" fill="#EF4444"/><text x="300" y="338" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">④</text><text x="328" y="338" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">価格のずれ</text></g><g class="a-pop" style="animation-delay:550ms"><circle cx="560" cy="60" r="20" fill="#EF4444"/><text x="560" y="68" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">②</text><text x="588" y="68" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">コードのバグ</text></g><g class="a-pop" style="animation-delay:700ms"><circle cx="800" cy="60" r="20" fill="#EF4444"/><text x="800" y="68" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">⑤</text><text x="828" y="68" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">運営の停止</text></g><g class="a-pop" style="animation-delay:850ms"><circle cx="540" cy="430" r="20" fill="#EF4444"/><text x="540" y="438" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">①</text><text x="512" y="438" text-anchor="end" font-size="22" font-weight="700" style="fill:#FF8B8B">スラッシュ</text></g><g class="a-pop" style="animation-delay:1000ms"><circle cx="960" cy="120" r="20" fill="#EF4444"/><text x="960" y="128" text-anchor="middle" font-size="22" font-weight="800" style="fill:#FFFFFF">⑥</text><text x="988" y="128" text-anchor="start" font-size="22" font-weight="700" style="fill:#FF8B8B">すぐ出せない</text></g></svg>
<div class="corner"><span class="tag unk">APY・FLBの額は非公表</span></div>
<div class="src">出典：S11, S18, S20, S23, S34</div>
</div>

<!--
【話すこと】リスクは大きく7つに整理できます。スラッシュ、スマートコントラクトのバグ、FXRPを支えるFAssetsの不具合、オラクルの誤り、運営や中央集権的な要素、引き出しに時間がかかる流動性の問題、そして詐欺やフィッシングです。監査について言うと、Firelightは複数の監査や監査コンテストを受け、バグバウンティも出していますが、監査済みであることは安全の保証ではありません。また、固定のAPYやFLBの額など、公表されていない情報もあります。
【言い換え】報酬の裏には、少なくともこれだけの「起こりうること」がある、というリストです。
【補足】監査は、Phase 1でOpenZeppelin、フロントエンドでCoinspect、Immunefiのコンテスト、Phase 2で0xMacroと、Immunefiのコンテストが記載されています。Phase 2のコンテストはレポートのリンクがありませんでした。
【誤解】「監査済みなので安全」とは言えません。
【想定質問】「いちばん大きいリスクは？」→人によって違います。お金をすぐ使う予定がある人には、流動性のリスクが大きいかもしれません。
【スライドから移した説明】①承認された事故でレートが下がる。1回あたりの上限は明示されていない。②監査を受けていてもバグはゼロではない。③エージェント、担保、オラクルの不具合。④価格や証明が誤ると、判断や清算に影響する。⑤許可制の運営者、マルチシグでの手動支払い、一時停止とブロックリストがある。⑥引き出しに30〜60日。DEXでは割安に売ることもある。⑦偽サイトや偽サポートで資産が流出する。公表されていないもの：固定のAPY、FLBの額、プレミアムの配分比率。XRPそのものの価格変動もstXRPのドル建ての価値に直接響く。
【出典】S11, S18, S20, S23, S34
【つなぎ】流動性の話の中心、引き出しの待ち時間を詳しく見ます。
-->

---

<!-- _header: "**第6章** アンステークと出金　｜　アニメ⑥ 1/3" -->

## 引き出しは「申請」から始まる

<div class="stage col" style="gap:40px;padding-top:40px">
<div class="tl" style="width:1120px;view-transition-name:tl">
<div class="pin" style="left:13.3%">Day 10<br><strong>申請</strong></div>
<div class="bars" style="grid-template-columns:1fr 2fr 3fr 1.5fr"><div class="bar">P0 前半</div><div class="bar">Period 0 の残り</div><div class="bar">Period 1（30日）</div><div class="bar" style="opacity:.5">Period 2 …</div></div>
</div>
<div class="grid g2" style="width:1120px">
<div class="card hl a-in"><h3>stXRPを償還し、価値をスナップショット</h3><p>その時点のレートで受け取れる額が決まる。<strong>これは上限</strong>で、後のスラッシュで減ることがある</p></div>
<div class="card a-in" style="--d:.4s"><h3>報酬は、申請した時点で止まる</h3><p>待っている間は報酬が入らない</p></div>
</div>
<div class="src">出典：S15</div>
</div>

<!--
【話すこと】引き出しの流れを見ていきます。期間は30日ごとに区切られています。例えばPeriod 0の10日目に引き出しを申請したとします。申請すると、stXRPが償還されて、その時点のレートで受け取れる額が記録されます。これをスナップショットと呼びます。大事なのは2点で、このスナップショットは受け取れる額の上限で、この後のスラッシュで減ることがあること。そして、申請した時点で報酬が止まることです。
【言い換え】退会届を出した時点で、会費の分配は止まるけれど、在籍中の事故の責任はまだ残る、というイメージです。
【補足】申請した分は、次の期間のカバーの枠からも外されます。
【アニメ】カードが順に現れます。この後、期間のバーに色が付いていきます。
【誤解】申請すればすぐに資金が戻る、わけではありません。
【想定質問】「申請を取り消せる？」→このスライドの範囲では公式情報から判断できません。
【出典】S15
【つなぎ】申請した後、Period 0の残りの期間はどうなるでしょうか。
-->

---

<!-- _header: "**第6章** アンステークと出金　｜　アニメ⑥ 2/3" -->

## 申請した期間の残りは、まだスラッシュの対象

<div class="stage col" style="gap:40px;padding-top:40px">
<div class="tl" style="width:1120px;view-transition-name:tl">
<div class="pin" style="left:13.3%">Day 10<br><strong>申請</strong></div>
<div class="bars" style="grid-template-columns:1fr 2fr 3fr 1.5fr"><div class="bar">P0 前半</div><div class="bar risk a-grow">⚠ 新しい事故も対象</div><div class="bar">Period 1（30日）</div><div class="bar" style="opacity:.5">Period 2 …</div></div>
</div>
<div class="grid g2" style="width:1120px">
<div class="card ng"><h3>⚠ 残りの約20日間</h3><p>この期間に起きた事故で、<strong>受け取る額が減ることがある</strong></p></div>
<div class="card"><h3>なぜ？</h3><p>この期間のカバーはすでに売られていて、支払い能力として数えられているから</p></div>
</div>
<div class="corner"><span class="tag ex">Day 10 に申請した例</span></div>
<div class="src">出典：S15</div>
</div>

<!--
【話すこと】申請した期間の残り、この例では約20日間は、まだ完全にリスクの中にいます。この間に新しい事故が起きれば、スナップショットした額から差し引かれることがあります。なぜかというと、この期間のカバーはすでに運営者に売られていて、ステーカーの資本が支払いの力として数えられているからです。途中で抜けられると、約束した支払いができなくなってしまいます。
【言い換え】契約期間の途中で出資を引き揚げることはできない、ということです。
【補足】公式の説明では、申請した期間の残りは「完全にスラッシュの対象」とされています。
【アニメ】Period 0の申請日より後ろの部分に、赤い斜線が伸びます。
【誤解】申請した瞬間にリスクから外れる、わけではありません。
【想定質問】「その間に報酬は？」→申請時点で止まっています。リスクだけが残る期間です。
【出典】S15
【つなぎ】では、次のPeriod 1はどうなるでしょうか。
-->

---

<!-- _header: "**第6章** アンステークと出金　｜　アニメ⑥ 3/3" -->

## 次の期間を待って、自分で引き出す。合計30〜60日

<div class="stage col" style="gap:34px;padding-top:40px">
<div class="tl" style="width:1120px;view-transition-name:tl">
<div class="pin" style="left:13.3%">Day 10<br><strong>申請</strong></div>
<div class="pin g a-in" style="left:80%">Period 1 の終わり<br><strong style="color:var(--reward)">引き出し可能</strong></div>
<div class="bars" style="grid-template-columns:1fr 2fr 3fr 1.5fr"><div class="bar">P0 前半</div><div class="bar risk">⚠ 新しい事故も対象</div><div class="bar recon a-grow">調整期間：前の事故だけ反映</div><div class="bar" style="opacity:.5">Period 2 …</div></div>
</div>
<div class="grid g3 tight" style="width:1120px">
<div class="card"><h3>調整期間（Period 1）</h3><p>新しい事故の対象外。<strong>前の期間の事故</strong>のスラッシュは反映される</p></div>
<div class="card ok"><h3>引き出し</h3><p>期間が終わったら、<strong>自分で</strong>引き出しの操作をする</p></div>
<div class="card hl"><h3>待ち時間</h3><p>Day 10に申請 → 50日<br>Day 29に申請 → 31日</p></div>
</div>
<div class="corner"><span class="tag ex">Day 10 に申請した例</span></div>
<div class="src">出典：S15</div>
</div>

<!--
【話すこと】Period 0が終わると、次のPeriod 1は調整期間になります。この期間に新しく起きた事故の対象にはなりませんが、Period 0までに起きた事故の支払いが後から決まれば、それは反映されます。そしてPeriod 1が終わると、ようやく引き出せるようになります。引き出しは自動ではなく、自分で操作します。公式ドキュメントの例では、Period 0の10日目に申請しても29日目に申請しても、引き出せるのはPeriod 1の終わりです。つまり待ち時間は、申請日によって30日から60日です。
【言い換え】解約の届けを出しても、次の締め日の翌月末まで返金されない、というルールに近いです。
【補足】この待ち時間は、すでに売ったカバーの支払い能力を守るための設計だと考えられます。ここは公式の説明からの推論です。
【アニメ】Period 1のバーが伸びて、その終わりに緑の印が現れます。
【誤解】ローンチ期の「1日」の感覚で考えないでください。今は30日単位です。
【想定質問】「すぐ現金が必要になったら？」→DEXで売るという別の出口があります。次のスライドです。
【出典】S15
【つなぎ】そのDEXで売る方法と、償還レートの違いを見ます。
-->

---

<!-- _header: "**第6章** アンステークと出金　｜　アニメ⑧ 1/2" -->

## 出口は2つ。「償還」と「DEXで売る」は値段の決まり方が違う

<div class="stage" style="gap:30px">
<div class="card hl" style="width:540px;min-height:400px">
<p class="label">出口1</p><h3 style="font-size:32px">アンステーク（償還）</h3>
<div class="rate" style="margin:14px 0;view-transition-name:rate1"><div class="k">償還レート（スナップショット）</div><div class="v">1.10</div></div>
<p>時間：<strong>30〜60日</strong><br>値段：vaultの中身で決まる<br>注意：待つ間のスラッシュで減ることも</p>
</div>
<div class="card sa" style="width:540px;min-height:400px">
<p class="label">出口2</p><h3 style="font-size:32px">DEXでstXRPを売る</h3>
<div class="rate" style="margin:14px 0;border-color:var(--sa);view-transition-name:rate2"><div class="k">DEXの市場価格</div><div class="v">1.10 前後</div></div>
<p>時間：<strong>すぐ</strong>（買い手がいれば）<br>値段：売り手と買い手で決まる<br>注意：流動性が薄いと割安に</p>
</div>
<div class="corner"><span class="tag ex">架空の数値例</span></div>
<div class="src">出典：S11, S25</div>
</div>

<!--
【話すこと】stXRPから抜け出す出口は2つあります。1つ目は今見たアンステーク、つまり償還です。vaultの中身で決まるレートで受け取れますが、30日から60日かかります。2つ目は、DEXでstXRPを売る方法です。買い手がいればすぐに売れますが、値段は市場の売り手と買い手で決まります。普段は償還レートの近くで取引されることが多いと考えられますが、同じになる保証はありません。
【言い換え】満期まで待って額面で受け取るか、途中で市場で売るか、という選択に近いです。
【補足】公式記事でも、スワップは市場価格、アンステークはスナップショット時のレート、と区別しています。どのDEXで取引できるかは、このスライドでは確認していません。
【アニメ】2つのメーターに注目してください。次のスライドで、片方だけが動きます。
【誤解】「DEXで売れば同じ額を受け取れる」わけではありません。
【想定質問】「どちらが得？」→状況次第です。急ぐならDEX、待てるなら償還、が基本の考え方です。
【出典】S11, S25
【つなぎ】DEXの価格がずれたときを見てみます。
-->

---

<!-- _header: "**第6章** アンステークと出金　｜　アニメ⑧ 2/2" -->

## DEXの価格がずれても、それはスラッシュではない

<div class="stage" style="gap:30px">
<div class="card hl" style="width:540px;min-height:400px">
<p class="label">出口1</p><h3 style="font-size:32px">アンステーク（償還）</h3>
<div class="rate" style="margin:14px 0;view-transition-name:rate1"><div class="k">償還レート（スナップショット）</div><div class="v">1.10</div></div>
<p>vaultの中身は<strong>減っていない</strong><br>レートはそのまま</p>
</div>
<div class="card sa" style="width:540px;min-height:400px">
<p class="label">出口2</p><h3 style="font-size:32px">DEXでstXRPを売る</h3>
<div class="rate a-pop" style="margin:14px 0;border-color:var(--sa);view-transition-name:rate2"><div class="k">DEXの市場価格</div><div class="v down">▼ 1.04</div></div>
<p>売りたい人が多いと<strong>割安</strong>に<br>差の0.06は売る人が負担</p>
</div>
<div class="corner"><span class="tag ex">架空の数値例</span></div>
<div class="src">出典：S11, S25</div>
</div>

<!--
【話すこと】例えば、たくさんの人が急いでstXRPを売ると、DEXの価格が1.04に下がることがあります。このとき、vaultの中身は減っていないので、償還レートは1.10のままです。公式ドキュメントも、DEXの価格のずれはスラッシュではない、と明記しています。ただし、DEXで売った人は、その差の0.06ぶんを自分で負担することになります。
【言い換え】満期を待てば額面どおりでも、途中で売ると値引きされることがある、ということです。
【補足】逆に、この価格差を見て、安く買って償還を待つ人がいれば、価格は戻りやすくなります。ただし、それは30日から60日待てる人に限られます。
【アニメ】DEXの価格だけが下向きに変わり、少し弾みます。償還レートは動きません。
【誤解】「DEXで安くなっている＝事故があった」とは限りません。
【想定質問】「FXRP自体の価格がずれたら？」→それはFAssetsの側の問題で、Firelightのスラッシュとは別のリスクです。
【出典】S11, S25
【つなぎ】ここからは、XRPLのウォレットから直接使える仕組み、Smart Accountsの話です。
-->

---

<!-- _header: "**第7章** Smart Accounts　｜　アニメ⑦ 1/3" -->

## XRPLの送金1回で、Flare上の操作が動く

<div class="stage" style="flex-direction:column;gap:10px">
<div style="width:1160px;height:440px"><svg class="seq" viewBox="0 0 1176 440" role="img" aria-label="XRPLの送金1回でFXRPのミントからvaultへの預け入れまで進む流れ。ステップ1/3" style="view-transition-name:seq"><defs><marker id="ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><rect x="4" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="84" y="31" text-anchor="middle" font-size="21" font-weight="700">XRPLアドレス</text><text x="84" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Xamanなど</text><line class="ll" x1="84" y1="70" x2="84" y2="432"/><rect x="172" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="252" y="31" text-anchor="middle" font-size="18" font-weight="700">XRP Ledger</text><text x="252" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">送金の記録</text><line class="ll" x1="252" y1="70" x2="252" y2="432"/><rect x="340" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="420" y="31" text-anchor="middle" font-size="18" font-weight="700">エグゼキューター</text><text x="420" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">実行を代行</text><line class="ll" x1="420" y1="70" x2="420" y2="432"/><rect x="508" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#E83E63" stroke-width="2.5"/><text x="588" y="31" text-anchor="middle" font-size="18" font-weight="700">AssetManager</text><text x="588" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">FXRPをミント</text><line class="ll" x1="588" y1="70" x2="588" y2="432"/><rect x="676" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="756" y="31" text-anchor="middle" font-size="21" font-weight="700">Master</text><text x="756" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Controller</text><line class="ll" x1="756" y1="70" x2="756" y2="432"/><rect x="844" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="924" y="31" text-anchor="middle" font-size="21" font-weight="700">Personal</text><text x="924" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Account</text><line class="ll" x1="924" y1="70" x2="924" y2="432"/><rect x="1012" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#F59E0B" stroke-width="2.5"/><text x="1092" y="31" text-anchor="middle" font-size="21" font-weight="700">Firelight</text><text x="1092" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">vault</text><line class="ll" x1="1092" y1="70" x2="1092" y2="432"/><g opacity="1"><path class="a-draw" pathLength="1" d="M92,112 L244,112" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="90" y="100" text-anchor="start" font-size="21" font-weight="700" style="fill:#C7D2E0">① XRPを送る＋命令メモ（署名1回）</text></g><g opacity="1"><path class="a-draw" pathLength="1" d="M260,162 L412,162" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="258" y="150" text-anchor="start" font-size="21" font-weight="700" style="fill:#C7D2E0">② 送金を見つける</text></g><g opacity="0.13"><path pathLength="1" d="M428,212 L580,212" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="426" y="200" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">③ ミントを依頼</text></g><g opacity="0.13"><path pathLength="1" d="M596,262 L748,262" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="594" y="250" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">④ FXRPがミントされる</text></g><g opacity="0.13"><path pathLength="1" d="M764,312 L916,312" stroke="#38BDF8" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="762" y="300" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">⑤ 本人の口座へ・命令を渡す</text></g><g opacity="0.13"><path pathLength="1" d="M932,362 L1084,362" stroke="#F59E0B" stroke-width="4" fill="none" marker-end="url(#ah1)"/><text x="930" y="350" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">⑥ FXRPを預ける</text></g><g opacity="0.13"><path pathLength="1" d="M1084,412 L932,412" stroke="#F59E0B" stroke-width="4" fill="none" stroke-dasharray="10 7" marker-end="url(#ah1)"/><text x="1086" y="400" text-anchor="end" font-size="21" font-weight="400" style="fill:#F8FAFC">⑦ stXRP</text></g></svg></div>
<p class="say" style="font-size:28px;width:960px;align-self:flex-start">XRPLで1回送るだけ。メモに「Firelightに預けて」と書く</p>
<div class="src">出典：S30, S31, S26</div>
</div>

<!--
【話すこと】ここからはFlare Smart Accountsです。XRPLのウォレットしか持っていない人でも、Flare上のvaultを使えるようにする仕組みです。最初のステップはシンプルで、XRPLのアドレスからFAssetsの受け取り口（Core Vault）にXRPを送ります。そのとき、送金のメモに「Firelightに預けたい」という命令を書き込みます。署名はXRPLのウォレットで1回だけです。その送金を、エグゼキューターと呼ばれる実行役が見つけて、Flare側の処理を代わりに進めます。
【言い換え】銀行振込の「振込メモ」に、やってほしいことを書いて送るイメージです。
【補足】命令は1バイト目の種類で区別され、Firelightへの預け入れは0x11、引き出しの申請は0x12、引き出しの実行は0x13です。金額はlotという単位で書きます。
【アニメ】左の2本の矢印が順に描かれ、残りの矢印は薄く表示されています。
【スライドから移した説明】公式ドキュメントが勧める経路は direct minting です。XRPLでCore Vaultのアドレスへ支払うと、エグゼキューターが AssetManager の executeDirectMinting を呼び、FXRPがミントされます。すでにFXRPを持っている人向けに、オペレーターのXRPLアドレスへ参照つきで支払い、オペレーターがFDCの証明を取ってMasterAccountControllerに渡す経路もあります。担保予約を使う古い経路は2026年末で廃止予定です。
【誤解】Xamanの中でFlareの秘密鍵を新しく作るわけではありません。
【想定質問】「EVMの鍵は本当にいらないの？」→この経路では不要です。Flare側のアカウントはXRPLのアドレスにひもづいて動きます。
【出典】S30, S31, S26
【つなぎ】送金が記録された後、Flareの側で何が起きるかを見ます。
-->

---

<!-- _header: "**第7章** Smart Accounts　｜　アニメ⑦ 2/3" -->

## 送ったXRPがFXRPになり、本人専用の口座に届く

<div class="stage" style="flex-direction:column;gap:10px">
<div style="width:1160px;height:440px"><svg class="seq" viewBox="0 0 1176 440" role="img" aria-label="XRPLの送金1回でFXRPのミントからvaultへの預け入れまで進む流れ。ステップ2/3" style="view-transition-name:seq"><defs><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><rect x="4" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="84" y="31" text-anchor="middle" font-size="21" font-weight="700">XRPLアドレス</text><text x="84" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Xamanなど</text><line class="ll" x1="84" y1="70" x2="84" y2="432"/><rect x="172" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="252" y="31" text-anchor="middle" font-size="18" font-weight="700">XRP Ledger</text><text x="252" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">送金の記録</text><line class="ll" x1="252" y1="70" x2="252" y2="432"/><rect x="340" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="420" y="31" text-anchor="middle" font-size="18" font-weight="700">エグゼキューター</text><text x="420" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">実行を代行</text><line class="ll" x1="420" y1="70" x2="420" y2="432"/><rect x="508" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#E83E63" stroke-width="2.5"/><text x="588" y="31" text-anchor="middle" font-size="18" font-weight="700">AssetManager</text><text x="588" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">FXRPをミント</text><line class="ll" x1="588" y1="70" x2="588" y2="432"/><rect x="676" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="756" y="31" text-anchor="middle" font-size="21" font-weight="700">Master</text><text x="756" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Controller</text><line class="ll" x1="756" y1="70" x2="756" y2="432"/><rect x="844" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="924" y="31" text-anchor="middle" font-size="21" font-weight="700">Personal</text><text x="924" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Account</text><line class="ll" x1="924" y1="70" x2="924" y2="432"/><rect x="1012" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#F59E0B" stroke-width="2.5"/><text x="1092" y="31" text-anchor="middle" font-size="21" font-weight="700">Firelight</text><text x="1092" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">vault</text><line class="ll" x1="1092" y1="70" x2="1092" y2="432"/><g opacity="0.55"><path pathLength="1" d="M92,112 L244,112" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="90" y="100" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">① XRPを送る＋命令メモ（署名1回）</text></g><g opacity="0.55"><path pathLength="1" d="M260,162 L412,162" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="258" y="150" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">② 送金を見つける</text></g><g opacity="1"><path class="a-draw" pathLength="1" d="M428,212 L580,212" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="426" y="200" text-anchor="start" font-size="21" font-weight="700" style="fill:#E83E63">③ ミントを依頼</text></g><g opacity="1"><path class="a-draw" pathLength="1" d="M596,262 L748,262" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="594" y="250" text-anchor="start" font-size="21" font-weight="700" style="fill:#E83E63">④ FXRPがミントされる</text></g><g opacity="1"><path class="a-draw" pathLength="1" d="M764,312 L916,312" stroke="#38BDF8" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="762" y="300" text-anchor="start" font-size="21" font-weight="700" style="fill:#38BDF8">⑤ 本人の口座へ・命令を渡す</text></g><g opacity="0.13"><path pathLength="1" d="M932,362 L1084,362" stroke="#F59E0B" stroke-width="4" fill="none" marker-end="url(#ah2)"/><text x="930" y="350" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">⑥ FXRPを預ける</text></g><g opacity="0.13"><path pathLength="1" d="M1084,412 L932,412" stroke="#F59E0B" stroke-width="4" fill="none" stroke-dasharray="10 7" marker-end="url(#ah2)"/><text x="1086" y="400" text-anchor="end" font-size="21" font-weight="400" style="fill:#F8FAFC">⑦ stXRP</text></g></svg></div>
<p class="say" style="font-size:28px;width:960px;align-self:flex-start">送ったXRPぶんの<strong>FXRPがミント</strong>され、本人専用の<strong>PersonalAccount</strong>へ</p>
<div class="src">出典：S30, S31, S33</div>
</div>

<!--
【話すこと】エグゼキューターがFAssetsのAssetManagerにミントを依頼すると、送ったXRPと同じ量のFXRPがミントされ、まずMasterAccountControllerというコントラクトに届きます。MasterAccountControllerは送金元のXRPLアドレスから、その人専用のPersonalAccountを見つけ、まだなければ作ります。エグゼキューターの手数料をミントされたFXRPから差し引き、残りとメモの命令をPersonalAccountに渡します。PersonalAccountは、XRPLのアドレスごとに1つずつ、Flare上に決まった場所にあるアカウントです。
【言い換え】両替所でXRPをFXRPに替えてもらい、それを本人の代理人に手渡す流れです。
【補足】FXRPを持っている人向けの別経路では、FDCが「その送金が本当にあった」ことを証明し、MasterAccountControllerが送金元・宛先・使い回しの有無を確かめてから命令を渡します。
【アニメ】中央の3本の矢印が描かれます。前のステップの矢印は少し薄くなります。
【誤解】「完全にトラストレス」ではありません。FDCの証明者やオペレーターなど、信頼する部分があります。付録で整理します。
【想定質問】「FLRはいらないの？」→Xaman経由の場合、手数料は送るXRPから差し引かれ、FLRは不要と説明されています。
【スライドから移した説明】ミントからvaultへの預け入れまでが1つの取引で完結するかは、公式ドキュメントでは確認できませんでした（未確認）。
【出典】S30, S33, S35
【つなぎ】最後に、PersonalAccountがFirelightに預けます。
-->

---

<!-- _header: "**第7章** Smart Accounts　｜　アニメ⑦ 3/3" -->

## PersonalAccountがFXRPを預け、stXRPを受け取る

<div class="stage" style="flex-direction:column;gap:10px">
<div style="width:1160px;height:440px"><svg class="seq" viewBox="0 0 1176 440" role="img" aria-label="XRPLの送金1回でFXRPのミントからvaultへの預け入れまで進む流れ。ステップ3/3" style="view-transition-name:seq"><defs><marker id="ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><rect x="4" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="84" y="31" text-anchor="middle" font-size="21" font-weight="700">XRPLアドレス</text><text x="84" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Xamanなど</text><line class="ll" x1="84" y1="70" x2="84" y2="432"/><rect x="172" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#94A3B8" stroke-width="2.5"/><text x="252" y="31" text-anchor="middle" font-size="18" font-weight="700">XRP Ledger</text><text x="252" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">送金の記録</text><line class="ll" x1="252" y1="70" x2="252" y2="432"/><rect x="340" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="420" y="31" text-anchor="middle" font-size="18" font-weight="700">エグゼキューター</text><text x="420" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">実行を代行</text><line class="ll" x1="420" y1="70" x2="420" y2="432"/><rect x="508" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#E83E63" stroke-width="2.5"/><text x="588" y="31" text-anchor="middle" font-size="18" font-weight="700">AssetManager</text><text x="588" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">FXRPをミント</text><line class="ll" x1="588" y1="70" x2="588" y2="432"/><rect x="676" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="756" y="31" text-anchor="middle" font-size="21" font-weight="700">Master</text><text x="756" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Controller</text><line class="ll" x1="756" y1="70" x2="756" y2="432"/><rect x="844" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#38BDF8" stroke-width="2.5"/><text x="924" y="31" text-anchor="middle" font-size="21" font-weight="700">Personal</text><text x="924" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">Account</text><line class="ll" x1="924" y1="70" x2="924" y2="432"/><rect x="1012" y="4" width="160" height="64" rx="10" fill="#151D30" stroke="#F59E0B" stroke-width="2.5"/><text x="1092" y="31" text-anchor="middle" font-size="21" font-weight="700">Firelight</text><text x="1092" y="56" text-anchor="middle" font-size="17" style="fill:#AAB6CA">vault</text><line class="ll" x1="1092" y1="70" x2="1092" y2="432"/><g opacity="0.55"><path pathLength="1" d="M92,112 L244,112" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="90" y="100" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">① XRPを送る＋命令メモ（署名1回）</text></g><g opacity="0.55"><path pathLength="1" d="M260,162 L412,162" stroke="#C7D2E0" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="258" y="150" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">② 送金を見つける</text></g><g opacity="0.55"><path pathLength="1" d="M428,212 L580,212" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="426" y="200" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">③ ミントを依頼</text></g><g opacity="0.55"><path pathLength="1" d="M596,262 L748,262" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="594" y="250" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">④ FXRPがミントされる</text></g><g opacity="0.55"><path pathLength="1" d="M764,312 L916,312" stroke="#38BDF8" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="762" y="300" text-anchor="start" font-size="21" font-weight="400" style="fill:#F8FAFC">⑤ 本人の口座へ・命令を渡す</text></g><g opacity="1"><path class="a-draw" pathLength="1" d="M932,362 L1084,362" stroke="#F59E0B" stroke-width="4" fill="none" marker-end="url(#ah3)"/><text x="930" y="350" text-anchor="start" font-size="21" font-weight="700" style="fill:#F59E0B">⑥ FXRPを預ける</text></g><g opacity="1"><path pathLength="1" d="M1084,412 L932,412" stroke="#F59E0B" stroke-width="4" fill="none" stroke-dasharray="10 7" marker-end="url(#ah3)"/><text x="1086" y="400" text-anchor="end" font-size="21" font-weight="700" style="fill:#F59E0B">⑦ stXRP</text></g></svg></div>
<p class="say" style="font-size:28px;width:960px;align-self:flex-start">PersonalAccountが代わりに預け、<strong>stXRPを持つ</strong></p>
<span class="tag unk" style="align-self:flex-start">ミントと預け入れが1つの取引で完結するかは公式に記載なし</span>
<div class="src">出典：S26, S30, S31</div>
</div>

<!--
【話すこと】命令を受け取ったPersonalAccountが、FXRPをFirelightのvaultに預け入れて、stXRPを受け取ります。ここで押さえておきたいのは、stXRPを持っているのはXRPLのウォレットそのものではなく、そのアドレスにひもづいたFlare上のPersonalAccountだという点です。引き出しも同じ経路で、申請の命令、待機、引き出しの命令という順に送ります。
【言い換え】自分専用の代理口座がFlareの上にあって、そこが代わりにvaultを使ってくれる、という形です。
【補足】Xamanの公式手順では、Flare Smart AccountsのxAppからFirelightのvaultを選び、Mint and Deposit FXRPで金額を入れて1回署名します。最小は10 FXRPです。
【アニメ】右側の2本の矢印が描かれ、全体の流れがつながります。
【スライドから移した説明】引き出しも同じ経路で、申請の命令（0x12）、待機、引き出しの命令（0x13）を送る。
【誤解】「XRPLの上でステーキングしている」わけではありません。実際の預け先はFlare上のvaultです。
【想定質問】「PersonalAccountの場所はどうやって決まるの？」→XRPLのアドレスから決定的に計算できます。具体的な入力は付録を見てください。
【出典】S26, S30, S31
【つなぎ】Smart Accountsの特徴を、ほかの使い方と比べてまとめます。
-->

---

<!-- _header: "**第7章** Smart Accounts" -->

## Smart Accountsで変わること、変わらないこと

<div class="stage" style="gap:28px">
<div class="who" style="width:230px"><img src="assets/illust/phone.svg" class="illu l" alt=""><span class="label">XRPLのウォレットだけ</span></div>
<div class="grid g2" style="width:880px;gap:18px">
<div class="card sa center"><p class="ico" style="color:var(--sa)">✓ 変わる</p><h3>EVMの鍵がいらない</h3></div>
<div class="card sa center"><p class="ico" style="color:var(--sa)">✓ 変わる</p><h3>FLRを持たなくてよい</h3></div>
<div class="card ng center"><p class="ico" style="color:var(--loss-text)">✗ 変わらない</p><h3>リスクは同じ</h3></div>
<div class="card ng center"><p class="ico" style="color:var(--loss-text)">✗ 変わらない</p><h3>手数料は0ではない</h3></div>
</div>
<div class="corner"><span class="tag unk">Xamanの手数料率は報道のみ・未確認</span></div>
<div class="src">出典：S13, S26, S30</div>
</div>

<!--
【話すこと】Smart Accountsで変わることと、変わらないことを分けて整理します。変わるのは入口です。XRPLのウォレットだけで使えて、EVMのウォレットや新しい鍵を用意しなくてよく、Xaman経由ならFLRも持たなくてかまいません。一方で、変わらないことがあります。スラッシュ、30日から60日の待ち時間、FXRPの仕組みのリスクは、どの入口から入っても同じです。そして、FLRがいらないからといって手数料が0になるわけではありません。
【言い換え】入口の扉が増えただけで、中の部屋のルールは同じです。
【補足】公式記事では、Flareのミントと償還の手数料、Xamanのサービス手数料が送るXRPから差し引かれると説明されています。ドキュメントの別のページには「手数料はFXRPで払う」という書き方もあり、表現が揺れています。
【誤解】「FLRが不要＝手数料無料」は誤りです。
【想定質問】「Xamanの手数料はいくら？」→報道で0.5パーセントという数字がありますが、公式では確認できていません。
【スライドから移した説明】XRPLのウォレットだけで使え、EVMのウォレットや鍵を新しく用意しなくてよい。Xaman経由では手数料が送るXRPから差し引かれるので、FLRは不要。スラッシュ、30〜60日の待ち、FXRPの仕組みのリスクはそのまま。FAssetsのミント・償還の手数料とXamanのサービス手数料がかかる。
【出典】S13, S26, S30
【つなぎ】では、実際の使い方を2つのルートで見ていきます。
-->

---

<!-- _header: "**第8章** 使い方" -->

## ルートA：XamanとSmart Accountsで預ける

<div class="stage col" style="gap:26px">
<div class="row" style="gap:10px;align-items:center">
<img src="assets/illust/phone.svg" class="illu s" alt="">
<div class="card sa center" style="width:170px;flex:none"><p class="num" style="color:var(--sa)">1</p><h3>xAppを開く</h3></div>
<div class="arr" style="min-width:24px;width:24px"></div>
<div class="card sa center" style="width:170px;flex:none"><p class="num" style="color:var(--sa)">2</p><h3>vaultを選ぶ</h3></div>
<div class="arr" style="min-width:24px;width:24px"></div>
<div class="card sa center" style="width:170px;flex:none"><p class="num" style="color:var(--sa)">3</p><h3>金額を入れる</h3><span class="tag">最小10 FXRP</span></div>
<div class="arr" style="min-width:24px;width:24px"></div>
<div class="card hl center" style="width:150px;flex:none"><p class="num" style="color:var(--st)">4</p><h3>署名1回</h3></div>
</div>
<div class="card center" style="width:1100px"><p class="say" style="font-size:26px">出金：申請 → <span style="color:var(--st)">30〜60日</span> → 自分で引き出し →（必要なら）XRPへ</p></div>
<div class="src">出典：S26（2026-12-03の公式記事）</div>
</div>

<!--
【話すこと】ルートAは、XRPLのウォレットであるXamanから使う方法です。2026年12月3日の公式記事によると、手順は4つです。XamanでFlare Smart AccountsのxAppを開き、Firelightのvaultを選び、Mint and Deposit FXRPで金額を入れます。最小は10 FXRPです。最後に1回署名します。署名の前に、金額と宛先が自分の意図どおりかを必ず確かめてください。出金は、申請して30日から60日待ち、自分で引き出し、必要ならFXRPをXRPに戻します。
【言い換え】アプリを開いて、選んで、金額を入れて、サインする、の4ステップです。
【補足】2026年2月に話題になったXamanのワンクリックは、別のvault向けの話で、Firelight向けではありません。時期を混同しないよう注意してください。
【誤解】「署名1回だから出金もすぐ」ではありません。出金は時間がかかります。
【想定質問】「スマホだけで完結する？」→Xaman経由ならそう説明されています。ただし画面の細部は変わることがあります。
【スライドから移した説明】1：Xamanで Flare Smart Accounts のxAppを開く。2：Firelight vault を選ぶ。3：「Mint & Deposit FXRP」で金額を入れる（最小10 FXRP）。4：中身を確かめてから1回署名する。出金は、申請→30〜60日の待機→自分で引き出し→必要ならFXRPをXRPに償還。
【出典】S26, S44
【つなぎ】次に、EVMウォレットから使うルートBです。
-->

---

<!-- _header: "**第8章** 使い方" -->

## ルートB：EVMウォレットでアプリから預ける

<div class="stage col" style="gap:26px">
<div class="row" style="gap:10px">
<div class="card fx center" style="width:200px;flex:none"><p class="num" style="color:var(--flare-text)">1</p><h3>FXRPを用意</h3></div>
<div class="arr" style="min-width:40px;width:40px"></div>
<div class="card center" style="width:200px;flex:none"><p class="num">2</p><h3>ウォレット接続</h3></div>
<div class="arr" style="min-width:40px;width:40px"></div>
<div class="card center" style="width:200px;flex:none"><p class="num">3</p><h3>金額を入れる</h3></div>
<div class="arr" style="min-width:40px;width:40px"></div>
<div class="card hl center" style="width:200px;flex:none"><p class="num" style="color:var(--st)">4</p><h3>承認→実行</h3></div>
</div>
<div class="grid g2" style="width:1110px">
<div class="card center"><p><strong>Flareメインネット</strong>（chain ID 14）</p></div>
<div class="card center"><p><strong>ガス代にFLR</strong>が必要</p></div>
</div>
<div class="corner"><span class="tag unk">最低額・手数料・対応ウォレットは公式手順に記載なし</span></div>
<div class="src">出典：S13, S14</div>
</div>

<!--
【話すこと】ルートBは、MetaMaskのようなEVMウォレットで公式アプリから預ける方法です。まずFXRPを用意します。Smart Accounts経由か、FAssetsで自分でミントするかのどちらかです。次に、公式アプリでウォレットを接続して署名し、Vaultsから金額を入れてDeposit and Stakeを押し、承認してFinish Stakingで完了です。ネットワークはFlareメインネット、chain IDは14です。FAssetsで自分でFXRPを作る場合は、ガス代としてFLRが必要です。
【言い換え】DeFiに慣れた人向けの、いつものアプリ操作のルートです。
【補足】公式の手順ページには、最低額や手数料、対応ウォレットの記載はありませんでした。アプリの画面で確認してください。
【誤解】承認、つまりApproveは送金ではありませんが、許可する額と相手を確認する必要があります。
【想定質問】「どちらのルートがいい？」→EVMウォレットに慣れていないならルートA、ほかのDeFiでもstXRPを使いたいならルートBが向いています。
【スライドから移した説明】1：Smart Accounts経由かFAssets経由でFXRPを入手。2：公式アプリで Connect Wallet → 署名。3：Vaults → 金額 → Deposit and Stake。4：Approve → Finish Staking。EVMウォレットでFlare上の取引を送るので、ガス代のFLRが要る（FAssets経由でFXRPを作るときも同じ）。
【出典】S13, S14
【つなぎ】どちらのルートでも、始める前に確認してほしいことがあります。
-->

---

<!-- _header: "**第8章** 使い方" -->

## 始める前に、4つの関門を通る

<div class="stage col" style="gap:8px">
<svg viewBox="0 0 1160 470" role="img" aria-label="公式リンク、シードを渡さない、少額で試す、使わないお金だけ、の4つの関門を通ってvaultへ進む図" style="width:1160px;height:470px"><defs><marker id="sg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><line x1="120" y1="190" x2="1030" y2="190" stroke="#2F3C5C" stroke-width="18" stroke-linecap="round"/><image href="assets/illust/staker.svg" x="0" y="110" width="130" height="130"/><g class="a-pop" style="animation-delay:150ms"><rect x="205" y="115" width="150" height="150" rx="14" fill="#151D30" stroke="#38BDF8" stroke-width="3"/><g stroke="#38BDF8" stroke-width="7" fill="none"><rect x="242" y="176" width="44" height="28" rx="14" transform="rotate(-30 280 190)"/><rect x="274" y="176" width="44" height="28" rx="14" transform="rotate(-30 280 190)"/></g><text x="280" y="300" text-anchor="middle" font-size="23" font-weight="800" style="fill:#F8FAFC">公式リンクから</text><text x="280" y="330" text-anchor="middle" font-size="19" font-weight="500" style="fill:#AAB6CA">chain ID 14を確認</text></g><g class="a-pop" style="animation-delay:350ms"><rect x="395" y="115" width="150" height="150" rx="14" fill="#151D30" stroke="#F59E0B" stroke-width="3"/><g stroke="#F59E0B" stroke-width="7" fill="none"><circle cx="452" cy="190" r="16"/><path d="M468,190 L504,190 M492,190 L492,204 M502,190 L502,200"/></g><line x1="430" y1="226" x2="510" y2="154" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/><circle cx="470" cy="190" r="48" stroke="#EF4444" stroke-width="6" fill="none"/><text x="470" y="300" text-anchor="middle" font-size="23" font-weight="800" style="fill:#F8FAFC">シードは渡さない</text><text x="470" y="330" text-anchor="middle" font-size="19" font-weight="500" style="fill:#AAB6CA">誰に聞かれても</text></g><g class="a-pop" style="animation-delay:550ms"><rect x="585" y="115" width="150" height="150" rx="14" fill="#151D30" stroke="#22C55E" stroke-width="3"/><circle cx="660" cy="190" r="20" fill="#F59E0B" stroke="#B45309" stroke-width="3"/><text x="660" y="198" text-anchor="middle" font-size="20" font-weight="800" style="fill:#0B1020">少</text><g stroke="#22C55E" stroke-width="6" fill="none"><path d="M620,184 A40 40 0 0 1 694,170" marker-end="url(#sg)"/><path d="M700,196 A40 40 0 0 1 626,210" marker-end="url(#sg)"/></g><text x="660" y="300" text-anchor="middle" font-size="23" font-weight="800" style="fill:#F8FAFC">まず少額で往復</text><text x="660" y="330" text-anchor="middle" font-size="19" font-weight="500" style="fill:#AAB6CA">預ける→出す</text></g><g class="a-pop" style="animation-delay:750ms"><rect x="775" y="115" width="150" height="150" rx="14" fill="#151D30" stroke="#EF4444" stroke-width="3"/><rect x="814" y="160" width="72" height="64" rx="8" fill="#F8FAFC"/><rect x="814" y="160" width="72" height="18" rx="6" fill="#EF4444"/><text x="850" y="214" text-anchor="middle" font-size="28" font-weight="800" style="fill:#0B1020">60</text><text x="850" y="300" text-anchor="middle" font-size="23" font-weight="800" style="fill:#F8FAFC">60日使わない</text><text x="850" y="330" text-anchor="middle" font-size="19" font-weight="500" style="fill:#AAB6CA">お金だけ</text></g><image href="assets/illust/shield.svg" x="1010" y="120" width="140" height="140"/><text x="1080" y="300" text-anchor="middle" font-size="22" font-weight="700" style="fill:#AAB6CA">vault</text><path class="a-draw" pathLength="1" d="M90,250 L250,385" stroke="#EF4444" stroke-width="4" fill="none" stroke-dasharray="10 7" marker-end="url(#sg)"/><image href="assets/illust/phishing.svg" x="255" y="345" width="110" height="110"/><text x="380" y="395" text-anchor="start" font-size="22" font-weight="800" style="fill:#FF8B8B">「サポート」のDM・広告リンク</text><text x="380" y="428" text-anchor="start" font-size="20" font-weight="500" style="fill:#AAB6CA">→ 開かない。公式は先にDMしてこない</text></svg>
<div class="src">出典：S15, S19, S24</div>
</div>

<!--
【話すこと】始める前の安全チェックです。まず、URLは公式のリンク集からたどってください。検索広告やDMで届いたリンクは使わないでください。ネットワークはFlareメインネットのchain ID 14で、vaultのアドレスは0x4C18で始まりB2b3で終わります。秘密鍵やシードを求めるサイトや人は、どんな理由でもすべて詐欺です。サポートを名乗るDMも無視してください。最初は少額で、預けてから引き出すまでを一度確かめると安心です。そして何より、30日から60日使わなくてよいお金だけにしてください。
【言い換え】正しい入口から入る、鍵は渡さない、少額で試す、急ぎのお金は入れない、の4つです。
【補足】アドレスは公式ドキュメントのオンチェーン構成のページに載っています。付録に全体の一覧を入れています。
【誤解】「公式っぽいデザインだから本物」は通用しません。
【想定質問】「偽サイトを見分けるコツは？」→ブックマークした公式URLからだけアクセスするのが一番確実です。
【スライドから移した説明】公式URLは firelight.finance と app.firelight.finance。検索広告やDMのリンクは使わない。vaultのアドレスは 0x4C18…B2b3（付録A5）。秘密鍵やシードを求めるサイトや人はすべて詐欺。公式は先にDMで連絡してこない、と考えて行動する。Mediumなどに公式と似た名前のアカウントがある。最初は少額で、預け入れから引き出しまでを確かめる。すぐ必要になるお金は預けない。DEXで売ると割安になることがある。
【出典】S15, S19, S24
【つなぎ】ここまでの話を、1枚の図にまとめます。
-->

---

<!-- _header: "**第9章** まとめ" -->

## 全体像：リスクを引き受けた対価として、報酬を受け取る

<div class="stage" style="gap:16px">
<div class="who" style="width:200px"><img src="assets/illust/staker.svg" class="illu" alt=""><div class="row" style="gap:6px"><div class="tok xrp sm">XRP</div><div class="tok fxrp sm">FXRP</div></div></div>
<div class="arrbox"><span class="label">預ける</span><div class="arr"></div><span class="label">stXRP</span></div>
<div class="who card hl" style="width:290px;min-height:300px;justify-content:center"><img src="assets/illust/shield.svg" class="illu" alt=""><h3>Firelight vault</h3><p class="label">＝DeFiを守る資本</p></div>
<div class="col" style="gap:30px">
<div class="row" style="gap:12px"><div class="arr g" style="transform:scaleX(-1)"></div><div class="card ok center" style="width:330px"><h3 style="color:var(--reward)">▲ プレミアム</h3><p class="label">→ レートが上がる</p></div></div>
<div class="row" style="gap:12px"><div class="arr r"></div><div class="card ng center" style="width:330px"><h3 style="color:var(--loss-text)">▼ 事故の支払い</h3><p class="label">→ FLBの後、レートが下がる</p></div></div>
</div>
<div class="legend" style="position:absolute;left:0;bottom:30px"><span><span class="sw rw"></span>報酬</span><span><span class="sw ls"></span>損失</span><span><span class="sw st"></span>stXRP</span></div>
<div class="src">出典：S03, S11, S25</div>
</div>

<!--
【話すこと】全体を1枚でまとめます。XRPをFXRPにして、Firelightのvaultに預けると、持ち分の証明であるstXRPを受け取ります。vaultに集まった資本は、DeFiの事故に備える経済的なセキュリティとして働きます。カバーを買う運営者がプレミアムを払い、それがvaultに入ってレートが上がります。逆に、承認された事故があれば、First-Loss Bufferの後にvaultから支払われ、レートが下がります。Firelightは、単にXRPを預けて増やすサービスではありません。リスクを引き受ける対価として報酬を得る仕組みです。
【言い換え】資本を出して、事故の備えになり、その対価をもらう。事故が起きれば負担する。これがすべてです。
【補足】報酬にはvaultの外で受け取るものもあり、引き出しには30日から60日かかります。
【誤解】「預ければ必ず増える」は誤りです。
【想定質問】「結局、自分は参加すべき？」→このスライドは投資の判断をするものではありません。リスクを理解したうえで、ご自身で判断してください。
【スライドから移した説明】レート＝vaultの中のFXRP ÷ stXRPの枚数。プレミアムは運営者がカバーの対価として払う。支払い（スラッシュ）は承認された事故のときで、まずFLBが負担する。
【出典】S03, S11, S25
【つなぎ】最初の10の問いに、短く答えて終わりにします。
-->

---

<!-- _header: "**第9章** まとめ" -->

## 10の答えを、1枚の図に

<div class="stage col" style="gap:8px">
<svg viewBox="0 0 1160 480" role="img" aria-label="10の問いの答えを1枚の流れ図に置いたまとめ" style="width:1160px;height:480px"><defs><marker id="am" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs><circle cx="110" cy="215" r="52" fill="#151D30" stroke="#94A3B8" stroke-width="4"/><text x="110" y="224" text-anchor="middle" font-size="26" font-weight="800" style="fill:#F8FAFC">XRP</text><path class="a-draw" pathLength="1" d="M168,215 L228,215" stroke="#94A3B8" stroke-width="4" fill="none" marker-end="url(#am)"/><rect x="236" y="175" width="120" height="80" rx="14" fill="#151D30" stroke="#E83E63" stroke-width="3"/><text x="296" y="224" text-anchor="middle" font-size="26" font-weight="800" style="fill:#F8FAFC">FXRP</text><path class="a-draw" pathLength="1" d="M364,215 L424,215" stroke="#E83E63" stroke-width="4" fill="none" marker-end="url(#am)"/><rect x="432" y="135" width="250" height="165" rx="14" fill="#151D30" stroke="#F59E0B" stroke-width="3"/><image href="assets/illust/safe.svg" x="448" y="150" width="80" height="80"/><text x="605" y="200" text-anchor="middle" font-size="22" font-weight="800" style="fill:#F8FAFC">Firelight</text><text x="605" y="228" text-anchor="middle" font-size="22" font-weight="800" style="fill:#F8FAFC">vault</text><text x="557" y="280" text-anchor="middle" font-size="20" font-weight="600" style="fill:#AAB6CA">ERC-4626</text><path class="a-draw" pathLength="1" d="M690,215 L750,215" stroke="#F59E0B" stroke-width="4" fill="none" marker-end="url(#am)"/><rect x="758" y="180" width="120" height="70" rx="14" fill="#2A2110" stroke="#F59E0B" stroke-width="3"/><text x="818" y="224" text-anchor="middle" font-size="24" font-weight="800" style="fill:#F59E0B">stXRP</text><image href="assets/illust/operator.svg" x="690" y="0" width="90" height="90"/><path class="a-draw" pathLength="1" d="M700,90 L640,128" stroke="#22C55E" stroke-width="4" fill="none" marker-end="url(#am)"/><text x="775" y="118" text-anchor="start" font-size="18" font-weight="700" style="fill:#22C55E">プレミアム</text><path class="a-draw" pathLength="1" d="M557,308 L557,380" stroke="#EF4444" stroke-width="5" fill="none" marker-end="url(#am)"/><rect x="460" y="385" width="195" height="50" rx="14" fill="#2A1420" stroke="#EF4444" stroke-width="3"/><text x="557" y="418" text-anchor="middle" font-size="21" font-weight="800" style="fill:#FF8B8B">事故の支払い</text><path class="a-draw" pathLength="1" d="M886,230 L960,290" stroke="#38BDF8" stroke-width="4" fill="none" marker-end="url(#am)"/><rect x="965" y="280" width="180" height="60" rx="14" fill="#151D30" stroke="#38BDF8" stroke-width="3"/><text x="1055" y="318" text-anchor="middle" font-size="22" font-weight="800" style="fill:#F8FAFC">出金</text><image href="assets/illust/phone.svg" x="10" y="330" width="100" height="100"/><path class="a-draw" pathLength="1" d="M80,345 L100,275" stroke="#38BDF8" stroke-width="3" fill="none" stroke-dasharray="10 7" marker-end="url(#am)"/><image href="assets/illust/shield.svg" x="10" y="0" width="90" height="90"/><image href="assets/illust/caution.svg" x="1065" y="370" width="80" height="80"/><g class="a-pop" style="animation-delay:100ms"><circle cx="125" cy="45" r="19" fill="#F59E0B"/><text x="125" y="52" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">1</text><text x="151" y="53" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">守る資本・保険ではない</text></g><g class="a-pop" style="animation-delay:200ms"><circle cx="60" cy="138" r="19" fill="#F59E0B"/><text x="60" y="145" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">2</text><text x="86" y="146" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">本体 → Flare版 → 持ち分</text></g><g class="a-pop" style="animation-delay:300ms"><circle cx="395" cy="300" r="19" fill="#F59E0B"/><text x="395" y="307" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">3</text><text x="369" y="308" text-anchor="end" font-size="22" font-weight="700" style="fill:#F8FAFC">Flareで預ける</text></g><g class="a-pop" style="animation-delay:400ms"><circle cx="450" cy="110" r="19" fill="#F59E0B"/><text x="450" y="117" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">4</text><text x="476" y="118" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">金庫と持ち分券</text></g><g class="a-pop" style="animation-delay:500ms"><circle cx="900" cy="190" r="19" fill="#F59E0B"/><text x="900" y="197" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">5</text><text x="926" y="198" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">枚数でなくレート</text></g><g class="a-pop" style="animation-delay:600ms"><circle cx="800" cy="40" r="19" fill="#F59E0B"/><text x="800" y="47" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">6</text><text x="826" y="48" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">運営者が払う</text></g><g class="a-pop" style="animation-delay:700ms"><circle cx="680" cy="420" r="19" fill="#F59E0B"/><text x="680" y="427" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">7</text><text x="706" y="428" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">FLB→全員で割合</text></g><g class="a-pop" style="animation-delay:800ms"><circle cx="1000" cy="375" r="19" fill="#F59E0B"/><text x="1000" y="382" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">8</text><text x="974" y="383" text-anchor="end" font-size="22" font-weight="700" style="fill:#F8FAFC">30〜60日</text></g><g class="a-pop" style="animation-delay:900ms"><circle cx="130" cy="420" r="19" fill="#F59E0B"/><text x="130" y="427" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">9</text><text x="156" y="428" text-anchor="start" font-size="22" font-weight="700" style="fill:#F8FAFC">XRPLの送金1回</text></g><g class="a-pop" style="animation-delay:1000ms"><circle cx="1040" cy="455" r="19" fill="#F59E0B"/><text x="1040" y="462" text-anchor="middle" font-size="19" font-weight="800" style="fill:#0B1020">10</text><text x="1014" y="463" text-anchor="end" font-size="22" font-weight="700" style="fill:#F8FAFC">元本は保証されない</text></g></svg>
</div>

<!--
【話すこと】最初に掲げた10の問いに、短く答えます。Firelightは、XRPの資本でDeFiの事故に備えて対価を受け取る仕組みで、保険ではありません。XRPはXRPLの本体、FXRPはそれを1対1で裏付けたFlare上のトークン、stXRPはvaultの持ち分です。ステークできるのは、XRPLではなくFlare上のvaultでリスクを引き受けるからです。ERC-4626は金庫と持ち分券の共通ルールで、報酬は枚数ではなくレートに表れます。払うのはカバーを買う運営者です。スラッシングは承認された事故の支払いで、出金には30日から60日かかります。Smart Accountsは送金1回で操作を代行し、リスクは7つありました。
【言い換え】迷ったら、この1枚に戻ってきてください。
【補足】それぞれの詳しい根拠は、research.mdとsources.mdにまとめています。
【誤解】この表は簡略化しています。細かい条件は各章のスライドを確認してください。
【想定質問】「どれが一番大事？」→「リスクを引き受ける対価」という考え方です。
【スライドから移した説明】1 Firelight：DeFiの事故に備える資本で、保険ではない。2 3つのトークン：XRP（XRPLの本体）→FXRP（1:1で裏付けたFlare上のトークン）→stXRP（vaultの持ち分）。3 なぜステークできる：XRPLではなくFlare上のvaultでリスクを引き受けるから。4 ERC-4626：金庫と持ち分券の共通ルール。5 枚数は増えない：報酬は1枚の価値（レート）に表れる。6 誰が払う：カバーを買う運営者のプレミアム。7 スラッシュ：承認された事故の支払い。FLBの後、全員が持ち分の割合で負担。8 出金：30〜60日かかる。9 Smart Accounts：XRPLの送金1回でFlare上の操作を代行。10 リスク：元本は保証されない。
【出典】各章のスライドの出典を参照
【つなぎ】最後に、公式のリンクと注意書きです。
-->

---

<!-- _header: "**第9章** まとめ" -->

## 公式リンクと、この資料の位置づけ

<div class="stage" style="gap:30px;align-items:stretch">
<div class="card" style="width:620px">
<p class="label">公式の情報源（2026-12-13に確認）</p>
<table style="font-size:20px;margin-top:10px">
<tr><td>サイト</td><td><code>https://firelight.finance</code></td></tr>
<tr><td>アプリ</td><td><code>https://app.firelight.finance</code></td></tr>
<tr><td>ドキュメント</td><td><code>https://docs.firelight.finance</code></td></tr>
<tr><td>X</td><td><code>https://x.com/Firelightfi</code></td></tr>
<tr><td>Smart Accounts</td><td><code>https://dev.flare.network/smart-accounts/overview</code></td></tr>
</table>
</div>
<div class="card ng" style="width:500px">
<p class="label">この資料について</p>
<p style="margin-top:10px">Flare Japan コミュニティの<strong>非公式の学習資料</strong>です。</p>
<p>投資の助言ではありません。元本は保証されません。</p>
<p>数値例は架空です。仕様は変わることがあるため、必ず公式情報を確認してください。</p>
</div>
<div class="src">出典：S24, S30</div>
</div>

<!--
【話すこと】最後に公式のリンクです。サイト、アプリ、ドキュメント、X、そしてFlareのSmart Accountsの開発者向けページです。ここに載っているのは2026年12月13日に確認したものです。リンクは、この資料からコピーするより、ブックマークした公式ページからたどるのが安全です。改めて、この資料はFlare Japanコミュニティの非公式の学習資料で、投資の助言ではありません。元本は保証されず、数値例は架空です。仕様は変わることがあるので、必ず公式情報を確認してください。
【言い換え】正しい情報源と、この資料の限界をお伝えしました。
【補足】DiscordとMediumのリンクも公式のリンク集にあります。Mediumには紛らわしいアカウントがあるので注意してください。
【誤解】この資料の内容が公式の見解というわけではありません。
【想定質問】「資料はどこで見られる？」→配布方法はホストから案内します。
【出典】S24, S30
【つなぎ】それでは、質疑応答に移ります。
-->

---

<!-- _class: statement -->
<!-- _header: "**Q&A**" -->

<div class="row" style="gap:60px;align-items:center"><div><p class="say" style="font-size:56px">質問をどうぞ。</p><p class="sub" style="font-size:28px;margin-top:12px">素朴な質問も歓迎です</p></div><img src="assets/illust/question.svg" class="illu xl" alt=""></div>

<!--
【話すこと】ここからは質疑応答の時間です。初めての方の素朴な質問も大歓迎です。「保険と何が違うの」「元本は減るの」といった基本的な質問から、ERC-4626やSmart Accountsの技術的な質問まで、どうぞ遠慮なくお寄せください。技術的な深掘りの質問には、この後ろにある付録のスライドを使ってお答えします。答えられない質問は、無理に答えず、公式情報で確認してから後日お返しします。
【言い換え】何でも聞いてください。
【補足】よくある質問とその答えはfaq.mdにまとめています。進行役はama-guide.mdの想定質問を参考にしてください。
【誤解】ここで個別の投資判断についての助言はしません。
【想定質問】faq.mdを参照してください。
【出典】faq.md
【つなぎ】質問に応じて、付録のスライドに移ります。
-->

---

<!-- _class: appendix-cover -->
<!-- _header: "**付録**" -->

# 付録：エンジニア向け

<p class="sub" style="font-size:30px">ERC-4626、FAssets、FDC、FTSO、Smart Accounts、ERC-4337、信頼モデル</p>
<p class="label" style="margin-top:24px">質疑応答で必要なときに開く資料です。コードとアドレスは2026-12-13時点の公式情報にもとづきます。</p>

<!--
【話すこと】ここからは付録です。エンジニアの方から技術的な質問が来たときに開くための資料で、本編の流れでは使いません。ERC-4626のインターフェースや丸めの話、FAssetsとFDC、FTSOのしくみ、Smart Accountsの命令の形式、ERC-4337との関係、そして全体の信頼モデルを扱います。アドレスやコードは2026年12月13日時点の公式情報にもとづいていて、仕様は変わることがある点に注意してください。
【言い換え】技術の深掘り用の引き出しです。
【補足】Masudaさんの解説パートで使う想定です。
【誤解】付録の内容はFirelightの公式の解説ではなく、公式情報を整理したものです。
【想定質問】「コントラクトのソースはどこ？」→firelight-coreのリポジトリにREADMEがあります。
【出典】S29, S30, S37
【つなぎ】まずERC-4626のインターフェースからです。
-->

---

<!-- _header: "**付録 A1** ERC-4626" -->

## ERC-4626のインターフェース：ERC-20に「資産との換算」を足したもの

<div class="stage" style="gap:20px;align-items:stretch">
<div class="card" style="width:520px">
<p class="label">参照系（view）</p>

```solidity
asset()              → address
totalAssets()        → uint256
convertToShares(assets)
convertToAssets(shares)
maxDeposit / maxRedeem ...
previewDeposit / previewRedeem ...
```

</div>
<div class="card hl" style="width:520px">
<p class="label">変更系</p>

```solidity
deposit(assets, receiver)
mint(shares, receiver)
withdraw(assets, receiver, owner)
redeem(shares, receiver, owner)
```

<p class="label">シェア（stXRP）自体もERC-20</p>
</div>
<div class="src">出典：S37, S06, S29</div>
</div>

<!--
【話すこと】ERC-4626は、ERC-20のトークンをもう1つのERC-20、つまりシェアと交換する金庫の標準です。参照系の関数で、預ける資産の種類、金庫の中の総資産、資産とシェアの換算、上限、事前の見積もりが取れます。変更系の関数は、預ける側のdepositとmint、引き出す側のwithdrawとredeemの4つです。FirelightVaultはこの標準と互換で、資産がFXRP、シェアがstXRPです。
【言い換え】どの金庫でも同じ名前のボタンが並んでいる、という標準です。
【補足】Firelightのvaultは、これに加えて期間の会計、支払い、出金の申請、一時停止、ブロックリストの機能を持っています。そのため、標準の関数がそのまま即時に資産を返すとは限りません。具体的な挙動はソースで確認してください。
【誤解】「ERC-4626ならどのDeFiでもそのまま使える」は誤りです。対応しているアプリでだけ使えます。
【想定質問】「Firelightのwithdrawは即時？」→公式の説明では期間ベースの出金申請が必要です。標準関数との対応はソースで確認が必要です。
【出典】S06, S29, S37
【つなぎ】depositとmint、withdrawとredeemの違いを整理します。
-->

---

<!-- _header: "**付録 A2** ERC-4626" -->

## 「量を決める側」で4つの関数が分かれる

<div class="stage">
<table style="width:1100px;font-size:26px">
<tr><th></th><th>資産（FXRP）の量を決める</th><th>シェア（stXRP）の量を決める</th></tr>
<tr><td><strong>入れる</strong></td><td><code>deposit(assets)</code><br><span class="sub">→ 受け取るシェアは切り捨て</span></td><td><code>mint(shares)</code><br><span class="sub">→ 必要な資産は切り上げ</span></td></tr>
<tr><td><strong>出す</strong></td><td><code>withdraw(assets)</code><br><span class="sub">→ 燃やすシェアは切り上げ</span></td><td><code>redeem(shares)</code><br><span class="sub">→ 受け取る資産は切り捨て</span></td></tr>
</table>
<div class="corner"><span class="tag">丸めは常にvault側に有利</span></div>
<div class="src">出典：S37</div>
</div>

<!--
【話すこと】4つの関数は、「どちらの量を自分で決めるか」で分かれます。入れるときに、FXRPの量を決めるならdeposit、受け取りたいstXRPの枚数を決めるならmintです。出すときに、受け取りたいFXRPの量を決めるならwithdraw、燃やすstXRPの枚数を決めるならredeemです。そして、端数の丸めは常にvault側に有利になるよう決められています。利用者が受け取る側は切り捨て、払う側は切り上げです。
【言い換え】「1万円分ください」と「10枚ください」の違いです。
【補足】丸めをvault有利にするのは、端数を繰り返し取ることで残りの利用者の取り分が減るのを防ぐためです。preview関数は状態によって変わるので、価格オラクルとして使ってはいけない、と標準に書かれています。
【誤解】「1円単位まで常に正確に戻る」わけではありません。最小単位の端数は丸められます。
【想定質問】「Firelightの画面のDepositはどれ？」→資産量を入力するのでdepositに相当すると考えられますが、実装はソースで確認してください。
【出典】S37
【つなぎ】丸めに関係する、有名な攻撃の話をします。
-->

---

<!-- _header: "**付録 A3** ERC-4626" -->

## インフレーション攻撃：空の金庫で「寄付」してレートをつり上げる

<div class="stage" style="gap:10px">
<div class="card ng" style="width:205px;flex:none"><p class="num" style="color:var(--loss-text)">1</p><h3>攻撃者が先に</h3><p>空のvaultに最小単位だけ預け、<strong>1シェア</strong>を得る</p></div>
<div class="arr r" style="min-width:36px;width:36px"></div>
<div class="card ng" style="width:205px;flex:none"><p class="num" style="color:var(--loss-text)">2</p><h3>大量に「寄付」</h3><p>vaultへ直接送金し、1シェアの価値をつり上げる</p></div>
<div class="arr r" style="min-width:36px;width:36px"></div>
<div class="card ng" style="width:205px;flex:none"><p class="num" style="color:var(--loss-text)">3</p><h3>次の人が預ける</h3><p>受け取るシェアが切り捨てで<strong>0</strong>に。資産は攻撃者のものに</p></div>
<div class="arr g" style="min-width:36px;width:36px"></div>
<div class="card ok" style="width:205px;flex:none"><p class="ico" style="color:var(--reward)">対策</p><h3>仮想シェア＋decimals offset</h3><p>最初から仮想の資産とシェアがあるものとして計算する</p></div>
<div class="src">出典：S43, S37</div>
</div>

<!--
【話すこと】ERC-4626でよく知られた攻撃がインフレーション攻撃、別名寄付攻撃です。空のvaultに攻撃者が最小単位だけ預けて1シェアを得ます。次に、vaultへ直接大量の資産を送って、1シェアの価値をつり上げます。すると、次に預けた人の受け取るシェアが切り捨てで0になり、預けた資産が実質的に攻撃者のものになってしまいます。OpenZeppelinの実装では、仮想のシェアと資産、そしてdecimals offsetで、この攻撃を割に合わなくしています。
【言い換え】最初の1人が値札を書き換えて、次の人のお金を巻き上げる手口です。
【補足】Firelightのコントラクトがどの対策を使っているかは、今回ソースを確認できていないため未確認です。すでに大きな残高があるvaultでは、この攻撃は事実上成り立ちにくくなります。
【誤解】「ERC-4626は危ない標準」ではありません。知られた対策があります。
【想定質問】「Firelightは大丈夫？」→対策の有無はソースで確認が必要です。監査の対象には入っていると考えられますが、ここは推論です。
【出典】S37, S43
【つなぎ】非同期の出金を標準化したERC-7540と比べます。
-->

---

<!-- _header: "**付録 A4** ERC-7540" -->

## ERC-7540は「申請してから受け取る」vaultの標準

<div class="stage col" style="gap:26px">
<div class="row" style="gap:10px">
<div class="card" style="width:190px;flex:none"><h3>request</h3><p><code>requestRedeem</code><br>申請する</p></div>
<div class="arr" style="min-width:40px;width:40px"></div>
<div class="card" style="width:190px;flex:none"><h3>Pending</h3><p>処理待ち</p></div>
<div class="arr" style="min-width:40px;width:40px"></div>
<div class="card" style="width:190px;flex:none"><h3>Claimable</h3><p>受け取り可能</p></div>
<div class="arr g" style="min-width:40px;width:40px"></div>
<div class="card ok" style="width:190px;flex:none"><h3>Claimed</h3><p>受け取り済み</p></div>
</div>
<table style="width:1110px;font-size:23px">
<tr><th></th><th>ERC-7540</th><th>Firelightの出金</th></tr>
<tr><td>考え方</td><td>申請 → 待機 → 受け取り</td><td>申請 → 30〜60日 → 自分で引き出し（似ている）</td></tr>
<tr><td>準拠しているか</td><td>標準</td><td><span class="tag unk">公式情報からは判断できない</span></td></tr>
</table>
<div class="src">出典：S38, S15</div>
</div>

<!--
【話すこと】ERC-7540は、ERC-4626を拡張して、すぐには処理できない預け入れや引き出しを標準化したものです。requestで申請し、Pending、Claimable、Claimedという状態を経て受け取ります。Firelightの出金も、申請して30日から60日待ち、自分で引き出すという点で考え方はよく似ています。ただし、FirelightがERC-7540に準拠しているかどうかは、公式情報からは判断できませんでした。
【言い換え】「整理券を取って、呼ばれたら受け取る」方式の標準です。
【補足】公式はERC-4626互換と、独自の期間ベースの出金申請を説明しています。ERC-7540の関数名で呼べるかどうかは、ソースかABIで確認してください。
【誤解】「Firelightは7540準拠」と言い切るのは避けてください。
【想定質問】「連携アプリを作るときは？」→公式のABIを確認するのが確実です。
【出典】S15, S38
【つなぎ】Firelightのコントラクト構成を見ます。
-->

---

<!-- _header: "**付録 A5** コントラクト" -->

## Firelightのコントラクト（Flareメインネット）

<div class="stage">
<table style="width:1170px;font-size:20px">
<tr><th>名前</th><th>役割</th><th>アドレス</th></tr>
<tr><td>FirelightVault（stXRP）</td><td>ERC-4626のvault。シェアがstXRP</td><td><code>0x4C18Ff3C89632c3Dd62E796c0aFA5c07c4c1B2b3</code></td></tr>
<tr><td>CoverNFT</td><td>Cover Token</td><td><code>0x366c04e2EA7967f8ea72877f441D71D047441c78</code></td></tr>
<tr><td>CoverOrderAllocator</td><td>カバーの枠の割り当て</td><td><code>0x462790656e03DA468c1b939a5c3F7AD6F0Cd30aE</code></td></tr>
<tr><td>IncidentManager</td><td>事故の登録と管理</td><td><code>0xE9041819be57C22f985Dc4237ba0B448e6Bb86aD</code></td></tr>
<tr><td>VaultRewardDistributor</td><td>報酬の配分</td><td><code>0x62db69e2214e88d584fcB7dF38903059a364807a</code></td></tr>
<tr><td>FtsoChainlinkAdapter</td><td>XRP/USDの価格</td><td><code>0x51de9778367BF7A2632fdDbC5aD710f2B79CF20D</code></td></tr>
<tr><td>First-Loss Buffer</td><td>USDT0を持つウォレット</td><td><code>0xF948c82b0ecdFa75DAE72F135163C7c038405649</code></td></tr>
</table>
<div class="corner"><span class="tag warn">使う前に必ず公式ドキュメントで照合</span></div>
<div class="src">出典：S19（2026-12-13に確認）</div>
</div>

<!--
【話すこと】Firelightの主なコントラクトです。中心はFirelightVaultで、ERC-4626のvaultであり、そのシェアがstXRPです。ほかに、Cover TokenのCoverNFT、カバーの枠を割り当てるCoverOrderAllocator、事故を管理するIncidentManager、報酬を配るVaultRewardDistributor、FTSOの価格をChainlink形式で読むアダプター、そしてFirst-Loss BufferのUSDT0を持つウォレットがあります。アドレスは2026年12月13日に公式ドキュメントで確認したものですが、使う前には必ず公式で照合してください。
【言い換え】どの役割をどのコントラクトが持っているかの地図です。
【補足】Cover Tokenの規格は、ドキュメントの本文ではERC-721、表ではERC-7621と書かれていて、表記が揺れています。コアのコントラクトのライセンスはBUSL-1.1です。
【誤解】First-Loss Bufferはvaultの中ではなく、別のウォレットです。
【想定質問】「FXRPのアドレスは？」→このページには載っていません。FlareのFAssetsのドキュメントで確認してください。
【出典】S19, S29
【つなぎ】FXRPを支えるFAssetsの構成を見ます。
-->

---

<!-- _header: "**付録 A6** FAssets" -->

## FAssetsの構成：エージェントが担保を出し、2つのオラクルで監視する

<div class="stage" style="gap:22px;margin-bottom:36px">
<div class="col" style="gap:16px">
<div class="card" style="width:250px"><h3>ユーザー</h3><p>XRPを送ってFXRPをミント／FXRPを返してXRPを受け取る</p></div>
<div class="card" style="width:250px"><h3>Core Vault</h3><p>マルチシグのXRPLアドレス。直接ミントの宛先</p></div>
</div>
<div class="arr" style="min-width:60px;width:60px"></div>
<div class="card fx center" style="width:250px;flex:none"><p class="ico" style="color:var(--flare-text)">[ ASSET MANAGER ]</p><h3>FXRPの発行と償還を管理</h3></div>
<div class="arr" style="min-width:60px;width:60px;transform:scaleX(-1)"></div>
<div class="col" style="gap:12px">
<div class="card" style="width:310px"><h3>エージェント</h3><p>担保を差し入れ、償還に応じる</p></div>
<div class="card sa" style="width:310px"><h3>FDC ＋ FTSO</h3><p>送金の証明と価格。担保の計算に使う</p></div>
<div class="card" style="width:310px"><h3>清算人・チャレンジャー</h3><p>担保不足や不正を見つけて罰する</p></div>
</div>
<div class="src" style="bottom:-30px;right:130px">出典：S34</div>
</div>

<!--
【話すこと】FAssetsの構成です。中心にAsset Managerがあり、FXRPの発行と償還を管理しています。ユーザーはXRPを送ってFXRPをミントし、FXRPを返してXRPを受け取ります。最近は、マルチシグのXRPLアドレスであるCore Vaultへ直接送ってミントする方式もあります。エージェントは担保を差し入れて償還に応じる役割で、その担保の計算にはFTSOの価格を、送金の確認にはFDCの証明を使います。清算人やチャレンジャーが担保不足や不正を見つけて罰する仕組みもあります。
【言い換え】発行の窓口、担保を出す業者、証明と価格の係、見張り役、という分担です。
【補足】FXRPの安全性は、この仕組み全体に依存します。Firelightのリスクを考えるときは、FXRPの仕組みのリスクも上に重なると考えてください。
【誤解】「FXRPはXRPそのもの」ではありません。1対1で裏付けを目指すトークンです。
【想定質問】「エージェントが逃げたら？」→担保の清算や罰則の仕組みがあります。詳細はFAssetsのドキュメントを参照してください。
【出典】S34
【つなぎ】FDCの証明の流れを見ます。
-->

---

<!-- _header: "**付録 A7** FDC" -->

## FDC：外部チェーンの出来事を、投票とMerkle証明でFlareに持ち込む

<div class="stage col" style="gap:18px">
<div class="grid g5 tight" style="width:1160px">
<div class="card"><p class="num">1 要求 →</p><p>FdcHubに証明を依頼</p></div>
<div class="card"><p class="num">2 投票 →</p><p>データ提供者が確認。重みの<strong>50%超</strong>で合意</p></div>
<div class="card"><p class="num">3 Relay →</p><p>Merkle rootを記録</p></div>
<div class="card"><p class="num">4 証明 →</p><p>DA層からMerkle証明を取る</p></div>
<div class="card sa"><p class="num" style="color:var(--sa)">5 検証</p><p>FdcVerificationで確かめて使う</p></div>
</div>
<div class="corner"><span class="tag">証明の種類は6つ。PaymentはBTC・DOGE・XRPに対応</span></div>
<div class="src">出典：S35</div>
</div>

<!--
【話すこと】FDC、Flare Data Connectorは、ほかのチェーンで起きたことをFlareのコントラクトが信頼して使えるようにするしくみです。まずFdcHubに証明を依頼し、データ提供者がそれぞれ外部チェーンを確認して投票します。重みの50パーセントを超える合意が取れると、結果のMerkle rootがRelayに記録されます。利用者はDA層からMerkle証明を取り出し、FdcVerificationで検証してから使います。Smart AccountsではXRPLのPayment証明がこれにあたります。
【言い換え】多数の見張り役が「たしかに見た」と署名した記録を、本人が持ち込んで確かめてもらう流れです。
【補足】証明の種類は6つあり、PaymentはBTC、DOGE、XRPに対応しています。
【誤解】「FDCがあるから信頼が不要」ではありません。データ提供者の過半の誠実さを前提にしています。
【想定質問】「どれくらい時間がかかる？」→投票のラウンドを待つ必要があります。具体的な秒数は公式ドキュメントで確認してください。
【出典】S35
【つなぎ】もう1つのオラクル、FTSOです。
-->

---

<!-- _header: "**付録 A8** FTSO" -->

## FTSO：約100の提供者が、2つの速さで価格を出す

<div class="stage" style="gap:30px">
<div class="card sa" style="width:480px"><p class="ico" style="color:var(--sa)">速い</p><h3>ブロックごとのフィード</h3><p class="num mid">約1.1秒</p><p>ブロックごとに更新。普段使いの価格</p></div>
<div class="card" style="width:480px"><p class="ico">確かめやすい</p><h3>アンカーフィード</h3><p class="num mid">約90秒</p><p>投票ラウンドごとに確定。Merkle証明で検証できる</p></div>
<div class="corner"><span class="tag">データ提供者は約100</span></div>
<div class="src">出典：S36</div>
</div>

<!--
【話すこと】FTSO、Flare Time Series Oracleは、Flareに組み込まれた価格のオラクルです。約100のデータ提供者が価格を出していて、2つの速さがあります。ブロックごとのフィードは約1.1秒ごとに更新され、普段使いの価格に向いています。アンカーフィードは約90秒の投票ラウンドごとに確定し、Merkle証明で検証できます。Firelightでは、FtsoChainlinkAdapterを通してXRPとドルの価格を読んでいます。
【言い換え】速報値と確定値の2種類の価格がある、という形です。
【補足】FAssetsの担保の計算にもFTSOの価格が使われます。価格が誤るとFirelightの清算やFXRPの担保に影響するため、オラクルのリスクとして挙げています。
【誤解】「オラクルは絶対に正しい」わけではありません。
【想定質問】「Chainlinkを使っているの？」→Chainlinkと同じ形式で読めるアダプターを通してFTSOの価格を読んでいる、と理解しています。
【出典】S19, S36
【つなぎ】Smart Accountsの、PersonalAccountの場所の決まり方です。
-->

---

<!-- _header: "**付録 A9** CREATE2" -->

## CREATE2：デプロイ前からアドレスが決まる

<div class="stage col" style="gap:20px;margin-bottom:30px">
<div class="card hl center" style="width:1100px"><p class="label">一般式（EIP-1014）</p><p class="num" style="font-size:30px;font-family:var(--font-mono)">address = keccak256(0xff ‖ deployer ‖ salt ‖ keccak256(initCode))[12:]</p></div>
<div class="grid g3" style="width:1100px">
<div class="card"><h3>deployer</h3><p>デプロイするコントラクト</p></div>
<div class="card"><h3>salt</h3><p>32バイトの任意の値</p></div>
<div class="card"><h3>initCode</h3><p>作るコントラクトのコード</p></div>
</div>
<div class="card ng" style="width:1100px"><p>Smart Accountsでは <code>getPersonalAccount(xrplAddress)</code> でアドレスが決定的にわかる。<strong>具体的なsaltや入力は公式に記載がなく未確認</strong></p></div>
<div class="src" style="bottom:-28px;right:130px">出典：S33</div>
</div>

<!--
【話すこと】CREATE2は、コントラクトをデプロイする前からアドレスを計算できるしくみです。デプロイするコントラクトのアドレス、saltという値、作るコントラクトのコードのハッシュから、アドレスが一意に決まります。Smart Accountsでは、XRPLのアドレスを渡すとPersonalAccountのアドレスが決定的にわかる関数が用意されています。ただし、PersonalAccountがどんなsaltや入力で作られているかは、公式ドキュメントに記載がなく、今回は確認できていません。
【言い換え】住所が先に決まっていて、家は後から建つイメージです。
【補足】この性質のおかげで、まだPersonalAccountが作られていなくても、そのアドレスに資産を送る準備ができます。
【誤解】ここで示した式は一般式で、Smart Accountsの実装の入力を示したものではありません。
【想定質問】「アドレスを自分で計算できる？」→公式の関数で取得するのが確実です。
【出典】S33
【つなぎ】次は、カスタム命令とERC-4337の関係です。
-->

---

<!-- _header: "**付録 A10** ERC-4337" -->

## PackedUserOperationの「形」は借りるが、ERC-4337のウォレットではない

<div class="stage" style="gap:26px;align-items:stretch">
<div class="card" style="width:520px">
<p class="label">PackedUserOperation のフィールド</p>

```text
sender            nonce
initCode          callData
accountGasLimits  preVerificationGas
gasFees           paymasterAndData
signature
```

<p class="label">ERC-4337では userOpHash がEntryPointとchainIdを含む</p>
</div>
<div class="card sa" style="width:600px">
<p class="label">Smart Accountsのカスタム命令</p>
<p><strong>0xFF</strong>：10バイトのヘッダ＋<code>abi.encode(PackedUserOperation)</code>。上限1024バイト</p>
<p><strong>0xFE</strong>：42バイトに命令ID・walletId・executorFee・userOpHash</p>
<p>検査されるのは <strong>sender・nonce・callData</strong> だけ</p>
<p class="label">EntryPoint・Bundler・Paymasterは使わない（推論）</p>
</div>
<div class="src">出典：S32, S39</div>
</div>

<!--
【話すこと】Smart Accountsのカスタム命令は、ERC-4337のPackedUserOperationという形式を使います。ERC-4337のフィールドは、sender、nonce、initCode、callData、ガスの指定、paymasterAndData、signatureです。Smart Accountsでは、メモの先頭が0xFFなら、短いヘッダの後にPackedUserOperationをそのままABIエンコードして入れます。上限は1024バイトです。0xFEなら、命令ID、walletId、実行者への手数料、userOpHashを42バイトに詰めます。ただし検査されるのはsender、nonce、callDataだけです。
【言い換え】封筒の形式は同じでも、郵便局は別、という関係です。
【補足】ERC-4337のEntryPoint、Bundler、Paymasterは使わないと理解しています。そのため「ERC-4337準拠のウォレット」と呼ぶのは不正確だと考えます。ここは公式の説明からの推論です。
【誤解】「Smart AccountsはERC-4337のスマートウォレット」は不正確です。
【想定質問】「署名はどこで検証する？」→XRPLの送金そのものの署名と、FDCの証明で本人を確かめる設計です。
【出典】S32, S39
【つなぎ】Firelightの命令をメモにどう書くか、例を見ます。
-->

---

<!-- _header: "**付録 A11** Payment Reference" -->

## Firelightへのdepositは、32バイトのメモ1つで表せる

<div class="stage col" style="gap:22px">
<div class="row" style="gap:5px;font-family:var(--font-mono);font-size:22px">
<div class="card hl center" style="width:110px;flex:none;padding:10px 8px"><p class="label">byte 0</p><strong>11</strong></div>
<div class="card center" style="width:110px;flex:none;padding:10px 8px"><p class="label">byte 1</p><strong>00</strong></div>
<div class="card fx center" style="width:390px;flex:none;padding:10px 8px"><p class="label">byte 2–11：value（lot単位）</p><strong>00000000000000000005</strong></div>
<div class="card center" style="width:120px;flex:none;padding:10px 8px"><p class="label">12–13</p><strong>0000</strong></div>
<div class="card sa center" style="width:150px;flex:none;padding:10px 8px"><p class="label">14–15 vaultId</p><strong>0001</strong></div>
<div class="card center" style="width:150px;flex:none;opacity:.6"><p class="label">16–31</p><strong>00…</strong></div>
</div>
<div class="grid g3" style="width:1100px">
<div class="card"><h3>0x11 deposit</h3><p>FXRPをFirelightに預ける</p></div>
<div class="card"><h3>0x12 redeem</h3><p>引き出しを申請する</p></div>
<div class="card"><h3>0x13 claimWithdraw</h3><p>待機後に引き出す</p></div>
</div>
<div class="corner"><span class="tag ex">value＝5 lot、vaultId＝1 は説明用の値</span></div>
<div class="src">出典：S31, S42</div>
</div>

<!--
【話すこと】Firelightへの預け入れの命令は、32バイトのメモ1つで表せます。先頭の1バイトが命令の種類で、0x11が預け入れです。次の1バイトがwalletId、その後の10バイトが金額で、公式ドキュメントでは単位はlotです。少し空けて、14バイト目と15バイト目がvaultIdです。この例では、5 lotをvaultId 1に預ける、という説明用の値を入れています。引き出しの申請は0x12、待機後の引き出しは0x13です。
【言い換え】決まった欄に数字を埋める、振込用紙のようなものです。
【補足】1 lotがいくつのFXRPかは設定によって決まります。実際の値は公式のドキュメントとコントラクトで確認してください。
【誤解】サンプルリポジトリのコメントでは金額の単位がweiと書かれていますが、現在の公式ドキュメントではlot単位です。
【想定質問】「vaultIdはどう調べる？」→MasterAccountControllerのgetVaultsで一覧を取れます。戻り値の形は次のスライドで説明します。
【出典】S31, S42
【つなぎ】サンプルコードと最新の仕様の違いをまとめます。
-->

---

<!-- _header: "**付録 A12** aa-wallet-sample" -->

## aa-wallet-sampleは学習用。最新の仕様と4か所違う

<div class="stage" style="gap:24px;align-items:stretch;margin-bottom:34px">
<div class="card" style="width:380px;flex:none">
<p class="label">サンプルの実装（paymentRef.ts）</p>

```ts
// Byte 1 命令ID
// Byte 2 walletID
// Bytes 3-12 Value
const params = "0000"
  + toHexBytes(vaultId, 2);
return buildRef(
  InstructionId
    .FIRELIGHT_DEPOSIT,
  walletId, amountFxrp,
  params);
```

</div>
<table style="width:680px;font-size:20px">
<tr><th>項目</th><th>サンプル</th><th>最新の公式</th></tr>
<tr><td>depositの金額</td><td>コメントは「wei」</td><td>lot単位</td></tr>
<tr><td>getVaultsの戻り値</td><td>タプルの配列</td><td>別々の配列（型1＝Firelight）</td></tr>
<tr><td>カスタム命令</td><td><code>registerCustomInstruction</code></td><td>メモ0xFE／0xFF＋PackedUserOperation</td></tr>
<tr><td>担保予約の命令</td><td>0x00などを掲載</td><td>レガシー。2026年末に削除予定</td></tr>
</table>
<div class="src" style="bottom:-30px;right:130px">出典：S31, S32, S33, S42</div>
</div>

<!--
【話すこと】このリポジトリのaa-wallet-sampleは、Smart Accountsを学ぶためのサンプルです。命令の組み立て方は公式とほぼ同じですが、最新の公式ドキュメントと比べると4か所違いがあります。預け入れの金額の単位は、サンプルのコメントではweiですが、公式ではlotです。getVaultsの戻り値の形が違います。カスタム命令は、サンプルでは登録用の関数を使いますが、今のリファレンスにはなく、メモの0xFEや0xFFを使う形になっています。担保予約の命令は、2026年末に削除される予定のレガシーです。
【言い換え】教科書としては使えるけれど、本番では最新の取扱説明書を見てください、ということです。
【補足】今回の資料作成では、サンプルのコードは変更していません。実装するときは最新のドキュメントを優先してください。
【誤解】「サンプルが動く＝今の仕様に正しい」ではありません。
【想定質問】「サンプルを直さないの？」→今回の作業範囲外です。差分はresearch.mdにまとめています。
【出典】S31, S32, S33, S42
【つなぎ】最後に、全体の信頼モデルを整理します。
-->

---

<!-- _header: "**付録 A13** 信頼モデル" -->

## 「完全にトラストレス」ではない。何を信頼しているかを知っておく

<div class="stage">
<table style="width:1170px;font-size:21px">
<tr><th style="width:260px">層</th><th>信頼している相手</th><th>もし失敗したら</th></tr>
<tr><td>XRP Ledger</td><td>UNLのバリデータ</td><td>送金の確定に影響</td></tr>
<tr><td>FDC・FTSO</td><td>データ提供者の過半の誠実さ</td><td>誤った証明や価格</td></tr>
<tr><td>FAssets（FXRP）</td><td>エージェントの担保、清算の仕組み</td><td>FXRPのずれ、償還の遅れ</td></tr>
<tr><td>Smart Accounts</td><td>MasterAccountControllerとオペレーター</td><td>命令が実行されない、誤実行</td></tr>
<tr><td>Firelightのコントラクト</td><td>コードの正しさ（監査済みでもゼロではない）</td><td>資産の損失</td></tr>
<tr><td>運営</td><td>許可制の運営者審査、マルチシグの支払い、一時停止</td><td>支払いの遅れ、利用の制限</td></tr>
<tr><td>Risk Consortium</td><td>5者のうち3者の判断（拘束力あり）</td><td>支払いの可否の誤り</td></tr>
</table>
<div class="src">出典：S16, S20, S30, S34, S35, S36, S40</div>
</div>

<!--
【話すこと】最後に信頼モデルです。Firelightを使うとき、私たちはいくつもの層を信頼しています。XRP LedgerのUNLのバリデータ、FDCとFTSOのデータ提供者、FXRPを支えるエージェントと担保、Smart Accountsのコントラクトとオペレーター、Firelightのコントラクトのコード、マルチシグや一時停止を持つ運営、そして支払いを判断するRisk Consortiumです。どれかが失敗すると、証明や価格の誤り、支払いの遅れ、資産の損失といったことが起こりえます。だから「完全にトラストレス」とは言えません。
【言い換え】チェーンは何本もの鎖でつながっていて、どの鎖も切れる可能性はゼロではない、ということです。
【補足】それぞれの層には、監査や担保、多数決といった失敗を防ぐ工夫があります。信頼が必要なことと、危ないことは同じ意味ではありません。
【誤解】「分散型だから誰も信頼しなくてよい」は誤りです。
【想定質問】「一番弱いところは？」→立場によって違います。この表を使って、自分が気にする層から確認していくのがおすすめです。
【出典】S16, S20, S30, S34, S35, S36, S40
【つなぎ】付録は以上です。質疑応答に戻ります。
-->
