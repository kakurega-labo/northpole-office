// サンタクロースの返信文を組み立てる。受付状況のページで使う。
// Composes the replies shown on the tracking page.
import { status, trip, byId, MIN } from "./santa.js";

/* ---------- 受付番号と処理予定 / receipt number and schedule ---------- */
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** 例: 24-2107-0483(日-時刻-番号) */
export function receiptNo(t, off, rnd = Math.random()) {
  const d = new Date(t + off * 3600e3), p = (n, k = 2) => String(n).padStart(k, "0");
  return `${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}-${[0, 1, 2, 3].map((i) => "BCDFGHJKLMNPQRSTVWXZ"[Math.floor(rnd * 20 ** (i + 1)) % 20]).join("")}`; // 数字だけだと、スマホが電話番号と間違えてリンクにする
}
/** 受付からお返事までの予定。飛行中は、立ち寄り先に着いたところで返事を書く */
export function plan(t, no) {
  const st = status(t), seed = hash(no);
  let ready = 0, place = "pole", via = null;
  if (st.phase === "flying") {
    const next = st.tr.stops.find((s) => s.at >= t + 9 * MIN);
    if (next && next.at - t <= 42 * MIN) { ready = next.at + MIN; place = next.id; } else { ready = t + 24 * MIN; place = "air"; }
    via = st.prev?.id || "pole";
  } else ready = t + (17 + (seed % 9)) * MIN;
  const w = ready - t;
  return { at: t, sort: t + Math.round(w * 0.14), load: t + Math.round(w * 0.36), read: t + Math.round(w * 0.68), ready, place, via, phase: st.phase };
}

/* ---------- 内容の見分け / reading the letter ---------- */
const TOPIC = {
  health: /健康|元気|病気|回復|手術|退院|家族|平穏|平和|無事|health|recover|surgery|family|peace|safe/i,
  rest: /休み|休暇|連休|有給|睡眠|眠り|寝たい|休息|ゆっくり|時間|holiday|day off|weekend|sleep|rest|time off|break/i,
  money: /お金|宝くじ|ボーナス|賞与|給料|昇給|年収|貯金|投資|money|lottery|bonus|raise|salary|savings/i,
  work: /仕事|転職|昇進|内定|就職|独立|開業|人員|予算|定時|残業|job|promotion|career|business|budget/i,
  love: /恋人|結婚|彼女|彼氏|出会い|パートナー|婚|girlfriend|boyfriend|partner|marriage|\blove\b|\bdate\b/i,
  pet: /犬|猫|いぬ|ねこ|ペット|puppy|kitten|\bdog\b|\bcat\b|\bpet\b/i,
  travel: /旅行|温泉|航空券|海外|ホテル|travel|trip|hot spring|flight|hotel/i,
  gear: /カメラ|パソコン|\bPC\b|スマホ|iPhone|イヤホン|時計|家電|掃除機|冷蔵庫|洗濯機|テレビ|タブレット|camera|laptop|computer|phone|headphones|\bwatch\b|appliance|vacuum|tv\b/i,
  game: /ゲーム|スイッチ|switch|プレステ|フィギュア|カード|パズル|game|console|puzzle/i,
  book: /(^|[^日基見])本(?![当気州社部棚物人])|漫画|小説|図鑑|雑誌|\bbooks?\b|novel|comic/i,
  food: /肉|寿司|ケーキ|酒|ワイン|ビール|チョコ|コーヒー|紅茶|菓子|おせち|餅|もち米|みかん|果物|ラーメン|らーめん|カレー|うなぎ|かに鍋|カニ|料理|ごはん|ご飯|アイス|スイーツ|steak|sushi|cake|wine|beer|whisky|chocolate|coffee/i,
  wear: /服|靴|マフラー|手袋|コート|鞄|バッグ|財布|帽子|scarf|shoes|gloves|coat|\bbag\b|wallet|hat/i,
  car: /(^|[^電列汽風])車(?!椅子)|バイク|\bcar\b|motorbike/i,
  home: /家|引っ越し|こたつ|布団|枕|椅子|home|house|chair|pillow|mattress/i,
};
const EFFORT = {
  sad: /亡くな|亡くし|他界|死別|失恋|離婚|別れ|解雇|倒産|流産|闘病|入院|手術|うつ|鬱|passed away|\bdied\b|\blost my\b|divorce|break-?up|laid off|\bfired\b|miscarr|in hospital|depress/i,
  study: /勉強|資格|試験|受験|語学|英語|読書|学習|論文|study|exam|certificate|language|reading|thesis/i,
  care: /育児|子育て|介護|看病|家事|弁当|送り迎え|childcare|parenting|caring|housework|kids|children/i,
  body: /運動|筋トレ|ダイエット|禁煙|禁酒|ランニング|ジム|歩い|歩く|早起き|exercise|\bgym\b|running|\bdiet|quit smoking|walked|walking|early riser/i,
  work: /仕事|残業|転職|部署|上司|部下|納期|案件|営業|開発|起業|働|work|overtime|project|deadline|job|team|office/i,
  kind: /手伝|助け|支え|寄付|ボランティア|\bhelp(ed|ing)?\b|donat|volunteer/i,
  make: /料理|制作|執筆|絵を描|作曲|演奏|楽器|DIY|編み|を作|作った|cook|writing|draw|instrument|knit|\bbuil[dt]|\bmade\b/i,
};
const pickTopic = (map, s) => Object.keys(map).find((k) => map[k].test(s)) || "other";

/** つらい内容が書かれていないか。該当する場合は引用も外部送信もせず、相談先を案内する */
const HARD = new RegExp([
  // 日本語。活用と言い換えを含める / Japanese, with inflections
  "死にた(い|くな[るっり]|くて)", "しにたい", "死んで?(しまいたい|じゃいたい|(でも|も)いい|(だ|た)?(ほう|方)が)", "死のう(と|か)", "死ぬ(しか|つもり|ことばかり|ことを考え)",
  "消え(て(しまい|なくなり|無くなり|い(き|なくなり))|ちゃい|去り)?たい", "(い|居)なくなり(たい|たく)", "(い|居)なくなって(しまいたい|も(誰|だれ))", "自殺", "自死", "自傷", "リストカット", "リスカ", "命を(絶|断)",
  "生き(て(い|)たくな|る(のが|のに|ことが|ことに)?(つら|辛|しんど|疲れ|苦し|嫌|いや)|て(い|)る(のが|のに|意味|価値|資格))", "生きる(意味|価値|気力)", "目が覚めなければ", "目を覚ましたくな", "もう(終わりにした|終わらせた|楽になりた)",
  "殴られ", "叩かれ", "蹴られ", "虐待", "暴力を(受|ふる|振る)", "DVを", "いじめられ", "性(被害|暴力)", "(助|たす)けて(ほしい|ください|よ|。|!|！|$)",
  "kill(ing)? myself", "want(ed)? to die", "wish i (was|were) dead", "suicid", "self.?harm", "(hurt|harm|cut)(ting|ing)? myself", "end(ing)? (my life|it all)", "take my (own )?life", "(don.?t|do not) want to (live|be here|be alive|exist|wake up)", "want to (disappear|vanish)", "no reason to live", "better off without me", "can.?t go on",
  "(hits|hit|beats) me", "abus(ed|ing|es) me", "being (abused|bullied)", "(please help|help me please)",
].join("|"), "im");
export const isHard = (v) => v.hard === true || HARD.test([v.good, v.msg, ...(v.wishes || [])].join("\n"));
/** 宣伝やリンクらしい文は引用しない */
export const quotable = (s) => { s = String(s || "").replace(/\s+/g, " ").trim().replace(/[。.!!]+$/, ""); return s && s.length <= 46 && !/https?:|www\.|\.(com|net|jp|org|co)\b|[@@]|\d{4,}|LINE|telegram/i.test(s) ? s : ""; };

const JA = {
  hi: "{name} 様", sign: "北極オフィス代表 サンタクロース", ps: "追伸 ",
  where: { stop: ["{place}の屋根の上で、この手紙を書いています。", "{place}に着陸しました。トナカイの休憩中に、この手紙を書いています。", "{place}は静かな夜です。次の街へ向かう前に、この手紙を書いています。"], air: ["飛行中のそりの上で書いています。手綱は、しばらくトナカイに任せました。"], before: ["出発前の北極で、この手紙を書いています。"], home: ["北極に帰還し、長靴を脱いだところです。", "そりの片付けが終わり、暖炉の前でこの手紙を書いています。"] },
  got: { wish: ["お手紙を拝見しました。配達の合間に手紙を読む時間が、この仕事で最も好きです。", "お手紙を受け取りました。届いたお手紙は、今年もすべて自分で読んでいます。"], thanks: ["お礼のお手紙を拝見しました。配達後に読む手紙は、ココアよりも体が温まります。", "お礼のお手紙を受け取りました。読み上げたところ、全職員が手を止めて聞いていました。"] },
  good: {
    sad: "「{good}」とのこと、大変な一年だったと思います。書いて知らせてくださったことに、お礼を申し上げます。",
    study: "「{good}」とのこと、続けるだけでも大変だったと思います。私も毎年、世界の都市名を覚え直しています。忘れたら、また覚えれば済む話です。",
    care: "「{good}」とのこと、休日のない仕事です。誰も言わないかもしれないので、代わりに申し上げます。よくやっています。",
    body: "「{good}」とのこと、立派です。私は煙突の幅に合わせて生活しているため、苦労はよく分かります。",
    work: "「{good}」とのこと、お疲れさまでした。私の勤務は年に一晩ですが、残りの364日で準備をしています。目立たない日のほうが、仕事の大半です。",
    kind: "「{good}」とのこと、当オフィスの業務と同じです。人の荷物を一つ軽くするのは、贈り物を一つ届けることに相当します。",
    make: "「{good}」とのこと、製造部の職員が身を乗り出しました。手を動かす人の話は、いつ聞いても良いものです。",
    other: "「{good}」の部分は、2回読みました。手紙でなければ、知ることのできなかった話です。",
    long: "今年のことを詳しく書いてくださり、ありがとうございます。最後まで読みました。",
    none: "今年も、12月までお疲れさまでした。一年を過ごしてきたこと自体が、立派な成果です。",
  },
  goodT: { other: "「{good}」の部分は、2回読みました。その場に居合わせることができないのが、この仕事の唯一の難点です。", none: "配達の後にお礼をいただけるのは、うれしいものです。" },
  wish: {
    health: "ご要望は、荷台に積める種類のものではありません。ただ、同じ願いの手紙は毎年最も多く届きます。私も同じことを願っています。",
    rest: "休息のご要望は、大人の方からの手紙で最も多い項目です。在庫はありませんが、早く寝ることは、本オフィスが正式に推奨しています。",
    money: "金銭の取り扱いは所管外です。北極の金庫には、古いボタンしか入っていません。",
    work: "人事と予算は所管外ですが、ご要望は記録しました。来年は、努力に見合う結果が届くことを願っています。",
    love: "ご縁の配達は、担当部署がなく苦慮しています。同じ要望を書いた方の手紙を、どこかの街で読んだ気がします。",
    pet: "生き物は、上空の気温を考慮し、輸送を行っていません。迎える場合は、ご家族とよく相談してください。",
    travel: "移動の楽しさはよく分かります。一晩で{N}都市を回る身としては、1か所にゆっくり滞在する旅をお勧めします。",
    gear: "機械類は検査課の担当です。48時間の耐久試験と称して、職員が使い続けるため、なかなか戻ってきません。",
    car: "車に関するご要望ですね。そりにも屋根と暖房があればと、毎年この時期に思います。",
    game: "娯楽品は、検査課で最も希望者の多い部門です。私はいつも最初の面で終わります。",
    book: "本の選定では、最初の1ページだけ確認するつもりが、朝になっています。",
    food: "食品のご要望は、給食課が熱心に検討していました。検討の過程で一部が減った点は、お詫びします。",
    wear: "身に着けるものは、寸法の判断が難しいところです。煙突の幅なら、見ただけで分かるのですが。",
    home: "住まいに関するご要望ですね。屋根から多くの家を見てきましたが、明かりのついている家は、どこも良い家です。",
    other: "「{wish}」というご要望、確かに読みました。",
    many: "ご要望は、一つ残らず読みました。",
  },
  vow: "お約束はできない決まりですが、忘れずに覚えておきます。",
  msg: ["結びの一言も、確かに読みました。お手紙は、北極に持ち帰ります。", "結びの一言で、鼻の先まで温まりました。"],
  msgQ: "「{msg}」というお言葉は、そりの操縦席に貼っておきます。",
  end: { eve: "今夜は、どうぞ早めにお休みください。", d25: "良いクリスマスをお過ごしください。", d26: "本年の窓口は26日で終了します。良いお年をお迎えください。", other: "お体を大切になさってください。" },
  p: ["ドナーは、にんじん1本で、書き終えるまで待ってくれるそうです。", "コメットが、上空で流星を2つ見つけました。1つは、あなたの分だそうです。", "プランサーから、自分にも触れてほしいとの申し出がありました。本日も毛並みは良好です。", "ダッシャーは、書き終える前に走り出そうとしています。", "ブリッツェンは隣でいびきをかいています。", "ダンサーの働きにより、本日は一度も屋根で滑っていません。", "ヴィクセンが新しい抜け道を発見しました。地図には載せません。", "キューピッドが、手紙の仕分けを手伝うと言っています。今のところ、作業は遅れています。"],
  hard: ["お手紙を読みました。書いてくださって、ありがとうございます。", "書かれていたことは、一人で抱え続けなくてよいものです。", "今日のうちに、信頼できる人か、電話の相談窓口に話してください。このページに連絡先を載せています。匿名でも相談できます。", "あなたのことを、大切に思っています。"],
};
const EN = {
  hi: "Dear {name},", sign: "Santa Claus, Head of the North Pole Office", ps: "P.S. ",
  where: { stop: ["I am writing this on a rooftop in {place}.", "We have landed in {place}. The reindeer are resting, so I am using the time to reply.", "It is a quiet night in {place}. I am writing this before we leave for the next city."], air: ["I am writing this in flight. The reindeer have the reins for a while."], before: ["I am writing this at the North Pole, before take-off."], home: ["I am back at the North Pole and have just taken off my boots.", "The sleigh is put away and I am writing by the fire."] },
  got: { wish: ["I have read your letter. Reading letters between deliveries is the part of this job I like best.", "Your letter has reached me. I still read every one of them myself."], thanks: ["I have read your thank-you letter. After the deliveries, a letter warms me up better than cocoa.", "Your thank-you letter has reached me. I read it aloud and every member of staff stopped to listen."] },
  good: {
    sad: "You mentioned “{good}”. That must have made it a hard year. Thank you for telling me.",
    study: "You mentioned “{good}”. Keeping that up cannot have been easy. I relearn the names of the world’s cities every year. If you forget something, you simply learn it again.",
    care: "You mentioned “{good}”. That is a job without days off. In case nobody else has said so, you are doing well.",
    body: "You mentioned “{good}”. Impressive. I have to plan my own year around the width of chimneys, so I know what it takes.",
    work: "You mentioned “{good}”. That was hard work. I am on duty one night a year and spend the other 364 days preparing. Most of any job is the part nobody sees.",
    kind: "You mentioned “{good}”. That is exactly what this office does. Taking a weight off someone counts as one delivery.",
    make: "You mentioned “{good}”. The Production staff leaned in when I read that out. I always enjoy hearing from people who make things.",
    other: "I read this part twice: “{good}”. I would never have known if you had not written.",
    long: "Thank you for telling me about your year in such detail. I read it to the end.",
    none: "You have made it to December. Getting through a whole year is an achievement in itself.",
  },
  goodT: { other: "I read this part twice: “{good}”. Not being there to see it is the one drawback of my job.", none: "It is good to be thanked once the deliveries are done." },
  wish: {
    health: "What you asked for does not fit on a sleigh. It is also what people ask for most, every year. I wish for the same.",
    rest: "Rest is the most common request in letters from adults. We hold no stock, but this office officially recommends going to bed early.",
    money: "Money is outside our remit. The safe at the North Pole contains only old buttons.",
    work: "Careers and budgets are outside our remit, but your request is on file. I hope next year’s results match your effort.",
    love: "We have no department for matters of the heart, which is awkward. I do believe I read a very similar letter from someone else, in another city.",
    pet: "We do not carry animals because of the temperature at altitude. If you are thinking of taking one in, talk it over at home first.",
    travel: "I understand the appeal. Having to visit {N} cities in one night, I recommend staying in one place for a while.",
    gear: "Equipment goes through the Testing Team. They call it a 48-hour durability test. We rarely get the items back on time.",
    car: "A vehicle, then. Every year at this time I wish the sleigh had a roof and a heater.",
    game: "Games are the most sought-after assignment on the Testing Team. I never get past the first level.",
    book: "When I select books I mean to check only the first page. Then it is morning.",
    food: "Catering studied your request with great interest. I apologise for the portion that went missing during the review.",
    wear: "Sizes are the difficult part. With chimneys I can tell at a glance.",
    home: "I have seen a great many homes from above. The ones with a light on are all good ones.",
    other: "I have read your request for “{wish}”.",
    many: "I have read your requests, every one of them.",
  },
  vow: "I am not allowed to make promises, but I will remember.",
  msg: ["I read your closing words too. Your letter is coming back to the North Pole with me.", "Your last line warmed me to the tip of my nose."],
  msgQ: "I am putting the words “{msg}” up in the sleigh, next to the reins.",
  end: { eve: "Please get an early night.", d25: "I wish you a very good Christmas.", d26: "The office closes for the year on the 26th. I wish you a good New Year.", other: "Take care of yourself." },
  p: ["Donner has agreed to wait until I finish writing. The price was one carrot.", "Comet spotted two shooting stars on the way. One of them is yours, apparently.", "Prancer has asked to be mentioned. The coat is in excellent condition today.", "Dasher is trying to leave before I finish writing.", "Blitzen is snoring next to me.", "Thanks to Dancer, we have not slipped on a single roof today.", "Vixen has found a new short cut. It will not appear on the map.", "Cupid has offered to help sort the letters. So far, this has slowed things down."],
  hard: ["I have read your letter. Thank you for writing it.", "What you described is not something you have to carry alone.", "Please talk to someone you trust, or to a crisis line, today. The contact details are on this page, and you can stay anonymous.", "You matter to me."],
};
const put = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));

/** v: {kind,name,good,wishes[],msg}  p: plan()  no: 受付番号  → {hi, paras[], sign, ps} */
export function compose(v, p, no, lang, off = 9) {
  const B = lang === "ja" ? JA : EN, seed = hash(no + v.name), at = (list, k) => list[(seed >>> k) % list.length];
  if (isHard(v)) return { hi: put(B.hi, { name: v.name }), paras: B.hard, sign: B.sign, ps: "", hard: true };
  const city = byId(p.place), place = city ? city[lang] : "", good = quotable(v.good), msg = quotable(v.msg), wish = v.kind === "wish", mood = pickTopic(EFFORT, good), sad = pickTopic({ sad: EFFORT.sad }, v.good || "") === "sad";
  const w = city ? at(B.where.stop, 3) : p.place === "air" ? B.where.air[0] : p.phase === "waiting" ? B.where.before[0] : at(B.where.home, 3);
  const paras = [at(B.got[wish ? "wish" : "thanks"], 5) + (lang === "ja" ? "" : " ") + put(w, { place })];
  if (wish) paras.push(good ? put(B.good[mood], { good }) : v.good ? B.good.long : B.good.none);
  else paras.push(good ? put(sad ? B.good.sad : B.goodT.other, { good }) : v.good ? B.good.long : B.goodT.none);
  const ws = (v.wishes || []).filter(Boolean);
  if (wish && ws.length) { const t = ws.map((x) => pickTopic(TOPIC, x)); const k = t.find((x) => x === "health") || t.find((x) => x !== "other") || "other"; const q = quotable(ws[0]), w0 = k !== "other" ? B.wish[k] : ws.length === 1 && q && q.length <= 24 ? B.wish.other : B.wish.many;
    paras.push(put(w0, { wish: q, N: trip(new Date(p.at).getFullYear()).stops.length }) + (lang === "ja" ? "" : " ") + (["health", "rest", "money", "work", "love", "pet", "travel"].includes(k) ? "" : B.vow)); }
  if (v.msg) paras.push(msg && msg.length <= 24 ? put(B.msgQ, { msg }) : sad ? B.msg[0] : at(B.msg, 9));
  const d = new Date(p.ready + off * 3600e3), day = d.getUTCMonth() === 11 ? d.getUTCDate() : 0;
  paras.push(day === 24 ? B.end.eve : day === 25 ? (wish && d.getUTCHours() < 5 ? B.end.eve : B.end.d25) : day === 26 || day === 27 ? B.end.d26 : B.end.other);
  return { hi: put(B.hi, { name: v.name }), paras: paras.map((s) => s.trim()), sign: B.sign, ps: sad ? "" : B.ps + at(B.p, 13), hard: false };
}
