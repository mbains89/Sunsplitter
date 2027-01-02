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
  // SUN-OUTSIDE-FINDINGS-04. An answer that asks about the run is read when it's pressed, not when the game loads.
  const reply = (id, n) => JSON.stringify(scenes[id].choices.at(n).reply);
  start({ before: "coat", said_relay: "off" }); r.late = [/the Commander's is under them/.test(reply("file_back", -1)), /switched the relay on again/.test(reply("left_fact", -1))];
  // Lines that could never come up.
  const aboard = (flags, dead = [], ...back) => { start(flags); for (const who of back) state.recovered[who] = true; for (const who of dead) kill(who, "x"); };
  r.never = [];
  for (const [telling, round] of TOLD) { aboard({ telling, round }, [], "jiro"); r.never.push(/on half/.test(say("left_tomas"))); aboard({ telling, round }); r.never.push(/leven hundred liters/.test(say("left_tomas"))); }
  aboard({ telling: "b", round: "2" }); r.never.push(/trays about/.test(say("left_tomas_dark")));
  aboard({ left_jiro: "locked" }, [], "tomas"); r.never.push(/Tomas had things to say/.test(say("left_jiro_quiet"))); aboard({}, ["sela"]); r.never.push(/asked us to wait/.test(say("trouble_page")));
  // Pictures and pages that say what the words say.
  start({ trays_dead: true, months: "x" }); r.meal = [scenes.warmth_meal.image]; start({ trays_dead: true }); r.meal.push(scenes.warmth_meal.image); start({ breath_answer: "garden" }); r.meal.push(scenes.warmth_meal.image);
  start({ sun_doctrine: "scrubbed" }); state.romance.sela = true; r.over = journalThreads().find(t => t.id === "love_sela").words;
  aboard({ press_who: "vess", home_end: "apart" }, [], "vess"); state.trust.vess = 0; for (const who of ["lena", "elias", "mira", "amara", "sela"]) state.trust[who] = 90; r.away = [refusers().includes("vess"), whyNotAsk()];
  // Free time: the one who was named stays named, a friend's hour isn't a night, and your last visit is what its room shows.
  aboard({ orders: "big", evenings: 3, week_at: 0, week_here: weekJoin(LIVING_CREW_KEYS), week_seen: "" }, [], "tomas", "jiro", "vess"); state.scene = "act3_spine_next"; weekTurns();
  const named = weekDue(); for (const who of LIVING_CREW_KEYS) if (who !== named) state.trust[who] = 99; r.named = [!!named, weekDue() === named, state.flags.week_due === named, weekPrivate({ next: "bond_elias", alive: "elias" }), weekPrivate({ next: "bond_mira", alive: "mira" })];
  start({ hangouts: "swear_sela-wrestle_elias" }); r.trace = [shipFresh(), shipTraces("galley").at(-1)]; state.flags.hangouts = "swear_sela-wrestle_elias-rounds_elias"; r.trace.push(shipTraces("galley").at(-1));
  aboard({}, [], "tomas"); Object.assign(state, { integrity: 40, supplies: 20 }); const heard = new Set(); for (let n = 0; n < 8; n++) { state.flags.evenings = n; shipHeard().flat().forEach(line => heard.add(line[1])); } r.worn = SHIP_WORN.filter(line => heard.has(line[1])).length;
  // Forgetting that fails can be tried again, and an imported run's chapter starts from what it has.
  localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify({ ...shipMemoryEmpty(), runs: 3 })); shipMemoryRead(); const real = localStorage.removeItem; localStorage.removeItem = () => { throw new Error("no"); }; shipMemoryForget(); localStorage.removeItem = real; r.forget = shipMemoryRead().runs; shipMemoryForget();
  start({ chapter: 3, chapter_from: 40 }); chapterGate("corridor", {}); r.chapter = state.flags.chapter_from;
  // SUN-OUTSIDE-FINDINGS-05. An order's price in embryos is what will be left, and letting Lena say no is never too dear.
  start(); Object.assign(state, { embryos: 100 }); const price = by => formatEffectsHtml({ embryos: by }).replace(/<[^>]*>/g, "").trim(); r.price = [price(-28)]; state.embryos = 5; r.price.push(price(-28));
  aboard({ telling: "b", round: "2", orders: "big", events: state.flags.events }); drawEventOrder(); Object.assign(state.flags, { telling: "b", round: "2", orders: "big" }); state.cohesion = 3; r.no = [lenaSaysNo(), weighedChoices("act3_lethal_lena_clock", lenaSaysNoChoices()).filter(choiceIsOpen).some(c => c.flag.alarm_lena === "hers")];
  // The baths that gave their pumps away were opened all the same.
  const key = ROOM_KEYS.filter(k => k !== "baths").slice(0, 4).concat("baths"); start({ rooms_draw: ROOM_KEYS.filter(k => key.includes(k)).join("-"), rooms_stop: "1", rooms_fixed: "baths", given: "baths" }); r.baths = [whatRemainsRoomsFact(), roomsFinalLine()];
  // Nobody that you went out with says that you walked past. A wrong turn isn't offered twice. Everybody is at the two suppers.
  start({ crisis: "cut", date_mira: "x" }); state.romance.lena = true; Object.assign(state.affinity, { lena: 80, mira: 0, elias: 0 }); Object.assign(state.trust, { mira: 20, elias: 20 }); r.passed = [relationshipDebtors().includes("mira"), debtPassedBy().includes("mira"), debtPassedBy().includes("elias")];
  start({ duct_rule: "warm", duct_step: "2", duct_wrong: "0" }); const ways = () => scenes.duct_fork.choices; const wrong = ways().find(c => c.flag.duct_wrong); Object.assign(state.flags, wrong.flag); r.duct = [ways().length, ways().some(c => c.text === wrong.text), ways().some(c => c.next === "duct_stuck")]; state.flags.duct_wrong = "1"; r.duct.push(ways().length);
  aboard({}, [], "jiro", "vess"); state.cohesion = 20; r.supper = [/Mira and Vess are eating in the doorway/.test(say("last_plates")), sceneHead("last_plates").title]; kill("elias", "x"); r.supper.push(/stop talking/.test(say("last_plates"))); state.cohesion = 60; r.supper.push(sceneHead("last_plates").title);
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
assert.deepEqual(out.late, [true, true]); assert.ok(out.never.every(Boolean), "a line that can't come up: " + out.never);
assert.deepEqual(out.meal, ["images/hydroponics.jpg", "images/tomas_bare_racks.jpg", "images/dark_bay.jpg"]); assert.match(out.over, /That stopped/); assert.deepEqual(out.away, [true, null]);
assert.deepEqual(out.named, [true, true, true, false, true]); assert.equal(out.trace[0], "galley"); assert.match(out.trace[1], /elbow/); assert.match(out.trace[2], /elbow/); assert.equal(out.worn, 4);
assert.equal(out.forget, 3); assert.equal(out.chapter, 0);
assert.deepEqual(out.price, ["-28% Embryos (72% left)", "-5% Embryos (all that's left)"]); assert.deepEqual(out.no, [true, true]);
assert.match(out.baths[0], /^You opened the baths, and left .* shut\. Later you took the pumps out/); assert.match(out.baths[1], /the other four rooms are still shut/);
assert.deepEqual(out.passed, [true, false, true]); assert.deepEqual(out.duct, [2, false, true, 3]);
assert.deepEqual(out.supper, [true, "There are two suppers, and a plate for you at both", false, "Nobody will say what's wrong"]);
console.log("outside findings: ok");
