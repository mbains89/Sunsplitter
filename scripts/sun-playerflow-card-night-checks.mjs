// SUN-CARD-NIGHT-01 (L-064) — Tomas's card table.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the hub offers the table once, after Tomas's own game, and only with enough people alive;
//   2. every opponent can be played as truth and as lie, called and folded, and the right person asks;
//   3. the lie is always told out of voice and the truth in voice (artifacts/VOICE_CARDS.md), so the
//      hand can be read, and nothing else on the screen gives it away;
//   4. the evening is at most three hands with three different people, with a way out of every screen;
//   5. nobody dead or never recovered is offered, speaks or appears;
//   6. the private hand is offered only with a living partner whose promise is not broken;
//   7. every screen survives Continue with the same hand, and the ending cites three wins and no less.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const CAST = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };

const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`(${() => {
  ownStories = () => null; hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  globalThis.__cn = {
    start(o = {}) {
      localStorage.clear(); resetRunState();
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) state.dead.push(who);
      Object.assign(state, { survivors: 8 - (o.dead || []).length - (o.missing || []).length }, o.stats);
      Object.assign(state.flags, { vault_sacrifice: "split" }, o.flags);
      state.marks.tomas = o.unsettled ? "" : "bonded";
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
    },
    text: () => document.getElementById("story").innerHTML.replace(/<div class="scene-head"[^]*?<\/div>/, "").replace(/<br>/g, "\n").replace(/<[^>]+>/g, "\n"),
    buttons: () => document.getElementById("choices").children.filter(b => !b.disabled).map(b => b.innerHTML.replace(/<[^>]+>/g, "")),
    choices() { const c = scenes[state.scene].choices; return (typeof c === "function" ? c() : c).filter(x => !x.alive || isAlive(x.alive)); },
    show(id) { document.getElementById("choices").children = []; showScene(id); },
    take(match) { const c = this.choices().find(x => x.text.includes(match)); if (!c) throw new Error(`no "${match}" on ${state.scene}: ${this.choices().map(x => x.text)}`); document.getElementById("choices").children = []; makeChoice(c); },
    // Continue: the saved run as a second visit would load it.
    reload() { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; return resumeGame(); }
  };
}})()`);

// 1. The offer.
const offers = run(() => {
  const C = globalThis.__cn, OFFER = "card game in the galley", seen = o => { C.start(o); C.show("act3_spine_next"); return C.choices().some(c => c.text.includes(OFFER)); };
  return {
    open: seen({}), unsettled: seen({ unsettled: true }), done: seen({ flags: { cards_night: true } }),
    noTomas: seen({ dead: ["tomas"] }),
    pair: seen({ dead: ["lena", "elias", "mira", "amara", "jiro", "sela"] }),
    three: seen({ dead: ["lena", "elias", "mira", "amara", "jiro"] })
  };
});
assert.deepEqual(offers, { open: true, unsettled: false, done: false, noTomas: false, pair: false, three: true });

// 2, 3 and 7. Every opponent, both deals.
const HABITS = {
  // The truth never does this, and the lie always does.
  lena: /\bfine\b/i, elias: /I was lucky|apology/, mira: /probably/i, amara: /beautifully|becoming/,
  jiro: /guess|roughly|or so/i, sela: /\b(I'm|It's)\b/, vess: /lucky/
};
const hands = run((cast) => {
  const C = globalThis.__cn, out = [];
  for (const who of cast) for (const deal of ["real", "bluff"]) {
    const row = { who, deal };
    const open = () => { C.start(); C.show("cards_table"); state.flags.cards_vs = `${who}_${deal}`; C.show("cards_hand"); };
    open();
    row.scene = state.scene; row.text = C.text(); row.buttons = C.buttons(); row.image = scenes.cards_hand.image;
    C.take("Say that again"); row.again = C.text(); row.againButtons = C.buttons();
    row.resumed = C.reload() && C.text(); row.resumedVs = state.flags.cards_vs;
    C.take("Call it."); row.called = state.scene; row.show = C.text(); row.result = state.flags.cards_one; row.showButtons = C.buttons();
    row.answers = [];
    for (let i = 0; i < row.showButtons.length; i++) {
      open(); C.take("Call it."); const c = C.choices()[i]; const before = [state.trust[who], state.affinity[who]];
      C.take(c.text); row.answers.push({ scene: state.scene, reply: C.text(), moved: state.trust[who] - before[0] + state.affinity[who] - before[1] });
    }
    open(); C.take("Fold."); row.fold = { scene: state.scene, result: state.flags.cards_one, reply: C.text() };
    out.push(row);
  }
  return out;
}, CAST);
for (const h of hands) {
  const at = `${h.who} ${h.deal}`, name = NAMES[h.who];
  assert.equal(h.scene, "cards_hand", at);
  assert.equal(h.image, `images/${h.who}.jpg`, at); assert.ok(existsSync(resolve(ROOT, h.image)), `${at}: plate`);
  assert.equal(h.buttons.length, 3, `${at}: call, fold and one repeat`);
  assert.equal(h.againButtons.length, 2, `${at}: the repeat is spent`);
  // The repeat leaves out the deal (SUN-WHOLE-RUN-01). It keeps the claim to compare against, and then says something new.
  const [claim, answer = ""] = h.again.split("You ask to hear that again."), said = answer.split("Yours are still")[0];
  assert.ok(claim.trim().length > 20 && h.text.includes(claim.trim()), `${at}: the repeat keeps the claim`);
  assert.ok(said.trim().length > 10 && !h.text.includes(said.trim()), `${at}: the repeat says something`);
  assert.equal(h.resumed, h.again, `${at}: Continue shows the same hand`);
  assert.equal(h.resumedVs, `${h.who}_${h.deal}`, at);
  if (HABITS[h.who]) assert.equal(HABITS[h.who].test(h.text), h.deal === "bluff", `${at}: the tell`);
  assert.doesNotMatch(h.text + h.again, /bluff|lying|\blie\b/i, `${at}: the screen names the lie`);
  assert.equal(h.result, `${h.who}_${h.deal === "bluff" ? "won" : "lost"}`, at);
  assert.match(h.show, h.deal === "bluff" ? /The question is yours/ : /\?/, `${at}: who asks`);
  assert.equal(h.showButtons.length, h.deal === "bluff" ? 2 : 3, at);
  for (const a of h.answers) { assert.equal(a.scene, "cards_table", at); assert.ok(a.moved >= 0 && a.moved <= 3, `${at}: ${a.moved}`); }
  assert.equal(new Set(h.answers.map(a => a.reply)).size, h.answers.length, `${at}: each answer has its own reply`);
  assert.ok(h.answers.slice(0, 2).every(a => a.reply.includes(`"`)), `${at}: somebody answers`);
  assert.equal(h.fold.result, `${h.who}_fold`, at); assert.ok(h.fold.reply.includes(name), `${at}: the fold is answered`);
}
// Tomas gives himself away by running short.
const tomas = hands.filter(h => h.who === "tomas");
assert.ok(tomas.find(h => h.deal === "real").text.length > tomas.find(h => h.deal === "bluff").text.length + 100, "Tomas's lie is the short one");
for (const who of CAST) {
  const [a, b] = hands.filter(h => h.who === who).map(h => h.fold.reply);
  assert.equal(a, b, `${who}: a fold never tells which way it was`);
}

// 4 and 5. Whole evenings, for many casts, taking every kind of route through them.
const nights = run((cast, names) => {
  const C = globalThis.__cn, errors = [], lengths = {}, deals = { real: 0, bluff: 0 };
  const casts = [{}, ...cast.filter(w => w !== "tomas").map(w => ({ dead: [w] })), { missing: ["jiro", "vess"] }, { dead: ["lena", "elias", "mira", "amara", "jiro"] }, { dead: ["mira", "sela"], missing: ["vess"] }];
  let seed = 11; const roll = n => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) % n;
  for (const [n, c] of casts.entries()) for (let k = 0; k < 60; k++) {
    C.start({ ...c, romance: ["lena", "mira", "amara", "sela", "vess"], stats: { integrity: 20 + k, supplies: 10 + (k * 7) % 60 } });
    const gone = [...(c.dead || []), ...(c.missing || [])], label = `cast ${n} run ${k}`, sat = [];
    C.show("cards_table");
    let steps = 0;
    while (state.scene.startsWith("cards_") || state.scene === "lead_tonight") {
      if (++steps > 25) { errors.push(`${label}: no way out`); break; }
      for (const who of gone) if (C.text().includes(names[who])) errors.push(`${label}: ${who} is gone and in ${state.scene}`);
      const open = C.choices();
      if (!open.length || C.buttons().length !== open.length) { errors.push(`${label}: ${state.scene} has a dead button`); break; }
      for (const o of open) for (const who of gone) if (o.text.includes(names[who])) errors.push(`${label}: ${who} is gone and offered`);
      const pick = open[roll(open.length)];
      if (pick.flag && pick.flag.cards_vs) { const [who, deal] = pick.flag.cards_vs.split("_"); sat.push(who); deals[deal]++; }
      if (state.scene === "cards_private" && !isAlive(state.flags.cards_private)) errors.push(`${label}: a private hand with nobody`);
      C.take(pick.text);
    }
    if (state.scene !== "act3_spine_next" && state.scene !== "vess_signal") errors.push(`${label}: left to ${state.scene}`);
    if (sat.length > 3 || new Set(sat).size !== sat.length) errors.push(`${label}: sat with ${sat}`);
    lengths[sat.length] = (lengths[sat.length] || 0) + 1;
  }
  // Direct entry with the person gone.
  C.start({ dead: ["mira"], flags: { cards_vs: "mira_bluff" } }); C.show("cards_hand"); if (state.scene !== "cards_table") errors.push(`dead opponent: ${state.scene}`);
  C.start({ dead: ["mira"], flags: { cards_vs: "mira_bluff" } }); C.show("cards_show"); if (state.scene !== "cards_table") errors.push(`dead winner: ${state.scene}`);
  C.start({ dead: ["tomas"] }); C.show("cards_table"); if (state.scene !== "act3_spine_next") errors.push(`no Tomas: ${state.scene}`);
  return { errors: errors.slice(0, 12), lengths, deals };
}, CAST, NAMES);
assert.deepEqual(nights.errors, []);
assert.ok(nights.lengths[3] > 50, `three-hand nights: ${JSON.stringify(nights.lengths)}`);
const share = nights.deals.bluff / (nights.deals.bluff + nights.deals.real);
assert.ok(share > 0.4 && share < 0.6, `lies are ${Math.round(share * 100)}% of the hands`);

// 6 and 7. The private hand, the queen and the ending line.
const late = run((partners) => {
  const C = globalThis.__cn, over = { cards_night: true, cards_one: "jiro_won", cards_two: "elias_won", cards_three: "tomas_won" };
  const offered = o => { C.start({ flags: { ...over, vess_intimate: true }, ...o }); C.show("cards_table"); return C.choices().filter(c => c.next === "cards_private").map(c => c.flag.cards_private); };
  const out = { none: offered({}), all: offered({ romance: partners }), dead: offered({ romance: partners, dead: ["mira"] }), offerOnly: offered({ romance: partners, flags: over }), broken: offered({ romance: partners, promises: { lena: "broken" } }), hours: {} };
  for (const who of partners) {
    C.start({ flags: { ...over, vess_intimate: who === "vess" }, romance: [who] }); C.show("cards_table"); C.take("for clothes");
    const text = C.text(), kept = C.reload() && C.text() === text;
    out.hours[who] = { scene: state.scene, length: text.length, kept, memory: state.memories.length, image: resolveSceneImage("cards_private", scenes.cards_private) };
    C.start({ flags: { ...over, cards_private: who } }); C.show("cards_private"); out.hours[who].uninvited = state.scene;
  }
  C.start({ flags: { ...over, vess_intimate: true, cards_private: "vess" }, romance: ["vess"], dead: ["vess"] }); out.vessGone = resolveSceneImage("cards_private", scenes.cards_private);
  const footer = flags => { C.start({ flags }); return buildEndingFooter([], "Still Burning", null, "living").includes("queen with the missing corner"); };
  C.start({ flags: over }); C.show("cards_table"); out.queen = C.text().includes("queen with the missing corner");
  out.three = footer(over); out.two = footer({ ...over, cards_three: "tomas_lost" }); out.empty = footer({});
  C.start({ flags: over, dead: ["tomas"] }); out.outlived = buildEndingFooter([], "Still Burning", null, "living").includes("Tomas never asked for it back.");
  return out;
}, ["lena", "mira", "amara", "sela", "vess"]);
assert.deepEqual(late.none, []); assert.equal(late.all.length, 5);
assert.ok(!late.offerOnly.includes("vess") && late.offerOnly.length === 4, "Vess's hand needs the hour, not the offer alone");
assert.ok(!late.dead.includes("mira") && late.dead.length === 4); assert.ok(!late.broken.includes("lena") && late.broken.length === 4);
for (const [who, h] of Object.entries(late.hours)) {
  assert.equal(h.scene, "cards_private", who); assert.ok(h.kept, `${who}: Continue`); assert.ok(h.length > 400, who);
  assert.equal(h.memory, 1, `${who}: one memory`); assert.equal(h.image, who === "vess" ? "images/vess_window_night.jpg" : "images/art_r2_empty_berths.jpg", who); assert.equal(h.uninvited, "act3_spine_next", who);
}
assert.equal(late.vessGone, "images/art_r2_empty_berths.jpg", "Vess's picture after her death"); // SUN-VESS-WINDOW-01
assert.ok(late.queen && late.three && late.outlived); assert.ok(!late.two && !late.empty);

console.log(`PASS sun-playerflow-card-night (16 hands, ${Object.values(nights.lengths).reduce((a, b) => a + b, 0)} evenings, ${Math.round(share * 100)}% lies, 5 private hands)`);
