// Sunsplitter — scenes-63.js
// SUN-CREW-ARCS-01 (L-064): one private hour each for the two people who had the fewest of their own.
// SUN-ONE-STORY-01: and one for Amara, in the stretch where she used to go silent (amara_rows, declared below).
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: jiro_gap, jiro_gap_watch, vess_bunk, vess_bunk_night (amara_rows is off the briefing instead)
// SPINE: off-spine, each once per run, offered by the post-vault corridor or at spine_late (scenes-16.js).
//   Jiro's needs the second stool taken (mark bonded). Every exit goes to act3_spine_next.
// WHAT IT DOES: Jiro shows the one fix in his nineteen days that he never took. Vess asks for a bunk.
//   Both answers come back at the Last Off-Shift, in the ending's closing image and in What Remains.
// STATE WRITES: flags jiro_gap ("marked" | "kept" | "watch"), vess_bunk ("granted" | "carried" | "captain");
//   trust and affinity for the one person; one memory each. No resources.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: each scene checks its person on entry; the sleeper two bunks
//   along is picked from the living.
// IMAGE: REUSE images/observation_nightshift_ask.jpg (Jiro at the blister table; face-gated in engine.js),
//   and the people-free art_r2_observation_wreck and art_r2_empty_berths. No new art.
// CHRONOLOGY: VC-09, separate quiet hours. Jiro ran a fix every four hours for nineteen days, so six a day.
//   Vess was alone for six years from the age of sixteen.
// ═════════════════════════════════════════════════════════════════

// Who can be heard asleep in the row. Text only.
function vessBunkSleeper() {
  return ["tomas", "elias", "amara", "mira"].find(isAlive) || null;
}

// SUN-HIS-OWN-STORY-01: he may have sent for you himself (LIVES_BEATS, src/scenes-136.js), and then the run goes on from where it was.
function jiroGapBack() { return state.flags.lives_next ? "lives_back" : state.flags.spine_late === "open" ? "spine_late" : "act3_spine_next"; } // straight to the late stop, or the second half (star) comes at once

registerScenes({

  // PRE: living Jiro, mark bonded, no jiro_gap | WRITES: jiro_gap by choice | DEATH: none
  jiro_gap: {
    image: "images/observation_nightshift_ask.jpg",
    onEnter: () => { if (!isAlive("jiro")) return jiroGapBack(); state.flags.his_at = act3SpineSpent(); }, // SUN-LAST-STRETCH-01
    get text() {
      const sent = isAlive("jiro") && state.flags.lives_next ? `Jiro puts his head round your hatch at three in the morning. "Are you awake?" he says, and he waits to find out. "I'd like you to look at something."\n\n` : "";
      if (toldAgain()) return sent + TOLD_AGAIN.jiro_gap(); // SUN-SECOND-TELLING-04
      if (!isAlive("jiro")) return `The charts are rolled and strapped. Nobody is at the table.`;
      let t = sent + `Jiro has the nineteen days out on the table under the glass, one sheet over another, in order. The tracker has done this job without him since he came back. He still gets up every four hours to check it.\n\n`;
      t += `He turns the stack to day fourteen and puts one finger beside a line of figures.\n\n`;
      t += `"Six fixes a day," says Jiro. "This is the one at oh-four-hundred. It has the same hand and the same pencil, and the error bar is as narrow as the others. I didn't take it. I was asleep. I woke at oh-seven-forty. I took the eight o'clock, and I drew a line to it from the midnight, and I wrote down the middle."\n\n`;
      t += `He does not take the finger away.\n\n`;
      t += `"I've told people that running the numbers kept me alive. I slept through one, and I was alive at the end of it. So that isn't what it was doing. I have no figure for what it was doing."`;
      if (state.flags.burn_unverified) {
        t += `\n\nHe squares the sheet to the ones below. "You burned on a number that nobody had checked. The day you cut me out, I read that entry, and I said one word about it. I had this in my hand at the time."`;
      } else {
        t += `\n\nHe squares the sheet to the ones below. "You've flown this ship on my log since the day you cut me out. I should have said it then."`;
      }
      return t;
    },
    get choices() { return [
      { text: "Hand him the pencil. \"Then write 'estimated' beside it.\"", next: jiroGapBack(), flag: { jiro_gap: "marked" }, trust: { jiro: 10 }, affinity: { jiro: 8 },
        remember: "Jiro showed you the one fix he never took, and wrote \"estimated\" beside it.",
        reply: [{ who: "jiro", text: `He writes it small, and then he looks at it for some time. "The error bar on that sheet was wrong for the whole voyage," says Jiro. "It was too narrow. It's correct now."` }, { who: "jiro", text: `He gets up. Both of his knees crack, and he lets them.` }] },
      { text: "\"The ship doesn't need to know. I do, and that's enough.\"", next: jiroGapBack(), flag: { jiro_gap: "kept" }, trust: { jiro: 6 }, affinity: { jiro: 12 },
        remember: "Jiro showed you the one fix he never took. Nobody else knows.",
        reply: [{ who: "jiro", text: `"Then that's where it's filed," Jiro says, and he puts day fourteen back between thirteen and fifteen. "The error is the same size. I notice that it weighs less. I can't account for that."` }] },
      { text: "Take the pencil. \"Go to sleep. I'll run the next one.\"", next: "jiro_gap_watch", flag: { jiro_gap: "watch" }, trust: { jiro: 8 }, affinity: { jiro: 12 },
        remember: "You ran the four o'clock fix by hand while Jiro slept." }
    ]; }
  },

  // PRE: jiro_gap answered "watch", living Jiro | WRITES: none | DEATH: none
  jiro_gap_watch: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!isAlive("jiro") || state.flags.jiro_gap !== "watch") return jiroGapBack(); },
    get text() {
      if (!isAlive("jiro")) return `The charts are rolled and strapped. Nobody is at the table.`;
      return `Jiro shows you twice: three stars, the times, the ruler. Then there is nothing left to show you. He lies down on the deck under the table with his arms at his sides, like somebody waiting to be told that it isn't allowed.\n\nAt four you take the fix. It takes you most of an hour, and he can do it in three minutes. You write down the figure. Beside it you write how sure you are, which is not very.\n\nHe sleeps through it. He sleeps through the one after that as well. When he wakes, he is reaching for the pencil before his eyes are open, and what he finds is your sheet.\n\n"You have us nine minutes behind the ship," Jiro says. He reads it again. He does not correct it.\n\n"Eight hours," he says, to the glass. "And it's all still there."`;
    },
    get choices() { return [
      { text: "Give him back the pencil.", next: jiroGapBack(), reply: [{ who: "jiro", text: `He takes it, and he puts it behind his ear, and he does not run the fix. "In a minute," says Jiro.` }] },
      { text: "\"I'll take four o'clock again tomorrow.\"", next: jiroGapBack(), affinity: { jiro: 3 }, reply: [{ who: "jiro", text: `"You'll need the practice," Jiro says. He tears off a clean sheet, rules it for you, and writes "0400" at the top. Under that he leaves a very wide space for the error.` }] }
    ]; }
  },

  // PRE: living Vess, no vess_bunk | WRITES: vess_bunk by choice | DEATH: none
  vess_bunk: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.vess_bunk(); // SUN-SECOND-TELLING-04
      if (!isAlive("vess")) return `The berth row is dark. Nobody is standing in it.`;
      let t = `Vess is next to a bunk in the middle of the row, with a folded blanket over one arm. From the look of it she has been there for some time.\n\n`;
      t += `"Request," she says. "Berth fourteen. It's got a bad lamp, and there's nobody's name on it. I've been sleeping in the relay chair. I'd like to stop."\n\n`;
      t += `You tell her that she doesn't need permission for that.\n\n`;
      t += `"Confirmed. I looked it up." Half a beat. "On Dawnbreak I gave all the permissions. Six years. I'd ask, and then I'd say yes. It was never any good. I want to find out what it's like from this end."`;
      if (state.romance.vess) {
        t += `\n\nShe shifts the blanket. "I know where yours is," says Vess. "This isn't instead. I just want one with my name on it, and somebody snoring."`;
      } else if (hasMark("vess", "declined")) {
        t += `\n\nShe shifts the blanket. "You said no to the other thing, and you said it clean," says Vess. "So I know you can. That's why I'm asking you and not the board."`;
      }
      return t;
    },
    choices: [
      { text: "\"Permission granted. Berth fourteen is yours.\"", next: "vess_bunk_night", flag: { vess_bunk: "granted" }, trust: { vess: 8 }, affinity: { vess: 10 }, remember: "Vess asked you for a bunk, and you said the words." },
      { text: "Take the blanket. Show her how people move in.", next: "vess_bunk_night", flag: { vess_bunk: "carried" }, trust: { vess: 6 }, affinity: { vess: 12 }, remember: "You helped Vess move into berth fourteen. It took one trip." },
      { text: "\"The captain of Dawnbreak can have any bunk she likes.\"", next: "vess_bunk_night", flag: { vess_bunk: "captain" }, trust: { vess: 4 }, affinity: { vess: 6 }, remember: "Vess asked for a bunk as crew. You answered her as a captain, at first." }
    ]
  },

  // PRE: vess_bunk answered, living Vess | WRITES: none | DEATH: none
  vess_bunk_night: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => { if (!isAlive("vess") || !state.flags.vess_bunk) return "act3_spine_next"; },
    get text() {
      if (!isAlive("vess")) return `The berth row is dark. Nobody is standing in it.`;
      const a = state.flags.vess_bunk;
      let t = a === "carried"
        ? `It takes one trip${state.flags.dawn_door === "carried" ? ", with the door between you for a tray" : ""}. There is the blanket, and the registry, and more spoons than one person needs. She puts them on the bunk in a row and looks at them.\n\n"Is that it?" says Vess.\n\nYou tell her that it's usual to complain about the mattress.\n\nShe presses it with one hand. "It's too soft," she says, carefully. And then, to you: "How was that?"`
        : a === "captain"
          ? `Vess: Negative.\n\nHer voice cracks on it. She looks down at the blanket until it's level again.\n\nVess: ${state.flags.dawn_end === "relieved" ? "You relieved her. At the collar. I've got the time written down." : "She's been on watch since she was sixteen. She's tired."} I was trying to ask as somebody else.\n\nNeither of you says anything.\n\n"You're supposed to say 'granted,'" says Vess.\n\nYou say it.`
          : `"Received," says Vess, at once. Then she stays where she is.\n\n"Say again?" she says.\n\nYou say it again. She doesn't write it down. She puts the blanket on the bunk, and she smooths it flat, and she goes on smoothing it after it is flat.`;
      const who = vessBunkSleeper();
      t += `\n\nWhen the watch turns, you go back along the row. The lamp over fourteen is buzzing. `;
      t += who ? `Two bunks down, ${crewFirstName(who)} is snoring. Vess is on her back with her eyes wide open.` : `Vess is on her back with her eyes wide open.`;
      t += `\n\n"I can hear ${nearlyAlone() ? "you" : "everybody"} breathing," she whispers. "I keep counting them. I get the same number every time."`;
      return t;
    },
    choices: [
      { text: "Reach up and stop the lamp buzzing.", flag: { said_lamp: "lamp" }, next: "act3_spine_next", reply: [{ who: "vess", text: `"Leave it," says Vess. "That's how I'll know which one's mine." She shuts her eyes, and then she opens one of them, to see whether you're still there. You are.` }] },
      { text: "\"Same number tomorrow. Go to sleep.\"", flag: { said_lamp: "number" }, next: "act3_spine_next", reply: [{ who: "vess", text: `"That's not a figure you can give me," Vess says. She thinks it over. "I'll take it anyway." She is asleep before you reach the end of the row, still lying at attention.` }] }
    ]
  },

  // SUN-ONE-STORY-01 (L-064)
  // PRE: living Amara; only from act3_reckoning_briefing "Go after Amara." | EXIT: observation_nightshift
  // WRITES: amara_rows by choice (arrival | table | both); affinity, trust and one memory; no resources
  // DEATH: none | IMAGE: existing quiet-Amara plate (her among living trays; the bay is never spent this early)
  amara_rows: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!isAlive("amara")) return "observation_nightshift"; },
    get text() {
      if (!isAlive("amara")) return `The trays tick over by themselves. Nobody is with them.`;
      let t = `Amara is back among the trays before you catch up with her. The number on her hand is 181.\n\n`;
      t += `"Everyone in that room was counting the days of air, love," she says. "I was counting what I could get up and growing by then."\n\n`;
      t += `She has the last spare grow lamp under one arm. She sets it down between two trays. One is barley, a finger high. The other is a pepper plant, just the one, coming into flower.\n\n`;
      t += `"The barley's no use to anybody aboard. It's so that something gets there already growing, and not out of a freezer. The pepper is my mother's kind. There's no nourishment in it worth writing down. It would only make the paste taste of something, and make ${isAlive("elias") ? "Elias" : "grown adults"} cry."\n\n`;
      if (hasMark("amara", "plants_matter")) t += `She folds her arms. "You told me that living things matter. Well, there's two of them, and there's one lamp."`;
      else if (hasMark("amara", "math_first")) t += `She folds her arms. "You told me once that the math would decide. I've asked it. It says it's never tasted either of them."`;
      else t += `She folds her arms. "One lamp. I'm too fond of the pair of them to be honest about it, so you're to say."`;
      if (state.romance.amara) t += `\n\nShe licks her thumb and rubs at the number on her hand. It smears, and it stays. "You'll be looking at that later," she says, "so you'd better like it."`;
      else if (hasMark("amara", "declined")) t += `\n\nThen she sees your face. "You said no to me once, and I didn't die of it," says Amara. "Don't be careful with me. Pick."`;
      return t;
    },
    choices: [
      { text: "\"The barley. Something should get there growing.\"", next: "observation_nightshift", flag: { amara_rows: "arrival" }, trust: { amara: 6 }, affinity: { amara: 10 }, remember: "You gave Amara's last spare lamp to the barley.", reply: [{ who: "amara", text: `"Right so." Amara swings the lamp over the barley. Then she turns the pepper until it gets the edge of the light, and looks round at you. "You didn't see that," she says.` }] },
      { text: "\"The pepper. People have to want to get there.\"", next: "observation_nightshift", flag: { amara_rows: "table" }, trust: { amara: 6 }, affinity: { amara: 10 }, remember: "You gave Amara's last spare lamp to the pepper plant.", reply: [{ who: "amara", text: `"Listen to you, with an appetite," says Amara, and she moves the lamp. "I'd begun to worry. You'll be sorry the first time you rub your eye."` }] },
      { text: "Hang the lamp between them.", next: "observation_nightshift", flag: { amara_rows: "both" }, trust: { amara: 4 }, affinity: { amara: 8 }, remember: "You hung Amara's last spare lamp between the barley and the pepper.", reply: [{ who: "amara", text: `"Then they'll both be thin, and they'll both blame me," says Amara. She moves it a little to the left. She moves it a little to the right. She is still at it when you go.` }] }
    ]
  }
});
