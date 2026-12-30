// SUN-LIVE-COPY-01: the files that go to the live site, without the notes written for whoever works on the code.
//
//   node scripts/build-live-copy.mjs <empty folder> [commit]
//
// The repository stays as it is written, and still runs as it is: this is only for a deploy (Manraj, 2026-12-30, L-101).
// Taken out of src/, css/ and sw.js: comments, and the spaces that lines begin with. No name, string or line of the story is
// touched. Every script is read again afterwards, and has to come to the same words in the same order as the original.
// Uses the parser that Node.js carries; nothing to install.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT } from "./verify/shared.mjs";

const LIVE = ["index.html", "VERSION.md", "sw.js", "app.webmanifest", "netlify.toml", "css", "src", "images", "fonts", "icons"];

function tokens(code) {
  const acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn");
  const list = [];
  acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", onToken: token => list.push(token) });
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

export function buildLiveCopy(target, commit = "HEAD") {
  if (existsSync(target) && readdirSync(target).length) throw new Error(`${target} is not empty`);
  mkdirSync(target, { recursive: true });
  const tar = execFileSync("git", ["archive", commit, ...LIVE], { cwd: ROOT, maxBuffer: 2 ** 30 });
  execFileSync("tar", ["x", "-C", target], { input: tar });
  const change = (file, how) => writeFileSync(join(target, file), how(readFileSync(join(target, file), "utf8")));
  change("sw.js", lightScript);
  for (const file of readdirSync(join(target, "src"))) change(join("src", file), lightScript);
  for (const file of readdirSync(join(target, "css"))) change(join("css", file), lightStyle);
  // Netlify's own builds are switched off by this line; a deploy that somebody asked for must not be.
  change("netlify.toml", text => text.replace(/^ *ignore = .*\n/m, ""));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.execArgv.includes("--expose-internals")) {
    process.exit(spawnSync(process.execPath, ["--expose-internals", ...process.argv.slice(1)], { stdio: "inherit" }).status ?? 1);
  }
  const [target, commit = "HEAD"] = process.argv.slice(2);
  if (!target) throw new Error("say which empty folder it goes in");
  buildLiveCopy(resolve(target), commit);
  const size = folder => readdirSync(folder).reduce((sum, file) => sum + statSync(join(folder, file)).size, 0);
  console.log(`live copy of ${commit} in ${target}: src and css ${Math.round((size(join(target, "src")) + size(join(target, "css"))) / 1024)} KB, were ${Math.round((size(join(ROOT, "src")) + size(join(ROOT, "css"))) / 1024)} KB`);
}
