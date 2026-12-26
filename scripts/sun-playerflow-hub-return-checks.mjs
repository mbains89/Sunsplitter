// SUN-DIET-HUB-01 (D11 Deep, C01) — the corridor paragraph prints once a run.
// act3_spine_next is the post-vault hub; a run comes back to it about five times, and each visit
// used to print the same corridor paragraph. The first visit still prints it; a return prints one
// roster-neutral line, and the Tomas allusion still fires on whichever visit consumes it. A return
// is read from existing one-shot state the hub alone can spend after the vault; nothing is added.
// Checks, through the real engine:
//   1. a scripted hub loop: full paragraph on the first visit, the return line after, and every
//      later visit has the first visit's offers (labels, exits, effects, order) less only the ones
//      already spent. SUN-CORRIDOR-PACE-01: the screen shows five of them at most, in that order;
//   2. keys the opening walk or the private hours can spend do not turn a first visit into a return;
//   3. rendering the hub text writes nothing, on a first visit and on a return; the allusion is spent
//      by the exits of the visit that shows it (SUN-HUB-RESUME-01), so the save of that visit keeps it;
//   4. seeded real play: the first rendered visit always prints the paragraph, and it prints once a
//      run. Elias's hour taken from the hub is known by hub_elias_hour (L-061); his mark alone, which
//      the opening walk can set, never turns a first visit into a return.
// SUN-HUB-REPEAT-01: a return prints the vault refrain at most once a run; other returns print a
// corridor line that names no one and no place the player came from, never the same line on two
// returns in a row, and a closing line once only the Continue exit is left. The first visit no
// longer puts the vault light "behind you", since it follows Vess's arrival.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RETURN_LINE = "The vault light is still on. The work order under it hasn't gotten any shorter.";
const CORRIDOR_LINES = [
  "Back in the spine corridor. The deck hums underfoot.",
  "The corridor again. Down the spine, a hatch cycles shut and settles.",
  "You step back into the spine. The air handlers hold their one low note.",
  ...JSON.parse(loadGame(resolve(dirname(fileURLToPath(import.meta.url)), "..")).evaluate("JSON.stringify(SPINE_RETURNS.slice(3))")),
  "One of the hatches has been propped open with a rolled-up work glove. You leave it where it is.",
  "The deck is warm in one place, over a pipe. There are scuff marks where people have stopped to stand on it."
];
const CLOSING_LINE = "You've been in at every door along the spine. What's left is the work.";
// SUN-ONE-EVENING-01, SUN-LATE-ALARMS-01: the corridor gone quiet with doors still shut, and the return from the first late call.
const QUIET_LINE = "Most of the hatches are shut now, and the lamps are down.";
const CALL_LINE = "Nobody has gone back to bed. They stand about in the spine in their socks and count each other, and pretend that they aren't.";
const RETURN_LINES = [RETURN_LINE, ...CORRIDOR_LINES, CLOSING_LINE, QUIET_LINE, CALL_LINE];
const PARAGRAPH = [
  "At the far end of the spine, the vault light stays on.",
  "Two men who'd been written off are back aboard, and somebody has had to change the list.",
  "There's a third new name on the board now. It's Vess's. She's going along the walls, to find out which ones answer.",
  // SUN-RECAP-HONESTY-01: the paragraph's last line names the fracture only after a private hour
  // (checked below), so the paragraph is matched on its common opening, as its own paragraph.
  "<p>There's still work."
];
const FRACTURE = "People have noticed whose hatch you were behind.";
const ALLUSION = "Names first, then numbers.";
const CREW_NAMES = ["Lena", "Elias", "Mira", "Tomas", "Amara", "Jiro", "Sela", "Vess", "Rourke"];

// The headless DOM stub keeps old buttons when the engine clears #choices; clear them as a browser would.
const PRELUDE = `
  persistSave = () => true;
  const choicesEl = document.getElementById("choices");
  if (!choicesEl.__clearsOnInnerHTML) {
    let html = choicesEl.innerHTML;
    Object.defineProperty(choicesEl, "innerHTML", { configurable: true, get: () => html,
      set: value => { html = String(value); choicesEl.children.length = 0; } });
    choicesEl.__clearsOnInnerHTML = true;
  }
  const story = () => document.getElementById("story").innerHTML;
  const hub = scenes.act3_spine_next;
`;

const runtime = loadGame(ROOT);

// 1. Scripted hub loop with Tomas, Jiro and Vess recovered and the vault spent.
const loop = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  ${PRELUDE}
  const buttons = () => choicesEl.children.map(b => ({ label: b.__ssChoiceLabelHtml || b.innerHTML, disabled: !!b.disabled }));
  // SUN-HUB-RESUME-01: the visit that shows the Tomas allusion spends it on every exit (choice flag);
  // the menu comparison below is of what the player is offered, so that write is read separately.
  // Elias's offer also writes hub_elias_hour (L-061), read separately below.
  const offered = () => [...act3SpineOffers(), hub.choices.at(-1)].map(c => { const o = JSON.parse(JSON.stringify(c)); delete o.flag; return o; });
  const spends = () => hub.choices.map(c => { const f = Object.assign({}, c.flag); delete f.hub_elias_hour; return JSON.stringify(Object.keys(f).length ? f : null); });
  const eliasFlag = () => act3SpineOffers().filter(c => c.flag && c.flag.hub_elias_hour).map(c => c.next).join();
  const visit = () => ({ scene: state.scene, story: story(), buttons: buttons(), choices: offered(), shown: hub.choices.map(c => c.next), spends: spends(), eliasFlag: eliasFlag() });
  const choose = start => {
    const sc = scenes[state.scene];
    const list = (typeof sc.choices === "function" ? sc.choices() : sc.choices) || [];
    // SUN-CORRIDOR-01: the crew take turns at the hatches, so an offer may be waiting for the next visit.
    const c = [...list, ...(state.scene === "act3_spine_next" ? act3SpineOffers().map(c => ({ ...c, flag: { ...hub.choices.at(-1).flag, ...c.flag } })) : [])].find(x => x.text.startsWith(start));
    if (!c) throw new Error("no choice starting " + JSON.stringify(start) + " at " + state.scene);
    makeChoice(c);
  };
  resetRunState();
  state.recovered.tomas = true; state.recovered.jiro = true; state.recovered.vess = true;
  state.flags.vault_sacrifice = "living";
  state.flags.said_back = SMALL_IDS.join("-"); // SUN-SMALL-ANSWERS-01 stands in these lines' place; it has its own check
  const v = [];
  showScene("act3_spine_next"); v.push(visit());
  choose("Follow the smell of green"); choose("Take yours and go."); v.push(visit());
  choose("Play cards with Tomas for very small stakes"); choose("Play until the deck runs out");
  choose('"If the vault'); choose("Leave him to the trays."); v.push(visit());
  choose("Share a quiet hour with Elias"); choose("Leave the bulb where it is"); v.push(visit());
  return v;
})())`));

const [first, ...later] = loop;
assert.deepEqual(loop.map(row => row.eliasFlag), ["bond_elias", "bond_elias", "bond_elias", ""], "only Elias's hour writes hub_elias_hour");
for (const [i, row] of loop.entries()) assert.equal(row.scene, "act3_spine_next", `scripted visit ${i + 1} did not land on the hub`);
for (const line of PARAGRAPH) assert.ok(first.story.includes(line), `first visit must print the corridor paragraph: ${line}`);
assert.ok(!first.story.includes(RETURN_LINE), "first visit must not print the return line");
assert.ok(later[0].story.includes(RETURN_LINE), "the first return prints the vault refrain");
assert.ok(later[1].story.includes(CORRIDOR_LINES[0]) && later[2].story.includes(CORRIDOR_LINES[1]),
  "later returns print the corridor lines in turn");
for (const [i, row] of later.entries()) {
  assert.equal(RETURN_LINES.filter(line => row.story.includes(line)).length, 1, `later visit ${i + 2} must print one return line`);
  if (i > 0) assert.ok(!row.story.includes(RETURN_LINE), `later visit ${i + 2} must not repeat the vault refrain`);
  for (const line of PARAGRAPH) assert.ok(!row.story.includes(line), `later visit ${i + 2} must not repeat: ${line}`);
}
assert.ok(!first.story.includes(ALLUSION) && !later[0].story.includes(ALLUSION), "no Tomas allusion before a promise");
assert.ok(later[1].story.includes(ALLUSION), "the Tomas allusion must fire on the later visit that consumes it");
assert.ok(!later[2].story.includes(ALLUSION), "the Tomas allusion fires once");
// SUN-HUB-RESUME-01: the visit that shows the allusion spends it by every exit, and no other visit writes it.
for (const [i, row] of loop.entries()) {
  const expected = row.story.includes(ALLUSION) ? JSON.stringify({ prom_tomas_alluded: true }) : "null";
  assert.ok(row.spends.length && row.spends.every(f => f === expected), `visit ${i + 1}: exits must ${expected === "null" ? "write no flag" : "spend the allusion"} (${row.spends.join(", ")})`);
}
for (const line of RETURN_LINES) for (const name of CREW_NAMES) assert.ok(!line.includes(name), `a return line must name no one (${name}): ${line}`);
for (const line of [...RETURN_LINES, ...PARAGRAPH]) assert.ok(!line.includes("behind you"), `no hub line may place the vault behind the player: ${line}`);

// Each visit offers the previous visit's choices, in the same order with the same exits and
// effects, less only the offer spent between them.
const spent = [
  { next: "warmth_meal" },
  { next: "bond_tomas" },
  { next: "bond_elias" }
];
// SUN-CARD-NIGHT-01 (L-064): the card table opens on the return from Tomas's own game, and stays.
assert.deepEqual(loop.map(row => row.choices.filter(c => c.next === "cards_table").length), [0, 0, 1, 1], "the card table opens once Tomas's game is settled");
// SUN-THE-BOOK-01 (L-064): the slate is found from the third visit on.
assert.deepEqual(loop.map(row => row.choices.filter(c => c.next === "book_slate").length), [0, 0, 1, 1], "the slate is found once two offers are spent");
// SUN-NIGHT-RADIO-01 (L-064): Vess's night watch opens one visit after the slate.
assert.deepEqual(loop.map(row => row.choices.filter(c => c.next === "radio_desk").length), [0, 0, 0, 1], "the night watch opens once three offers are spent");
// SUN-CREW-ARCS-01 (L-064): Vess asks for her bunk from the third visit on.
assert.deepEqual(loop.map(row => row.choices.filter(c => c.next === "vess_bunk").length), [0, 0, 1, 1], "Vess asks once two offers are spent");
const LATER = ["cards_table", "book_slate", "radio_desk", "vess_bunk"];
const withoutLater = row => ({ choices: row.choices.filter(c => !LATER.includes(c.next)) });
for (let i = 1; i < loop.length; i++) {
  const { next } = spent[i - 1];
  const before = withoutLater(loop[i - 1]), after = withoutLater(loop[i]);
  assert.equal(before.choices.filter(c => c.next === next).length, 1, `visit ${i} must offer ${next} once`);
  assert.deepEqual(after.choices, before.choices.filter(c => c.next !== next),
    `visit ${i + 1} choices must equal visit ${i}'s less ${next}`);
}
assert.ok(first.choices.length > 7 && first.story.includes("more hatches open along here"), "the first visit says there is more than it shows");
for (const [i, row] of loop.entries()) {
  assert.ok(row.buttons.length === row.shown.length && row.buttons.every(b => !b.disabled), `visit ${i + 1} renders its menu, all of it affordable`);
  assert.equal(row.shown.length, Math.min(5, row.choices.length - 1) + 1, `visit ${i + 1} shows five offers while it has five`);
  assert.deepEqual(row.shown, row.choices.map(c => c.next).filter(n => row.shown.includes(n)), `visit ${i + 1} shows its offers in order`);
}
// SUN-CORRIDOR-01: over the visits of one run everybody who is waiting gets a turn, and a reload shows the same doors.
const turns = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const realSpent = act3SpineSpent, offers = ["bond_elias", "bond_tomas", "quiet_tomas", "bond_jiro", "warmth_meal", "warmth_music", "intimacy_window", "outside_lock", "book_slate", "baths_evening"].map(next => ({ next }));
  const seen = {}; let same = true;
  for (let n = 1; n <= 6; n++) { act3SpineSpent = () => n; const shown = act3SpineShown(offers).map(c => c.next); if (shown.length !== 5 || JSON.stringify(shown) !== JSON.stringify(act3SpineShown(offers).map(c => c.next))) same = false; for (const next of shown) seen[next] = (seen[next] || 0) + 1; }
  act3SpineSpent = realSpent; return { seen, same };
})())`));
assert.ok(turns.same, "five doors at each visit, the same ones after a reload");
for (const next of ["bond_elias", "bond_tomas", "quiet_tomas", "bond_jiro", "outside_lock", "book_slate", "baths_evening"]) assert.ok(turns.seen[next] >= 1, `${next} gets a turn`);
assert.equal(first.choices.at(-1).text, "No more visits. Get back to the work.", "the hub keeps its way out last (SUN-NEW-PLAYER-01)");
for (const row of later) assert.deepEqual(row.choices.at(-1), first.choices.at(-1), "the Continue exit is unchanged on a return");

// 2. Keys a run can spend before the hub (opening walk, private hours, earlier scenes) leave a
// first visit a first visit.
const preSpent = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  ${PRELUDE}
  const cases = {
    elias_bonded: () => mark("elias", "bonded"),
    elias_bond_skipped: () => mark("elias", "bond_skipped"),
    tomas_scapegoated: () => { state.flags.tomas_scapegoated = true; },
    pair_shield: () => { state.flags.pair_shield = true; },
    ship_interrupt_fired: () => { state.flags.ship_interrupt_fired = true; },
    private_hours: () => { mark("amara", "held_only"); mark("mira", "declined"); state.romance.lena = true; }
  };
  const out = {};
  for (const [name, spend] of Object.entries(cases)) {
    resetRunState();
    state.recovered.tomas = true; state.recovered.jiro = true; state.recovered.vess = true;
    spend();
    showScene("act3_spine_next");
    out[name] = story();
  }
  return out;
})())`));
assert.ok(!first.story.includes(FRACTURE), "the scripted loop spent no private hour but named the fracture");
for (const [name, html] of Object.entries(preSpent)) {
  assert.equal(html.includes(FRACTURE), name === "private_hours" || name === "ship_interrupt_fired", `${name}: the fracture line must print only after a private hour`);
  assert.ok(html.includes(PARAGRAPH[0]) && html.includes(PARAGRAPH[3]), `${name} before the hub must not turn the first visit into a return`);
  assert.ok(!RETURN_LINES.some(line => html.includes(line)), `${name}: first visit printed a return line`);
}

// 3. Rendering the hub text is pure on both branches.
const purity = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  ${PRELUDE}
  const out = {};
  for (const [name, setup] of Object.entries({
    first: () => {},
    returning: () => { state.flags.warmth_music = true; },
    returningWithAllusion: () => { state.flags.warmth_meal = true; state.promises.tomas = "made"; },
    returningAfterElias: () => { mark("elias", "bonded"); state.flags.hub_elias_hour = true; },
    walkedWithEliasEarly: () => { state.flags.warmth_music = true; mark("elias", "bonded"); },
    closing: () => {
      for (const k of ["warmth_meal", "warmth_laughter", "warmth_music", "quiet_tomas_done", "pair_grudge", "cards_night"]) state.flags[k] = true;
      for (const who of ["elias", "tomas", "jiro"]) mark(who, "bond_skipped");
      state.flags.outside_with = "none"; state.flags.book = "run"; state.flags.radio = "none"; state.flags.vess_bunk = "granted";
      mark("amara", "privacy_left");
    }
  })) {
    resetRunState();
    state.recovered.tomas = true; state.recovered.jiro = true; state.recovered.vess = true;
    setup();
    hub.onEnter();
    const before = JSON.stringify(state);
    const a = hub.text(), b = hub.text();
    out[name] = { same: a === b, pure: JSON.stringify(state) === before, text: a };
  }
  return out;
})())`));
for (const [name, row] of Object.entries(purity)) {
  assert.ok(row.same, `${name}: hub text changes between renders`);
  assert.ok(row.pure, `${name}: hub text rendering wrote state`);
}
assert.ok(purity.first.text.startsWith(PARAGRAPH[0]), "pure first render prints the paragraph");
assert.equal(purity.returning.text, RETURN_LINE, "a return with no allusion prints the return line alone");
assert.ok(purity.returningWithAllusion.text.startsWith(RETURN_LINE) && purity.returningWithAllusion.text.includes(ALLUSION),
  "a return that consumes the allusion prints both");
assert.equal(purity.returningAfterElias.text, RETURN_LINE, "a return from Elias's hour prints the return line, not the paragraph");
assert.equal(purity.walkedWithEliasEarly.text, RETURN_LINE, "Elias's hour spent on the opening walk is not counted as a hub return");
assert.equal(purity.closing.text, CLOSING_LINE, "a return with only Continue left prints the closing line");

// 4. Seeded real play (runner pattern from sun-playerflow-no-repeat-lap-checks.mjs).
const RUNS_PER_PICKER = 100;
const sweep = { runs: 0, visits: 0, returns: 0, repeats: 0, refrains: 0, firstNotFull: [], tooMany: [], badRepeat: [], buttonMismatch: [], lineTwice: [], wrongRoom: [],
  refrainTwice: [], sameLineTwice: [], noReturnLine: [] };
for (const picker of ["random", "cheapest"]) {
  for (let chunk = 0; chunk * 20 < RUNS_PER_PICKER; chunk++) {
    const play = loadGame(ROOT);
    const chunkSeed = 4100 + (picker === "cheapest" ? 100 : 0) + chunk;
    const rows = JSON.parse(play.evaluate(`JSON.stringify((() => {
      ${PRELUDE}
      let seed = ${chunkSeed};
      const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      Math.random = rnd;
      const enabled = c => c && choiceIsOpen(c);
      const RES = ["integrity", "cohesion", "supplies", "embryos", "survivors"];
      const cost = c => RES.filter(k => c.effects && typeof c.effects[k] === "number" && c.effects[k] < 0).length;
      const pick = list => {
        if (${JSON.stringify(picker)} === "cheapest") { const least = Math.min(...list.map(cost)); list = list.filter(c => cost(c) === least); }
        return list[Math.floor(rnd() * list.length)];
      };
      const runs = [];
      for (let r = 0; r < 20; r++) {
        resetRunState();
        state.flags.said_back = SMALL_IDS.join("-"); // as above
        showScene("wake");
        const path = [], visits = [];
        for (let step = 0; step < 700; step++) {
          const id = state.scene;
          path.push(id);
          if (id === "act3_spine_next") {
            const html = story();
            const labels = choicesEl.children.map(b => b.__ssChoiceLabelHtml || "");
            const expected = hub.choices.filter(enabled).map(c => c.text);
            visits.push({ html, room: hub.choices.length === Math.min(5, act3SpineOffers().length) + 1, since: path.slice(0, -1).slice(-3),
              buttonsMatch: labels.length === expected.length && labels.every((l, i) => l.includes(escapeHtml(expected[i]))) });
          }
          if (id === "ending_check" || !scenes[id]) break;
          const sc = scenes[id];
          const list = ((typeof sc.choices === "function" ? sc.choices() : sc.choices) || []).filter(enabled);
          if (!list.length) break;
          makeChoice(pick(list));
        }
        runs.push(visits);
      }
      return runs;
    })())`, 600_000));
    for (const [r, visits] of rows.entries()) {
      const where = `${picker} chunk ${chunk} (seed ${chunkSeed}) run ${r}`;
      sweep.runs++;
      sweep.visits += visits.length;
      if (!visits.length) continue;
      const full = visits.map(v => v.html.includes(PARAGRAPH[3]));
      if (!full[0]) sweep.firstNotFull.push(where);
      if (full.filter(Boolean).length > 1) sweep.tooMany.push(where);
      const lineOf = v => RETURN_LINES.find(line => v.html.includes(line)) || null;
      const lines = visits.map(lineOf);
      const refrains = lines.filter(line => line === RETURN_LINE).length;
      sweep.refrains += refrains;
      if (refrains > 1) sweep.refrainTwice.push(where);
      // SUN-REPEAT-LINES-01: no line of the corridor comes round twice in a run.
      const said = lines.filter(Boolean);
      if (new Set(said).size !== said.length) sweep.lineTwice.push(`${where}: ${said.find((line, i) => said.indexOf(line) !== i)}`);
      lines.forEach((line, i) => {
        if (i && !full[i] && !line) sweep.noReturnLine.push(`${where} visit ${i + 1}`);
        if (i && line && line === lines[i - 1]) sweep.sameLineTwice.push(`${where} visits ${i}-${i + 1}: ${line}`);
      });
      visits.forEach((v, i) => {
        if (!v.room) sweep.wrongRoom.push(`${where} visit ${i + 1}`);
        if (!v.buttonsMatch) sweep.buttonMismatch.push(`${where} visit ${i + 1}`);
        if (i === 0) return;
        if (!full[i]) { sweep.returns++; return; }
        sweep.repeats++;
        sweep.badRepeat.push(`${where} visit ${i + 1} after ${v.since.join(" > ")}`);
      });
    }
  }
}
assert.deepEqual(sweep.firstNotFull, [], "the first rendered hub visit must always print the paragraph");
assert.deepEqual(sweep.tooMany, [], "the paragraph must print once a run");
assert.deepEqual(sweep.badRepeat, [], "no return may print the first-visit paragraph");
assert.deepEqual(sweep.buttonMismatch, [], "rendered hub buttons must match the hub's enabled choices in order");
assert.deepEqual(sweep.wrongRoom, [], "a visit shows five offers, or all that are left, and Continue");
assert.deepEqual(sweep.refrainTwice, [], "the vault refrain must print on one return at most");
assert.deepEqual(sweep.noReturnLine, [], "every return must print one return line");
assert.deepEqual(sweep.lineTwice, [], "a return line must not come round twice in a run");
assert.deepEqual(sweep.sameLineTwice, [], "two returns in a row must not print the same line");
assert.ok(sweep.returns > 0, "seeded play never returned to the hub");

// SUN-SPINE-LINES-01: a run told the second way walks the same corridor in other words, under the same rules.
const again = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.flags.vault_sacrifice = "living";
  const tell = telling => { state.flags.telling = telling === "third" ? "b" : telling; state.flags.round = telling === "third" ? "3" : "1"; };
  const visits = telling => {
    tell(telling); for (const key of SPENT) delete state.flags[key];
    return SPENT.map(key => { const now = scenes.act3_spine_next.text(); state.flags[key] = true; return now; });
  };
  const late = telling => { tell(telling); state.flags.spine_late = "open"; for (const key of SPENT) delete state.flags[key];
    return SPENT.slice(0, 6).map(key => { const now = scenes.spine_late.text(); state.flags[key] = true; return now; }); };
  const lone = telling => { state.recovered = {}; return visits(telling)[0]; };
  const opening = telling => { tell(telling); delete state.flags.spine_late; return scenes.spine_late.text(); };
  return { lists: [SPINE_RETURNS, SPINE_RETURNS_AGAIN, SPINE_RETURNS_THIRD, LATE_RETURNS, LATE_RETURNS_AGAIN, LATE_RETURNS_THIRD], visits: ["a", "b", "third"].map(visits), late: ["a", "b", "third"].map(late),
    opening: ["a", "b", "third"].map(t => [opening(t)]), lone: ["b", "third"].map(t => { state.recovered = { tomas: true, jiro: true, vess: true }; tell(t); return lone(t); }) };
})())`.replaceAll("SPENT", '["warmth_meal", "warmth_laughter", "warmth_music", "pair_favor", "pair_grudge", "pair_seal", "pair_burn", "pair_fix"]')));
const [usual, second, third, late, lateSecond, lateThird] = again.lists;
for (const list of [second, third]) assert.equal(list.length, usual.length);
for (const list of [lateSecond, lateThird]) assert.equal(list.length, late.length);
assert.equal(new Set(again.lists.flat()).size, usual.length * 3 + late.length * 3, "a corridor line is used twice");
for (const line of [...second, ...third, ...lateSecond, ...lateThird]) for (const name of CREW_NAMES) assert.ok(!line.includes(name), `a return line must name no one (${name}): ${line}`);
const said = text => text.split(/(?<=[.!?])\s+/);
for (const walks of [again.visits, again.late, again.opening]) for (const [a, b] of [[0, 1], [0, 2], [1, 2]])
  assert.deepEqual(walks[b].flatMap(said).filter(line => walks[a].flatMap(said).includes(line)), [], "two of the walks share a line");
for (const lone of again.lone) {
  for (const name of ["Tomas", "Jiro", "Vess"]) assert.ok(!lone.includes(name));
  assert.ok(!lone.includes("Two men"), "nobody is back yet");
}

console.log(`PASS sun-playerflow-hub-return: paragraph on first visit, return line after, allusion kept; ` +
  `choices equal less spent offers; pre-hub keys stay first; text pure; ` +
  `${sweep.runs} seeded runs, ${sweep.visits} hub visits, ${sweep.returns} returns, ${sweep.repeats} repeats, ` +
  `${sweep.refrains} vault refrains`);
