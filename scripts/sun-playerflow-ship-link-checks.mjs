#!/usr/bin/env node
// SUN-SEND-A-SHIP-01 (L-065): a ship sent to somebody else as a link.
//   A. a ship put into a link and read on a device that has never played, or has just played another ship, is the same ship,
//      down to the secret, and What Remains says that it was sent;
//   B. a day's ship is still that day's;
//   C. a link that is damaged, made up or far too long gives no ship, and the run starts all the same;
//   D. a first run flies it without being asked; later runs find it chosen on the Commander panel, and can take another; it is offered once;
//   E. the link has nothing in it but what was drawn: not the callsign, not an order; the words that go with it count who is alive.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
Object.assign(rt.context, { btoa, atob }); // every browser has them
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], realRandom = Math.random, fact = "Somebody sent you this ship.";
  const start = (seed, opts) => { cancelCinematic(); Math.random = seededRandom(seed); if (!beginFreshCampaign({ persist: true, slot: 1, ...opts })) wrong.push("did not start"); cancelCinematic(); };
  const ship = () => JSON.stringify(SHIP_DRAWS.map(key => state.flags[key]));
  const facts = () => whatRemainsFacts().join(" ");
  const nothing = () => { localStorage.clear(); resetRunState(); };
  const codes = {}; let longest = 0;

  // A.
  for (let seed = 1; seed <= 40; seed++) {
    nothing(); start(seed, {}); if (seed % 3) drawSecret();
    const was = ship(), who = state.flags.secret || "same", code = shipCode(lastShip());
    codes[code] = 1; longest = Math.max(longest, code.length);
    if (!/^[A-Za-z0-9_-]+$/.test(code)) wrong.push("a link that a message would break");
    nothing(); if (seed % 2) start(seed + 900, {});
    const got = shipFromCode(code); if (!got) { wrong.push(seed + ": not read"); continue; }
    start(seed + 300, { ship: got });
    if (ship() !== was) wrong.push(seed + ": another ship"); if (state.flags.again !== who) wrong.push(seed + ": another secret");
    if (Object.keys(state.flags).some(key => /_was$/.test(key))) wrong.push(seed + ": passes something over");
    if (facts().split(fact).length !== 2 || facts().includes("same ship as the run before")) wrong.push(seed + ": What Remains leaves it out");
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(seed + ": does not import");
    start(seed + 600, { again: true }); if (ship() !== was || state.flags.ship_sent) wrong.push(seed + ": flown again, it isn't the player's own");
    start(seed + 700, {}); if (state.flags.ship_sent || state.flags.again) wrong.push(seed + ": the usual run after it");
  }
  // B.
  nothing(); start(3, { day: "2026-12-25" }); const day = ship(), dayCode = shipCode(lastShip()); nothing(); start(4, { ship: shipFromCode(dayCode) });
  if (state.flags.day !== "2026-12-25" || ship() !== day || !facts().includes(fact)) wrong.push("a day's ship");
  // C.
  nothing(); start(5, {}); const good = shipCode(lastShip()), list = JSON.parse(atob(good.replace(/-/g, "+").replace(/_/g, "/")));
  const pack = value => btoa(typeof value === "string" ? value : JSON.stringify(value));
  const swap = (at, value) => { const copy = [...list]; copy[at] = value; return pack(copy); };
  const bad = ["", "x", "%%%", good.slice(0, -9), pack("{"), pack({}), pack([]), pack(null), swap(0, 2), swap(2, "rourke"), swap(2, "<b>"), swap(3, "<img src=x>"), swap(3, 0), "A".repeat(5000),
    ...SHIP_DRAWS.map((key, i) => swap(i + 3, "<b>nobody</b>"))];
  for (const code of bad) if (shipFromCode(code)) wrong.push("reads " + code.slice(0, 40));
  if (!shipFromCode(good)) wrong.push("a whole link after the damaged ones");
  // D.
  const open = code => { location.hash = "#ship=" + code; readSentShip(); }, line = () => document.getElementById("title-sent").textContent;
  nothing(); sentShip = null; open(good); const mine = JSON.stringify(shipFromCode(good).flags.act1_drawn);
  if (!line().includes("it's yours")) wrong.push("the title says nothing");
  Math.random = seededRandom(77); startGame(); cancelCinematic();
  if (!state.flags.ship_sent || JSON.stringify(state.flags.act1_drawn) !== mine) wrong.push("a first run got another ship");
  if (sentShip || line()) wrong.push("offered twice");
  nothing(); open(good + ".)"); if (!sentShip) wrong.push("a full stop after the link breaks it");
  nothing(); open("x"); startGame(); cancelCinematic(); if (line() || !state.flags.act1_drawn) wrong.push("a damaged link is still there after the run began");
  open("x"); if (sentShip || !line().includes("damaged")) wrong.push("a damaged link says nothing");
  open(good); offerLastShip(); const pick = document.getElementById("commander-ship");
  if (!readCommanderCreateDraft().ship) wrong.push("a later run isn't offered it");
  for (const other of ["", "today", "again"]) { pick.value = other; if (readCommanderCreateDraft().ship) wrong.push("another ship can't be taken"); }
  sentShip = null; pick.value = "";
  nothing(); start(6, {}); if (state.flags.ship_sent) wrong.push("a run that didn't take it has it");
  // E.
  state.commanderCallsign = "Wren"; state.flags.rourke = "stayed"; const plain = atob(shipCode(lastShip()).replace(/-/g, "+").replace(/_/g, "/"));
  if (/Wren|stayed|rourke/.test(plain)) wrong.push("the link tells about the player");
  const all = Object.keys(crew).filter(isAlive); const said = [shipLinkWords()];
  while (Object.keys(crew).filter(isAlive).length > 1) kill(Object.keys(crew).filter(isAlive)[0], "test"); said.push(shipLinkWords());
  kill(Object.keys(crew).filter(isAlive)[0], "test"); said.push(shipLinkWords());
  Math.random = realRandom;
  return { wrong: [...new Set(wrong)].slice(0, 12), ships: Object.keys(codes).length, longest, said };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.equal(out.ships, 40);
assert.ok(out.longest < 700, `a link of ${out.longest} letters`);
assert.match(out.said[0], /^This is the ship that I had in Sunsplitter\. [A-Z][a-z]+ of my crew were still alive at the end\. It's yours now\.$/);
assert.match(out.said[1], /One of my crew was still alive/);
assert.match(out.said[2], /None of my crew were still alive/);
console.log(`PASS sun-playerflow-ship-link (40 ships sent, the longest link ${out.longest} letters)`);
