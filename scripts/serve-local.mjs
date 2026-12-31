/** Local static site + the same catalogue subject engine used by the Worker.
 * Run: node scripts/serve-local.mjs [port]
 * No deployment, credentials or external dependencies are required.
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import catalogue from "../catalogue/subject-search.js";
import books from "../catalogue/book-search.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = catalogue.createClient();
const bookClient = books.createClient();
const port = Number(process.argv[2] || 4173);
const types = { ".html": "text/html", ".js": "application/javascript", ".mjs": "application/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".md": "text/plain", ".csv": "text/csv", ".mp4": "video/mp4", ".webmanifest": "application/manifest+json" };

export function createLocalServer(options = {}) {
  const searchClient = options.client || client;
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    if (url.pathname === "/api/catalogue/book") {
      try {
        const input = books.query(Object.fromEntries(url.searchParams));
        const data = await (options.bookClient || bookClient).search(input);
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        response.end(JSON.stringify(data));
      } catch(error) { response.writeHead(400, {"Content-Type":"application/json"}); response.end(JSON.stringify({error:error.message})); }
      return;
    }
    if (url.pathname === "/api/catalogue/subject") {
      try {
        catalogue.parseSubjects(url.searchParams.get("subject") || "");
        const data = await searchClient.search(url.searchParams.get("subject"));
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        response.end(JSON.stringify(data));
      } catch (error) {
        response.writeHead(error.status || 400, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: error.message }));
      }
      return;
    }
    try {
      if (decodeURIComponent(url.pathname).split("/").some(segment => segment.startsWith("."))) { response.writeHead(403).end(); return; }
      let file = path.resolve(root, "." + decodeURIComponent(url.pathname));
      if (!file.startsWith(root + path.sep) && file !== root) { response.writeHead(403).end(); return; }
      if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
      const body = await readFile(file);
      response.writeHead(200, { "Content-Type": (types[path.extname(file)] || "application/octet-stream") + (/[.](?:html|js|mjs|css|json|md|csv)$/.test(file) ? "; charset=utf-8" : ""), "X-Content-Type-Options": "nosniff" });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch { response.writeHead(404).end("Not found"); }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createLocalServer().listen(port, "127.0.0.1", () => console.log("DDC Finder: http://127.0.0.1:" + port));
}
