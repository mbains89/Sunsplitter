// SUN-THE-BOOK-01 (L-064) — the crew's bets on the Commander's orders.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the slate is found once, from the third visit to the hub on, and only while Jiro lives;
//   2. it reads back only orders this run gave, names only living crew, and prices no death;
//   3. the pinned page speaks only of relationships this run had, and opens once;
//   4. every way out is free, saves, and returns to the hub;
//   5. the two open bets settle on what the run did: the marks in final_choice, the last order in every
//      ending that prints it, and never on a run that closed the book, never found it or lost Jiro.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`(${() => {
  ownStories = () => null; hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  globalThis.__tb = {
    start(o = {}) {
      localStorage.clear(); resetRunState();
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) state.dead.push(who);
      Object.assign(state, o.stats);
      Object.assign(state.flags, { vault_sacrifice: "split", warmth_meal: true, warmth_music: true }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
    },
    text: () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\n"),
    choices() { const c = scenes[state.scene].choices; return (typeof c === "function" ? c() : c).filter(x => !x.alive || isAlive(x.alive)); },
    show(id) { document.getElementById("choices").children = []; showScene(id); },
    pick(c) { document.getElementById("choices").children = []; makeChoice(c); },
    take(match) { const c = this.choices().find(x => x.text.includes(match)); if (!c) throw new Error(`no "${match}" on ${state.scene}`); this.pick(c); },
    enabled: () => document.getElementById("choices").children.filter(b => !b.disabled).length,
    reload() { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; return resumeGame(); }
  };
}})()`);

// 1.
const offers = run(() => {
  const B = globalThis.__tb, seen = o => { B.start(o); B.show("act3_spine_next"); return B.choices().some(c => c.next === "book_slate"); };
  return { third: seen(), second: seen({ flags: { warmth_music: false } }), noJiro: seen({ dead: ["jiro"] }),
    ...Object.fromEntries(["run", "closed", "hold", "leave"].map(book => [book, seen({ flags: { book } })])) };
});
assert.deepEqual(offers, { third: true, second: false, noJiro: false, run: false, closed: false, hold: false, leave: false });

// 2.
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", sela: "Sela", vess: "Vess" };
const slate = run((names) => {
  const B = globalThis.__tb, page = o => { B.start(o); B.show("book_slate"); return B.text(); }, errors = [];
  for (const who of Object.keys(names)) if (page({ dead: [who] }).includes(names[who])) errors.push(`${who} is dead and on the slate`);
  if (Object.values(names).filter(n => page().includes(n)).length !== 4) errors.push("four stakes are enough to read"); // SUN-EVERY-SCENE-01
  const orders = { self: "personally", cut: "Cuts them out", vent: "the valve" }, stores = { vote: "to a vote", seize: "Takes the private", ignore: "Says nothing about" };
  for (const crisis of [undefined, "self", "cut", "vent"]) for (const s of [undefined, "vote", "seize", "ignore"]) {
    const t = page({ flags: { crisis, stores: s } });
    for (const [k, line] of Object.entries(orders)) if (t.includes(line) !== (k === crisis)) errors.push(`crisis ${crisis}: "${line}"`);
    for (const [k, line] of Object.entries(stores)) if (t.includes(line) !== (k === s)) errors.push(`stores ${s}: "${line}"`);
  }
  const odds = {};
  for (const planet of ["committed", "deferred"]) for (const shape of ["living", "future", "split"]) {
    const t = page({ flags: { planet, vault_sacrifice: shape } }); const m = t.match(/will you (hold|set course) for the planet\? (\w+) in ten/);
    odds[`${planet} ${shape}`] = m && [m[1], m[2]];
  }
  return { errors, odds, marks: page().includes("leave the yellow marks on the walls") };
}, NAMES);
assert.deepEqual(slate.errors, []); assert.ok(slate.marks);
assert.deepEqual(slate.odds, { "committed living": ["hold", "Five"], "committed future": ["hold", "Seven"], "committed split": ["hold", "Six"],
  "deferred living": ["set course", "Three"], "deferred future": ["set course", "Five"], "deferred split": ["set course", "Four"] });

// 3.
const pinned = run(() => {
  const B = globalThis.__tb, page = o => { B.start(o); B.show("book_slate"); B.take("Open the page"); return { t: B.text(), n: B.choices().length, scene: state.scene }; };
  const LINES = { lena: "Observation blister", mira: "exact figure", amara: "bet was on volume", sela: "none of our business", vess: "bet on herself" };
  const out = { errors: [] };
  for (const who of Object.keys(LINES)) {
    const mine = page({ romance: [who], flags: { vess_intimate: true } });
    for (const [k, line] of Object.entries(LINES)) if (mine.t.includes(line) !== (k === who)) out.errors.push(`${who}: "${line}"`);
    if (mine.n !== 2) out.errors.push(`${who}: ${mine.n} choices`);
    const gone = page({ romance: [who], dead: [who], flags: { vess_intimate: true } });
    if (gone.t.includes(LINES[who]) || !gone.t.includes("One line has been ruled through") || gone.n !== 1) out.errors.push(`${who} dead: ${gone.t}`);
  }
  out.two = page({ romance: ["lena", "mira"], dead: ["lena", "mira"] }).t.includes("Two of the lines have been ruled through");
  B.start({ romance: ["vess"] }); B.show("book_slate"); out.pending = B.choices().some(c => c.next === "book_pinned"); // no hour yet, nothing to bet on
  B.start({}); B.show("book_slate"); out.none = !B.text().includes("pinned") && !B.choices().some(c => c.next === "book_pinned"); // SUN-SIX-SCENES-OUT-01: nobody to bet on
  page({ romance: ["lena"] }); B.take("Pin it shut"); out.back = state.scene; out.again = B.choices().some(c => c.next === "book_pinned"); out.short = B.text().includes("page is pinned again");
  return out;
});
assert.deepEqual(pinned, { errors: [], two: true, pending: false, none: true, back: "book_slate", again: false, short: true });

// 4.
const exits = run(() => {
  const B = globalThis.__tb, out = [];
  for (const [planet, path] of [["committed", ["You never saw it"]], ["committed", ["Close the book"]], ["committed", ["bet on yourself", "says I hold"]], ["deferred", ["bet on yourself", "says I set the course"]], ["deferred", ["bet on yourself", "says I don't"]], ["deferred", ["bet on yourself", "Think better"]]]) {
    B.start({ flags: { planet } }); B.show("act3_spine_next"); B.take("what's rattling");
    let free = true, kept = true;
    for (const step of path) { free = free && B.enabled() === B.choices().length; const t = B.text(); kept = kept && B.reload() && B.text().trim() === t.trim(); B.take(step); }
    const flag = state.flags.book, kept2 = B.reload() && state.flags.book === flag;
    out.push([path.join(" / "), flag, state.scene, free, kept && kept2]);
  }
  B.start({ dead: ["jiro"] }); for (const id of ["book_slate", "book_pinned", "book_bet"]) { B.show(id); out.push([id, null, state.scene, true, true]); }
  return out;
});
assert.deepEqual(exits.map(e => e[1]), ["run", "closed", "hold", "hold", "leave", "run", null, null, null]);
for (const [label, , scene, free, kept] of exits) { assert.equal(scene, "act3_spine_next", label); assert.ok(free, `${label}: a locked choice`); assert.ok(kept, `${label}: Continue`); }

// 5.
const settled = run(() => {
  const B = globalThis.__tb, out = { marks: {}, end: {} };
  const at = (o) => { B.start(o); B.show(o.form ? "final_choice" : "reckon_summary"); return B.text(); };
  for (const book of [undefined, "closed", "run", "hold", "leave"]) for (const sun of ["doctrine", "scrubbed", "silent"]) {
    const t = at({ flags: { book, sun_doctrine: sun } });
    out.marks[`${book} ${sun}`] = [t.includes("Paints them out."), t.includes("\"Leaves them.\"") , t.includes("washing-up riding on yourself")];
  }
  out.jiroGone = at({ flags: { book: "hold", sun_doctrine: "silent" }, dead: ["jiro"] }).includes("galley heater");
  const line = (o, title) => { B.start(o); return buildEndingFooter([], title, null, "living"); };
  const f = (book, final, more = {}) => ({ flags: { book, final, ...more } });
  out.end = {
    won: line(f("hold", "hold"), "Landfall").includes("not washed a bowl since"), lost: line(f("hold", "endure"), "Still Burning").includes("People came in specially"),
    leaveWon: line(f("leave", "comfort"), "Still Burning").includes("not washed a bowl since"), leaveLost: line(f("leave", "hold"), "Landfall").includes("People came in specially"),
    fracture: line(f("hold", "endure"), "Fracture").includes("nobody else touched a bowl"), held: line(f("run", "hold", { planet: "committed" }), "Landfall").includes(`says "held."`),
    went: line(f("run", "hold"), "Landfall").includes(`says "went."`), let: line(f("run", "endure"), "Still Burning").includes(`"let it go."`)
  };
  const silent = [line(f("closed", "hold"), "Landfall"), line(f(undefined, "hold"), "Landfall"), line(f("run", "hold"), "The Quiet Ship"), line({ ...f("hold", "hold"), dead: ["jiro"] }, "Landfall")];
  out.silent = silent.some(t => /washing-up|galley heater|washed a bowl/.test(t));
  B.start(f("run", "endure")); out.circle = buildYellowCircleText("split").includes("galley heater");
  return out;
});
for (const [k, [out, left, bet]] of Object.entries(settled.marks)) {
  const [book, sun] = k.split(" "), on = ["run", "hold", "leave"].includes(book);
  assert.deepEqual([out, left, bet], [on && sun === "scrubbed", on && sun !== "scrubbed", book === "hold" || book === "leave"], k);
}
assert.ok(!settled.jiroGone && !settled.silent && settled.circle);
for (const [k, ok] of Object.entries(settled.end)) assert.ok(ok, `ending line: ${k}`);

console.log("PASS sun-playerflow-the-book (offers, slate, pinned page, 6 ways out, both bets settled)");
