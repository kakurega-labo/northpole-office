import { now, status, trip, arrival, clockAt, MIN } from "./santa.js";
import { drawGlobe } from "./globe.js";
import { T, L, $, city, nm, fill, hm, set, esc, onCity, stateOf, norm } from "./main.js";

const K = T.tracker, S = T.status, range = $("scrub"), rows = [...$("list").rows];
let live = true;
const tr0 = () => status(now()).tr;
range.max = Math.round((tr0().home - tr0().takeoff) / MIN);

function paint() {
  const tr = tr0(), t = live ? now() : tr.takeoff + range.value * MIN, st = status(t), off = city.off;
  if (live) range.value = Math.round((t - tr.takeoff) / MIN);
  drawGlobe(st, city, t);
  const c = clockAt(t, off), at = arrival(tr, city), v = { city: nm(city) };
  set("f-eta", fill(K.etaV, { time: hm(at, off) }));
  set("f-at", st.phase === "waiting" || st.phase === "done" ? S.pole : st.prev ? nm(st.prev) : S.pole);
  set("f-la", (st.phase === "flying" || st.phase === "returning") && !st.stay ? S.from : K.at); set("f-lt", st.phase === "returning" ? S.back : K.heading);
  set("f-to", st.next ? nm(st.next) : st.phase === "returning" ? S.pole : "–");
  set("f-n", fill(K.doneV, { n: st.visited, all: tr.stops.length }));
  const label = fill(K.scrubAt, { ...v, date: fill(K.dateF, { d: c.d }), time: hm(t, off) });
  set("scrub-o", live ? K.scrubLive : label);
  range.setAttribute("aria-valuetext", (live ? K.scrubLive : label).replace(/<[^>]+>/g, ""));
  $("scrub-x").hidden = live;
  set("list-p", fill(K.listP, v));
  tr.stops.forEach((s, i) => {
    const r = rows[i], k = stateOf(st, i), time = clockAt(s.at, off).hm;
    if (r._k !== k + time) { r._k = k + time; r.className = k; r.cells[0].innerHTML = nm(s); r.cells[2].textContent = time; r.cells[3].innerHTML = S.st[k]; }
    r.classList.toggle("mine", s.id === city.id);
  });
  if (live) set("live", st.next ? `${S.next} ${nm(st.next)}` : "");
}
range.addEventListener("input", () => { live = false; paint(); });
$("scrub-x").onclick = (e) => { live = true; paint(); if (!e.detail) range.focus(); };
onCity(paint);
$("q").addEventListener("input", () => {
  const q = $("q").value.trim(), k = norm(q); let n = 0;
  rows.forEach((r) => { const ok = norm(r.dataset.k).includes(k); r.hidden = !ok; if (ok) n++; });
  $("found").innerHTML = q ? fill(n ? K.found : K.none, { q: esc(q), n }) : "";
});
paint();
setInterval(() => live && paint(), 1000);
