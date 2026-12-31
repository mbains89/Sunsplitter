// Sunsplitter — scenes-85.js
// SUN-CREW-LIVES-04 (L-069): five more stories for the pool a run draws from, so that three in a row share none.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stripe, stripe_left, stripe_late, spoon, spoon_left, spoon_late (this file);
//   phrases, phrases_late, phrases_left, sill, sill_late, sill_left, minutes, minutes_late (src/scenes-86.js)
// SPINE: moments in LIVES_BEATS, drawn and played as in scenes-81.js.
//   stripe    Elias and Sela   before time_pass; then the lower ring door, or her circle on a wall
//   spoon     Amara and Mira   before time_pass, if neither is with the Commander; then a noise complaint, or a last call
//   phrases   Amara and Vess   before one of the three calls; then late
//   sill      Tomas and Jiro   before vess_signal or one of the calls; then late
//   minutes   those of Tomas, Jiro and Vess who are aboard, two at least   before one of the calls; then late
// STATE WRITES: one flag when each story opens and one when it is answered; declared integrity, cohesion and supplies;
//   trust and affinity.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: as in scenes-81.js. The dead are quoted from paper, or by someone who heard them.
// CANON: Elias asks for the lower ring to be vented in every run (crisis). Amara and Mira are adults, and what they have
//   shuts nobody out: romanceOpen is not touched. Tomas holds Rourke's death against Jiro until pair_grudge_settle.
// IMAGE: REUSE elias.jpg, corridor_variant_2.jpg, hydroponics.jpg, mira.jpg.
//   Wanted: Elias on his knees at a bulkhead with a hazard tin and a very small brush; a warming cabinet in the growing
//   bay with two pairs of boots outside it; a wooden spoon stuck through a fan guard.
// ═════════════════════════════════════════════════════════════════

Object.assign(LIVES_BEATS, {
  stripe: { cast: ["elias", "sela"], due: id => id === "time_pass" && livesHas("stripe") && !state.flags.stripe },
  stripe_left: { cast: ["elias"], due: id => id === "vault_sacrifice" && !!state.flags.stripe && !state.flags.stripe_end && !isAlive("sela") },
  stripe_late: { cast: ["elias", "sela"], due: id => id === "course_open" && !!state.flags.stripe && !state.flags.stripe_end },
  spoon: { cast: ["amara", "mira"], due: id => id === "time_pass" && livesHas("spoon") && !state.flags.spoon && !state.romance.amara && !state.romance.mira },
  spoon_left: { cast: ["mira"], due: id => id === "vault_sacrifice" && !!state.flags.spoon && !state.flags.spoon_end && !isAlive("amara") },
  spoon_late: { cast: ["amara", "mira"], due: id => id === "course_open" && !!state.flags.spoon && !state.flags.spoon_end && !state.romance.amara && !state.romance.mira }
});

// ─── The endings. Text only. ───

function livesStripeEnding() {
  const f = state.flags, elias = isAlive("elias"), sela = isAlive("sela");
  if (!f.stripe) return "";
  // sun_payoff, the last order about the circles, took these down as well.
  if (f.sun_doctrine === "scrubbed" && elias && ["both", "his", "held", "again"].includes(f.stripe_end)) return {
    both: `The door to the lower ring has a stripe across it. The circle round the stripe was scrubbed with the rest. In the right light you can still see it.`,
    his: `The circle on the lower ring door was scrubbed with the rest. It wasn't quite round. Elias won't talk about it. Sela has asked him for another one, somewhere that nobody will look.`
  }[f.stripe_end] || `There was a yellow circle at the end of the corridor. It was scrubbed with the rest. Every so often there's wet paint there at six in the morning. Elias says that it's maintenance.`;
  if (elias && sela) return {
    both: `The door to the lower ring has a stripe across it and a circle round the stripe. Nobody has ever opened it, and nobody walks past it quickly.`,
    steel: `There is one bare steel door on the ship. Two people touch it when they go by. They have never discussed it with each other.`,
    his: `The circle on the lower ring door isn't quite round. Elias won't talk about it. Sela has asked him for another one.`
  }[f.stripe_end] || "";
  if (elias) return {
    held: `There is a yellow circle at the end of the corridor that never flakes. Elias says that it's maintenance.`,
    again: `There is a yellow circle at the end of the corridor that never flakes. It has been done over so many times that you can feel the edge of it in the dark.`,
    fade: `Elias keeps the hazard paint locked up with the weapons. The circles have mostly gone. He walks round where they were.`
  }[f.stripe_end] || "";
  if (sela) return `Sela has taken over the hazard paint. Her stripes are very straight. She says that Elias would have sent them back.`;
  return "";
}

function livesSpoonEnding() {
  const f = state.flags, amara = isAlive("amara"), mira = isAlive("mira");
  if (!f.spoon) return "";
  if (amara && mira) return {
    quiet: `The warming cabinet in the growing bay has had thirty-one service calls. Mira logs every one. Under "cause" she has started to write "spoon".`,
    cough: `There is a bell on the hatch of the growing bay. Nobody admits to putting it there. Everybody rings it.`,
    sign: `There is a sign that hangs on the warming cabinet some evenings. It says DO NOT OPEN, HOT WORK. Mira made it. She doesn't see why it's funny.`
  }[f.spoon_end] || "";
  if (mira) return {
    beans: `Mira eats her lunch in the growing bay. She has never said why, and the fan runs beautifully.`,
    spoon: `The fan in the growing bay breaks down every ninth day. There is a wooden spoon in it. Mira takes her time over the repair.`,
    closed: `There is a wooden spoon in Mira's toolbox, in the clip where the torque wrench goes.`
  }[f.spoon_end] || "";
  if (amara) return `The fan in the growing bay still has a dent in it, from a spoon. Amara won't have it changed.`;
  return "";
}

// Amara and Mira are together: half_second (src/scenes-82.js) leaves Mira alone then, and livesHas draws another story for it.
function spoonTogether() {
  const f = state.flags;
  return isAlive("amara") && isAlive("mira") && (["told", "stay"].includes(f.spoon) || ["quiet", "cough", "sign"].includes(f.spoon_end));
}

// What Remains: one sentence on the person it belongs to. Text only.
function livesPoolRemains(who) {
  const f = state.flags;
  if (who === "elias" && f.stripe) return f.stripe_end === "his" ? ` He painted one circle, and it wasn't round, and he was asked for another.` : ` He owned one tin of yellow paint, and he painted stripes with it.`;
  if (who === "sela" && f.stripe) return ` She once prayed for nine minutes at a hazard stripe, because she thought that somebody had tried.`;
  if (who === "mira" && f.spoon) return ` She was called out eleven times to a fan with nothing wrong with it, and she went eleven times.`;
  if (who === "amara" && f.spoon) return ` She broke a perfectly good fan with a spoon, every time she wanted company.`;
  if (who === "amara" && f.phrases) return ` She taught Vess eleven polite greetings, and not one of them was polite.`;
  if (who === "vess" && f.phrases) return ` She knew what every one of the greetings meant. She went on using them because people smiled.`;
  if (who === "vess" && f.minutes) return ` She kept the minutes of a club for people who had been left by themselves.`;
  if (who === "jiro" && f.sill) return ` He moved his bunk up against a door, eleven centimeters at a time, and told nobody.`;
  if (who === "tomas" && f.sill) return ` He slept in a corridor, up against the door of a man he wasn't speaking to.`;
  return "";
}

registerScenes({

  // ═══ Elias and Sela ═══════════════════════════════════════════════

  // PRE: before time_pass, both living | WRITES: stripe by choice | DEATH: none | IMAGE: REUSE images/elias.jpg
  stripe: {
    image: "images/elias.jpg",
    onEnter: () => { if (!livesCast("stripe")) return "lives_back"; },
    text: () => `Elias has a tin of yellow paint in one hand. It says HAZARD on the side. He puts it down in front of you as if it were evidence.

"Four bad doors on this deck," he says. "I marked them. A stripe across the handle. It means keep off."

"I have seen them," says Sela. She has come in behind him. She has yellow on her own fingers, out of a different pot.

"She's been praying at one," says Elias.

"I thought that somebody had tried," says Sela. "It was very crooked. I was touched. I stood there for nine minutes."

"It's got a seal like a wet biscuit."

"It did hum," says Sela.${isAlive("amara") ? `

"And yesterday I found Amara," says Elias, "with her forehead on it."` : ``}

He looks at the tin, and at Sela's fingers, and at you. You can see that he has been turning this over for some time.

"It's the same yellow," says Elias. "One of us has got to change."

"There is only one color that it can be," says Sela. "It is the sun."

"There's only one tin," says Elias.`,
    choices: [
      { text: "\"His are stripes. Hers are circles. Everybody can learn that.\"", next: "lives_back", effects: { cohesion: 2, integrity: -1 }, flag: { stripe: "shapes" }, trust: { sela: 3 },
        reply: [{ who: "elias", text: `Elias puts up a notice, with a drawing of each. By the evening somebody has written on it, "Which one do I pray to?" Underneath, in square capitals, it says NEITHER. Underneath that, very neatly, it says "The round one."` }] },
      { text: "\"The doors are his, Sela. Paint somewhere else.\"", next: "lives_back", effects: { integrity: 3, cohesion: -2 }, flag: { stripe: "doors" }, trust: { elias: 4, sela: -3 },
        reply: [{ who: "sela", text: `"Very well," says Sela. "I will use only the walls that are safe. Elias, please tell me which they are."` }, { who: "elias", text: `Elias opens his mouth, and thinks about it. It's a much shorter list than either of them would like.` }] },
      { text: "\"Give her the tin, Elias. She can mark the bad doors.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { stripe: "tin" }, affinity: { sela: 3 }, trust: { elias: -2 },
        reply: [{ who: "sela", text: `She does all four in an afternoon. Each of them is a circle with a line through it. "It is a sun that you cannot get to," says Sela.` }, { who: "elias", text: `Elias stands in front of one for quite a while. "That's clear," he says. He sounds put out.` }] }
    ]
  },

  // PRE: Sela dead, Elias living | WRITES: stripe_end by choice | DEATH: none
  // IMAGE: REUSE images/elias.jpg
  stripe_left: {
    image: "images/elias.jpg",
    onEnter: () => { if (!livesCast("stripe_left") || isAlive("sela")) return "lives_back"; },
    text: () => `Elias is on his knees at the end of the corridor, at two in the morning, with the tin open next to him. He has a brush in his hand that's meant for cleaning a pistol.

He hears your boots. He doesn't get up.

"It was flaking," he says.

It's one of Sela's. It's the big one, where she used to stand. He has gone about a third of the way round. He is a man who paints stripes. You can see where hers stops and his starts.

"Somebody might lean on it," says Elias. "If the paint's gone, they won't know."

"What's behind it, Elias?"

He looks at the wall. He's responsible for every bad door on the ship. He has the list by heart.

"Nothing," he says. "It's a good wall."

${{ shapes: `The notice is still up, over his head. Someone has crossed out NEITHER.`, doors: `"She asked me which ones were safe," says Elias. "I said this one."`, tin: `The tin is almost empty. She was generous with it.` }[state.flags.stripe] || `The tin is almost empty.`} He loads the brush again, and wipes off nearly all of it, and leans in until his nose is a hand's width from the steel. He's holding his breath.`,
    choices: [
      { text: "Hold the tin for him.", next: "lives_back", effects: { cohesion: 2 }, flag: { stripe_end: "held" }, affinity: { elias: 4 },
        reply: [`It takes until a quarter past three. Neither of you says anything that matters.`, { who: "elias", text: `"Left a bit," you say, once. "Yes," says Elias. It's the first time he has ever taken a correction without asking for the reason.` }] },
      { text: "\"It's crooked.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { stripe_end: "again" }, trust: { elias: 5 },
        reply: [{ who: "elias", text: `He sits back on his heels and looks. "It is," says Elias. He wipes the whole of his third off with his sleeve, and starts again. When you go past at six he's still there, and it's round.` }] },
      { text: "\"Let it fade, Elias. We'll need the paint.\"", next: "lives_back", effects: { integrity: 2, cohesion: -1 }, flag: { stripe_end: "fade" }, trust: { elias: -3 },
        reply: [{ who: "elias", text: `"Commander," says Elias. He presses the lid back on with his thumbs, all the way round. In the morning you see that he finished the third he was on. It stops exactly where he'd got to.` }] }
    ]
  },

  // PRE: both living, after the first rescue | WRITES: stripe_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  stripe_late: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { if (!livesCast("stripe_late")) return "lives_back"; },
    text: () => `The door to the lower ring won't be opened again. Elias has put a stripe on it. That was the same night.

This morning there is a circle on top of the stripe.

They're both there when you come. They're standing side by side in front of it, like two people looking at a picture.

"That's a hazard," says Elias. "It's the worst door on the ship. There's nothing on the other side."

"I was on the other side," says Sela.

He doesn't answer.

"I sat against it for a long time," she says. "I could hear you through it. You asked for it to be vented. I have thought about what color that is, and I think that you are right, and it is yours. It is a hazard." She puts her head a little on one side. "It is also the place where I did not die. I would like to be able to say so. It is the same door."

"I'd ask again," says Elias.

"I know that you would. I am not painting it at you."

Elias looks at the circle. He looks at it the way he looks at a lock.

"It's covering my stripe," he says. His voice isn't quite right.`,
    choices: [
      { text: "\"Then leave both. A stripe, and a circle round it.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { stripe_end: "both" }, affinity: { elias: 2, sela: 2 },
        reply: [{ who: "sela", text: `Sela goes round the outside. Elias does the stripe again, on top. They have to take turns with the one brush.` }, { who: "elias", text: `"Mind your sleeve," says Elias.` }] },
      { text: "\"Scrub it down to the steel. Both of you.\"", next: "lives_back", effects: { integrity: 2, cohesion: -1 }, flag: { stripe_end: "steel" }, trust: { elias: 2, sela: -2 },
        reply: [`It takes them an hour, with one bucket. When it's done, there's nothing on it at all. It's the cleanest door on the ship, and you can tell from thirty meters away that something happened there.`] },
      { text: "Hand Elias the brush. \"You do the circle.\"", next: "lives_back", effects: { cohesion: 2, integrity: -1 }, flag: { stripe_end: "his" }, trust: { sela: 5 },
        reply: [{ who: "elias", text: `He does it in one go, very fast, like a man pulling out a splinter. It's the shape of an egg. "It's not round," says Elias.` }, { who: "sela", text: `"No," says Sela. She looks at it for all nine minutes. "It is the best one on the ship."` }] }
    ]
  },

  // ═══ Amara and Mira ═══════════════════════════════════════════════

  // PRE: before time_pass, both living, neither with the Commander | WRITES: spoon by choice | DEATH: none
  // IMAGE: REUSE images/mira.jpg
  spoon: {
    image: "images/mira.jpg",
    onEnter: () => { if (!livesCast("spoon")) return "lives_back"; },
    text: `"I'd like a second opinion on a fault," says Mira.

She has a list. It's the warming cabinet in the growing bay. The fan stops. Amara calls it in, Mira goes, and the fan is running again within four minutes. This has happened eleven times in nine days.

"I can't reproduce it," says Mira. "It only stops when I'm not there. I've stayed for an hour, to watch it. It ran perfectly. I've stayed for two hours."

You ask her what Amara does while all this is going on.

"She makes tea," says Mira. "She sits on the bench and asks me questions. She wanted to know if I was warm enough. Then she wanted to know if I was too warm. She says that I've got the forearms of a much worse woman." She frowns at the list. "I don't know what that means. I wrote it down, in case it was relevant."

Behind her, in the hatch, is Amara. She has come in quietly with a tray of seedlings. She has heard that last part, and she has shut her eyes.

"On Tuesday she held the lamp for me," says Mira. "She held it very badly. She kept looking at me and not at the fan." She turns over the page. "I've replaced the motor, the switch and the cable. I think it must be something in the bay."

Over the tray, with her eyes still closed, Amara nods.

There is a wooden spoon sticking out of her apron pocket. The end of it has been chewed up by something with blades.`,
    choices: [
      { text: "\"Mira. She's breaking it so that you'll come.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { spoon: "told" }, affinity: { mira: 2, amara: 3 },
        reply: [{ who: "mira", text: `Mira thinks this through. "That's very inefficient," she says. "She could have asked." She turns round, and there is Amara. "You could have asked," says Mira.` }, { who: "amara", text: `"I'm asking," says Amara. She has gone scarlet. She's still holding the seedlings.` }, `The log for the twelfth call reads: Fault found. On site for three hours. Will need to be looked at regularly.`] },
      { text: "\"Stay until it stops, then. All night, if you have to.\"", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { spoon: "stay" }, trust: { mira: 3, amara: 4 },
        reply: [{ who: "mira", text: `In the morning Mira comes to report. She has done up her overalls one button out, all the way down. "It was a spoon," she says. "I found it at about one o'clock."` }, `It's half past seven. You ask her what she did after one o'clock.`, { who: "mira", text: `"I asked her what it was for," says Mira. Slowly, from the collar up, she goes pink. "She was very thorough."` }] },
      { text: "\"Give me the spoon, Amara. I need Mira on the hull.\"", next: "lives_back", effects: { integrity: 3, cohesion: -2 }, flag: { spoon: "stopped" }, trust: { amara: -4 },
        reply: [{ who: "amara", text: `Amara puts down the tray, and hands it over. "There's your fault," she says.` }, { who: "mira", text: `Mira looks at the spoon. She looks at the end of it, and at Amara, and back at the eleven lines on her list. You can see it arrive. "Oh," says Mira, very quietly. She folds the list up small.` }] }
    ]
  },

  // PRE: Amara dead, Mira living | WRITES: spoon_end by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg
  spoon_left: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("spoon_left") || isAlive("amara")) return "lives_back"; },
    text: () => `There is a service call on the board, from the growing bay. The warming cabinet. The fan has stopped.

It's the panel that sent it, not a person. The panel does that after an hour. You go down anyway, and Mira has got there first. She's sitting on the bench. The fan is running.

"It really was broken this time," says Mira. "It was the bearing. I had the part with me. It took four minutes."

She doesn't get up. There are two cups on the bench, and she has turned one of them over to keep the dust out.

"It always took four minutes," she says. "I knew about the spoon. I found it on the third call. I put it back where it was."

You tell her that she came to you for a second opinion.

"Yes," says Mira. "I didn't know what I was supposed to do about it. I thought you might tell me." She looks at the fan. "${{
      told: `And you did tell me. I'm glad that you did. I had all the days after that. I've logged them as maintenance.`,
      stay: `And you told me to stay all night. So I had all the days after that. I've logged them as maintenance.`,
      stopped: `And you took the spoon away, and she didn't call again. I kept waiting for it to break. I could have gone down there with nothing wrong. I didn't think of that until now.`
    }[state.flags.spoon] || `I should have said something on the third call.`}"

The fan turns. It doesn't make any noise at all.`,
    get choices() { return [
      { text: "Turn the other cup up. Sit down with her.", next: "lives_back", effects: { cohesion: 2 }, flag: { spoon_end: "beans" }, affinity: { mira: 4 },
        reply: [{ who: "mira", text: `You drink your tea among the beans. "She'd ask me something now," says Mira. You ask her if she's warm enough. "Yes," she says. She has to put the cup down. "Thank you. That was the one."` }] },
      { text: state.flags.spoon === "stopped" ? "\"The spoon's in my desk. Put it back in the fan.\"" : "\"The spoon's still in that apron. Put it back in the fan.\"", next: "lives_back", effects: { cohesion: 1, integrity: -1 }, flag: { spoon_end: "spoon" }, trust: { mira: 5 },
        reply: [{ who: "mira", text: `"That would be deliberate damage," says Mira. She goes and gets it. She knows just where it goes. The fan stops with a clunk that you feel in your teeth, and for the first time in days her shoulders come down.` }] },
      { text: "\"Close the call, Mira.\"", next: "lives_back", effects: { integrity: 2 }, flag: { spoon_end: "closed" },
        reply: [{ who: "mira", text: `She closes it. She reads out what she's writing. "Cause: wear. Time on site." She looks at the clock. She has been there since four in the morning. "Four minutes," says Mira.` }] }
    ]; }
  },

  // PRE: both living, after the first rescue, neither with the Commander | WRITES: spoon_end by choice | DEATH: none
  // Two adults, both willing. IMAGE: REUSE images/hydroponics.jpg (people-free)
  spoon_late: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("spoon_late")) return "lives_back"; },
    text: () => `There has been a noise complaint about the growing bay. "Rhythmic," it says. "Possibly a pump."

${state.flags.spoon === "stopped" ? `You took away the spoon. It seems that they've found something else to use.\n\n` : ``}The lights are down to night level, and it's hot. The warming cabinet has been left running with its door open. Outside it are two pairs of boots. One pair has been kicked off. The other has been put side by side, with the socks folded on top.

You've come too far round the beans before you understand what you're hearing.

Amara is on her back on a heap of sacking with her skirt up round her waist and one bare heel hooked over a pipe. She has her fist in her own mouth. Her other hand is wound into Mira's hair, and Mira's head is between her thighs, and is not hurrying.

The hand in the hair tightens. The heel starts to slip on the pipe. The noise that isn't a pump gets faster, and goes up, and then it stops.

"You said to tell you if anything changed," says Mira. It's rather muffled.

"Don't stop to report it!" says Amara.

"It was a change in the breathing. I thought you'd want to—"

"Mira. Love. I do want to. I've been wanting to for ten minutes. If you lift your head up one more time I'll put you out of the airlock."

"Understood," says Mira, and she goes back to work. She's a very good engineer. She has never in her life left a job when it was nearly done.

Neither of them has seen you.`,
    choices: [
      { text: "Go back round the beans, as quietly as you came.", next: "lives_back", effects: { cohesion: 3 }, flag: { spoon_end: "quiet" }, affinity: { amara: 2, mira: 2 },
        reply: [`You get as far as the hatch before the whole ship hears that the fault has been cleared.`, { who: "mira", text: `The report is on your desk by morning. "Noise in growing bay. Traced to source. Source is satisfied."` }] },
      { text: "Cough. \"There's been a complaint about a pump.\"", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { spoon_end: "cough" }, trust: { mira: 3 },
        reply: [{ who: "amara", text: `There is a crash, and some of the beans come down. "Tell them it's being seen to!" shouts Amara. She's laughing too much to be embarrassed.` }, { who: "mira", text: `Mira puts her head up over the sacking, with her hair on end. She wipes her chin. "It isn't a pump," she says. "I checked."` }] },
      { text: "Turn the hatch sign round to DO NOT ENTER, and shut it behind you.", next: "lives_back", effects: { cohesion: 2 }, flag: { spoon_end: "sign" }, trust: { amara: 4 },
        reply: [`There are eleven weeks' worth of beans in there that nobody can get at until ten the next morning.`, { who: "amara", text: `"That was good of you," says Amara, at breakfast. She's eating like somebody who has been digging a road. "The sign, I mean. She'd have gone on to the end whoever it was."` }] }
    ]
  }

});
