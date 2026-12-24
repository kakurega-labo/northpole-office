"""書体を「サイトで使っている文字だけ」に絞りこむ道具。
文章を直して、一部の文字だけ書体が変わって見えるときに実行する。
  pip install fonttools brotli
  node build.mjs && python3 tools/subset-fonts.py
Rebuilds the web fonts so they contain only the characters used on the site.
"""
import glob, html, os, re, sys, tempfile, unicodedata, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site/assets/fonts")
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), "santa-fonts")
BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FILES = {"bizud-400": "bizudpgothic/BIZUDPGothic-Regular.ttf", "bizud-700": "bizudpgothic/BIZUDPGothic-Bold.ttf", "publicsans": "publicsans/PublicSans[wght].ttf"}
os.makedirs(SRC, exist_ok=True); os.makedirs(OUT, exist_ok=True)

def src(k):
    p = os.path.join(SRC, FILES[k].replace("/", "_"))
    if not os.path.exists(p): urllib.request.urlretrieve(BASE + FILES[k].replace("[", "%5B").replace("]", "%5D"), p)
    return p

read = lambda p: open(p, encoding="utf-8").read()
pages = [read(p) for p in glob.glob(ROOT + "/site/**/*.html", recursive=True)]
code = "".join(read(p) for p in glob.glob(ROOT + "/site/assets/js/*.js") + glob.glob(ROOT + "/src/*.mjs"))
used = set(html.unescape("".join(pages)) + code)
kana = {chr(c) for c in range(0x3041, 0x3100)}
latin = {chr(c) for c in list(range(0x20, 0x7F)) + list(range(0xA0, 0x180))} | set("‘’“”–—…•ʻ、。・「」『』()!?:〜ー々")
def make(name, key, chars, retain=None):
    f = TTFont(src(key)); o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["kern", "liga", "palt", "calt", "ccmp", "locl", "mark"]; o.hinting = False; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars if len(c) == 1]); s.subset(f); f.flavor = "woff2"
    p = os.path.join(OUT, name + ".woff2"); f.save(p); print(f"{name:14} {len(f.getBestCmap()):5} chars {os.path.getsize(p)/1024:7.0f} KB"); return sorted(f.getBestCmap())

for w in ("400", "700"): make("bizud-" + w, "bizud-" + w, used | kana | latin)
make("publicsans", "publicsans", latin)

# 手紙用: どんな名前でも書けるよう、JIS第1・第2水準を小分けにする(使う分だけ読みこまれる)
def jis(rows):
    for r in rows:
        for c in range(1, 95):
            try: yield bytes([r + 0xA0, c + 0xA0]).decode("euc_jp")
            except UnicodeDecodeError: pass
core = kana | latin | {c for c in used if "CJK" in unicodedata.name(c, "")} | {chr(c) for c in range(0xFF01, 0xFF5F)}
l1 = [c for c in jis(range(16, 48)) if c not in core]; l2 = [c for c in jis(range(48, 85)) if c not in core]
chunks = [core] + [l1[i::4] for i in range(4)] + [l2[i::4] for i in range(4)]
css = ""
for i, ch in enumerate(chunks):
    cps = make(f"letter-{i}", "bizud-400", ch); rs = []
    for c in cps:
        if rs and rs[-1][1] == c - 1: rs[-1][1] = c
        else: rs.append([c, c])
    ur = ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in rs)
    css += f'@font-face{{font-family:"BIZ UD Letter";src:url(../fonts/letter-{i}.woff2?v=2) format("woff2");font-weight:400;font-display:swap;unicode-range:{ur}}}\n'
open(ROOT + "/site/assets/css/letter-font.css", "w").write("/* tools/subset-fonts.py が自動で書き出すファイル / generated file */\n" + css)
