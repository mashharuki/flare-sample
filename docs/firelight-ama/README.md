# Firelight徹底解説：Flare Japan X Space #4 スライド一式

Flare Japan の4回目のX Space（60分のAMA）で使う、Firelight を解説するMarpスライドです。
**コミュニティの非公式な学習資料で、投資の助言ではありません。** 情報は2026-12-13時点で公式情報を中心に確かめたもので、仕様は変わることがあります。

## 入っているもの

| ファイル | 中身 |
|---|---|
| `slides.md` | スライド本体（59枚：本編45枚＋付録14枚）。各スライドにノート付き |
| `dist/slides.html` | 発表用のHTML。アニメーション付き。`dist/fonts/` と一緒に置いて開く |
| `dist/slides.pdf` | 配布用のPDF。アニメーションは最後の状態で止まった静的版 |
| `speaker-notes.md` | 全スライドのノートを1つにまとめた原稿 |
| `ama-guide.md` | 当日の進行ガイド（時間割、スライドの飛び方、担当、削ってよいスライド） |
| `faq.md` | 想定質問44問（初心者・中級・エンジニアの3段階） |
| `research.md` | 調べた事実の整理と、未確認の項目の一覧 |
| `sources.md` | 出典の一覧（ID、URL、日付、確認日、何の根拠か、使ったスライド） |
| `storyboard.md` | 章立て、アニメーションの設計、AMAの時間割との対応 |
| `themes/firelight.css` | スライドのテーマ |
| `themes/runtime.css` | HTML版だけに入るアニメーション用のCSS |
| `scripts/build.mjs` | HTML、PDF、ノートを作るスクリプト |
| `scripts/validate.mjs` | 検査とスクリーンショット作成のスクリプト |

`simulator/index.html`（任意の項目）は今回は作っていません。図は `slides.md` の中のSVGとHTMLで描いています。

### イラストの差し替え（いらすとや）

発表用HTMLと配布用PDFには、いらすとやの挿絵12点を使用しています。素材の入手元と再ビルド手順は [挿絵の一覧](assets/illust/IRASUTOYA.md) を参照してください。PNGを `assets/images/irasutoya/` に置くと、ビルド時に同名のSVGから差し替わります。PNGがない場合は `assets/illust/` のSVGが使われます。HTMLでは画像を埋め込むため、発表時に外部への接続は不要です。

### v2レビュー（2026-12-13）の変更点

- 本編の文字を大きく減らし、説明はノート（【スライドから移した説明】）へ移しました。情報は消していません。
- Smart Accountsのシーケンス（35–37）を、公式が勧める直接ミント方式（Core Vault → エグゼキューター → AssetManager → MasterAccountController → PersonalAccount → vault）に描き直しました。
- 元の版は共有フォルダの `firelight-ama-v1-backup/` に残しています。

## 準備

[Bun](https://bun.sh/) 1.4.5 と、Chrome または Chromium が必要です。

```bash
cd docs/firelight-ama
bun install
```

依存のバージョンは `package.json` で固定し、`bun.lock` に記録しています。
Chrome が見つからないときは、場所を環境変数で教えます。

```bash
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

## よく使うコマンド

| コマンド | すること |
|---|---|
| `bun run dev` | `slides.md` とテーマを監視し、保存のたびに `dist/slides.html` を作り直す |
| `bun run build` | HTML、PDF、`speaker-notes.md` をまとめて作る |
| `bun run build:html` | HTMLだけ作る |
| `bun run build:pdf` | PDFだけ作る |
| `bun run build:notes` | `speaker-notes.md` だけ作る |
| `bun run build:images` | 全スライドのスクリーンショットを `screenshots/` に作る |
| `bun run validate` | 全部の検査（はみ出し、文字化け、コントラスト、禁止表現、指示語、PDFのページ数、アニメーションの再訪と「動きを減らす」設定） |
| `bun run test` | `slides.md` だけを検査（ブラウザ不要で速い） |

外部のCDNには一切アクセスしません。フォント（Noto Sans JP、Inter）は `@fontsource-variable` からコピーして同梱します。

## プレビューと発表

1. `bun run build:html` のあと、`dist/slides.html` をブラウザで開きます。
2. → ／ ← で進めます。`p` で発表者ビュー（ノートと次のスライド）、`f` または F11 で全画面です。
3. URLの末尾を `#35` のように書き換えると、そのスライドへ移動できます。AMAの途中で飛ぶ手順は `ama-guide.md` にあります。

アニメーションは、スライドに入ったときに1回だけ動きます。OSの「視差効果を減らす」「アニメーションを減らす」設定がオンのときは動かず、最後の状態で表示されます。

### 公開する場合

`dist/` フォルダ（`slides.html` と `fonts/`）を、そのまま静的ホスティングに置けば動きます。公開は今回の作業には含めていません。

## 注意

- 数字の例（1,000 FXRP → 1.10 など）はすべて架空の例です。
- 「未確認」「公式情報からは判断できない」と書いた項目は、`research.md` の10章にまとめています。発表前に公式の最新情報を確かめてください。
- 既存の `docs/slide.pdf` やリポジトリ内のほかのファイルは変更していません。
