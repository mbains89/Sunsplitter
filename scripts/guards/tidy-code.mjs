#!/usr/bin/env node
/** SUN-EASY-UPDATES-01. Keeps the code small and an update simple. Fails when:
 *   DEAD_CODE     a function or constant at the top of a src file is never used, in the game or in a check;
 *   ALWAYS_TRUE   `typeof x === "function"` (or "undefined") asks whether one of the game's own functions exists.
 *                 They all do once the page is up. Call it; if load order really matters, say so in LOAD_ORDER below;
 *   COPIED_SETUP  a check finds the repository, loads Playwright or starts a web server by itself. That is in
 *                 scripts/verify/shared.mjs (ROOT) and scripts/check-helpers.mjs (loadPlaywright, serveGame);
 *   UNKNOWN_NAME  the game uses a name that nothing declares where it is used: a slip of the pen, or something that was renamed.
 *                 In a line that few runs reach, no played run would find it;
 *   TWICE         two src files declare the same name at the top, or one table has the same key twice. The later one takes the place of
 *                 the first without a word;
 *   LOCKS_TWICE   two locks in artifacts/LOCKS.md have the same number;
 *   SCENE_GONE    a scene of the base branch is gone. A save can be parked on it: give it an exit in
 *                 RETIRED_SCENE_EXITS (src/engine-save.js).
 *  --self-test runs each rule on a small bad example. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseScript, runWithParser } from "../node-parser.mjs";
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

// What a browser brings, as far as the game uses it.
const BROWSER = new Set(`window document navigator location history localStorage performance console self caches clients globalThis undefined NaN Infinity
  arguments Function SyntaxError Float32Array CSSFontFaceRule Object Array String Number Boolean Math JSON Date Map Set WeakMap WeakSet Promise RegExp Error Intl Symbol isNaN parseInt parseFloat
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame queueMicrotask matchMedia getComputedStyle confirm alert
  fetch Request Response URL URLSearchParams Blob File FileReader Image Audio AudioContext Event CustomEvent MutationObserver IntersectionObserver
  ResizeObserver AbortController TextEncoder TextDecoder Element HTMLElement HTMLImageElement Node NodeFilter CSS ClipboardItem MessageChannel CompressionStream Uint8Array indexedDB
  encodeURIComponent decodeURIComponent structuredClone crypto btoa atob`.split(/\s+/));
const isFunction = node => /Function/.test(node.type);
const inside = node => Object.values(node).flat().filter(child => child && typeof child.type === "string");
function namesIn(pattern) { // { a, b: [c], ...d } gives a, c and d
  if (!pattern) return [];
  if (pattern.type === "Identifier") return [pattern.name];
  return ({ ObjectPattern: "properties", ArrayPattern: "elements" }[pattern.type] ? pattern.properties || pattern.elements : [pattern.value || pattern.left || pattern.argument]).flatMap(namesIn);
}
function declared(node, own = []) { // in this function or file, without going into the functions in it
  for (const child of inside(node)) {
    if (/^(Function|Class)Declaration$/.test(child.type)) own.push(child.id.name);
    if (child.type === "VariableDeclarator") own.push(...namesIn(child.id));
    if (child.type === "CatchClause") own.push(...namesIn(child.param));
    if (!isFunction(child)) declared(child, own);
  }
  return own;
}

export function unknownNames(src) {
  const trees = Object.entries(src).map(([path, text]) => [path, parseScript(text, { locations: true })]), first = new Map(), errors = [];
  for (const [path, tree] of trees) for (const node of tree.body) {
    for (const name of node.type === "VariableDeclaration" ? node.declarations.flatMap(one => namesIn(one.id)) : node.id ? [node.id.name] : []) {
      if (first.has(name) && path.startsWith("src/")) errors.push(`TWICE ${path}: ${name} is already declared in ${first.get(name)}. Give one of them another name.`);
      else first.set(name, path);
    }
  }
  const everywhere = new Set(trees.flatMap(([, tree]) => declared(tree)));
  const look = (node, scopes, path) => {
    if (node.type === "Identifier") {
      if (!BROWSER.has(node.name) && !scopes.some(scope => scope.has(node.name))) errors.push(`UNKNOWN_NAME ${path}:${node.loc.start.line}: nothing declares ${node.name} here.`);
      return;
    }
    if (node.type === "ObjectExpression") {
      const keys = node.properties.filter(one => one.kind === "init" && !one.computed).map(one => String(one.key.name ?? one.key.value));
      for (const key of new Set(keys.filter((key, at) => keys.indexOf(key) !== at))) errors.push(`TWICE ${path}:${node.loc.start.line}: this table has ${key} twice.`);
    }
    if (isFunction(node)) scopes = [new Set([...node.params.flatMap(namesIn), ...(node.id ? [node.id.name] : []), ...declared(node)]), ...scopes];
    for (const child of inside(node)) {
      const label = !node.computed && (child === node.property || child === node.key && !node.shorthand) || child === node.label;
      if (!label) look(child, scopes, path);
    }
  };
  for (const [path, tree] of trees) look(tree, [everywhere], path);
  return errors;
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

// Two pull requests that are written at the same time can take the same number for a new lock.
function locksTwice(locks) {
  const ids = [...locks.matchAll(/^\| (L-\d+\w?) \|/gm)].map(match => match[1]);
  return [...new Set(ids.filter((id, n) => ids.indexOf(id) !== n))].map(id => `artifacts/LOCKS.md: ${id} stands for two locks. Give the newer one the next free number, everywhere it is named.`);
}

function selfTest() {
  const src = { "src/a.js": "function used() {}\nfunction idle() {}\nused();\nif (typeof used === \"function\") used(); // idle\n" };
  const bad = [
    deadCode(src, []), alwaysTrue(src),
    copiedSetup({ "scripts/x.mjs": "const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), \"..\");\nhttp.createServer(() => {});" }),
    scenesGone(["wake", "gone", "folded"], ["wake"], ["folded"]),
    unknownNames({ "src/a.js": "const a = { b: 1 }, { c, d: [e] } = a;\nfunction f(g = e) { try { return a.b + c + g; } catch (h) { return () => h + typo; } }\n" }),
    unknownNames({ "src/a.js": "function f() {}", "src/b.js": "const f = 1;" }),
    unknownNames({ "src/a.js": "const f = { a: 1, b: { a: 2 }, a: 3 };" }),
    locksTwice("| L-001 | LOCKED | a |\n| L-002 | LOCKED | b, see L-001 |\n| L-001 | LOCKED | c |")
  ];
  if (bad.some(errors => errors.length !== 1)) throw new Error(`tidy-code self-test: ${JSON.stringify(bad)}`);
  console.log("tidy-code self-test: pass (one of each caught)");
}

function main() {
  const read = (dir, end) => Object.fromEntries(readdirSync(resolve(ROOT, dir)).filter(name => name.endsWith(end))
    .map(name => [`${dir}/${name}`, readFileSync(resolve(ROOT, dir, name), "utf8")]));
  const src = read("src", ".js"), checks = read("scripts", ".mjs"), page = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const inline = Object.fromEntries([...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m, i) => [`index.html, script ${i + 1}`, m[1]]));
  const errors = [
    ...deadCode(src, [page, ...Object.values(checks), ...Object.values(read("scripts/verify", ".mjs"))]),
    ...alwaysTrue(src),
    ...unknownNames({ ...src, ...inline }),
    ...locksTwice(readFileSync(resolve(ROOT, "artifacts/LOCKS.md"), "utf8")),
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

runWithParser();
if (process.argv.includes("--self-test")) selfTest();
else main();
