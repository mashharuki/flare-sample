# テストネットでfireFlightを試した時の記録

## ボールドの状態取得

```bash
=== Firelight ボールトの状態 ===

ボールト (stXRP) : 0xC90D6847747b85d1fa2E07859869fb9fB72c0361
ボールト ID      : 1  ← Smart Accounts の命令で使う
Explorer         : https://coston2-explorer.flare.network/address/0xC90D6847747b85d1fa2E07859869fb9fB72c0361

資産 (asset)     : FTestXRP 0x0b6A3645c240605887a5532109323A3E12273dc7
シェア           : stXRP
預かり総額       : 2858.015968 FTestXRP
発行済みシェア   : 2855.902321 stXRP
為替レート       : 1 stXRP = 1.00074 FTestXRP
  ※ 報酬がボールトに入ると上がり、スラッシュがあると下がりうる

現在のピリオド   : 848
  開始           : 2026/12/13 10:52:05 (JST)
  終了           : 2026/12/13 14:52:05 (JST)
次のピリオド終了 : 2026/12/13 18:52:05 (JST)

今引き出しリクエストを出すと、上の「終了」の後に claimWithdraw できる。
（テストネットのピリオドの長さは本番と同じとは限らない。本番の目安は公式ドキュメントで確認）
```

## 残高取得

```bash
=== Firelight ポジション確認 ===

アカウント : 0xcA341CE4902756bF9e96e145014DD0aB36A0Fe8E
ボールト   : 0xC90D6847747b85d1fa2E07859869fb9fB72c0361

手元の FTestXRP     : 0
stXRP 残高        : 0（≒ 0 FTestXRP）
maxDeposit        : 997141.984032 FTestXRP  ← 0 ならボールトが受付停止か上限到達
maxRedeem         : 0 stXRP

引き出しリクエスト（ピリオド 838〜848）:
  （なし）
```

## 預け入れた時のメモ

事前にXRPをFXRPに変換しておく

```bash
=== ダイレクトミント (XRPL → FXRP) ===
モード: 実行

AssetManager (FXRP): 0xc1Ca88b937d0b528842F95d5731ffB586f4fbDFA
Core Vault (XRPL)  : rDhpmiPq4BVBDWMVdSrmkgt8thKyRzGV1p
受取アドレス (Flare): 0xcA341CE4902756bF9e96e145014DD0aB36A0Fe8E
受け取る量         : 50 FXRP
手数料             : 最低 0.1 / 割合 0.25% + Executor 0.1
XRPL で送る総額    : 50.225564 XRP
MemoData           : 464250526641001800000000CA341CE4902756BF9E96E145014DD0AB36A0FE8E

送金元 (XRPL)      : rDqrCAinYWEDmH8WQRDwGmqXtsJnfTk9TE
XRPL Payment を送信中...
✅ XRPL 送金完了
  TX ハッシュ : 846FB59A3F429AC63FA332450DBA9CF5D3F86B33802D3A714A6BE72AC2B76EC0
  エクスプローラー: https://testnet.xrpl.org/transactions/846FB59A3F429AC63FA332450DBA9CF5D3F86B33802D3A714A6BE72AC2B76EC0

Executor による FXRP の発行を待っています (最大 10 分)...
✅ FXRP を受け取りました: +50.000001
   残高: 52.000001 FXRP

次のステップ: firelight-sample で bun run 03:deposit
```

---

```bash
=== Firelight に預ける（deposit） ===
モード: 実行

アカウント : 0xcA341CE4902756bF9e96e145014DD0aB36A0Fe8E
ボールト   : 0xC90D6847747b85d1fa2E07859869fb9fB72c0361
預ける量   : 1 FTestXRP

手元の残高     : 52.000001 FTestXRP
maxDeposit     : 997141.984032 FTestXRP
受け取る見込み : 0.99926 stXRP

approve 送信: 0xaa325ffd94eff60167efcd1ccf2adab119c6be925eac8948eefdf252209a671a
deposit 送信: 0xd56151e8259bc219f58d3972ed5f96d75cf244f598ee7e3f613ece4e2ee7a7f2
完了 (status: success)。02:check-position で確認できます。
```

## stXRP を redeem して引き出しリクエストを出す

```bash
=== Firelight 引き出しリクエスト（redeem） ===
モード: 実行

リクエスト量   : 0.5 stXRP
maxRedeem      : 0.99926 stXRP
previewRedeem  : 500370 (資産の raw 値)
記録されるピリオド: 848（終了 2026/12/13 14:52:05 JST の後に受け取り可能）

シミュレーション OK
redeem 送信: 0x3769483cc46ce2b7d94562b1f8a4ad215a915338f09083e04fc7e4ba170e253a
完了 (status: success)。ピリオド 848 が終わったら 05:claim-withdraw を実行してください。
```

## 終わったピリオドの引き出しを受け取る

```bash

```

## Smart Accounts 用の Firelight 命令（32 バイト）をエンコード・デコードする

```bash
=== Smart Accounts: Firelight 命令のエンコード ===

Firelight vaultId = 1（0xC90D6847747b85d1fa2E07859869fb9fB72c0361）

Firelight: deposit
  value = 預ける量
  memo : 0x11000000000000000000000a0000000100000000000000000000000000000000
  読み戻し: id=0x11, walletId=0, value=10, vaultId=1

Firelight: redeem（引き出しリクエスト）
  value = 引き出しリクエストの量
  memo : 0x12000000000000000000000a0000000100000000000000000000000000000000
  読み戻し: id=0x12, walletId=0, value=10, vaultId=1

Firelight: claimWithdraw（受け取り）
  value = redeem 時にボールトが出したパラメータ（要確認）
  memo : 0x1300000000000000000000000000000100000000000000000000000000000000
  読み戻し: id=0x13, walletId=0, value=0, vaultId=1

この 32 バイトを XRPL の Payment の memo に入れて送ると、Flare 側でスマートアカウントが Firelight を操作する。
このスクリプトは何も送信しません。
```