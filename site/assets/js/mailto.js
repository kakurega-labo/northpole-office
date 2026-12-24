// 手紙をメールで送るための、宛先、件名、本文を作る / builds the email that carries the letter
import { T, plain, fill } from "./main.js";

const M = T.mail;
export const address = () => { try { return atob(M.to); } catch { return ""; } }; // 宛先は自動収集されにくいよう、変換して置いてある
export function letterMail(e) {
  const wish = e.kind === "wish", w = (k) => plain(M[k]), rows = [[w("bodyName"), e.name], [w(wish ? "bodyGoodW" : "bodyGoodT"), e.good], ...(wish ? [[w("bodyWish"), e.wishes.join(e.lang === "ja" ? "、" : ", ")]] : []), [w("bodyMsg"), e.msg]].filter((r) => r[1]);
  const box = (l) => (e.lang === "ja" ? `【${l}】` : `${l}:`);
  return { to: address(), subject: fill(w("subject"), { no: e.no }), body: [w("bodyHead"), ...rows.map(([l, v]) => `${box(l)}\n${v}`), `${box(w("bodyNo"))}\n${e.no}\n\n${w("bodyAdult")}`].join("\n\n") };
}
export const mailto = (m) => `mailto:${m.to}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body.replace(/\n/g, "\r\n"))}`;
