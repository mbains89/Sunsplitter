// SUN-LIVE-COPY-01: the files that go to the live site, without the notes written for whoever works on the code.
//
//   node scripts/build-live-copy.mjs <empty folder> [commit] [--notes]
//
// The repository stays as it is written, and still runs as it is: this is only for a deploy (Manraj, 2026-12-30, L-101 and L-102).
// Taken out of src/, css/ and sw.js: comments, and the spaces that lines begin with. No name, string or line of the story is
// touched. Every script is read again afterwards, and has to come to the same words in the same order as the original.
// Then the scripts of src/ go into one file, src/game.js, in the order that index.html loads them, and the styles into the page itself:
// nothing can be shown before the last stylesheet is there, and that one came after the whole of game.js (SUN-FIRST-SCREEN-01, L-123).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseScript, runWithParser } from "./node-parser.mjs";
import { ROOT } from "./verify/shared.mjs";

const LIVE = ["index.html", "VERSION.md", "sw.js", "app.webmanifest", "netlify.toml", "css", "src", "images", "fonts", "icons"];

function tokens(code) {
  const list = [];
  parseScript(code, { onToken: token => list.push(token) });
  return list;
}

// A gap between two words keeps a new line if it had one, because JavaScript can end a statement there.
export function lightScript(code) {
  const before = tokens(code);
  let out = "", at = 0;
  for (const { start, end } of before) {
    const gap = code.slice(at, start);
    out += (gap.includes("\n") ? out && "\n" : gap && " ") + code.slice(start, end);
    at = end;
  }
  const after = tokens(out);
  const same = (a, b, i) => a.type === b.type && code.slice(a.start, a.end) === out.slice(b.start, b.end)
    && (!i || /\n/.test(code.slice(before[i - 1].end, a.start)) === /\n/.test(out.slice(after[i - 1].end, b.start)));
  if (before.length !== after.length || !before.every((token, i) => same(token, after[i], i))) throw new Error("the light copy reads differently");
  return out + "\n";
}

// A string is passed over whole, so that /* inside one stays.
export const lightStyle = css => css
  .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g, part => part.startsWith("/*") ? "" : part)
  .replace(/^\s+/gm, "").replace(/[ \t]+$/gm, "");

// One file packs smaller than many, because the same words come back in all of them.
export function joinScripts(page, read) {
  const run = page.match(/(?:<script src="src\/[^"]+"><\/script>\s*)+/)?.[0] || "";
  const files = [...run.matchAll(/src="(src\/[^"]+)"/g)].map(m => m[1]);
  const joined = page.replace(run, '<script src="src/game.js"></script>\n');
  if (!files.length || (joined.match(/<script[^>]* src=/g) || []).length !== 1) throw new Error("index.html loads a script of src/ apart from the others");
  return { page: joined, files, code: files.map(read).join(";\n") };
}

export function joinStyles(page, read) {
  const run = page.match(/(?:<link rel="stylesheet" href="css\/[^"]+">\s*)+/)?.[0] || "";
  const css = [...run.matchAll(/href="(css\/[^"]+)"/g)].map(m => read(m[1])).join("\n").replaceAll('url("../', 'url("');
  const joined = page.replace(run, () => `<style>\n${css}</style>\n`);
  if (!css || /rel="stylesheet"/.test(joined) || /<\/style/i.test(css) || /@import|url\((?!"fonts\/)/.test(css)) throw new Error("the styles don't go into the page");
  return joined;
}

// notes: a copy for whoever tests the game, with the notes button on every screen (SUN-PLAY-NOTES-01). Never for the live site.
export function buildLiveCopy(target, commit = "HEAD", notes = "") {
  if (existsSync(target) && readdirSync(target).length) throw new Error(`${target} is not empty`);
  mkdirSync(target, { recursive: true });
  const tar = execFileSync("git", ["archive", commit, ...LIVE], { cwd: ROOT, maxBuffer: 2 ** 30 });
  execFileSync("tar", ["x", "-C", target], { input: tar });
  const change = (file, how) => writeFileSync(join(target, file), how(readFileSync(join(target, file), "utf8")));
  change("sw.js", lightScript);
  for (const file of readdirSync(join(target, "src"))) change(join("src", file), lightScript);
  const { page, files, code } = joinScripts(readFileSync(join(target, "index.html"), "utf8"), file => readFileSync(join(target, file), "utf8"));
  if (files.length !== readdirSync(join(target, "src")).length) throw new Error("src/ holds a file that index.html does not load");
  parseScript(code);
  for (const file of files) rmSync(join(target, file));
  writeFileSync(join(target, "src/game.js"), code);
  for (const file of readdirSync(join(target, "css"))) change(join("css", file), lightStyle);
  const styled = joinStyles(page, file => readFileSync(join(target, file), "utf8"));
  writeFileSync(join(target, "index.html"), notes ? styled.replace("</head>", () => `<meta name="play-notes" content="${notes}">\n</head>`) : styled);
  // Netlify's own builds are switched off by this line; a deploy that somebody asked for must not be.
  change("netlify.toml", text => text.replace(/^ *ignore = .*\n/m, ""));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runWithParser();
  const notes = process.argv.includes("--notes"), [target, commit = "HEAD"] = process.argv.slice(2).filter(word => word !== "--notes");
  if (!target) throw new Error("say which empty folder it goes in");
  buildLiveCopy(resolve(target), commit, notes ? execFileSync("git", ["rev-parse", "--short=8", commit], { cwd: ROOT, encoding: "utf8" }).trim() : "");
  const size = folder => readdirSync(folder).reduce((sum, file) => sum + statSync(join(folder, file)).size, 0);
  console.log(`live copy of ${commit} in ${target}: src and css ${Math.round((size(join(target, "src")) + size(join(target, "css"))) / 1024)} KB, were ${Math.round((size(join(ROOT, "src")) + size(join(ROOT, "css"))) / 1024)} KB`);
}
