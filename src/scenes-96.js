// Sunsplitter — scenes-96.js
// SUN-MORE-PLACES-02 (L-068): two more places on the course map, an old probe and a mirror.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_probe, probe_page, probe_answer; stop_mirror, mirror_lights
// SPINE: each stop is entered only from the course map, and every way out goes to course_back.
// PRECONDITIONS: none on who is aboard. Tomas and Jiro speak only when they are living and aboard.
// STATE WRITES: flags probe ("company" | "names" | "battery" | "stripped" | "passed"), mirror ("lit" | "hull" |
//   "home" | "cut" | "passed"); declared supplies, integrity and cohesion; small trust, affinity and lean.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive. The mirror shows the ship as it was
//   four seconds ago and nobody who is not aboard.
// CANON ADDED, true only in runs that stop there: a first probe, a hundred and thirty years old, that nobody had
//   answered since before the cascade; the picture of home that it took once. Nothing in it says what is there now.
// IMAGE: REUSE of people-free plates only. Wanted: the probe with its small dish; the ship seen in the mirror.
// CHRONOLOGY: VC-05, wherever the course map opens.
// ═════════════════════════════════════════════════════════════════

const MIRROR_WINDOWS = {
  lena: `Lena's is the medbay, and the lamp in it is on. "I look busy," she says.`,
  elias: `Elias finds every hatch before he finds a window.`,
  mira: `Mira is looking at the drive bell. "She's not straight," says Mira. "I've known it for months. It's quite another thing to see it."`,
  amara: `Amara's is a long green smear low down on the side. "Would you look at that," says Amara. "We're growing."`,
  sela: `Sela can see one of her circles, through the glass of the second gallery. It's very small, and it's the only yellow thing there is.`,
  tomas: `Tomas has found the galley. Somebody has left a cloth hanging out of a drawer. "I'll be told about that," he says.`,
  jiro: `Jiro finds the place on the spine where the blister used to be joined on. He looks at it for just as long as he needs to.`
};

// The first quiet walk after the crises (spine_late), when no other place has a line for it. Text only.
function fartherPlacesLateLine() {
  const f = state.flags;
  if (f.hive === "aboard") return `There's a bee in the corridor. It's going the same way as you are. You walk along together as far as hydroponics, and you hold the hatch for it.`;
  if (f.diner_end && f.diner !== "beans") return nearlyAlone() ? `You said "hon" this morning, to a valve.` : `Somebody has started calling everybody "hon". It's spreading. You said it yourself this morning, to a valve.`;
  if (f.diner_end) return nearlyAlone() ? `There's a pot of coffee on in the galley. It's on the hour. On the hour you pour it away, and put on another.` : `Somebody has put a pot of coffee on in the galley. It's on the hour. On the hour somebody pours it away, and puts on another. You haven't asked them to stop.`;
  if (f.probe === "company" || f.probe === "names") return `A page has come in from the old probe. It says that it's minus two hundred and seventy, and that everything is working. ${nearlyAlone() ? "You've" : "Somebody has"} already written "Received, thank you" underneath.`;
  if (f.mirror && f.mirror !== "passed") return `You catch yourself waving at a dark window on your way past. You wait four seconds before you go on.`;
  return "";
}

// What the ending says about the four places. Text only.
function fartherPlacesEndingLine(title) {
  const f = state.flags, lines = [], back = title === "The Way Back";
  if (f.hive === "aboard") {
    lines.push(title === "Landfall" ? `Somebody has been to tell the bees that you've arrived. They were told first. It's the rule.` : `There are bees in hydroponics. They get told everything, before anybody else does.`);
    const told = { dead: `They know all the names.`, going: title === "Landfall" ? `They were promised flowers. People have been put to work on it.` : back ? `They've been told that it isn't there after all, and that you're going home. They took it well.` : `They have been promised flowers, and nobody has dared to take it back.`, quiet: `Most evenings there's somebody sitting with them, not saying anything.` }[f.hive_told];
    if (told) lines.push(told);
  } else if (f.hive === "honey") lines.push(`There's one jar of honey left. It's on a high shelf, and it has a date on it that nobody has agreed to.`);
  else if (f.hive === "told" && !turnMet("hive")) lines.push(`A long way behind you there's a shed with a roof on it, and it's thirty-four degrees inside. They know that you came.`);
  if (turnMet("diner")) { /* longFallLines has it */ } else if (f.diner_end === "closed") lines.push(`There's an all-night diner, a long way behind you, that has been allowed to go dark.`);
  else if (f.diner_end === "open") lines.push(back ? `You passed the diner on the way back, and it was still open. It had nine cups out. "There you are, hon," it said.` : `There's a light on over a counter with nine stools. It's staying on until everybody's in.`);
  else if (f.diner_end === "truth") lines.push(`There's a diner behind you that knows nobody is coming, and has washed the cups.`);
  if (f.probe === "company") lines.push(`Every nine hours a page comes in from the old probe, and every nine hours somebody aboard says thank you. It takes longer each time to get there.`);
  else if (f.probe === "names") lines.push(back ? `Your names are going on without you. They're on a gold plate, underneath the whales.` : `Your names are on a gold plate, underneath the whales. They'll still be going when nobody can read them.`);
  else if (f.probe === "battery") lines.push(`The first thing that people ever sent out this far is still going. It runs on one of your batteries now.`);
  else if (f.probe === "stripped") lines.push(`One of the lamps on the bridge burns very steadily, and never needs seeing to. It used to be the first thing that people ever sent out this far.`);
  if (f.mirror === "lit") lines.push(`People leave a light on in their windows now when they go out. Everyone has seen what it looks like from outside.`);
  else if (f.mirror === "hull") lines.push(`Mira's drawing of the outside of the ship is up in the drive gallery, with every mark on it.`.replace("Mira's drawing", isAlive("mira") ? "Mira's drawing" : "The drawing"));
  else if (f.mirror === "home" && !(turnMet("mirror") && f.turn_did === "first")) lines.push(back ? `There's a bright point in the window behind you that isn't a star. It's a mirror. It has been shining on the place where you're going the whole time.` : `Behind you there's a mirror as big as a field, turned toward home. If anybody there has looked up, they have had one more star than they used to.`);
  else if (f.mirror === "cut") lines.push(`The growing beds are lined with mirror. You can see yourself in the lettuces.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: the course map | WRITES: probe = "passed", by choice | DEATH: none
  // IMAGE: REUSE images/observation_reckon_3.jpg (people-free)
  stop_probe: {
    image: "images/observation_reckon_3.jpg",
    text: () => {
      let t = `It is about as big as a kitchen table, and it was made by hand. You can see the marks.

There's a dish on it, and three thin legs that were never for standing on. It has a gold plate bolted to one side. You all know what it is. It was on the wall in every school. It's the first one. People made it and sent it up a hundred and thirty years ago, to see what was out here, and it never came back, because it was never meant to.

It's still talking. That's what you've been picking up. It is saying one thing, very quietly, over and over.`;
      if (isAlive("jiro")) t += `\n\n"We're overtaking it," says Jiro. He has gone pink. "I had a poster."`;
      else t += `\n\nYou're overtaking it. Nobody seems to think that it's very polite.`;
      if (isAlive("mira")) t += `\n\nMira has come up close to it with her hands behind her back, so as not to touch. "They used real screws," she says.`;
      return t;
    },
    choices: [
      { text: "Find out what it's saying.", next: "probe_page" },
      { text: "Take the heat source out of it, and go.", next: "course_back", effects: { supplies: 3, integrity: 3 }, flag: { probe: "stripped" }, lean: { future: 1 }, trust: { mira: -3, jiro: -5 },
        reply: [`It's a small gray cylinder, still warm after a hundred and thirty years. It'll run a lamp for another hundred. The quiet voice goes on for a minute or so after you've taken it. Then it gets to the end of a line, and doesn't start the next one.`] },
      { text: "Go by on the far side, slowly, and don't disturb it.", next: "course_back", effects: { cohesion: 1 }, flag: { probe: "passed" },
        reply: [`You go past with the running lights dipped. People stand at the glass. One of them salutes it.`] }
    ]
  },

  // PRE: stop_probe | WRITES: none | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  probe_page: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `It takes ${isAlive("vess") ? "Vess" : isAlive("jiro") ? "Jiro" : isAlive("mira") ? "Mira" : "the radio"} most of an hour to work out the code, which is older than anybody's grandparents.

PAGE 126,204, it says. TEMPERATURE MINUS 270. ALL SYSTEMS WORKING. PLEASE ACKNOWLEDGE.

And then again. Page 126,204. It isn't stuck. It was built to be careful. It won't send the next page until somebody has told it that the last one arrived, so that nothing would get lost.

Somebody used to say so, every nine hours, from a room on Earth. They did it for a hundred and thirty years, one person after another, on night shifts. The last time was before you left. Since then it has sent the same page over and over, and waited after each one, and turned its dish a little to see if that helped.`;
      if (isAlive("elias")) t += `\n\n"Somebody relieve that man," says Elias.`;
      if (isAlive("sela")) t += `\n\n"It is only waiting to be told that it was heard," says Sela. She's looking at you. "That is not very much to need."`;
      return t;
    },
    choices: [
      { text: "Send: \"Received. Thank you.\"", next: "probe_answer",
        reply: `It stops at once, in the middle of a word. For three seconds there's nothing at all. Then it sends, very fast, as if it had been holding its breath: PAGE 126,205.` }
    ]
  },

  // PRE: probe_page | WRITES: probe by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  probe_answer: {
    image: "images/art_r2_observation_wreck.jpg",
    text: () => {
      let t = `It has a great deal saved up. It has been out here by itself all this time, measuring things, and nobody would take it down. It says that there was some dust. It says that it passed something, and it gives the hour. It says that it's cold, and that everything is working.

Then there is a picture.

It only had the one camera, and it was told to use it once. When it was as far out as you are now, it turned round and took a photograph of where it had come from. It has offered the photograph to every night shift since. They all had it already.

You haven't. It's mostly black. A little to the left of the middle, there's a dot. It's blue. It's slightly smudged, as if someone had put a thumb on it.`;
      if (isAlive("lena")) t += `\n\n"That's everybody," says Lena.`;
      else t += `\n\nThat is everybody who had ever lived, up to then. Somebody works that out aloud, and then wishes they hadn't.`;
      t += `\n\nPAGE 126,206, says the probe. PLEASE ACKNOWLEDGE.`;
      return t;
    },
    choices: [
      { text: "Put it on the watch rota. Somebody answers it, every nine hours.", next: "course_back", effects: { cohesion: 6 }, flag: { probe: "company" }, trust: { jiro: 5, sela: 4 }, lean: { living: 1 },
        get reply() { return visibleLivingCrewCount() < 3 ? `You take the first night yourself. "Received," you say into the microphone. "Thank you. That's very interesting about the dust."` : `The first night three people turn up to do it. They toss a coin. "Received," says the one who wins, into the microphone, in a voice you have never heard from them before. "Thank you. That's very interesting about the dust."`; } },
      { text: "Scratch your names on the gold plate. All of you.", next: "course_back", effects: { cohesion: 5 }, flag: { probe: "names" }, affinity: { amara: 3, vess: 3 }, lean: { future: 1 },
        reply: `The plate is supposed to say who made it. There's a man on it, and a woman, waving, and a map, and a whale. There's room under the whale. You use a nail. Somebody who can't draw has drawn the ship.` },
      { text: "It's on its last battery. Give it one of ours.", next: "course_back", effects: { supplies: -4, cohesion: 6 }, flag: { probe: "battery" }, affinity: { mira: 6 }, trust: { jiro: 4 },
        reply: `The fitting is a hundred and thirty years older than the battery, and somebody has to file a bit off. The voice comes up a little, like a person who's been given a chair. ALL SYSTEMS WORKING, it says. It said that before, too. This time it's nearly true.` }
    ]
  },

  // PRE: the course map | WRITES: mirror = "passed" or "cut", by choice | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  stop_mirror: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      let t = `There's another ship, coming straight at you.

It's a wreck. It's long and gray, and it has a hole in it below the middle that you could put a house in. There are plates on it that don't match. One whole ring is dark. It's leaning a little to one side, like somebody carrying a heavy bag. Its lights are on.`;
      if (isAlive("elias")) t += `\n\n"Contact," Elias says. "It's armed. It's got its guns on us." Then he stops. He puts up one hand. You all watch the other ship.`;
      else t += `\n\n${visibleLivingCrewCount() ? `Somebody blinks the running lights at it, and you ${nearlyAlone() ? "both" : "all"} wait.` : `You blink the running lights at it, and wait.`}`;
      t += `\n\nIt takes four seconds. Then the other ship does the same thing back.

It's a mirror. They hung it out here to warm the gardens on the ring. It's a sheet of foil as big as a field, and as thin as a soap bubble, and it's still perfectly smooth. That's you in it. It's you as you were four seconds ago.

Nobody aboard has ever seen the ship from outside, with themselves in it.`;
      return t;
    },
    choices: [
      { text: "Go in closer. Let everybody come to a window.", next: "mirror_lights" },
      { text: "Cut off as much of the foil as we can carry.", next: "course_back", effects: { supplies: 7 }, flag: { mirror: "cut" }, lean: { living: 1 }, trust: { tomas: 2 },
        reply: [`It weighs nothing. An armful of it fills a room. When the first cut goes in, the other ship folds up without a sound, from one end to the other, and then there are only stars there. The beans get twice the light.`] }
    ]
  },

  // PRE: stop_mirror | WRITES: mirror by choice; declared supplies, integrity and cohesion | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  mirror_lights: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      let t = `You come round until the whole of the ship is in it, from one end to the other.${nearlyAlone() ? `` : ` Then people start to find themselves.`}`;
      const lines = Object.keys(MIRROR_WINDOWS).filter(isAlive).map(who => MIRROR_WINDOWS[who]);
      if (lines.length) t += `\n\n${lines.join("\n\n")}`;
      t += `\n\nYou find yours. It's the front one. ${nearlyAlone() && lastOneName() ? `There are two small dark shapes in it.` : nearlyAlone() ? `There's one small dark shape in it.` : `There's a row of small dark shapes in it, close together. One is standing a bit apart from the others.`} You take a step to the left. Four seconds later so does the shape.

${nearlyAlone() && lastOneName() ? `You both wave, and you wait for it. They wave back.` : nearlyAlone() ? `You wave, and you wait for it. It waves back.` : `Somebody waves. You all wait for it, and when it comes everybody laughs. Then everyone does it.`}

There is an enormous amount of nothing all round it. You had known that. You hadn't known how small the lit part was.`;
      return t;
    },
    get choices() {
      return [
        { text: "Turn on every light we've got. Every window.", next: "course_back", effects: { supplies: -2, cohesion: 8 }, flag: { mirror: "lit" }, lean: { living: 1 }, affinity: { sela: 4, amara: 3 },
          reply: [`${nearlyAlone() && lastOneName() ? `You both run, one each way. You can hear the two of you` : visibleLivingCrewCount() ? `People run. You can hear them` : `You run. You can hear yourself`} going down the corridors, hitting switches with the flat of the hand. For four seconds it's only a wreck with its lights on inside. Then the other ship comes up out of the dark, one window after another, from end to end, like a street.`, visibleLivingCrewCount() ? `Nobody says anything for a while. "That's us," says somebody at last.` : `"That's us," you say, after a while.`] },
        { text: "Look at the hull. Draw every mark on it, while we can see them all.", next: "course_back", effects: { integrity: 7 }, flag: { mirror: "hull" }, trust: { mira: 6, elias: 3 },
          reply: isAlive("mira") ? [`It takes six hours. Nobody has ever been able to look at all of it at once.`, { who: "mira", text: `"There," says Mira, with her finger on a place that has been making a noise since the breach. "And there. That's the same noise. That's one noise." She's almost singing.` }]
            : [`It takes six hours. Nobody has ever been able to look at all of it at once. There are two places that have been making a noise since the breach, and from here you can see that they're the same crack.`] },
        { text: "Turn the mirror round to face home. Then go.", next: "course_back", effects: { cohesion: 5 }, flag: { mirror: "home" }, trust: { jiro: 3, tomas: 3, lena: 3 },
          reply: [`It only wants a push at one corner. It swings as slowly as a gate. Your own ship slides off the edge of it, and then there's a long stretch of dark, and then something very bright that makes everybody cover their eyes.`, `If anyone's there, they've got an extra star tonight. If there's nobody, it's there anyway.`] }
      ];
    }
  }
});
