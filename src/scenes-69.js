// Sunsplitter — scenes-69.js
// SUN-RESCUE-TROUBLE-01 (L-067): what goes wrong on the way to Tomas and on the way to Jiro, one thing each, drawn per run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: trouble_lamps, trouble_drums, trouble_refuse; trouble_quiet, trouble_live, trouble_page
// SPINE: troubleHandoff(id), called by showScene after courseHandoff, puts one of these in front of act2_tether_dock or
//   act3_reckoning_cut. Every way out goes to the scene it stands in front of, with its answer kept, so it comes once.
// PRECONDITIONS: a run with a drawn trouble (annex_trouble, blister_trouble); the man is neither aboard nor dead. A save
//   from before this plays the rescues as they were written.
// STATE WRITES: flags annex_end, blister_end by choice; declared supplies, integrity, cohesion and embryos; small lean.
// DEATH EXPOSURE: none, and nothing here can lose the man. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive.
//   Tomas speaks over a radio and Jiro through a window, both alive and not yet aboard.
// CANON ADDED, true only in runs that draw it: Tomas gives the garden its night; a hold of potatoes he could see and not
//   reach; a release handle between him and the racks; one missed correction; the blister's one window.
// IMAGE: REUSE of people-free plates, and tether_ride.jpg (a suited figure on the line, no face). No new art wanted.
// CHRONOLOGY: inside the two rescues, wherever this run has put them.
// ═════════════════════════════════════════════════════════════════

const RESCUE_TROUBLES = {
  annex: { who: "tomas", before: "act2_tether_dock", draws: { lamps: ["lights", "dark", "talk"], drums: ["netted", "passed", "one"], refuse: ["order", "cook", "knock"] } },
  blister: { who: "jiro", before: "act3_reckoning_cut", draws: { quiet: ["cut", "tapped", "air"], live: ["dark", "round", "vault"], page: ["waited", "cut", "wrote"] } },
  // SUN-VESS-ARRIVAL-01: its three scenes are in src/scenes-76.js
  collar: { who: "vess", before: "vess_boarding", draws: { word: ["guessed", "supper", "breach"], mike: ["private", "third", "everyone"], beacon: ["answered", "hers", "pulled"] } }
};

// Called with the event order at a new run. annex_was and blister_was are last run's, and are passed over.
function drawRescueTroubles() {
  for (const [place, trouble] of Object.entries(RESCUE_TROUBLES)) {
    state.flags[`${place}_trouble`] = drawnOrder(Object.keys(trouble.draws).filter(key => key !== state.flags[`${place}_was`])).split("-")[0];
  }
}
function troubleHandoff(id) {
  for (const [place, trouble] of Object.entries(RESCUE_TROUBLES)) {
    if (id !== trouble.before) continue;
    const drawn = state.flags[`${place}_trouble`];
    if (drawn && !state.flags[`${place}_end`] && !isRecovered(trouble.who) && !state.dead.includes(trouble.who)) return `trouble_${drawn}`;
  }
  return id;
}

// Who is out on the line: the crew key of a living rider, or null when the Commander rides it alone.
const tetherRider = () => ["elias", "mira", "sela"].find(who => state.flags[`tether_hand_${who}`] && isAlive(who)) || null;

const TROUBLE_REMEMBERED = {
  lamps: { lights: `Tomas says that he thought it was the sun. He only thought so for a second. He says it was a good second.`,
    dark: `Tomas still turns the lamps off by hand, a row at a time. He says goodnight to them. He has stopped checking whether anyone can hear.`,
    talk: `Tomas has never said how much he heard on the radio, that day on the line. Sometimes, at supper, he asks after somebody's sister.` },
  drums: { netted: `You ate his potatoes for a month. Tomas took the first one out of the pot himself. He'd been looking at it through a window for a long time.`,
    passed: `There are four hundred potatoes on their own way through the dark. Tomas likes to think that they'll get somewhere.`,
    one: `There's a potato on the shelf in the galley, next to the clock. It has a name. Tomas isn't allowed to cook it, and he has asked.` },
  refuse: { order: `Tomas has the handle from the annex. He keeps his coat on it.`,
    cook: `Tomas cooks on Thursdays. It isn't very good. Nobody has told him that the racks might have done better.`,
    knock: `Tomas always opens a door now before you've finished knocking.` },
  quiet: { cut: `The wall is still rough where you went through it in a hurry. Jiro puts his hand on it whenever he goes by.`,
    tapped: `Somebody aboard still can't do it properly. Four, a pause, four. Jiro corrects them every time, and every time he's pleased.`,
    air: `Jiro keeps a hand's length of the hose in his coat. He says that it was the best thing he'd ever breathed, and it tasted of feet.` },
  live: { round: `There's a tin with thirty-one screws in it by the spine hatch, labeled in three different hands. Jiro put the last one back.`,
    dark: `Now and then somebody turns off the lights in the long corridor, and people bring blankets. It started on the night that you cut Jiro out.`,
    vault: `There's a line in the vault log for the six hours that it paid for Jiro. He knows the figure. He has never rounded it.` },
  page: { waited: `The last page from the blister is on the bridge. THANK YOU, it says, and under that, how long you'd taken.`,
    cut: `The word that Jiro held up at the window has been framed. He says it was justified. He'd still like it taken down.`,
    wrote: `Jiro kept the page that you held up to the glass. He has corrected it. He won't say what was wrong with it.` },
  word: { guessed: `Every morning there's a new word on the galley board. Vess puts it up. Nobody has ever been asked for it.`,
    supper: `The word of the day is still "supper." Vess has never seen a reason to change it.`,
    breach: `Vess's first entry in your log is a breach of protocol, and it's yours. She has marked it "resolved."` },
  mike: { private: `Vess has a very good way of saying hello. Nobody has ever told her that they know how she came by it.`,
    third: `When Vess has something hard to say, she says it three times to the wall first. She asks you which one was the best.`,
    everyone: `There's no bowing on this ship. It's the only rule that everyone voted for.` },
  beacon: { answered: `Vess still talks in gaps. She'll wait for a noise to finish that nobody else can hear, and then she'll tell you what she wanted.`,
    hers: `The beacon's log has one last line, and it's a time, and the word "assisted." Vess has it on the wall over her bunk.`,
    pulled: `The beacon's cell runs the galley lights now. Vess says goodnight to it when she turns them off.` }
};
function troubleLines() {
  return Object.entries(RESCUE_TROUBLES).filter(([, trouble]) => isAlive(trouble.who))
    .map(([place]) => (TROUBLE_REMEMBERED[state.flags[`${place}_trouble`]] || {})[state.flags[`${place}_end`]]).filter(Boolean);
}
// One of them for the first quiet walk after the crises (spine_late), when the course map has left nothing to say there.
function troubleLateLine() {
  const f = state.flags;
  if (f.annex_end === "one") return `The potato is on the shelf in the galley, next to the clock. Somebody has given it a small paper hat.`;
  if (f.annex_end === "netted") return `The whole of the lower corridor smells of potatoes. Nobody has complained about it yet.`;
  if (f.blister_end === "wrote" && isAlive("jiro")) return `There's a comma drawn on the inside of the bridge window, where somebody has breathed on it. You know whose finger that was.`;
  if (f.blister_end === "dark") return `There are still blankets along the wall by the spine hatch, folded. Nobody has liked to put them away.`;
  if (f.collar_end === "supper" && isAlive("vess")) return `Somebody has chalked the word of the day outside the galley. It says SUPPER. It said that yesterday.`;
  if (f.collar_end === "everyone" && visibleLivingCrewCount() > 2) return `Two people pass each other at the far hatch, and stop, and say hello. They've both got a lot better at it.`;
  if (f.blister_end === "tapped") return `Somebody is practicing, a long way off, on a pipe. Four, a pause, four. They've nearly got it.`;
  return "";
}
function troubleEndingLine() { return troubleLines().join(" "); }

registerScenes({

  // PRE: troubleHandoff, annex_trouble = "lamps" | WRITES: annex_end by choice; declared integrity and cohesion | DEATH: none
  // IMAGE: REUSE images/tether_ride.jpg (one suited figure, no face)
  trouble_lamps: {
    image: "images/tether_ride.jpg",
    text: () => {
      const rider = tetherRider();
      const turned = state.flags.left_tomas === "turned"; // SUN-REVIEW-GPT-STORY-01: the racks went out while you watched, and one lamp stayed on
      let t = turned ? `Two hundred meters out, the last lamp goes off. It's the one by the hatch.

It doesn't flicker. It goes the way a lamp does when somebody has finished their page.` : `Two hundred meters out, the green light goes off.

It doesn't flicker. It goes from one end of the strip to the other, a row at a time, the way you'd do it if you were on your way to bed.`;
      t += `\n\n${{
        elias: `"Lights out," says Elias, on the line. He might be reporting a corridor. There's a pause. "I've got nothing to aim at."`,
        mira: `"I was steering by that," says Mira, on the line. You hear her tap something. "It isn't a power fault. A power fault wouldn't be so tidy."`,
        sela: `"It has gone," says Sela, on the line. "I told you what color it was. I am glad now that I did."`
      }[rider] || `You're on the line yourself, with your arms out in front of you, and there's nothing there anymore.`}`;
      if (isAlive("amara")) t += `\n\n${rider ? `Everybody looks at Amara. She has her hand over her mouth. It takes you a moment to see that she's laughing.` : `There's a noise on the radio. It takes you a moment to work out that it's Amara, and that she's laughing.`} ${turned ? `"He's away to bed himself," she says. "He put the plants down hours ago. He has no notion that there's anybody at the door."` : `"It's their night," she says. "They won't do a thing for you unless they get their dark. He has no notion that there's anybody at the door. He's after putting them to bed."`}`;
      else if (turned) t += `\n\nIt's a while before anybody thinks of it. He put the plants to bed hours ago. Now he has gone himself.`;
      else t += `\n\nIt's a while before anybody thinks of it. Plants need a night. Whoever is in there has just given them one.`;
      return t;
    },
    choices: [
      { text: "Every lamp on this side of the hull. All of them, at once.", next: "act2_tether_dock", effects: { integrity: -2, cohesion: 4 }, flag: { annex_end: "lights" },
        reply: [`Half of them blow. The other half light up four kilometers of nothing, with one small person hanging in the middle of it. Then one lamp comes back on in the strip, and there's a face up against the glass, with a hand over its eyes. Then they all come on.`] },
      { text: "Keep going. Do it by feel.", next: "act2_tether_dock", flag: { annex_end: "dark" },
        reply: [`It's done by hand, a meter at a time, in the pitch dark. At the end of it somebody knocks on a hatch. Nothing happens for so long that they knock again. Then the green comes on, all in a rush, as if it had been caught asleep.`] },
      { text: "Find his channel. Everybody talk until he hears.", next: "act2_tether_dock", effects: { supplies: -1, cohesion: 3 }, flag: { annex_end: "talk" }, lean: { living: 1 },
        reply: [`Nobody can think of what to say, so they say whatever there is. There's the soup, and somebody's sister, and the words of half a song. It goes on for nine minutes. In the middle of the sister, the lights come on.`] }
    ]
  },

  // PRE: troubleHandoff, annex_trouble = "drums" | WRITES: annex_end by choice; declared supplies, integrity, cohesion | DEATH: none
  // IMAGE: as above
  trouble_drums: {
    image: "images/tether_ride.jpg",
    text: () => {
      const rider = tetherRider();
      let t = `Something is coming the other way.

There's a lot of it. It has come out of a split in the annex's side, and it's spreading as it comes, small and dark and turning over.`;
      t += `\n\n${{
        elias: `"Contacts," says Elias, on the line. "Forty. No. Four hundred." You hear him catch one. There's quite a long silence. "It's a potato," he says.`,
        mira: `"Debris," says Mira, on the line. "About two hundred grams each. Irregular. They are..." She stops. Mira never stops in the middle of anything. "They're potatoes," she says.`,
        sela: `"I have one," says Sela, on the line. "It is a potato. It is quite a good one." She thinks about it. "There are more."`
      }[rider] || `You're out there by yourself, with your arm up in front of your face. One of them bumps against your chest and stops there. You look down at it. It's a potato.`}`;
      t += `\n\nThey're frozen as hard as stones. They go by in no hurry, on both sides of the line, like people leaving a church.`;
      if (isAlive("mira")) t += `\n\nMira has the plans up${rider === "mira" ? ` in her helmet` : ``}. "That's the cold hold," she says. "It lost its air in the breach. There's a window into it from the cabin, and there isn't a door." Nobody says anything. "So he could see them," says Mira.`;
      else t += `\n\nThe plans say that's the cold hold. It lost its air in the breach. There's a window into it from the cabin, and there isn't a door. He could see them, then. The whole time.`;
      return t;
    },
    choices: [
      { text: "Get a net out. We're having those.", next: "act2_tether_dock", effects: { supplies: 6, integrity: -3 }, flag: { annex_end: "netted" },
        reply: [`You get most of them. The rest get you. For ten minutes the hull sounds like somebody emptying a drawer down the stairs, and there are two new dents in the lock, both the same shape.`] },
      { text: "Let them go by. Go and get him.", next: "act2_tether_dock", flag: { annex_end: "passed" },
        reply: [`It takes them a while to pass. The last one is very small. It's a good way behind the others, and it's going as fast as it can.`] },
      { text: "Bring one. Only one.", next: "act2_tether_dock", effects: { supplies: -1, cohesion: 4 }, flag: { annex_end: "one" }, lean: { living: 1 },
        reply: [`It costs you a minute of drift, and the water to put that right. It comes back inside somebody's glove, to keep it warm. Nobody says who it's for.`] }
    ]
  },

  // PRE: troubleHandoff, annex_trouble = "refuse"; Tomas alive in the annex, on the radio | WRITES: annex_end by choice;
  //   declared supplies, integrity, cohesion | DEATH: none, whatever the answer | IMAGE: as above
  trouble_refuse: {
    image: "images/tether_ride.jpg",
    text: () => {
      const rider = tetherRider();
      let t = `There's a click on the radio, and somebody clears his throat. He hasn't done it for a long time, and it takes him two goes.

"Is that a person?" says the radio. "Don't answer. I'd only start talking." He breathes for a bit. "There's a release between the cabin and the garden. I've got my hand on it. You'd be pulling half the weight, if you left me off. You'd have all the green, and nobody eating it."`;
      t += `\n\n${{
        elias: `Elias has stopped on the line. "Commander," he says, "he's serious."`,
        mira: `"His figures are right," says Mira, on the line. She sounds furious about it. "I'd like that not to be the only thing anybody says."`,
        sela: `"He is asking us to be sensible," says Sela, on the line. "I do not think that we should be."`
      }[rider] || `You're on the line, with one glove round it, and he's talking in your ear. He doesn't know how close you are.`}`;
      if (isAlive("lena")) t += `\n\n${rider ? `Lena puts her hand over the microphone.` : `Lena has cut across him, on the other channel.`} "Hungry people get very reasonable," she says. "It's a symptom. Don't argue with it."`;
      if (isAlive("jiro")) t += `\n\n${rider ? `Jiro has turned away from the plot.` : `Then it's Jiro, on the same channel.`} He was the one behind a wall not long ago. "Say something to him," he says. "It doesn't matter what it is."`;
      return t;
    },
    choices: [
      { text: "\"Take your hand off that, Brother. That's an order.\"", next: "act2_tether_dock", flag: { annex_end: "order" },
        reply: [`"I'm not in your crew," says the radio.`, `Nobody answers him.`, `"Am I?" it says.`] },
      { text: "\"Can the racks cook?\"", next: "act2_tether_dock", effects: { supplies: -1, cohesion: 4 }, flag: { annex_end: "cook" }, lean: { living: 1 },
        reply: [`There's a noise on the radio. It goes on for some time, and you're about to send for somebody when you work out what it is. He's out of practice.`] },
      { text: "Don't answer him. Get to the hatch before he can think, and knock.", next: "act2_tether_dock", effects: { integrity: -2, cohesion: 3 }, flag: { annex_end: "knock" },
        reply: [`The line comes in much too fast, and something on your side of it bends. There are three knocks on the radio. "Oh," says the radio, quite quietly. Then there's a clatter, of a handle being let go of.`] }
    ]
  },

  // PRE: troubleHandoff, blister_trouble = "quiet" | WRITES: blister_end by choice; declared supplies, integrity, cohesion
  // DEATH: none; he answers whichever is chosen | IMAGE: REUSE images/corridor_pressure_4.jpg (people-free)
  trouble_quiet: {
    image: "images/corridor_pressure_4.jpg",
    text: () => {
      let t = `You're at the wall with the torch when the hour comes round. Everybody has stopped. Nobody told them to. You've all got used to it by now, the way you do with a clock.

Four, and a pause, and four more.

It doesn't come.`;
      if (isAlive("mira")) t += `\n\nMira looks at her watch. Then she takes it off, and holds it to her ear.`;
      if (isAlive("lena")) t += `\n\n"He's asleep," says Lena. "Or he's not." She's already laying things out on a cloth. She puts them down in a different order from before.`;
      if (isAlive("sela")) t += `\n\nSela has shut her eyes. "He is not late," she says. "He is never late. Something is in his way."`;
      if (isAlive("tomas") && !state.flags.tomas_scapegoated) t += `\n\nTomas said that he wouldn't come down. He's at the end of the corridor, with one hand on the rail, listening like everyone else.`;
      if (!["mira", "lena", "sela"].some(isAlive)) t += `\n\nYou count to a hundred, for something to do. You get there.`;
      return t;
    },
    choices: [
      { text: "Straight through. Never mind the frame.", next: "act3_reckoning_cut", effects: { integrity: -4, cohesion: 2 }, flag: { blister_end: "cut" },
        reply: [`It's the ugliest cut that anyone aboard has ever seen. Two hours in, something moves on the other side. It's only a chair. You've never been so pleased to hear a chair.`] },
      { text: "Do it for him. Four, a pause, four.", next: "act3_reckoning_cut", flag: { blister_end: "tapped" },
        reply: [`Somebody works the ring from this end, by hand, and makes a mess of it. It's four, and a pause, and then five. Nothing happens for twelve seconds. Then the ring moves again, very slightly, and puts it right. He couldn't leave it.`] },
      { text: "Air first. A hole as wide as a finger, and a hose.", next: "act3_reckoning_cut", effects: { supplies: -3, cohesion: 4 }, flag: { blister_end: "air" }, lean: { living: 1 },
        reply: [`The hose goes in as far as the tape on it, and stops. Then it's pulled. It's pulled quite hard, and somebody has to hold on to this end.`] }
    ]
  },

  // PRE: troubleHandoff, blister_trouble = "live" | WRITES: blister_end by choice; declared supplies, cohesion, embryos, integrity
  // DEATH: none | IMAGE: as above
  trouble_live: {
    image: "images/corridor_pressure_4.jpg",
    text: () => {
      let t = `There's one place where the wall can be cut. When the panel comes off there's a cable behind it, as thick as your leg, and it's humming.

It's the main. Everything's on it. It's the heat, and the lights, and the pumps, and the vault. When the spine sheared, somebody ran it round the break in a hurry, straight across the only way in to Jiro.`;
      if (isAlive("mira")) t += `\n\n"That was me," says Mira. She has gone very still. "It was the first night. There was smoke. I ran it past him, and I tied it off, and I wrote him down as lost." She holds out her hand for the wrench. "Would everybody please stop looking at me."`;
      else if (isAlive("elias")) t += `\n\n"First night," says Elias. "I held the lamp for that." He gets down on one knee, and looks at the knots. "We were a meter away from him."`;
      else t += `\n\nIt was done on the first night, in the smoke. Whoever tied those knots was standing a meter away from him.`;
      if (isAlive("lena")) t += `\n\n"I can work in the dark," says Lena. "I'd just like it minuted that I've asked not to."`;
      return t;
    },
    choices: [
      { text: "Turn the ship off. We'll work by hand lamps.", next: "act3_reckoning_cut", effects: { supplies: -3, cohesion: 5 }, flag: { blister_end: "dark" }, lean: { living: 1 },
        reply: [`It goes quiet in a way that you'd forgotten about. The torch is the only light on the ship, and in a while people start to turn up and sit along the wall by it, with blankets. Someone has brought the cards.`] },
      { text: "Go round it. Take the whole wall off, screw by screw.", next: "act3_reckoning_cut", flag: { blister_end: "round" },
        reply: [`It's an hour before anyone can so much as light the torch. There were thirty-two screws. There are thirty-one in the tin.`] },
      { text: "Move the load on to the vault's line. It can share for one night.", next: "act3_reckoning_cut", effects: { embryos: -3, integrity: 2 }, flag: { blister_end: "vault" }, lean: { living: 2 },
        reply: [`The vault drops by one degree, and then by half of another. Somebody sits with the gauge the whole time, and reads it out, so that nobody can say they weren't told.`] }
    ]
  },

  // PRE: troubleHandoff, blister_trouble = "page"; Jiro alive, seen through a window | WRITES: blister_end by choice;
  //   declared supplies, integrity, cohesion | DEATH: none | IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  trouble_page: {
    image: "images/art_r2_observation_wreck.jpg",
    text: () => {
      let t = `The blister has one window on this side. It's about as big as a dinner plate, and it's frosted over. As you're lighting the torch, somebody rubs a hole in the frost.

It isn't a face that comes up to it. It's a sheet of paper.

NOT YET, it says. 40 MINUTES.`;
      if (isAlive("sela")) t += `\n\n"There is a star that he wants," says Sela. "It is about to cross his wire. He has been waiting for it, and now here we are with a torch." She sounds as though she's on his side.`;
      if (isAlive("lena")) t += `\n\nLena has got her eye up to the glass. "His lips are blue," she says. "His hands are blue. He's sharpening a pencil."`;
      if (isAlive("elias")) t += `\n\n"He's been told he's rescued," says Elias. "He's asked us to wait." It's hard to tell, with Elias, but you think that it may be admiration.`;
      if (!["sela", "lena", "elias"].some(isAlive)) t += `\n\nYou rub the frost off your own side. He has his back to you. He's bent over a table with a pencil behind his ear, and he's holding up one finger. Wait.`;
      return t;
    },
    choices: [
      { text: "Wait for him.", next: "act3_reckoning_cut", flag: { blister_end: "waited" }, lean: { future: 1 },
        reply: [`You put the torch down. It's a long forty minutes, and it's thirty-eight. Then another page comes up to the glass. THANK YOU. Somebody lights the torch.`] },
      { text: "Cut. He can be angry with us in here.", next: "act3_reckoning_cut", effects: { integrity: 2, cohesion: -1 }, flag: { blister_end: "cut" },
        reply: [`The page goes away. Another one comes up. It's a single word, in very neat capitals, and nobody would have thought that he knew it.`] },
      { text: "Find some paper. Write back.", next: "act3_reckoning_cut", effects: { supplies: -2, cohesion: 4 }, flag: { blister_end: "wrote" }, lean: { living: 1 },
        reply: [`TAKE AS LONG AS YOU LIKE, you write. WE'RE NOT GOING ANYWHERE. You hold it up to the glass. He reads it for quite a while. Then a finger comes up on the other side, and rubs at the frost, and draws in a comma.`] }
    ]
  }
});
