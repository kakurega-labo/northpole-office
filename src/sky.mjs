// 太陽と月の位置の概算(天体暦の低精度式)。夜の長さと月明かりのデータに使う。 / Low-precision sun and moon positions
const D = Math.PI / 180, sin = (x) => Math.sin(x * D), cos = (x) => Math.cos(x * D), days = (t) => t / 864e5 + 2440587.5 - 2451545;
function sun(t) {
  const n = days(t), g = 357.528 + 0.9856003 * n, l = 280.46 + 0.9856474 * n + 1.915 * sin(g) + 0.02 * sin(2 * g);
  return { l, b: 0 };
}
function moon(t) {
  const T = days(t) / 36525;
  return {
    l: 218.32 + 481267.881 * T + 6.29 * sin(135 + 477198.87 * T) - 1.27 * sin(259.3 - 413335.36 * T) + 0.66 * sin(235.7 + 890534.22 * T) + 0.21 * sin(269.9 + 954397.74 * T) - 0.19 * sin(357.5 + 35999.05 * T) - 0.11 * sin(186.5 + 966404.03 * T),
    b: 5.13 * sin(93.3 + 483202.02 * T) + 0.28 * sin(228.2 + 960400.89 * T) - 0.28 * sin(318.3 + 6003.15 * T) - 0.17 * sin(217.6 - 407332.21 * T),
  };
}
/** 高度と方位(度) / altitude and azimuth in degrees */
function horizon({ l, b }, t, lat, lon) {
  const n = days(t), e = 23.439 - 0.0000004 * n, x = cos(b) * cos(l), y = cos(e) * cos(b) * sin(l) - sin(e) * sin(b), z = sin(e) * cos(b) * sin(l) + cos(e) * sin(b);
  const h = 280.46062 + 360.98564737 * n + lon - Math.atan2(y, x) / D, dec = Math.asin(z) / D;
  const alt = Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(h)) / D, az = Math.atan2(-cos(dec) * sin(h), sin(dec) * cos(lat) - cos(dec) * cos(h) * sin(lat)) / D;
  return { alt, az: (az + 360) % 360 };
}
export const sunAlt = (t, lat, lon) => horizon(sun(t), t, lat, lon).alt;
export function moonAt(t, lat, lon) { const m = moon(t), h = horizon(m, t, lat, lon); return { alt: h.alt - 0.95 * cos(h.alt), az: h.az, lit: (1 - cos(m.l - sun(t).l) * cos(m.b)) / 2 }; }
/** 真夜中から前後にたどり、日の入りと日の出を求める。白夜や極夜では null / the sunset before and sunrise after a given midnight */
export function night(mid, lat, lon) {
  const up = (t) => sunAlt(t, lat, lon) > -0.833, seek = (d) => { for (let i = 1; i <= 192; i++) { if (up(mid + d * i * 3e5)) { let a = mid + d * (i - 1) * 3e5, b = mid + d * i * 3e5; while (Math.abs(b - a) > 1e3) { const m = (a + b) / 2; if (up(m)) b = m; else a = m; } return Math.round((a + b) / 2 / 6e4) * 6e4; } } return null; };
  return { set: seek(-1), rise: seek(1) };
}
