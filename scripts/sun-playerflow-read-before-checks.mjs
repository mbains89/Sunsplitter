// SUN-READ-BEFORE-01 (L-065): on "paced", a paragraph that this browser has shown before doesn't wait for a tap.
// Drives the real scripts through simulate.loadGame, over a small paragraph DOM. Checks that:
//   1. a first visit takes one tap for each paragraph, as before, and a second one takes none;
//   2. a screen waits at each new paragraph below its first one and nowhere else, and every paragraph is still printed, in its place;
//   3. "Text: instant" and "Show all" keep the marks too, and a screen that was left waiting keeps none;
//   4. only marks are stored, never words, at most READ_BEFORE_MAX of them; a bad value reads as empty;
//   5. a full store costs no save: the marks go first, then the kept private hours; "Forget this ship" clears them.
//   6. SUN-DIM-READ-01: nothing is dimmed until a run has been finished here; then every paragraph read before is, and no new
//      one; coming back to a saved screen dims nothing; the setting turns it off and stays out of the run.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const r = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const story = document.getElementById("story"), out = {}; let cached = null, nodes = [];
  story.querySelectorAll = selector => { if (selector !== ".scene-text > p") return []; if (story.innerHTML !== cached) { cached = story.innerHTML;
    nodes = (cached.match(/<p>[\\s\\S]*?<\\/p>/g) || []).map(markup => { const p = document.createElement("p"); p.innerHTML = markup.slice(3, -4); p.textContent = p.innerHTML.replace(/<[^>]+>/g, " "); return p; }); } return nodes; };
  const blocks = () => story.querySelectorAll(".scene-text > p"), hidden = () => blocks().filter(p => p.classList.contains("reveal-hidden")).length;
  const go = id => { showScene(id, { skipOnEnter: true, firstView: true }); return hidden(); };
  const taps = () => { let n = 0; while (sceneReveal && n < 99) { advanceSceneReveal("pointer"); n++; } return n; };
  localStorage.clear(); resetRunState(); showScreen("game");
  const first = go("vault_reveal"), total = blocks().length; out.first = [first === total - 1, taps() === total - 1, hidden()];
  const html = story.innerHTML; out.again = [go("vault_reveal"), !!sceneReveal, story.innerHTML === html];
  const words = blocks().map(p => p.textContent);
  // One paragraph in the middle is new.
  localStorage.clear(); noteRead(words.filter((w, i) => i !== 3)); out.one = [go("vault_reveal"), !!sceneReveal];
  localStorage.clear(); noteRead(words.filter((w, i) => i !== 3 && i !== 5)); out.mid = [go("vault_reveal") === total - 3, blocks()[3].classList.contains("reveal-hidden"), taps(), hidden()];
  localStorage.clear(); noteRead(words.filter((w, i) => i !== 0 && i !== 4)); out.two = [go("vault_reveal") === total - 4, blocks()[4].classList.contains("reveal-hidden"), taps(), hidden()];
  localStorage.clear(); go("vault_reveal"); advanceSceneReveal("pointer"); out.left = localStorage.getItem(READ_BEFORE_KEY); finishSceneReveal("pointer"); out.all = go("vault_reveal");
  localStorage.clear(); setTextPace("instant"); go("vault_reveal"); setTextPace("paced"); out.instant = go("vault_reveal");
  const raw = localStorage.getItem(READ_BEFORE_KEY); out.raw = [raw.length === words.length * READ_BEFORE_WIDTH, /^[0-9a-z]+$/.test(raw)];
  out.run = JSON.stringify(snapshotState()).includes("read_before");
  noteRead(Array.from({ length: READ_BEFORE_MAX + 50 }, (_, i) => "paragraph number " + i)); out.cap = localStorage.getItem(READ_BEFORE_KEY).length / READ_BEFORE_WIDTH === READ_BEFORE_MAX && hasReadBefore("paragraph number " + (READ_BEFORE_MAX + 49)) && !hasReadBefore(words[0]);
  out.bad = ["{}", "abc", "ABCDE", "[1]"].map(value => { localStorage.setItem(READ_BEFORE_KEY, value); return go("vault_reveal") === total - 1; });
  // A full store.
  const real = localStorage.setItem.bind(localStorage), order = []; localStorage.clear(); resetRunState(); noteRead(words); real(PRIVATE_HOURS_KEY, JSON.stringify({ v: 1, hours: [], endings: {} }));
  const full = need => { localStorage.setItem = (key, value) => { if (key === "probe" && need.some(k => localStorage.getItem(k) !== null)) throw new Error("full"); real(key, value); }; };
  full([READ_BEFORE_KEY]); putSaveBytes("probe", "1"); order.push(localStorage.getItem("probe"), localStorage.getItem(READ_BEFORE_KEY), localStorage.getItem(PRIVATE_HOURS_KEY) !== null);
  localStorage.removeItem("probe"); full([PRIVATE_HOURS_KEY]); putSaveBytes("probe", "2"); order.push(localStorage.getItem("probe"), localStorage.getItem(PRIVATE_HOURS_KEY));
  localStorage.setItem = (key, value) => { if (key === "probe") throw new Error("full"); real(key, value); }; let threw = false; try { putSaveBytes("probe", "3"); } catch (e) { threw = true; } order.push(threw);
  localStorage.setItem = real; out.order = order; out.kept = hasReadBefore(words[0]);
  noteRead(words); confirmMemoryForget(); out.forgot = [localStorage.getItem(READ_BEFORE_KEY), hasReadBefore(words[0])];
  // Dimmed.
  const dim = () => blocks().map(p => p.classList.contains("read-before"));
  localStorage.clear(); resetRunState(); noteRead(words.filter((w, i) => i !== 3)); go("vault_reveal"); const firstRun = dim();
  shipMemoryUpdate(m => { m.runs = 1; return m; }); localStorage.removeItem(READ_BEFORE_KEY); noteRead(words.filter((w, i) => i !== 3)); go("vault_reveal"); const later = dim();
  cached = null; story.innerHTML = ""; showScene("vault_reveal", { skipOnEnter: true, resume: true });
  out.dim = [firstRun.some(Boolean), later.every((d, i) => d === (i !== 3)), dim().some(Boolean)];
  const root = document.documentElement = document.createElement("html"), button = document.getElementById("btn-dim-read"), run = JSON.stringify({ ...snapshotState(), savedAt: 0 }), seen = () => [readDimRead(), button.textContent, root.getAttribute("data-dim-read") || ""];
  syncDimRead(); out.setting = [seen(), (toggleDimRead(), seen()), localStorage.getItem(DIM_READ_KEY), (toggleDimRead(), seen()), run === JSON.stringify({ ...snapshotState(), savedAt: 0 })];
  return out;
})())`));

assert.deepEqual(r.first, [true, true, 0], "a first visit takes a tap for each paragraph");
assert.deepEqual(r.again, [0, false, true], "a second visit shows the same screen whole");
assert.ok(r.one[0] > 0 && r.one[1], "a new paragraph below known ones waits for the tap that scrolls to it");
assert.deepEqual(r.mid, [true, true, 2, 0], "a screen that starts on something read opens up to its first new paragraph, and waits there and at the second");
assert.deepEqual(r.two, [true, true, 1, 0], "the wait is at the new paragraph and nowhere else");
assert.equal(r.left, null, "a screen that was left waiting is not marked");
assert.deepEqual([r.all, r.instant], [0, 0], "Show all and Text: instant mark a screen");
assert.deepEqual(r.raw, [true, true], "marks and nothing else are stored");
assert.ok(!r.run && r.cap);
assert.deepEqual(r.bad, [true, true, true, true]);
assert.deepEqual(r.order, ["1", null, true, "2", null, true], "a save never fails for the sake of the marks");
assert.ok(r.kept, "the session keeps the marks that storage gave up");
assert.deepEqual(r.forgot, [null, false]);
assert.deepEqual(r.dim, [false, true, false], "only on a later run, only what was read before, and not on coming back");
assert.deepEqual(r.setting, [["on", "Read before: dimmed", ""], ["off", "Read before: as new", "off"], "off", ["on", "Read before: dimmed", ""], true]);
console.log("PASS sun-playerflow-read-before: a tap for each new paragraph and none for the rest; marks only; saves come first");
