import { phrases } from "./phrase.js";
// 便せんを描く(画像保存と印刷に使う) / draws letters on canvas for saving and printing
const W = 1240, H = 1754, F = '"BIZ UD Letter","BIZ UD","Public Sans","Hiragino Sans","Noto Sans JP",sans-serif';
const C = { coat: "#C2161D", ink: "#1B1B27", brass: "#EDB947", pine: "#1C5340", pine2: "#236149", text: "#22181A" };
const ja = document.documentElement.lang === "ja";

const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
function buckle(g, x, y, s) {
  g.strokeStyle = C.brass; g.lineWidth = s * 0.13; g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * 0.14); g.stroke();
  g.lineCap = "round"; g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x + s * 0.12, y); g.stroke();
}
function fir(g, x, y, h, c) {
  g.fillStyle = c; g.beginPath(); const w = h * 0.3;
  [[0, 1, 0.52, 0.64], [0, 0.78, 0.76, 0.32], [0, 0.5, 1, 0]].forEach(([, t, k, b]) => { g.moveTo(x, y - h * t); g.lineTo(x + w * k, y - h * b); g.lineTo(x - w * k, y - h * b); g.closePath(); }); g.fill();
}
function fur(g, y, down) {
  g.fillStyle = "#fff"; g.beginPath(); let x = -10, i = 0;
  while (x < W + 60) { const r = 30 + rnd(++i) * 16; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); x += r * 1.35; } g.fill();
}
const PAPER = {
  coat(g) {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.fillStyle = C.coat; g.fillRect(0, 0, W, 214); g.fillRect(0, H - 120, W, 120);
    g.fillStyle = C.ink; g.fillRect(0, 62, W, 74); buckle(g, W / 2, 99, 112); fur(g, 222); fur(g, H - 124);
    return { x: 130, y: 330, w: W - 260, h: H - 330 - 210, line: "#EBD3D3", accent: C.coat, mark: C.coat, my: 372 };
  },
  night(g) {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.fillStyle = C.ink; g.fillRect(0, 0, W, 300);
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.4 + rnd(i) * 0.6; g.fillStyle = i % 9 ? "#fff" : C.brass; g.beginPath(); g.arc(rnd(i + 5) * W, rnd(i + 90) * 230, 2 + rnd(i + 33) * 5, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = C.brass; g.beginPath(); g.arc(1040, 92, 46, 0, 7); g.fill();
    g.fillStyle = C.coat; g.fillRect(196, 176, 120, 90); g.beginPath(); g.moveTo(176, 184); g.lineTo(256, 112); g.lineTo(336, 184); g.fill(); g.fillRect(284, 108, 24, 50); g.fillStyle = C.brass; g.fillRect(236, 204, 40, 40);
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(0, 262); g.bezierCurveTo(300, 200, 520, 330, 820, 252); g.bezierCurveTo(980, 210, 1120, 236, W, 262); g.lineTo(W, 320); g.lineTo(0, 320); g.fill();
    g.fillStyle = C.ink; g.fillRect(0, H - 46, W, 46);
    return { x: 130, y: 372, w: W - 260, h: H - 372 - 120, line: "#D7DAE6", accent: C.ink, mark: C.ink, my: 412 };
  },
  forest(g) {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.fillStyle = C.pine; g.fillRect(0, 0, W, 54); g.fillRect(0, H - 60, W, 60);
    for (let i = 0; i < 24; i++) fir(g, i * 54 + 8, H - 50, 90 + rnd(i + 3) * 130, i % 3 ? "#174837" : C.pine2);
    for (let i = 0; i < 40; i++) { g.fillStyle = "#CFE0D8"; g.beginPath(); g.arc(rnd(i + 11) * W, H - 60 - rnd(i + 70) * 260 - 150, 3 + rnd(i) * 5, 0, 7); g.globalAlpha = 0.7; g.fill(); } g.globalAlpha = 1;
    for (let i = 0; i < 24; i++) fir(g, i * 54 + 34, H - 40, 60 + rnd(i + 53) * 80, C.pine);
    return { x: 130, y: 170, w: W - 260, h: H - 170 - 330, line: "#CFE0D8", accent: C.pine, mark: C.pine, my: 212 };
  },
};
function stamp(g, y, c, label, date) {
  g.save(); g.translate(W - 226, y); g.rotate(-0.16); g.strokeStyle = c; g.fillStyle = c; g.globalAlpha = 0.85; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 72, 0, 7); g.stroke();
  g.textAlign = "center"; let fs = 32; do g.font = `400 ${fs}px ${F}`; while (g.measureText(label).width > 116 && --fs > 11); g.fillText(label, 0, -20); fs = 24; do g.font = `400 ${fs}px ${F}`; while (g.measureText(date).width > 118 && --fs > 11); g.fillText(date, 0, 10);
  g.strokeRect(-20, 26, 40, 28); g.beginPath(); g.moveTo(-20, 40); g.lineTo(4, 40); g.stroke(); g.restore();
}
const NOSTART = "、。,.!?!?)」』】ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ…・:", NOEND = "「『(【";
function wrap(g, text, w) {
  const out = [];
  for (const para of String(text).split("\n")) {
    const bits = ja ? phrases(para).flatMap((p) => (g.measureText(p).width > w ? [...p] : [p])) : para.match(/[A-Za-z0-9\u00c0-\u024f'’“”".,!?;:()&-]+\s*|[\s\S]/gu) || [""]; if (!bits.length) bits.push(""); let line = "";
    for (let b of bits) {
      while (g.measureText(b).width > w && b.length > 1) { let k = b.length; while (k > 1 && g.measureText(line + b.slice(0, k)).width > w) k--; out.push(line + b.slice(0, k)); line = ""; b = b.slice(k); }
      if (line && g.measureText((line + b).trimEnd()).width > w && !NOSTART.includes(b[0])) {
        let carry = ""; while (line && NOEND.includes(line.at(-1))) { carry = line.at(-1) + carry; line = line.slice(0, -1); }
        out.push(line.trimEnd()); line = carry + b.trimStart();
      } else line += b;
    }
    out.push(line);
  }
  return out;
}
/** blocks: {t:"title"|"label"|"body"|"sign", s} */
export function draw(cv, paper, blocks, mark) {
  const g = cv.getContext("2d"), box = PAPER[paper](g); let size = 50, lines;
  const lay = () => {
    lines = []; const lh = size * 1.75;
    for (const b of blocks) {
      const fs = b.t === "title" ? size * 1.25 : b.t === "label" ? size * 0.62 : b.t === "ps" ? size * 0.86 : size;
      g.font = `400 ${fs}px ${F}`;
      const first = lines.length === 0, w = first ? box.w - 210 : box.w;
      if (b.gap) lines.push({ s: "", h: lh * b.gap });
      wrap(g, b.s, w).forEach((s) => lines.push({ s, fs, t: b.t, dim: b.dim, h: b.t === "label" ? lh * 0.72 : s === "" ? lh * 0.62 : b.t === "ps" ? lh * 0.86 : lh }));
      // 1行目の下に消印が来るので、本文はその下から始める / start the body below the postmark
      if (b.t === "title" && mark) { const used = lines.reduce((a, l) => a + l.h, 0), need = box.my + 88 - box.y; if (used < need) lines.push({ s: "", h: need - used }); }
    }
    return lines.reduce((a, l) => a + l.h, 0);
  };
  while (lay() > box.h && size > 24) size -= 2;
  let y = box.y; g.textBaseline = "alphabetic";
  for (const l of lines) {
    y += l.h; if (y > box.y + box.h + 30) break; if (l.s === "") continue;
    g.font = `400 ${l.fs}px ${F}`; g.textAlign = l.t === "sign" ? "right" : "left"; g.fillStyle = l.t === "label" || l.t === "ps" ? box.accent : C.text; g.globalAlpha = l.dim ? 0.45 : 1;
    if (l.t === "body" || l.t === "blank") { g.save(); g.globalAlpha = 1; g.strokeStyle = box.line; g.lineWidth = 2; g.beginPath(); g.moveTo(box.x, y + size * 0.36); g.lineTo(box.x + box.w, y + size * 0.36); g.stroke(); g.restore(); }
    g.fillText(l.s, l.t === "sign" ? box.x + box.w : box.x, y); g.globalAlpha = 1;
  }
  g.textAlign = "left";
  if (mark) stamp(g, box.my, box.mark, mark.label, mark.date);
}
/** 必要な文字のフォントを読みこんでから描く / load the needed glyphs, then draw */
export async function ready(text) { try { await document.fonts.load(`400 40px "BIZ UD Letter"`, text + "0123456789"); } catch {} }

/** 受付票を画像にする / draws the receipt as a picture */
export function drawSlip(cv, head, office, rows, mark) {
  const g = cv.getContext("2d"), w = cv.width; g.fillStyle = "#fff"; g.fillRect(0, 0, w, cv.height);
  g.fillStyle = C.coat; g.fillRect(0, 0, w, 40); g.fillStyle = C.ink; g.fillRect(0, 14, w, 14);
  g.fillStyle = C.text; g.textAlign = "left"; g.font = `400 58px ${F}`; g.fillText(head, 80, 150); g.font = `400 30px ${F}`; g.textAlign = "right"; g.fillText(office, w - 80, 146);
  let y = 200; g.lineWidth = 2; const line = () => { g.strokeStyle = "#B9AFAF"; g.beginPath(); g.moveTo(80, y); g.lineTo(w - 80, y); g.stroke(); }; line();
  for (const [a, b] of rows) {
    g.textAlign = "left"; g.fillStyle = C.coat; g.font = `400 28px ${F}`; g.fillText(a, 96, y + 56); g.fillStyle = C.text; g.font = `400 36px ${F}`;
    wrap(g, b, w - 80 - 380).forEach((s, i) => { g.fillText(s, 360, y + 58 + i * 50); if (i) y += 50; }); y += 92; line();
  }
  stamp(g, cv.height - 130, C.coat, mark.label, mark.date);
}

const preview = document.documentElement.hasAttribute("data-preview");
export async function save(cv, name, hint, note) {
  if (preview) return void (hint.innerHTML = ja ? phrases(note).join("<wbr>") : note);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png")), file = new File([blob], name, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export async function print(cv, hint, note) {
  if (preview) return void (hint.innerHTML = ja ? phrases(note).join("<wbr>") : note);
  document.getElementById("printout")?.remove(); const im = new Image(); im.id = "printout"; im.alt = ""; im.src = cv.toDataURL("image/png"); document.body.append(im); try { await im.decode(); } catch {} window.print();
}
