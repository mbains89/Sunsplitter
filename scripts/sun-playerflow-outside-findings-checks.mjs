// SUN-OUTSIDE-FINDINGS-02: the faults in the code that Gemini and Claude found by reading it, each set up the way the game gets there.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);
Object.assign(runtime.context, { btoa, atob });
const run = code => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, 120_000));
const out = run(`
  const r = {}, start = (flags = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "x"); Object.assign(state.flags, flags); };
  // A ship link from before "calm" had a place in the list, and one from after.
  cancelCinematic(); localStorage.clear(); beginFreshCampaign({ persist: false }); cancelCinematic();
  const code = shipCode(lastShip()), list = JSON.parse(atob(code.replace(/-/g, "+").replace(/_/g, "/"))), old = list.slice(); old.splice(3 + SHIP_DRAWS.indexOf("calm"), 1);
  const now = shipFromCode(code), before = shipFromCode(btoa(JSON.stringify(old)));
  delete now.flags.calm; r.link = [!!before, before && JSON.stringify(now) === JSON.stringify(before)];
  // The journal: an order in a scene whose name only begins like the thread's, and who died in the lower ring.
  start(); const order = (thread, ...ids) => { runBacklog = { gap: false, entries: ids.map(id => ({ s: id, t: "x", c: "order in " + id })) }; return journalLast({ scenes: [thread] }).order; };
  r.orders = [order("aftermath", "aftermath", "aftermath_seal_order"), order("rounds", "rounds", "rounds_elias"), order("act3_reckoning", "act3_reckoning_cut", "act3_reckoning_briefing"), order("act2_tether", "act2_tether_rush", "act2_tether_lie"), order("breath_", "breath_hub")];
  const ring = () => journalThreads().find(thread => thread.id === "ring").words;
  start({ crisis: "cut" }); state.scene = "aftermath"; kill("amara", "her own fire"); r.ringCut = ring();
  start({ crisis: "vent" }); state.scene = "aftermath"; kill("amara", "vented with the lower ring"); kill("sela", "vented at twenty"); r.ringVent = ring();
  journalSeen = { ring: "x" }; applySnapshot(JSON.parse(JSON.stringify(snapshotState()))); r.seen = journalSeen;
  // Sela, painted over and let down.
  start({ sun_doctrine: "scrubbed" }); state.romance.sela = true; state.promises.sela = "broken"; r.sela = [selaPaintedOut(), crewRomance("sela")];
  // The way she's going: a vault that was shared out can still be enough to land.
  start({ vault_sacrifice: "split", orders: "big" }); Object.assign(state, { survivors: 7, embryos: 90 }); r.split = keptVault();
  Object.assign(state, { cohesion: 40 }); r.rule = aheadRule("cohesion"); ["amara", "sela", "lena", "elias"].forEach(who => kill(who, "x")); r.ruleFew = aheadRule("cohesion");
  // Your own hands, in bandages.
  start({ press: "self" }); state.crisisPath = "custody"; r.hands = HANG_HANDS.map(hangoutHurts);
  // Elias, when you kept the keys.
  r.packs = ["limited", "high"].map(elias_power => { start({ elias_power }); return /You put me on the doors/.test(scenes.packs_gone.text()); });
  start();
  // The pages of the run come back with the save that is still there.
  localStorage.clear(); localStorage.setItem(backlogKey(1), "pages"); const raw = backlogRaw(1); backlogClear(1); backlogPutBack(1, raw); r.pages = localStorage.getItem(backlogKey(1));
  // Batch 3. Lena gave Rourke the last course only if you had her try; and Mira tells you the week, as she said she would.
  r.course = ["stopped", "stayed", "tried"].map(rourke => { start({ rourke }); return LOVE_WAYS.lena_dying.more.map(way => /Rourke had/.test(way.text())); });
  r.week = [["a", "2"], ["b", "1"], ["a", "3"]].map(([telling, round]) => ["both", "living"].map(vault_priority => { start({ telling, round, vault_priority }); state.scene = "vault_sacrifice"; return /which week/.test(scenes.vault_sacrifice.text); }));
  // SUN-OUTSIDE-FINDINGS-03. What the vault gave up in the first days comes back at the fault and in the late crisis, in every telling.
  const TOLD = [["a", "2"], ["b", "1"], ["a", "3"]], say = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  r.power = TOLD.map(([telling, round]) => ["living", "future"].map(vault_priority => { start({ telling, round, vault_priority }); state.scene = "vault_sacrifice"; return /took (their|some of the vault's) power|had some of the vault's power/.test(say("vault_sacrifice")); }));
  r.heat = TOLD.map(([telling, round]) => ["living", "split", "future"].map(vault_sacrifice => { const t = vault_priority => { start({ telling, round, vault_sacrifice, vault_priority }); return say("act3_crisis_declare"); }; return t("living") !== t("both"); }));
  // Sela remembers whether you spoke to them before you came in. The torch on their side (lent) was her own, so there she knew.
  const sela = flags => { start({ orders: "big", act1_left: "none", ...flags }); return HANG_NOW.sela.filter(([key, when]) => ["told", "noise"].includes(key) && when()).map(([key]) => key).join(); };
  r.wall = [sela({ crisis: "cut" }), sela({ crisis: "self" }), sela({ crisis: "self", said_wall: "asked" }), sela({ crisis: "lent" }), sela({ crisis: "vent" }), (() => { start({ orders: "big", act1_left: "none", crisis: "cut" }); state.promises.sela = "made"; return HANG_NOW.sela.find(([key]) => key === "noise")[1](); })()];
  return r;`);
assert.deepEqual(out.link, [true, true], "an older ship link gives the same ship");
assert.deepEqual(out.orders, ["aftermath", "rounds", "act3_reckoning_cut", "act2_tether_rush", "breath_hub"].map(id => "order in " + id));
assert.match(out.ringCut, /Everybody got out/); assert.match(out.ringVent, /Amara and Sela died/); assert.equal(out.seen, null, "another run's journal isn't this one's");
assert.equal(out.sela[0], true); assert.equal(out.sela[1][0], "it's over"); assert.match(out.sela[1][1], /broke your promise/);
assert.equal(out.split, true); assert.match(out.rule, /they split up/); assert.doesNotMatch(out.ruleFew, /they split up/);
assert.ok(out.hands.every(Boolean), "nothing for bandaged hands"); assert.deepEqual(out.packs, [false, true]);
assert.equal(out.pages, "pages");
assert.deepEqual(out.course, [[false, false], [false, false], [true, true]]); assert.deepEqual(out.week, [[true, false], [true, false], [true, false]]);
assert.deepEqual(out.power, [[true, false], [true, false], [true, false]]); assert.deepEqual(out.heat, [[true, true, false], [true, true, false], [true, true, false]]);
assert.deepEqual(out.wall, ["noise", "noise", "told", "", "", false]);
console.log("outside findings: ok");
