// Serves the site on this computer the way GitHub Pages does: npm run dev, then http://localhost:8080/SITREP/
import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  png: "image/png",
  woff2: "font/woff2",
  json: "application/json",
  webmanifest: "application/manifest+json"
};
const BASE = "/SITREP/";
const site = new URL("../site/", import.meta.url),
  record = new URL("../data/state.json", import.meta.url);

async function open(path) {
  if (path === "data/state.json") return [await readFile(record), "json"];
  for (const name of [path || "index.html", path + ".html"]) {
    try {
      const file = new URL(name, site);
      if (file.href.startsWith(site.href)) return [await readFile(file), name.split(".").pop()];
    } catch {
      // try the next name
    }
  }
  return null;
}

export function serve(port = 8080) {
  const server = http.createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const found = path.startsWith(BASE) ? await open(path.slice(BASE.length)) : null;
    const [body, type] = found || [await readFile(new URL("404.html", site)), "html"];
    res.writeHead(found ? 200 : 404, { "Content-Type": TYPES[type] || "text/plain" });
    res.end(body);
  });
  return new Promise((ready) => server.listen(port, () => ready(server)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(Number(process.argv[2]) || 8080);
  console.log("http://localhost:" + (process.argv[2] || 8080) + BASE);
}
