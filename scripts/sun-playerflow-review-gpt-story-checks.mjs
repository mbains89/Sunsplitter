#!/usr/bin/env node
// SUN-REVIEW-GPT-STORY-01: what a second outside review found in the story. A line that counts people counts the ones who
// are there; a line that remembers something remembers what happened; and an answer that can be paid for is offered.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const wrong = JSON.parse(loadGame(resolve(dirname(fileURLToPath(import.meta.url)), "..")).evaluate(`JSON.stringify((() => {
  const wrong = [], all = LIVING_CREW_KEYS, say = (ok, what) => { if (!ok) wrong.push(what); };
  const start = (living, flags = {}, stats = {}) => {
    localStorage.clear(); resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; kill("rourke", "test");
    for (const who of all) if (!living.includes(who)) kill(who, "test"); Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 70 }, stats); Object.assign(state.flags, flags);
  };
  const text = id => { state.scene = id; const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };
  const order = (id, words) => scenes[id].choices.find(c => c.text.includes(words)) || {};
  const reply = c => JSON.stringify(typeof c.reply === "function" ? c.reply() : c.reply || "");

  // How many there are.
  for (const [living, words] of [[all, "four people"], [["elias", "mira"], "all of you"], [[], "you most of a day"]]) { start(living); say(reply(order("hive_wall", "Cut the frame loose")).includes("It takes " + words), "the hives with " + living); }
  for (const [living, words] of [[["sela", "vess"], ""], [["sela", "vess", "amara"], "There's somebody in the corridor"], [["sela", "vess", "amara", "lena"], "There are two people in the corridor"], [all, "There are three people in the corridor"]]) {
    start(living, { request: "granted" }); const t = text("request_late"); say(words ? t.includes(words) : !t.includes("in the corridor pretending") && !t.includes("undefined"), "Sela is late with " + living);
  }
  start(["vess"], { minutes: "moved" }); say(!/on tiptoe/.test(text("minutes_late")) && scenes.minutes_late.choices.length === 2, "people round Vess when there are none");
  start(["vess", "lena"], { minutes: "left" }); say(reply(order("minutes_late", "Bring your notebook")).includes("Lena comes in for water"), "a crowd in the galley of one");
  start([]); say(!/People|Lena/.test(text("custody_possession")) && !JSON.stringify(scenes.custody_possession.choices).includes("They can sleep"), "the ring is carried out by nobody");
  start(all); say(!reply(order("roll_three", "for each of them")).includes("For the next"), "the roll goes on after its only name"); start(["lena", "sela"]); say(reply(order("roll_three", "for each of them")).includes("For the next"), "the roll stops at one");

  // What happened.
  for (const telling of ["a", "b", "third"]) {
    const told = () => { state.flags.telling = telling === "a" ? "a" : "b"; if (telling === "third") state.flags.round = "3"; };
    start(all.filter(who => who !== "lena"), {}); told(); say(text("tomas_break").includes("Lena"), telling + ": Tomas has forgotten Lena");
    start(all.filter(who => who !== "lena"), { tomas_missed: "lena" }); told(); say(!text("tomas_break").includes("Lena"), telling + ": Tomas ate with Lena, who had died");
    start(all, {}, { supplies: 7 }); told(); say(/aren't enough sterile packs|more sterile packs than there are/.test(text("act3_lethal_lena_clock")), telling + ": packs that aren't there");
    start(all, {}, { supplies: 8 }); told(); say(!/aren't enough sterile packs|more sterile packs than there are/.test(text("act3_lethal_lena_clock")), telling + ": no packs when there are eight");
  }
  start(all.filter(who => !["lena", "mira"].includes(who))); state.recovered.tomas = false; showScreen("game"); showScene("act2_tether_dock"); say(state.flags.tomas_missed === "lena_mira", "who died before Tomas came: " + state.flags.tomas_missed);
  say(validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState()))), "a run without them doesn't import");
  start(all, { left_tomas: "turned", annex_trouble: "lamps" }); state.recovered.tomas = false; say(/the last lamp goes off/.test(text("trouble_lamps")) && !/a row at a time/.test(text("trouble_lamps")), "the racks go out twice");
  say((order("left_tomas", "Turn the ship").flag || {}).left_tomas === "turned", "turning back isn't remembered");
  start(all, { names_up: "helped" }); say(!/do not think that you have made one/.test(text("circle_brush")), "Sela forgets the half circle"); start(all); say(/do not think that you have made one/.test(text("circle_brush")), "Sela says it when it's true");
  start(all, { before: "boat", rourke: "ignored" }); say(beforeText("intro_lena", scenes.intro_lena.text).includes("asking for a report"), "the captain asked for a report"); state.memories = [BEFORE.boat.wake.memory]; say(beforeText("intro_lena", scenes.intro_lena.text).includes("trying the hatch"), "the captain tried the hatch");
  start(all, { crisis: "cut" }); say(!/three people/.test(beforeLeakEnd()), "three people in the ring");
  start(all, { room_cinema: "fridays" }); const vote = () => reply(BEFORE.yard.late.who.tomas.choices.find(c => c.end === "vote")); say(!vote().includes("ever votes"), "the first vote, after Friday's");
  start(all.filter(who => !["amara", "sela"].includes(who))); say(!BEFORE.coat.custody.text().includes("What ice?"), "what ice, before anybody has said ice");
  start(all, { past: "owned", before: "coat", before_told: "elias" }); const kept = who => { Object.assign(state.flags, { before_end: "kept", before_with: who }); return BEFORE.coat.ends.kept(true); }; say(/^Two people/.test(kept("sela")) && /^One person/.test(kept("elias")), "who knows about the bus");

  // How it ends.
  start(all, { vault_sacrifice: "living", final: "hold" }, { embryos: 66 }); say(landfallObstacle() === "spent" && Object.values(LANDFALL_SAID).every(said => said.spent().includes("restart package") && !said.spent().includes("sixty-five")), "a shortage at sixty-six");
  start(all, { final: "hold" }); say(!/ordered the course held/.test(buildLongDarkText("hold", "", 40, "split", 50, 50)), "held a course that was never set before");
  start(all, { secret_end: "ended", turn_stop: "vault" }); const line = () => { const was = secretHolder; secretHolder = () => "sela"; const t = secretEndingLine(); secretHolder = was; return t; }; say(line() === "", "Sela goes down to a vault that has gone"); state.flags.turn_stop = "frame"; say(line().includes("still goes down"), "Sela stops going down");
  const lands = { crisis: "cut", vault_sacrifice: "future", leadership: "together", left_heading: "moved" };
  start(all.filter(who => who !== "jiro"), { ...lands, final: "hold" }); say(landfallGate() && /flew his pattern/.test(leftLaterLine("jiro")), "the ship flies after landing"); state.flags.final = "endure"; say(/The ship flies his pattern/.test(leftLaterLine("jiro")), "the ship stops flying");

  // What is offered.
  const rooms = roomFixed; roomFixed = () => true; const on = roomsOn; roomsOn = () => true;
  start(all, {}, { integrity: 10, supplies: 6 }); say(roomsWay("elias") === "suits", "the suit that can be paid for isn't offered"); start(all); say(roomsWay("elias") === "archive", "the drawings come first"); start(all, {}, { integrity: 10, supplies: 1 }); say(roomsWay("elias") === "archive", "neither can be paid for");
  for (const who of all) { start([who, all.find(k => k !== who)]); const said = reply(order("reckon_truth", "Ask one more person")); say(all.some(k => isAlive(k) && said.includes("You ask " + crewFirstName(k) + " last")), "nobody says what they want: " + said); }
  start(all, { final: "turn", turn_why: "look", turn_last: "dark" }); say(buildWayBackText().startsWith("The lights go out all along the ship") && !/lights go out/.test(wayBackClosing(null)), "the last order waits for the recap");
  start(all); showScreen("game"); showScene("hive_wall"); const cut = order("hive_wall", "Knock on the glass"); makeChoice(cut); const list = () => { openMenuSheet(); showBacklogView(true); const t = document.getElementById("backlog-list").innerHTML; closeMenuSheet(); return t; };
  say(!list().includes("You knock first"), "the answer is on the page and in the backlog"); showScene(state.scene, { resume: true }); say(list().includes("You knock first"), "the answer is lost by a reload");
  roomFixed = rooms; roomsOn = on;
  return wrong;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-review-gpt-story");
