// 運行計画から計算する統計。数字はすべて cities.js から求める。 / Figures derived from cities.js
import { trip, clockAt } from "../site/assets/js/santa.js";
const REGION = {
  pac: ["Kiribati", "Samoa", "Tonga", "New Zealand", "Fiji", "Tuvalu", "Marshall Islands", "Solomon Islands", "Australia", "Papua New Guinea", "Guam", "American Samoa"],
  ea: ["Japan", "South Korea", "Taiwan", "Hong Kong", "China", "Mongolia"], sea: ["Philippines", "Singapore", "Vietnam", "Thailand", "Indonesia", "Myanmar"],
  sa: ["Bangladesh", "Bhutan", "Nepal", "India", "Sri Lanka", "Maldives", "Pakistan", "Uzbekistan", "Kazakhstan", "Afghanistan"], me: ["UAE", "Iran", "Türkiye"],
  eu: ["Russia", "Greece", "Ukraine", "Finland", "Sweden", "Poland", "Germany", "Italy", "France", "Spain", "Portugal", "United Kingdom", "Ireland", "Iceland"],
  af: ["Mauritius", "Ethiopia", "Kenya", "Madagascar", "South Africa", "Egypt", "Nigeria", "Ghana", "Senegal", "Cabo Verde"], na: ["Greenland", "Canada", "United States"],
  la: ["Brazil", "Argentina", "Chile", "Bolivia", "Peru", "Colombia", "Mexico"],
};
export const regionOf = (c) => Object.keys(REGION).find((k) => REGION[k].includes(c.areaEn));
const R = Math.PI / 180, km = (a, b) => 6371 * Math.acos(Math.max(-1, Math.min(1, Math.sin(a.lat * R) * Math.sin(b.lat * R) + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.cos((a.lon - b.lon) * R))));
export function stats(year) {
  const tr = trip(year), S = tr.stops, P = { pole: true, lat: 90, lon: 0 }, all = [P, ...S, P];
  let dist = 0, leg = { n: 0 };
  for (let i = 1; i < all.length; i++) { const n = km(all[i - 1], all[i]); dist += n; if (n > leg.n) leg = { n, a: all[i - 1], b: all[i] }; }
  const missing = S.filter((s) => !regionOf(s)); if (missing.length) throw new Error("地域が未設定: " + missing.map((s) => s.areaEn));
  const region = Object.keys(REGION).map((k) => [k, S.filter((s) => regionOf(s) === k).length]).sort((a, b) => b[1] - a[1]);
  const hours = (off) => { const m = new Map(); for (let t = Math.floor(S[0].at / 36e5); t <= Math.floor(S.at(-1).at / 36e5); t++) m.set(t, 0); S.forEach((s) => { const k = Math.floor(s.at / 36e5); m.set(k, m.get(k) + 1); }); return [...m].map(([t, n]) => [clockAt(t * 36e5, off).h, n]); };
  const lat = [...S].sort((a, b) => b.lat - a.lat), h = (tr.home - tr.takeoff) / 36e5;
  return { tr, n: S.length, zones: new Set(S.map((s) => s.off)).size, dist: Math.round(dist), h, v: Math.round(dist / h / 10) * 10, around: (dist / 40030).toFixed(1), leg, region, hours, first: S[0], last: S.at(-1), north: lat[0], south: lat.at(-1) };
}
const q = (s) => `"${String(s).replace(/"/g, '""')}"`, iso = (t) => new Date(t).toISOString().replace(".000", "");
export const csv = (year) => "\ufeff" + [["order", "city_ja", "city_en", "area_ja", "area_en", "latitude", "longitude", "utc_offset_hours", "arrival_utc", "arrival_japan"], ...trip(year).stops.map((s, i) => { const j = clockAt(s.at, 9); return [i + 1, q(s.ja), q(s.en), q(s.areaJa), q(s.areaEn), s.lat, s.lon, s.off, iso(s.at), `${year}-12-${j.d} ${j.hm}`]; })].map((r) => r.join(",")).join("\r\n") + "\r\n";
