// SUN-LOG-LINE-01 (L-054): on What Remains the player may leave one line in the log for whoever commands the ship next.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the form is there after a finished run and hidden when no finished run is on record;
//   2. the line is kept as one plain line of a hundred characters at most, and an empty one takes it out again;
//   3. the next run prints it at the command log, once, escaped, in place of the written entry, and nowhere else;
//   4. it is in no save and no run state, the next finished run starts a clean page, and "Forget this ship" takes it;
//   5. a stored value that is not a line is dropped, and the rest of the ship's memory survives it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const r = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const out = {}, form = document.getElementById("log-line"), input = document.getElementById("log-line-text"), chip = document.getElementById("log-line-chip");
  let runs = 0;
  const finish = () => {
    beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); showScreen("game");
    Object.assign(state, { survivors: 6, cohesion: 36, integrity: 28, supplies: 10 + ++runs }); Object.assign(state.flags, { final: "endure", vault_sacrifice: "split" });
    resolveEnding(); cancelCinematic(); showWhatRemains();
  };
  const write = text => { input.value = text; writeLogLine(); return [shipMemoryRead().last.line, input.value, chip.textContent]; };
  const log = () => { beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); showScreen("game"); showScene("status"); return document.getElementById("story").innerHTML; };
  localStorage.clear(); showLogLineForm(); out.noRun = form.classList.contains("hidden"); out.refused = (input.value = "x", writeLogLine(), chip.textContent);
  finish(); out.shown = !form.classList.contains("hidden"); out.blank = input.value;
  out.long = write("  é".repeat(70) + "x".repeat(99));
  out.tidy = write("  Count \\n the\\tpeople,\\u0007 <b>not</b> the $& boxes. ");
  out.saves = [1, 2, 3].map(slot => readRawSave(slot) || "").join("") + JSON.stringify(snapshotState());
  out.again = (showLogLineForm(), input.value);
  out.log = log(); out.saves += readRawSave(1);
  out.places = Object.keys(scenes).filter(id => shipRemembersEchoLine(id).includes("not</b>") && id !== "status");
  finish(); out.clean = [input.value, shipMemoryRead().last.line];
  write("Something."); out.empty = write("   "); out.written = log();
  finish(); write("Gone soon."); shipMemoryForget(); out.forgotten = [log(), localStorage.getItem(SHIP_MEMORY_KEY)];
  finish(); out.bad = [7, {}, "", " \\n "].map(line => { const m = shipMemoryRead(); m.last.line = line; localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify(m)); const back = shipMemoryRead(); return "line" in back.last || back.runs !== m.runs; });
  return out;
})())`));

assert.ok(r.noRun, "the form shows with no finished run on record");
assert.equal(r.refused, "The log can't be written to just now");
assert.ok(r.shown && r.blank === "", "the form is missing after a finished run, or has something in it");
assert.ok([...r.long[0]].length <= 100 && r.long[0].startsWith("é é"), "a long line is not cut to a hundred characters");
const LINE = "Count the people, <b>not</b> the $& boxes.";
assert.deepEqual(r.tidy, [LINE, LINE, "It's in the log"]);
assert.equal(r.again, LINE);
assert.ok(!/Count the people/.test(r.saves), "the line got into a save or the run");
assert.equal(r.log.split("older than your first entry").length, 2);
assert.match(r.log, /in your handwriting: (?:"|&quot;)Count the people, &lt;b&gt;not&lt;\/b&gt; the \$&amp; boxes\./);
assert.deepEqual(r.places, [], "the line is printed somewhere else too");
assert.ok(r.clean[0] === "" && r.clean[1] === null, "the next finished run does not start a clean page");
assert.ok(r.empty[0] === null && r.empty[2] === "The page is blank again");
assert.match(r.written, /in your handwriting: /);
assert.ok(!/in your handwriting|Gone soon/.test(r.forgotten[0]) && !/Gone soon/.test(r.forgotten[1] || ""), "Forget this ship leaves the line");
assert.ok(r.bad.every(x => !x), "a bad line was kept, or took the memory with it");
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
assert.match(html, /<label for="log-line-text">Leave a line in the log<\/label>/);
assert.match(html, /<input id="log-line-text" type="text" maxlength="100"/);
assert.match(html, /id="log-line-text"[^>]*onchange="writeLogLine\(\)"/, "Done on an iPhone only closes the keyboard, so leaving the field has to save");
console.log("PASS sun-playerflow-log-line");
