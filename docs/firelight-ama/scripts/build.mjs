#!/usr/bin/env bun
// Firelight AMA スライドのビルドスクリプト
//   bun scripts/build.mjs --html     → dist/slides.html（自前ホストのフォント・アニメーション用CSS込み）
//   bun scripts/build.mjs --pdf      → dist/slides.pdf（全ステップが1ページずつ残る静的版）
//   bun scripts/build.mjs --notes    → speaker-notes.md（slides.md のノートを抽出）
//   bun scripts/build.mjs --watch    → slides.md / themes を監視して HTML を作り直す
// 外部CDNには一切アクセスしません。Chrome / Chromium は CHROME_PATH か一般的な場所から探します。
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, watch, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const work = join(root, ".build");
const args = new Set(process.argv.slice(2));
const want = (flag) => args.has(flag);

export function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/tmp/chromium",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ];
  return candidates.find((p) => existsSync(p));
}

// ---- フォント（@fontsource-variable を dist/fonts にコピーし、@font-face を生成） ----
const fontPkgs = [
  "@fontsource-variable/noto-sans-jp",
  "@fontsource-variable/inter",
];

function prepareFonts() {
  const out = join(dist, "fonts");
  mkdirSync(out, { recursive: true });
  let css = "";
  for (const pkg of fontPkgs) {
    const dir = join(root, "node_modules", pkg);
    if (!existsSync(dir)) {
      console.warn(`[fonts] ${pkg} が見つかりません。bun install を実行してください（代替フォントで続行）`);
      continue;
    }
    cpSync(join(dir, "files"), out, { recursive: true });
    css += readFileSync(join(dir, "index.css"), "utf8");
  }
  return css; // url(./files/xxx.woff2) を含む
}

function writeTheme(kind, fontCss) {
  const base =
    kind === "html" ? "fonts/" : `${pathToFileURL(join(dist, "fonts")).href}/`;
  const faces = fontCss.replaceAll("url(./files/", `url(${base}`);
  const theme = readFileSync(join(root, "themes", "firelight.css"), "utf8").replace(
    "/* @@FONTS@@  ← build.mjs が自前ホストのフォント定義に置き換えます */",
    faces,
  );
  const dir = join(work, `themes-${kind}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "firelight.css"), theme);
  return dir;
}

// ---- 挿絵（assets/illust/*.svg）。assets/images/irasutoya/<同じ名前>.png があればそちらに差し替える ----
const illustDir = join(root, "assets", "illust");
const irasutoyaDir = join(root, "assets", "images", "irasutoya");
const buildMd = ".slides.build.md";

function prepareMarkdown() {
  let md = readFileSync(join(root, "slides.md"), "utf8");
  let swapped = 0;
  md = md.replace(/(src|href)="assets\/illust\/([a-z0-9-]+)\.svg"/g, (all, attr, name) => {
    if (existsSync(join(irasutoyaDir, `${name}.png`))) {
      swapped++;
      return `${attr}="assets/images/irasutoya/${name}.png"`;
    }
    return all;
  });
  writeFileSync(join(root, buildMd), md);
  if (swapped) console.log(`[illust] いらすとやの画像に${swapped}か所を差し替えました`);
}

// HTML版は1ファイルで完結させるため、ローカル画像を data URI に埋め込む
function inlineImages(html) {
  return html.replace(/(src|href)="(assets\/[A-Za-z0-9_\-\/]+\.(svg|png))"/g, (all, attr, rel, ext) => {
    const file = join(root, rel);
    if (!existsSync(file)) return all;
    const mime = ext === "svg" ? "image/svg+xml" : "image/png";
    return `${attr}="data:${mime};base64,${readFileSync(file).toString("base64")}"`;
  });
}

function marp(extra) {
  const bin = join(root, "node_modules", ".bin", process.platform === "win32" ? "marp.cmd" : "marp");
  const env = { ...process.env };
  const chrome = findChrome();
  if (chrome) env.CHROME_PATH = chrome;
  const res = spawnSync(bin, [buildMd, "--no-stdin", "--html", "--allow-local-files", ...extra], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (res.status !== 0) throw new Error(`marp が失敗しました（exit ${res.status}）`);
}

function buildHtml(fontCss) {
  const themeDir = writeTheme("html", fontCss);
  marp(["--theme-set", themeDir, "--bespoke.progress", "-o", "dist/slides.html"]);
  // 画面表示専用のアニメーションCSSを <head> に差し込む（Marpのテーマはsection配下にスコープされるため）
  const runtime = readFileSync(join(root, "themes", "runtime.css"), "utf8");
  const file = join(dist, "slides.html");
  const html = inlineImages(readFileSync(file, "utf8")).replace(
    "</head>",
    `<style id="firelight-runtime">\n${runtime}\n</style>\n</head>`,
  );
  writeFileSync(file, html);
  console.log("✓ dist/slides.html");
}

function buildPdf(fontCss) {
  const themeDir = writeTheme("pdf", fontCss);
  marp(["--theme-set", themeDir, "--pdf", "--pdf-outlines", "-o", "dist/slides.pdf"]);
  console.log("✓ dist/slides.pdf");
}

// ---- スピーカーノートの抽出 ----
export function splitSlides(md) {
  const body = md.replace(/^---\n[\s\S]*?\n---\n/, "");
  const slides = [];
  let cur = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (/^```/.test(line)) inFence = !inFence;
    if (!inFence && line.trim() === "---") {
      slides.push(cur.join("\n"));
      cur = [];
    } else cur.push(line);
  }
  slides.push(cur.join("\n"));
  return slides;
}

export function notesOf(slide) {
  const notes = [];
  for (const m of slide.matchAll(/<!--([\s\S]*?)-->/g)) {
    const text = m[1].trim();
    if (/^_?[a-zA-Z]+\s*:/.test(text) && !text.includes("\n")) continue; // ディレクティブ
    notes.push(text);
  }
  return notes.join("\n\n");
}

export function titleOf(slide) {
  const m = slide.match(/^#{1,2}\s+(.+)$/m);
  return m ? m[1].replace(/<[^>]+>/g, "").trim() : "（タイトルなし）";
}

function buildNotes() {
  const md = readFileSync(join(root, "slides.md"), "utf8");
  const slides = splitSlides(md);
  let out = "# スピーカーノート（speaker-notes.md）\n\n";
  out += "`slides.md` の各スライドのノートを抜き出したものです（`bun run build:notes` で再生成）。発表者ビューは HTML 版で `p` キーを押すと開きます。\n\n";
  slides.forEach((s, i) => {
    out += `## ${i + 1}. ${titleOf(s)}\n\n${notesOf(s) || "（ノートなし）"}\n\n`;
  });
  writeFileSync(join(root, "speaker-notes.md"), out);
  console.log(`✓ speaker-notes.md（${slides.length}枚）`);
}

async function main() {
  mkdirSync(dist, { recursive: true });
  rmSync(work, { recursive: true, force: true });
  prepareMarkdown();
  const all = !want("--html") && !want("--pdf") && !want("--notes") && !want("--watch");
  const fontCss = want("--notes") && !want("--html") && !want("--pdf") ? "" : prepareFonts();
  if (all || want("--html") || want("--watch")) buildHtml(fontCss);
  if (all || want("--pdf")) buildPdf(fontCss);
  if (all || want("--notes")) buildNotes();
  if (!want("--watch")) rmSync(join(root, buildMd), { force: true });
  if (want("--watch")) {
    console.log("slides.md と themes/ を監視中（Ctrl+C で終了）。dist/slides.html をブラウザで開いて再読み込みしてください。");
    let timer;
    const rebuild = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          prepareMarkdown();
          buildHtml(fontCss);
        } catch (e) {
          console.error(e.message);
        }
      }, 300);
    };
    watch(join(root, "slides.md"), rebuild);
    watch(join(root, "themes"), rebuild);
  }
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
