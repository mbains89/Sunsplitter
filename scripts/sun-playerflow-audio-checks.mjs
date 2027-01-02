// SUN-AUDIO-01 (L-063) — ambient beds, music cues and the Sound setting.
//
//   A. The scene tables: every live scene has exactly one bed, no table names a retired scene, a private
//      hour with its partner gone gets no music, a room with nobody left in it gets no company tune, no
//      scene is in two music tables, and every ending has the same tune with a place and a player of its own. A scene that is in no
//      table goes by its heading. An emergency climbs, and after a death nobody plays anything. Every named sound's words
//      are still in the story, so an edited line cannot leave its sound behind.
//   B. The setting: on > low > off, remembered, holds for the session when storage is blocked, and never
//      in run state, a save or an export. With no Web Audio nothing is wrapped.
//   C. Chromium: silent until the first tap; beds follow the scene; a death is scored once its last
//      paragraph is up and never on a resume; a named sound waits for its words; off and a hidden tab stop the audio clock; off after a
//      reload creates no audio at all; fast scene changes do not pile up.
//   D. Chromium: every bed, cue and named sound is rendered and measured: audible, on a phone speaker too, and never
//      near clipping, with the beds under the music.
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const KEY = "sunsplitter_sound_v1";
const BEDS = ["medbay", "corridor", "bridge", "garden", "vault", "engine", "berths", "outside", "suit", "derelict", "adrift", "relay", "galley", "duct", "counter", "baths", "cinema"];
const PASTS = ["bench", "yard", "boat", "coat"];
const ENDS = ["yellow_circle", "landfall", "living_ship", "quiet_ship", "still_burning", "fracture", "long_dark", "way_back"];
const PARTNERS = ["lena", "mira", "amara", "amara_tomas", "sela", "vess"];

function tableChecks(errors, summary) {
  const game = loadGame(ROOT);
  const tables = JSON.parse(game.evaluate(`JSON.stringify({
    beds: Object.fromEntries(Object.entries(SOUND_SCENE_BEDS).map(([bed, ids]) => [bed, ids.trim().split(/\\s+/)])),
    alarm: [...SOUND_ALARM_SCENES], begins: Object.keys(SHIP_ALARMS), close: [...SOUND_CLOSE_SCENES], date: [...SOUND_DATE_SCENES], company: [...SOUND_COMPANY_SCENES],
    far: [...SOUND_FAR_SCENES], strain: [...SOUND_STRAIN_SCENES.keys()], heats: SOUND_HEAT, play: [...SOUND_PLAY_SCENES], past: [...SOUND_PAST_SCENES], pastBeds: SOUND_PAST_BEDS, pasts: BEFORE_KEYS, synth: shipSound.touches, touches: SOUND_TOUCHES, private: Object.keys(PRIVATE_HOURS) })`));
  if (Object.keys(tables.beds).join() !== BEDS.join()) errors.push(`A: the beds are ${Object.keys(tables.beds).join()}; expected ${BEDS.join()}`);
  const live = new Set(game.sceneIds);
  const seen = new Map();
  for (const [bed, ids] of Object.entries(tables.beds)) for (const id of ids) {
    if (seen.has(id)) errors.push(`A: ${id} is in both ${seen.get(id)} and ${bed}`);
    seen.set(id, bed);
    if (!live.has(id)) errors.push(`A: ${bed} names ${id}, which is not a live scene`);
  }
  const unlisted = [...live].filter(id => !seen.has(id)); // these go by their headings (soundBedOf)
  for (const id of unlisted) { const bed = game.evaluate(`soundBedOf(${JSON.stringify(id)})`); if (!BEDS.includes(bed)) errors.push(`A: ${id} is in no table, and its heading leads to ${bed}`); }
  const heated = tables.heats.flat().filter(Boolean);
  if (new Set(heated).size !== heated.length || tables.heats.length !== 4) errors.push("A: a scene stands twice in SOUND_HEAT, or a step of it is missing");
  const music = [...tables.close, ...tables.date, ...tables.company, ...tables.far, ...tables.strain, ...tables.play, ...tables.past];
  for (const id of new Set(music.filter((id, i) => music.indexOf(id) !== i))) errors.push(`A: ${id} is in two music tables`);
  for (const id of tables.close) if (!tables.private.includes(id)) errors.push(`A: ${id} has the close cue but no row in PRIVATE_HOURS (src/private-hours.js)`);
  const story = readdirSync(resolve(ROOT, "src")).filter(f => f.endsWith(".js") && f !== "audio.js" && f !== "voices.js").map(f => readFileSync(resolve(ROOT, "src", f), "utf8")).join("\n");
  for (const [words, touch] of tables.touches) if (!story.includes(words)) errors.push(`A: no scene says "${words}" any more; fix or drop its ${touch} sound in SOUND_TOUCHES (src/audio.js)`);
  // In a conversation the quotation marks and "says Vess" are taken off a line (src/conversation.js), and a sound that waited for them would never come.
  const lost = JSON.parse(game.evaluate(`JSON.stringify(SOUND_TOUCHES.filter(([words]) => ${JSON.stringify(story.split(/\n\s*\n|\\n\\n|`/))}.some(p => {
    if (!p.includes(words)) return false;
    const line = spokenLine(p.trim(), "Elias Vess", null);
    return !!line && !line.parts.some(part => part.text.includes(words));
  })).map(([words]) => words))`));
  for (const words of lost) errors.push(`A: "${words}" is not what the page says once the line is laid out as speech; name other words in SOUND_TOUCHES`);
  for (const id of tables.begins) if (seen.has(id) && !tables.alarm.includes(id) && !tables.strain.includes(id)) errors.push(`A: ${id} is an emergency on the ship (SHIP_ALARMS) and sounds like any other evening; give it the strain cue`);
  for (const id of [...tables.alarm, ...music]) if (!live.has(id)) errors.push(`A: a cue table names ${id}, which is not a live scene`);

  for (const [id, moved] of Object.entries(tables.pastBeds)) for (const [past, bed] of Object.entries(moved)) {
    if (!live.has(id) || !tables.pasts.includes(past) || !BEDS.includes(bed)) errors.push(`A: SOUND_PAST_BEDS moves ${id} to ${bed} for ${past}, and one of those does not exist`);
  }

  // Each partner's private hours lose their music when that partner is dead, and only then.
  const wrong = JSON.parse(game.evaluate(`(() => {
    const out = [];
    resetRunState();
    for (const key of Object.keys(state.recovered || {})) state.recovered[key] = true;
    if (state.flags) state.flags.vess_aboard = true;
    for (const id of SOUND_CLOSE_SCENES) {
      for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
        if (!new RegExp("(^|_)" + who + "(_|$)").test(id)) continue;
        state.dead = [who];
        if (soundPlanForScreen("game", id).music) out.push(id + " with " + who + " dead");
        state.dead = [];
      }
    }
    for (const id of SOUND_DATE_SCENES) {
      const who = id.split("_")[1], plan = soundPlanForScreen("game", id);
      if (plan.music !== "date" || plan.tint !== who) out.push(id + " is not " + who + "'s");
      state.dead = [who];
      if (soundPlanForScreen("game", id).music) out.push(id + " with " + who + " dead");
      state.dead = [];
    }
    // Hours that keep their partner in state: nobody chosen, then somebody who has died since.
    const kept = { landfall_night_hour: "landfall_night", circle_evening_hour: "circle_evening", cards_private: "cards_private",
      outside_cycle: "outside_with", turn_watch_hour: "turn_watch", suite_night: "suite_with", baths_hour: "baths_night", baths_slow: "bath_with", drift_private: "drift_place" };
    for (const [id, flag] of Object.entries(kept)) {
      if (soundPlanForScreen("game", id).music) out.push(id + " with nobody chosen");
      state.flags[flag] = "lena"; state.romance.lena = true;
      const plan = soundPlanForScreen("game", id);
      if (plan.music !== "close" || plan.tint !== "lena") out.push(id + " lost its music with Lena there");
      state.dead = ["lena"];
      if (soundPlanForScreen("game", id).music) out.push(id + " with Lena dead");
      state.dead = []; delete state.flags[flag];
    }
    const film = soundPlanForScreen("game", "cinema_evening");
    if (film.bed !== "cinema" || film.music !== "far" || film.tint !== "speaker") out.push("the film has lost its music");
    if (soundPlanForScreen("game", "cards_table").music !== "company") out.push("no company tune at a full table");
    state.dead = ["lena", "elias", "mira", "tomas", "amara", "jiro"];
    if (soundPlanForScreen("game", "cards_table").music) out.push("the company tune with two people left");
    state.dead = [];
    state.integrity = 30;
    if (!soundPlanForScreen("game", "status").worn || soundPlanForScreen("game", "barge_aisle").worn) out.push("a spent hull must be heard aboard this ship and on no other");
    if (!soundPlanForScreen("game", "spine_late", soundRoomBed("lathe", true)).worn || soundPlanForScreen("game", "spine_late", soundRoomBed("lathe", true)).bed !== "derelict") out.push("a shut room is cold, and still in this hull");
    for (const place of Object.keys(SHIP_ROOMS)) if (!shipSound.beds.includes(soundRoomBed(place))) out.push("looking into " + place + " has no sound of its own");
    state.integrity = 31;
    if (soundPlanForScreen("game", "status").worn) out.push("a hull above 30 must not rattle");
    // The Commander's past has its own tune and places, and a run without one has neither.
    for (const id of SOUND_PAST_SCENES) if (soundPlanForScreen("game", id).music) out.push(id + " with no past chosen");
    if (soundPlanForScreen("game", "before_custody").bed !== "vault") out.push("before_custody with no past chosen has left the vault");
    for (const key of BEFORE_KEYS) {
      state.flags.before = key;
      for (const id of SOUND_PAST_SCENES) { const plan = soundPlanForScreen("game", id); if (plan.music !== "past" || plan.tint !== key) out.push(id + " as " + key); }
    }
    state.flags.before = "yard";
    if (soundPlanForScreen("game", "before_custody").bed !== "duct") out.push("the tea run is not heard from inside");
    delete state.flags.before;
    // After a death nobody plays anything and the small sounds stop, but what can't wait goes on, and so does a private hour.
    state.flags = {}; resetRunState();
    for (const key of Object.keys(state.recovered || {})) state.recovered[key] = true;
    state.flags.vess_aboard = true;
    for (const id of ["cards_table", "chess_table", "date_lena", "landfall_window", "status"]) { const plan = soundPlanForScreen("game", id, "", true); if (plan.music || !plan.hush) out.push(id + " right after a death"); }
    if (soundPlanForScreen("game", "crisis", "", true).music !== "strain" || soundPlanForScreen("game", "crisis", "", true).hush) out.push("an emergency must go on after a death");
    if (soundPlanForScreen("game", "pursuit_lena", "", true).music !== "close") out.push("a private hour loses its music after a death");
    // A scene in no table goes by its heading.
    const given = { new_one: ["Medbay | x", "medbay", null], new_two: ["Emergency | x", "corridor", "strain"], new_three: ["Outside your cabin | x", "corridor", null], new_four: ["", "corridor", null], new_five: ["Growing bay, at night | x", "garden", null] };
    for (const [id, [head, bed, music]] of Object.entries(given)) { SCENE_HEADS[id] = head; const plan = soundPlanForScreen("game", id); if (plan.bed !== bed || plan.music !== music) out.push("a new scene under '" + head + "' sounds like " + plan.bed + " and " + plan.music); delete SCENE_HEADS[id]; }
    // The memory board sounds like the title until the first night has been shown.
    const night = { found: NIGHT_IDS.slice(), known: [], answer: "wreck" }, current = shipMemoryCurrent;
    shipMemoryCurrent = () => ({ night });
    if (soundPlanForScreen("memory", "").music !== "theme") out.push("a wrong answer about the first night changed the music");
    night.answer = NIGHT_TRUTH;
    if (soundPlanForScreen("memory", "").music !== "far" || soundPlanForScreen("title", "").music !== "theme") out.push("the first night, once shown, must have the far cue on the memory board and nowhere else");
    shipMemoryCurrent = current;
    return JSON.stringify(out);
  })()`));
  for (const line of wrong) errors.push(`A: music that does not fit the room: ${line}`);
  const knocks = JSON.parse(game.evaluate(`JSON.stringify(KNOCK_COUNT.map(said => soundKnocks("again. It knocks " + said + ". That's one")))`));
  if (knocks.some((n, i) => n !== i)) errors.push(`A: the counted knocks do not match the page: ${knocks.join()}`);
  const outside = JSON.parse(game.evaluate(`JSON.stringify(["title", "tone", "cinematic", "gallery", "memory"].map(s => JSON.stringify(soundPlanForScreen(s, "wake"))))`));
  if (new Set(outside).size !== 1) errors.push("A: every screen outside the run but the two of an ending must sound the same");
  const ends = JSON.parse(game.evaluate(`JSON.stringify(Object.keys(SHIP_MEMORY_ENDINGS).map(title => { document.getElementById("ending-title").textContent = title; const at = ["ending", "what-remains"].map(s => soundPlanForScreen(s, "")); document.getElementById("ending-title").textContent = ""; return at; }))`));
  for (const [ending, remains] of ends) if (ending.music !== "theme" || ending.worn || ending.alarm || JSON.stringify(ending) !== JSON.stringify(remains) || !BEDS.includes(ending.bed)) errors.push(`A: an ending must have the theme, and keep it on What Remains: ${JSON.stringify(ending)}`);
  for (const what of ["bed", "tint"]) if (new Set(ends.map(([e]) => e[what])).size !== ends.length) errors.push(`A: two endings have the same ${what}`);
  summary.push(`A: ${live.size} live scenes, one bed each, ${unlisted.length} of them by their headings (${BEDS.map(b => `${b} ${(tables.beds[b] || []).length}`).join(", ")}); ${tables.close.length} private-hour scenes, none scored once the partner is gone; ${tables.company.length} company, ${tables.far.length} far, ${tables.strain.length} strain, ${tables.play.length} play and ${tables.past.length} past scenes; ${tables.touches.length} named sounds, every one still in the story`);
}

function settingChecks(errors, summary) {
  const game = loadGame(ROOT);
  const store = game.browser.localStorage;
  const read = () => game.evaluate("readSound()");
  if (read() !== "on") errors.push(`B: a fresh browser reads ${read()}, expected on`);
  const walked = [1, 2, 3].map(() => game.evaluate("cycleSound()"));
  if (walked.join() !== "low,off,on") errors.push(`B: the button walks ${walked.join()}, expected low,off,on`);
  game.evaluate(`setSound("low")`);
  if (store.getItem(KEY) !== "low") errors.push(`B: low was stored as ${store.getItem(KEY)}`);
  if (game.evaluate(`document.getElementById("btn-sound").textContent`) !== "Sound: low") errors.push("B: the title button does not follow the setting");
  game.evaluate(`cycleSound()`);
  if (read() !== "off" || game.evaluate(`document.getElementById("btn-sound").textContent`) !== "Sound: off") errors.push("B: the Menu's Sound button must turn the setting and mirror it");
  if (/sound/i.test(game.evaluate("JSON.stringify(snapshotState())"))) errors.push("B: the setting reached a save snapshot");
  if (game.evaluate("shipSoundPlayer.available")) errors.push("B: the headless game has no Web Audio, so the player must be unavailable");
  const blocked = loadGame(ROOT);
  blocked.evaluate(`localStorage.setItem = () => { throw new Error("blocked"); }; localStorage.getItem = () => { throw new Error("blocked"); };`);
  if (blocked.evaluate(`setSound("off"); readSound()`) !== "off") errors.push("B: with storage blocked the setting must hold for the session");
  const source = readFileSync(resolve(ROOT, "src/audio.js"), "utf8");
  if (/Math\.random\s*\(/.test(source)) errors.push("B: src/audio.js must not draw from Math.random (it would move seeded runs)");
  if (/\bfetch\s*\(|XMLHttpRequest|https?:\/\//.test(source)) errors.push("B: src/audio.js must load nothing");
  summary.push("B: on > low > off, remembered, holds with storage blocked, and in no save");
}

async function playChecks(browser, base, errors, summary) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const failures = [];
  page.on("pageerror", e => failures.push(String(e)));
  const report = () => page.evaluate(() => shipSoundPlayer.report());
  const until = async (what, test) => {
    for (let i = 0; i < 40; i++) {
      const r = await report();
      if (test(r)) return r;
      await page.waitForTimeout(100);
    }
    errors.push(`C: ${what}: got ${JSON.stringify(await report())}`);
    return null;
  };
  const scene = (id, setup = "", opts = "{}") => page.evaluate(`${setup}; showScene(${JSON.stringify(id)}, ${opts}); if (turnPictureAlone()) turnNext("pointer"); undefined`); // a new picture comes before the words

  await page.goto(base);
  await page.waitForTimeout(300);
  if ((await report()).context !== "none") errors.push("C: audio was created before the first tap");
  await page.tap("#tone-screen .btn-primary");
  await until("the first tap starts the theme", r => r.context === "running" && r.bed === "outside" && r.music === "theme");

  await page.evaluate(() => { setTextPace("paced"); drawBigOrders = () => {}; beginFreshCampaign({ persist: true }); });
  await until("the wake is in medbay with no music", r => r.bed === "medbay" && !r.music && !r.loss);
  await scene("hydroponics");
  await until("hydroponics uses the garden bed", r => r.bed === "garden");
  await scene("crisis");
  await until("the crisis rings the alarm over the engine bed", r => r.bed === "engine" && r.alarm);
  await scene("competence_watch");
  await until("the alarm stops when the scene does, and the pulse slows down", r => r.bed === "bridge" && !r.alarm && !r.music && r.easing);
  await scene("breath_onset");
  await until("an emergency starts low", r => r.music === "strain" && r.heat === 1 && !r.easing);
  await scene("posts");
  await until("and it climbs", r => r.music === "strain" && r.heat === 3);
  await scene("pursuit_lena");
  await until("a private hour plays the close cue", r => r.music === "close");
  await scene("pursuit_lena", `state.dead = ["lena"]`);
  await until("no close cue once she is dead", r => !r.music);

  // The music follows who is there; the hull is heard once it is nearly spent.
  await scene("pursuit_lena", `state.dead = []`);
  await until("Lena's hour plays as hers", r => r.music === "close" && r.tint === "lena");
  await scene("pursuit_mira");
  await until("Mira's hour plays as hers", r => r.music === "close" && r.tint === "mira");
  await scene("breath_hub", `state.integrity = 20`);
  await until("an order nobody wants to give plays the strain cue over a spent hull", r => r.music === "strain" && r.worn);
  await scene("lighter_ward");
  await until("another ship has its own bed, and none of this hull's rattle", r => r.bed === "derelict" && !r.worn && !r.music);

  // The answer to an order is read on the old picture, and the old room goes on until it has been.
  await scene("trouble_live", `state.integrity = 62; state.flags.orders = "big"`);
  await until("a failing ship plays the strain cue", r => r.bed === "corridor" && r.music === "strain");
  await page.evaluate(() => { while (turnNext("pointer")); });
  await page.waitForTimeout(700); // a button that has only just come up doesn't take a tap
  await page.evaluate(() => { activateGameplayChoice(gameplayChoiceButtons().find(btn => !btn.disabled)); });
  await page.waitForTimeout(1200);
  const answer = await page.evaluate(() => ({ ...shipSoundPlayer.report(), answer: !!turnPages?.[turnAt]?.answer, scene: state.scene }));
  if (!answer.answer || answer.scene === "trouble_live") errors.push(`C: trouble_live no longer has an answer with a page of its own; use another scene here: ${answer.scene}`);
  else if (answer.bed !== "corridor" || answer.music !== "strain") errors.push(`C: the next room was heard while the answer was still being read: ${JSON.stringify(answer)}`);
  await page.evaluate(() => { while (turnPages[turnAt].answer) turnNext("pointer"); });
  const readIt = await report();
  const next = await page.evaluate(() => soundPlanForScreen("game", state.scene));
  if (readIt.bed !== next.bed || readIt.bed === "corridor" || readIt.music !== (next.music || "")) errors.push(`C: the next room must be heard as soon as the answer has been read: ${JSON.stringify(readIt)}`);

  // In free time you hear the room that you look into, and then the corridor again.
  await page.evaluate(() => shipSoundPlayer.roomShown("garden", false));
  await until("looking into the growing bay", r => r.bed === "garden");
  await page.evaluate(() => shipSoundPlayer.roomShown("lathe", true));
  await until("looking into a shut room", r => r.bed === "derelict");
  await page.evaluate(() => shipSoundPlayer.roomShown(""));
  await until("out over the ship again", r => r.bed === next.bed);

  // What a page owes is not heard over a later one.
  await scene("breath_oneroom");
  await page.evaluate(() => { while (turnNext("pointer")); });
  const turned = await report();
  if (!turned.touch && !turned.touches.includes("lock")) errors.push(`C: the thump of the open air loop was lost: ${JSON.stringify(turned)}`);

  // A named sound waits for its words, and is not owed again on a resume.
  await scene("file_back", `state.integrity = 62; state.flags.file = "outvoted"; setTextPace("full")`);
  await until("the knock at the door is heard once it is written", r => r.touch);
  await scene("file_back", "", "{ skipOnEnter: true, resume: true }");
  await page.waitForTimeout(1500);
  const again = await report();
  if (again.touch || again.touches.length) errors.push(`C: a resume replayed a named sound: ${JSON.stringify(again)}`);
  await page.setViewportSize({ width: 390, height: 520 }); // on a taller phone the words are on the first page
  await scene("landfall_threshold", `setTextPace("paced")`);
  const folded = await page.evaluate(() => !!document.querySelector("#story .reveal-hidden"));
  await page.waitForTimeout(1300);
  const early = await report();
  if (!folded) errors.push("C: landfall_threshold no longer arrives a paragraph at a time; use another scene here");
  if (early.touch || early.touches.length) errors.push(`C: the drive wound down before the page said so: ${JSON.stringify(early)}`);
  await page.evaluate(() => finishSceneReveal("setting"));
  await until("the drive winds down once the page has said so", r => r.touch || r.touches.includes("winddown"));

  await page.setViewportSize({ width: 390, height: 844 });

  // A death inside a paced scene waits for the last paragraph.
  await scene("rourke_end", `state.dead = []`);
  const paced = await page.evaluate(() => !!sceneReveal);
  if (!paced) await page.evaluate(() => { sceneReveal = { blocks: [], shown: 0 }; });
  await page.waitForTimeout(900);
  const held = await report();
  if (!held.lossWaiting || held.loss) errors.push(`C: the loss cue must wait for the scene's last paragraph: ${JSON.stringify(held)}`);
  await page.evaluate(real => { if (real) finishSceneReveal("setting"); else sceneReveal = null; }, paced);
  await until("the loss cue plays once the scene has been read", r => r.loss && !r.lossWaiting);
  if (!(await report()).hush) errors.push("C: the small sounds of the ship must stop once the death has been told");
  await scene("cards_table");
  await until("nobody plays cards to music after a death", r => r.hush && !r.music);
  await scene("crew_walk");
  await scene("warmth_laughter");
  await until("and then the ship goes on", r => !r.hush && r.music === "company");
  // The handle under the thumb.
  await scene("water_joint", `state.flags.orders = "big"; setTextPace("full")`);
  await page.waitForTimeout(900);
  const pulled = await page.evaluate(async () => {
    const before = shipSoundPlayer.report().notches, pad = document.getElementById("hold-art")?.getBoundingClientRect() || { left: 50, top: 50 };
    if (!holdDown(pad.left + 20, pad.top + 20)) return "the handle can't be taken";
    for (let i = 1; i <= 8; i++) { if (!holdNow?.down) break; holdDrag(pad.left + 20 + i * 12, pad.top + 20); await new Promise(r => setTimeout(r, 90)); }
    if (holdNow) holdUp();
    return shipSoundPlayer.report().notches - before;
  });
  if (!(pulled >= 2)) errors.push(`C: the handle makes no sound under the thumb: ${pulled}`);
  // SUN-MORE-HANDS-01: each quiet pad has a sound of its own, not the flap's creak, and keeping hold sounds when a line ends, never when the thumb slips.
  const quiet = await page.evaluate(async () => {
    const made = [], real = AudioParam.prototype.setValueAtTime, rest = ms => new Promise(r => setTimeout(r, ms));
    AudioParam.prototype.setValueAtTime = function(value) { if (value > 20) made.push(Math.round(value)); return real.apply(this, arguments); };
    const heard = {};
    for (const art of ["button", "box", "rail", "door", "water", "dial"]) for (const end of [false, true]) { await rest(260); made.length = 0; shipSoundPlayer.handMoved(art, 99, end); heard[art + (end ? " end" : "")] = made.slice(); }
    await rest(260); AudioParam.prototype.setValueAtTime = real;
    return heard;
  });
  for (const [at, made] of Object.entries(quiet)) if (made.includes(148) || (at === "rail" ? made.length : !made.length)) errors.push(`C: the wrong sound for ${at}: ${made}`);
  await scene("outside_dark", `state.flags.outside_with = "lena"; setTextPace("full")`);
  await page.waitForTimeout(900);
  const kept = await page.evaluate(async () => {
    const count = () => shipSoundPlayer.report().notches, pad = document.getElementById("hold-art").getBoundingClientRect(), before = count(), rest = ms => new Promise(r => setTimeout(r, ms));
    if (!holdDown(pad.left + 20, pad.top + 20)) return "can't be taken";
    for (let i = 1; i <= 6; i++) { holdDrag(pad.left + 20 + i * 12, pad.top + 20); await rest(60); }
    const slipped = count() - before;
    for (let i = 0; i < 60 && holdNow?.at === 0; i++) await rest(100);
    const line = count() - before; if (holdNow) holdUp();
    return `${slipped} ${line}`;
  });
  if (kept !== "0 1") errors.push(`C: keeping hold: sounds for a slip, and with the first line: ${kept}`);
  await page.evaluate(() => showScreen("title"));
  await until("leaving the run drops the loss cue", r => !r.loss && r.music === "theme");
  await page.evaluate(() => { showScreen("game"); });
  await scene("rourke_end", "", "{ skipOnEnter: true, resume: true }");
  await page.waitForTimeout(900);
  const resumed = await report();
  if (resumed.loss || resumed.lossWaiting) errors.push("C: a resume replayed the loss cue");

  // Thirty rooms in a moment.
  await page.evaluate(() => { for (let i = 0; i < 30; i++) showScene(["hydroponics", "status", "crew_walk"][i % 3], { resume: true, skipOnEnter: true }); });
  await until("thirty fast scene changes leave no pile of parts sounding", r => r.parts <= 7); // the audio clock runs late on a busy computer

  await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await until("a hidden tab stops the audio clock", r => r.context === "suspended");
  await page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event("visibilitychange")); });
  await until("coming back starts it again", r => r.context === "running");

  // Safari after a call: "running", and the clock stands still. Nothing but a new context mends it, and that takes a tap.
  await page.evaluate(() => {
    const real = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, "currentTime");
    let first = null;
    Object.defineProperty(BaseAudioContext.prototype, "currentTime", { configurable: true, get() { first ||= this; return this === first ? 1 : real.get.call(this); } });
  });
  await page.waitForTimeout(5000);
  const before = await report();
  await page.evaluate(() => document.dispatchEvent(new Event("pointerup")));
  await until("a tap gives the sound back after the clock has stood still", r => r.made === 2 && r.context === "running" && !!r.bed);
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.dispatchEvent(new Event("pointerup")));
  const after = await report();
  if (before.made !== 1 || after.made !== 2) errors.push(`C: a clock that stands still must lead to one new context in a tap, and no more: ${before.made}, then ${after.made}`);

  await page.tap("#btn-menu");
  await page.tap("#menu-settings-open");
  await page.tap("#btn-sound");
  await page.tap("#btn-sound");
  await until("Sound: off stops the audio clock", r => r.context === "suspended");
  await page.reload();
  await page.waitForTimeout(200);
  await page.tap("#title-screen .game-title");
  await page.waitForTimeout(300);
  if ((await report()).context !== "none") errors.push("C: with sound off, a tap after a reload still created audio");
  if ((await page.textContent("#btn-sound")) !== "Sound: off") errors.push("C: the title does not show the remembered setting");
  for (const failure of failures) errors.push(`C: page error: ${failure}`);
  await context.close();
  summary.push("C: silent until the first tap; beds, alarm and music follow the scene and who is in it; a named sound waits for its words; the loss cue waits for the last paragraph and never replays; off and a hidden tab stop the clock; off is remembered");
}

// RMS in dBFS of the whole signal and of what a phone speaker can carry (above about 250 Hz).
async function levelChecks(browser, base, errors, summary) {
  const first = await browser.newPage();
  await first.goto(base);
  const touches = await first.evaluate(() => shipSound.touches);
  const plans = [...BEDS.map(bed => [bed, { bed }, 12]), ["worn", { bed: "corridor", worn: true }, 12],
    ...["theme", "company", "far", "play", "strain"].map(music => [music, { bed: "", music }, 20]), ...ENDS.map(tint => [`ending ${tint}`, { bed: "", music: "theme", tint }, 20]), ["strain low", { bed: "", music: "strain", heat: 1 }, 20], ["strain high", { bed: "", music: "strain", heat: 3 }, 20], ["failing", { bed: "corridor", worn: true, failing: true }, 12], ["date", { bed: "", music: "date", tint: "amara" }, 20], ["speaker", { bed: "", music: "company", tint: "speaker" }, 20], ["film", { bed: "", music: "far", tint: "speaker" }, 20],
    ...PARTNERS.map(tint => [`close ${tint}`, { bed: "", music: "close", tint }, 20]), ...PASTS.map(tint => [`past ${tint}`, { bed: "", music: "past", tint }, 20]), ["loss", { bed: "" }, 16], ...touches.map(touch => [`(${touch})`, { bed: "", touch }, 8])];
  const lines = [];
  await Promise.all([0, 1, 2].map(async lane => {
   const page = lane ? await browser.newPage() : first;
   if (lane) await page.goto(base);
   for (const [name, plan, seconds] of plans.filter((_, i) => i % 3 === lane)) {
    const m = await page.evaluate(async ([name, plan, seconds]) => {
      const rate = 32000, ctx = new OfflineAudioContext(2, rate * seconds, rate);
      const phone = ctx.createBiquadFilter();
      phone.type = "highpass"; phone.frequency.value = 250;
      const merger = ctx.createChannelMerger(2), full = ctx.createGain(), mono = ctx.createGain();
      mono.channelCount = 1; mono.channelCountMode = "explicit";
      full.connect(mono); mono.connect(merger, 0, 0); full.connect(phone);
      const phoneMono = ctx.createGain();
      phoneMono.channelCount = 1; phoneMono.channelCountMode = "explicit";
      phone.connect(phoneMono); phoneMono.connect(merger, 0, 1); merger.connect(ctx.destination);
      const mixer = shipSound.create(ctx, full, 11);
      mixer.setLevel(1, 0.05);
      mixer.play(plan);
      if (name === "loss") mixer.playLoss();
      if (plan.touch) { mixer.setLevel(1, 0.001); mixer.playTouch(plan.touch); }
      mixer.pump(seconds);
      const out = await ctx.startRendering();
      const rms = (ch, from) => { const d = out.getChannelData(ch); let sum = 0, peak = 0; for (let i = from; i < d.length; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); } return { db: 10 * Math.log10(sum / (d.length - from) + 1e-12), peak }; };
      const from = plan.touch ? 0 : rate * 3; // a bed or a cue is measured once it has faded in
      return { full: rms(0, from), phone: rms(1, from) };
    }, [name, plan, seconds]);
    lines.push([name, m]);
    const bed = BEDS.includes(name) || name === "worn" || name === "failing";
    if (!Number.isFinite(m.full.db)) errors.push(`D: ${name} rendered something that is not sound`);
    if (m.full.peak > 0.6) errors.push(`D: ${name} peaks at ${m.full.peak.toFixed(2)}; keep it under 0.6`);
    // A named sound is short, so it is judged by its loudest moment and not by the silence after it.
    if (plan.touch) { if (m.phone.peak < 0.03) errors.push(`D: ${name} peaks at ${m.phone.peak.toFixed(3)} above 250 Hz; a phone speaker would lose it`); }
    else if (m.phone.db < (bed ? -46 : -42)) errors.push(`D: ${name} is ${m.phone.db.toFixed(1)} dB above 250 Hz; a phone speaker would lose it`);
    if (bed && m.full.db > -24) errors.push(`D: the ${name} bed is ${m.full.db.toFixed(1)} dB; beds stay under -24 so they sit under reading`);
   }
   await page.close();
  }));
  const endings = lines.filter(([name]) => name.startsWith("ending ")).map(([, m]) => m.full.db);
  if (Math.max(...endings) - Math.min(...endings) > 2) errors.push(`D: the endings aren't as loud as each other: ${endings.map(db => db.toFixed(1)).join(", ")}`);
  lines.sort((a, b) => plans.findIndex(p => p[0] === a[0]) - plans.findIndex(p => p[0] === b[0]));
  summary.push(`D: rendered levels, dB (all / above 250 Hz): ${lines.map(([n, m]) => `${n} ${m.full.db.toFixed(0)}/${m.phone.db.toFixed(0)}`).join(", ")}`);
}

const errors = [], summary = [];
tableChecks(errors, summary);
settingChecks(errors, summary);
const chromium = (await loadPlaywright())?.chromium;
if (!chromium) summary.push("C, D: NOT_AVAILABLE (no Playwright here); the browser halves did not run");
else {
  const { server, home: base } = await serveGame();
  const browser = await chromium.launch();
  try { await Promise.all([playChecks(browser, base, errors, summary), levelChecks(browser, base, errors, summary)]); }
  finally { await browser.close(); server.close(); }
}
for (const line of summary) console.log(line);
if (errors.length) {
  console.error("FAIL sun-playerflow-audio");
  for (const line of errors) console.error("FAIL " + line);
  process.exit(1);
}
console.log("PASS sun-playerflow-audio");
