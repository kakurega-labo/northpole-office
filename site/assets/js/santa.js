// サンタの運行エンジン。現在時刻だけから位置を計算する(通信なし)。
// Santa's flight engine. Position is computed from the clock alone; no network calls.
import { CITIES } from "./cities.js";

export const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
const RAD = Math.PI / 180;

/* ---------- 時計 / clock ----------
   ?now=2026-12-25T07:00 をURLに付けると、その時刻の表示を確認できる。
   Add ?now=2026-12-25T07:00 to any URL to preview the site at that moment. */
const param = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("now");
const start = Date.now();
const fake = param ? new Date(param.replace(" ", "+")).getTime() : NaN;
const shift = Number.isFinite(fake) ? fake - start : 0;
export const now = () => Date.now() + shift;
export const nowParam = Number.isFinite(fake) ? param : null;

/* ---------- 行程 / itinerary ---------- */
const cache = {};
export function trip(year) {
  if (cache[year]) return cache[year];
  const midnight = (off) => Date.UTC(year, 11, 25) - off * HOUR;
  const groups = [...new Set(CITIES.map((c) => c.off))].sort((a, b) => b - a);
  const stops = [];
  groups.forEach((off, g) => {
    const list = CITIES.filter((c) => c.off === off);
    const from = midnight(off);
    const until = g + 1 < groups.length ? midnight(groups[g + 1]) : from + HOUR;
    const step = Math.min(9, Math.floor((until - from) / MIN / (list.length + 0.5)));
    list.forEach((c, i) => stops.push({ ...c, at: from + (2 + i * step) * MIN }));
  });
  return (cache[year] = {
    year, stops,
    takeoff: stops[0].at - 62 * MIN,          // 日本時間 24日 18:00
    home: stops[stops.length - 1].at + 58 * MIN, // 日本時間 25日 21:00
  });
}

/** 今の季節がどの年のクリスマスに属するか / which Christmas this moment belongs to */
export function seasonOf(t) {
  return trip(new Date(t).getFullYear());
}

/** 都市(または時差だけ)の到着時刻 / arrival time for a city or a bare offset */
export function arrival(tr, city) {
  const hit = tr.stops.find((s) => s.id === city.id);
  return hit ? hit.at : Date.UTC(tr.year, 11, 25) - city.off * HOUR + 10 * MIN;
}

const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
function along(a, b, f) {
  const p = vec(a.lat, a.lon), q = vec(b.lat, b.lon);
  const w = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
  if (w < 1e-6) return { lat: b.lat, lon: b.lon };
  const s = Math.sin(w), u = Math.sin((1 - f) * w) / s, v = Math.sin(f * w) / s;
  const r = [0, 1, 2].map((i) => u * p[i] + v * q[i]);
  return { lat: Math.asin(r[2]) / RAD, lon: Math.atan2(r[1], r[0]) / RAD };
}
const POLE = { id: "pole", lat: 90, lon: 0 };

/** 到着後に都市へとどまる時間。次の区間の4分の1、長くても5分 / how long he stays before flying on */
const stayFor = (leg) => Math.min(leg / 4, 5 * MIN);

/** 現在の状態。stay が true なら訪問中、false なら移動中 / current state; stay = visiting, otherwise en route */
export function status(t) {
  const tr = seasonOf(t), S = tr.stops, n = S.length;
  if (t < tr.takeoff) return { phase: "waiting", tr, visited: 0, pos: POLE, prev: null, next: S[0] };
  if (t >= tr.home) return { phase: "done", tr, visited: n, pos: POLE, prev: S[n - 1], next: null };
  let i = S.findIndex((s) => s.at > t);
  if (i === -1) {
    const last = S[n - 1], leg = tr.home - last.at, w = stayFor(leg), f = Math.max(0, (t - last.at - w) / (leg - w));
    return { phase: "returning", tr, visited: n, stay: t - last.at < w, prev: last, next: null, pos: along(last, POLE, f) };
  }
  const a = i ? S[i - 1] : { ...POLE, lon: S[0].lon, at: tr.takeoff }, b = S[i];
  const leg = b.at - a.at, w = i ? stayFor(leg) : 0, f = Math.max(0, (t - a.at - w) / (leg - w));
  return { phase: "flying", tr, visited: i, stay: t - a.at < w, prev: i ? S[i - 1] : null, next: b, pos: along(a, b, f) };
}

/* ---------- 窓口の期間 / opening days ----------
   手紙の窓口は、見ている人の地域の12月24日0時から26日の終わりまで。
   The letter desk is open from 24 to 26 December, local time. */
export const DESK = { month: 11, from: 24, to: 26 };
export function desk(t) {
  const y = new Date(t).getFullYear(), open = new Date(y, DESK.month, DESK.from).getTime(), close = new Date(y, DESK.month, DESK.to + 1).getTime();
  return { open, close, state: t < open ? "before" : t < close ? "open" : "closed" };
}

/* ---------- あなたの街 / home city ---------- */
const KEY = "santa.city";
const TZ_ALIAS = { "Asia/Calcutta": "Asia/Kolkata", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Europe/Kiev": "Europe/Kyiv", "Asia/Rangoon": "Asia/Yangon", "Asia/Katmandu": "Asia/Kathmandu", "America/Buenos_Aires": "America/Argentina/Buenos_Aires" };
export const byId = (id) => CITIES.find((c) => c.id === id);
export function homeCity(t = now()) {
  try { const s = byId(localStorage.getItem(KEY)); if (s) return s; } catch {}
  let tz = "Asia/Tokyo";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch {}
  tz = TZ_ALIAS[tz] || tz;
  if (tz === "Asia/Tokyo") return byId("tokyo");
  const hit = CITIES.find((c) => c.tz === tz);
  if (hit) return hit;
  const y = new Date(t).getUTCFullYear();
  const off = -new Date(y, 11, 25).getTimezoneOffset() / 60;
  const name = tz.split("/").pop().replace(/_/g, " ");
  return { id: "here", ja: name, en: name, areaJa: "", areaEn: "", lat: null, lon: null, off, tz };
}
export function saveCity(id) { try { localStorage.setItem(KEY, id); } catch {} }

/* ---------- 北極図法 / polar projection ----------
   真上 = lonTop の子午線。地球は北極から見ると反時計回りに経度が増えるので、
   「真夜中の線」は時計と同じ向きに進む。 */
const CMAX = Math.sin(75 * RAD), R = 500;
export const radius = (lat) => (R * Math.sin(((90 - lat) / 2) * RAD)) / CMAX;
export function project(lat, lon, lonTop) {
  const r = radius(lat), a = (lonTop - lon) * RAD;
  return [r * Math.sin(a), -r * Math.cos(a)];
}
/** 真夜中の経度 / longitude where it is midnight now */
export const midnightLon = (t) => {
  const h = (t / HOUR) % 24;
  return ((-h * 15 + 540) % 360) - 180;
};
/** 針の角度(0 = 真上 = その街の真夜中) / hand angle, 0 = up = midnight there */
export const handAngle = (t, off) => (((t / HOUR + off) % 24) * 15 + 360) % 360;

/** 12月24日の夜の形(太陽赤緯 -23.4°)。真夜中が真上のときの形 */
export function nightPath() {
  const dec = -23.42 * RAD; let d = "";
  for (let a = 0; a <= 360; a += 4) {
    const lat = Math.atan(-Math.cos((180 - a) * RAD) / Math.tan(dec)) / RAD;
    const r = Math.min(R, radius(Math.max(-60, lat)));
    d += (a ? "L" : "M") + (r * Math.sin(a * RAD)).toFixed(1) + " " + (-r * Math.cos(a * RAD)).toFixed(1);
  }
  return d + "Z";
}

/* ---------- 時刻の書式 / time formats ---------- */
export function clockAt(t, off) {
  const d = new Date(t + off * HOUR);
  return { d: d.getUTCDate(), m: d.getUTCMonth() + 1, h: d.getUTCHours(), min: d.getUTCMinutes(), hm: d.getUTCHours() + ":" + String(d.getUTCMinutes()).padStart(2, "0") };
}
export function span(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, H: Math.floor(s / 3600), m: Math.floor(s / 60) % 60, s: s % 60 };
}
