// 手紙の受付状況と、返事の受け取り / letter tracking and replies
import { now, clockAt, byId, span, desk, MIN } from "./santa.js";
import { T, L, $, fill, hm, nm, plain, esc, office } from "./main.js";
import { draw, ready, save, print } from "./paper.js";
import { compose } from "./reply.js";
import { all, update, remove } from "./desk.js";
import { letterMail, mailto } from "./mailto.js";

const preview = document.documentElement.hasAttribute("data-preview"), S = T.st2, K = T.letter, c = K.c, ja = L === "ja", box = $("letters"), pad = (n) => String(n).padStart(2, "0");
let filter = "", key = "", cur = null, first = true;
const stage = (e, t) => { const p = e.plan; return t >= p.ready ? 5 : t >= p.read ? 4 : t >= p.load ? 3 : t >= p.sort ? 2 : 1; };
const place = (id) => (byId(id) ? nm(byId(id)) : S.markPole);
function stepText(e, i) {
  const p = e.plan, [, a, b, d] = S.steps[i];
  if (i === 2) return p.phase === "flying" && p.via !== "pole" ? fill(a, { via: place(p.via) }) : b;
  if (i === 4) return byId(p.place) ? fill(a, { place: place(p.place) }) : p.place === "air" ? d : b;
  return a;
}
function card(e, t) {
  const n = stage(e, t), at = [e.plan.at, e.plan.sort, e.plan.load, e.plan.read, e.plan.ready], done = n === 5;
  return `<article class="lt-card${done ? " done" : ""}" id="no-${e.no}"><header><h2>${fill(S.h2, { no: e.no })}</h2><p>${esc(e.name)}</p></header>
${done ? `<div class="arrived"><div><p><b>${S.readyH}</b></p><p>${S.readyP}${e.mail && T.mail ? S.readyM : ""}</p></div><button type="button" class="btn" data-open="${e.no}">${e.seen ? S.reopen : S.open}</button></div>` : `<p class="eta"><span>${S.wait}</span><b class="num" data-left="${e.plan.ready}"></b><span>${fill(S.eta, { time: hm(e.plan.ready, e.off) })}</span></p>`}
<ol class="stages">${S.steps.map(([h], i) => { const on = i + 1 === n && !done, ok = i + 1 < n || done; return `<li class="${ok ? "ok" : on ? "on" : ""}"${on ? ' aria-current="step"' : ""}><b>${h}</b>${ok || on ? `<time>${hm(at[i], e.off)}</time><p>${stepText(e, i)}</p>` : i === 4 ? `<time>${fill(S.eta, { time: hm(at[i], e.off) })}</time>` : ""}</li>`; }).join("")}</ol>
${e.mail && T.mail && desk(t).state === "open" ? `<div class="mailagain"><p class="fine">${S.mail}</p><a class="btn ghost" href="${preview ? "#" : esc(mailto(letterMail(e)))}" data-send>${S.mailGo}</a></div>` : ""}${e.hard ? `<div class="care-slot"></div>` : ""}<div class="acts"><button type="button" class="link" data-mine="${e.no}">${S.mine}</button><button type="button" class="link" data-del="${e.no}">${S.del}</button></div></article>`;
}
function paint(force) {
  const t = now(), list = all().filter((e) => !filter || e.no === filter), k = list.map((e) => e.no + stage(e, t) + e.seen).join() + filter;
  $("none").hidden = all().length > 0;
  if (k !== key || force) {
    key = k; if (first) { box.setAttribute("aria-live", "off"); } box.innerHTML = list.map((e) => card(e, t)).join(""); if (first) { first = false; setTimeout(() => box.setAttribute("aria-live", "polite"), 500); }
    box.querySelectorAll(".care-slot").forEach((s) => { const n = $("care-t").content.cloneNode(true); n.firstElementChild.removeAttribute("id"); s.append(n); });
  }
  box.querySelectorAll("[data-left]").forEach((b) => { const d = span(+b.dataset.left - t); b.textContent = `${d.H ? d.H + ":" + pad(d.m) : d.m}:${pad(d.s)}`; });
}
const stampFor = (e) => { const p = e.plan, d = clockAt(p.ready, e.off), y = new Date(p.ready).getFullYear(); return { label: byId(p.place) ? byId(p.place)[e.lang] : p.place === "air" ? plain(S.markAir) : plain(S.markPole), date: `${y}.${d.m}.${d.d}` }; };
function show(cv, paper, b, m, alt) { const go = () => draw(cv, paper, b, m); go(); ready(b.map((x) => x.s).join("") + m.label).then(go); cv.setAttribute("aria-label", alt); $("reply-t").replaceChildren(...b.map((x) => { const p = document.createElement("p"); p.textContent = x.s; return p; })); }
function open(no) {
  const e = all().find((x) => x.no === no); if (!e) return; cur = e;
  const r = e.reply || compose(e, e.plan, e.no, e.lang, e.off); $("reply-by").innerHTML = r.hard ? "" : S.tmpl;
  const b = [{ t: "title", s: r.hi }, ...r.paras.map((s, i) => ({ t: "body", s, gap: i ? 0.4 : 0 })), { t: "sign", s: r.sign, gap: 0.5 }, ...(r.ps ? [{ t: "ps", s: r.ps, gap: 0.35 }] : [])];
  show($("reply"), "coat", b, stampFor(e), plain(S.letterH)); $("mail-h").innerHTML = S.letterH; $("mail").dataset.kind = "reply"; $("hintR").textContent = "";
  $("mail").showModal(); $("mail").scrollTop = 0; $("mail-h").focus({ preventScroll: true });
  if (!e.seen) { update(no, { seen: true }); office(); paint(); }
}
function mine(no) {
  const e = all().find((x) => x.no === no); if (!e) return; cur = e; const wish = e.kind === "wish", b = [{ t: "title", s: c.to }], put = (l, s) => s && b.push({ t: "label", s: l, gap: 0.35 }, { t: "body", s });
  put(wish ? c.goodW : c.goodT, e.good); if (wish && e.wishes.length) put(c.wish, e.wishes.join("\n")); put(c.msg, e.msg); b.push({ t: "sign", s: fill(c.from, { name: e.name }), gap: 0.5 });
  const d = clockAt(e.plan.at, e.off); show($("reply"), e.paper, b, { label: c.mark, date: `${new Date(e.plan.at).getFullYear()}.${d.m}.${d.d}` }, plain(S.mine));
  $("mail-h").textContent = K.prev; $("reply-by").textContent = ""; $("mail").dataset.kind = "mine"; $("hintR").textContent = ""; $("mail").showModal(); $("mail-h").focus({ preventScroll: true });
}
box.addEventListener("click", (ev) => { if (preview && ev.target.closest("[data-send]")) return ev.preventDefault(); const b = ev.target.closest("button"); if (!b) return; if (b.dataset.open) open(b.dataset.open); if (b.dataset.mine) mine(b.dataset.mine); if (b.dataset.del) { cur = b.dataset.del; $("del").showModal(); $("del").focus(); } });
$("del-y").onclick = () => { remove(cur); $("del").close(); filter = ""; paint(true); office(); }; $("del-n").onclick = () => $("del").close();
const file = () => ($("mail").dataset.kind === "reply" ? (ja ? "サンタクロースからの手紙" : "letter-from-santa") : ja ? "サンタクロースへの手紙" : "letter-to-santa") + `-${cur.no}.png`;
$("saveR").onclick = () => save($("reply"), file(), $("hintR"), K.previewNote); $("printR").onclick = () => print($("reply"), $("hintR"), K.previewNote); $("mail-x").onclick = () => $("mail").close();
$("find").addEventListener("submit", (e) => { e.preventDefault(); const v = $("find-no").value.normalize("NFKC").toUpperCase().replace(/[^A-Z\d]/g, "").replace(/^(\d{2})(\d{4})([A-Z\d]{4})$/, "$1-$2-$3"); const hit = all().some((x) => x.no === v); filter = hit ? v : ""; $("find-m").innerHTML = hit || !v ? "" : S.findNo; paint(true); if (hit) box.scrollIntoView(); });
paint(); setInterval(paint, 1000);
