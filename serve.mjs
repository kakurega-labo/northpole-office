// 手元での確認用サーバー / local preview: npm run dev
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
const root = new URL(`./${process.argv[2] || "site"}/`, import.meta.url).pathname;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".csv": "text/csv; charset=utf-8", ".txt": "text/plain", ".xml": "application/xml" };
// 本番と同じヘッダー(_headers の「/*」の部分)を付ける / same headers as production
const headers = {};
try { for (const l of readFileSync(join(root, "_headers"), "utf8").split("\n").slice(1)) { if (!/^\s+\S/.test(l)) break; const i = l.indexOf(":"); headers[l.slice(0, i).trim()] = l.slice(i + 1).trim(); } } catch {}
const port = process.env.PORT || 8788;
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(q.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  try { const b = await readFile(join(root, p)); r.writeHead(200, { ...headers, "content-type": types[extname(p)] || "application/octet-stream" }); r.end(b); }
  catch { r.writeHead(404, { "content-type": types[".html"] }); r.end(await readFile(join(root, "404.html")).catch(() => "404")); }
}).listen(port, () => console.log(`http://localhost:${port}/`));
