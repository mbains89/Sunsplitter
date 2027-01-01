// SUN-ENDINGS-FRIENDS-01 — the closing picture of a friend is of what you did together (src/endings-friends.js). Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. everything that you can do with one of the eight as a friend has a line, by name, no longer than 50 words, and Sela never shortens a word;
//   2. an ending says it once, for the friend you're closest to, and in place of the general line; no visit, or a wary friend, leaves the general line;
//   3. a partner keeps her own closing; The Quiet Ship and Landfall keep theirs; reading writes nothing;
//   4. the four whose own emergency nobody can die in have their turn in the line about what you paid for somebody (keptEndingLine).
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], r = { lines: 0, endings: 0 };
  for (const [id, hang] of Object.entries(HANGOUTS).filter(([id, h]) => h.friend && HANG_BACK[id])) if (!FRIEND_DID[hang.who].includes(id.split("_")[0])) errors.push(id + " has no closing line");
  for (const [who, list] of Object.entries(FRIEND_DID)) for (const word of list) { const line = FRIEND_CLOSING[word]; r.lines++;
    if (!line || !line.includes(crew[who].first)) { errors.push(word + ": no line, or nobody in it"); continue; }
    if (line.split(" ").length > 50) errors.push(word + ": " + line.split(" ").length + " words"); if (/—|undefined/.test(line)) errors.push(word + ": " + line);
    if (Object.values(crew).some(c => c.first !== crew[who].first && line.includes(c.first))) errors.push(word + ": somebody else is in it");
    if (who === "sela" && /"[^"]*\\b\\w+'(t|s|re|ve|ll|d|m)\\b[^"]*"/.test(line)) errors.push(word + ": Sela shortens a word"); }
  const start = (who, flags, more) => { localStorage.clear(); resetRunState(); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 40, embryos: 70, survivors: 8, crisisPath: "breath" }, more); Object.assign(state.flags, { orders: "big", leadership: "together", breath_answer: "racks", final: "endure" }, flags);
    kill("rourke", "died with company"); state.affinity[who] = 80; state.trust[who] = 80; };
  const end = () => { resolveEnding(); return [document.getElementById("ending-title").textContent, document.getElementById("ending-text").textContent]; };
  for (const [who, list] of Object.entries(FRIEND_DID)) for (const word of list) {
    start(who, { ["said_" + word]: "yes" }); const before = JSON.stringify(state), line = friendClosing(who); if (JSON.stringify(state) !== before) errors.push("reading wrote the run");
    const [title, text] = end(); r.endings++; if (title !== "The Long Dark" || text.split(line).length !== 2 || text.includes(CLOSING_CLOSE[who])) errors.push(word + ", " + title + ": " + text.slice(-400));
  }
  start("lena", {}); if (friendClosing("lena") || !end()[1].includes(CLOSING_CLOSE.lena)) errors.push("no visit: not the general line");
  start("lena", { said_darts: "nose" }); state.trust.lena = 0; state.affinity.lena = 0; state.promises.lena = "broken"; if (!isWary("lena") || friendClosing("lena")) errors.push("wary, and still at the darts");
  start("lena", { said_darts: "nose" }); state.romance.lena = true; if (end()[1].includes(FRIEND_CLOSING.darts)) errors.push("a partner is told as a friend");
  start("lena", { said_darts: "nose" }, { survivors: 4, embryos: 20 }); { const [title, text] = end(); if (title !== "The Quiet Ship" || text.includes(FRIEND_CLOSING.darts)) errors.push(title + ": the darts"); }
  for (const [flag, value, who] of [["wire", "woke", "amara"], ["rounded", "burned", "jiro"], ["red_light", "moved", "sela"], ["good_night", "arm", "vess"]]) { start("lena", { [flag]: value });
    if (!keptLine(who) || end()[1].split(keptLine(who)).length !== 2) errors.push(flag + ": not told once in the ending"); kill(who, "test"); if (keptEndingLine(null)) errors.push(flag + ": told of the dead"); }
  return { errors, r };
})())`, 60_000));
assert.deepEqual(out.errors, [], out.errors.join("\n"));
assert.ok(out.r.lines === 24 && out.r.endings === 24, JSON.stringify(out.r));
console.log(`endings friends: ${out.r.lines} things done together, each told once in ${out.r.endings} endings.`);
