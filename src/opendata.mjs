// 公開するCSV。運行計画(cities.js)から計算した値と、過去の実績(原稿)を書き出す。 / Open data files
import { regionOf, km } from "./stats.mjs";
import { night, moonAt } from "./sky.mjs";
import { trip, clockAt } from "../site/assets/js/santa.js";

const q = (s) => (typeof s === "number" ? s : `"${String(s).replace(/"/g, '""')}"`), p2 = (n) => String(n).padStart(2, "0"), R = Math.PI / 180;
const at = (t, off) => new Date(t + off * 36e5).toISOString().slice(0, 16).replace("T", " "), hm = (m) => `${Math.floor(m / 60)}:${p2(Math.round(m % 60))}`;
/** 出発時の進路(度) / initial bearing */
const course = (a, b) => (a.pole ? 180 : b.pole ? 0 : (Math.atan2(Math.sin((b.lon - a.lon) * R) * Math.cos(b.lat * R), Math.cos(a.lat * R) * Math.sin(b.lat * R) - Math.sin(a.lat * R) * Math.cos(b.lat * R) * Math.cos((b.lon - a.lon) * R)) / R + 360) % 360);
export function datasets(t, year) {
  const L = t.lang, ja = L === "ja", D = t.data, S = trip(year).stops, tr = trip(year), area = (c) => c[ja ? "areaJa" : "areaEn"], off = ja ? 9 : 0, dir = (d) => D.compass[Math.round(d / 22.5) % 16];
  const all = [{ pole: true, lat: 90, lon: 0, at: tr.takeoff }, ...S, { pole: true, lat: 90, lon: 0, at: tr.home }], nm = (c) => (c.pole ? D.poleName : c[L]);
  let sum = 0; const legs = all.slice(1).map((b, i) => { const a = all[i], d = km(a, b); return { a, b, d, m: Math.round((b.at - a.at) / 6e4), sum: (sum += d) }; }), into = (l) => legs.filter((g) => l.includes(g.b));
  const total = (l) => Math.round(into(l).reduce((n, g) => n + g.d, 0)), hours = [];
  for (let h = Math.floor(S[0].at / 36e5); h <= Math.floor(S.at(-1).at / 36e5); h++) hours.push([h, S.filter((s) => Math.floor(s.at / 36e5) === h)]);
  const rows = {
    plan: S.map((s, i) => [i + 1, s[L], area(s), s.lat, s.lon, s.off, at(s.at, s.off), at(s.at, off), Math.round(km(all[0], s)), Math.round(legs[i].sum), hm((s.at - tr.takeoff) / 6e4)]),
    legs: legs.map((g, i) => { const v = (g.d / g.m) * 60, c = course(g.a, g.b); return [i + 1, nm(g.a), nm(g.b), Math.round(g.d), g.m, Math.round(v), +(v / 1225).toFixed(1), Math.round(c) % 360, dir(c)]; }),
    regions: Object.keys(D.regions).map((k) => [k, S.filter((s) => regionOf(s) === k)]).sort((a, b) => b[1].length - a[1].length).map(([k, l]) => { const lat = [...l].sort((a, b) => b.lat - a.lat); return [D.regions[k], l.length, total(l), Math.round(total(l) / l.length), lat[0][L], lat.at(-1)[L], at(l[0].at, off), at(l.at(-1).at, off)]; }),
    hours: hours.map(([h, l]) => [at(h * 36e5, off), l.length, total(l), Math.round(Math.max(...into(l).map((g) => g.d), 0)), l.map((s) => s[L]).join(ja ? "、" : "; ")]),
    night: S.map((s) => { const n = night(Date.UTC(year, 11, 25) - s.off * 36e5, s.lat, s.lon), m = moonAt(s.at, s.lat, s.lon); return [s[L], area(s), n.set ? at(n.set, s.off).slice(11) : D.noSun, n.rise ? at(n.rise, s.off).slice(11) : D.noSun, n.set && n.rise ? hm((n.rise - n.set) / 6e4) : D.noSun, n.rise ? hm((n.rise - s.at) / 6e4) : D.noSun, Math.round(m.alt), dir(m.az), Math.round(m.lit * 100)]; }),
    decade: D.past,
  };
  return Object.entries(D.sets).map(([k, [h, d, file, head]]) => ({
    h, d, n: rows[k].length, path: `assets/data/${L}/northpole-${k}-${year}.csv`, name: `${D.setPrefix}_${file}${k === "decade" ? "" : `_${year}`}.csv`,
    csv: "\ufeff" + [head, ...rows[k]].map((r) => { if (r.length !== head.length) throw new Error("列の数が合わない: " + k); return r.map(q).join(","); }).join("\r\n") + "\r\n",
  }));
}
