// Serves the static build in out/ for the end-to-end tests, as the production web server does:
// the file of the path, else the path with ".html". A path that is a directory is not served.
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const ROOT = resolve(import.meta.dirname, "../out");
const PORT = Number(process.env.PORT ?? 3010);

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function findFile(pathname) {
  const path = resolve(ROOT, `.${decodeURIComponent(pathname)}`);
  if (path !== ROOT && !path.startsWith(ROOT + sep)) return undefined;
  if (await isFile(path)) return path;
  if (await isFile(`${path}.html`)) return `${path}.html`;
  return undefined;
}

async function respond(request, response) {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  const file = await findFile(pathname);
  const status = file ? 200 : 404;
  const body = file ?? join(ROOT, "404.html");
  response.writeHead(status, {
    "Content-Type": CONTENT_TYPES[extname(body)] ?? "application/octet-stream",
  });
  response.end(await readFile(body));
}

createServer((request, response) => {
  respond(request, response).catch(() => {
    response.writeHead(500);
    response.end();
  });
}).listen(PORT, "localhost");
