// Sunsplitter — scenes-117.js
// SUN-FAREWELL-01: the people who died aboard are let go, once, late in the run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: farewell
// SPINE: no fixed place. livesHandoff (src/scenes-80.js) plays it in front of offshift_open or faction_split, once, after
//   the late calls and the late crisis, and lives_back sends the run on.
// PRECONDITIONS: a run with a drawn event order; somebody besides Rourke lies in the cold section (farewellAboard);
//   the sheet on the galley wall hasn't already said goodbye to one of them (ifme_read).
// STATE WRITES: flags farewell ("names" | "lamps" | "kept"); declared supplies and cohesion; one lean.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: the dead are in bags. Every voice is read from isAlive. Whoever was left behind outside the ship
//   isn't here, and whoever is still behind the door of the lower ring is said to be there.
// CANON: weight aboard comes from the ship's turning (scenes-59, 62). Let go from a ship that isn't turning, a body keeps
//   the ship's own speed, and stays beside it until the drive is lit.
// IMAGE: images/farewell_lamps.jpg (people-free), a lamp at the window by the hull. SUN-GROK-REDOS-02.
// ═════════════════════════════════════════════════════════════════

// The first line for each of them is what somebody has put in with them. Nobody says who.
const FAREWELL_WITH = {
  rourke: `Marcus Rourke has been in the cold section since the first day. He has a blanket round him now that he didn't have before.`,
  lena: `Lena has a chart clipped to her. It has her own name at the top, and somebody who isn't a doctor has filled in every box.`,
  elias: `Elias has been buttoned up to the neck. Whoever did it went back afterwards and checked.`,
  mira: `Mira has a ten-millimeter socket in her top pocket. She'd been looking for it since the launch.`,
  tomas: `Tomas has a spoon.`,
  amara: `Amara has soil in both her pockets. It's the good stuff.`,
  sela: `Sela has a yellow circle on the outside of the bag. It isn't as round as hers.`,
  jiro: `Jiro has a new pencil, and it's been sharpened.`,
  vess: `Vess has our hull number written on her sleeve, in case anybody ever finds her and wants to know whose she is.`
};
// Who tells you, or has to be told, how long they'll be there.
const FAREWELL_SAYS = {
  jiro: `Jiro: Relative velocity, zero.\n\nHe has to stop for a moment.\n\nJiro: They'll be there until we light the drive.`,
  mira: `Mira: They'll keep up. It's the same speed and the same heading. Nothing changes that until the drive's lit.`,
  vess: `Vess: They'll keep up with us. Until the drive's lit.\n\nShe looks for as long as the door will let her.\n\nVess: That's further than I thought.`,
  lena: `Lena: How long will they stay there?\n\nYou: Until the drive is lit.\n\nLena: Then nobody's to touch it before breakfast.`,
  elias: `Elias: They'll keep pace until we light the drive. I asked.`,
  tomas: `Tomas: So they're coming with us.\n\nYou: Until the drive is lit.\n\nTomas: Well, that's something.`,
  amara: `Amara: Would you look at that. They're coming along.\n\nYou: Only until the drive is lit.\n\nAmara: I know, love. Let me have it till then.`,
  sela: `Sela: They are coming with us.\n\nYou: Only until the drive is lit.\n\nSela: Until then they are coming with us.`
};
// SUN-VOTES-FINALE-01: who asks what's to be done, now that the words for it don't fit. Each telling begins with somebody else.
const FAREWELL_ASKS = {
  tomas: `I know the words for this. They're all about earth. What do we do instead, Commander?`,
  sela: `I asked if there are words for this. They are all about earth. What do we do?`,
  amara: `The words I know are all about earth, love. What'll we do for them?`,
  lena: `The words for this are all about earth. They're no use. So what do we do?`,
  elias: `The manual has words for this. They're about earth. What do you want done, Commander?`,
  vess: `I've only got the words for a log, and they're short. What do we do for them?`,
  mira: `I looked up the words. They need a planet. What do we do instead?`,
  jiro: `The words for this are all about earth, and I know how far that is. What do we do?`
};
function farewellAsks() {
  const who = inTelling(["tomas", "elias", "amara"], ["amara", "lena", "tomas"], ["sela", "vess", "mira"]).concat(Object.keys(FAREWELL_ASKS)).find(isAlive);
  return who ? `${crew[who].first}: ${FAREWELL_ASKS[who]}` : `There are words for this. You look them up. They're all about earth.\n\nSo what do you do for them?`;
}

const inLowerRing = who => ["vented with the lower ring", "vented at twenty"].includes((state.deathCause || {})[who]);
// Who is in the cold section, the longest there first. In the lower ring, only the two you went in for were ever brought out.
function farewellAboard() {
  return [...new Set(state.dead || [])].filter(who => FAREWELL_WITH[who] && !leftBehind(who) &&
    (!inLowerRing(who) || (state.flags.ring === "carried" && who !== "jiro")));
}
function farewellDue() {
  return !state.flags.farewell && farewellAboard().some(who => who !== "rourke") && !(state.flags.ifme_end && ifmeFor());
}
function farewellSays() {
  const who = Object.keys(FAREWELL_SAYS).find(isAlive);
  return who ? { who, text: FAREWELL_SAYS[who] } : `They'll be there until you light the drive. It's on the same page of the manual.`;
}

Object.assign(LIVES_BEATS, {
  farewell: { cast: [], due: id => (id === "offshift_open" || (id === "faction_split" && state.crisisPath != null)) && farewellDue() }
});

// The endings. An order that lights the drive leaves them behind.
function farewellEndingLine() {
  const f = state.flags;
  if (!f.farewell) return "";
  if (f.farewell === "kept") return nearlyAlone() ? `${lastOneName() ? `${lastOneName()} still wears` : `You still wear`} Rourke's jacket. It has been mended twice.`
    : `Rourke's jacket has been mended twice, and three people have worn it. It's nobody's in particular. It hangs by the galley door.`;
  const lit = ["hold", "turn"].includes(f.final), lamps = f.farewell === "lamps";
  if (lit) return lamps ? `When you lit the drive, the lamps outside the window didn't come with you. They went on the old way, at the old speed, close together. ${nearlyAlone() ? `You` : `Everybody`} stood at the window until there was only one light, and then until there wasn't.`
    : `You'd buried the dead outside. When you lit the drive, they didn't come with you. They went on the old way, at the old speed. They'll have got further than anybody.`;
  return lamps ? `The lamps are still outside the window. They haven't fallen behind by so much as a meter. ${nearlyAlone() ? `You say` : `People say`} good night to them.`
    : `The dead are still out there, beside the aft lock, keeping up. ${nearlyAlone() ? `You knock` : `People knock`} on the door, going past.`;
}

registerScenes({

  // PRE: before offshift_open or faction_split, somebody besides Rourke in the cold section | WRITES: farewell by choice | DEATH: none
  // IMAGE: images/farewell_lamps.jpg (people-free)
  farewell: {
    image: "images/farewell_lamps.jpg",
    onEnter: () => { if (!farewellAboard().length) return "lives_back"; },
    get text() {
      const all = farewellAboard(), crowd = !nearlyAlone(), name = crowd ? "" : lastOneName();
      const again = state.flags.drift && state.flags.drift !== "none" ? " again" : "";
      const order = isAlive("mira") ? `Mira worked that out. On the work order, under REASON, she has put their names.`
        : isAlive("jiro") ? `Jiro worked that out. On the work order, under REASON, he has put their names.`
        : `It's in the manual, on a page that nobody had ever opened.`;
      const third = toldThird(); // SUN-THIRD-RUN-05
      let t = third ? THIRD_LATE.farewell(again, order, crowd, name) : toldAgain()
        ? `Your cup goes up off the table by itself, and the tea comes out of it and stays there, in a ball.\n\nThe ship has stopped turning${again}. If you let go of anything outside while she's turning, she throws it. If you wait until she's still, it stays with you. ${order}\n\n`
        : `The ship has stopped turning${again}. It has to, for this. If you let go of anything outside while she's turning, she throws it. If you wait until she's still, it stays where you left it. ${order}\n\n`;
      if (!third) t += crowd ? `So you've all come down to the aft lock, and the dead have been brought up from the cold section. It didn't take long. They don't weigh anything.`
        : name ? `So you and ${name} have brought the dead up from the cold section to the aft lock. It didn't take long. They don't weigh anything.`
        : `So you've brought the dead up from the cold section to the aft lock. There was nobody to take the other end. There didn't need to be. They don't weigh anything.`;
      t += `\n\n${all.map(who => FAREWELL_WITH[who]).join(" ")} `;
      t += crowd ? `Nobody has owned up to any of it.` : name ? `You did some of that. ${name} did the rest.` : `You did all of that yourself, and it still takes you a moment to look at it.`;
      const shut = [...new Set(state.dead)].filter(who => inLowerRing(who) && !all.includes(who));
      if (shut.length) t += `\n\n${whatRemainsJoinNames(shut)} ${shut.length === 1 ? "isn't" : "aren't"} here. The lower ring is still shut. You've never asked anybody to open it.`;
      t += `\n\n${farewellAsks()}`;
      return t;
    },
    get choices() {
      const lamps = farewellAboard().length, crowd = !nearlyAlone(), name = crowd ? "" : lastOneName();
            return [
        { text: "Say who they were. Then let go.", next: "lives_back", effects: { cohesion: 3 }, flag: { farewell: "names" },
          reply: [`You say each name, and one thing about each of them. They're all small things. It's hard to think of a big one in a cold lock with your hand on a rail.\n\nThen you let go, and they don't go anywhere. ${crowd ? `Nobody was ready for that.` : `You weren't ready for that.`} They stay where they are, an arm's length from the door, until ${crowd || name ? `somebody has` : `you have`} to shut it.`, farewellSays()] },
        { text: `Give each of them a lamp. ${crowd || name ? `We'll` : `I'll`} want to know where they are.`, next: "lives_back", effects: { supplies: -4, cohesion: 5 }, flag: { farewell: "lamps" }, lean: { living: 1 },
          reply: [`They're good lamps, and there won't be any more. You switch them on yourself, and clip them on, and let go.\n\nThere's a window outside the galley. From there you can see ${numberWord(lamps)} small lights, and they don't get any further away. ${crowd ? `Supper is an hour late. Everybody has gone round that way to get to it.` : name ? `You and ${name} have your supper standing up.` : `You have your supper standing up.`}`, farewellSays()] },
        { text: `Keep the boots and the coats. ${crowd || name ? `There are people here who are cold.` : `It's cold in here.`}`, next: "lives_back", effects: { supplies: 5, cohesion: -4 }, flag: { farewell: "kept" }, lean: { future: 1 },
          reply: [`${crowd || name ? `Nobody argues. It's sensible.` : `It's sensible.`} It takes a long time, because of the buttons. Then you let go of them, in their shirts.\n\n${crowd ? `The day after, you come round a corner and see Rourke's jacket going away from you, with somebody else in it.` : name ? `The day after, you come round a corner and Rourke's jacket is walking toward you. It's ${name}.` : `The day after, you see Rourke's jacket in a dark window, coming toward you. It's you.`}`] }
      ];
    }
  }
});
