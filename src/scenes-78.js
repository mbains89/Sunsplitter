// Sunsplitter — scenes-78.js
// SUN-BRANCHES-LATER-01 (L-066): leaving somebody behind, and Elias's file, come back later in the run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: left_sign, left_crate, left_heading, left_fact, file_second, file_small, file_page, file_drawer, file_row
// SPINE: owed scenes of laterHandoff (src/scenes-77.js); every answer goes to later_back.
//   left_sign stands in front of the late corridor once anybody has been left; left_crate where Tomas would have
//   shown the vault bolts; left_heading and left_fact after the crisis; the file scenes in front of sun_payoff.
// PRECONDITIONS: LATER_SCENES below. The file scenes need Elias living.
// STATE WRITES: flags left_sign ("yes" | "down" | "mine"), left_crate ("planted" | "vault" | "read"), left_heading
//   ("played" | "own" | "off" | "kept" | "muffled" | "moved"), left_fact ("asked" | "kept" | "me"), file_late
//   ("his" | "both" | "tie" | "hats" | "badges" | "shut" | "sheet" | "said" | "yours" | "read" | "burned" | "passed" |
//   "moved" | "stayed" | "fixed"); declared supplies, integrity and cohesion; trust and affinity. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Tomas, Jiro and Vess are dead in the scenes about them. What they
//   sent, or did, before they died is reported; nobody quotes them. Everyone aboard is gated by isAlive.
// CANON: the two struck names are never printed. Nothing here says how the Commander got the berth beyond the file.
// IMAGE: REUSE of people-free plates, and quiet_elias.jpg. Wanted: a sheet of paper taped to an airlock door.
// CHRONOLOGY: left_crate some weeks after the annex (never a number: the 91 days of long_middle may lie between); the file scenes in the days after file_spent.
// ═════════════════════════════════════════════════════════════════

const FILE_LATER = { shared: "file_second", keys: "file_small", wall: "file_page", post: "file_drawer", back: "file_row" };

Object.assign(LATER_SCENES, {
  left_sign: { due: id => id === "act3_spine_next" && anyLeftBehind() && rescueSettled("vess") && !state.flags.left_sign && visibleLivingCrewCount() >= 3 },
  left_crate: { due: id => id === "hold_bolts" && leftBehind("tomas") && !state.flags.left_crate },
  left_heading: { due: id => quietAfterCrisis(id) && leftBehind("jiro") && !state.flags.left_heading },
  left_fact: { due: id => quietAfterCrisis(id) && leftBehind("vess") && !state.flags.left_fact && visibleLivingCrewCount() >= 2 }
});
for (const [end, scene] of Object.entries(FILE_LATER)) {
  LATER_SCENES[scene] = { due: id => id === "sun_payoff" && state.flags.file_end === end && !state.flags.file_late && isAlive("elias") };
}

// What Remains, after what leftEpilogue (src/scenes-73.js) says of each of them. Text only.
function leftLaterLine(who) {
  const f = state.flags;
  if (who === "tomas") return { planted: ` His beans went in on a Sunday.`, vault: ` His seeds are in the vault, in a drawer with no name on it.`, read: ` People still say "not with the beans" when they mean something else.` }[f.left_crate] || "";
  if (who === "jiro" && endingAhead() === "Landfall") return { // SUN-REVIEW-GPT-STORY-01: she isn't flying anymore
    played: ` The ship came true on the corrections that it had refused from him.`, own: ` You worked out the heading without him. It was nearly as good.`, off: ` The ship was two degrees off, all the way down, from where he would have had it.`,
    kept: ` The ship flew his four and four, every six hours, all the way down.`, muffled: ` The ship flew his pattern in silence, all the way down.`, moved: ` The ship flew his pattern ten minutes late, all the way down, so that nobody had to look up.` }[f.left_heading] || "";
  if (who === "jiro" && endingAhead() === "The Quiet Ship") return { // SUN-GEMINI-FULL-02: nor when it drifts
    played: ` The ship came true on the corrections that it had refused from him.`, own: ` You worked out the heading without him. It was nearly as good.`, off: ` To the end, the ship was two degrees off where he would have had it.`,
    kept: ` The ship flew his four and four, every six hours, for as long as it flew.`, muffled: ` The ship flew his pattern in silence, for as long as it flew.`, moved: ` The ship flew his pattern ten minutes late, for as long as it flew, so that nobody had to look up.` }[f.left_heading] || "";
  if (who === "jiro") return { played: ` The ship came true on the corrections that it had refused from him.`, own: ` You worked out the heading without him. It is nearly as good.`, off: ` The ship is still two degrees off where he would have had it.`,
    kept: ` The ship still flies his four and four, every six hours.`, muffled: ` The ship flies his pattern in silence now.`, moved: ` The ship flies his pattern ten minutes late, so that nobody has to look up.` }[f.left_heading] || "";
  return { asked: ` On the list, her fact is that she asked politely, and waited.`, kept: ` On the list, her fact is that she kept a ship going for six years by herself.`, me: ` On the list, her fact is that you heard her.` }[f.left_fact] || "";
}
// The endings. Text only.
function leftSignLine() {
  return { yes: `There is a sheet of paper taped to the outer lock, with a tick against every name, and your signature.`,
    down: `There is a clean square on the paint of the outer lock where something used to be taped.`,
    mine: `There is a sheet of paper taped to the outer lock. Your name is at the bottom, and there are ticks against it in every kind of pen.` }[state.flags.left_sign] || "";
}
// act3_lethal_elias_order: what was signed, when it comes to it. Text only.
function leftSignOrderLine() {
  return { yes: `\n\nThe sheet is still taped up on the outer lock, two decks above you. There's a tick on his line, and you put it there.`,
    down: `\n\nTwo decks above you there's a clean square of paint on the outer lock. He doesn't mention it.` }[state.flags.left_sign] || "";
}
// SUN-LATER-UPDATE-02. tomas_break: he ticked YES on that paper himself, so he knows what you did with it. Text only.
function leftSignTomasLine() {
  return { yes: `Tomas: I know that you signed the paper on the lock. That's for when there's only fuel on the other side of it. This is about the vault.\n\n`,
    down: `Tomas: You took the paper down off the lock, and I thought that it was honest of you. People don't stop asking because a paper's gone.\n\n`,
    mine: `Tomas: You left the paper on the lock for us to tick, and one of those ticks is mine. I'd like to know what I've ticked.\n\n` }[state.flags.left_sign] || "";
}
function fileLaterLine() {
  return {
    his: `There are two keys to this ship. The one made out of a spoon has been used once, at four in the morning.`, both: `There are two keys to this ship. They have only ever been turned together.`, tie: `There are two keys to this ship, and one of them has been used to say no.`,
    hats: `The small key opened the decorations. The banner is still up. It says WELCOME ABOARD, and it is a little singed at one end.`,
    badges: `The small key opened the decorations. Two of the name badges are pinned up by the hatch, where everybody passes them.`,
    shut: `You know what the small key opens. So does Elias. Neither of you has told anyone.`,
    sheet: `The page by the hatch is five pages now. People add to it, and nobody has ever crossed anything out.`, said: `The names on that page are read out at supper, one a night. It will take until the spring.`, yours: `There is a name in your writing at the bottom of the page by the hatch. Nobody has ever asked you who it is.`,
    read: `At 2200 two people stand at the rail and read two names. Then they talk about something else.`, burned: `The page is gone. Two people know the names on it by heart.`, passed: `The page goes round with the watch now. Whoever has the rail has the page.`,
    moved: `Everybody sleeps in row B. There is plenty of room elsewhere, and nobody uses it.`, stayed: `Row D is still the coldest place to sleep. You are still in it, and you're never by yourself.`, fixed: `There is a heater in row D made out of a hair dryer, and nobody is allowed to ask it for more than it can do.`
  }[state.flags.file_late] || "";
}

// left_sign: what each of them has written beside their own name.
const LEFT_SIGNED = {
  mira: `Mira has added a column for how much fuel, and filled hers in. It isn't a large number.`,
  lena: `Lena has written: "Don't. Do the sum first." It's crossed out. Under it, smaller, she has written "Yes, all right."`,
  elias: `The printing is Elias's. He has left his own line blank.`,
  amara: `Amara's says: "Bring a flask."`,
  sela: `Sela has written: "Yes or no. Not both."`,
  tomas: `Tomas has ticked YES, in ink. Beside it he has written: "And I'd do the same for any of you."`,
  jiro: `Jiro has put his position, in case it helps.`,
  vess: `Vess hasn't written anything. She has underlined the question.`
};

registerScenes({

  // PRE: anybody left behind, at the late corridor | WRITES: left_sign by choice | DEATH: none
  // IMAGE: images/form_on_airlock.jpg (people-free)
  left_sign: {
    image: "images/form_on_airlock.jpg",
    text: () => {
      const gone = ["tomas", "jiro", "vess"].filter(leftBehind);
      let t = toldThird() ? `${THIRD_LATE.left_sign()}\n\n` : `There's a sheet of paper taped to the inside of the outer lock. It wasn't there yesterday.

IF I AM OUTSIDE, YOU WILL COME BACK FOR ME, it says. Everybody has a line, with a box for YES and a box for NO. There's a space for your signature at the bottom, and a pen on a string.

Nobody has said anything to you about it.\n\n`;
      t += Object.keys(LEFT_SIGNED).filter(isAlive).map(who => LEFT_SIGNED[who]).join("\n\n");
      t += `\n\nAt the very end somebody has added ${gone.length === 1 ? `another line. It says ${crewFirstName(gone[0])}. The box for NO has been ticked already.` : `more lines. They say ${namesOf(gone)}. The boxes for NO have been ticked already.`}

The pen has been chewed.`;
      return t;
    },
    choices: [
      { text: "Tick YES, all the way down. Sign it.", next: "later_back", effects: { cohesion: 5 }, flag: { left_sign: "yes" }, lean: { living: 1 },
        reply: [`You do them one at a time, and you say each name as you do it. When you've signed, you find that somebody has been standing behind you. They don't say anything. They go and hang their suit up. It has been lying ready on their bunk for a week.`] },
      { text: "Take it down. \"I don't promise what I can't be sure of.\"", next: "later_back", effects: { integrity: 2, cohesion: -3 }, flag: { left_sign: "down" }, lean: { future: 1 }, trust: { mira: 3, elias: 3, jiro: 2 },
        reply: [`It comes away cleanly. They'd used good tape.`, `The next day three people turn down a shift on the hull.`] },
      { text: "Write your own name at the bottom, and leave the boxes for them.", next: "later_back", effects: { cohesion: 3 }, flag: { left_sign: "mine" },
        reply: [`You don't look at it for the rest of the day. It's surprisingly difficult.`, `By morning it has been ticked by everybody. One of them has pressed so hard on YES that it has gone through the paper. One has ticked it, crossed it out, and ticked it again.`] }
    ]
  },

  // PRE: Tomas left on the annex, where hold_bolts would have been | WRITES: left_crate by choice | DEATH: none
  // IMAGE: images/left_crate.jpg (people-free)
  left_crate: {
    image: "images/left_crate.jpg",
    text: () => {
      let t = `Something small has been catching up with you for weeks. ${isAlive("jiro") ? `Jiro has been watching it. "It's on our course," he says. "Exactly on it. Somebody pushed it."` : `It is exactly on your course. It didn't drift there. Somebody pushed it.`}

It is a growing crate from the annex. It's lined with foil and has been tied shut with a bootlace. He'd have had to wait until the hatch was facing you, and get it out before the annex began to tumble.

There are forty twists of paper in it. In each one there's a kind of seed. On each one, in pencil, there's what it is, and when it wants to go in, and how deep.

You look for a letter. Everybody does. You undo every twist and turn it over. It's all about water.`;
      if (isAlive("amara")) t += `\n\n"He's the beans down for a Sunday," says Amara. She has to stop for a bit. "What's a Sunday to a bean?"`;
      if (isAlive("elias")) t += `\n\nElias looks at the bootlace. Then he looks at the clock on the wall, and you can see him work out which hour that was.`;
      return t;
    },
    choices: [
      { text: "Plant them. All forty, the way it says.", next: "later_back", effects: { supplies: 6 }, flag: { left_crate: "planted" }, lean: { living: 1 }, affinity: { amara: 5 }, trust: { sela: 3 },
        reply: `It takes until the end of the month, because some of them have to wait for others. The beans go in on a Sunday. Several people come down to see it who don't, as a rule, have anything to do with beans.` },
      { text: "Read them out at supper.", next: "later_back", effects: { cohesion: 5 }, flag: { left_crate: "read" }, trust: { amara: 4, lena: 3 },
        reply: `It takes an hour. On eleven of them it says NOT WITH THE BEANS, underlined, and by the fifth of those people are waiting for it. By the ninth they're saying it with you. Then you come to the last one, and you have to fold it up, and there isn't anything to say after that.` },
      { text: "Put them down in the vault. They'll keep there.", next: "later_back", effects: { integrity: 2 }, flag: { left_crate: "vault" }, lean: { future: 1 }, trust: { elias: 2, mira: 2 },
        reply: `There's an empty drawer between two racks of people who haven't been born. It's the right temperature. There is a card on the front for whoever the drawer belongs to. You hold the pen for a while, and then you leave it blank.` }
    ]
  },

  // PRE: Jiro left in the blister, after the crisis | WRITES: left_heading by choice | DEATH: none
  // Two versions, by left_jiro: the ring was locked and refused him, or it was left open and he flew it.
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  left_heading: {
    image: "images/observation_bridge_alt_2.jpg",
    text: () => {
      const mira = isAlive("mira");
      if (state.flags.left_jiro === "locked") return `The ship is two degrees off.

Nobody noticed, because the board says NO FAULTS. The board isn't wrong. It was only ever asked whether anything was broken.

${mira ? `"I went to find out when it started," says Mira. "It started when you locked the ring." She turns the screen round.` : `You go back through the log to see when it started. It started when you locked the ring.`}

It has kept a list. The ring refused every correction that came in from the blister, and it saved every one that it refused, with the time. There are a hundred and twenty-eight of them. They're in fours.

${mira ? `"They were right," Mira says. "I've checked each of them against the stars we actually passed. If I give them to her now, in order, from the first one, she'll come back to true. It'll take four days, because it took him four days." She has her hand flat on the console. "I'd rather not be the person who decides that."` : `They were right. You check them against the stars that you've actually passed. If you gave them to the ship now, in order, from the first one, it would come back to true. It would take four days, because it took him four days.`}`;
      return `At the top of the sixth hour, the ring moves. Four, a pause, four.

It hasn't done that since the fifth day after you left Jiro in the blister. ${nearlyAlone() ? `You sit up in your bunk.` : `All along the row people sit up in their bunks.`} By the time you have your boots on, ${nearlyAlone() ? `it's over, and you stand in the corridor, not saying it` : `there are ${visibleLivingCrewCount() >= 4 ? "four people" : "people"} in the corridor, and none of them is saying it`}.

It isn't him.

${mira ? `"It's the autopilot," says Mira. "It watched him do it for twenty-three days. It's decided that this is how a ship is flown." She checks the plot. She checks it again. "It isn't a bad pupil. It's inside a fifth of a degree."` : `It is the autopilot. It watched him do it for twenty-three days, and it has decided that this is how a ship is flown. It isn't as good as he was. It's better than you are.`}

It'll do it again in six hours.${isAlive("sela") ? `\n\n"It learned a person," says Sela. "I did not know that they could. I do not know if I am pleased."` : ``}`;
    },
    get choices() {
      if (state.flags.left_jiro === "locked") return [
        { text: "Unlock the ring. Play them back, on the hour, from the first one.", next: "later_back", effects: { integrity: 5 }, flag: { left_heading: "played" }, trust: { mira: 5, tomas: 5, sela: 3 },
          reply: `Four, a pause, four. It goes on for four days. Nobody was told when it would start, and nobody asks what it is. On the last one, ${!nearlyAlone() ? `everyone who can be is` : lastOneName() ? `you're both` : `you're`} standing in the corridor. It is inside a tenth of a degree.` },
        { text: "Do our own sums. It'll cost fuel.", next: "later_back", effects: { supplies: -3, integrity: 3 }, flag: { left_heading: "own" }, trust: { elias: 3 },
          reply: `It takes a day and a half, and ${visibleLivingCrewCount() > 2 ? `three people checking each other` : `you do every line of it twice`}. When it's done, you compare it with the last number on the list. You were out by a sixth of a degree. You put the difference right, and don't write down where you got it.` },
        { text: "Leave it. Two degrees won't kill us this week.", next: "later_back", flag: { left_heading: "off" }, trust: { mira: -4 },
          reply: `The board says NO FAULTS. You've started to dislike the way it says it.` }
      ];
      return [
        { text: "Let it.", next: "later_back", effects: { integrity: 3, cohesion: 2 }, flag: { left_heading: "kept" },
          reply: nearlyAlone() ? `Six hours later you wake up for it, and don't get up. By the end of the week you only turn over.` : `Six hours later there are fewer people in the corridor. By the end of the week, there's only somebody putting a kettle on.` },
        { text: "Let it fly. But damp the ring, so that nobody has to feel it.", next: "later_back", effects: { integrity: 3 }, flag: { left_heading: "muffled" }, trust: { lena: 3 },
          reply: `It takes a strip of rubber and ten minutes. At the top of the sixth hour nothing moves. You find that you have woken up anyway, to make sure.` },
        { text: "Move it ten minutes. He was never late.", next: "later_back", effects: { integrity: 2, cohesion: 3 }, flag: { left_heading: "moved" }, trust: { mira: 3, sela: 4 },
          reply: `At the top of the sixth hour everything is still, and ${nearlyAlone() ? "you notice, and let go of the rail" : "everybody notices, and lets go of whatever they were holding on to"}. Ten minutes later the ship puts itself right. That one's only a machine. You can go back to sleep after that one.` }
      ];
    }
  },

  // PRE: Vess left on Dawnbreak, after the crisis | WRITES: left_fact by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  left_fact: {
    image: "images/art_r2_observation_wreck.jpg",
    text: () => {
      let t = `There's a list on the wall by the relay. It's in several different hands, because it was written down in the dark by whoever was awake.

They are the names from Dawnbreak, in the order that they were lost. After each name there is one fact. Couldn't whistle. Took sugar. Cheated at dice, and was so bad at it that they let him. She read them out every night, and people here learned them without meaning to. ${isAlive("amara") ? `Amara has caught herself putting out a spoon of sugar for somebody she never met.` : `Somebody has started leaving out a spoon of sugar.`}

At the bottom, last week, somebody wrote "Vess".

They've left a space after it, and the pencil's on the ledge.`;
      if (isAlive("jiro")) t += `\n\n"It should be exact," Jiro says. He's looking at the pencil, and not at you. "Hers were."`;
      else if (isAlive("sela")) t += `\n\n"It should be true," says Sela. "It does not have to be kind."`;

      return t;
    },
    choices: [
      { text: "Write: \"Asked politely, and waited the full time for an answer.\"", next: "later_back", effects: { cohesion: 1 }, flag: { left_fact: "asked" }, trust: { sela: 4, jiro: 4 },
        reply: `It just fits on the line. Next day you see somebody read it on their way past. They go on for three or four steps, and stop, and then go on again.` },
      { text: "Write: \"Kept a ship going for six years, by herself.\"", next: "later_back", effects: { cohesion: 2 }, flag: { left_fact: "kept" }, trust: { mira: 3, elias: 3 },
        reply: `After that people look after the relay better. Nobody has asked them to. There's a cloth next to it now, folded in four.` },
      { text: "Write: \"I heard her.\" Sign it.", next: "later_back", effects: { cohesion: 3 }, flag: { left_fact: "me" }, trust: { elias: 5, tomas: 4 },
        reply: `It's the only line on the wall with two names on it. At 0250 that night ${state.flags.said_relay === "off" ? "somebody has switched the relay on again, and is standing there" : "the relay is hissing to itself, and somebody is standing there"} reading the list out loud. They read yours the same as the others.` }
    ]
  },

  // PRE: file_end "shared", Elias living, before sun_payoff | WRITES: file_late by choice | DEATH: none
  // IMAGE: REUSE images/quiet_elias.jpg
  file_second: {
    image: "images/quiet_elias.jpg",
    onEnter: () => { if (!isAlive("elias")) return "later_back"; },
    text: `You find out that Elias has used his key because the lock won't open for yours.

There's a bent strut outside, at frame thirty. It isn't urgent. You took it off the board on Tuesday, because it's a bad place to work, and because the only person who could do it quickly is him. He has put it back on the board. He has put himself down for it, alone, at 0400, when you would have been asleep.

He's in the lock with his helmet under his arm. The second key is in the panel. It still looks a good deal like a spoon.

"You said two," says Elias.

You did say two.

Elias: It'll go in a hard burn. You know it will. You took it off because it was me. You don't get to do that with two keys. That's what the other one's for.

He isn't angry. He's stating the position. It takes both keys to open the lock.`,
    choices: [
      { text: "\"Go on, then. I'll hold the line.\"", next: "later_back", effects: { integrity: 4 }, flag: { file_late: "his" }, trust: { elias: 8 },
        reply: [{ who: "elias", text: `It takes him fifty minutes. You don't talk. When he comes in, there's frost on his eyebrows, and he looks ten years younger. "Strut's done," says Elias. He takes the key out, and wipes it, and puts it in his top pocket. "I'd have done it anyway," he says. "It was better like that."` }] },
      { text: "Put your own suit on.", next: "later_back", effects: { integrity: 4, supplies: -1 }, flag: { file_late: "both" }, affinity: { elias: 8 }, trust: { elias: 4 },
        reply: [{ who: "elias", text: `"That's not efficient," says Elias. He checks your collar, and then your gloves, and then your collar again. Outside, you hold the lamp. At one point he puts out his hand for the wrench without looking, and it's already there. Neither of you mentions it, then or later.` }] },
      { text: "Turn your key the other way. \"That's a no. We talk about it in the morning.\"", next: "later_back", effects: { cohesion: 2 }, flag: { file_late: "tie" }, trust: { elias: 3 },
        reply: [{ who: "elias", text: `The panel goes dark. It takes two to open that lock, and only one to keep it shut, which neither of you had noticed until now. Elias looks at it. "That's a better system than I thought," he says. In the morning you do talk about it. You do the strut with the crawler, from indoors. It takes three days, and nobody dies.` }] }
    ]
  },

  // PRE: file_end "keys", Elias living, before sun_payoff | WRITES: file_late by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (empty corridor)
  file_small: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { if (!isAlive("elias")) return "later_back"; },
    text: () => `The small key turns out to open the decorations.

You find it by accident. There's a panel in the common area that has always rattled, and behind the panel there is a cupboard door, and in the door there's a very small lock. ${keysOnHook() || gaveOther("hook") || state.flags.packs === "keys" ? "You have had his small key in your pocket since he gave it to you" : "You have had his keys in your pocket since you took them off him"}. You try it without expecting anything.

It's full of paper hats.

There are three hundred and fifty of them, in five colors, in packets. There is a banner, rolled up, that says WELCOME ABOARD. There's a speech, on a card, for whoever was going to be in charge. There are name badges in a box, in alphabetical order, one for every person who had a berth.

Yours is in there. It's whiter than the others. They'd run out of the right card by the time they printed it.

When you look round, Elias is standing in the hatch with a mug. He looks at the hats for a long time.

"I tried it in the armory," he says. "I tried it in the reactor."`,
    choices: [
      { text: "Hand out the hats.", next: "later_back", effects: { cohesion: 6 }, flag: { file_late: "hats" }, affinity: { elias: 5 },
        reply: [`Nobody asks what it's in aid of. The banner goes up in the common area, and one end of it catches on the stove. There are more than three hundred hats left over, so people wear several.`, { who: "elias", text: `Elias wears a green one for the whole of the night watch. "It was issued," he says.` }] },
      { text: "Find the two badges. Pin them up by the hatch.", next: "later_back", effects: { cohesion: 3 }, flag: { file_late: "badges" }, lean: { living: 1 }, trust: { elias: 6, amara: 5 },
        reply: [`They are both in the box. Nobody had taken them out. They were struck off the list, and nobody told the badges.`, { who: "elias", text: `Elias holds them while you find the pins. He rubs one with his thumb, where there was a mark on it. "That's them," he says.` }] },
      { text: "Lock it again. Give him the key back.", next: "later_back", effects: { integrity: 1 }, flag: { file_late: "shut" }, trust: { elias: 7 },
        reply: [{ who: "elias", text: `He looks at the key in his hand. "What do I say it's for?" says Elias. You tell him to say that it's classified. He thinks about that all the way down the corridor. Then he laughs. He has waited until he thinks you can't hear.` }] }
    ]
  },

  // PRE: file_end "wall", Elias living, before sun_payoff | WRITES: file_late by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  file_page: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { if (!isAlive("elias")) return "later_back"; },
    text: () => {
      let t = `The page by the hatch has more writing on it than it did.

You pinned it up with three names on it. The next morning there was a fourth, in pencil, small, near the edge. Nobody had signed it. By the evening there were seven.

They aren't anyone's enemies, and they aren't on any list. It takes you a day to work it out. They're the people who were standing next to them. Somebody's sister. Somebody at the front of a queue. A man who held a gate. Everyone aboard has written down who they think ought to have had their place.`;
      if (isAlive("lena")) t += `\n\nLena's handwriting goes down the whole of one margin. It's a long list, and she knew exactly where to stop.`;
      if (isAlive("tomas")) t += `\n\nTomas has written the whole of an hour's shift at a loading dock.`;
      if (isAlive("vess")) t += `\n\nVess has written "N/A (born aboard)", and then, underneath, "Sorry."`;
      t += `\n\nThere's no more room. The last name goes up the side.

"I only meant to have the two of them on it," says Elias. He doesn't sound sorry. He has a second sheet of paper in his hand, and he's looking at you to see whether he's allowed.`;
      return t;
    },
    choices: [
      { text: "Hold it straight while he pins it up.", next: "later_back", effects: { cohesion: 5 }, flag: { file_late: "sheet" }, lean: { living: 1 }, trust: { elias: 5 },
        reply: `It's full by the end of the week. So is the next one. People stop there on their way to supper, and one will ask another, "Who's that?", and be told.` },
      { text: "\"Then we'd better say them. One a night, at the table.\"", next: "later_back", effects: { cohesion: 4 }, flag: { file_late: "said" }, trust: { tomas: 5, sela: 5, amara: 3 },
        reply: `Whoever wrote it down has to say who it was. It can be as short as they like. The first night it's four words long. Then somebody passes the bread, and nobody hurries.` },
      { text: "Take the pencil. Write down who should have had yours.", next: "later_back", effects: { cohesion: 4 }, flag: { file_late: "yours" }, trust: { elias: 8, lena: 3 },
        reply: [{ who: "elias", text: `You write a name. It isn't one of the two at the top. It takes you a while, and the pencil breaks. Elias reads it, and he looks at you, and he doesn't ask. "Right," he says. He gives you his pencil.` }] }
    ]
  },

  // PRE: file_end "post", Elias living, before sun_payoff | WRITES: file_late by choice | DEATH: none
  // IMAGE: REUSE images/quiet_elias.jpg
  file_drawer: {
    image: "images/quiet_elias.jpg",
    onEnter: () => { if (!isAlive("elias")) return "later_back"; },
    text: `At 2200 you go up to the rail to ask Elias about a hatch. The drawer is open, and he has the page out.

He doesn't put it away. He finishes reading it first. It has five lines on it, and he reads it as if it had just been handed to him.

"Start of every watch," he says. "Both names. Then yours. Then I check the doors."

You ask him how long he has been doing that.

"Since the pad." He folds it along the same fold. It's nearly through. "I thought that spending it would be the end of it. I thought, once everybody knew." He looks at the drawer. "It's the same page."

He holds it over the drawer, and doesn't let go of it.

"I don't know what else you do with one of these," says Elias. "I never asked anybody. You're the only other person who'd know."`,
    choices: [
      { text: "Read it out with him.", next: "later_back", effects: { cohesion: 2 }, flag: { file_late: "read" }, affinity: { elias: 8 }, trust: { elias: 5 },
        reply: [{ who: "elias", text: `You read one and he reads the other. It takes about as long as it takes to say good evening. "Right," says Elias. He puts it in the drawer. "What was it about the hatch?"` }] },
      { text: "\"You know it by heart. Burn it.\"", next: "later_back", effects: { cohesion: 1 }, flag: { file_late: "burned" }, trust: { elias: 6 },
        reply: [{ who: "elias", text: `He has a lighter. Of course he has. He holds the page by one corner, until he can't, and it goes up quickly, because it has been handled so much. Then he says both names, to the empty rail, from memory. He waits. "Still there," says Elias. He sounds relieved.` }] },
      { text: "\"Pass it on. Whoever has the rail has the page.\"", next: "later_back", effects: { cohesion: 4, integrity: -1 }, flag: { file_late: "passed" }, lean: { living: 1 }, trust: { elias: 2, sela: 4 },
        reply: [{ who: "elias", text: `He doesn't like it. He writes it into the watch orders himself, between the pressure check and the lamps. The first morning, he hangs about in the corridor until the relief has read it. "They did it properly," he tells you. "They said it slower than me."` }] }
    ]
  },

  // PRE: file_end "back", Elias living, before sun_payoff | WRITES: file_late by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  file_row: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => { if (!isAlive("elias")) return "later_back"; },
    text: () => {
      let t = `Row B has a heater. Row D has you.

You picked it, so you sleep in it. The first night there's ice on the inside of the hatch. On the second night you wake up at three, warm, and it takes you some time to work out why. Somebody has put another blanket on you. It has "Property of Row B" on it.

On the third night there's somebody in the next bunk.`;
      const feet = {
        mira: `It's Mira. "Two bodies in a closed row raise it by three degrees," she says, with her eyes shut. "I'm here as a heater."`,
        amara: `It's Amara, in a hat. "I'm not here for you," she says. "It's lovely and quiet, that's all, and I can hear myself shiver."`,
        tomas: `It's Tomas. He has brought a hot stone wrapped in a towel, and he pushes it across to your side with his foot without saying a word.`,
        sela: `It's Sela. "I was told that this was the cold row," she says. "I thought that I would come and see who was in it."`,
        lena: `It's Lena. "I'm dying anyway," she says cheerfully. "I might as well do it where there's room to stretch out."`,
        jiro: `It's Jiro. "It's warmer than the blister," he says. He has the only smug expression you have ever seen on him.`,
        vess: `It's Vess. "I like it at four degrees," she says. "It's what a room's supposed to be." She's asleep before you can answer.`
      };
      const who = Object.keys(feet).find(isAlive);
      if (who) t += ` ${feet[who]}`;
      t += `

By the end of the week row B is half empty, and nobody has given an order about it.

Elias comes to look. He stands at the end of the row with his torch pointed at the floor, counting feet.

"I did all that," he says, "so that somebody would be warm."`;
      return t;
    },
    choices: [
      { text: "\"All right. Everybody into row B. I'm coming too.\"", next: "later_back", effects: { cohesion: 5 }, flag: { file_late: "moved" }, trust: { elias: 4 },
        reply: [`There aren't enough bunks for it. There are elbows. Somebody snores, and everybody knows who, and nobody will say.`, { who: "elias", text: `Elias sleeps across the hatch, sitting up. "Draft," he says, when you ask him. There is no draft. He's stopping it from getting to anyone.` }] },
      { text: "\"Then get in. There's a bunk by the door.\"", next: "later_back", effects: { cohesion: 4, integrity: -1 }, flag: { file_late: "stayed" }, affinity: { elias: 8 },
        reply: [{ who: "elias", text: `He looks at the bunk. He takes off his boots and puts them side by side. "One night," says Elias. That was a week ago. He's very good at being cold. He says there's a method, and he won't tell anybody what it is.` }] },
      { text: "\"Show me the heater. There must be something we can take apart.\"", next: "later_back", effects: { supplies: -2, integrity: 2 }, flag: { file_late: "fixed" }, trust: { elias: 6, mira: 3 },
        reply: [{ who: "elias", text: `You do it on the floor of row D, the two of you, with a hair dryer and the element out of a kettle. It takes most of the night. It works, and it smells of burning hair. "One of us should've thought of that a week ago," Elias says. He gives it a small pat. "Probably both."` }] }
    ]
  }
});
