// SUN-NIGHT-RADIO-01 (L-064) — a night watch with Vess and her recordings.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the watch is offered once, from the fourth visit to the hub on, and only while Vess lives;
//   2. any two different spools can be heard, in any order, and Continue keeps every screen;
//   3. everybody living is recorded and nobody else is, one count per voice;
//   4. the private hour opens only with a living partner whose promise is not broken;
//   5. every way out is free and returns to the hub, and the endings say what became of the spool: they
//      count voices after a death and never quote one.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`(${() => {
  globalThis.__nr = {
    start(o = {}) {
      localStorage.clear(); resetRunState();
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) state.dead.push(who);
      Object.assign(state.flags, { vault_sacrifice: "split", warmth_meal: true, warmth_music: true, warmth_laughter: true }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
    },
    text: () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\n"),
    choices() { const c = scenes[state.scene].choices; return (typeof c === "function" ? c() : c).filter(x => !x.alive || isAlive(x.alive)); },
    show(id) { document.getElementById("choices").children = []; showScene(id); },
    take(match) {
      const c = this.choices().find(x => x.text.includes(match)); if (!c) throw new Error(`no "${match}" on ${state.scene}`);
      document.getElementById("choices").children = []; makeChoice(c);
    },
    enabled: () => document.getElementById("choices").children.filter(b => !b.disabled).length,
    kept() {
      const before = this.text().trim(), scene = state.scene, raw = localStorage.getItem(SAVE_KEY);
      resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
      // The answer to the last choice prints once, above the scene, and is not replayed.
      return !!resumeGame() && state.scene === scene && this.text().trim().length > 80 && before.endsWith(this.text().trim());
    }
  };
}})()`);

const SPOOLS = { tick: "CONTACT", hail: "neat label", cargo: "face the wall" };

// 1.
const offers = run(() => {
  const N = globalThis.__nr, seen = o => { N.start(o); N.show("act3_spine_next"); return act3SpineOffers().some(c => c.next === "radio_desk"); };
  return { fourth: seen(), third: seen({ flags: { warmth_music: false } }), dead: seen({ dead: ["vess"] }),
    ...Object.fromEntries(["none", "ship", "voices", "blank", "private"].map(radio => [radio, seen({ flags: { radio } })])) };
});
assert.deepEqual(offers, { fourth: true, third: false, dead: false, none: false, ship: false, voices: false, blank: false, private: false });

// 2 and the free exits of 5.
const walks = run(spools => {
  const N = globalThis.__nr, errors = []; let n = 0;
  const step = at => { if (N.enabled() !== N.choices().length) errors.push(`${at}: a locked choice on ${state.scene}`); if (!N.kept()) errors.push(`${at}: Continue changed ${state.scene}`); };
  for (const one of Object.keys(spools)) for (const two of Object.keys(spools)) for (const [how, end] of [["Play it again", "engines"], ["talk to the ship", "in a year"], ["Play it again", "everybody"], ["talk to the ship", "Shut the hatch"]]) {
    if (one === two) continue;
    const at = `${one}, ${two}, ${end}`;
    N.start({ romance: ["vess"], flags: { vess_intimate: true, book: "run" } }); N.show("act3_spine_next"); N.take("night watch");
    step(at); N.take(spools[one]);
    if (N.choices().length !== 2 || N.choices().some(c => c.text.includes(spools[one]))) errors.push(`${at}: the same spool twice`);
    step(at); N.take(spools[two]); step(at); N.take(how);
    if (N.text().includes("lets it") !== (one !== "hail" && two !== "hail")) errors.push(`${at}: the "we" line`);
    step(at); N.take(end);
    if (state.scene !== "act3_spine_next") { step(at); N.show(state.scene); document.getElementById("choices").children = []; makeChoice(N.choices()[0]); }
    if (state.scene !== "act3_spine_next" || N.choices().some(c => c.next === "radio_desk")) errors.push(`${at}: did not return to the hub, spent`);
    n++;
  }
  N.start(); N.show("radio_desk"); N.take("Not tonight"); if (state.flags.radio !== "none" || state.scene !== "act3_spine_next") errors.push("declining");
  N.start({ dead: ["vess"], flags: { radio_one: "tick", radio_two: "hail" } });
  for (const id of ["radio_desk", "radio_first", "radio_second", "radio_record", "radio_round", "radio_private"]) { N.show(id); if (state.scene !== "act3_spine_next") errors.push(`${id} opens without Vess`); }
  return { errors, n };
}, SPOOLS);
assert.deepEqual(walks.errors, []);

// 3.
const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela"];
const voices = run(names => {
  const N = globalThis.__nr, errors = [], casts = [[], ...names.map(n => [n]), ["lena", "elias", "mira"], names.slice(1), names];
  for (const dead of casts) {
    N.start({ dead, flags: { radio_one: "tick", radio_two: "hail" } }); N.show("radio_record");
    const offered = N.choices().some(c => c.next === "radio_round");
    if (offered !== (dead.length < 7)) errors.push(`${dead}: everybody offered ${offered}`);
    if (!offered) continue;
    N.take("everybody"); const t = N.text();
    for (const who of names) if (t.includes(RADIO_VOICES[who].slice(0, 24)) === dead.includes(who)) errors.push(`${dead}: ${who}`);
    for (const who of dead) if (t.includes(crewFirstName(who))) errors.push(`${dead}: names ${who}`);
    if (state.flags.radio_voices !== String(8 - dead.length)) errors.push(`${dead}: counted ${state.flags.radio_voices}`);
  }
  return errors;
}, CREW);
assert.deepEqual(voices, []);

// 4.
const hours = run(() => {
  const N = globalThis.__nr, open = o => { N.start({ ...o, flags: { radio_one: "tick", radio_two: "hail", ...o.flags } }); N.show("radio_record"); return N.choices().some(c => c.next === "radio_private"); };
  return [open({ romance: ["vess"], flags: { vess_intimate: true } }), open({ romance: ["vess"] }), open({ romance: ["mira"] }), open({})];
});
assert.deepEqual(hours, [true, false, false, false]);

// 5.
const ends = run(names => {
  const N = globalThis.__nr, foot = (flags, title, dead = []) => { N.start({ flags, dead }); return (buildEndingFooter([], title, null, "living") + endingLeftAboard(title)); };
  const all = { radio: "voices", radio_voices: "8" }, titles = ["Landfall", "Still Burning", "Fracture", "The Living Ship"];
  const out = { quoted: [], graded: [] };
  for (const radio of ["ship", "voices", "blank", "private"]) for (const title of titles) for (const dead of [[], ["mira"], ["mira", "tomas"], ["vess"]]) {
    const t = foot({ radio, radio_voices: radio === "voices" ? "8" : undefined }, title, dead);
    if (!/spool/.test(t) && !(radio === "blank" && dead.includes("vess"))) out.graded.push(`${radio} ${title} ${dead}`);
    if (Object.values(RADIO_VOICES).some(v => t.includes(v.slice(0, 24)))) out.quoted.push(`${radio} ${title} ${dead}`);
  }
  out.none = /spool/.test(foot({ radio: "none" }, "Landfall") + foot({}, "Landfall") + foot(all, "The Quiet Ship"));
  out.eight = foot(all, "Landfall").includes("eight voices") && foot(all, "Landfall").includes("footstep");
  out.one = foot(all, "Landfall", ["mira"]).includes("marked one place on it"); out.two = foot(all, "Landfall", ["mira", "tomas"]).includes("marked two places on it");
  N.start({ flags: all }); out.circle = endingLeftAboard("The Yellow Circle").includes("eight voices");
  return out;
}, CREW);
assert.deepEqual(ends, { quoted: [], graded: [], none: false, eight: true, one: true, two: true, circle: true });

console.log(`PASS sun-playerflow-night-radio (${walks.n} watches, 11 casts, every ending line)`);
