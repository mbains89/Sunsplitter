// Sunsplitter — scenes-148.js
// SUN-WHOSE-ALARM-01 (L-109): an emergency that belongs to somebody. Lena, Elias, Mira and Tomas each have an alarm of their own (scenes 20 to 24).
// Here are the other four's: each is somebody's own mistake, and they say so while it's going on.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: wire, wire_after (Amara), rounded, rounded_after (Jiro), red_light, red_light_after (Sela), good_night, good_night_after (Vess)
// SPINE: moments in LIVES_BEATS, left by lives_back. They are stories in OWN_STORIES (src/state.js), so one comes in the place of a quieter story of the
//   same person's, and a run has one at most of that kind (OWN_ALARMS, drawOwn). A run with an alarm is no longer than one without.
//   SUN-OTHER-FOUR-01: one more of them is one of the run's three late calls (src/whose-alarms.js). It comes where a call does, and lives_back sends
//   the run on to the next one. Its second half is the same.
//   first half    the quiet stretch after the vault order (Amara, Sela), the vault at night (Jiro, Vess), or the corridor. Never next to one of the three late alarms.
//   second half   two corridor hours later at the earliest, or after the late crisis, and always before the supper (LIVES_SECOND).
//                 SUN-OTHER-FOUR-01: or between two late calls, when nothing else would stand there (alarmBreath, src/whose-alarms.js).
//   To take them out: empty OWN_ALARMS, and take its four names out of OWN_STORIES.
// PRECONDITIONS (callOpen in src/whose-alarms.js has the same for a late call): whoever it is alive and aboard, not the Commander's partner when it starts, no promise to them broken, somebody else alive,
//   and a ship that can pay for at least two of the three answers.
// STATE WRITES: flags wire, rounded, red_light, good_night (what you ordered), the same with _end (what you did about them afterward), alarm_at (the
//   corridor hour of the first half); integrity, supplies, cohesion, embryos; trust and affinity for the one person; one memory each.
// DEATH EXPOSURE: none. Nobody can die in these (as in "Everyone to their posts", Manraj, 2026-12-30).
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. Anybody else is named from isAlive or whoElse.
// THEIR OPINION OF YOU (SUN-OPINIONS-03, src/opinion-alarms.js): somebody wary of you won't do one of the three; somebody who trusts you has a fourth.
// CANON: new: Amara's wire off the fire alarm; Jiro rounded once; Sela's tape over a red lamp; Vess said good night to a salvage drone. Vess read
//   Dawnbreak's dead aloud every night (docs/STORY_BIBLE.md).
// IMAGE: REUSE hydroponics.jpg (nobody in it), quiet_amara.jpg, jiro.jpg, vault_interior_alt.jpg (nobody in it), sela.jpg, vess_transmission.jpg,
//   vess_signal_2.jpg. Wanted: a claw as long as the ship's spine, closed round the stern.
// CHRONOLOGY: a night after the vault order; some weeks later, or a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

function alarmDue(who, id) {
  const key = OWN_ALARMS[who], corridor = id === "act3_spine_next" && bandCorridor(id) && state.flags.call_back !== act3SpineSpent();
  if (!ownHas(key) || state.flags[key] || !state.flags.vault_sacrifice || nearlyAlone() || !hisClear(id) || hisJust(who) || (who === "sela" && state.embryos < 20)) return false;
  if (livesCast("sofa_new") && LIVES_BEATS.sofa_new.due(id)) return false; // scenes-147.js: that evening has one place
  if (!corridor && !(OWN_LATE.includes(who) ? id === "act3_vault_face" : herQuiet(id))) return false;
  if (corridor && callsMixed() && callTurn() && scenes.act3_spine_next.choices.length < 2) return false; // SUN-OTHER-FOUR-01: the corridor would be walked past, straight into the next call
  return alarmPays(key);
}
function alarmBack(who, id) {
  const key = OWN_ALARMS[who];
  return !!state.flags[key] && !state.flags[`${key}_end`] && !nearlyAlone() && !hisJust(who) && (hisLate(id) || (bandCorridor(id) && hisClear(id) && act3SpineSpent() >= (state.flags.alarm_at || 0) + 2));
}
function alarmStart(who) { if (!isAlive(who)) return "lives_back"; state.flags.alarm_at = act3SpineSpent(); }

livesAhead({ // scenes-139.js. SUN-NEW-ALARMS-01: each of them has another one in src/other-alarms.js, and a run has one of the two
  wire: { cast: ["amara"], due: id => OWN_ALARMS.amara === "wire" && alarmDue("amara", id) },
  rounded: { cast: ["jiro"], due: id => OWN_ALARMS.jiro === "rounded" && alarmDue("jiro", id) },
  red_light: { cast: ["sela"], due: id => OWN_ALARMS.sela === "red_light" && alarmDue("sela", id) },
  good_night: { cast: ["vess"], due: id => OWN_ALARMS.vess === "good_night" && alarmDue("vess", id) },
  wire_after: { cast: ["amara"], due: id => OWN_ALARMS.amara === "wire" && alarmBack("amara", id) },
  rounded_after: { cast: ["jiro"], due: id => OWN_ALARMS.jiro === "rounded" && alarmBack("jiro", id) },
  red_light_after: { cast: ["sela"], due: id => OWN_ALARMS.sela === "red_light" && alarmBack("sela", id) },
  good_night_after: { cast: ["vess"], due: id => OWN_ALARMS.vess === "good_night" && alarmBack("vess", id) }
});

registerScenes({

  // ═══ Amara ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.wire | WRITES: wire, alarm_at; integrity, supplies, cohesion by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg
  wire: {
    image: "images/hydroponics.jpg",
    onEnter: () => alarmStart("amara"),
    get text() {
      return `You smell smoke, and there's no alarm.

There's a fire behind the seedling shelves. Amara is hitting it with a wet sack.

"It's my wire," she says. "The seedlings were cold, so I ran them a heater. I took the wire off the fire alarm." She doesn't stop hitting it. "I meant to put it back${isWary("amara") ? "" : ", love"}. I meant to tell you."

The fire has found the air duct. The duct goes to the bunks, and people are asleep there.${ownOpinionLine("amara")}`;
    },
    get choices() { return [
      { text: "Shut the bay. Let the seedlings burn.", next: "lives_back", effects: { supplies: -6 }, requires: { supplies: { min: 6 }, ...willDo("amara") }, flag: { wire: "shut" }, trust: { amara: 3 }, affinity: { amara: -4 }, remember: "Amara had taken the wire off the fire alarm. You shut the bay on the fire, and on her seedlings.",
        reply: [{ who: "amara", text: `You have to pull her out by the belt. The door comes down, and the two of you watch through the glass. It takes four minutes. "They'd only just come up," says Amara.` }] },
      { text: "Open the duct to space.", next: "lives_back", effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { wire: "space" }, trust: { amara: 5 }, remember: "Amara had taken the wire off the fire alarm. You blew the fire out into space, and some of the ship went with it.",
        reply: [{ who: "amara", text: `The fire goes down the duct and out into the dark, and so does the duct. It's over in two seconds. Amara is still holding the sack. "It's as well I'd hold of the shelf," she says.` }] },
      { text: "Wake everybody. Wet blankets, now.", next: "lives_back", effects: { cohesion: -3 }, flag: { wire: "woke" }, affinity: { amara: 4 }, remember: "Amara had taken the wire off the fire alarm. Everybody helped to put the fire out, and then she told them.",
        reply: [{ who: "amara", text: `They all come out of the bunks in their socks, with whatever was on their beds. It takes ten minutes. Nobody asks how it started. "It was me," Amara tells them, all the same. It's very quiet after that.` }] },
      ...ownOpinionChoice("amara")
    ]; }
  },

  // PRE: LIVES_BEATS.wire_after | WRITES: wire_end by choice | DEATH: none | IMAGE: REUSE images/quiet_amara.jpg
  wire_after: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!livesCast("wire_after")) return "lives_back"; },
    get text() {
      return `The fire alarm goes off at four in the morning. There's no fire. There's Amara in the corridor, with a stopwatch.

"Two minutes and ten seconds," she says. "You'd all be dead. Again tomorrow." It's the fifth night of it.${isAlive("elias") ? state.dead.some(who => who !== "rourke") ? ` Elias has brought a stopwatch of his own.` : ` Elias has never looked happier.` : ""}

She waits until ${visibleLivingCrewCount() > 2 ? `the hatches have` : `the other hatch has`} shut.

"${{ shut: `You never said a word to me about that fire`, space: `You never said a word to me about that fire`, woke: `Not one of them has said a word to me about that fire` }[state.flags.wire] || "Nobody has said a word to me about that fire"}, love," says Amara. "I keep waiting for it."`;
    },
    choices: [
      { text: "Tell her off. Do it properly.", next: "lives_back", flag: { wire_end: "cross" }, affinity: { amara: 5 }, trust: { amara: 8 }, remember: "Amara wanted to be told off about the fire. You told her off.",
        reply: [{ who: "amara", text: `You're at it for five minutes, and you mean it. Amara stands up straight for all of it. "Thank you," she says, and she blows her nose. "Oh, that's better. I'll sleep now."` }] },
      { text: "Give her some new seeds.", next: "lives_back", flag: { wire_end: "seeds" }, affinity: { amara: 9 }, trust: { amara: 3 }, remember: "After the fire, you gave Amara a paper of seeds, so that she'd have to start again.",
        reply: [{ who: "amara", text: `She looks at the paper, and she looks at you. "You'd let me near a plug again?" says Amara. You would. She puts the seeds inside her shirt, to keep them warm. "No wires," she says.` }] },
      { text: "Run the drill again. Go with her.", next: "lives_back", effects: { cohesion: 1 }, flag: { wire_end: "drill" }, affinity: { amara: 5 }, trust: { amara: 6 }, remember: "Amara runs a fire drill at four in the morning. You've started running it with her.",
        reply: [{ who: "amara", text: `You ring it, and she counts. "One minute and fifty," says Amara. Somebody throws a boot. "I'll stop when it's one," she says. "Then I'll believe that I haven't killed you."` }] }
    ]
  },

  // ═══ Jiro ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.rounded | WRITES: rounded, alarm_at; integrity, supplies by choice | DEATH: none | IMAGE: REUSE images/book_slate.jpg (Jiro at the chart table)
  rounded: {
    image: "images/book_slate.jpg",
    onEnter: () => alarmStart("jiro"),
    get text() {
      return `Something hits the hull, like a thrown handful of gravel. Then it happens again.

Jiro is standing at the chart with his pen down. He never puts his pen down.

"I rounded a number," he says. "On Tuesday. I was tired. We aren't where I told you that we were. There's ice here, and the big pieces are four minutes away."

${isWary("jiro") ? `He has his hand over the new number.` : `He turns the chart round to you.\n\nJiro: This is the new number. It hasn't been checked.`}${ownOpinionLine("jiro")}`;
    },
    get choices() {
      const checks = isAlive("mira") ? "mira" : null;
      return [
        { text: "Turn the ship on Jiro's number.", next: "lives_back", effects: { integrity: -2 }, requires: { integrity: { min: 12 }, ...willDo("jiro") }, flag: { rounded: "his" }, trust: { jiro: 9 }, affinity: { jiro: 4 }, remember: "Jiro rounded a number, and the ship flew into ice. You turned her on his next number, and nobody had checked it.",
          reply: [{ who: "jiro", text: `She comes round. Something as big as a house goes past the window, quite slowly, on the side where you'd been. "Ninety meters," says Jiro. He writes it down. He has to try twice.` }] },
        { text: checks ? "Have Mira check it first." : "Check it yourself first.", next: "lives_back", effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { rounded: "checked" }, trust: { jiro: -3 }, remember: "Jiro rounded a number, and the ship flew into ice. You had the next one checked, while it hit you.",
          reply: [{ who: "jiro", text: `It takes three minutes, with the hull ringing the whole time. The number was right. ${checks ? `"It was right," Mira tells him.` : `"It was right," you tell him.`} "Yes," says Jiro. He's looking at the dents on the plan. "It was right three minutes ago."` }] },
        { text: "Burn hard, and get well clear.", next: "lives_back", effects: { supplies: -4 }, flag: { rounded: "burned" }, affinity: { jiro: 2 }, remember: "Jiro rounded a number, and the ship flew into ice. You burned the reserve water to get out of it.",
          reply: [{ who: "jiro", text: `You don't use anybody's number. You point her at the emptiest part of the sky, and you lean on it. A month of water goes out of the back. "That also works," says Jiro. He sits down on the deck.` }] },
        ...ownOpinionChoice("jiro")
      ];
    }
  },

  // PRE: LIVES_BEATS.rounded_after | WRITES: rounded_end by choice | DEATH: none | IMAGE: REUSE images/book_slate.jpg (Jiro at the chart table)
  rounded_after: {
    image: "images/book_slate.jpg",
    onEnter: () => { if (!livesCast("rounded_after")) return "lives_back"; },
    get text() {
      return `Jiro is late with the four o'clock fix. He's never late.

He has done it six times. There are six pages on the desk, side by side, and all six have the same answer.

"I can't find the one that's wrong," says Jiro. ${{ his: `"You turned the ship on my number, and nobody had checked it. I've been checking it ever since."`, checked: `"You were right to have it checked. So I check it now. Then I check the check."`, list: `"You steered by my list, and the list was right. It doesn't say what I do on a day when I'm not tired."`, eyes: `"You had me put down the chart, and look. I'd like to know what the chart would have said."` }[state.flags.rounded] || `"We didn't use my number, in the ice. I'd like to be sure that I would have."`}

He hasn't slept. He's holding the pen very tightly.`;
    },
    choices: [
      { text: "Take the first page. Burn the rest.", next: "lives_back", flag: { rounded_end: "one" }, trust: { jiro: 8 }, affinity: { jiro: 4 }, remember: "Jiro did the same sum six times. You took the first page, and you burned the others.",
        reply: [{ who: "jiro", text: `They burn very well. Jiro watches them go, one at a time. "That was the good one," he says, about the fourth. Then he laughs. You hadn't known that it was so loud.` }] },
      { text: "Do one with him, out loud.", next: "lives_back", flag: { rounded_end: "aloud" }, affinity: { jiro: 8 }, trust: { jiro: 5 }, remember: "Jiro was afraid of his own numbers. You did one with him, out loud.",
        reply: [{ who: "jiro", text: `You read out the angles, and he does the sum. You get one of them wrong, and he has put it right before you've finished saying it. He stops. "Oh," says Jiro. "I can still do that."` }] },
      { text: "Send him to bed. You'll do it.", next: "lives_back", effects: { cohesion: 1 }, flag: { rounded_end: "night" }, affinity: { jiro: 7 }, trust: { jiro: 3 }, remember: "You did the four o'clock fix, so that Jiro could sleep. You were a long way out.",
        reply: [{ who: "jiro", text: `He sleeps for eleven hours. When he comes back he reads your page, and he's quiet for a while. "According to this, we're inside a moon," says Jiro. He pins it up over the desk. He looks much better.` }] }
    ]
  },

  // ═══ Sela ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.red_light | WRITES: red_light, alarm_at; embryos, supplies, cohesion by choice | DEATH: none | IMAGE: REUSE images/vault_interior_alt.jpg
  red_light: {
    image: "images/vault_interior_alt.jpg",
    onEnter: () => alarmStart("sela"),
    get text() {
      return `There's a piece of tape on the vault's alarm board. Under the tape there's a red lamp.

Sela is on the floor behind row six, with both hands inside the wall. "It has been red for two days," she says. "I put the tape there. I wished to mend it before you saw."

"I have made it worse," says Sela. "This row will be warm in ten minutes. I did not tell you, because you would have sent somebody else."${ownOpinionLine("sela")}`;
    },
    get choices() {
      const mends = isAlive("mira") ? "mira" : null;
      return [
        { text: "\"Tell me what to hold.\"", next: "lives_back", effects: { embryos: -4 }, requires: willDo("sela"), flag: { red_light: "held" }, trust: { sela: 9 }, affinity: { sela: 5 }, remember: "Sela hid a red lamp in the vault, and tried to mend it alone. You held the light for her.",
          reply: [{ who: "sela", text: `She tells you, and you hold it. It takes her twelve minutes, and it's two too many for the end of the row. The lamp goes green. "I did that," says Sela.` }] },
        { text: mends ? "\"Step back, Sela.\" Call Mira." : "\"Step back, Sela.\" Do it yourself.", next: "lives_back", effects: { supplies: -3 }, requires: { supplies: { min: 3 } }, flag: { red_light: "sent" }, trust: { sela: -5 }, remember: "Sela hid a red lamp in the vault, and tried to mend it alone. You sent her away from it.",
          reply: [{ who: "sela", text: `${mends ? `Mira does it in six minutes, with the last good relay in the box.` : `It takes you nine minutes, and the last good relay in the box.`} The lamp goes green. Sela has watched from the door.\n\nSela: Yes. That is what I thought that you would do.` }] },
        { text: "Carry the row out by hand.", next: "lives_back", effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, flag: { red_light: "moved" }, affinity: { sela: 4 }, trust: { sela: 3 }, remember: "Sela hid a red lamp in the vault. You and she carried the whole row to a colder one, in your arms.",
          reply: [{ who: "sela", text: `There isn't room, so you cut a hole in the wall of row seven. You carry them through it, tray after tray, and so does she. "None," says Sela, at the end. She counts again. "We have lost none."` }] },
        ...ownOpinionChoice("sela")
      ];
    }
  },

  // PRE: LIVES_BEATS.red_light_after | WRITES: red_light_end by choice | DEATH: none | IMAGE: REUSE images/sela.jpg
  red_light_after: {
    image: "images/sela.jpg",
    onEnter: () => { if (!livesCast("red_light_after")) return "lives_back"; },
    get text() {
      return `There's red tape all over the ship. It's on a valve, and on a hinge, and on the third stair.

"${{ held: `You held the light for me, and you were not angry`, sent: `You sent me away, because I had hidden it`, moved: `We lost none, but we might have`, hands: `I let everybody see it, and nobody was angry`, ice: `You did not ask me why I hid the lamp`, shared: `You stayed until the morning, and you were not angry` }[state.flags.red_light] || "I hid a lamp from you"}," says Sela. "So now I tell you everything that is wrong. There are thirty-one things."

She puts a piece of tape on your sleeve.

"You are number nine," she says. "You have not eaten since the morning, and you say that you have."`;
    },
    choices: [
      { text: "Start at number one, with her.", next: "lives_back", effects: { integrity: 2 }, flag: { red_light_end: "first" }, trust: { sela: 7 }, affinity: { sela: 5 }, remember: "Sela puts red tape on whatever is wrong with the ship. The two of you have started at number one.",
        reply: [{ who: "sela", text: `Number one is a hinge. She holds the lamp, and then you change places, and she does it. She takes the tape off by herself. "Thirty," says Sela. She folds it up, and she keeps it.` }] },
      { text: "Go and eat something. She's right.", next: "lives_back", flag: { red_light_end: "fed" }, affinity: { sela: 8 }, trust: { sela: 4 }, remember: "Sela put red tape on you, because you hadn't eaten. She was right.",
        reply: [{ who: "sela", text: `She sits across from you, and she watches every spoonful. When the bowl is empty she leans over, and takes the tape off your sleeve. "Good," says Sela. "You were the easy one."` }] },
      { text: "Give her the job. Officially.", next: "lives_back", effects: { cohesion: 1 }, flag: { red_light_end: "job" }, trust: { sela: 9 }, affinity: { sela: 3 }, remember: "Sela came aboard without a post. She has one now. She finds whatever is wrong.",
        reply: [{ who: "sela", text: `You write it on the roster, and you turn it round so that she can read it. She reads it for a long time. "I have not had a post before," says Sela. "What are the hours?"` }] }
    ]
  },

  // ═══ Vess ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.good_night | WRITES: good_night, alarm_at; integrity, supplies by choice | DEATH: none | IMAGE: REUSE images/vess_transmission.jpg
  good_night: {
    image: "images/vess_transmission.jpg",
    onEnter: () => alarmStart("vess"),
    get text() {
      return `Something takes hold of the ship. Every cup aboard slides to the left.

"That's mine," says Vess. She's at the radio, and she's gone white. "I've been saying good night to it. Every night, since I came aboard. I thought it was a buoy."

It's a salvage drone, and it's longer than you are. It has a claw round the stern, and it's starting to squeeze.

PERMISSION RECEIVED, says the radio. THANK YOU, VESS.${ownOpinionLine("vess")}`;
    },
    get choices() { return [
      { text: "Have Vess talk to it.", next: "lives_back", effects: { integrity: -3 }, requires: willDo("vess"), flag: { good_night: "talked" }, trust: { vess: 9 }, affinity: { vess: 4 }, remember: "Vess said good night to a salvage drone until it came for the ship. You had her tell it no.",
        reply: [{ who: "vess", text: `"No," says Vess, into the microphone. "Thank you. We're using it." Nothing happens for a long time, and something bends. Then the claw opens. GOOD NIGHT, VESS, says the radio. She doesn't answer.` }] },
      { text: "Burn the engine in its face.", next: "lives_back", effects: { supplies: -4 }, requires: { supplies: { min: 4 } }, flag: { good_night: "burned" }, trust: { vess: 2 }, remember: "Vess said good night to a salvage drone until it came for the ship. You burned your way out of its claw.",
        reply: [{ who: "vess", text: `It lets go. It turns over and over behind you, with one claw glowing. VESS? says the radio. VESS? She reaches out, and she turns the volume down to nothing. Her hand stays on it.` }] },
      { text: "Let it have the cargo arm.", next: "lives_back", effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { good_night: "arm" }, affinity: { vess: 5 }, trust: { vess: 4 }, remember: "Vess said good night to a salvage drone until it came for the ship. You gave it the cargo arm, and it went away.",
        reply: [{ who: "vess", text: `You pull the bolts, and it takes the arm, and goes off with it. It sounds delighted. "It only wanted something to bring home," says Vess. She watches it for as long as there's a light to see.` }] },
      ...ownOpinionChoice("vess")
    ]; }
  },

  // PRE: LIVES_BEATS.good_night_after | WRITES: good_night_end by choice | DEATH: none | IMAGE: REUSE images/vess_signal_2.jpg
  good_night_after: {
    image: "images/vess_signal_2.jpg",
    onEnter: () => { if (!livesCast("good_night_after")) return "lives_back"; },
    get text() {
      return `The radio is off. Vess is sitting in front of it, on her hands.

"I haven't said good night to anything for weeks," she says. "In case it comes."

${{ burned: `You think of that voice, asking for her.`, arm: `You think of it going home, with its arm.` }[state.flags.good_night] || `You think of that voice, wishing her good night.`}

"I used to read out the names of the dead, on Dawnbreak. Every night, for years," says Vess. "They never said it back." She looks at the switch. "It said it back."`;
    },
    choices: [
      { text: "Have her say it to you.", next: "lives_back", flag: { good_night_end: "you" }, affinity: { vess: 9 }, trust: { vess: 3 }, remember: "Vess needed somebody to say good night to. She says it to you.",
        reply: [{ who: "vess", text: `"Good night, Commander," says Vess. You say it back. She waits. "Nothing grabbed us," she says, half a second late, and she goes pink. "I'll do it again tomorrow. To be sure."` }] },
      { text: "Give her the crew list.", next: "lives_back", effects: { cohesion: 2 }, flag: { good_night_end: "all" }, affinity: { vess: 5 }, trust: { vess: 6 }, remember: "Vess used to read out the dead at night. Now she says good night to everybody who's alive, by name.",
        reply: [{ who: "vess", text: visibleLivingCrewCount() > 2 ? `She does it on the intercom, by name, one after another. After each of them she stops, and somebody answers, from a bunk or a ladder. "That's all of them," says Vess. "ALL of them."` : `There's one name on it that isn't hers. She says it on the intercom, and she stops, and somebody answers from a bunk. "That's all of them," says Vess. "ALL of them."` }] },
      { text: "Turn the radio on. Stay with her.", next: "lives_back", flag: { good_night_end: "log" }, trust: { vess: 9 }, affinity: { vess: 4 }, remember: "Vess was afraid of the radio. You sat with her while she turned it on again.",
        reply: [{ who: "vess", text: `There's nothing on it but the stars, hissing. You both listen to that. "Log," says Vess, after a while. "Twenty-three ten. Nobody there. Two people here." She turns it off by herself.` }] }
    ]
  }
});
