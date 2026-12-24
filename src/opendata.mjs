// 公開するCSV。数字は運行計画(cities.js)と、組織・トナカイの原稿から作る。 / Open data files, derived from the site's own data
import { regionOf, km } from "./stats.mjs";
import { trip, clockAt } from "../site/assets/js/santa.js";

const q = (s) => (typeof s === "number" ? s : `"${String(s).replace(/"/g, '""')}"`), p2 = (n) => String(n).padStart(2, "0");
const at = (t, off) => { const c = clockAt(t, off), y = new Date(t + off * 36e5).getUTCFullYear(); return `${y}-12-${p2(c.d)} ${p2(c.h)}:${p2(c.min)}`; };
export function datasets(t, year) {
  const L = t.lang, ja = L === "ja", D = t.data, S = trip(year), area = (c) => c[ja ? "areaJa" : "areaEn"], pole = ja ? "北極" : "North Pole";
  const P = (time) => ({ pole: true, lat: 90, lon: 0, at: time }), all = [P(S.takeoff), ...S.stops, P(S.home)], nm = (c) => (c.pole ? pole : c[L]), region = (c) => D.regions[regionOf(c)];
  const hours = []; for (let h = Math.floor(S.stops[0].at / 36e5); h <= Math.floor(S.stops.at(-1).at / 36e5); h++) hours.push([h, S.stops.filter((s) => Math.floor(s.at / 36e5) === h)]);
  const off = ja ? 9 : 0, rows = {
    arrivals: S.stops.map((s, i) => [i + 1, s[L], area(s), region(s), s.lat, s.lon, s.off, at(s.at, s.off), at(s.at, off)]),
    legs: all.slice(1).map((b, i) => { const a = all[i], d = km(a, b), m = Math.round((b.at - a.at) / 6e4); return [i + 1, nm(a), nm(b), Math.round(d), m, Math.round((d / m) * 60), at(b.at, off)]; }),
    regions: Object.keys(D.regions).map((k) => [k, S.stops.filter((s) => regionOf(s) === k)]).sort((a, b) => b[1].length - a[1].length).map(([k, l]) => [D.regions[k], l.length, +((l.length / S.stops.length) * 100).toFixed(1), at(l[0].at, off), at(l.at(-1).at, off)]),
    hours: hours.map(([h, l]) => [at(h * 36e5, off), l.length, l.map((s) => s[L]).join(ja ? "、" : "; ")]),
    reindeer: t.deer.list.map((d, i) => [Math.floor(i / 2) + 1, d.n, ...(ja ? [d.id[0].toUpperCase() + d.id.slice(1)] : []), d.r, d.l, d.w, d.p]),
    organisation: t.about.org.flatMap(([d, l]) => { const [, name, n] = d.match(/^(.+?)\s*[(（](\d+)/); return l.map(([a, b]) => [name, +n, a, b]); }),
  };
  return Object.entries(D.sets).map(([k, [h, d, file, head]]) => ({
    h, d, n: rows[k].length, path: `assets/data/${L}/northpole-${k}-${year}.csv`, name: `${D.setPrefix}_${file}_${year}.csv`,
    csv: "\ufeff" + [head, ...rows[k]].map((r) => { if (r.length !== head.length) throw new Error("列の数が合わない: " + k); return r.map(q).join(","); }).join("\r\n") + "\r\n",
  }));
}
