// すべての絵はこのサイトのために描いたオリジナルSVG。 / Original artwork, drawn for this site.
const C = { coat: "#C2161D", deep: "#8E0E15", fur: "#FFFFFF", ink: "#1B1B27", brass: "#EDB947", brassD: "#B9821B", pine: "#1C5340", skin: "#F6CDAE", cheek: "#EE8F7E", hoof: "#2B1D18" };

export const buckle = (cls = "mark") => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="14" fill="${C.coat}"/><path d="M0 21h64v22H0z" fill="${C.ink}"/><rect x="15" y="14" width="34" height="36" rx="6" fill="none" stroke="${C.brass}" stroke-width="7"/><path d="M15 32h20" stroke="${C.brass}" stroke-width="6" stroke-linecap="round"/></svg>`;

/** そり(地図の目印) / sleigh marker, facing right */
export const sleigh = () => `
<g stroke-linecap="round" stroke-linejoin="round">
 <g id="sl-out" fill="none" stroke="#fff" stroke-width="13">
  <path d="M-58 22q2 14 18 14h52M-60-4q2 26 20 26h36q12 0 12-14M-30-18a17 17 0 1 0 1 0M-16-36l12-20M22 2q14-12 32-10l12-14M34 4l-6 20M56 2l10 20M10 0h18"/>
 </g>
 <path d="M12 0q8 4 18-2" fill="none" stroke="${C.brassD}" stroke-width="2.5"/>
 <g fill="#7A4A2C"><path d="M24 2q2-10 14-10h12l9-13q2-5 8-4l9 5q2 3-1 5l-9 1-7 16q-3 6-9 6H36q-12 0-12-6z"/></g>
 <path d="M30 6l-8 7 3 10M37 7l-3 9-7 6M52 7l8 7 8-2M56 4l12 2 5 8" fill="none" stroke="#7A4A2C" stroke-width="4"/>
 <path d="M66-24q-2-9 5-13M68-31l-6-4M70-25q3-6 9-8M75-30l1-6" fill="none" stroke="${C.ink}" stroke-width="2.6"/>
 <circle cx="70" cy="-19.500" r="1.500" fill="#fff"/><path d="M57-16l7 6" stroke="${C.brass}" stroke-width="4"/>
 <path d="M-60 24q0 12 14 12h54q8 0 8-7" fill="none" stroke="${C.brassD}" stroke-width="4"/>
 <path d="M-38 22v13M0 22v13" stroke="${C.brassD}" stroke-width="3.500"/>
 <circle cx="-34" cy="-10" r="18" fill="#8A6138"/><path d="M-42-26q8 5 15 0l-3-7h-9z" fill="#8A6138"/><path d="M-43-25q9 5 17 0" fill="none" stroke="${C.brass}" stroke-width="3"/>
 <path d="M-22 4q0-20 14-20t14 20z" fill="${C.coat}"/><path d="M4-6l10 4" stroke="${C.coat}" stroke-width="7"/>
 <circle cx="-8" cy="-22" r="9" fill="${C.skin}"/><path d="M-13-22q1 14 9 14 9 0 7-14-8 5-16 0z" fill="#fff"/>
 <path d="M-18-27q1-15 13-16 7 0 7 16z" fill="${C.coat}"/><path d="M-6-43q-11-3-15 7" fill="none" stroke="${C.coat}" stroke-width="6"/><circle cx="-22" cy="-33" r="4.500" fill="#fff" stroke="${C.ink}" stroke-width="1"/><path d="M-18-27h20" stroke="#fff" stroke-width="6"/>
 <circle cx="-3" cy="-21" r="1.400" fill="${C.ink}"/>
 <path d="M-64-8q-4 30 22 30H2q14 0 13-20-4 6-14 6h-34q-18 0-22-18-2-7-9-6-6 1-6 7 2-1 6 1z" fill="${C.ink}"/><path d="M-50 9q6 5 16 5H2" fill="none" stroke="${C.brass}" stroke-width="2.500"/>
</g>`;

/* ---------- トナカイの顔 / reindeer portraits ---------- */
const antlers = {
  tall: `M58 62C44 48 40 30 46 8M45 34C36 32 28 26 26 14M43 48C34 50 26 46 20 38`,
  wide: `M58 62C40 54 24 42 20 14M31 44C22 46 12 42 6 32M23 30C28 24 30 18 30 10`,
  curl: `M58 62C36 56 26 34 40 18 46 11 56 16 52 24M33 42C24 42 16 36 14 26`,
  fork: `M58 62C48 46 40 34 28 26M28 26L30 8M28 26L12 22M42 42C34 46 26 46 20 42`,
};
export function reindeer(o, label) {
  const { fur = "#8A5A38", light = "#E9D3B8", ant = "tall", col = C.coat, face = "plain", nose = "#2B1D18" } = o;
  const mirror = (d) => `<g><path d="${d}"/><path d="${d}" transform="translate(180 0) scale(-1 1)"/></g>`;
  const extra = {
    plain: "",
    blaze: `<path d="M90 82c-7 14-8 26-5 40h10c3-14 2-26-5-40z" fill="${light}"/>`,
    star: `<path d="M90 82l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${light}"/>`,
    fringe: `<path d="M72 74c4 12 8 16 12 20 0-7 2-11 4-15 2 8 6 12 11 15 0-9 3-14 9-20z" fill="${light}"/>`,
    mask: `<path d="M61 104c-1-12 8-20 15-16 5 3 9 5 14 5s9-2 14-5c7-4 16 4 15 16-1 9-9 13-15 11-6-3-9-5-14-5s-8 2-14 5c-6 2-14-2-15-11z" fill="${light}"/>`,
    freckle: `<g fill="${light}"><circle cx="70" cy="118" r="2.500"/><circle cx="77" cy="123" r="2.500"/><circle cx="110" cy="118" r="2.500"/><circle cx="103" cy="123" r="2.500"/><circle cx="69" cy="126" r="2"/><circle cx="111" cy="126" r="2"/></g>`,
    heart: `<path d="M90 104c-14-9-13-20-6-20 3 0 5 2 6 5 1-3 3-5 6-5 7 0 8 11-6 20z" fill="${light}"/>`,
    brows: `<path d="M66 94q8-7 15-1M99 93q8-6 15 1" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  }[face];
  return `<svg class="deer" viewBox="0 0 180 200" role="img" aria-label="${label}"><g fill="none" stroke="#D9B98C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${mirror(antlers[ant])}</g>
<path d="M54 200c0-34 4-50 14-60h44c10 10 14 26 14 60z" fill="${fur}"/><path d="M74 200c0-22 4-34 16-34s16 12 16 34z" fill="${light}"/>
<g fill="${fur}">${mirror("M62 80C44 66 28 68 24 76c4 14 20 22 38 16z")}</g><g fill="${light}">${mirror("M56 82c-10-7-19-8-24-5 4 7 13 11 24 9z")}</g>
<path d="M90 58c-24 0-34 18-33 40 1 24 9 34 11 48 2 14 10 24 22 24s20-10 22-24c2-14 10-24 11-48 1-22-9-40-33-40z" fill="${fur}"/>${extra}
<path d="M90 122c-12 0-18 9-18 24 0 14 7 22 18 22s18-8 18-22c0-15-6-24-18-24z" fill="${light}"/>
<ellipse cx="90" cy="136" rx="11" ry="8" fill="${nose}"/><path d="M90 144v8m-8 1c3 5 13 5 16 0" stroke="${C.hoof}" stroke-width="2.500" fill="none" stroke-linecap="round"/><ellipse cx="86" cy="133" rx="3" ry="1.800" fill="#fff" opacity=".7"/>
<g fill="${C.hoof}"><ellipse cx="73" cy="104" rx="5" ry="6.500"/><ellipse cx="107" cy="104" rx="5" ry="6.500"/></g><g fill="#fff"><circle cx="75" cy="101.500" r="1.800"/><circle cx="109" cy="101.500" r="1.800"/></g>
<path d="M58 176q32 20 64 0" fill="none" stroke="${col}" stroke-width="12"/><g fill="${C.brass}"><circle cx="70" cy="184" r="5.500"/><circle cx="90" cy="188" r="6.500"/><circle cx="110" cy="184" r="5.500"/></g></svg>`;
}

/** サンタの肖像 / portrait */
export const santa = (label) => `<svg class="santa" viewBox="0 0 480 560" role="img" aria-label="${label}">
<path d="M20 560c4-110 70-170 220-170s216 60 220 170z" fill="${C.coat}"/><path d="M20 560c1-30 7-56 18-78M460 560c-1-30-7-56-18-78" stroke="${C.deep}" stroke-width="6" fill="none"/>
<path d="M112 214c-6-110 50-172 134-172 96 0 128 84 126 172z" fill="${C.coat}"/>
<path d="M246 42c74-14 146 28 164 122 6 34 0 60-8 82-14-52-46-96-92-118z" fill="${C.coat}"/><path d="M310 128c46 22 78 66 92 118" stroke="${C.deep}" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="404" cy="262" r="32" fill="#fff"/><path d="M382 262a22 22 0 0 0 30 20" stroke="#DADDE6" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="240" cy="262" rx="112" ry="96" fill="${C.skin}"/><g fill="${C.skin}"><circle cx="126" cy="272" r="22"/><circle cx="354" cy="272" r="22"/></g>
<g fill="${C.cheek}" opacity=".75"><circle cx="168" cy="292" r="25"/><circle cx="312" cy="292" r="25"/></g>
<path d="M118 268c-14 20-26 56-22 92 3 26 8 40 20 58-2 14 12 32 30 34 4 20 26 34 46 28 10 16 24 26 48 26s38-10 48-26c20 6 42-8 46-28 18-2 32-20 30-34 12-18 17-32 20-58 4-36-8-72-22-92-10 26-26 40-50 44H168c-24-4-40-18-50-44z" fill="#fff"/>
<path d="M150 400c10 18 22 28 38 32M222 420c-2 24 6 42 18 56M330 400c-10 18-22 28-38 32" stroke="#DADDE6" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M214 356q26 22 52 0-4 34-26 34t-26-34z" fill="#7C1016"/>
<path d="M240 312c-20-14-56-14-78 4-14 12-30 14-40 8 6 30 42 46 74 38 22-6 36-16 44-28 8 12 22 22 44 28 32 8 68-8 74-38-10 6-26 4-40-8-22-18-58-18-78-4z" fill="#fff" stroke="#DADDE6" stroke-width="5" stroke-linejoin="round"/>
<ellipse cx="240" cy="296" rx="26" ry="21" fill="${C.cheek}"/><ellipse cx="231" cy="289" rx="7" ry="4.500" fill="#fff" opacity=".6"/>
<g stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M176 262q14-17 28 0M276 262q14-17 28 0"/></g>
<g stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"><path d="M164 236q18-18 42-8M274 228q24-10 42 8"/></g>
<g stroke="${C.brass}" stroke-width="5" fill="none"><circle cx="190" cy="266" r="28"/><circle cx="290" cy="266" r="28"/><path d="M218 264q22-9 44 0"/></g>
<path d="M100 208c-6-22 12-38 30-32 4-20 30-26 44-12 10-16 36-18 48-2 12-12 34-12 44 2 14-12 38-6 44 10 16-8 36 2 36 18 22-2 36 18 26 36-4 16-24 20-34 10-10 14-32 14-42 2-12 12-34 12-44 0-12 14-36 14-46 0-12 12-34 10-42-2-12 10-34 6-38-10-14 4-26-6-26-20z" fill="#fff"/>
<path d="M136 206q14 10 28 2M206 200q18 12 34 0M288 206q16 10 32 0" stroke="#DADDE6" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>`;

/** ページの終わりに立つ長靴 / boots at the foot of the page */
export const boots = () => `<svg class="boots" viewBox="0 0 420 300" aria-hidden="true" focusable="false">
<path d="M78 0h104v128H78zM238 0h104v128H238z" fill="${C.coat}"/><path d="M182 0v120M238 0v120" stroke="${C.deep}" stroke-width="5"/>
${[0, 160].map((x) => `<g transform="translate(${x} 0)"><path d="M82 138h96v92c0 12 8 20 6 38-1 14-8 20-20 20H46c-22 0-30-12-28-26 3-20 30-26 48-36 12-6 16-12 16-24z" fill="${C.ink}"/><path d="M20 276h164" stroke="#3C3C50" stroke-width="10"/><path d="M40 246c16-6 26-10 38-18" stroke="#3C3C50" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="82" y="176" width="96" height="16" fill="#3C3C50"/><rect x="104" y="171" width="26" height="26" rx="5" fill="none" stroke="${C.brass}" stroke-width="6"/><path d="M62 136c-6-22 10-34 24-30 6-12 24-12 30-2 8-10 24-10 32 0 8-8 26-8 32 4 16-2 26 12 20 28 2 16-14 26-26 20-8 10-24 10-32 2-8 8-24 8-32 0-8 8-24 6-30-4-10 2-18-6-18-18z" fill="#fff"/></g>`).join("")}</svg>`;

/** もみの木の並び / row of firs */
export const firs = (cls = "firs") => {
  const t = (x, h, f) => { const w = h * 0.42, y = 160; return `<path d="M${x} ${y - h}l${w * 0.5} ${h * 0.36}h${-w * 0.22}l${w * 0.44} ${h * 0.32}h${-w * 0.24}l${w * 0.44} ${h * 0.32}H${x - w * 0.92}l${w * 0.44} ${-h * 0.32}h${-w * 0.24}l${w * 0.44} ${-h * 0.32}h${-w * 0.22}z" fill="${f}"/>`; };
  // 根元にかけて地面と同じ色へ近づけ、下の緑の帯との境目が見えないようにする / fades into the band below
  const G = "#1C5340", fade = (id, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="140"><stop stop-color="${c}"/><stop offset="1" stop-color="${G}"/></linearGradient>`;
  const hs = [92, 128, 74, 110, 146, 84, 118, 66, 136, 98, 78, 124, 104, 140, 70, 114, 90, 132, 80, 108, 122, 76];
  let s = `<defs>${fade("fir-a", "#3B7A63")}${fade("fir-b", "#123B2D")}</defs>`;
  hs.forEach((h, i) => (s += t(30 + i * 66, h, `url(#${i % 3 ? "fir-b" : "fir-a"})`)));
  s += `<path d="M0 161v-5h1440v5z" fill="${G}"/>`;
  return `<svg class="${cls}" viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${s}</svg>`;
};

/** 封筒 / envelope with letter */
export const envelope = () => `<svg class="env" viewBox="0 0 520 420" aria-hidden="true" focusable="false">
<g transform="rotate(-5 260 210)"><path d="M70 170h380v210H70z" fill="#E7E0D2"/><path d="M70 170L260 60l190 110z" fill="#D8CFBE"/>
<rect x="104" y="40" width="312" height="300" rx="4" fill="#fff"/><path d="M104 40h312v34H104z" fill="${C.coat}"/><path d="M104 54h312" stroke="${C.ink}" stroke-width="10"/><rect x="246" y="44" width="28" height="20" rx="4" fill="none" stroke="${C.brass}" stroke-width="5"/>
<path d="M136 112h120M136 146h248M136 178h232M136 210h200" stroke="#C9C5D4" stroke-width="7" stroke-linecap="round"/>
<path d="M70 170l190 124 190-124v210H70z" fill="#F4EEE2"/><path d="M70 380l152-112M450 380L298 268" stroke="#D8CFBE" stroke-width="5"/><path d="M70 170l190 124 190-124" fill="none" stroke="#D8CFBE" stroke-width="5"/>
<circle cx="260" cy="296" r="34" fill="${C.coat}"/><path d="M243 286h34v20h-34z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M243 296h18" stroke="#fff" stroke-width="5"/></g></svg>`;

/** 小さな道具の絵(したくリスト) / checklist icons */
export const icons = {
  stocking: `<path d="M20 10h22v26c0 5 3 7 8 10 6 4 6 14-3 16-8 2-24-2-26-12-1-6-1-24-1-40z" fill="${C.coat}"/><path d="M16 6h30v12H16z" fill="#fff" stroke="${C.ink}" stroke-width="2"/><path d="M42 58c6-1 11-3 10-9" stroke="#fff" stroke-width="4" fill="none"/>`,
  snack: `<path d="M34 18h22l-3 38H37z" fill="#fff" stroke="${C.ink}" stroke-width="2.500"/><path d="M36 30h18" stroke="${C.ink}" stroke-width="2.500"/><circle cx="20" cy="42" r="15" fill="#C98B4B"/><g fill="#5B3621"><circle cx="15" cy="37" r="2.800"/><circle cx="25" cy="39" r="2.800"/><circle cx="18" cy="48" r="2.800"/><circle cx="26" cy="49" r="2.200"/></g>`,
  carrot: `<path d="M44 22c6 6 0 14-8 20S14 58 8 56s8-20 14-28 16-12 22-6z" fill="#EF7D22"/><path d="M42 24c2-8 8-14 14-16-1 6-4 12-10 16 6-3 12-3 16-1-5 5-12 6-18 4z" fill="${C.pine}"/><path d="M26 32l6 6M18 42l5 5" stroke="#B9560F" stroke-width="2.500" stroke-linecap="round"/>`,
  brush: `<path d="M10 54L42 22" stroke="${C.coat}" stroke-width="8" stroke-linecap="round"/><path d="M38 26l14-14" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M36 14l10-10M41 19L51 9" stroke="#8FB7D8" stroke-width="5"/><circle cx="20" cy="18" r="5" fill="none" stroke="#8FB7D8" stroke-width="2.500"/><circle cx="11" cy="28" r="3" fill="none" stroke="#8FB7D8" stroke-width="2.500"/>`,
  fire: `<path d="M24 30h16v26H24z" fill="#fff" stroke="${C.ink}" stroke-width="2.500"/><path d="M32 30v-6" stroke="${C.ink}" stroke-width="2.500"/><path d="M32 6c7 7 8 11 6 15-2 4-10 4-12 0-2-4 1-8 6-15z" fill="${C.brass}" stroke="${C.brassD}" stroke-width="2"/><path d="M18 58h28" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M10 10l44 44" stroke="${C.coat}" stroke-width="5" stroke-linecap="round"/>`,
  bed: `<path d="M6 16v42M58 34v24M6 48h52" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M10 32h46v14H10z" fill="${C.coat}"/><rect x="10" y="24" width="16" height="12" rx="4" fill="#fff" stroke="${C.ink}" stroke-width="2.500"/><path d="M40 6h10L40 16h10" stroke="${C.brassD}" stroke-width="3.500" fill="none" stroke-linejoin="round"/>`,
};
export const icon = (k) => `<svg class="ico" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${icons[k]}</svg>`;

export const ui = (k) => `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${{
  home: `<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>`,
  map: `<path d="M12 21.500C8.500 17.800 5 14 5 10a7 7 0 0 1 14 0c0 4-3.500 7.800-7 11.500z"/><circle cx="12" cy="10" r="2.500"/>`,
  time: `<circle cx="12" cy="12" r="9"/><path d="M12 12V6.500M12 12l4 2.500"/>`,
  pen: `<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>`,
  ask: `<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.500M12 17h.01"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  mail: `<path d="M4 9l8-5 8 5v11H4zM4 9l8 6 8-6"/>`,
  bed: `<path d="M3 6v13M21 13v6M3 16h18M3 12h14a4 4 0 0 1 4 4"/><circle cx="7.5" cy="9" r="1.6"/>`,
  bag: `<path d="M5 8h14v12H5zM9 8V5h6v3M5 13h14"/>`,
  bar: `<path d="M4 20h16M7 20v-6M12 20V6M17 20v-9"/>`,
  alert: `<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18"/>`,
}[k]}</svg>`;

/** 受付の日付印。日付と場所は画面側で入れる / round date stamp */
export const dateStamp = (top, bottom) => `<svg class="stamp" viewBox="0 0 160 160" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor"><circle cx="80" cy="80" r="74" stroke-width="5"/><path d="M12 58h136M12 102h136" stroke-width="3.5"/></g><g fill="currentColor" text-anchor="middle" font-weight="700"><text x="80" y="46" font-size="${top.length > 4 ? 16 : 25}">${top}</text><text x="80" y="90" font-size="28" class="stamp-d">26.12.24</text><text x="80" y="126" font-size="${bottom.length > 8 ? 12 : 17}">${bottom}</text></g></svg>`;
