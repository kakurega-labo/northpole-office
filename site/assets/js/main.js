import { now, status, arrival, homeCity, saveCity, byId, clockAt, span, desk, HOUR, DAY, MIN, nowParam } from "./santa.js";
import { waiting } from "./desk.js";
import { drawGlobe } from "./globe.js";

export const T = JSON.parse(document.getElementById("t").textContent);
export const L = document.documentElement.lang, ja = L === "ja";
export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
/** 都市名 / place name */
export const nm = (c) => esc(c[L]);
export const area = (c) => { const a = ja ? c.areaJa : c.areaEn; return esc(a); };
export const hm = (t, off) => {
  const c = clockAt(t, off);
  if (ja) return fill(T.status.time, { h: c.h, m: c.min });
  return `${c.h % 12 || 12}:${String(c.min).padStart(2, "0")} ${c.h < 12 ? "am" : "pm"}`;
};
export const set = (id, html) => { const e = $(id); if (e && e._h !== html) { e._h = html; e.innerHTML = html; } };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const page = document.documentElement.dataset.page, root = document.documentElement;
/** タグを外した文字だけ / plain text */
export const plain = (h) => String(h).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
export const base = root.dataset.root;

/* ---------- 言語の案内 / language hint ---------- */
const bar = $("langbar");
if (bar && !store.get("santa.lang")) {
  const wantJa = (navigator.language || "").toLowerCase().startsWith("ja");
  if (wantJa !== ja) bar.hidden = false;
  $("langbar-x").onclick = () => { bar.hidden = true; store.set("santa.lang", "1"); };
}

/* ---------- 雪 / snow ---------- */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const flakes = [];
document.querySelectorAll("canvas.snow").forEach((cv) => {
  const g = cv.getContext("2d"); let w = 0, h = 0, list = [], raf = 0, seen = false, prev = 0;
  const size = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height; cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
    const n = Math.min(70, Math.round((w * h) / 14000));
    list = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6, v: 12 + Math.random() * 22, p: Math.random() * 6 }));
  };
  const draw = (t) => {
    const dt = Math.min(0.05, (t - prev) / 1000 || 0); prev = t; g.clearRect(0, 0, w, h); g.fillStyle = "#fff";
    for (const f of list) {
      f.y += f.v * dt; f.x += Math.sin(t / 1600 + f.p) * 8 * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      g.globalAlpha = 0.1 + f.r / 13; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  const sync = () => { const on = seen && !calm.matches && !root.classList.contains("nosnow") && !document.hidden; cancelAnimationFrame(raf); if (on) { prev = 0; raf = requestAnimationFrame(draw); } else g.clearRect(0, 0, w, h); };
  size(); const watch = new IntersectionObserver((e) => { seen = e[0].isIntersecting; sync(); }); watch.observe(cv);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  document.addEventListener("visibilitychange", sync); flakes.push(sync);
});

/* ---------- 表示設定(文字サイズ、雪) / display settings ----------
   ヘッダーのボタンと、メニューのページの選択肢は同じ設定を動かす。 */
const SET = {
  size: { cls: "big", on: "l", off: "n", key: "santa.size", keep: "l" },
  snow: { cls: "nosnow", on: "0", off: "1", key: "santa.snow", keep: "0" },
};
const get = (k) => (root.classList.contains(SET[k].cls) ? SET[k].on : SET[k].off);
function paintSet() {
  document.querySelectorAll("[data-size]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.size === get("size")));
  document.querySelectorAll("[data-set]").forEach((r) => (r.checked = r.value === get(r.dataset.set)));
}
function setOne(k, v) { const c = SET[k], on = v === c.on; root.classList.toggle(c.cls, on); store.set(c.key, on ? c.keep : null); paintSet(); if (k === "snow") flakes.forEach((f) => f()); }
document.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => setOne("size", b.dataset.size)));
document.querySelectorAll("[data-set]").forEach((r) => r.addEventListener("change", () => setOne(r.dataset.set, r.value)));
paintSet();

/* ---------- しるし(1年ごとに新しくなる) / ticks, renewed every year ---------- */
const year = status(now()).tr.year, tkey = (k) => `santa.t${year}.${k}`;
const boxes = [...document.querySelectorAll("[data-task]")];
const prep = boxes.filter((b) => b.dataset.task && !b.dataset.task.startsWith("pl"));
const count = () => {
  if (!prep.length) return;
  const n = prep.filter((b) => b.checked).length;
  set("prep-n", n === 5 ? T.prep.done : fill(T.prep.count, { n }));
  $("prep").classList.toggle("all", n === 5); $("prep-x").hidden = !n;
};
boxes.forEach((b) => { b.checked = store.get(tkey(b.dataset.task)) === "1"; b.addEventListener("change", () => { store.set(tkey(b.dataset.task), b.checked ? "1" : null); count(); }); });
if (prep.length) { count(); $("prep-x").onclick = (e) => { prep.forEach((b) => { b.checked = false; store.set(tkey(b.dataset.task), null); }); count(); if (!e.detail) prep[0].focus(); }; }

/* ---------- お知らせは日付が来たら表示 / news appears on its date ---------- */
function news() {
  const t = now();
  const cat = document.querySelector("[name=cat]:checked")?.value || "";
  document.querySelectorAll("[data-from]").forEach((e) => (e.hidden = t < Date.parse(e.dataset.from) || (cat && e.dataset.cat && e.dataset.cat !== cat)));
  const top = document.querySelector("[data-newest]"), last = [...document.querySelectorAll(".newsl [data-from]")].find((e) => t >= Date.parse(e.dataset.from)); // 一覧の更新日は、最新の記事に合わせる
  if (top && last) top.textContent = last.querySelector("time").textContent;
  document.querySelectorAll("[data-until]").forEach((e) => (e.hidden = t >= Date.parse(e.dataset.until)));
  document.querySelectorAll("[data-limit]").forEach((u) => { let n = 0; [...u.children].forEach((e) => { if (!e.hidden && ++n > +u.dataset.limit) e.hidden = true; }); });
}
news();
document.querySelectorAll("[name=cat]").forEach((r) => r.addEventListener("change", news));

/* ---------- 窓口の受付、3日間の予定、返事のお知らせ / desk status, schedule, reply notice ---------- */
let title = document.title;
export function office() {
  const t = now(), d = desk(t), l = new Date(t);
  document.querySelectorAll("[data-desk]").forEach((e) => { e.innerHTML = { open: T.svc.open, closed: T.svc.closed, before: T.svc.before }[d.state]; e.dataset.desk = d.state; });
  document.querySelectorAll("[data-day]").forEach((e) => { const on = l.getMonth() === 11 && l.getDate() === +e.dataset.day; e.classList.toggle("on", on); e.querySelector(".today").hidden = !on; });
  const w = waiting(t).length > 0; $("replybar").hidden = !w || page === "status";
  document.querySelector('[data-tab="letter"]')?.classList.toggle("dot", w);
  document.title = w ? `(1) ${title}` : title;
}
office(); setInterval(office, 5000);

/* ---------- 質問の検索 / question search ---------- */
export const norm = (s) => s.normalize("NFKC").toLowerCase().replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const hay = (e) => norm(e.textContent);
if ($("fq")) {
  const items = [...document.querySelectorAll(".qa")].map((e) => [e, hay(e)]);
  $("fq").addEventListener("input", () => {
    const q = $("fq").value.trim(), k = norm(q).split(/[\s、,]+/).filter(Boolean); let n = 0;
    items.forEach(([e, x]) => { const ok = k.every((w) => x.includes(w)); e.hidden = !ok; if (ok) n++; e.open = !!q && ok && k.length > 0 && n <= 2; });
    document.querySelectorAll(".qgroup").forEach((g) => (g.hidden = !g.querySelector(".qa:not([hidden])")));
    $("ffound").innerHTML = q ? fill(n ? T.faq.found : T.faq.none, { q: esc(q), n }) : "";
  });
}

/* ---------- 状況の表示 / live status ---------- */
export let city = homeCity();
const digits = (s) => [...s].map((c) => (/\d/.test(c) ? `<i>${c}</i>` : `<i class="c">${c}</i>`)).join("");
const pad = (n) => String(n).padStart(2, "0");
export function stateOf(st, s, i, t) {
  if (i < st.visited - 1 || (i === st.visited - 1 && (st.phase !== "flying" || t - s.at > 3 * MIN))) return "visited";
  if (i === st.visited - 1) return "now";
  return i === st.visited && st.phase === "flying" ? "next" : "later";
}
function hero(t) {
  const S = T.status, st = status(t), at = arrival(st.tr, city), local = clockAt(t, city.off);
  const v = { city: nm(city), time: hm(at, city.off), n: st.tr.stops.length, day: local.m === 12 && local.d === 24 ? S.tonight : S.dayN };
  const toXmas = Math.ceil((Date.UTC(st.tr.year, 11, 25) - city.off * HOUR - t) / DAY); v.d = toXmas;
  let k, num, lm, la = S.now, a, lb = S.next, b, suffix = "";
  if (st.phase === "waiting") {
    k = st.tr.takeoff - t < 18 * HOUR ? "waitingEve" : toXmas <= 60 ? "waitingFar" : "waitingOff";
    const d = span(st.tr.takeoff - t); lm = S.toTakeoff; a = S.pole; lb = S.first; b = nm(st.next);
    if (d.d >= 2) { num = String(d.d); suffix = S.days; } else num = `${d.H}:${pad(d.m)}:${pad(d.s)}`;
  } else if (st.phase === "done") {
    const dk = desk(t); a = S.pole; lb = S.lastStop; b = `${v.n}<small> ${S.cities}</small>`;
    if (dk.state === "closed") { k = "closed"; lm = S.toNext; num = String(Math.ceil((Date.UTC(st.tr.year + 1, 11, 24, 9) - t) / DAY)); suffix = S.days; }
    else { k = new Date(t).getDate() === 26 ? "last" : "done"; const d = span(dk.close - t); lm = S.toClose; num = `${d.H}:${pad(d.m)}:${pad(d.s)}`; }
  } else {
    a = st.prev ? nm(st.prev) : S.pole; b = st.next ? nm(st.next) : S.pole; if (st.phase === "returning") a = S.onway;
    if (t < at) { k = at - t < 45 * MIN ? "soon" : "before"; const d = span(at - t); lm = fill(S.toCity, v); num = `${d.H}:${pad(d.m)}:${pad(d.s)}`; }
    else if (st.phase === "returning") { k = "returning"; const d = span(st.tr.home - t); lm = S.toHome; num = `${d.H}:${pad(d.m)}:${pad(d.s)}`; }
    else { k = "after"; lm = S.left; num = String(v.n - st.visited); suffix = S.cities; }
  }
  if ($("st-h")) {
    const h = fill(S[k][0], v).replace(/^1 days/, "1 day"); set("st-h", h); set("st-p", fill(S[k][1], v));
    set("b-la", la); set("b-a", a); set("b-lm", lm); set("b-m", digits(num) + (suffix ? `<small>${suffix}</small>` : "")); set("b-lb", lb); set("b-b", b);
    set("g-note", fill(T.note, v)); $("st-h").closest("section").dataset.state = k;
    set("live", h);
    board(st, t);
  }
  return st;
}
let boardKey = "";
function board(st, t) {
  const S = st.tr.stops, n = S.length, from = Math.max(0, Math.min(n - 6, st.visited - 1));
  const key = [city.id, st.visited, st.phase, Math.floor(t / MIN)].join(); if (key === boardKey) return; boardKey = key;
  set("board-h", T.board.h[st.phase === "waiting" ? "waiting" : from >= n - 6 ? "done" : "flying"]);
  set("board-eta", fill(T.board.eta, { city: nm(city) }));
  set("board", S.slice(from, from + 6).map((s, j) => { const k = stateOf(st, s, from + j, t); return `<tr class="${k}"><th scope="row">${nm(s)}<small>${area(s)}</small></th><td class="num">${clockAt(s.at, city.off).hm}</td><td class="st">${T.status.st[k]}</td></tr>`; }).join(""));
}

const sel = $("city"), subs = [];
export const onCity = (f) => subs.push(f);
if (sel) {
  if (byId(city.id)) sel.value = city.id;
  else { const o = new Option(city[L], "here", true, true); sel.prepend(o); }
  sel.addEventListener("change", () => { city = byId(sel.value) || homeCity(); if (byId(sel.value)) saveCity(sel.value); boardKey = ""; tick(); subs.forEach((f) => f()); });
}
let min = 0;
function tick() {
  const t = now();
  if (page === "home") drawGlobe(hero(t), city, t);
  const m = Math.floor(t / MIN); if (m !== min) { min = m; if (page === "home" || page === "news" || page === "article") news(); }
}
tick();
if (page === "home") setInterval(tick, 1000); else if (page === "news" || page === "article") setInterval(tick, 30e3);
if (page === "tracker") import("./tracker.js");
if (page === "letter") import("./letter.js");
if (page === "status") import("./status.js");
if (page === "search") import("./search.js");

/* ?now= の時刻をページ間で引き継ぐ / carry the preview time between pages */
if (nowParam) document.querySelectorAll("a[href]").forEach((a) => { const h = a.getAttribute("href"); if (!/^(#|https?:)/.test(h)) { const [p, f] = h.split("#"); a.setAttribute("href", `${p}?now=${encodeURIComponent(nowParam)}${f ? "#" + f : ""}`); } });
if (nowParam) document.querySelectorAll("form[action]").forEach((f) => { const i = document.createElement("input"); i.type = "hidden"; i.name = "now"; i.value = nowParam; f.append(i); });

// メニューの下が白い本文のときは、白い波を消してまっすぐにする(波の形に文字が欠けて見えるのを防ぐ)
// Over white content the white scallops would only nibble at the text, so the menu gets a straight edge there.
{
  const head = document.querySelector(".head"), bands = [...document.querySelectorAll(".coat,.band.night,.forest,.lamp,.foot,.topbar.reply")];
  const edge = () => { const y = head.getBoundingClientRect().bottom + 9; head.classList.toggle("flat", !bands.some((b) => { const r = b.getBoundingClientRect(); return r.top <= y && r.bottom >= y; })); };
  let wait = 0; const later = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; edge(); }); };
  addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); edge();
}
