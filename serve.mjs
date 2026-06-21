import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = process.cwd();
const port = Number(process.env.PORT || 4173);

const contentTypes = {
  ".avif": "image/avif",
  ".bin": "application/octet-stream",
  ".css": "text/css; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ktx2": "image/ktx2",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2"
};

createServer((request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  let pathname = decodeURIComponent(url.pathname);
  let filePath = normalize(join(root, pathname));

  if (!filePath.startsWith(root)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  if (pathname.endsWith("/")) filePath = join(filePath, "index.html");

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    if (!extname(pathname)) {
      filePath = join(root, "index.html");
    } else {
      console.error(`404 ${pathname}`);
      response.writeHead(404).end("Not found");
      return;
    }
  }

  response.writeHead(200, {
    "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream",
    "Cache-Control": "no-cache"
  });
  createReadStream(filePath).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`SPELLVERSE recovery server: http://localhost:${port}`);
});
