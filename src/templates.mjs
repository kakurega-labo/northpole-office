import { LAND } from "./land.mjs";
import * as art from "./art.mjs";
import { CITIES } from "../site/assets/js/cities.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const PAGES = ["home", "tracker", "services", "letter", "status", "news", "about", "reindeer", "data", "faq", "search", "menu", "access", "policy"];
const DIR = { access: "accessibility" };
export const slug = (k) => (k === "home" ? "" : (DIR[k] || k) + "/");
/** 親ページ(パンくずと、ナビの現在地に使う) / parent page, used for breadcrumbs and navigation */
export const PARENT = { letter: "services", status: "services", reindeer: "about", article: "news" };
// 足元のすぐ上に色の帯が来るページ。白い毛の代わりに、その色でつなぐ / pages whose last band is coloured
const EDGE = { home: "lamp", tracker: "night", reindeer: "forest", e404: "coat" };
const NAV = ["tracker", "services", "news", "about", "data", "faq"];
const TAB = { home: "home", tracker: "tracker", letter: "letter", status: "letter", services: "letter", faq: "faq" };
const SIDE = { services: ["letter", "status", "tracker", "faq"], status: ["services", "letter", "faq"], about: ["reindeer", "data", "news", "access"], data: ["tracker", "about", "news"], news: ["status", "data", "about"], article: ["news", "letter", "status"], faq: ["services", "letter", "status", "tracker"], policy: ["access", "menu"], access: ["policy", "menu"], search: ["menu", "faq"] };
export const UPDATED = { ja: "2026年12月24日", en: "24 December 2026" };

/* ---------- 地球 / the globe clock ---------- */
export function globe(t) {
  let ticks = "";
  for (let i = 0; i < 24; i++) ticks += `<path d="M0-${i % 6 ? 548 : 540}V-566" transform="rotate(${i * 15})" stroke-width="${i % 6 ? 4 : 9}"/>`;
  const num = [["0", 0, -580, "middle", "auto"], ["6", 580, 0, "start", "central"], ["12", 0, 580, "middle", "hanging"], ["18", -580, 0, "end", "central"]];
  return `<svg class="globe-svg" viewBox="-650 -640 1300 1280" role="img" aria-label="${esc(t.home.globeAlt)}">
<defs><clipPath id="disc"><circle r="500"/></clipPath><filter id="rim" x="-20%" y="-30%" width="140%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g class="dial">${ticks}</g><g class="nums">${num.map(([n, x, y, a, b]) => `<text x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="${b}">${n}</text>`).join("")}</g>
<circle r="516" class="rim"/><circle r="500" class="sea"/>
<g clip-path="url(#disc)"><path id="g-night" class="night"/><g id="g-map"><path class="land" d="${LAND}"/></g></g>
<path id="g-trail" class="trail"/>
<g id="g-hand" class="hand"><path d="M0 0V-536"/><path class="tip" d="M0-566l8 22 23 1-18 14 6 23-19-13-19 13 6-23-18-14 23-1z"/></g>
<g id="g-dots" class="dots"></g>
<g class="polehome"><circle r="25"/><path d="M-13 11V-3L0-14 13-3V11z"/><path class="ch" d="M6-14h6v9H6z"/></g>
<g id="g-pin" class="pin"><circle r="17"/><text y="-30" text-anchor="middle"></text></g>
<g id="g-santa" class="sl"><g class="sl-s" filter="url(#rim)">${art.sleigh()}</g></g></svg>`;
}

export function citySelect(t, id) {
  const L = t.lang, A = L === "ja" ? "areaJa" : "areaEn";
  const jp = CITIES.filter((c) => c.areaEn === "Japan"), rest = CITIES.filter((c) => c.areaEn !== "Japan");
  const opt = (c) => `<option value="${c.id}">${esc(c[L])}${c[L] === c[A] ? "" : L === "ja" ? `（${c[A]}）` : `, ${c[A]}`}</option>`;
  const sorted = [...rest].sort((a, b) => a[L].localeCompare(b[L], L));
  return L === "ja"
    ? `<select id="${id}" class="select"><optgroup label="日本">${jp.map((c) => `<option value="${c.id}">${c.ja}</option>`).join("")}</optgroup><optgroup label="世界の街">${sorted.map(opt).join("")}</optgroup></select>`
    : `<select id="${id}" class="select">${[...CITIES].sort((a, b) => a.en.localeCompare(b.en, "en")).map(opt).join("")}</select>`;
}

/* ---------- 共通の部品 / shared parts ---------- */
export const more = (href, label) => `<p class="more"><a class="link" href="${href}">${label}</a></p>`;
export const headRow = (h, href, label, id = "") => `<div class="hrow"><h2${id ? ` id="${id}"` : ""}>${h}</h2>${href ? `<a class="link" href="${href}">${label}</a>` : ""}</div>`;

export function crumbs(ctx, page, last) {
  const { t, href } = ctx, trail = ["home"]; if (PARENT[page]) trail.push(PARENT[page]);
  return `<nav class="crumbs" aria-label="${t.ui.crumbs}"><ol>${trail.map((k) => `<li><a href="${href(k)}">${t.nav[k]}</a></li>`).join("")}<li aria-current="page">${last || t.nav[page]}</li></ol></nav>`;
}
/** 下層ページの見出し。パンくず、題名、更新日、担当 / page header with breadcrumb, title, date and team */
export function pageHead(ctx, page, h, lead, extra = "", metaRow = "") {
  const { t } = ctx, team = t.dept[page] || t.dept.news;
  return `<section class="coat phead"><div class="wrap">${crumbs(ctx, page, page === "article" ? h : "")}<h1>${h}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}${extra}${metaRow || `<dl class="pmeta"><div><dt>${t.ui.updated}</dt><dd${page === "news" ? " data-newest" : ""}>${UPDATED[t.lang]}</dd></div><div><dt>${t.ui.dept}</dt><dd>${team}</dd></div></dl>`}</div></section>`;
}
export function inquiry(ctx, page, team) {
  const { t } = ctx, d = team || t.dept[page] || t.dept.news;
  return `<section class="inq"><h2>${t.ui.inq}</h2><p><b>${t.lang === "ja" ? `${t.siteB} ${d}` : `${d}, ${t.siteB}`}</b></p><p>${t.ui.inqP}</p></section>`;
}
/** 本文と、右側の関連ページ / main column and related pages */
export function twoCol(ctx, page, body, toc = "", team = "") {
  const { t, href } = ctx, list = SIDE[page] || [];
  return `<div class="wrap page"><div class="body">${body}${inquiry(ctx, page, team)}</div><aside class="side">${toc}<nav aria-label="${t.ui.side}"><h2>${t.ui.side}</h2><ul>${list.map((k) => `<li><a href="${href(k)}"><span>${t.nav[k]}</span></a></li>`).join("")}</ul></nav></aside></div>`;
}

/* ---------- ページの枠 / page shell ---------- */
export function layout(ctx, page, body, over) {
  const { t, root, href, base, preview, otherHref, path } = ctx;
  const [title, desc] = over || t.meta[page];
  const o = t.other, is404 = page === "e404", top = PARENT[page] || page;
  const full = page === "home" ? title : `${title} | ${t.siteA} ${t.siteB}`;
  const cur = (k) => (k === page ? ' aria-current="page"' : "");
  const li = (k) => `<li><a href="${href(k)}"${cur(k)}><span>${t.nav[k]}</span></a></li>`;
  const navLi = (k) => `<li${k === page || k === top ? ' class="on"' : ""}><a href="${href(k)}"${k === page ? ' aria-current="page"' : k === top ? ' aria-current="true"' : ""}><span>${t.nav[k]}</span></a></li>`;
  const tabOn = is404 ? "" : TAB[page] || "menu";
  const tab = (k, ic) => `<a href="${href(k)}" data-tab="${k}"${k === page ? ' aria-current="page"' : k === tabOn ? ' aria-current="true"' : ""}>${art.ui(ic)}<span>${t.tabs[k]}</span></a>`;
  const size = `<div class="seg2" role="group" aria-label="${t.ui.size}"><span aria-hidden="true">${t.ui.size}</span><button type="button" data-size="n" aria-pressed="true">${t.ui.sizeN}</button><button type="button" data-size="l" aria-pressed="false">${t.ui.sizeL}</button></div>`;
  const js = {
    status: { ...t.status, ...t.hero }, tracker: t.tracker, prep: t.home.prep, board: t.home.board, homeLetter: t.home.letter, footer: t.footer, note: t.home.globeNote, listP: t.tracker.listP, days: { today: t.days.today }, svc: { open: t.services.open, closed: t.services.closed, before: t.services.before },
    letter: page === "letter" || page === "status" ? { ...t.letter, reply: undefined } : { previewNote: t.letter.previewNote }, form: page === "letter" ? t.form : undefined, slip: page === "letter" ? t.slip : undefined, mail: ctx.mail && (page === "letter" || page === "status") ? { to: Buffer.from(ctx.cfg.museMail || "").toString("base64"), ...Object.fromEntries(Object.entries(t.form).filter(([k]) => /^(subject|body)/.test(k))) } : undefined, st2: t.status2, faq: { none: t.faq.none, found: t.faq.found }, search: page === "search" ? t.search : undefined,
  };
  const wall = "letter status".includes(page) ? `<link rel="stylesheet" href="${root}assets/css/letter-font.css">\n` : "";
  return `<!DOCTYPE html>
<html lang="${t.lang}" data-page="${page}" data-root="${root}"${preview ? " data-preview" : ""}>
<head>
<meta charset="utf-8">
<title>${esc(full)}</title>
${preview ? `<meta name="claude:search" content="${esc(desc)}">\n` : ""}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(desc)}">
${["e404", "status", "search"].includes(page) ? '<meta name="robots" content="noindex">\n' : ""}${base && !is404 ? `<link rel="canonical" href="${path(t.lang)}">
<link rel="alternate" hreflang="ja" href="${path("ja")}">
<link rel="alternate" hreflang="en" href="${path("en")}">
<link rel="alternate" hreflang="x-default" href="${path("en")}">
<meta property="og:url" content="${path(t.lang)}">
` : ""}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(t.site)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:image" content="${base || ""}/assets/img/office-${t.lang}.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(t.site)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${root}assets/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}assets/img/icon-180.png">
${preview ? "" : `<link rel="manifest" href="${root}assets/site-${t.lang}.webmanifest">\n`}<link rel="preload" href="${root}assets/fonts/${t.lang === "ja" ? "bizud-400" : "publicsans"}.woff2?v=2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/style.css">
${wall}<script src="${root}assets/js/boot.js"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<div class="topbar" id="langbar" role="region" aria-label="${o.label}" lang="${o.code}" hidden><p>${o.hint} <a href="${otherHref}" hreflang="${o.code}">${o.go}</a></p><button type="button" id="langbar-x" aria-label="${o.close}">${art.ui("close")}</button></div>
<header class="head"><div class="wrap head-in">
<a class="brand" href="${href("home")}"${cur("home")}>${art.buckle()}<span><b>${t.siteA}</b><small>${t.siteB}</small></span></a>
<div class="tools"><div class="tools-a">${size}<a class="tool" href="${otherHref}" hreflang="${o.code}" lang="${o.code}">${o.label}</a></div>
<form class="hsearch" role="search" action="${href("search")}"><label class="sr" for="hq">${t.ui.search}</label><input type="search" id="hq" name="q" placeholder="${t.ui.search}" autocomplete="off"><button type="submit">${t.ui.searchGo}</button></form></div>
</div><nav class="nav" aria-label="${t.navLabel}"><ul class="wrap">${NAV.map(navLi).join("")}</ul></nav></header>
<div class="topbar reply" id="replybar" role="status" hidden><p>${t.ui.replyBar} <a href="${href("status")}">${t.ui.replyGo}</a></p></div>
<main id="main">${body}</main>
<footer class="foot${EDGE[page] ? ` on-${EDGE[page]}` : ""}"><div class="wrap foot-in">
<div class="foot-id"><p class="brand">${art.buckle()}<span><b>${t.siteA}</b><small>${t.siteB}</small></span></p><address>${t.footer.addr}</address><p>${t.footer.hours}</p></div>
<nav id="footnav" class="foot-nav" aria-label="${t.footLabel}">${t.menu.groups.map(([h, l]) => `<section><h2>${h}</h2><ul>${l.map(([k]) => li(k)).join("")}</ul></section>`).join("")}</nav>
<div class="foot-tools"><a class="link" href="${href("menu")}">${t.footer.map}</a><a class="link" href="${otherHref}" hreflang="${o.code}" lang="${o.code}">${o.label}</a><a class="link" href="#main">${t.footer.top}</a></div>
<p class="foot-note">${t.footer.note}</p>
</div></footer>
<nav class="tabbar" aria-label="${t.tabLabel}">${tab("home", "home")}${tab("tracker", "map")}${tab("letter", "pen")}${tab("faq", "ask")}${tab("menu", "menu")}</nav>
<script type="application/json" id="t">${JSON.stringify(ctx.dyn(js)).replace(/</g, "\\u003c")}</script>
<script type="module" src="${root}assets/js/main.js"></script>
</body>
</html>
`;
}
