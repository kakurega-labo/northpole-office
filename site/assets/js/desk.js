// 手紙の控えを、この端末にだけ保存する / keeps sent letters on this device only
const KEY = "santa.letters";
export const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const put = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 12))); return true; } catch { return false; } };
export const add = (e) => put([e, ...all()]);
export const update = (no, o) => put(all().map((e) => (e.no === no ? { ...e, ...o } : e)));
export const remove = (no) => put(all().filter((e) => e.no !== no));
/** 届いていて、まだ開いていない返事 / replies that have arrived and are unopened */
export const waiting = (t) => all().filter((e) => t >= e.plan.ready && !e.seen);
