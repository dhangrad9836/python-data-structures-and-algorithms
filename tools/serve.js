import { dirname, join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = normalize(join(dirname(fileURLToPath(import.meta.url)), ".."));
const requested = Number(process.env.CS214_PORT || process.env.PORT || 4173);
const port = Number.isFinite(requested) && requested > 0 ? requested : 4173;
const host = "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".yml": "text/yaml; charset=utf-8",
};

Bun.serve({
  hostname: host,
  port,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = normalize(join(root, pathname));
    if (!file.startsWith(root)) return new Response("Forbidden", { status: 403 });
    const f = Bun.file(file);
    if (!(await f.exists())) return new Response("Not found", { status: 404 });
    return new Response(f, {
      headers: {
        "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      },
    });
  },
});

console.log(`CS 214 running at http://${host}:${port}/`);
