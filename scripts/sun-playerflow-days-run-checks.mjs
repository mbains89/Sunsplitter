#!/usr/bin/env node
// SUN-DAYS-RUN-01 (L-065, L-067): today's ship. A run started as today's ship draws everything from its date.
//   A. two players with different last runs, and different chance, get the same ship on the same day, down to the secret;
//   B. thirty days in a row are thirty different ships, and every draw comes up on some day;
//   C. any other run ignores the date, draws by chance, and says nothing about a day;
//   D. a day's run ends, exports and imports; a date that isn't one is refused; What Remains and the picture say which day;
//   E. the Commander panel offers it, off by default, and starts it with the player's own date.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const select = /<select id="commander-ship"[\s\S]*?<\/select>/.exec(readFileSync(resolve(ROOT, "index.html"), "utf8"))[0];
assert.deepEqual([...select.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]), ["", "today"]);
assert.match(select, /<option value="" selected>/);

const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], realRandom = Math.random;
  const start = (seed, day) => { cancelCinematic(); Math.random = seededRandom(seed); if (!beginFreshCampaign({ persist: true, slot: 1, day })) wrong.push("did not start"); cancelCinematic(); };
  // Everything that was drawn: the flags of a new run, but for which telling it is, and then the secret.
  const ship = () => { const flags = { ...state.flags }; delete flags.telling; delete flags.round; drawSecret(); flags.secret = state.flags.secret; return JSON.stringify(flags, Object.keys(flags).sort()); };
  const days = Array.from({ length: 60 }, (_, i) => runDay(new Date(2026, 11, 25 + i)));

  // A. and B.
  const ships = {}, seen = {};
  localStorage.clear(); resetRunState();
  for (const day of days) {
    start(1, ""); start(2, day); const one = ship();
    if (Object.keys(state.flags).some(key => /_was$/.test(key))) wrong.push(day + " looked at the last run");
    localStorage.clear(); resetRunState(); start(3, day); if (ship() !== one) wrong.push(day + " is two different ships");
    ships[one] = 1;
    for (const key of ["aside", "secret", "matter", "annex_trouble", "blister_trouble"]) (seen[key] = seen[key] || {})[state.flags[key]] = 1;
    // the secret is still the same person when somebody else is already dead, and goes to the living when it can't be
    state.flags.side_long = "secret"; drawSecret(); // SUN-BIG-ORDERS-01: the secret takes turns with the other side stories
    seen.secret[state.flags.secret] = 1; const who = state.flags.secret, other = SECRET_HOLDERS.find(k => k !== who);
    delete state.flags.secret; kill(other, "test"); drawSecret(); if (state.flags.secret !== who) wrong.push(day + ": the secret moved");
    delete state.flags.secret; kill(who, "test"); drawSecret(); if (!state.flags.secret || !isAlive(state.flags.secret)) wrong.push(day + ": the dead keep the secret");
  }
  // C.
  const usual = {};
  for (let i = 0; i < 12; i++) { start(100 + i, ""); if (state.flags.day || whatRemainsFacts().join(" ").includes("the ship of")) wrong.push("a usual run has a day"); usual[ship()] = 1; }
  start(7, "2026-02-30"); if (state.flags.day) wrong.push("a day that isn't one");
  start(8, days[0]); start(9, ""); if (!state.flags.aside_was || state.flags.aside === state.flags.aside_was) wrong.push("the run after a day's run forgot what it had");
  // D.
  const ends = {};
  for (let seed = 1; seed <= 24; seed++) {
    start(seed, days[seed % 60]); const rnd = seededRandom(seed * 77);
    document.getElementById("ending-title").textContent = "";
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      const open = document.getElementById("choices").children.filter(b => !b.disabled && typeof b.onclick === "function");
      if (!open.length) { wrong.push("stuck at " + state.scene); break; }
      open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic();
    }
    const title = document.getElementById("ending-title").textContent; if (!title) { wrong.push("no ending for " + seed); continue; } ends[title] = 1;
    const said = "You flew the ship of " + runDayWords(days[seed % 60]) + ".";
    if (!whatRemainsFacts().join(" ").includes(said)) wrong.push("What Remains leaves the day out");
    if (endingCardFacts().day !== runDayWords(days[seed % 60])) wrong.push("the picture leaves the day out");
  }
  start(5, days[0]);
  const raw = JSON.stringify(snapshotState());
  if (!validImportedSnapshot(JSON.parse(raw))) wrong.push("a day's run does not import");
  for (const bad of ["today", "2026-13-01", "2026-02-30", "<b>", 5, true]) { const file = JSON.parse(raw); file.flags.day = bad; if (validImportedSnapshot(file)) wrong.push("imports the day " + bad); }
  // E.
  localStorage.clear(); resetRunState();
  const pick = document.getElementById("commander-ship");
  pick.value = ""; if (readCommanderCreateDraft().day !== "") wrong.push("on by default");
  pick.value = "today"; pendingNewRunSlot = 1; const before = runDay(); commitNewRunWithCommander(); cancelCinematic();
  if (![before, runDay()].includes(state.flags.day)) wrong.push("started " + state.flags.day);
  pick.value = ""; Math.random = realRandom;
  return { wrong: [...new Set(wrong)].slice(0, 12), ships: Object.keys(ships).length, usual: Object.keys(usual).length, ends: Object.keys(ends).length,
    seen: Object.fromEntries(Object.entries(seen).map(([key, values]) => [key, Object.keys(values).length])) };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.equal(out.ships, 60);
assert.equal(out.usual, 12);
// SUN-BIG-ORDERS-01: "none of them this time" counts as one of the ways now. The secret is asked for on every day, so all five people have it on some day.
assert.deepEqual(out.seen, { aside: 6, secret: 6, matter: 4, annex_trouble: 4, blister_trouble: 4 });
assert(out.ends >= 2);
console.log(`PASS sun-playerflow-days-run (60 days, 60 ships, 24 runs to ${out.ends} endings)`);
