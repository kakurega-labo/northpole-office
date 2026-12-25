import * as art from "./art.mjs";
import { esc, globe, citySelect, pageHead, twoCol, crumbs, inquiry, more, headRow, UPDATED } from "./templates.mjs";
import { CITIES } from "../site/assets/js/cities.js";
import { trip, clockAt } from "../site/assets/js/santa.js";
import { stats } from "./stats.mjs";
import { datasets } from "./opendata.mjs";

const YEAR = 2026;
const LOOK = {
  dasher: { fur: "#8A5A38", ant: "tall", face: "blaze" }, dancer: { fur: "#A9744A", ant: "wide", face: "star" },
  prancer: { fur: "#7A4B30", ant: "curl", face: "fringe" }, vixen: { fur: "#9C6540", ant: "fork", face: "mask" },
  comet: { fur: "#6E4530", ant: "tall", face: "brows" }, cupid: { fur: "#B07C55", ant: "curl", face: "heart" },
  donner: { fur: "#5F3E2C", ant: "wide", face: "freckle" }, blitzen: { fur: "#84583A", ant: "fork", face: "plain" },
};
const qa = (ctx, [q, a, to], i, h = "h3") => `<details class="qa" id="q${i}"><summary><${h}>${q}</${h}></summary><div><p>${a}</p>${to ? more(ctx.href(to), ctx.t.readMore[to] || ctx.t.nav[to]) : ""}</div></details>`;
const fmt = (t, c) => (t.lang === "ja" ? `${c.h}時${c.min}分` : `${String(c.h).padStart(2, "0")}:${String(c.min).padStart(2, "0")}`);
const newsRow = (ctx, n) => `<li data-from="${n.from}" data-cat="${n.c}"><a href="${ctx.article(n.id)}"><time datetime="${n.from.slice(0, 10)}">${n.d}</time><span class="cat c-${n.c}">${ctx.t.news.cats[n.c]}</span><b>${n.h}</b></a></li>`;
const care = (t, id) => `<section class="care" id="${id}" hidden><h2>${t.care.h}</h2><p>${t.care.p}</p><ul>${t.care.list.map(([n, v, w]) => `<li><span>${n}</span><b>${/^[\d-]+$/.test(v) ? `<a href="tel:${v.replace(/-/g, "")}">${v}</a>` : `<a href="https://${v}">${v}</a>`}</b><small>${w}</small></li>`).join("")}</ul><p>${t.care.now}</p></section>`;
const mailBox = (t) => `<dialog class="mail" id="mail" aria-labelledby="mail-h"><div class="answer"><div><h2 id="mail-h" tabindex="-1">${t.letter.replyH}</h2><p>${t.letter.replyP}</p><div class="acts"><button type="button" class="btn" id="saveR">${t.letter.saveR}</button><button type="button" class="btn ghost" id="printR">${t.letter.printR}</button><button type="button" class="btn ghost" id="mail-x">${t.close}</button></div><p class="hint" id="hintR" role="status"></p></div><canvas id="reply" width="1240" height="1754" role="img" aria-label="${esc(t.letter.replyH)}"></canvas><div class="sr" id="reply-t"></div></div></dialog>`;
const swatches = (t, name, pre) => Object.entries(t.letter.papers).map(([k, v], i) => `<label><input type="radio" name="${name}" id="${pre}-${k}" value="${k}"${i ? "" : " checked"}><span class="sw ${k}" aria-hidden="true"></span><span>${v}</span></label>`).join("");

export const pages = {
  home(ctx) {
    const { t, href, root } = ctx, H = t.home, tr = trip(YEAR);
    const at = (id) => { const s = tr.stops.find((x) => x.id === id); return fmt(t, clockAt(s.at, s.off)); };
    const to = { letter: href("letter"), status: href("status"), tracker: href("tracker"), prep: "#prep", away: href("services") + "#free", data: href("data") };
    const flat = t.faq.groups.flatMap((g) => g.q);
    return `
<section class="coat hero" aria-labelledby="st-h">
<canvas class="snow" aria-hidden="true"></canvas>
<div class="wrap hero-in">
 <div class="hero-text"><h1 id="st-h">${t.site}</h1><p class="lead" id="st-p">${H.noscript.replace("{tokyo}", at("tokyo")).replace("{london}", at("london")).replace("{newyork}", at("newyork"))}</p>
 <div class="pick jsonly"><label for="city">${t.tracker.city}</label>${citySelect(t, "city")}</div>
 <p class="deskline">${t.hero.deskNow}<b data-desk>${t.services.period}</b></p></div>
 <figure class="globe">${globe(t)}<figcaption id="g-note" class="jsonly"></figcaption></figure>
</div>
<div class="belt"><div class="wrap belt-in">
 <p class="b-cell"><span id="b-la">${t.status.now}</span><strong id="b-a">${t.status.pole}</strong></p>
 <div class="bk"><p><span id="b-lm">${t.status.toTakeoff}</span><b id="b-m" class="num" role="timer">12/24</b></p></div>
 <p class="b-cell r"><span id="b-lb">${t.status.first}</span><strong id="b-b">${CITIES[0][t.lang]}</strong></p>
</div></div>
<nav class="wrap pockets" aria-label="${H.pocketsLabel}">${["letter", "status", "tracker"].map((k, i) => [k, H.pockets[i]]).map(([k, h]) => `<a class="pocket" href="${href(k)}"><span class="flap" aria-hidden="true"></span><b>${h}</b></a>`).join("")}</nav>
</section>
<p class="sr" id="live" aria-live="polite"></p>

<div class="wrap stack-lg">
<section class="alert" aria-labelledby="al-h">${art.ui("alert")}<div><p class="alert-l">${t.notice.label}</p><h2 id="al-h">${t.notice.h}</h2><p>${t.notice.p}</p><a class="link" href="${ctx.article(t.notice.id)}">${t.notice.go}</a></div></section>

<section aria-labelledby="nw">${headRow(t.nav.news, href("news"), t.ui.all, "nw")}<ul class="newsl" data-limit="5">${t.news.items.map((n) => newsRow(ctx, n)).join("")}</ul></section>

<section aria-labelledby="pp">${headRow(t.purpose.h, href("services"), t.services.listH, "pp")}<ul class="purpose">${t.purpose.items.map(([k, l, ic]) => `<li><a href="${to[k]}">${art.ui(ic)}<span>${l}</span></a></li>`).join("")}</ul></section>

<section aria-labelledby="dy">${headRow(t.days.h, "", "", "dy")}<p>${t.days.p}</p><ol class="days">${t.days.list.map((d) => `<li data-day="${d.d}"><h3>${d.h}<span class="today" hidden>${t.days.today}</span></h3><p>${d.n}</p><dl>${d.t.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></li>`).join("")}</ol><p class="fine">${t.days.note}</p></section>
</div>

<section class="band night" aria-labelledby="board-h"><div class="wrap split">
 <div class="split-h"><p class="over">${t.run}</p><h2 id="board-h">${H.board.h.flying}</h2>${more(href("tracker"), H.board.more)}</div>
 <table class="board"><thead><tr><th scope="col">${H.board.city}</th><th scope="col" id="board-eta">${t.tracker.th[2]}</th><th scope="col">${H.board.state}</th></tr></thead><tbody id="board">${tr.stops.slice(0, 6).map((s) => `<tr><th scope="row">${s[t.lang]}<small>${t.lang === "ja" ? s.areaJa : s.areaEn}</small></th><td class="num">${clockAt(s.at, t.lang === "ja" ? 9 : 0).hm}</td><td></td></tr>`).join("")}</tbody></table>
</div></section>

<section class="band prep" id="prep"><div class="wrap split">
 <div class="split-h"><h2>${H.prep.h}</h2><p>${H.prep.p}</p><p class="count jsonly" id="prep-n" aria-live="polite"></p><button type="button" class="link jsonly" id="prep-x" hidden>${H.prep.reset}</button></div>
 <ul class="tasks">${H.prep.items.map(([k, b, s]) => `<li><label class="task" for="p-${k}"><input type="checkbox" id="p-${k}" data-task="${k}">${art.icon(k)}<span><b>${b}</b><small>${s}</small></span><i class="tick" aria-hidden="true"></i></label></li>`).join("")}</ul>
</div>${art.firs()}</section>

<section class="band forest"><div class="wrap">${headRow(H.deer.h, href("reindeer"), H.deer.more)}<p class="lead">${H.deer.p}</p>
<ul class="herd">${t.deer.list.map((d) => `<li><a href="${href("reindeer")}#${d.id}">${art.reindeer(LOOK[d.id], "").replace('role="img" aria-label=""', 'aria-hidden="true"')}<b>${d.n}</b></a></li>`).join("")}</ul></div></section>

<div class="wrap stack-lg"><section aria-labelledby="fq">${headRow(H.faq.h, href("faq"), t.ui.all, "fq")}${[0, 2, 6, 8].map((i) => qa(ctx, flat[i], i)).join("")}</section></div>

<div class="coat legs" aria-hidden="true"></div>
<div class="lamp" aria-hidden="true"><div class="stand">${art.boots()}</div></div>`;
  },

  tracker(ctx) {
    const { t } = ctx, T = t.tracker, L = t.lang;
    return `<section class="coat phead track"><canvas class="snow" aria-hidden="true"></canvas><div class="wrap">${crumbs(ctx, "tracker")}</div><div class="wrap hero-in">
 <div class="hero-text"><h1>${t.nav.tracker}</h1><p class="lead">${T.lead}</p>
 <div class="pick"><label for="city">${T.city}</label>${citySelect(t, "city")}<small>${T.cityHint}</small></div>
 <dl class="facts"><div><dt>${T.eta}</dt><dd id="f-eta"></dd></div><div><dt id="f-la">${T.at}</dt><dd id="f-at"></dd></div><div><dt id="f-lt">${T.heading}</dt><dd id="f-to"></dd></div><div><dt>${T.done}</dt><dd id="f-n"></dd></div></dl></div>
 <figure class="globe">${globe(t)}</figure></div>
<div class="belt scrub"><div class="wrap"><label for="scrub">${T.scrub}</label><input type="range" id="scrub" min="0" max="1620" step="1" value="0"><div class="scrub-row"><output id="scrub-o" for="scrub">${T.scrubLive}</output><button type="button" class="tool" id="scrub-x" hidden>${T.scrubNow}</button></div></div></div>
</section><p class="sr" id="live" aria-live="polite"></p>
<section class="band"><div class="wrap"><h2>${T.whyH}</h2><dl class="why">${T.why.map(([a, b], i) => `<div><dt><i class="key k${i}" aria-hidden="true"></i>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>
<section class="band night"><div class="wrap"><div class="listhead"><div><h2>${T.listH}</h2><p id="list-p"></p></div><div class="search"><label for="q">${T.search}</label><input type="search" id="q" placeholder="${T.searchPh}" autocomplete="off"></div></div>
<p class="found" id="found" role="status"></p>
</div><div class="bleed"><table class="board full"><thead><tr>${T.th.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody id="list">${trip(YEAR).stops.map((s) => `<tr data-id="${s.id}" data-k="${esc([s.ja, s.en, s.areaJa, s.areaEn].join(" ").toLowerCase())}"><th scope="row">${s[L]}</th><td>${L === "ja" ? s.areaJa : s.areaEn}</td><td class="num">${clockAt(s.at, L === "ja" ? 9 : 0).hm}</td><td class="st"></td></tr>`).join("")}</tbody></table></div></section>`;
  },

  services(ctx) {
    const { t, href } = ctx, S = t.services;
    return `${pageHead(ctx, "services", S.h, S.lead)}${twoCol(ctx, "services", `<section><h2>${S.listH}</h2><ul class="svc">${S.list.map(([k, a, h, p, who, time, dated]) => `<li><h3><a href="${href(k)}${a}"><span>${h}</span></a></h3><p>${p}</p><dl><div><dt>${S.who}</dt><dd>${who}</dd></div><div><dt>${S.time}</dt><dd>${time}</dd></div><div><dt>${S.term}</dt><dd>${dated ? S.period : S.always}</dd></div>${dated ? `<div class="jsonly"><dt>${S.state}</dt><dd><b class="chip" data-desk></b></dd></div>` : ""}</dl></li>`).join("")}</ul></section>
<section id="flow"><h2>${S.flowH}</h2><ol class="flow">${S.flow.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join("")}</ol></section>
<section id="free"><h2>${S.freeH}</h2><p>${S.freeP}</p><dl class="deflist">${S.free.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>`)}`;
  },

  letter(ctx) {
    const { t, href } = ctx, T = t.letter, f = T.f, F = t.form, U = t.ui, P = t.slip;
    const tag = (r) => `<span class="req${r ? " on" : ""}">${r ? U.required : U.optional}</span>`;
    const field = (id, [l, ph], area, help = "", req = 0) => `<div class="field"><label for="${id}"><span class="lt">${l}</span>${tag(req)}</label>${help ? `<small id="${id}-h">${help}</small>` : ""}${area ? `<textarea id="${id}" rows="3" maxlength="140" placeholder="${ph}"></textarea>` : `<input type="text" id="${id}" maxlength="20" placeholder="${ph}" autocomplete="off"${help ? ` aria-describedby="${id}-h"` : ""}${req ? " required" : ""}>`}</div>`;
    const row = (a, id) => `<div><dt>${a}</dt><dd id="${id}"></dd></div>`;
    return `${pageHead(ctx, "letter", t.nav.letter, F.lead)}
<div class="wrap desk-page">
<section class="closed-box" id="desk-closed" hidden><h2>${F.closedH}</h2><p id="desk-msg"></p>${more(href("status"), t.nav.status)}</section>
<div id="desk-open">
<nav aria-label="${F.stepLabel}"><ol class="steps" id="steps">${F.steps.map((s, i) => `<li${i ? "" : ' aria-current="step"'}><i>${i + 1}</i><span>${s}</span></li>`).join("")}</ol></nav>
<div class="errbox" id="errbox" role="alert" tabindex="-1" hidden><h2>${F.errH}</h2><ul id="errlist"></ul></div>

<form id="s1" class="desk" novalidate><div class="form">
 <fieldset class="seg"><legend class="sr">${T.tabLabel}</legend>${["wish", "thanks"].map((k, i) => `<label><input type="radio" name="kind" id="k-${k}" value="${k}"${i ? "" : " checked"}><span>${T.tabs[k]}</span></label>`).join("")}</fieldset>
 ${field("name", f.name, 0, f.nameHelp, 1)}
 ${field("good", f.goodW, 1)}
 <fieldset class="field only-wish"><legend><span class="lt">${f.wish[0]}</span>${tag(0)}</legend>${[1, 2, 3].map((n) => `<input type="text" id="w${n}" maxlength="40" aria-label="${f.wishN.replace("{n}", n)}"${n === 1 ? ` placeholder="${f.wish[1]}"` : ""} autocomplete="off">`).join("")}</fieldset>
 ${field("msg", f.msg, 1)}
 <fieldset class="papers"><legend>${T.paper}</legend>${swatches(t, "paper", "s")}</fieldset>
</div>
<div class="sheet"><h2 class="sr">${T.prev}</h2><canvas id="sheet" width="1240" height="1754" role="img" aria-label="${esc(T.prev)}"></canvas></div>
<div class="form"><p class="privacy">${T.privacy}</p><label class="agree"><input type="checkbox" id="adult"><i class="tick" aria-hidden="true"></i><span>${F.adult}</span></label><div class="acts"><button type="submit" class="btn wide">${F.next}</button></div></div></form>

<form id="s2" class="confirm" novalidate hidden><h2 id="s2-h" tabindex="-1">${F.confH}</h2><p>${F.confP}</p>
 <dl class="prof">${row(F.kind, "c-kind")}${row(f.name[0], "c-name")}${row(`<span id="c-goodl">${f.goodW[0]}</span>`, "c-good")}<div id="c-wishr"><dt>${f.wish[0]}</dt><dd id="c-wish"></dd></div>${row(f.msg[0], "c-msg")}${row(F.paper, "c-paper")}</dl>
 ${care(t, "care1")}
 ${ctx.mail ? `<div id="mailpart"><section class="way"><h3>${F.wayH}</h3><p class="picked"><b>${F.way[0]}</b><small>${F.way[1]}</small></p></section>
 <section class="parentbox" id="mailbox"><h3>${F.okH}</h3><ul class="plain">${F.terms.map((x) => `<li>${x}</li>`).join("")}</ul>${more(href("policy"), t.nav.policy)}
  <label class="agree"><input type="checkbox" id="agree"><i class="tick" aria-hidden="true"></i><span>${F.ok}</span></label></section></div>` : ""}
 <div class="acts"><button type="submit" class="btn wide" id="post">${F.post}</button><button type="button" class="btn ghost" id="fix">${F.fix}</button></div></form>

<section id="s3" hidden><h2 id="s3-h" tabindex="-1">${P.done}</h2>${care(t, "care2")}
 ${ctx.mail ? `<section class="parentbox sendbox" id="sendbox" hidden><h3>${F.sendH}</h3><p>${F.sendP}</p><div class="acts"><a class="btn wide" id="send" href="#sendbox">${F.sendGo}</a></div>
  <details class="qa"><summary>${F.sendAlt}</summary><div class="answer"><p>${F.sendAltP}</p><p><b id="send-to"></b></p><div class="acts"><button type="button" class="btn ghost" data-copy="to">${F.cTo}</button><button type="button" class="btn ghost" data-copy="subject">${F.cSub}</button><button type="button" class="btn ghost" data-copy="body">${F.cBody}</button></div></div></details><p class="hint" id="send-m" role="status"></p></section>` : ""}
 <div class="slip" id="slip"><div class="slip-h"><h3>${P.h}</h3><p>${t.siteB}</p></div><dl>${row(P.no, "r-no")}${row(P.at, "r-at")}${row(P.subj, "r-kind")}${row(P.from, "r-from")}${row(P.by, "r-by")}${row(P.eta, "r-eta")}<div><dt>${P.dept}</dt><dd>${P.deptV}</dd></div></dl>${art.dateStamp(P.stamp, P.office)}</div>
 <p>${P.note} <span id="r-note"></span></p><div class="acts"><a class="btn" id="go-status" href="${href("status")}">${P.go}</a><button type="button" class="btn ghost" id="save-slip">${P.save}</button><button type="button" class="btn ghost" id="again">${P.again}</button></div><p class="hint" id="hint" role="status"></p></section>
</div></div>
<div class="wrap">${inquiry(ctx, "letter")}</div>
<dialog class="mail" id="flight" aria-label="${esc(T.sent)}"><div class="flight"><div class="fl-env" aria-hidden="true"><i class="fl-letter"></i><i class="fl-front"></i><i class="fl-flap"></i></div><p>${T.sent}</p></div></dialog>`;
  },

  status(ctx) {
    const { t, href } = ctx, S = t.status2;
    return `${pageHead(ctx, "status", S.h, S.lead)}${twoCol(ctx, "status", `
<section id="none" hidden><p class="lead">${S.none}</p><p><a class="btn" href="${href("letter")}">${S.noneGo}</a></p></section>
<div id="letters" aria-live="polite"></div>
<section class="findbox"><h2>${S.findL}</h2><form id="find" class="inline"><label class="sr" for="find-no">${t.slip.no}</label><input type="text" id="find-no" placeholder="${S.findPh}" autocomplete="off" maxlength="16" autocapitalize="characters" spellcheck="false"><button class="btn" type="submit">${S.findGo}</button></form><p class="hint" id="find-m" role="status"></p></section>
<p class="fine">${S.keep}</p>`)}${mailBox(t)}
<dialog class="ask" id="del" aria-labelledby="del-h" tabindex="-1"><h2 id="del-h">${S.del}</h2><p>${S.delQ}</p><div class="acts"><button type="button" class="btn" id="del-y">${S.delYes}</button><button type="button" class="btn ghost" id="del-n">${S.delNo}</button></div></dialog><template id="care-t">${care(t, "care-x").replace(" hidden", "")}</template>`;
  },

  news(ctx) {
    const { t } = ctx, N = t.news;
    return `${pageHead(ctx, "news", N.h, N.lead)}${twoCol(ctx, "news", `<fieldset class="filter jsonly"><legend>${N.cat}</legend>${[["", N.all], ...Object.entries(N.cats)].map(([k, l], i) => `<label><input type="radio" name="cat" value="${k}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</fieldset><ul class="newsl">${N.items.map((n) => newsRow(ctx, n)).join("")}</ul>`)}`;
  },

  article(ctx, n, i) {
    const { t } = ctx, N = t.news, no = N.items.length - i, [older, newer] = [N.items[i + 1], N.items[i - 1]];
    const team = t.dept[n.by || { alert: "home", run: "tracker", mail: "letter", shop: "home", deer: "reindeer" }[n.c]];
    const meta = `<dl class="pmeta"><div><dt>${t.ui.updated}</dt><dd><time datetime="${n.from}">${n.d}</time></dd></div><div><dt>${t.ui.dept}</dt><dd>${team}</dd></div><div><dt>${N.cat}</dt><dd>${N.cats[n.c]}</dd></div><div><dd>${N.num.replace("{n}", no)}</dd></div></dl>`;
    return `${pageHead(ctx, "article", n.h, "", "", meta)}${twoCol(ctx, "article", `<div class="soon" data-until="${n.from}" hidden><p class="lead">${N.soon}</p></div><article class="art" data-from="${n.from}">${n.p.map((p) => `<p>${p}</p>`).join("")}${n.table ? `<table class="plain-t"><thead><tr>${(n.th || [t.tracker.th[0], t.tracker.th[2]]).map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${n.table.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("")}</tbody></table>` : ""}${n.to ? more(ctx.href(n.to) + (n.hash || ""), t.readMore[n.to] || t.nav[n.to]) : ""}</article>
<nav class="pager" aria-label="${N.h}">${older ? `<a href="${ctx.article(older.id)}"><small>${N.prev}</small><span>${older.h}</span></a>` : "<span></span>"}${newer ? `<a data-from="${newer.from}" href="${ctx.article(newer.id)}"><small>${N.next}</small><span>${newer.h}</span></a>` : ""}</nav>${more(ctx.href("news"), N.back)}`, "", team)}`;
  },

  about(ctx) {
    const { t } = ctx, A = t.about, id = ["overview", "message", "duties", "org", "history", "year", "world"], dl = (l) => `<dl class="prof">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
    const toc = `<nav class="toc" aria-label="${A.h}"><ul>${A.toc.map((x, i) => `<li><a href="#${id[i]}"><span>${x}</span></a></li>`).join("")}</ul></nav>`;
    return `${pageHead(ctx, "about", A.h, A.lead)}${twoCol(ctx, "about", `
<section id="overview"><h2>${A.ovH}</h2>${dl(A.ov)}</section>
<section id="message"><h2>${A.helloH}</h2><div class="hello"><div class="frame">${art.santa(A.alt)}</div><div>${A.hello.map((p) => `<p>${p}</p>`).join("")}<p class="signed">${A.sign}</p></div></div><h3 class="sub">${A.profH}</h3>${dl(A.prof)}</section>
<section id="duties"><h2>${A.dutyH}</h2><p>${A.dutyP}</p><ol class="duty">${A.duty.map((x) => `<li>${x}</li>`).join("")}</ol></section>
<section id="org"><h2>${A.orgH}</h2><p>${A.orgP}</p><div class="org"><div class="org-in"><p class="org-top">${A.top.map((x) => `<span>${x}</span>`).join(" ")}</p><ul>${A.org.map(([d, l]) => `<li><h3>${d}</h3><ul>${l.map(([a, b]) => `<li><p><b>${a}</b><span>${b}</span></p></li>`).join("")}</ul></li>`).join("")}</ul></div></div></section>
<section id="history"><h2>${A.histH}</h2><p>${A.histP}</p><dl class="prof hist">${A.hist.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>
<section id="year"><h2>${A.yearH}</h2><p>${A.yearP}</p><ol class="year">${A.year.map(([m, d]) => `<li><b>${m}</b><p>${d}</p></li>`).join("")}</ol></section>
<section id="world"><h2>${A.worldH}</h2><p>${A.worldP}</p><dl class="world">${A.world.map(([c, n, d]) => `<div><dt><small>${c}</small>${n}</dt><dd>${d}</dd></div>`).join("")}</dl></section>`, toc)}`;
  },

  reindeer(ctx) {
    const { t } = ctx, D = t.deer;
    const card = (d) => `<article class="who" id="${d.id}">${art.reindeer(LOOK[d.id], d.n)}<div><h3>${d.n}</h3><p>${d.p}</p><dl><div><dt>${D.role}</dt><dd>${d.r}</dd></div><div><dt>${D.like}</dt><dd>${d.l}</dd></div><div><dt>${D.weak}</dt><dd>${d.w}</dd></div></dl></div></article>`;
    return `${pageHead(ctx, "reindeer", D.h, D.lead)}
<section class="band team"><div class="wrap">${D.rows.map((r, i) => `<section class="pair" aria-labelledby="r${i}"><h2 id="r${i}">${r}</h2><div>${card(D.list[i * 2])}${card(D.list[i * 2 + 1])}</div></section>`).join("")}<p class="fine">${D.nameNote}</p></div>${art.firs()}</section>
<section class="band forest"><div class="wrap"><h2>${D.factH}</h2><dl class="why">${D.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>`;
  },

  data(ctx) {
    const { t, root } = ctx, D = t.data, L = t.lang, s = stats(YEAR), nf = (n) => n.toLocaleString("en-US"), off = L === "ja" ? 9 : 0;
    const hrs = s.hours(off), max = Math.max(...hrs.map((h) => h[1])), mi = hrs.findIndex((h) => h[1] === max), rmax = s.region[0][1];
    const nm = (c) => (c.pole ? D.pole : c[L]), big = (l, v, u, n = "") => `<div><dt>${l}</dt><dd><b class="num">${v}</b>${u ? `<span>${u}</span>` : ""}${n ? `<small>${n}</small>` : ""}</dd></div>`;
    const tbl = (h, rows) => `<details class="as-table"><summary>${D.table}</summary><table class="plain-t"><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("")}</tbody></table></details>`;
    const hl = (h) => (L === "ja" ? `${h}時` : `${String(h).padStart(2, "0")}:00`);
    return `${pageHead(ctx, "data", D.h, D.lead)}${twoCol(ctx, "data", `
<section><h2>${D.sumH}</h2><dl class="bigs">${big(D.stops, s.n, D.stopsU)}${big(D.zones, s.zones, D.zonesU)}${big(D.dist, nf(s.dist), D.distU, D.distN.replace("{x}", s.around))}${big(D.time, s.h, D.timeU, D.timeN.replace("{v}", nf(s.v)))}</dl></section>
<section><h2>${D.areaH}</h2><ul class="bars">${s.region.map(([k, n]) => `<li data-tip="${esc(D.regions[k])} ${n}${D.unit}"><span>${D.regions[k]}</span><i style="width:${((n / rmax) * 100).toFixed(1)}%"></i><b>${n}</b></li>`).join("")}</ul></section>
<section><h2>${D.hourH}</h2><p>${D.hourP.replace("{h}", hrs[mi][0]).replace("{n}", max)}</p><div class="cols" role="img" aria-label="${esc(D.hourH)}">${hrs.map(([h, n], i) => `<div data-tip="${hl(h)} ${n}${D.unit}"><b>${i === mi ? n : ""}</b><i style="height:${((n / max) * 100).toFixed(1)}%"></i><span>${i % 3 ? "" : h}</span></div>`).join("")}</div>${tbl([D.hourH, D.stops], hrs.map(([h, n]) => [hl(h), n]))}</section>
<section><h2>${D.extH}</h2><dl class="prof">${["first", "last", "north", "south"].map((k) => `<div><dt>${D.ext[k]}</dt><dd>${s[k][L]}${s[k][L] === s[k][L === "ja" ? "areaJa" : "areaEn"] ? "" : L === "ja" ? `（${s[k].areaJa}）` : `, ${s[k].areaEn}`}</dd></div>`).join("")}<div><dt>${D.ext.leg}</dt><dd>${D.legV.replace("{a}", nm(s.leg.a)).replace("{b}", nm(s.leg.b)).replace("{n}", nf(Math.round(s.leg.n)))}</dd></div></dl></section>
<section><h2>${D.csvH}</h2><p>${D.csvP}</p><ul class="sets">${datasets(t, YEAR).map((s) => `<li><div><h3>${s.h}</h3><p>${s.d}</p><p class="fine">${s.name}<span class="cnt">${D.rows.replace("{n}", s.n)}</span></p></div>${ctx.preview ? "" : `<a class="btn ghost" href="${root}${s.path}" download="${s.name}">${D.dl}<span class="sr"> ${s.h}</span></a>`}</li>`).join("")}</ul></section>
<section><h2>${D.howH}</h2><p>${D.how}</p></section>`)}`;
  },

  faq(ctx) {
    const { t } = ctx, F = t.faq; let i = 0;
    return `${pageHead(ctx, "faq", F.h, F.lead)}${twoCol(ctx, "faq", `<div class="search"><label for="fq">${F.search}</label><input type="search" id="fq" placeholder="${F.searchPh}" autocomplete="off"></div><p class="found" id="ffound" role="status"></p>${F.groups.map((g) => `<section class="qgroup"><h2>${g.h}</h2>${g.q.map((q) => qa(ctx, q, i++)).join("")}</section>`).join("")}`)}`;
  },

  search(ctx) {
    const { t } = ctx, S = t.search;
    return `${pageHead(ctx, "search", S.h, S.lead)}${twoCol(ctx, "search", `<form id="sf" class="inline"><label class="sr" for="sq">${t.ui.search}</label><input type="search" id="sq" name="q" placeholder="${S.ph}" autocomplete="off"><button class="btn" type="submit">${t.ui.searchGo}</button></form><p class="found" id="sfound" role="status"></p><ol class="hits" id="hits"></ol><section id="hintbox"><h2>${S.hintH}</h2><ul class="hintl">${S.hints.map((h) => `<li><button type="button" class="tool" data-hint="${h}">${h}</button></li>`).join("")}</ul></section>`)}`;
  },

  menu(ctx) {
    const { t, href } = ctx, M = t.menu, U = t.ui, o = t.other;
    const set = (name, l, opts) => `<fieldset class="setrow"><legend>${l}</legend><div>${opts.map(([v, x]) => `<label><input type="radio" name="set-${name}" data-set="${name}" value="${v}"><span>${x}</span></label>`).join("")}</div></fieldset>`;
    return `${pageHead(ctx, "menu", M.h, M.lead)}<div class="wrap menu-page"><form class="inline" action="${href("search")}"><label class="sr" for="mq">${U.search}</label><input type="search" id="mq" name="q" placeholder="${U.search}" autocomplete="off"><button class="btn" type="submit">${U.searchGo}</button></form>
<nav class="groups" aria-label="${t.nav.menu}">${M.groups.map(([h, l]) => `<section><h2>${h}</h2><ul>${l.map(([k, d]) => `<li><a href="${href(k)}"><b>${t.nav[k]}</b><small>${d}</small></a></li>`).join("")}</ul></section>`).join("")}</nav>
<section class="settings jsonly"><h2>${M.setH}</h2>${set("size", U.size, [["n", U.sizeN], ["l", U.sizeL]])}${set("snow", M.snow, [["1", M.snowOn], ["0", M.snowOff]])}<div class="setrow"><p>${M.lang}</p><div><a class="tool" lang="${o.code}" hreflang="${o.code}" href="${ctx.otherHref}">${o.label}</a></div></div></section>${inquiry(ctx, "menu")}</div>`;
  },

  access(ctx) {
    const { t } = ctx, A = t.access;
    return `${pageHead(ctx, "access", A.h, A.lead)}${twoCol(ctx, "access", A.s.map(([h, ps]) => `<section><h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join("")}</section>`).join(""))}`;
  },

  policy(ctx) {
    const { t, cfg } = ctx, P = t.policy, op = cfg.operator?.[t.lang];
    return `<div>${pageHead(ctx, "policy", P.h, "")}${twoCol(ctx, "policy", `${P.s.filter(([h]) => h).map(([h, ps]) => `<section><h2>${h}</h2>${ps.filter(Boolean).map((p) => `<p>${p}</p>`).join("")}</section>`).join("")}${op || cfg.contact ? `<dl class="prof">${op ? `<div><dt>${P.op}</dt><dd>${esc(op)}</dd></div>` : ""}${cfg.contact ? `<div><dt>${P.contact}</dt><dd>${esc(cfg.contact)}</dd></div>` : ""}</dl>` : ""}<p class="fine">${P.updated}</p>`)}</div>`;
  },

  e404(ctx) {
    const E = ctx.t.e404, X = ctx.en.e404;
    return `<section class="coat phead lost"><canvas class="snow" aria-hidden="true"></canvas><div class="wrap duo"><div><h1>${E.h}</h1><p class="lead">${E.p}</p><p class="acts"><a class="btn light" href="${ctx.href("home")}">${E.home}</a><a class="btn line" href="${ctx.href("search")}">${ctx.t.nav.search}</a></p><div lang="en" class="lost-en"><p><b>${X.h}.</b> ${X.p}</p><p><a href="${ctx.root}en/${ctx.preview ? "index.html" : ""}">${X.home}</a></p></div></div><svg viewBox="-90 -60 190 110" class="lost-art" aria-hidden="true"><g filter="url(#r4)">${art.sleigh()}</g><defs><filter id="r4"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg></div></section>`;
  },
};
