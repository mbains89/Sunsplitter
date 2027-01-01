// SUN-LEAN-CODE-01: what the check scripts share. A check that needs the repository's folder, a browser or the game on a
// local address takes it from here instead of carrying a copy of its own.

import { execSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./verify/shared.mjs";

export { ROOT };

// Playwright from SUNSPLITTER_PLAYWRIGHT_MODULE, then from beside the scripts, then the global one; null when there is none.
export async function loadPlaywright() {
  const beside = from => createRequire(from).resolve("playwright");
  const places = [
    () => process.env.SUNSPLITTER_PLAYWRIGHT_MODULE && resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE),
    () => beside(import.meta.url),
    () => beside(join(execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(), "x"))
  ];
  for (const place of places) {
    try {
      const path = place();
      if (path) { const mod = await import(pathToFileURL(path).href); return mod.default || mod; }
    } catch { /* not there: the next place */ }
  }
  return null;
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".md": "text/plain" };

// The working copy (or another folder) on a local address of its own: nothing outside it, and no other rule. A check that needs a
// file to fail or to wait has its own server.
export async function serveGame(root = ROOT) {
  const server = createServer(async (request, response) => {
    try {
      const file = resolve(root, decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html");
      if (!file.startsWith(root + sep)) { response.writeHead(403).end(); return; }
      const body = await readFile(file);
      response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  return { server, home: `http://127.0.0.1:${server.address().port}/` };
}

// What is inside the element with this id in the page's source, up to its own closing tag.
export function elementMarkup(html, id) {
  const open = new RegExp(`<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>`).exec(html);
  if (!open) throw new Error(`index.html has no #${id}`);
  const tag = open[1];
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = open.index + open[0].length;
  let depth = 1;
  for (let m; (m = re.exec(html));) {
    depth += m[1] ? -1 : 1;
    if (!depth) return html.slice(open.index + open[0].length, m.index);
  }
  throw new Error(`#${id} never closes in index.html`);
}

// Stylesheets read as text: the inside of the first block after `marker`, the rules in a block, one declaration of a rule, and
// whether a selector's first rule is outside every forced-colors block.
export function cssBlock(css, marker) {
  const start = css.indexOf(marker);
  if (start < 0) return "";
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  return "";
}
export function cssRules(block) {
  const out = [];
  let i = 0;
  while (i < block.length) {
    const open = block.indexOf("{", i);
    if (open < 0) break;
    const selector = block.slice(i, open);
    let depth = 1;
    let j = open + 1;
    while (j < block.length && depth) {
      if (block[j] === "{") depth++;
      else if (block[j] === "}") depth--;
      j++;
    }
    out.push({ selector, body: block.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}
export function cssDecl(body, prop) { // the last one wins, as in a browser
  let value = "";
  for (const part of body.split(";")) {
    const cut = part.indexOf(":");
    if (cut < 0) continue;
    if (part.slice(0, cut).trim() === prop) value = part.slice(cut + 1).trim();
  }
  return value;
}
export function outsideForcedColors(css, needle) {
  const at = css.indexOf(needle);
  if (at < 0) return false;
  const media = "@media (forced-colors: active)";
  let search = 0;
  while (true) {
    const start = css.indexOf(media, search);
    if (start < 0 || start > at) return true;
    const open = css.indexOf("{", start);
    if (open < 0 || open > at) return true;
    let depth = 0;
    for (let i = open; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") {
        depth--;
        if (depth === 0) {
          if (at > open && at < i) return false;
          search = i + 1;
          break;
        }
      }
    }
    if (search <= start) return true;
  }
}
