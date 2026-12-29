// SUN-FIRST-ASKS-01 — what is said before a first or a second night, what can be answered, and the night with Amara and Tomas.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every one of these scenes reads in the voices of today: no dashes, none of the old wording, and Sela never shortens a word;
//   2. nobody dead is named in one, whoever has died, and nothing in one says whether the Commander is a man or a woman;
//   3. Amara and Tomas both say yes out loud before the Commander answers, and there are three answers, each with somewhere to go.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const r = { errors: [], sela: "", read: 0 }, value = v => typeof v === "function" ? v() : v, CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const SCENES = { lena: ["romance_lena_1", "romance_lena_sex", "bond_lena", "pursuit_lena", "pursuit_lena_sex", "lena_shower", "lena_rear"], mira: ["bond_mira", "romance_mira_1", "pursuit_mira", "pursuit_mira_sex", "mira_shower", "mira_rear"],
    amara: ["bond_amara", "romance_amara_1", "pursuit_amara", "pursuit_amara_sex", "amara_rear"], sela: ["bond_sela", "romance_sela_1", "pursuit_sela", "pursuit_sela_sex", "sela_rear"], amara_tomas: ["romance_amara_tomas", "romance_amara_tomas_sex"] };
  const start = (who, dead) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; state.flags.hydro = "full"; state.flags.crisis = "vent"; state.romance[who] = true; if (dead) kill(dead, "test"); };
  for (const [who, list] of Object.entries(SCENES)) for (const dead of [null, ...CREW.filter(w => !who.includes(w))]) for (const id of list) {
    start(who, dead); const scene = scenes[id], choices = value(scene.choices), replies = choices.flatMap(c => [].concat(c.reply || [])).map(l => l.text || l), all = [value(scene.text), ...choices.map(c => c.text), ...replies].join("\\n"), at = id + (dead ? " without " + dead : ""); r.read++;
    const old = all.match(/—|undefined|corridor (disagrees|fills|invents)|public cost|rinse station|accuracy|Negotiate|Authorize|Linger|duty requires|duty cycle|What follows is/); if (old) r.errors.push(at + ": " + old[0]);
    if (dead && all.includes(crewFirstName(dead))) r.errors.push(at + ": names " + dead); if (/\\b(sir|ma'am|your (cock|beard)|(good|bad) (man|woman) you)\\b/i.test(all)) r.errors.push(at + ": says what the Commander is");
    if (choices.length < 2 || choices.some(c => !scenes[c.next])) r.errors.push(at + ": nowhere to go"); if (who === "sela") r.sela += (all.match(/"[^"\\n]*("|$)/gm) || []).join(" "); }
  start("amara_tomas"); r.ask = value(scenes.romance_amara_tomas.text); r.answers = value(scenes.romance_amara_tomas.choices).map(c => [c.text, c.next, !!c.reply]); r.night = value(scenes.romance_amara_tomas_sex.text);
  return r;
})())`, 60_000));

assert.deepEqual([...new Set(out.errors)], []);
assert.doesNotMatch(out.sela.replaceAll("anybody's good deed", ""), /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");
assert.match(out.ask, /There's my yes, out loud/); assert.match(out.ask, /"I want you with us," says Tomas/);
assert.deepEqual(out.answers.map(a => a[1]), ["debt_notice", "romance_amara_tomas_sex", "intimacy_window"]);
assert.match(out.answers[1][0], /^Say yes, out loud/); assert.ok(out.answers[2][2], "asking them to stop is answered");
assert.match(out.night, /May I\?/); assert.match(out.night, /naked/); assert.ok(out.night.length > 2500, "the night is told, not summed up");
console.log(`SUN-FIRST-ASKS-01 PASS — ${out.read} readings; two yeses, three answers, one night.`);
