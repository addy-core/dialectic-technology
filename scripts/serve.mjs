// Serves the static build for checks. Not for production use.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml" };
export function serve(root, port) {
  const s = createServer(async (q, r) => {
    const path = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    try {
      const f = join(root, path.endsWith("/") ? path + "index.html" : path);
      const b = await readFile(f);
      r.writeHead(200, { "Content-Type": types[extname(f)] ?? "application/octet-stream" }).end(b);
    } catch { r.writeHead(404).end(); }
  });
  return new Promise((ok) => s.listen(port, "127.0.0.1", () => ok(s)));
}
