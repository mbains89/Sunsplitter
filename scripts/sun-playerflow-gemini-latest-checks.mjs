#!/usr/bin/env node
// SUN-GEMINI-FULL-10: what Gemini's last round of the week found in the newest game.
//   A. an emergency behind a patch that was never made doesn't speak of one; without a landing the ship isn't "going down";
//   B. whoever is left alone, or the two of you, aren't told about "everybody";
//   C. Elias brings his watch, and not the keys that you took; the dying ship has no evenings left;
//   D. names that were keys; the shut doors of a run's own stories; a card that was burned.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const runtime = createStressRuntime(fileURLToPath(new URL("..", import.meta.url)));
const wrong = JSON.parse(runtime.evaluate(`JSON.stringify((() => { const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const text = id => { const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };
  const only = (...who) => { resetRunState(); for (const other of LIVING_CREW_KEYS) if (who.includes(other)) { if (["tomas", "jiro", "vess"].includes(other)) state.recovered[other] = true; } else if (["tomas", "jiro", "vess"].includes(other)) delete state.recovered[other]; else kill(other, "test"); };
  // A
  for (const telling of ["a", "b"]) { resetRunState(); state.flags.telling = telling; say(!/patch/.test(text("act3_lethal_elias_order")), "A: a patch that nobody made, " + telling); state.flags.ship_memory = "jury_rig"; say(/patch/.test(text("act3_lethal_elias_order")), "A: the patch, " + telling); }
  resetRunState(); state.flags.final = "hold"; state.embryos = 20; say(!/going down to/.test(text("order_out")), "A: going down without a landing");
  // B
  only("mira"); const asks = text("reckon_public"); say(/Mira: One question/.test(asks) && !/in front of everybody/.test(asks), "B: Mira asks, and there's nobody to hear: " + asks.slice(-160)); only(); say(!/nobody will/.test(text("reckon_public")), "B: nobody to ask");
  only("amara"); say(/the two of you/.test(text("breath_bath")), "B: two in the bath: " + text("breath_bath").slice(0, 300));
  // C
  resetRunState(); state.flags.packs = "keys"; say(/watch sheet/.test(text("off_duty")) && !/all his keys/.test(text("off_duty")), "C: the keys that you took"); delete state.flags.packs; say(/all his keys/.test(text("off_duty")), "C: the keys that he has");
  // D
  resetRunState(); state.flags.list_read = true; state.flags.list_boat = "passed"; for (const end of ["nothing", "blank", "count"]) { state.flags.circle_log = end; say(!/down the side/.test(listRemainsLine()), "D: a card that has gone, " + end); }
  for (let i = 0; i < 300; i++) { Math.random = seededRandom(i * 17 + 5); beginFreshCampaign({ persist: false }); cancelCinematic(); const own = state.flags.own.split("-").map(ownWho); say(!OWN_LATE.every(who => own.includes(who)), "D: all three who come aboard late have a story, and there isn't room"); }
  resetRunState(); state.romance.mira = state.romance.lena = true; state.romance.sela = true; say(!/meeting about you," says Mira/.test(text("the_bunks")), "D: Mira is under the bed");
  return [...new Set(wrong)]; })())`, 100_000));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-gemini-latest");
