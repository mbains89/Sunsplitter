// SUN-SECOND-CHAPTERS-01 — the second chapter of each of the eight (src/second-chapters.js, src/scenes-160.js to 167).
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const errors = [], WHO = Object.keys(OWN_STORIES), LATE = ["tomas", "jiro", "vess"], words = text => text.split(/\\s+/).filter(Boolean).length, r = { lengths: {}, screens: 0 };
  const start = (dead, flags) => { resetRunState(); Object.assign(state.flags, { own: "", priority: "repairs", vault_sacrifice: "living", signal: "study", lives_next: "act3_spine_next", ...flags });
    for (const w of LATE) state.recovered[w] = true; state.dead = ["rourke", ...dead]; for (const w of state.dead) state.deathCause[w] = "held the line"; };
  const plain = value => typeof value === "function" ? value() : value;
  const read = (id, dead, at) => {
    const scene = scenes[id], text = plain(scene.text); r.screens++;
    if (/undefined|null|NaN|\\u2014|\\[object/.test(text)) errors.push(at + ": broken text");
    r.lengths[id] = Math.max(r.lengths[id] || 0, words(text)); if (words(text) > 125) errors.push(at + ": " + words(text) + " words before the buttons");
    if (!text.trim().split(/\\n+/).pop().includes("?")) errors.push(at + ": the last line asks nothing");
    if (scene.choices.length !== 3) errors.push(at + ": not three buttons");
    for (const c of scene.choices) {
      const reply = c.reply.filter(x => !x.who || isAlive(x.who)).map(x => x.text || x).join(" "), order = c.text.replace(/"/g, "").split(/[.?!]/)[0];
      if (words(order) > 7) errors.push(at + ": a long order: " + c.text);
      if (/undefined|null|NaN|\\u2014/.test(c.text + reply + (c.remember || ""))) errors.push(at + ": a broken answer: " + c.text);
      if (words(reply) > 85) errors.push(at + ": a long answer: " + c.text);
      if (!scenes[c.next] || !c.flag || !c.flag[id]) errors.push(at + ": " + c.text + " leads nowhere");
      if (!reply) errors.push(at + ": no answer: " + c.text); // the engine leaves out what the dead would say
      for (const other of dead) for (const line of (text + "\\n\\n" + reply).split(/\\n+|(?<=[.!?]") (?=[A-Z])/)) if (new RegExp('" (says|whispers) ' + crew[other].first).test(line) || new RegExp(crew[other].first + " (says|whispers)").test(line)) errors.push(at + ": " + other + " is dead and speaks: " + line.slice(0, 80));
    }
  };
  for (const who of WHO) {
    const first = "two_" + who, on = scenes[first + "_on"] && first + "_on", end = first + "_end", other = TWO[who].other;
    if (OWN_STORIES[who][1] !== first) errors.push(who + "'s second chapter isn't next after the first");
    for (const what of ["mood", "supper", "ending"]) for (const c of scenes[end].choices) if (!TWO[who][what][c.flag[end]]) errors.push(end + ": no " + what + " for " + c.flag[end]);
    for (const id of [first, on, end].filter(Boolean)) { if (!sceneHead(id) || !sceneHead(id).ask) errors.push(id + ": no heading"); if (!crewHourTitle(who, id)) errors.push(id + ": no title"); }
    start([], {}); read(first, [], first);
    for (const c of scenes[first].choices) {
      if (on) { start([], { [first]: c.flag[first] }); read(on, [], on); }
      for (const dead of [[], [other], WHO.filter(w => w !== who)]) for (const mid of on ? scenes[on].choices.map(x => x.flag[on]) : [null])  {
        start(dead, { [first]: c.flag[first], ...(mid ? { [on]: mid } : {}) }); read(end, dead, end + " after " + c.flag[first] + (dead.length ? " without " + dead.join("+") : ""));
      }
    }
    // Played: both halves, every pair of answers, and a save that is taken in between.
    for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) {
      start([], { own: WHO.filter(w => w !== who).slice(0, 3).map(w => OWN_STORIES[w][0]).concat(first).join("-") }); state.scene = "act3_spine_next";
      showScene(first); if (state.scene !== first) { errors.push(first + " doesn't open: " + state.scene); continue; }
      makeChoice(scenes[first].choices[a]);
      if (on) { if (state.scene !== on) errors.push(on + " doesn't follow: " + state.scene); makeChoice(scenes[on].choices[b]); }
      if (!validImportedSnapshot(snapshotState())) errors.push(first + ": a save after answer " + a + " isn't taken");
      if (ownReady(who) && ownReady(who).next !== end) errors.push(first + ": what waits is " + ownReady(who).next);
      state.flags.lives_next = "act3_spine_next"; showScene(end); if (state.scene !== end) { errors.push(end + " doesn't open: " + state.scene); continue; }
      makeChoice(scenes[end].choices[b]);
      if (!validImportedSnapshot(snapshotState())) errors.push(end + ": a save after answer " + b + " isn't taken");
      if (!ownNow(who) || !ownMood(who) || !ownEndingLine()) errors.push(end + ": nothing is said of it later");
    }
    // Without the other one it's the first story again; with a first half behind you it stays what it was.
    start([other], { own: first }); if (ownWho(twoOr(first)) !== who || twoOr(first) === first) errors.push(who + " begins without " + other);
    state.flags[first] = scenes[first].choices[0].flag[first]; if (twoOr(first) !== first) errors.push(who + "'s chapter is lost when " + other + " dies");
    // After the first story comes this one.
    start([], { own_was: OWN_STORIES[who][0] }); if (quietStory(who, [OWN_STORIES[who][0]]) !== first) errors.push(who + ": not the next in turn"); if (quietStory(who, []) === first) errors.push(who + ": comes before the first");
  }
  // Whoever died in between has left something, once.
  for (const who of Object.keys(TWO_LEFT)) for (const c of [0, 1]) for (const alone of [false, true]) {
    start(alone ? WHO.filter(w => w !== "sela") : [who], { own: "unfit-mugs-ladle-pot", ["two_" + who]: scenes["two_" + who].choices[0].flag["two_" + who], breath_answer: "racks" });
    if (!LIVES_BEATS.two_left.due("spine_late")) errors.push(who + " died, and has left nothing");
    state.scene = "spine_late"; state.flags.lives_next = "spine_late"; showScene("two_left"); if (state.scene !== "two_left") { errors.push("two_left doesn't open for " + who); continue; }
    if (!scenes.two_left.text.startsWith(TWO_LEFT[who])) errors.push("two_left is about somebody else than " + who);
    makeChoice(scenes.two_left.choices[c]); if (!validImportedSnapshot(snapshotState())) errors.push("two_left: a save isn't taken"); if (LIVES_BEATS.two_left.due("spine_late")) errors.push("two_left comes twice");
  }
  return { errors: [...new Set(errors)], r };
})())`));
assert.deepEqual(out.errors, []);
assert.equal(Object.keys(out.r.lengths).length, 17);
console.log(`sun-playerflow-second-chapters: ok (${out.r.screens} screens read, longest ${Math.max(...Object.values(out.r.lengths))} words)`);
