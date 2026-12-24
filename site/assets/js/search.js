// サイト内検索 / site search
import { T, L, $, fill, norm, esc, base } from "./main.js";
import { now } from "./santa.js";
import { phrases } from "./phrase.js";
const S = T.search, dir = base + (L === "en" ? "en/" : "");
const data = fetch(`${base}assets/data/search-${L}.json`).then((r) => r.json()).catch(() => []);
// 文節の区切り(\u200b)を入れてから印を付け、最後に改行できる位置へ変える / keep phrases whole in the results
const mark = (s, ks) => { let h = esc(L === "ja" ? phrases(s).join("\u200b") : s); for (const k of ks) h = h.replace(new RegExp([...esc(k)].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\u200b?"), "gi"), (m) => `<mark>${m}</mark>`); return h.replaceAll("\u200b", "<wbr>"); };
async function run(q) {
  q = q.trim(); $("hintbox").hidden = !!q; if (!q) { $("hits").innerHTML = ""; $("sfound").textContent = ""; return; }
  const raw = q.split(/[\s、,]+/).filter(Boolean), ks = raw.map(norm), t = now();
  const hits = (await data).filter((p) => !p.f || t >= Date.parse(p.f)).map((p) => {
    const a = norm(p.t), d = norm(p.d), x = norm(p.x); let n = 0;
    for (const w of ks) { const s = (a.includes(w) ? 8 : 0) + (d.includes(w) ? 4 : 0) + (x.includes(w) ? 2 : 0); if (!s) return null; n += s; }
    const i = x.indexOf(ks[0]); return { p, n, s: i < 0 || d.includes(ks[0]) ? p.d : (i > 24 ? "…" : "") + p.x.slice(Math.max(0, i - 24), i + 70) + "…" };
  }).filter(Boolean).sort((a, b) => b.n - a.n);
  $("sfound").innerHTML = fill(hits.length ? S.found : S.none, { q: esc(q), n: hits.length });
  $("hits").innerHTML = hits.map(({ p, s }) => `<li><a href="${dir}${p.u}${location.search.match(/now=[^&]+/) ? "?" + location.search.match(/now=[^&]+/)[0] : ""}"><b>${mark(p.t, raw)}</b></a><p>${mark(s, raw)}</p></li>`).join("");
}
$("sf").addEventListener("submit", (e) => { e.preventDefault(); run($("sq").value); try { history.replaceState(null, "", "?" + new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(location.search)), q: $("sq").value })); } catch {} });
$("sq").addEventListener("input", () => run($("sq").value));
document.querySelectorAll("[data-hint]").forEach((b) => (b.onclick = () => { $("sq").value = b.dataset.hint; run(b.dataset.hint); $("sq").focus(); }));
const q = new URLSearchParams(location.search).get("q"); if (q) { $("sq").value = q; run(q); }
