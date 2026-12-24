// 北極から見た地球の時計を描く / draws the polar globe clock
import { trip, project, handAngle, nightPath, now } from "./santa.js";
const $ = (id) => document.getElementById(id);
const L = document.documentElement.lang;
let drawn = "", dots = [], last = { x: 0, y: 0, dir: 1 };

export function drawGlobe(st, city, t = now()) {
  if (!$("g-map")) return;
  const top = city.off * 15, S = st.tr.stops, key = city.id + city.off + st.tr.year;
  if (drawn !== key) {
    drawn = key;
    $("g-night").setAttribute("d", nightPath());
    $("g-map").setAttribute("transform", `rotate(${top})`);
    $("g-dots").innerHTML = S.map((s) => { const [x, y] = project(s.lat, s.lon, top); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/>`; }).join("");
    dots = [...$("g-dots").children];
    const pin = $("g-pin");
    if (city.lat === null) pin.setAttribute("display", "none");
    else {
      const [x, y] = project(city.lat, city.lon, top);
      pin.removeAttribute("display");
      pin.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      pin.querySelector("text").textContent = city[L];
    }
  }
  const a = handAngle(t, city.off);
  $("g-night").setAttribute("transform", `rotate(${a.toFixed(2)})`);
  $("g-hand").setAttribute("transform", `rotate(${a.toFixed(2)})`);
  dots.forEach((d, i) => d.classList.toggle("on", i < st.visited));
  const [x, y] = project(st.pos.lat, st.pos.lon, top);
  let d = "";
  if (st.visited || st.phase === "flying") {
    const pts = S.slice(0, st.visited).map((s) => project(s.lat, s.lon, top));
    d = "M0 0" + pts.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
    if (st.phase !== "done") d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  $("g-trail").setAttribute("d", d);
  if (st.next) { const n = project(st.next.lat, st.next.lon, top); if (Math.abs(n[0] - x) > 4) last.dir = n[0] >= x ? 1 : -1; }
  const g = $("g-santa"), home = st.phase === "waiting" || st.phase === "done";
  g.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - (home ? 52 : 34)).toFixed(1)})`);
  g.firstElementChild.style.setProperty("--dir", last.dir);
}
