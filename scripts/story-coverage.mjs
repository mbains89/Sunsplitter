#!/usr/bin/env node
// SUN-STORY-COVERAGE-01 — which lines of the story does a player ever get to read? Not a check: run it after writing scenes.
//   node scripts/story-coverage.mjs                      the lines that no run read, scene by scene
//   node scripts/story-coverage.mjs --since origin/main  only the lines written since then, each with its share of the runs
//   node scripts/story-coverage.mjs src/scenes-141.js    only these files, the same way
//   --seconds 50   how long to play (four games at once, some 500 whole runs)
// New runs are played as a player starts them: first, second and third runs, every past, habits, harder starts, half of them close to one
// person. 0% is sure. A share that is far above that of the lines around it may be wrong: Node loses count after some "a ? b : c".
// A line at 0% is not always wrong: some need three people dead at once. A whole scene at 0% is, unless only an older save
// plays it.
import { execFileSync, fork } from "node:child_process";
import { readFileSync } from "node:fs";
import { Session } from "node:inspector";
import { join } from "node:path";
import { parseScript, runWithParser } from "./node-parser.mjs";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const PROSE = /[a-z,;'’]+ [\w'’]+ [\w'’]+/;
function proseOf(path) {
  const source = readFileSync(join(ROOT, path), "utf8"), found = [];
  (function walk(node, scene) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { for (const child of node) walk(child, scene); return; }
    const text = node.type === "TemplateElement" ? node.value.cooked : node.type === "Literal" && typeof node.value === "string" ? node.value : "";
    if (text && PROSE.test(text)) found.push({ path, at: node.start, line: source.slice(0, node.start).split("\n").length, scene, text: text.replace(/\s+/g, " ").trim(), written: node.type === "Literal" ? node.raw.slice(1, -1) : node.value.raw, runs: 0 });
    const name = node.type === "Property" && !node.computed && node.key.name;
    for (const key of Object.keys(node)) if (key !== "type") walk(node[key], name && /Function|Object/.test(node.value.type) && !["text", "choices", "onEnter"].includes(name) ? name : scene);
  })(parseScript(source), "");
  return found;
}

async function play(files, seed, seconds) {
  const session = new Session();
  session.connect();
  const ask = (method, params) => new Promise((done, failed) => session.post(method, params, (error, result) => error ? failed(error) : done(result)));
  await ask("Profiler.enable");
  await ask("Profiler.startPreciseCoverage", { callCount: true, detailed: true });
  const lines = files.map(proseOf), rt = loadGame(ROOT), ev = source => rt.evaluate(source, 30_000);
  const choices = ev(`document.getElementById("choices")`);
  ev(`window.confirm = () => true; var pick = n => Math.floor(Math.random() * n);
    // The buttons that a player who is close to one person, or who doesn't mind the price, would sooner press.
    var liked = (who, hard) => { const scene = scenes[state.scene], all = (typeof scene.choices === "function" ? scene.choices() : scene.choices) || [];
      return nightChoices(state.scene, orderedChoices(state.scene, all)).filter(choiceHasItsPeople).filter(choiceIsOpen).map(c =>
        who ? (c.affinity && c.affinity[who] > 0) || (c.trust && c.trust[who] > 0) || c.tag === "private" : hard && c.effects && Object.values(c.effects).some(n => n < -4)); };`);
  // For each piece of text, whether it was run since the last time of asking: the smallest stretch of code around it says so,
  // and the largest are marked first.
  const whatRan = async () => {
    const byFile = new Map((await ask("Profiler.takePreciseCoverage")).result.map(({ url, functions }) => [url.slice(url.indexOf(ROOT) + ROOT.length + 1), functions]));
    return files.map((path, n) => {
      const list = lines[n], ran = new Uint8Array(list.length);
      const stretches = (byFile.get(path) || []).flatMap(({ ranges }) => ranges).sort((a, b) => (b.endOffset - b.startOffset) - (a.endOffset - a.startOffset));
      for (const { startOffset, endOffset, count } of stretches) for (let k = firstAt(list, startOffset); k < list.length && list[k].at < endOffset; k++) ran[k] = count > 0 ? 1 : 0;
      return ran;
    });
  };
  const atStart = await whatRan(); // a list of words that is made when the page loads: whether a player meets one of them can't be seen this way
  const people = ["lena", "amara", "mira", "sela", "elias", "tomas", "jiro", "vess"], until = Date.now() + seconds * 1000;
  let runs = 0;
  for (; Date.now() < until; runs++) {
    ev(`Math.random = seededRandom(${seed * 100_000 + runs}); beginFreshCampaign({ persist: true, slot: ${runs % 3 + 1}, before: [null, "bench", "yard", "boat", "coat"][pick(5)],
      habits: pick(3) ? Object.keys(HABITS).sort(() => Math.random() - 0.5).slice(0, 2).join("-") : "" })`);
    const terms = ["", "", "hull", "stores", "all", "every"][ev("pick(6)")];
    if (terms) ev(`applyRunTerms("${terms}")`);
    const who = ev("pick(2)") ? people[ev("pick(8)")] : "", hard = !who && !ev("pick(3)"), met = {};
    for (let step = 0; step < 450; step++) {
      const id = ev("state.scene"), open = choices.children.filter(button => !button.disabled);
      if (id === "ending_check") { ev("showWhatRemains()"); break; }
      if (!open.length) break;
      met[id] = (met[id] || 0) + 1;
      const wish = (who || hard) && met[id] < 3 && ev("pick(10)") < 7 ? ev(`liked("${who}", ${hard})`) : [];
      const best = wish.length === open.length ? open.filter((_, n) => wish[n]) : [], from = best.length ? best : open;
      rt.context.__pressed = from[ev(`pick(${from.length})`)];
      ev("revealSettledAt = 0; __pressed.onclick({ detail: 0 })");
    }
    (await whatRan()).forEach((ran, n) => ran.forEach((yes, k) => { lines[n][k].runs += yes; }));
  }
  return { runs, counts: lines.map((list, n) => list.map((line, k) => atStart[n][k] ? -1 : line.runs)) };
}
function firstAt(list, offset) {
  let low = 0, high = list.length;
  while (low < high) { const middle = (low + high) >> 1; if (list[middle].at < offset) low = middle + 1; else high = middle; }
  return low;
}

if (process.send) process.on("message", async ({ files, seed, seconds }) => { process.send(await play(files, seed, seconds)); process.exit(0); });
else {
  runWithParser();
  const args = process.argv.slice(2), option = name => { const at = args.indexOf(name); return at < 0 ? "" : args.splice(at, 2)[1]; };
  const since = option("--since"), seconds = Number(option("--seconds")) || 50;
  const files = [...readFileSync(join(ROOT, "index.html"), "utf8").matchAll(/<script src="(src\/[^"]+)"/g)].map(match => match[1]).filter(path => !args.length || args.includes(path));
  const lines = files.map(proseOf);
  // Words that stood anywhere in the story then are not new, only moved.
  const before = since && execFileSync("tar", ["-xO"], { input: execFileSync("git", ["archive", since, "src"], { cwd: ROOT, maxBuffer: 1 << 28 }), encoding: "utf8", maxBuffer: 1 << 28 });
  const games = await Promise.all([1, 2, 3, 4].map(seed => new Promise((done, failed) => {
    const child = fork(process.argv[1], [], { execArgv: ["--expose-internals"] });
    child.on("message", done).on("error", failed).on("exit", code => { if (code) failed(new Error(`game ${seed} stopped with ${code}`)); });
    child.send({ files, seed, seconds });
  })));
  const runs = games.reduce((sum, game) => sum + game.runs, 0);
  lines.forEach((list, n) => list.forEach((line, k) => { line.runs = games.reduce((sum, game) => sum + game.counts[n][k], 0); }));
  const all = lines.flat().filter(line => line.runs >= 0), asked = since ? all.filter(line => !before.includes(line.written)) : all, whole = since || args.length > 0;
  const never = asked.filter(line => !line.runs), rare = asked.filter(line => line.runs && line.runs < runs / 100);
  for (const line of whole ? [...asked].sort((a, b) => a.runs - b.runs) : never) {
    console.log(`${whole ? `${(100 * line.runs / runs).toFixed(1).padStart(5)}%  ` : ""}${line.path}:${line.line}  ${line.scene ? `${line.scene}: ` : ""}${line.text.slice(0, 110)}`);
  }
  console.log(`\n${runs} whole runs. ${asked.length} pieces of text${since ? ` written since ${since}` : ""}: ${never.length} in no run, ${rare.length} in fewer than one in a hundred.`);
}
