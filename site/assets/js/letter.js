// 手紙の手続き: 入力 → 確認 → 受付完了 / the letter procedure: write, check, received
import { now, status, arrival, clockAt, desk, MIN } from "./santa.js";
import { T, L, $, city, fill, hm, plain, set, esc } from "./main.js";
import { draw, drawSlip, ready, save } from "./paper.js";
import { receiptNo, plan, isHard } from "./reply.js";
import { add } from "./desk.js";
import { letterMail, mailto } from "./mailto.js";
import { phrases } from "./phrase.js";

const K = T.letter, F = T.form, P = T.slip, c = K.c, ja = L === "ja", preview = document.documentElement.hasAttribute("data-preview");
const pick = (n) => document.querySelector(`input[name=${n}]:checked`).value;
const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} } };

/* ---------- 受付期間 / opening days ---------- */
function gate() {
  const d = desk(now()).state; $("desk-open").hidden = d !== "open"; $("desk-closed").hidden = d === "open";
  if (d !== "open") set("desk-msg", d === "before" ? F.closedBefore : F.closedAfter);
}
gate(); setInterval(() => { if (!$("s1").hidden) gate(); }, 10e3);

/* ---------- 1. 記入 / write ---------- */
const ids = ["name", "good", "w1", "w2", "w3", "msg"];
const st = status(now()), got = st.phase === "done" || (st.phase !== "waiting" && now() >= arrival(st.tr, city));
const saved = JSON.parse(ss.get("santa.letter") || "null");
if (saved) { ids.forEach((i) => ($(i).value = saved[i] || "")); ($("k-" + saved.kind) || $("k-wish")).checked = true; ($("s-" + saved.paper) || $("s-coat")).checked = true; }
else if (got) $("k-thanks").checked = true;
if (location.hash === "#thanks") $("k-thanks").checked = true;

const read = () => ({ kind: pick("kind"), paper: pick("paper"), ...Object.fromEntries(ids.map((i) => [i, $(i).value.trim()])) });
const mark = (t = now()) => { const d = new Date(t); return { label: c.mark, date: ja ? `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}` : `${d.getDate()} ${d.toLocaleString("en-GB", { month: "short" })} ${d.getFullYear()}` }; };
export function blocks(v) {
  const b = [{ t: "title", s: c.to }], put = (l, s) => s && b.push({ t: "label", s: l, gap: 0.35 }, { t: "body", s }), wish = v.kind === "wish";
  put(wish ? c.goodW : c.goodT, v.good);
  const ws = wish ? [v.w1, v.w2, v.w3].filter(Boolean) : []; if (ws.length) put(c.wish, ws.join("\n"));
  put(c.msg, v.msg);
  if (b.length === 1) b.push({ t: "blank", s: c.blankW, dim: true, gap: 0.5 }, { t: "blank", s: " " }, { t: "blank", s: " " }, { t: "blank", s: " " });
  b.push({ t: "sign", s: v.name ? fill(c.from, { name: v.name }) : c.noname, dim: !v.name, gap: 0.5 });
  return b;
}
let raf = 0;
function paint() {
  const v = read(), wish = v.kind === "wish"; document.body.classList.toggle("thanks", !wish);
  const [l, ph] = wish ? K.f.goodW : K.f.goodT; document.querySelector("label[for=good] .lt").textContent = l; $("good").placeholder = ph;
  ss.set("santa.letter", JSON.stringify(v));
  const b = blocks(v), text = b.map((x) => x.s).join(""), go = () => draw($("sheet"), v.paper, b, mark());
  cancelAnimationFrame(raf); raf = requestAnimationFrame(go); ready(text + c.mark).then(go);
  $("sheet").setAttribute("aria-label", `${K.prev}: ${text}`);
}
$("s1").addEventListener("input", paint); paint();
$("name").addEventListener("input", () => { if ($("name").value.trim()) { $("name").removeAttribute("aria-invalid"); $("errbox").hidden = true; } });

/* ---------- 画面の切り替え / steps ---------- */
function step(n) {
  [1, 2, 3].forEach((i) => ($("s" + i).hidden = i !== n));
  [...$("steps").children].forEach((li, i) => { li.classList.toggle("ok", i < n - 1); i === n - 1 ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
  $("errbox").hidden = true;
  const top = $("steps").getBoundingClientRect().top + scrollY - 110; scrollTo({ top, behavior: "instant" });
  if (n > 1) $(`s${n}-h`).focus({ preventScroll: true });
}
function errors(list) {
  document.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
  $("errbox").hidden = !list.length; if (!list.length) return true;
  $("errlist").replaceChildren(...list.map(([id, m]) => { const li = document.createElement("li"), a = document.createElement("a"); a.href = "#" + id; a.innerHTML = m; a.onclick = (e) => { e.preventDefault(); $(id).focus(); $(id).scrollIntoView({ block: "center" }); }; li.append(a); $(id).setAttribute?.("aria-invalid", "true"); return li; }));
  $("errbox").focus(); $("errbox").scrollIntoView({ block: "center" }); return false;
}

/* ---------- 2. 確認 / check ---------- */
$("s1").addEventListener("submit", (e) => {
  e.preventDefault(); const v = read(); if (!errors([...(v.name ? [] : [["name", F.errName]]), ...($("adult").checked ? [] : [["adult", F.adultErr]])])) return;
  const show = (id, s) => { const d = $(id); d.innerHTML = s ? (ja ? phrases(s).map(esc).join("<wbr>") : esc(s)) : F.empty; d.classList.toggle("none", !s); };
  show("c-kind", K.tabs[v.kind]); show("c-name", v.name); show("c-good", v.good); $("c-goodl").textContent = (v.kind === "wish" ? K.f.goodW : K.f.goodT)[0];
  $("c-wishr").hidden = v.kind !== "wish"; show("c-wish", [v.w1, v.w2, v.w3].filter(Boolean).join("\n")); show("c-msg", v.msg); show("c-paper", K.papers[v.paper]);
  const hard = isHard({ good: v.good, msg: v.msg, wishes: [v.w1, v.w2, v.w3] }); $("care1").hidden = !hard;
  if ($("mailpart")) $("mailpart").hidden = hard; $("post").innerHTML = $("mailpart") && !hard ? F.postMail : F.post; step(2); // つらい内容の手紙は、サイトだけで受け取る
});
$("fix").onclick = () => { step(1); $("name").focus({ preventScroll: true }); };

/* ---------- 3. 受付 / received ---------- */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let last = null;
$("s2").addEventListener("submit", async (e) => {
  e.preventDefault(); const v = read(), mail = !!$("mailpart") && !$("mailpart").hidden;
  if (!errors(mail && !$("agree").checked ? [["agree", F.errOk]] : [])) return;
  const btn = $("post"); btn.disabled = true; const label = btn.innerHTML; btn.innerHTML = F.sending;
  const t = now(), wishes = v.kind === "wish" ? [v.w1, v.w2, v.w3].filter(Boolean) : [], no = receiptNo(t, city.off), hard = isHard({ good: v.good, msg: v.msg, wishes }), p = plan(t, no); if (hard) p.ready = t;
  const e1 = { no, lang: L, kind: v.kind, name: v.name, good: v.good, w1: v.w1, w2: v.w2, w3: v.w3, msg: v.msg, wishes, paper: v.paper, off: city.off, plan: p, mail: mail && !hard, hard, seen: false };
  if (e1.mail && !preview) location.href = mailto(letterMail(e1)); // 押したその場でメールの画面を開く / open the email within the same tap
  const fly = $("flight"); fly.showModal(); await wait(calm.matches ? 300 : 3100); fly.close();
  last = e1; add(last);
  btn.disabled = false; btn.innerHTML = label;
  const d = clockAt(t, city.off), date = fill(c.date, { y: new Date(t).getFullYear(), m: d.m, d: d.d, mon: new Date(t).toLocaleString("en-GB", { month: "long" }) });
  $("r-no").textContent = no; $("r-at").innerHTML = `<span class="num">${esc(date)}</span> <span class="num">${hm(t, city.off)}</span>`; set("r-kind", P.kind[v.kind]); $("r-from").textContent = v.name; set("r-by", P.way[last.mail ? "mail" : "site"]); set("r-eta", last.mail ? P.etaM : fill(P.etaV, { time: hm(p.ready, city.off) })); set("r-note", last.mail ? fill(P.noteM, { time: hm(p.ready, city.off) }) : "");
  document.querySelector(".stamp-d").textContent = `${String(new Date(t).getFullYear()).slice(2)}.${d.m}.${String(d.d).padStart(2, "0")}`;
  $("care2").hidden = !hard; if ($("sendbox")) sendBox(last);
  ss.set("santa.letter", null); step(3); dispatchEvent(new Event("santa:posted"));
});

/* 手紙をメールアプリに渡す / hand the letter to the visitor's own email app */
function sendBox(e) {
  $("sendbox").hidden = !e.mail; if (!e.mail) return;
  const m = letterMail(e), say = (h) => ($("send-m").innerHTML = h); say(""); $("send-to").innerHTML = m.to ? m.to.split("@").map((x, i) => `<span>${i ? "@" : ""}${esc(x)}</span>`).join("<wbr>") : "—";
  $("send").href = preview ? "#sendbox" : mailto(m); $("send").onclick = (ev) => { if (preview) { ev.preventDefault(); say(F.mailPreview); } };
  document.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = async () => { if (preview) return say(F.mailPreview); try { await navigator.clipboard.writeText(m[b.dataset.copy]); say(F.copied); } catch { say(F.copyNo); } }));
}
$("save-slip").onclick = async () => {
  const cv = document.createElement("canvas"); cv.width = 1240; cv.height = 1040;
  const rows = [...$("slip").querySelectorAll("dl > div")].map((d) => [plain(d.querySelector("dt").innerHTML), plain(d.querySelector("dd").innerHTML)]);
  await ready(rows.flat().join("") + plain(P.h)); drawSlip(cv, plain(P.h), plain(P.office), rows, { label: plain(P.stamp), date: document.querySelector(".stamp-d").textContent });
  save(cv, `${ja ? "受付票" : "receipt"}-${last.no}.png`, $("hint"), K.previewNote);
};
$("again").onclick = () => { ids.forEach((i) => ($(i).value = "")); $("adult").checked = false; if ($("agree")) $("agree").checked = false; paint(); step(1); };
