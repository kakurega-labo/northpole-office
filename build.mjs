// 使い方: node build.mjs  → site/ にHTMLを書き出す(依存パッケージなし)
// Usage:  node build.mjs  → writes HTML into site/ (no dependencies)
import { mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
globalThis.location ??= { search: "" };
const { default: cfg } = await import("./site.config.mjs");
const { default: ja0 } = await import("./src/ja.mjs");
const { default: en0 } = await import("./src/en.mjs");
const { default: jaO } = await import("./src/office.ja.mjs");
const { default: enO } = await import("./src/office.en.mjs");
const merge = (a, b) => ({ ...a, ...b, meta: { ...a.meta, ...b.meta }, about: { ...a.about, ...b.about } });
const ja = merge(ja0, jaO), en = merge(en0, enO);
const { phrases } = await import("./site/assets/js/phrase.js");
const { layout, PAGES, slug } = await import("./src/templates.mjs");
const { pages } = await import("./src/pages.mjs");
const { CITIES } = await import("./site/assets/js/cities.js");
const { datasets } = await import("./src/opendata.mjs");

const preview = process.argv.includes("--preview");
const out = new URL(preview ? "./preview/" : "./site/", import.meta.url).pathname;
if (preview) { rmSync(out, { recursive: true, force: true }); cpSync(new URL("./site/assets/", import.meta.url).pathname, join(out, "assets"), { recursive: true }); }

/* 公開アドレス: 環境変数 SITE_URL > site.config.mjs > Cloudflare Pagesの自動アドレス */
function siteUrl() {
  const set = process.env.SITE_URL || cfg.url;
  if (set) return set.replace(/\/+$/, "");
  if (!process.env.CF_PAGES_URL) return "";
  const u = new URL(process.env.CF_PAGES_URL), parts = u.hostname.split(".");
  if (u.hostname.endsWith(".pages.dev") && parts.length > 3) parts.shift(); // デプロイごとの番号を外す
  return `https://${parts.join(".")}`;
}
const base = preview ? "" : siteUrl();
// 前に書き出したHTMLを片づける / clear pages from earlier builds
if (!preview) for (const d of ["about", "accessibility", "data", "en", "faq", "letter", "menu", "news", "parents", "policy", "reindeer", "search", "services", "status", "tracker"]) rmSync(join(out, d), { recursive: true, force: true });

/* ---------- 日本語の改行 ----------
   文節の切れ目に <wbr>(ここで改行してよい印)を入れる。CSSの word-break: keep-all と組み合わせると、
   どのブラウザでも言葉の途中で改行しない。 / Marks phrase boundaries so that no browser breaks inside a word. */
const JA = /[\u3040-\u30ff\u3400-\u9fff]/;
function phraseText(s) {
  if (!JA.test(s)) return s;
  const keep = []; // {city} や &amp; は1文字として扱い、途中で切らない
  const t = s.replace(/\{\w+\}|&\w+;/g, (m) => String.fromCharCode(0xe000 + keep.push(m) - 1));
  return phrases(t).join("<wbr>").replace(/[\ue000-\uf8ff]/g, (c) => keep[c.charCodeAt(0) - 0xe000]).replace(/(\s)<wbr>/g, "$1");
}
const SKIP = /^(script|style|title|textarea|select|option|svg|noscript)$/i, VOID = /^(input|br|img|meta|link|hr|wbr)$/i;
function phraseHtml(html) {
  const stack = []; let skip = 0;
  return html.replace(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+/g, (m, close, tag, attrs) => {
    if (tag === undefined) return skip || m.startsWith("<!--") ? m : phraseText(m);
    if (close) { while (stack.length) { const x = stack.pop(); if (x.s) skip--; if (x.tag === tag.toLowerCase()) break; } }
    else if (!attrs.trimEnd().endsWith("/") && !VOID.test(tag)) { const v = SKIP.test(tag); stack.push({ tag: tag.toLowerCase(), s: v }); if (v) skip++; }
    return m;
  });
}
const deep = (v, f) => (typeof v === "string" ? f(v) : Array.isArray(v) ? v.map((x) => deep(x, f)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, f)])) : v);
const fill = (o) => deep(o, (s) => s.replaceAll("{N}", CITIES.length));

// 日本語の約物は全角にそろえる(時刻の「0:14」のように数字にはさまれた「:」はそのまま)
const zen = (s) => (JA.test(s) ? s.replace(/\(/g, "（").replace(/\)/g, "）").replace(/\?/g, "？").replace(/(?<!\d):|:(?!\d)/g, "：") : s);
// {{u:…}} は @muse.ai のとき、{{g:…}} はそれ以外(Gmailなど)のとき、{{m:…}} はmuseMail を設定したとき、{{n:…}} は設定していないときだけ残す / text that depends on email being on
const mail = preview || !!cfg.museMail, own = /@muse\.ai$/.test(cfg.museMail || ""), keep = { m: mail, n: !mail, u: mail && own, g: mail && !own }, only = (x) => x.replace(/\{\{([mnug]):([^}]*)\}\}/g, (_, k, v) => (keep[k] ? v : "")).trim();
const T = { ja: deep(deep(fill(ja), only), zen), en: deep(fill(en), only) };
const write = (p, s) => { const f = join(out, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };

const idx = preview ? "index.html" : "";
const index = { ja: [], en: [] };
const text = (h) => h.replace(/<(script|style|svg|select|template|noscript)[\s\S]*?<\/\1>/g, " ").replace(/<wbr>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

for (const code of ["ja", "en"]) {
  const t = T[code], articles = t.news.items.map((n, i) => ({ key: "article", sub: `news/${n.id}/`, n, i }));
  for (const { key, sub, n, i } of [...PAGES.map((key) => ({ key, sub: slug(key) })), ...articles, ...(code === "ja" ? [{ key: "e404", sub: "" }] : [])]) {
    const is404 = key === "e404", here = is404 ? "" : t.dir + sub;
    const root = is404 && !preview ? "/" : "../".repeat(here.split("/").length - 1) || "./";
    const ctx = {
      t, en: T.en, cfg, base, preview, root, mail,
      href: (k) => root + t.dir + slug(k) + idx,
      article: (id) => root + t.dir + `news/${id}/` + idx,
      otherHref: root + T[t.other.code].dir + (is404 ? "" : sub) + idx,
      path: (c) => `${base}/${T[c].dir}${sub}`,
      // 画面のスクリプトに渡す文言。HTMLとして入れる文言には改行位置の印を付け、文字だけで使うものはそのまま渡す。
      dyn: (o) => (code !== "ja" ? o : { ...deep(o, phraseText), ...JSON.parse(JSON.stringify({ letter: o.letter })) }),
    };
    const body = pages[key](ctx, n, i);
    let html = layout(ctx, key, body, n ? [n.h, n.p[0]] : undefined);
    html = phraseHtml(html);
    write(is404 ? "404.html" : here + "index.html", html);
    // 検索用の一覧
    if (!["e404", "search", "status"].includes(key)) {
      const main = html.slice(html.indexOf('<main id="main">'), html.indexOf("</main>")).replace(/<nav class="crumbs[\s\S]*?<\/nav>|<aside[\s\S]*?<\/aside>|<section class="inq[\s\S]*?<\/section>|<tbody id="list">[\s\S]*?<\/tbody>|<dl class="pmeta[\s\S]*?<\/dl>/g, " ");
      index[code].push({ u: here.slice(t.dir.length) + idx, t: n ? n.h : t.nav[key], d: n ? n.p[0] : t.meta[key][1], x: text(main).slice(0, 5000), ...(n ? { f: n.from } : {}) });
    }
  }
}
for (const code of ["ja", "en"]) write(`assets/data/search-${code}.json`, JSON.stringify(index[code]));
for (const code of ["ja", "en"]) for (const d of datasets(T[code], 2026)) write(d.path, d.csv);

/* ---------- 検索エンジンと端末向け / crawlers and devices ---------- */
for (const code of ["ja", "en"]) {
  const t = T[code];
  write(`assets/site-${code}.webmanifest`, JSON.stringify({ name: t.site, short_name: t.siteA, lang: code, start_url: `../${t.dir}`, scope: "../", display: "standalone", background_color: "#C2161D", theme_color: "#ffffff", icons: [{ src: "img/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "img/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }, { src: "img/icon.svg", sizes: "any", type: "image/svg+xml" }] }, null, 2));
}
if (!preview) {
  write("robots.txt", `User-agent: *\nAllow: /\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ""}`);
  if (base) {
    const u = (c, k) => `${base}/${T[c].dir}${k.includes("/") ? k : slug(k)}`;
    write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${["ja", "en"].flatMap((c) => PAGES.filter((k) => !["status", "search"].includes(k)).concat(ja.news.items.map((n) => `news/${n.id}/`)).map((k) => `<url><loc>${u(c, k)}</loc><xhtml:link rel="alternate" hreflang="ja" href="${u("ja", k)}"/><xhtml:link rel="alternate" hreflang="en" href="${u("en", k)}"/></url>`)).join("\n")}\n</urlset>\n`);
  } else rmSync(join(out, "sitemap.xml"), { force: true });
}
console.log(`built ${preview ? "preview/" : "site/"}  url: ${base || "(未設定 / not set)"}`);
