// Sunsplitter — scenes-81.js
// SUN-CREW-LIVES-02 (L-069): what the crew are to each other, in stories that differ from run to run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: poppies, poppies_left, poppies_spent, sunlamp, sunlamp_empty, sunlamp_late (this file);
//   eaten, eaten_row, rounds, rounds_alone, half_second, half_after, half_left (src/scenes-82.js)
// SPINE: none has a fixed place. They are moments in LIVES_BEATS (src/scenes-80.js), so livesHandoff plays one in front
//   of the scene a run is walking into, and lives_back sends the run on. A new run draws which stories it has
//   (drawLives, src/state.js): LIVES_STORIES.early gives one and LIVES_STORIES.late gives two, never last run's if there
//   are others. An older save has no draw and plays none of them.
//   poppies   Lena and Amara   before time_pass; then one answer to it, by who is left
//   sunlamp   Mira and Sela    the same
//   eaten     Tomas and Sela   before act3_vault_face; then eaten_row late, if both live
//   rounds    Elias and Vess   before the first of the three calls; then rounds_alone, if he is dead
//   half      Mira and Jiro    before vess_signal, if Mira is not with the Commander; then half_after or half_left
// STATE WRITES: flags poppies, poppies_end, sunlamp, sunlamp_end, eaten, eaten_row, rounds, rounds_end, half, half_end;
//   declared integrity, cohesion and supplies; trust and affinity.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: LIVES_BEATS names the cast of each moment and every scene redirects without it; anyone
//   else is read from isAlive. The dead are quoted only by someone living who heard them.
// CANON: Elias's guard over Mira stays one-sided and unspoken. Tomas ate a third of the seed vault in the annex.
// IMAGE: REUSE hydroponics.jpg, sela_ritual.jpg, mira.jpg, sun_drawing.jpg.
//   Wanted: Lena in the growing bay with a jug, over a tray of poppies; Mira at a light panel with a stopwatch and
//   Sela at the far end of the corridor with her hand on the wall.
// ═════════════════════════════════════════════════════════════════

// Is this one of the stories this run has?
// SUN-CREW-LIVES-03: when Sela is dead, a late story that needs her gives its place to one that doesn't.
// SUN-CREW-LIVES-04: so does the one that needs Amara, who was behind the same wall.
const LIVES_WITH_SELA = ["eaten", "bearing", "request", "phrases"];
// SUN-CREW-LIVES-05: and so does Mira and Jiro's, when Mira is with Amara.
function livesShut(key) { return (!isAlive("sela") && LIVES_WITH_SELA.includes(key)) || (key === "half" && !state.flags.half && spoonTogether()); }
// The late stories this run can play: the two that it drew, less the one whose place a past takes (SUN-COMMANDER-PAST-01),
// and a spare for each that can't play any more.
function livesLate() {
  const late = LIVES_STORIES.late.of, drawn = String(state.flags.lives_draw || "").split("-").filter(key => late.includes(key));
  if (before()) drawn.splice(state.flags.telling === "b" ? -1 : -2, 1);
  const spare = late.filter(key => !livesShut(key) && !drawn.includes(key));
  return [...drawn, ...spare.slice(0, drawn.filter(livesShut).length)];
}
function livesHas(story) {
  if (!LIVES_STORIES.late.of.includes(story)) return String(state.flags.lives_draw || "").split("-").includes(story);
  // SUN-ROMANCES-01, SUN-BEING-A-COUPLE-01: a romance has the place of one, and its quarrel of the other. SUN-AN-HOUR-AS-01: so has the
  // hour, and in a run with both the quarrel and the hour share that place.
  return ![closeTakes(), quarrelTakes(), hourTakes()].includes(story) && livesLate().includes(story);
}

// The deck lights have stopped going yellow: Mira holds up a torch instead, or nobody does.
function sunWhite() { return ["torch", "dark"].includes(state.flags.sunlamp_end); }

const LATE_WATCH = ["aftermath_seal", "offshift_open", "faction_split"];

Object.assign(LIVES_BEATS, {
  poppies: { cast: ["lena", "amara"], due: id => id === "time_pass" && livesHas("poppies") && !state.flags.poppies },
  poppies_left: { cast: ["lena"], due: id => id === "vault_sacrifice" && !!state.flags.poppies && !state.flags.poppies_end && !isAlive("amara") },
  poppies_spent: { cast: ["lena", "amara"], due: id => id === "course_open" && !!state.flags.poppies && !state.flags.poppies_end && !!poppiesFor() },
  sunlamp: { cast: ["mira", "sela"], due: id => id === "time_pass" && livesHas("sunlamp") && !state.flags.sunlamp },
  sunlamp_empty: { cast: ["mira"], due: id => id === "vault_sacrifice" && !!state.flags.sunlamp && !state.flags.sunlamp_end && !isAlive("sela") },
  sunlamp_late: { cast: ["mira", "sela"], due: id => id === "course_open" && !!state.flags.sunlamp && !state.flags.sunlamp_end }
});

// The man Lena gave the first harvest to: whichever of the two is aboard and living.
function poppiesFor() { return ["tomas", "jiro"].find(who => isRecovered(who) && isAlive(who)) || null; }

// act3_lethal_lena_end: Amara, when the poppies were left alone and never needed.
function livesPoppiesEndReply() {
  if (!isAlive("amara") || !["kept", "shared"].includes(state.flags.poppies) || state.flags.poppies_end) return null;
  return { who: "amara", text: `Amara comes up from the growing bay with something wrapped in a leaf. "It was for this," she says. "She said there'd be time to ask me for it." She puts it in the pocket of Lena's coat anyway, and does up the button.` };
}

// ─── The endings. Text only. One line for each story this run had. ───

function livesPoppiesEnding() {
  const f = state.flags, lena = isAlive("lena"), amara = isAlive("amara");
  if (!f.poppies) return "";
  if (lena && amara) return {
    hers: `There is a tray behind the beans with Lena's name on it. Amara keeps hiding the label. Lena has found it twice.`,
    spent: `Amara and Lena are speaking again. It started with the word "salt".`,
    sat: `Most nights Lena sits on the floor of the growing bay and tells Amara about her day. She says she's checking on the plants.`
  }[f.poppies_end] || (f.poppies === "pulled" ? "" : `There are eleven poppies behind the beans. Lena looks in on them every night, and stays longer than eleven poppies need.`);
  if (lena) return {
    helped: `One poppy came up. Lena leaves it alone. She says it's the hardest thing she has done on this ship.`,
    dry: `There is an empty tray behind the beans. Somebody has written a time on the end of it, in a doctor's hand.`,
    talked: `Lena talks to a tray of plants at the end of her shift. They're doing well. She has stopped drowning them. She's too busy talking.`
  }[f.poppies_end] || "";
  if (amara && f.poppies !== "pulled") return `Amara still grows the poppies. Nobody has asked her for any. She tells them about her day.`;
  return "";
}

function livesSunlampEnding() {
  const f = state.flags, mira = isAlive("mira"), sela = isAlive("sela");
  if (!f.sunlamp) return "";
  if (mira && sela) return {
    mine: `Once a day Mira presses a button, and at the far end of the corridor Sela puts her hand on the wall. Each of them knows what the other one is doing.`,
    came: `Once a day Mira presses a button, and at the far end of the corridor Sela puts her hand on the wall. Each of them knows what the other one is doing.`,
    set: `The yellow comes on time. Mira has it in writing that it's worth three-tenths of a percent.`,
    drift: `The yellow comes when it comes. Sela is always there first. Mira sits on her hands.`,
    learned: `Two people stand at the bulkhead at yellow now. One of them says names. The other one says names and causes.`,
    watched: `Mira does the light and Sela does the rest. Neither of them has ever been late.`,
    torch: `Mira carries a hand torch with a yellow wrapper over the glass. She says it's for inspections.`,
    dark: `Sela keeps her hour in the white light. Mira goes and stands there with her hands in her pockets, not holding anything.`
  }[f.sunlamp_end] || "";
  if (mira) return {
    stood: `The lights still go yellow once a day. There is usually somebody standing there.`,
    off: `The fault log has an entry that reads: Closed. Cause known. Mira has never let anybody tidy it.`,
    turns: `You and Mira take turns with the lights. You have got it down to four hundredths late.`
  }[f.sunlamp_end] || "";
  if (sela && f.sunlamp !== "stopped") return `The yellow comes a little later every day. Sela waits for it. She says it is allowed to be tired.`;
  return "";
}

function livesStoryEndings() {
  return [livesPoppiesEnding(), livesSunlampEnding(), livesPlateEnding(), livesDoseEnding(), livesEatenEnding(), livesRoundsEnding(), livesHalfEnding(),
    livesNoiseEnding(), livesBearingEnding(), livesRequestEnding(),
    livesStripeEnding(), livesSpoonEnding(), livesPhrasesEnding(), livesSillEnding(), livesMinutesEnding(),
    livesCatEnding(), livesIfmeEnding(), livesAlmostEnding()];
}

// What Remains: one sentence on the person it belongs to. Text only.
function livesStoryRemains(who) {
  const f = state.flags, way = livesAlmostRemains(who) || livesWayRemains(who); // SUN-SLOW-BURN-01, SUN-CREW-LIVES-05
  if (way) return way;
  if (who === "lena" && ["hers", "spent", "sat"].includes(f.poppies_end)) return ` Amara grew poppies for her, and she gave the first crop away.`;
  if (who === "lena" && ["helped", "dry", "talked"].includes(f.poppies_end) && f.poppies !== "pulled") return ` She drowned seven of Amara's poppies, at the same time every day.`;
  if (who === "amara" && f.poppies) return f.poppies === "pulled" ? ` She pulled up eleven poppies when she was told to, and she kept the seed.` : ` She grew poppies for one person, and kept them behind the beans.`;
  if (who === "mira" && livesPaired()) return ` She kept her clock wrong by half a second, so that somebody would come and argue about it.`;
  if (who === "mira" && f.sunlamp) return ` She made the lights go yellow by hand, once a day, and logged it as a fault.`;
  if (who === "jiro" && livesPaired()) return ` He put an error into his own log, on purpose, and left it there. It was half a second.`;
  if (who === "sela" && f.eaten) return ` She kept Tomas's list of the thirty-one kinds of seed.`;
  if (who === "sela" && f.sunlamp) return ` Once a day she put her hand on the wall, and the lights went yellow, and that was Mira.`;
  if (who === "tomas" && f.eaten) return ` He wrote down all thirty-one kinds of seed that he ate, in very big letters.`;
  if (who === "elias" && f.rounds) return ` He logged twelve exits every night until Vess came in through the wall.`;
  if (who === "vess" && f.rounds) return ` She walked the night rounds four paces behind Elias.`;
  return livesMoreRemains(who); // SUN-CREW-LIVES-03
}

registerScenes({

  // ═══ Lena and Amara ═══════════════════════════════════════════════

  // PRE: before time_pass, both living | WRITES: poppies by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg
  poppies: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("poppies")) return "lives_back"; },
    text: `Behind the beans, in the third rack, there is a tray that isn't on the manifest. It has eleven plants in it. They are gray-green, and they hang their heads as if somebody has just told them something.

Amara sees you see it. She doesn't go and stand in front of it.

"Poppies," she says. "The useful kind. Don't look at me like that, love. It was never a secret. It was only behind the beans."

She turns up a leaf and wipes it with her thumb.

"Lena came down here the fourth night with a twist of paper. It was seed. She'd had it off a ward garden, before. She asked me could I grow something and not ask who it was for. I told her I could do the one or the other."

"What did she say?"

"She said the tray looked dry." Amara shrugs. "She comes every night to check on them. She couldn't tell a poppy from a pillow. She stands where you're standing and tells me about her day."

Lena is in the hatchway. She has a mug in each hand. She looks at you, and then at the tray.

"It's for the medbay," she says. "For later."

"Whose later?" says Amara. You can tell she has asked it before.

"It looks dry again," says Lena.`,
    choices: [
      { text: "\"What tray?\"", next: "lives_back", effects: { cohesion: 2 }, flag: { poppies: "kept" }, trust: { lena: 4, amara: 4 },
        reply: [{ who: "lena", text: `"Good," says Lena. She gives you one of the mugs. It is hot water with a leaf in it. "That was Amara's. She'll share with you now. You're an accomplice."` }] },
      { text: "\"Put it on the manifest. If it's medicine, it's everybody's.\"", next: "lives_back", effects: { supplies: 2 }, flag: { poppies: "shared" }, trust: { lena: -4 },
        reply: [{ who: "lena", text: `"That's the correct way to do it," says Lena. She writes the label herself. It says GENERAL USE. She presses so hard that the pen goes through.` }] },
      { text: "\"That's a food rack. Pull them.\"", next: "lives_back", effects: { supplies: 4, cohesion: -3 }, flag: { poppies: "pulled" }, affinity: { amara: -6 },
        reply: [{ who: "amara", text: `"Right you are, Commander," says Amara. You're only ever that when you're in trouble. She does it there and then, all eleven, one at a time. Lena stands in the hatchway and drinks both of the mugs.` }] }
    ]
  },

  // PRE: Amara dead, Lena living | WRITES: poppies_end by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg
  poppies_left: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("poppies_left") || isAlive("amara")) return "lives_back"; },
    text: () => {
      let t = `It is the middle of Lena's sleep shift, and Lena is in the growing bay with a jug.\n\n`;
      t += state.flags.poppies === "pulled"
        ? `There is a saucer on the bench with wet paper in it. On the paper there are some black specks that you could lose under a fingernail.

"She kept the seed," says Lena. "You told her to pull them up, and she pulled them up, and then she put the seed in my coat. I found it on my rounds. I was looking for a pen."

She holds the jug over the saucer. She doesn't pour.

"I've read the manual. It says, keep moist. That isn't a dose. How moist?"`
        : `There were eleven poppies. There are four, and three of those are lying down. The tray is full to the brim. Water is running along the bench and off the end of it.

"I do it every day," says Lena. "The same amount, at the same time. I wrote it down."

She looks at the water.

"She told me. She must have told me forty times. 'You're drowning them, Lena. They like to be left alone.' I thought she was talking about something else."`;
      t += `

Neither of you has said the words "lower ring". She said them once, the day after, in one short sentence, and then she went back to work.

"I used to come down here for twenty minutes a night," she says. "I said I was checking on the plants. She let me say it." She puts the jug down on the bench, and picks it up again. "I don't actually know anything about plants."`;
      return t;
    },
    choices: [
      { text: "Take the jug off her. Do it yourself, a little less each day.", next: "lives_back", effects: { cohesion: 2 }, flag: { poppies_end: "helped" }, trust: { lena: 4 },
        reply: [`On the ninth day one of them is standing up.`, { who: "lena", text: `Lena comes down to see it. She stays for twenty minutes, and tells you about her day. She looks at the plant the whole time.` }] },
      { text: "\"Let them go, Lena.\"", next: "lives_back", effects: { integrity: 1 }, flag: { poppies_end: "dry" },
        reply: [{ who: "lena", text: `She turns off the light over the tray. Then she looks at her watch, because she always does. She says the time out loud, and she finds a pen.` }] },
      { text: "\"Talk to them. It's what you came down for.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { poppies_end: "talked" }, affinity: { lena: 4 },
        reply: [{ who: "lena", text: `"That's insane," says Lena. You are halfway along the corridor when you hear her clear her throat. "Two dressings," she says, "and a tooth."` }] }
    ]
  },

  // PRE: both living, one of the two men aboard | WRITES: poppies_end by choice | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg
  poppies_spent: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("poppies_spent") || !poppiesFor()) return "lives_back"; },
    text: () => {
      const who = poppiesFor(), f = state.flags;
      if (!who) return `The growing bay is quiet. The misters go on for a while, and stop.`;
      let t = `You can hear them from the corridor, and that is how you know it's bad. Amara never raises her voice. She isn't raising it now. She is saying everything twice.\n\n`;
      if (f.poppies === "pulled") t += `"I kept three back," she tells you, before you're through the hatch. "You said pull them, and I pulled them, and three went into a boot under my bunk. Write it down. I don't care. Three heads. I cut them at night with a razor, the way you do, and it came to what you'd scrape off a plate."\n\n`;
      else t += `"Eleven heads," she tells you, before you're through the hatch. "I cut them at night with a razor, the way you do, and I sat up with them. It came to about a spoonful."\n\n`;
      t += `"I wrapped it up. I put it in her hand. I said, that's yours, that's for the end of it, and don't you be brave. And she gave it to ${crew[who].first}."\n\n`;
      if (f.poppies === "shared") t += `"The label says general use," says Lena.\n\n"I know what it says! I watched you write it!"\n\n`;
      t += who === "tomas"
        ? `"He had two burned eyes," says Lena. She's leaning on the beans with her arms folded. "He was telling me that he was fine. He was thanking people."\n\n`
        : `"He'd had nineteen days of cold in his hands, and they were coming back to life," says Lena. She's leaning on the beans with her arms folded. "He kept telling me what time it was. It was so as not to make another noise."\n\n`;
      t += `"And you?" says Amara. "What'll you do?"

"I'll be in pain," says Lena. "Later. It isn't complicated. He was in it now."

"There mightn't be time for another crop before you—"

Amara stops. The misters go on for a while.

"You can say it," says Lena. "I say it all day."

"You asked me for one thing," says Amara. "In your whole life, I'd say. I wanted you to have it."`;
      return t;
    },
    choices: [
      { text: "\"The next crop is Lena's. All of it. That's an order.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { poppies_end: "hers" }, affinity: { amara: 4 }, trust: { lena: -2 },
        reply: [{ who: "lena", text: `"You can't order somebody to have a good death," says Lena.` }, { who: "amara", text: `"Watch us," says Amara. She is already filling the tray.` }] },
      { text: "\"It went where it hurt. Lena was right.\"", next: "lives_back", flag: { poppies_end: "spent" }, trust: { lena: 4 }, affinity: { amara: -3 },
        reply: [{ who: "amara", text: `"I know she was right," says Amara. "I knew who it was going to when I was wrapping it. That's what has me so angry." She doesn't speak to either of you until the end of the week.` }] },
      { text: "Sit down on the floor between them. Don't say anything.", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { poppies_end: "sat" }, affinity: { lena: 2, amara: 2 },
        reply: [`It takes about ten minutes. Amara sits down first, because of her knees. Then Lena does.`, { who: "amara", text: `"Well?" says Amara, not nicely. "How was your day?"` }, { who: "lena", text: `"Bad," says Lena. "There was shouting."` }] }
    ]
  },

  // ═══ Mira and Sela ════════════════════════════════════════════════

  // PRE: before time_pass, both living | WRITES: sunlamp by choice | DEATH: none | IMAGE: REUSE images/sela_ritual.jpg
  sunlamp: {
    image: "images/sela_ritual.jpg",
    onEnter: () => { if (!livesCast("sunlamp")) return "lives_back"; },
    text: `Once a day the deck lights go yellow. They were built to do a whole sunset, and the rest of it has been switched off to save power. It lasts for nine minutes. Sela spends all nine of them at the bulkhead.

Mira is at the lighting panel with a stopwatch. She doesn't put it behind her back. She has never hidden anything in her life.

"The timer is slow," she says. "It loses four seconds a day. On the sixth day Sela was standing there, and it was late. She stood in front of nothing for twenty-four seconds. I saw her face." She looks at the stopwatch. "I've set it by hand every day since then."

"Does she know?"

"No. She thinks it's punctual."

Mira presses the button. All the way down the corridor, everything goes yellow.

"I'm punctual," says Mira.

You can see Sela from here. She has her back to you, and one hand flat on the wall. She starts exactly on time.

"It costs three-tenths of a percent," says Mira. "I've logged it. I've logged it as a fault."`,
    choices: [
      { text: "\"Leave it logged as a fault.\"", next: "lives_back", effects: { cohesion: 2, integrity: -1 }, flag: { sunlamp: "secret" }, trust: { mira: 4 },
        reply: [{ who: "mira", text: `"It's a fault," says Mira. "I haven't said whose."` }] },
      { text: "\"You should tell her.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { sunlamp: "told" }, affinity: { mira: 2, sela: 2 },
        reply: [`Mira walks down the corridor and tells her. It takes eleven words.`, { who: "sela", text: `"I know," says Sela. "The lights make a small sound before they change. After the sixth day there was also the sound of somebody breathing." She considers it. "I did not mention it. I thought that you might stop."` }] },
      { text: "\"We can't spare the power. Let it drift.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { sunlamp: "stopped" }, trust: { mira: -2 },
        reply: [{ who: "mira", text: `Mira puts the stopwatch in a drawer. The next day the light is four seconds late, and the day after that it's eight.` }, { who: "sela", text: `Sela waits for it, with her hand already on the wall.` }] }
    ]
  },

  // PRE: Sela dead, Mira living | WRITES: sunlamp_end by choice | DEATH: none | IMAGE: REUSE images/sun_drawing.jpg
  sunlamp_empty: {
    image: "images/sun_drawing.jpg",
    onEnter: () => { if (!livesCast("sunlamp_empty") || isAlive("sela")) return "lives_back"; },
    text: () => `The deck lights go yellow. You had forgotten that they would.

There is nobody at the bulkhead. There's only the paint.

Mira is at the lighting panel, with her stopwatch.

"It's on time," she says. ${state.flags.sunlamp === "stopped"
      ? `"You told me to let it drift, and I did. It was late every day she was alive. I got the stopwatch out of the drawer the morning after." She clicks it, and clicks it again. "That's the wrong order. I know that it's the wrong order."`
      : `"I've done it every day since the vent. I haven't missed one." She clicks the stopwatch, and clicks it again.`}

You wait. Nine minutes is a long time.

"I know there's nobody there," says Mira. "A light that comes on for nobody is a fault. I find faults. I've had this one open since the lower ring, and I've traced it all the way back, and it's me. I can't close it."

It is a good yellow. You never really looked at it before.`,
    choices: [
      { text: "Go and stand at the bulkhead.", next: "lives_back", effects: { cohesion: 3 }, flag: { sunlamp_end: "stood" }, affinity: { mira: 4 },
        reply: [`You don't know the words, so you only stand there. The paint is thick. You can feel where she went round twice.`, { who: "mira", text: `After a while Mira comes and stands next to you. "Five minutes left," she says. "I'm not complaining. It's so that you know."` }] },
      { text: "\"Turn it off, Mira.\"", next: "lives_back", effects: { integrity: 2, cohesion: -1 }, flag: { sunlamp_end: "off" },
        reply: [{ who: "mira", text: `Mira turns it off, and the corridor goes white. She writes it up standing. Fault closed. Cause known.` }] },
      { text: "\"Show me how it's set. We'll take turns.\"", next: "lives_back", effects: { cohesion: 1, integrity: -1 }, flag: { sunlamp_end: "turns" }, trust: { mira: 6 },
        reply: [`There is a button, and you press it. She shows you twice.`, { who: "mira", text: `"You were seven hundredths late," says Mira. She thinks about it. "She would have waited."` }] }
    ]
  },

  // PRE: both living, after the first rescue | WRITES: sunlamp_end by choice | DEATH: none
  // Three versions, by what you said the first time. IMAGE: REUSE images/mira.jpg or images/sela_ritual.jpg
  sunlamp_late: {
    get image() { return state.flags.sunlamp === "secret" ? "images/mira.jpg" : "images/sela_ritual.jpg"; },
    onEnter: () => { if (!livesCast("sunlamp_late")) return "lives_back"; },
    text: () => ({
      secret: `Sela is standing outside engineering with a page of the fault log. She has folded it very neatly.

"There is an entry for every day," she says. "Every entry says that the light has a fault, and that the fault has been corrected by hand. The handwriting is Mira's."

Mira is in the hatch, with grease on her chin.

"It was four seconds," says Mira. "I didn't want you to wait."

"I thought that it was the one thing on this ship that nobody was holding up," says Sela. "I thought that it simply came." She hasn't raised her voice. She unfolds the page, and folds it again. "It was the only thing that—"

She stops there. You have never heard her leave a sentence before the end.

Mira looks at you. She has no idea what to do. She would like a diagram.`,
      told: `"Mira has asked me to teach her," says Sela. "It is going badly."

The deck lights are yellow. The two of them are at the bulkhead. Mira has her hand flat on the wall, the way you're supposed to, and she is frowning at it.

"You face the light," says Sela. "You say who is not here. You do not correct anything."

"The wall is two degrees off true," says Mira.

"She has corrected the wall," Sela says to you.

"I don't know who to say," says Mira. "Everybody I could say, I've got a cause for. I'd only be reading out causes." She doesn't take her hand away. "I'd like to be able to do it. I've watched you do it every day, and I think that it works. I can't find how."`,
      stopped: `The yellow is more than a minute late these days. Sela has stopped waiting for it. She does it at the proper time, in the ordinary white light, with her hand on the wall.

Behind her stands Mira, with a hand torch. She has stretched a yellow wrapper over the glass. She's holding it up as high as she can reach.

"It runs off its own battery," says Mira, before you can say anything. "It isn't on the bus. You said that we couldn't spare the power. I went back and checked what you said. This is my torch."

Her arm is shaking. By the look of it, it has been shaking for some time.

"Please do not make her put it down," says Sela, without turning round.`
    })[state.flags.sunlamp] || `The deck lights go yellow, and nine minutes later they go white again.`,
    get choices() {
      return ({
        secret: [
          { text: "\"I knew. I told her to leave it in the log.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { sunlamp_end: "mine" }, trust: { sela: -5, mira: 4 },
            reply: [{ who: "sela", text: `"Thank you for telling me," says Sela. "I will be angry with you in the morning, when I have time to do it properly." She gives the page back to Mira. "You were never late," she says. "I would like you to know that I noticed that."` }] },
          { text: "\"It did come. Somebody got up every day and made it come.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { sunlamp_end: "came" }, affinity: { sela: 3 },
            reply: [{ who: "sela", text: `Sela thinks about that for so long that Mira starts to look at the stopwatch. "Then I have been thanking the wrong thing," says Sela. She turns to Mira, and puts her hand flat on the front of Mira's overalls, the way she does with the wall. She leaves it there for about nine seconds.` }] },
          { text: "Leave the two of them to sort it out.", next: "lives_back", effects: { integrity: 1 }, flag: { sunlamp_end: "drift" },
            reply: [{ who: "sela", text: `"Tomorrow I would like it to be late," says Sela. "By exactly as much as it is."` }, { who: "mira", text: `The next day Mira sits on her hands. It is a minute and four seconds late. She says afterward that it was the longest minute of her working life.` }] }
        ],
        told: [
          { text: "Put your own hand on the wall, on the other side of Mira.", next: "lives_back", effects: { cohesion: 3 }, flag: { sunlamp_end: "learned" }, affinity: { mira: 2, sela: 2 },
            reply: [`Nobody says anything for about four minutes.`, { who: "mira", text: `"Marcus Rourke," says Mira. "He borrowed my torque wrench, and he brought it back. Nobody brings it back."` }, { who: "sela", text: `"Good," says Sela. "That is exactly how it is done."` }] },
          { text: "\"Say the causes, then. Out loud.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { sunlamp_end: "learned" }, trust: { mira: 5 },
            reply: [{ who: "mira", text: `Mira gets through six of them, with times. "Those aren't prayers," she says, when the lights go white.` }, { who: "sela", text: `"No," says Sela. She has kept her head down for all of it. "But they were very exact. I think that they would be pleased."` }] },
          { text: "\"Not everybody needs this, Sela. Let her do the lights.\"", next: "lives_back", effects: { integrity: 1, cohesion: -1 }, flag: { sunlamp_end: "watched" },
            reply: [{ who: "sela", text: `"She asked," says Sela.` }, { who: "mira", text: `"It's all right," says Mira. She takes her hand off the wall and looks at it. "I'm good at the lights." She goes back to the panel. She is good at the lights.` }] }
        ],
        stopped: [
          { text: "Take the torch. Hold it up for her.", next: "lives_back", effects: { cohesion: 3 }, flag: { sunlamp_end: "torch" }, affinity: { sela: 2, mira: 2 },
            reply: [`It is heavier than it looks.`, { who: "sela", text: `When she has finished, Sela turns round and sees who is holding it. "You are steadier than she is," she says. "Please do not tell her that I said so." Mira is standing next to you.` }] },
          { text: "\"Put the lights back, Mira. And set them right.\"", next: "lives_back", effects: { cohesion: 2, integrity: -2 }, flag: { sunlamp_end: "set" }, trust: { mira: 3, sela: 3 },
            reply: [{ who: "mira", text: `"It'll cost three-tenths of a percent," says Mira. You tell her that you know. "I know you know," she says. "I wanted to hear you say it the other way round."` }] },
          { text: "\"That battery is for emergencies.\"", next: "lives_back", effects: { integrity: 1, cohesion: -3 }, flag: { sunlamp_end: "dark" }, trust: { mira: -4, sela: -4 },
            reply: [{ who: "sela", text: `"It has been an emergency for some time," says Sela.` }, { who: "mira", text: `Mira turns off the torch. She keeps her arm up for a moment longer, as if it might not have been the torch.` }] }
        ]
      })[state.flags.sunlamp] || [{ text: "Go on.", next: "lives_back" }];
    }
  }

});
