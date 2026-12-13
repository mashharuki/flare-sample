#!/usr/bin/env bun
// スライドの検証スクリプト
//   bun scripts/validate.mjs                 → 静的チェック＋HTML描画チェック＋全スライドのスクリーンショット＋PDFチェック
//   bun scripts/validate.mjs --static-only   → slides.md だけを検査（ブラウザ不要）
//   bun scripts/validate.mjs --screenshots-only → スクリーンショットだけを書き出す
// 結果は標準出力と screenshots/report.json に出ます。問題があれば exit code 1。
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { findChrome, notesOf, splitSlides } from "./build.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const shotsDir = join(root, "screenshots");
const problems = [];
const warnings = [];
const report = {};
const fail = (m) => problems.push(m);
const warn = (m) => warnings.push(m);

// ---------- 1. 静的チェック ----------
const md = readFileSync(join(root, "slides.md"), "utf8");
const slides = splitSlides(md);
report.slideCount = slides.length;

// 禁止表現（直後が否定なら許可）
const forbidden = [
  "利益保証", "利益が保証", "確実に儲か", "元本保証", "元本が保証され", "Firelightは保険です",
  "自動的に守られ", "常に1:1", "常に 1:1", "監査済みなので安全", "監査済みだから安全",
  "すべてのDeFiで使え", "全てのDeFiで使え", "手数料は無料", "完全にトラストレス", "完全にトラストレスです",
];
const negation = /^(では|じゃ|とは言え|ではあり|はされ|されません|されな|ではな|ません|ない|は誤り|ではない|と言うのは|というのは|は言いすぎ|」は|』は|は不正確)/;
slides.forEach((s, i) => {
  for (const w of forbidden) {
    let idx = s.indexOf(w);
    while (idx >= 0) {
      const after = s.slice(idx + w.length, idx + w.length + 12);
      const before = s.slice(Math.max(0, idx - 2), idx);
      const quoted = /^[^。]{0,14}[」』]/.test(s.slice(idx + w.length, idx + w.length + 16));
      if (!negation.test(after) && !quoted && !/[「『]/.test(before)) fail(`スライド${i + 1}: 禁止表現「${w}」が否定なしで出現`);
      idx = s.indexOf(w, idx + 1);
    }
  }
});

// ノート：全スライドにあること、話す部分の長さ、視覚的な指示語の禁止
const pointer = /(ここにある|この矢印|この図の|画面の|左の|右の|上の図|下の図|ご覧のとおり|ご覧ください)/;
report.notes = [];
slides.forEach((s, i) => {
  const n = notesOf(s);
  if (!n) return fail(`スライド${i + 1}: スピーカーノートがありません`);
  const speak = (n.match(/【話すこと】([\s\S]*?)(?=【|$)/) || [])[1]?.trim() ?? "";
  const len = [...speak.replace(/\s/g, "")].length;
  report.notes.push({ slide: i + 1, speakChars: len, seconds: Math.round(len / 5.5) });
  if (!speak) fail(`スライド${i + 1}: 【話すこと】がありません`);
  // 日本語の話し言葉はおよそ毎秒5〜6文字。30〜60秒＝165〜360文字を目安に、やや広めに許容
  else if (len < 120 || len > 420) warn(`スライド${i + 1}: 【話すこと】が${len}文字（目安165〜360文字）`);
  if (pointer.test(speak)) fail(`スライド${i + 1}: 【話すこと】に視覚的な指示語「${speak.match(pointer)[0]}」`);
  for (const k of ["【言い換え】", "【出典】", "【つなぎ】"]) if (!n.includes(k)) warn(`スライド${i + 1}: ノートに${k}がありません`);
});

// 外部リソース（CDN・外部画像）を読み込んでいないか
const extRes = md.match(/<(img|script|link|iframe)[^>]+(src|href)="https?:\/\/[^"]+"/g);
if (extRes) fail(`外部リソースの読み込み: ${extRes.join(", ")}`);
if (/!\[[^\]]*\]\(https?:/.test(md)) fail("外部画像（Markdown画像）を参照しています");

// 秘密情報らしき文字列
const secretPatterns = [
  [/0x[0-9a-fA-F]{64}\b/, "64桁の16進（秘密鍵の可能性）"],
  [/\bs[1-9A-HJ-NP-Za-km-z]{28}\b/, "XRPLシードの形式"],
  [/(api[_-]?key|secret|mnemonic|private[_ -]?key)\s*[:=]\s*\S{8,}/i, "APIキーや秘密鍵の代入"],
];
for (const [re, label] of secretPatterns) if (re.test(md)) fail(`秘密情報の疑い: ${label}`);

// 架空の数値例には「例」タグを付ける
const exampleNums = ["1,100", "1,210", "$10M", "$2M"];
slides.forEach((s, i) => {
  if (exampleNums.some((x) => s.includes(x)) && !s.includes('tag ex')) warn(`スライド${i + 1}: 架空の数値例に「例」タグがありません`);
});

// 計算の検算（依頼文の例）
const checks = [
  [1100 / 1000, 1.1], [900 / 1000, 0.9], [110 / 1.1, 100], [(1000 + 110) / 1000 + 0, 1.11],
];
if (Math.abs(1100 / 1000 - 1.1) > 1e-9 || Math.abs(900 / 1000 - 0.9) > 1e-9 || Math.abs(110 / 1.1 - 100) > 1e-9) fail("数値例の計算が合いません");
if (Math.abs(1210 / 1100 - 1.1) > 1e-9) fail("預入後のレートが1.10になりません");
const flb = { staker: 10e6, buffer: 1e6, loss: 2e6 };
const stakerLoss = Math.max(0, flb.loss - flb.buffer);
if (stakerLoss / flb.staker !== 0.1) fail("First-Loss Buffer の例が10%になりません");
void checks;

// WCAG コントラスト
function lum(hex) {
  const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255);
  const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = c.map(f);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const palette = { bg: "#0b1020", card: "#151d30", text: "#f8fafc", sub: "#aab6ca", flare: "#e83e63", flareText: "#ff8aa5", xrp: "#94a3b8", st: "#f59e0b", reward: "#22c55e", loss: "#ef4444", lossText: "#ff8b8b", sa: "#38bdf8" };
const pairs = [
  ["text", "bg", 4.5], ["text", "card", 4.5], ["sub", "bg", 4.5], ["sub", "card", 4.5],
  ["st", "bg", 4.5], ["st", "card", 4.5], ["reward", "bg", 4.5], ["reward", "card", 4.5],
  ["sa", "bg", 4.5], ["sa", "card", 4.5], ["flareText", "card", 4.5], ["lossText", "card", 4.5],
  ["xrp", "bg", 3], ["flare", "bg", 3], ["loss", "bg", 3], ["text", "flare", 3],
];
report.contrast = pairs.map(([a, b, min]) => {
  const r = Math.round(ratio(palette[a], palette[b]) * 100) / 100;
  if (r < min) fail(`コントラスト不足: ${a} on ${b} = ${r}（必要 ${min}）`);
  return { fg: a, bg: b, ratio: r, required: min };
});

if (args.has("--static-only")) finish();

// ---------- 2. HTML の描画チェック ----------
const chrome = findChrome();
if (!chrome) {
  warn("Chrome / Chromium が見つからないため、描画チェックとスクリーンショットを省略しました（CHROME_PATH を設定してください）");
  finish();
}
const htmlPath = join(root, "dist", "slides.html");
if (!existsSync(htmlPath)) fail("dist/slides.html がありません。先に bun run build:html を実行してください");
else await renderChecks();

// ---------- 3. PDF チェック ----------
const pdfPath = join(root, "dist", "slides.pdf");
if (!args.has("--screenshots-only")) {
  if (!existsSync(pdfPath)) fail("dist/slides.pdf がありません");
  else {
    const info = spawnSync("pdfinfo", [pdfPath], { encoding: "utf8" });
    if (info.status === 0) {
      const pages = Number(info.stdout.match(/Pages:\s+(\d+)/)?.[1]);
      report.pdfPages = pages;
      if (pages !== slides.length) fail(`PDFのページ数 ${pages} がスライド数 ${slides.length} と一致しません`);
    } else warn("pdfinfo がないため PDF のページ数を確認できませんでした");
    const txt = spawnSync("pdftotext", ["-layout", pdfPath, "-"], { encoding: "utf8" });
    if (txt.status === 0) {
      if (txt.stdout.includes("�")) fail("PDFのテキストに文字化け（U+FFFD）があります");
      if (!txt.stdout.includes("Firelight") || !/[ぁ-んァ-ン一-龥]/.test(txt.stdout)) fail("PDFに日本語テキストが見つかりません");
    } else warn("pdftotext がないため PDF の文字化けを確認できませんでした");
  }
}
finish();

async function renderChecks() {
  const { default: puppeteer } = await import("puppeteer-core");
  const browser = await puppeteer.launch({
    executablePath: chrome,
    args: ["--no-sandbox", "--allow-file-access-from-files", "--font-render-hinting=none"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  const consoleErrors = [];
  report.skippedTransitions = 0;
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => {
    // ハッシュ移動でMarpが明示的に取り消した遷移。移動先は各スライドの検査で確認する。
    if (e.name === "DOMException" && e.message === "AbortError: Transition was skipped. skipTransition() called") {
      report.skippedTransitions++;
      return;
    }
    consoleErrors.push(e.message);
  });
  page.on("requestfailed", (r) => consoleErrors.push(`読み込み失敗: ${r.url()}`));
  const external = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) external.push(r.url());
  });
  const url = pathToFileURL(htmlPath).href;
  await page.goto(url, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  report.fonts = await page.evaluate(() => [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family))]);
  if (!report.fonts.some((f) => f.includes("Noto Sans JP"))) fail("Noto Sans JP が読み込まれていません");

  // 発表用のUI（操作パネル・進捗バー）はスクショから外す
  await page.addStyleTag({ content: ".bespoke-marp-osc,.bespoke-progress-parent{display:none!important}" });

  const total = await page.evaluate(() => document.querySelectorAll("svg[data-marpit-svg]").length);
  if (total !== slides.length) fail(`HTMLのスライド数 ${total} が slides.md の ${slides.length} と一致しません`);
  mkdirSync(shotsDir, { recursive: true });
  report.overflow = [];
  for (let i = 0; i < total; i++) {
    await page.evaluate((n) => {
      location.hash = `#${n}`;
    }, i + 1);
    await new Promise((r) => setTimeout(r, 1700)); // トランジションと1回きりのアニメが終わるまで待つ
    const res = await page.evaluate((idx) => {
      const svg = document.querySelectorAll("svg[data-marpit-svg]")[idx];
      const sec = svg.querySelector("section");
      const out = [];
      const sw = sec.clientWidth;
      const sh = sec.clientHeight;
      const base = sec.getBoundingClientRect();
      const scale = base.width / sw;
      for (const el of sec.querySelectorAll("*")) {
        if (el.closest(".drops")) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const x1 = (r.left - base.left) / scale;
        const y1 = (r.top - base.top) / scale;
        const x2 = x1 + r.width / scale;
        const y2 = y1 + r.height / scale;
        if (x1 < -2 || y1 < -2 || x2 > sw + 2 || y2 > sh + 2) {
          out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} [${Math.round(x1)},${Math.round(y1)},${Math.round(x2)},${Math.round(y2)}]`);
        }
        // テキストのはみ出し（要素内で切れている）
        if ((el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) && getComputedStyle(el).overflow === "hidden" && !el.classList.contains("vault") && !el.classList.contains("stack")) {
          out.push(`切れ: ${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`);
        }
      }
      return { active: svg.classList.contains("bespoke-marp-active"), out: out.slice(0, 6) };
    }, i);
    if (!res.active) fail(`スライド${i + 1}: ハッシュ移動で表示されませんでした`);
    if (res.out.length) {
      report.overflow.push({ slide: i + 1, items: res.out });
      fail(`スライド${i + 1}: はみ出し ${res.out.join(" / ")}`);
    }
    await page.screenshot({ path: join(shotsDir, `slide-${String(i + 1).padStart(2, "0")}.png`) });
  }

  if (!args.has("--screenshots-only")) {
    // 再訪：前へ戻ってアニメが再生されるか（動きを減らさない設定）
    const animated = await page.evaluate(() => {
      const idx = [...document.querySelectorAll("svg[data-marpit-svg]")].findIndex((s) => s.querySelector(".a-in, .drop, .a-rise, .a-grow, .a-draw"));
      return idx;
    });
    if (animated >= 0) {
      await page.evaluate((n) => (location.hash = `#${n}`), animated + 1);
      await new Promise((r) => setTimeout(r, 300));
      const first = await page.evaluate(() => document.getAnimations().length);
      await page.evaluate((n) => (location.hash = `#${n}`), animated + 2);
      await new Promise((r) => setTimeout(r, 1800));
      await page.evaluate((n) => (location.hash = `#${n}`), animated + 1);
      await new Promise((r) => setTimeout(r, 300));
      const again = await page.evaluate(() => document.getAnimations().length);
      report.revisit = { slide: animated + 1, animationsFirst: first, animationsOnRevisit: again };
      if (!(first > 0 && again > 0)) fail(`再訪時にアニメーションが再生されません（スライド${animated + 1}）`);
      // 動きを減らす設定
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.evaluate((n) => (location.hash = `#${n}`), animated + 2);
      await new Promise((r) => setTimeout(r, 900));
      await page.evaluate((n) => (location.hash = `#${n}`), animated + 1);
      await new Promise((r) => setTimeout(r, 300));
      // 非表示のスライドには再生済み（finished）のアニメが残ることがあるため、表示中のスライドで動いているものだけを数える
      const reduced = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.animationName?.startsWith("fl-") && a.playState !== "finished" && a.effect?.target?.closest?.("svg.bespoke-marp-active")).length,
      );
      report.reducedMotionAnimations = reduced;
      if (reduced !== 0) fail(`prefers-reduced-motion: reduce でもアニメーションが ${reduced} 個動いています`);
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    }
    // ループするアニメーションがないこと
    const infinite = await page.evaluate(() => [...document.styleSheets].flatMap((ss) => {
      try { return [...ss.cssRules].map((r) => r.cssText); } catch { return []; }
    }).filter((t) => /infinite/.test(t) && /fl-/.test(t)).length);
    if (infinite) fail("無限ループのアニメーションがあります");
  }
  report.consoleErrors = consoleErrors.filter((e) => !/Wake Lock/.test(e));
  if (report.consoleErrors.length) fail(`コンソールエラー: ${report.consoleErrors.join(" | ")}`);
  report.externalRequests = external;
  if (external.length) fail(`外部へのリクエスト: ${external.join(", ")}`);
  await browser.close();
}

function finish() {
  report.problems = problems;
  report.warnings = warnings;
  mkdirSync(shotsDir, { recursive: true });
  writeFileSync(join(shotsDir, "report.json"), JSON.stringify(report, null, 2));
  for (const w of warnings) console.log(`⚠ ${w}`);
  for (const p of problems) console.log(`✗ ${p}`);
  console.log(`スライド ${report.slideCount} 枚 / 問題 ${problems.length} 件 / 注意 ${warnings.length} 件`);
  process.exit(problems.length ? 1 : 0);
}
