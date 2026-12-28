// SUN-ENDING-SHAPE-01: an ending is a few paragraphs, and not a list of everything the run did.
//   1. endingLaterText keeps every line whole and in full, puts the ones about one person side by side, and puts the
//      ones about nobody last;
//   2. over played runs, nothing that a feature says about the ending is lost (SUN-ENDINGS-EARNED-01: it is in the ending, or
//      under "Also aboard" on What Remains, and never in both), and the ending stays short in paragraphs;
//      What the ending comes to stands after all of that, just before the person who closes it;
//   3. the five endings that were rewritten name nobody who is dead, and read differently for each last order;
//   4. SUN-ENDINGS-PLAIN-01: every kind of private memory has its own sentence, so no log entry is pasted into an ending.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = (body, ms = 60_000) => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, ms));

const lines = [
  "Mira keeps a stone in her pocket. She says it's for ballast.", "The long duct still has its one note.", "Elias eats at the table now, next to Mira.",
  "There's a second stone. Mira found it.", "One.\n\nTwo about Vess.", `Sela ${"walks ".repeat(80).trim()}.`, "Elias has a pencil."
];
const text = run(`return endingLaterText(${JSON.stringify(lines)});`);
const paragraphs = text.trim().split("\n\n");
for (const line of lines.flatMap(l => l.split("\n\n"))) assert.ok(paragraphs.some(p => p.includes(line)), `lost or cut in two: ${line}`);
assert.equal(text.replace(/\s+/g, "").length, lines.join("").replace(/\s+/g, "").length, "a line is printed twice, or added");
assert.ok(text.indexOf("Mira keeps") < text.indexOf("Mira found it") && text.indexOf("Mira found it") < text.indexOf("Elias eats"), "the lines about Mira are not together");
assert.ok(text.indexOf("Elias has a pencil") < text.indexOf("The long duct"), "a line about the ship comes before the people are done");
assert.ok(paragraphs.length < 6, `${paragraphs.length} paragraphs for eight lines`);
assert.equal(run(`return endingLaterText([]);`), "");

const FEATURES = ["beforeEndingLine", "greenEndingLine", "tenEndingLine", "newsEndingLine", "voiceEndingLine", "bareShipEndingLine", "tugEndingLine", "livesEndingLine", "hisEndingLine", "herEndingLine", "bandEndingLine", "blueEndingLine", "farewellEndingLine", "replyEndingLine", "daysLeftEndingLine", "bothEndingLine", "fileEndingLine", "leftSignLine", "dawnEndingLine", "courseEndingLine", "stopsEndingLine", "earlyEventsEndingLine",
  "ringEndingLine", "childEndingLine", "troubleEndingLine", "morePlacesEndingLine", "fartherPlacesEndingLine", "matterEndingLine", "radioEndingLine", "secretEndingLine", "roomsEndingLine", "asideEndingLine", "smallAnswersEndingLine", "nightsEndingLine", "listEndingLine", "bookEndingLine", "beforeEndingLine"];
const played = { lost: [], sizes: [], titles: {} };
for (let from = 1; from <= 60; from += 10) {
  const part = run(`
    const r = { lost: [], sizes: [], titles: {} };
    for (let seed = ${from}; seed < ${from} + 10; seed++) {
      const rnd = seededRandom(seed * 6113);
      cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = "";
      Math.random = rnd; beginFreshCampaign({ persist: false });
      for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
        const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
        if (!buttons.length) break;
        buttons[Math.floor(rnd() * buttons.length)].onclick();
      }
      const title = document.getElementById("ending-title").textContent, text = document.getElementById("ending-text").textContent;
      showWhatRemains(); const aboard = document.getElementById("what-remains-ship").textContent;
      if (!title) { r.lost.push(seed + " never ended"); continue; }
      r.titles[title] = 1; r.sizes.push(text.split("\\n\\n").length);
      if (title !== "The Yellow Circle" && !text.endsWith([endingLastWords(title), endingClosing(title)].filter(Boolean).join("\\n\\n"))) r.lost.push(seed + " " + title + " does not end on its last words");
      if (title === "The Quiet Ship") continue; // it takes none of them, and never did
      for (const [name, make] of Object.entries({ ${FEATURES.join(", ")} })) {
        for (const line of String(make(title) || "").split("\\n\\n")) if (line.trim() && text.includes(line.trim()) === aboard.includes(line.trim())) r.lost.push(seed + " " + title + " " + name + ": " + line);
      }
    }
    return r;`);
  played.lost.push(...part.lost); played.sizes.push(...part.sizes); Object.assign(played.titles, part.titles);
}
assert.deepEqual(played.lost, []);
assert.equal(played.sizes.length, 60);
const middle = [...played.sizes].sort((a, b) => a - b)[30];
// SUN-REBUILD-SHIP-01: 17 and 25 for the paragraph about the rooms.
assert.ok(middle <= 17 && Math.max(...played.sizes) <= 25, `an ending is ${middle} paragraphs, and at most ${Math.max(...played.sizes)}`);
assert.ok(Object.keys(played.titles).length >= 4, `only ${Object.keys(played.titles)}`);

const told = run(`
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], ORDERS = ["hold", "comfort", "transmission", "endure"], r = { bad: [], orders: {}, broken: [] };
  const NAMES = Object.fromEntries(WHO.map(k => [k, crewFirstName(k)]));
  const BUILD = {
    living: final => buildLivingShipText(voicesFor("future"), voicesFor("living"), state.embryos, final), quiet: final => buildQuietShipText([], "living", final),
    burning: final => buildStillBurningText("vent", "future", final, null), fracture: final => buildFractureText("future", "watch", "suppress", ["One", "Two"], voicesFor("future"), voicesFor("living"), final),
    dark: final => buildLongDarkText(final, null, 40, "living", 20, 20) };
  for (const [name, build] of Object.entries(BUILD)) for (const dead of [[], ...WHO.map(k => [k]), ["elias", "jiro", "mira"], ["lena", "tomas", "sela"], WHO]) {
    resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true; for (const k of dead) kill(k, "test");
    const texts = ORDERS.map(final => build(final) + endingLastWords({ living: "The Living Ship", quiet: "The Quiet Ship", burning: "Still Burning", fracture: "Fracture", dark: "The Long Dark" }[name]));
    if (new Set(texts).size !== 4) r.orders[name] = dead;
    for (const text of texts) {
      if (/undefined|\\[object|NaN|—|  /.test(text)) r.broken.push(name + ": " + text);
      for (const k of dead) if (new RegExp("\\\\b" + NAMES[k] + "\\\\b").test(text.replace("Early on, you asked Elias who was talking against you.", ""))) r.bad.push(name + " names " + k);
    }
  }
  return r;`);
assert.deepEqual(told, { bad: [], orders: {}, broken: [] });
const memories = run(`resetRunState(); const bad = [], say = m => { state.memories = [m]; return endingMemoryLine(); };
  const whole = { "Spent a night with": ["Spent a night with Vess on the way back.", "Spent a night with Amara and Tomas in the baths, with the showers running."],
    "Amara offered absolution": ["Amara offered absolution for Dr. Lena Voss"], "Amara withheld absolution": ["Amara withheld absolution for Marcus Rourke"],
    "Spent the last night before landing with": ["Spent the last night before landing with Sela."], "Spent an ordinary night with": ["Spent an ordinary night with Mira.", "Spent an ordinary night with Mira, in a pink room with hot water."],
    "Played one more hand with": ["Played one more hand with Amara, for clothes."], "Nine minutes in the outer lock with": ["Nine minutes in the outer lock with Lena, and nobody hurried the clock."],
    "Forty minutes with": ["Forty minutes with Vess, and neither of you weighed anything."],
    "You promised ": Object.keys(BEFORE_LAST_ORDER).filter(k => !["jiro", "vess"].includes(k)).map(k => "You promised " + crewFirstName(k) + ": something."),
    "Jiro showed you the one fix he never took": ["Jiro showed you the one fix he never took. Nobody else knows.", "Jiro showed you the one fix he never took, and wrote \\"estimated\\" beside it."] };
  const lines = PRIVATE_MEMORY_OPENINGS.flatMap(o => whole[o] || [o + " and more."])
    .map(m => { const line = say(m); if (!line || /still sits|undefined|\\$1|Dr\\./.test(line)) bad.push(m + " -> " + line); return line; });
  const pair = say("Spent an ordinary night with Amara and Tomas."); if (!pair.includes("Amara and Tomas")) bad.push(pair);
  state.promises.mira = "kept"; if (!say("You promised Mira the living decide what the future becomes.").endsWith("You kept it.")) bad.push("kept");
  state.promises.mira = "broken"; if (!say("You promised Mira the living decide what the future becomes.").endsWith("You didn't keep it.")) bad.push("broken");
  return { bad, n: lines.length };`);
assert.deepEqual(memories.bad, []);
console.log(`PASS sun-playerflow-ending-shape (60 runs, ${middle} paragraphs in the middle one, ${Object.keys(played.titles).length} endings; 5 rewritten endings, 12 rosters, 4 last orders)`);
