// SUN-OPENING-SHOTS-01 (L-091) — the long opening, seen once on each device. Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. a first run shows it: a shot for each of the seven who live, one for Rourke, then the ring; every picture is in the tree, has a
//      light copy and a description, and shows nobody but the people the shot is about (and the Commander from behind);
//   2. nothing in it gives away the late boat (L-070), says how Lena went in, or repeats the title prologue;
//   3. a picked past keeps its own first two slides and its last one, with the crew in between;
//   4. it has been seen once it ends or is skipped, and not when Back to title leaves it; after that the three short ones show;
//   5. it still counts as seen for this visit when storage is blocked, and it writes nothing in the run.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fresh = () => loadGame(ROOT);
const ask = (rt, body) => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`));

const seen = ask(fresh(), `
  resetRunState(); const live = JSON.stringify(state); showCinematic("intro");
  const c = currentCinematic, shown = [];
  while (currentCinematic) { shown.push([document.getElementById("cinematic-image").__ssManagedSource, document.getElementById("cinematic-image").alt, document.getElementById("cinematic-text").textContent, document.getElementById("cinematic-progress").textContent]); advanceCinematic(); }
  const clean = JSON.stringify(state) === live, kept = localStorage.getItem(OPENING_SEEN_KEY);
  showCinematic("intro"); const again = currentCinematic.frames; cancelCinematic();
  return { shown, clean, kept, again, short: INTRO_SLIDE_TEXT, crew: OPENING_CREW, faces: PLATE_FACES };`);
assert.equal(seen.shown.length, 11);
assert.equal(new Set(seen.shown.map(s => s[0])).size, 11, "a picture comes twice");
assert.equal(seen.shown[10][3], "11 / 11");
assert.deepEqual(seen.crew.flatMap(s => s.who), ["elias", "lena", "mira", "amara", "sela", "tomas", "jiro", "rourke"]);
assert.ok(seen.clean, "the opening wrote in the run");
assert.equal(seen.kept, "1");
assert.deepEqual(seen.again, seen.short);
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
const prologue = [1, 2, 3].map(n => html.match(new RegExp(`id="intro-line-${n}">([\\s\\S]*?)</p>`))[1].replace(/<[^>]+>/g, "")).join(" ");
for (const [art, alt, text] of seen.shown) {
  assert.ok(existsSync(resolve(ROOT, art)) && existsSync(resolve(ROOT, art.replace("images/", "images/light/").replace(/\.jpg$/, ".webp"))), art);
  assert.ok(alt, `${art}: no description`);
  assert.ok(text.length <= 240 && !/undefined|\u2014/.test(text), text);
  assert.doesNotMatch(text, /boat|lamp|twelve|\bline\b|rope|call(ed|er)|suit|orange|somebody at/i, text);
  for (const sentence of text.split(/(?<=\.)\s+/)) assert.ok(!prologue.includes(sentence), `repeats the prologue: ${sentence}`);
}
for (const shot of seen.crew) {
  for (const who of seen.faces[shot.art] || []) assert.ok(shot.who.includes(who), `${shot.art} shows ${who}`);
  for (const who of shot.who) assert.match(shot.text, new RegExp(`\\b${who}\\b`, "i"), `${who} is not named`);
}

// SUN-OPENING-FRAMING-01: only the two shots whose point is low in the picture ask for the whole picture, and the ending never does.
const whole = ask(fresh(), `
  const on = () => document.getElementById("cinematic-screen").classList.contains("cinematic-whole"), r = [];
  resetRunState(); showCinematic("intro"); while (currentCinematic) { if (on()) r.push(currentCinematic.slides[currentCinematic.index].who[0]); advanceCinematic(); }
  document.getElementById("cinematic-screen").classList.add("cinematic-whole"); showCinematic("ending"); r.push(on()); cancelCinematic();
  return r;`);
assert.deepEqual(whole, ["lena", "tomas", false]);

const rest = ask(fresh(), `
  const r = { pasts: {} };
  for (const past of BEFORE_KEYS) { resetRunState(); setBefore(past); showCinematic("intro"); r.pasts[past] = [currentCinematic.slides, BEFORE[past].slides]; cancelCinematic(); }
  resetRunState(); showCinematic("intro"); advanceCinematic(); retreatCinematic(); r.back = !!currentCinematic && currentCinematic.index === 0; retreatCinematic();
  r.left = [!!currentCinematic, openingSeen()];
  showCinematic("intro"); r.stillLong = currentCinematic.frames.length;
  const real = localStorage.setItem; localStorage.setItem = () => { throw new Error("blocked"); };
  finishCinematic(); localStorage.setItem = real; localStorage.clear();
  r.blocked = openingSeen(); showCinematic("intro"); r.after = currentCinematic.frames.length; cancelCinematic();
  return r;`);
for (const [past, [all, own]] of Object.entries(rest.pasts)) {
  assert.equal(all.length, 11, past);
  assert.deepEqual([all[0], all[1], all[10]], own, past);
  assert.deepEqual(all.slice(2, 10), seen.crew, past);
}
assert.deepEqual([rest.back, rest.left, rest.stillLong, rest.blocked, rest.after], [true, [false, false], 11, true, 3]);
console.log("PASS sun-playerflow-opening-shots (11 shots, 8 people, 4 pasts, seen once)");
