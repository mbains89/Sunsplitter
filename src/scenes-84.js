// Sunsplitter — scenes-84.js
// SUN-CREW-LIVES-03 (L-069): Mira and Vess, Jiro and Sela, Sela and Vess. The group declaration is in scenes-83.js.
// Strict scene shape only: text | choices | onEnter | image
// IMAGE: REUSE art_r2_observation_wreck.jpg, mira.jpg, vess.jpg, jiro.jpg, sela.jpg, quiet_sela.jpg, sun_drawing.jpg.
//   Wanted: Vess with one side of a headset, Mira with the other, and a rack of spools between them; strips of tape
//   on a corridor deck, each at a slightly different angle, with Jiro kneeling to lay the next one; Sela late for her
//   own ritual, hair down, one boot on.

Object.assign(LIVES_BEATS, {
  noise: { cast: ["mira", "vess"], due: id => CALL_SCENES.includes(id) && livesHas("noise") && isRecovered("vess") && !state.flags.noise },
  noise_late: { cast: ["mira", "vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.noise && !state.flags.noise_end },
  noise_left: { cast: ["vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.noise && !state.flags.noise_end && !isAlive("mira") },
  bearing: { cast: ["jiro", "sela"], due: id => ["act3_vault_face", "vess_signal"].includes(id) && livesHas("bearing") && isRecovered("jiro") && !state.flags.bearing },
  bearing_late: { cast: ["jiro", "sela"], due: id => LATE_WATCH.includes(id) && !!state.flags.bearing && !state.flags.bearing_end },
  bearing_left: { cast: ["sela"], due: id => LATE_WATCH.includes(id) && !!state.flags.bearing && !state.flags.bearing_end && !isAlive("jiro") },
  request: { cast: ["sela", "vess"], due: id => CALL_SCENES.includes(id) && livesHas("request") && isRecovered("vess") && !state.flags.request && !state.romance.sela && !state.romance.vess && requestMay() },
  request_late: { cast: ["sela", "vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.request && !state.flags.request_end && (!state.romance.sela && !state.romance.vess || shareAgreed("sela")) },
  request_left: { cast: ["sela"], due: id => LATE_WATCH.includes(id) && !!state.flags.request && !state.flags.request_end && !isAlive("vess") }
});

// Sela and Vess are together, whatever the form says.
function livesSelaVess() { return !!state.flags.request && isAlive("sela") && isAlive("vess"); }

// ─── The endings. Text only. ───

function livesNoiseEnding() {
  const f = state.flags;
  if (!f.noise || !isAlive("vess")) return "";
  if (isAlive("mira")) return {
    gave: `There is a spool in Vess's rack marked MIRA, ASLEEP. Mira has asked for it to be taken out. She has asked twice, and gone away without it.`,
    fair: `Mira cleans every recording on this ship now with Vess sitting next to her. They stop at each noise, and Vess says whether it's anybody.`,
    swap: f.noise === "back" ? `Vess has a spool of Mira, and a tap in her pocket that there was no place left for. She says that they're the same person.` : `Vess has a spool of Mira. Mira has a spool of a pencil, tapping. They are both kept in the same drawer.`
  }[f.noise_end] || "";
  return {
    whole: `Vess plays one spool of Mira on the first of the month. She plays all of it, with the coughing.`,
    drive: `Down in engineering a spool goes round and round next to the drive. Vess says that the drive runs better for it. The figures agree with her.`,
    shut: `There is a spool in Vess's rack marked MIRA, WORKING. It hasn't been played. Vess says she's saving it for when something breaks.`
  }[f.noise_end] || "";
}

function livesBearingEnding() {
  const f = state.flags;
  if (!f.bearing || !isAlive("sela")) return "";
  if (isAlive("jiro")) return {
    named: `There is a strip of tape on the deck every morning, pointing at the sun. Two people stand on it. One of them is still working out why.`,
    error: `There is a strip of tape on the deck every morning, pointing at the sun. Jiro has written the error on it, very small.`,
    taught: `Sela lays the tape herself now. Jiro checks it. He has not had to move it for some time, and he hasn't told her that he ever did.`
  }[f.bearing_end] || "";
  return {
    last: `The last of Jiro's tape is still on the deck. It points a little further from the sun every day. Sela stands on it.`,
    carried: `Sela takes the bearing herself every morning. She writes the error next to it, because that is how he did it.`,
    lifted: `Sela has Jiro's last strip of tape on the inside cover of her book. The rest of the deck is clean.`
  }[f.bearing_end] || "";
}

function livesRequestEnding() {
  const f = state.flags;
  if (!f.request || !isAlive("sela")) return "";
  if (isAlive("vess") && f.request === "denied" && f.request_end !== "joined") return { // the form stayed turned down
    started: `There is still a knock in the pipes after lights out. You say that it's the pumps. It says good night, twice, and then it knocks once more.`,
    quiet: `Sela has been late for yellow four times now. She has never explained it. Vess goes pink every time.`
  }[f.request_end] || "";
  if (isAlive("vess")) return {
    started: `There is a form in the ship's files that asks how long. In that box somebody has written "ongoing", and somebody else has corrected the handwriting.`,
    quiet: `Sela has been late for yellow four times now. She has never explained it. Vess goes pink every time.`,
    joined: `There is a form in the ship's files that asks how long. In that box somebody has written "ongoing"${f.request === "waved" ? `. Nobody has signed it. Nobody needs to.` : `, and the Commander has signed it.`}`
  }[f.request_end] || `Sela and Vess hold hands in the corridor now, very formally, as if one of them might be asked for papers.`;
  return {
    closed: `There is a form in the ship's files with one box filled in later than the others. It's in Sela's handwriting. It says how long.`,
    open: `There is a form in the ship's files that has never been closed. The Commander answers for it.`,
    hand: `There is a form in the ship's files with one box still empty. Sela says that she will do it tomorrow.`
  }[f.request_end] || "";
}

registerScenes({

  // ═══ Mira and Vess ════════════════════════════════════════════════

  // PRE: Vess aboard, Mira living, before one of the calls | WRITES: noise by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  noise: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!livesCast("noise")) return "lives_back"; },
    text: `Vess is sitting under the console in the relay bay with her knees up. She has a headset on, and there's no sound coming out of it. Mira is standing three feet away, holding a pair of pliers.

"I repaired it," says Mira. "I thought that it was a present."

It is one of Dawnbreak's spools. Vess plays it to get to sleep. It's an hour of the night watch from when she was nine, and nothing happens on it.

"There was a fault," says Mira. "I could hear it through the wall. A knock, every few seconds, not quite regular. I took it for a bearing. So I took the spool while she was on shift, and I found every one of them, and I cut them out by hand. It took me three nights. It's a very clean recording now."

"That was my mother," says Vess.

She says it to the pliers.

"She tapped," says Vess. "On watch. She had a pencil. She didn't know that she did it. I'd be in my bunk, and I could hear it down the corridor, and that's how I knew that she was—" She presses the headset against her ears with both hands. "It's very clean," she says. "Confirmed. There's nobody on it."

Mira has gone white.

"I don't throw away data," she says. "I've got the noise. I kept all of the noise. It's on a different spool."`,
    get choices() { return [
      { text: "\"Then put them back, Mira. Every one. In the right place.\"", next: "lives_back", effects: { cohesion: 2, integrity: -2 }, flag: { noise: "back" }, trust: { vess: 4 },
        reply: [{ who: "mira", text: `It takes her five nights. She does it with a razor blade and a lens, and Vess sits behind her with the headset and says "Earlier," or "Later," or "Yes." On the last night there is one tap left over. Vess keeps it in her pocket.` }] },
      { text: "\"Play her the other spool. The one with only the noise.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { noise: "taps" }, affinity: { vess: 3, mira: 2 },
        reply: [`It is an hour of somebody tapping a pencil, with everything else taken away.`, { who: "vess", text: `After a while Vess's head comes up. "That's not a noise," she says. "That's a tune." You can hear it, once you've been told. It has been slowed down by about a third by somebody who was tired. Vess hums the rest of it. "I never heard it," she says. "There was always a ship in the way."` }] },
      { text: "\"You don't mend what isn't yours, Mira. You ask.\"", next: "lives_back", effects: { cohesion: -1, integrity: 1 }, flag: { noise: "told" }, trust: { vess: 3, mira: -5 },
        reply: [{ who: "mira", text: `"Yes," says Mira. She puts the other spool down on the deck, about halfway between them, and goes. That night there is an entry in the engineering log, in with the machinery. Mira. Error. Assumed that it was broken.` }] }
    ]; }
  },

  // PRE: noise, both living, late | WRITES: noise_end by choice | DEATH: none | IMAGE: REUSE images/vess.jpg
  noise_late: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("noise_late")) return "lives_back"; },
    text: () => `Vess has a spool for Mira. She has put a label on it, and she's holding it behind her back. She has asked you to be there. She says that it's for the log.

"${{ back: `You put her back,`, taps: `You gave me the tune,`, told: `You left me the spool,` }[state.flags.noise] || `About the spool,`}" says Vess. "So I made you one. It's a trade. I don't know if you say anything first."

Mira puts it on. She holds one side of the headset, and Vess holds the other out to you.

There is a drive, a long way down, and under that there are pumps. And there's a sort of small, wet click, and then a long breath, and then another click.

"What is it?" says Mira. She's frowning. "There's a fault on it. It's at about eleven seconds."

"It's you," says Vess. "It's you at your console, asleep. You do that with your teeth. I had the recorder on the other side of the panel." She has started to go too fast. "I didn't clean it. I thought about cleaning it. I thought, no, that's the only bit that isn't the ship."

Mira listens to the whole of it. It's an hour long. Nobody moves.

"I didn't know that I made a noise," says Mira.`,
    get choices() { return [ // asked when it is drawn: the rack has a spool of this ship in it, or not
      { text: "\"It goes in the rack, with the others.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { noise_end: "gave" }, affinity: { mira: 2, vess: 2 },
        reply: [{ who: "vess", text: `${["voices", "ship", "private"].includes(state.flags.radio) ? `The rack is for what Dawnbreak sounded like. There's one spool of this ship in it, right at the end. Vess moves that one along to make room.` : `The rack is for what Dawnbreak sounded like. It has never had anybody else in it. Vess moves two of the spools along to make room.`}` }, { who: "mira", text: `"It'll need to be backed up," says Mira. Her voice isn't quite right. "I'm only saying."` }] },
      { text: "\"You recorded her asleep, Vess. Did you ask?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { noise_end: "fair" }, trust: { mira: 4 },
        reply: [{ who: "vess", text: `There is a short silence. "Negative," says Vess. She has gone red to the roots of her white hair.` }, { who: "mira", text: `"Then we're even," says Mira. She looks more cheerful than she has in weeks. "That's very good. I was going to have to think of something."` }] },
      { text: "Leave them the headset, and go.", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { noise_end: "swap" },
        reply: [`When you look back from the hatch they are sitting on the deck under the console, with a side each.`, { who: "mira", text: `"There," says Mira, "that one," and holds up a finger. "Yes," says Vess. "That's you."` }] }
    ]; }
  },

  // PRE: noise, Mira dead, Vess living, late | WRITES: noise_end by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  noise_left: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!livesCast("noise_left") || isAlive("mira")) return "lives_back"; },
    text: () => `Vess has asked you to come to the relay bay and authorize something. She's standing up straight, with her hands behind her.

"I made a recording," she says. "It was going to be a trade. ${{ back: `She put my mother back.`, taps: `She gave me the tune.`, told: `She left the spool on the deck for me.` }[state.flags.noise] || `For the spool.`} I had the recorder behind the panel in engineering, and I hadn't asked her. I was going to say so when I gave it to her."

She presses the key.

It is mostly the drive. Then there's a spanner being put down, and Mira's voice. She isn't speaking to anybody.

"Mira," says Mira. "Error. Tone with Vess, oh-nine-forty. Root cause, wanted her to like the spool. Corrective action." There's a long gap. The drive goes round. "Don't know yet," says Mira. "Leave it open."

Then she coughs, and picks up the spanner.

Vess stops it there.

"There's fifty minutes," she says. "She hums. She swears at a valve. There's a lot of noise on it. I could take the noise out. I know how it's done, I watched her." She is looking at a place on the wall just past your ear. "I don't want to do it wrong," says Vess. "Request guidance."`,
    choices: [
      { text: "\"Don't touch it. The noise is the good part.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { noise_end: "whole" }, trust: { vess: 5 },
        reply: [{ who: "vess", text: `"Confirmed," says Vess. "That's what I thought." She plays you the valve. It's extremely good swearing. By the end you're both sitting down.` }] },
      { text: "\"Take it down to engineering. Let the drive hear it.\"", next: "lives_back", effects: { cohesion: 1, integrity: 2 }, flag: { noise_end: "drive" }, affinity: { vess: 3 },
        reply: [{ who: "vess", text: `She sets it up next to the housing, on a loop. "That isn't procedure," says Vess. She listens to the drive for a bit, with her head on one side. "It's stopped doing the thing," she says. "It was doing a thing. It's stopped."` }] },
      { text: "\"Put it in the rack. You don't have to play it.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { noise_end: "shut" }, trust: { vess: 3 },
        reply: [{ who: "vess", text: `She writes the label. She does it in pencil. Then she taps the pencil on the edge of the rack, a few times, not quite regularly, and she hears herself do it.` }] }
    ]
  },

  // ═══ Jiro and Sela ════════════════════════════════════════════════

  // PRE: Jiro aboard, Sela living | WRITES: bearing by choice | DEATH: none | IMAGE: REUSE images/jiro.jpg
  bearing: {
    image: "images/jiro.jpg",
    onEnter: () => { if (!livesCast("bearing")) return "lives_back"; },
    text: () => `"I've found an error," says Jiro. "I don't know who to report it to."

He has asked you to come to the end of the corridor. You're standing where Sela stands every day, in front of the bulkhead with the yellow paint on it. He has a protractor.

"She told me what it's for," he says. "The nine minutes when the lights ${sunWhite() ? `used to be` : `are`} yellow. I asked. She said that you face the sun, and say who isn't here. I thought that was reasonable. So I worked it out." He turns you round by the shoulders. He turns you a long way. He tips your chin down, politely, with one finger. "That's the sun," says Jiro. "It's through the deck, and through the water tanks, and then a very long way, in a straight line. It's a hundred and sixty-one degrees from the wall."

You look at the deck.

"She has her back to it," says Jiro. "She's had her back to it since launch. She does it perfectly. She's never missed a day." He puts the protractor in his pocket, and takes it out again. "A kind number is a wrong number. I've always said that. I've said it to people when it was no use to them at all."

Down the corridor a hatch opens. That will be her. She is always early.

"I could say nothing," says Jiro. He sounds as if he's reading it off something. "I've never tried it."`,
    choices: [
      { text: "\"Tell her. She'd want the true one.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { bearing: "told" }, trust: { jiro: 3, sela: 3 },
        reply: [{ who: "sela", text: `Sela listens to all of it. She looks at the wall, and then down at the deck behind her. "Then I have had my back to it," she says. "That is how one leaves a house." She turns round, a hundred and sixty-one degrees, and Jiro corrects her elbow.` }] },
      { text: "\"Say nothing. Put a mark on the deck, and see if she asks.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { bearing: "marked" }, affinity: { jiro: 3 },
        reply: [`He lays one strip of yellow tape on the deck, dead straight, pointing at nothing you can see.`, { who: "sela", text: `Sela stops when she gets to it. She looks along it one way, and then the other. She looks at Jiro, who is studying a pipe. Then she stands on the end of it and turns round. "Thank you," she says, to the pipe.` }] },
      { text: "\"It isn't a navigation problem, Jiro. Leave her the wall.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { bearing: "kept" }, trust: { jiro: -2 },
        reply: [{ who: "jiro", text: `"Understood," says Jiro. He goes past Sela on his way out, and he stops. "Good afternoon," he says. You can see how much it costs him. He has written the number on his sleeve, and he pulls the sleeve down over it.` }] }
    ]
  },

  // PRE: bearing, both living, late | WRITES: bearing_end by choice | DEATH: none | IMAGE: REUSE images/sun_drawing.jpg
  bearing_late: {
    image: "images/sun_drawing.jpg",
    onEnter: () => { if (!livesCast("bearing_late")) return "lives_back"; },
    text: () => {
      let t = state.flags.bearing === "kept"
        ? `There is tape on the deck in front of the bulkhead. You told Jiro to leave it alone, and he did, for as long as he could.

"She asked me," says Jiro. "She asked me directly. She said, 'You look at the floor behind me every day, and you look sorry.' I had no answer to that which was both kind and correct."

"I have forgiven the Commander," says Sela. She has her back to the wall, and her face to the deck. "I would have preferred to be told. But I see that somebody thought about it."\n\n`
        : `There are eleven strips of tape on the deck in front of the bulkhead. They start in the same place, and each of them points in a very slightly different direction, like a fan.

"The ship turns," says Jiro. He's on his knees, laying the twelfth. "So the sun moves. She needs a new one every day. It's no trouble. I'm up."

"He is up at five," says Sela. "It is a great deal of trouble."\n\n`;
      t += `${sunWhite() ? `She stands on the tape. The lights stay white, and she begins anyway.` : `She stands on the tape, and the lights go yellow.`} She holds out her hand flat to the side, without looking. It's a while before Jiro understands that it's for him.

"I don't do this," says Jiro.

"I know that you do not."

"I don't think anybody hears it. I'd put the probability very low."

"It is not for them to hear," says Sela. "It is so that we know which way they are. I would have thought that you, of all people."

He gets up off his knees. He stands next to her, on the tape. He doesn't take her hand, but he puts his own out beside it, at the same angle.

"I had somebody on the pad," says Jiro. He has never mentioned it. "I've got the position. I never go near it."`;
      return t;
    },
    choices: [
      { text: "Go, and take everybody else in the corridor with you.", next: "lives_back", effects: { cohesion: 3 }, flag: { bearing_end: "named" }, affinity: { jiro: 3, sela: 3 },
        reply: [{ who: "jiro", text: `You don't hear the name. When he comes in to supper he sits down next to Sela, and eats, and after a while he says, to nobody, "It's a hundred and forty-nine today."` }] },
      { text: "\"What's the error on that position, Jiro?\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { bearing_end: "error" }, trust: { jiro: 6 },
        reply: [{ who: "jiro", text: `"About four meters," says Jiro. "I was holding her coat." He looks at the end of the tape. "It's the best fix I ever took," he says. "I'd give a good deal for a worse one."` }] },
      { text: "\"Teach Sela to take the bearing. Then you can both sleep.\"", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { bearing_end: "taught" }, trust: { sela: 4 },
        reply: [{ who: "sela", text: `She learns it in a week. Her first is out by eleven degrees. "That is somebody else's sun," says Sela, when he shows her. She says the names toward it anyway, so as not to waste it.` }] }
    ]
  },

  // PRE: bearing, Jiro dead, Sela living, late | WRITES: bearing_end by choice | DEATH: none
  // IMAGE: REUSE images/quiet_sela.jpg
  bearing_left: {
    image: "images/quiet_sela.jpg",
    onEnter: () => { if (!livesCast("bearing_left") || isAlive("jiro")) return "lives_back"; },
    text: () => `Sela is standing at the end of the corridor with her back to the wall. There is a strip of yellow tape on the deck, and she's on the end of it.

${{ told: `He laid a new one every morning, because the ship turns.`, marked: `He laid a new one every morning, because the ship turns. He never said that it was him.`, kept: `She asked him in the end, and he told her. After that he laid a new one every morning, because the ship turns.` }[state.flags.bearing] || `He laid a new one every morning, because the ship turns.`}

"This is the last one," says Sela. "It is six days old. It was correct when he put it there. It is wrong by a little more each day." She looks along it. "I have asked the console where the sun is. It gave me a number. I know how to read a number. I have not moved the tape."

${sunWhite() ? `It's a little after the hour.` : `The lights are yellow.`} She has said the names already. You heard the end of it from the hatch, and his was the last.

"If I move it, I will be facing the sun," she says. "If I do not move it, I will be facing where he."

She stops. That's all there is of it. She waits to see if there's going to be any more, and there isn't.`,
    choices: [
      { text: "\"Leave it where he put it.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { bearing_end: "last" }, affinity: { sela: 4 },
        reply: [{ who: "sela", text: `"It will be wrong," says Sela. "He would mind that a great deal." She thinks about him minding it. It's the first time in days that you've seen her smile.` }] },
      { text: "\"He'd want it right. Come on, show me how he did it.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { bearing_end: "carried" }, trust: { sela: 5 },
        reply: [{ who: "sela", text: `She has his protractor in her pocket. She has had it there for the whole six days. The new strip goes down next to the old one, and she writes the error beside it, in very small figures.` }] },
      { text: "Kneel down and lift the tape, carefully, all in one piece. Give it to her.", next: "lives_back", effects: { cohesion: 1 }, flag: { bearing_end: "lifted" }, affinity: { sela: 3 },
        reply: [{ who: "sela", text: `It comes up clean. She holds it by the ends, so that it won't stick to itself. "I know which way it is," says Sela, "without looking down." She shuts her eyes and turns, and stops. You check it later. She was four degrees out.` }] }
    ]
  },

  // ═══ Sela and Vess ════════════════════════════════════════════════

  // PRE: Vess aboard, Sela living, neither with the Commander, before one of the calls | WRITES: request by choice
  // DEATH: none | IMAGE: REUSE images/vess.jpg
  request: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("request")) return "lives_back"; },
    text: `Vess has brought you a form. She has made the form herself. She stands at attention in front of your desk while you read it.

REQUEST, PERSONNEL.
Requesting: Vess, comms.
Item: to hold hands with crew member.
Crew member: Sela.
Frequency: as available.
Duration: unknown.
Risk to ship: assessed. None found.
Crew member has been consulted. See attached.

The attached is one sentence on a separate sheet, in small neat handwriting. "I have considered this for eight days, and I should like it very much."

"There's no precedent," says Vess, over the top of your head. "I went through Dawnbreak's files. There were married people. They didn't file. I don't know how they started. I was fourteen, I didn't ask." You hear her swallow. "I'm aware that it isn't an emergency. I'm good at emergencies. I can come back."

She doesn't come back, because she doesn't go. A drop of sweat runs down the side of her nose. She lets it.

Outside your door you can see the edge of somebody's shoulder. It has been there the whole time, and it's standing very straight.`,
    choices: [
      { text: "Sign it. \"Approved.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { request: "signed" }, trust: { vess: 4, sela: 4 },
        reply: [{ who: "vess", text: `"Acknowledged," says Vess. She doesn't move. "Was there something else?" you ask her. "I don't know the next procedure," says Vess. You point at the door.` }, { who: "sela", text: `"I will show her," says Sela, from the corridor.` }] },
      { text: "\"You don't need me to sign this, Vess.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { request: "waved" }, affinity: { vess: 3, sela: 2 },
        reply: [{ who: "vess", text: `"Say again?" says Vess. You say it again. "Then who do I ask?" You tell her that she already has. She looks down at the attached sheet, and reads it as if it had just come in from a long way off. "Oh," says Vess. "That was the yes."` }] },
      { text: "\"Denied. I need your mind on the board.\"", next: "lives_back", effects: { integrity: 2, cohesion: -4 }, flag: { request: "denied" }, trust: { vess: -6, sela: -6 },
        reply: [{ who: "vess", text: `"Acknowledged," says Vess. She files it. She has a folder for it, and there is nothing else in the folder.` }, { who: "sela", text: `An hour later Sela puts her head round your door. "That was her request, Commander," she says. "I did not make one." Then she goes off down the corridor toward the relay bay.` }] }
    ]
  },

  // PRE: request, both living, late | WRITES: request_end by choice | DEATH: none
  // Two versions, by what you said. IMAGE: REUSE images/sun_drawing.jpg
  request_late: {
    image: "images/sun_drawing.jpg",
    onEnter: () => { if (!livesCast("request_late")) return "lives_back"; },
    text: () => state.flags.request === "denied"
      ? `There is a knock in the pipes. It comes on after lights out, and it goes on for about an hour. ${visibleLivingCrewCount() > 3 ? "People have complained. " : ""}You've traced it to the berths at one end and the relay bay at the other, and you have sat down on the deck in the middle with your ear against the pipe.

It isn't a fault. It's code. You did code, once. It comes back slowly.

ARE YOU WARM.

A long gap.

CONFIRMED. TWO BLANKETS. YOU.

THREE. I DO NOT REQUIRE THREE. I REQUIRE.

It stops. You find that you are holding on to the pipe. That isn't where Sela leaves a sentence.

SAY AGAIN, says the pipe, from the other end. SAY AGAIN. SAY AGAIN.

You turned down the form. It asked for leave to hold hands. They've kept to that. As far as you know, they haven't touched each other since.`
      : `Sela is late.

It has never happened before. ${sunWhite() ? `It's the hour, in the ordinary white light,` : `The deck lights have gone yellow,`} and there's nobody at the bulkhead.${[``, ` There's somebody in the corridor, pretending that they were only passing.`, ` There are two people in the corridor pretending that they were only passing.`][visibleLivingCrewCount() - 2] ?? ` There are three people in the corridor pretending that they were only passing.`}

Two minutes. Three.

Then a hatch bangs, and she comes round the corner. She isn't running, but she's walking the way that you would run. She has one boot on. Her hair is down, and there's a crease across her face, and she has Vess's shirt on, inside out, so that you can read the laundry number on the collar.

She gets to the wall and puts her hand on it. She's out of breath.

"I was," says Sela.

She stops. It's a very short sentence, for her, and it isn't finished. She looks at the wall. She has gone a deep, even red, all the way down into the shirt.

At the corner there's a second person, in a blanket, with her white hair standing straight up on one side. She is trying to look like a routine inspection.`,
    get choices() {
      if (state.flags.request === "denied") return [
        { text: "Tap it out yourself. GO AND TELL HER.", next: "lives_back", effects: { cohesion: 4, integrity: -1 }, flag: { request_end: "joined" }, trust: { sela: 6, vess: 6 },
          reply: [`Nothing, for as long as it takes two people to work out who else is on the pipe. Then there are bare feet on the deck, from both ends at once, going very fast.`, `In the morning the form is back on your desk. You sign it. It has a ring on it from somebody's cup.`] },
        { text: "Say nothing. In the morning, leave a third blanket outside the relay bay.", next: "lives_back", effects: { cohesion: 2, supplies: -1 }, flag: { request_end: "quiet" }, affinity: { vess: 3, sela: 3 },
          reply: [{ who: "vess", text: `The blanket is gone by breakfast. So is the knocking. "Report," you say to Vess. "Nothing to report," says Vess, much too fast, and she walks into the edge of the hatch.` }] },
        { text: visibleLivingCrewCount() > 3 ? "Leave them the pipe. Tell people it's the pumps." : "Leave them the pipe. It's only the pumps.", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { request_end: "started" },
          reply: [`You stay until they've finished. The last thing on the pipe is GOOD NIGHT, and then GOOD NIGHT, and then, after so long that you've got up to go, a single knock. It isn't code for anything.`] }
      ];
      return [
        { text: "Start it for her. Say the first name yourself.", next: "lives_back", effects: { cohesion: 3 }, flag: { request_end: "started" }, affinity: { sela: 4 },
          reply: [`You say Rourke, because that's the one you know.`, { who: "sela", text: `Sela gets her breath back somewhere around the third name. She does the rest in five minutes, and she doesn't drop a word. Then she turns round, in one boot, with great dignity. "Thank you," she says. "I was detained."` }] },
        { text: "Look at the ceiling until she's ready.", next: "lives_back", effects: { cohesion: 2 }, flag: { request_end: "quiet" }, trust: { sela: 4, vess: 3 },
          reply: [{ who: "vess", text: `${["You look", "Two people look", "Three people look"][visibleLivingCrewCount() - 2] || "Four people look"} at the ceiling. "Good ceiling," says Vess, from inside the blanket. She has been practicing jokes. It arrives about a second late, and it's perfect.` }] },
        { text: "\"Vess. You might as well come and stand with her.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { request_end: "joined" }, affinity: { vess: 4 },
          reply: [{ who: "vess", text: `Vess comes, holding the blanket shut with one hand. She puts the other one flat on the wall. Sela looks at it, and moves her own along until the little fingers are touching. "That's hand-holding," Vess tells you, over her shoulder. "I've got the paperwork."` }] }
      ];
    }
  },

  // PRE: request, Vess dead, Sela living, late | WRITES: request_end by choice | DEATH: none
  // IMAGE: REUSE images/sela.jpg
  request_left: {
    image: "images/sela.jpg",
    onEnter: () => { if (!livesCast("request_left") || isAlive("vess")) return "lives_back"; },
    text: () => `Sela has brought you a form. She puts it down on your desk, and turns it round so that it's the right way up for you.

You know it. REQUEST, PERSONNEL. To hold hands with crew member. ${state.flags.request === "denied" ? `You turned it down.` : state.flags.request === "signed" ? `That's your signature, at the bottom.` : `You told Vess that she didn't need you to sign it.`}

"There is one box that was not completed," says Sela.

It says: Duration. Next to it, in Vess's square capitals, is UNKNOWN.

"She was very particular about forms," says Sela. "She told me that a form which has not been closed is still open, and somebody has to answer for it. She closed all of Dawnbreak's. She did it at night, when she thought that I was asleep." She has a pen with her. "I can complete it now. I know how long."

She takes the cap off the pen, and then she stands there.

"I had believed that I would be good at this," says Sela. "It is what I am for."`,
    choices: [
      { text: "Pull out a chair for her. Hold the form steady.", next: "lives_back", effects: { cohesion: 2 }, flag: { request_end: "closed" }, affinity: { sela: 5 },
        reply: [{ who: "sela", text: `She writes it in days, and then in hours, and she shows you the working. It's a small number. Sela blows on the ink. "It is more than I had expected to be given," she says.` }] },
      { text: "\"Leave it open. I'll answer for it.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { request_end: "open" }, trust: { sela: 5 },
        reply: [{ who: "sela", text: `She looks at you for some time, and puts the cap back on the pen. Then she writes one word in the box after all, under UNKNOWN. She has written "Confirmed."` }] },
      { text: "Hold out your hand.", next: "lives_back", effects: { cohesion: 2 }, flag: { request_end: "hand" }, affinity: { sela: 4 },
        reply: [{ who: "sela", text: `She takes it. She has very cold fingers. She holds on as if it were a rail. "This is not covered," says Sela, "by the form." And after a while, "Thank you. I will do the box tomorrow."` }] }
    ]
  }

});
