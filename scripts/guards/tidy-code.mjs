#!/usr/bin/env node
/** SUN-EASY-UPDATES-01. Keeps the code small and an update simple. Fails when:
 *   DEAD_CODE     a function or constant at the top of a src file is never used, in the game or in a check;
 *   ALWAYS_TRUE   `typeof x === "function"` (or "undefined") asks whether one of the game's own functions exists.
 *                 They all do once the page is up. Call it; if load order really matters, say so in LOAD_ORDER below;
 *   COPIED_SETUP  a check finds the repository, loads Playwright or starts a web server by itself. That is in
 *                 scripts/verify/shared.mjs (ROOT) and scripts/check-helpers.mjs (loadPlaywright, serveGame);
 *   SCENE_GONE    a scene of the base branch is gone. A save can be parked on it: give it an exit in
 *                 RETIRED_SCENE_EXITS (src/engine-save.js).
 *  --self-test runs each rule on a small bad example. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadGame } from "../simulate.mjs";
import { ROOT } from "../verify/shared.mjs";

// "file: name" of the guards that are real, each with the reason beside it in the code.
const LOAD_ORDER = ["src/engine.js: privateHoursPictures"];
// Wraps two functions on purpose and checks that they are there (scripts/hitl-unshadow-checks.mjs).
const WRAPPERS = ["src/hitl-unshadow.js"];
// These serve the game with something broken, slow or added, which serveGame does not do.
const OWN_SERVER = ["iphone-ready", "light-load", "load-failure", "voices"].map(name => `scripts/sun-playerflow-${name}-checks.mjs`);

// The helpers themselves, and the package builder, whose server is a file it puts into the package.
const OWN_SETUP = ["scripts/check-helpers.mjs", "scripts/build-private-package.mjs"];

const withoutComments = text => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
const names = text => text.match(/[A-Za-z_$][\w$]*/g) || [];
const TOP_LEVEL = /^(?:async )?(?:function\*?|const|let|var) ([A-Za-z_$][\w$]*)/gm;

export function deadCode(src, others) {
  const used = new Map();
  for (const text of [...Object.values(src), ...others]) for (const name of names(withoutComments(text))) used.set(name, (used.get(name) || 0) + 1);
  return Object.entries(src).flatMap(([path, text]) => [...withoutComments(text).matchAll(TOP_LEVEL)]
    .filter(m => used.get(m[1]) === 1).map(m => `DEAD_CODE ${path}: ${m[1]} is never used. Delete it.`));
}

export function alwaysTrue(src) {
  const own = new Set(Object.values(src).flatMap(text => [...text.matchAll(/^(?:async )?function\*? ([\w$]+)/gm)].map(m => m[1])));
  return Object.entries(src).filter(([path]) => !WRAPPERS.includes(path)).flatMap(([path, text]) =>
    [...withoutComments(text).matchAll(/typeof ([\w$]+) *[!=]==? *["'](?:function|undefined)["']/g)]
      .filter(m => own.has(m[1]) && !LOAD_ORDER.includes(`${path}: ${m[1]}`))
      .map(m => `ALWAYS_TRUE ${path}: ${m[1]} is one of the game's own functions and is always there. Call it.`));
}

export function copiedSetup(checks) {
  const rules = [
    [/dirname\(fileURLToPath\(import\.meta\.url\)\)/, "import ROOT from scripts/verify/shared.mjs"],
    [/\bcreateServer\(/, "use serveGame() from scripts/check-helpers.mjs", OWN_SERVER],
    [/(?:require|import)\(["']playwright["']\)|from ["']playwright["']/, "use loadPlaywright() from scripts/check-helpers.mjs"]
  ];
  return Object.entries(checks).flatMap(([path, text]) => {
    const broken = rules.filter(([rule, , allowed = []]) => rule.test(text) && !allowed.includes(path));
    return broken.length ? [`COPIED_SETUP ${path}: ${broken.map(([, advice]) => advice).join("; ")}.`] : [];
  });
}

export function scenesGone(before, after, retired) {
  const now = new Set([...after, ...retired]);
  return before.filter(id => !now.has(id)).map(id => `SCENE_GONE ${id} was a scene on the base branch. Give it an exit in RETIRED_SCENE_EXITS (src/engine-save.js).`);
}

function baseSceneIds(sha) {
  const work = mkdtempSync(join(tmpdir(), "sun-base-"));
  try {
    execFileSync("tar", ["x", "-C", work], { input: execFileSync("git", ["archive", sha, "index.html", "src"], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }) });
    return loadGame(work).sceneIds;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function selfTest() {
  const src = { "src/a.js": "function used() {}\nfunction idle() {}\nused();\nif (typeof used === \"function\") used(); // idle\n" };
  const bad = [
    deadCode(src, []), alwaysTrue(src),
    copiedSetup({ "scripts/x.mjs": "const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), \"..\");\nhttp.createServer(() => {});" }),
    scenesGone(["wake", "gone", "folded"], ["wake"], ["folded"])
  ];
  if (bad.some(errors => errors.length !== 1)) throw new Error(`tidy-code self-test: ${JSON.stringify(bad)}`);
  console.log("tidy-code self-test: pass (one of each caught)");
}

function main() {
  const read = (dir, end) => Object.fromEntries(readdirSync(resolve(ROOT, dir)).filter(name => name.endsWith(end))
    .map(name => [`${dir}/${name}`, readFileSync(resolve(ROOT, dir, name), "utf8")]));
  const src = read("src", ".js"), checks = read("scripts", ".mjs");
  const errors = [
    ...deadCode(src, [readFileSync(resolve(ROOT, "index.html"), "utf8"), ...Object.values(checks), ...Object.values(read("scripts/verify", ".mjs"))]),
    ...alwaysTrue(src),
    ...copiedSetup(Object.fromEntries(Object.entries(checks).filter(([path]) => !OWN_SETUP.includes(path))))
  ];
  const base = process.env.GUARD_BASE_SHA;
  if (base) {
    const game = loadGame(ROOT);
    errors.push(...scenesGone(baseSceneIds(base), game.sceneIds, game.evaluate("Object.keys(RETIRED_SCENE_EXITS)")));
  }
  errors.forEach(error => console.error(error));
  if (errors.length) process.exit(1);
  console.log(`tidy-code: pass${base ? "" : " (no GUARD_BASE_SHA, so no look for scenes that are gone)"}`);
}

if (process.argv.includes("--self-test")) selfTest();
else main();
