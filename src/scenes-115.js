// Sunsplitter — scenes-115.js
// SUN-ENDINGS-EARNED-01: one last scene before the five endings that had none, and what it leaves in the ending.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: last_warm, last_lamps, last_fan, last_plates, last_calendar
// SPINE: Landfall, The Yellow Circle and The Way Back each have a route of several screens after the last order. The other
//   five began the moment it was given. Now every other order goes on to the scene of the ending that is ahead (lastScene):
//   last_warm (The Living Ship), last_lamps (Still Burning), last_fan (The Quiet Ship), last_plates (Fracture) or
//   last_calendar (The Long Dark). One that isn't ahead sends the run on to the one that is. Each goes to ending_check.
//   No run is longer: reckon_summary, the form with the figures on it, used to come before every last order. It is now a
//   thing to choose at final_choice.
// PRECONDITIONS: endingAhead() in src/engine-endings.js, the choice that resolveEnding makes. No choice here has an effect,
//   so none of them can move a run to another ending.
// STATE WRITES: flags.last_night, one of LAST_NIGHTS[title]. The ending says what came of it (lastNightLine). Unset in a
//   save from before these scenes, and then the ending reads as it did.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The dead have hooks, a line on the rota and
//   blankets, and that is all.
// IMAGE: REUSE of people-free plates only. Wanted: a rail of coats nobody is wearing; a rota with one name ruled out; two
//   suppers at the two ends of one galley; a calendar on its last page.
// CHRONOLOGY: VC-11, an evening some time after the last order.
// ═════════════════════════════════════════════════════════════════

const LAST_NIGHTS = {
  "The Living Ship": { scene: "last_warm", ends: ["lit", "galley", "unlit"] },
  "Still Burning": { scene: "last_lamps", ends: ["bed", "sit", "hour"] },
  "The Quiet Ship": { scene: "last_fan", ends: ["heater", "radio", "songs"] },
  "Fracture": { scene: "last_plates", ends: ["near", "middle", "both", "ask", "work", "go"] },
  "The Long Dark": { scene: "last_calendar", ends: ["again", "ruled", "ink"] }
};
const lastScene = () => (LAST_NIGHTS[endingAhead()] || {}).scene || "ending_check";
// SUN-LAST-ORDER-01: the order is carried out first (orderScene, src/scenes-125.js).
const lastIsNot = id => { if (orderScene()) return orderScene(); const ahead = lastScene(); return ahead === id ? aboardNext() || undefined : ahead; }; // aboardNext: SUN-LIFE-ABOARD-01, src/scenes-132.js

// The living who speak in it: whoever is closest first, then in the order given.
function lastVoices(lines, count) {
  const near = closestLiving(), first = near && !near.away ? near.who : "";
  return Object.keys(lines).sort((a, b) => (b === first) - (a === first)).filter(isAlive).slice(0, count).map(who => lines[who]).join("\n\n");
}

// The same three nights in The Quiet Ship, when it's the two of you, or only you.
function lastNightAlone(how) {
  const name = lastOneName();
  return {
    heater: `The heater was the last thing that you kept. It's in the middle of the floor, and ${name ? `you sit one on each side of it, with your boots nearly touching the bars` : `you sit in front of it with your boots nearly touching the bars`}.`,
    radio: name ? `The radio was the last thing that you kept. You both said your names into it, and then you did the names of the others, in turns. There was some of the night left over after that, so ${name} told it a joke.`
      : `The radio was the last thing that you kept. You said your name into it, and then you did the names of the others. There was some of the night left over after that, so you told it a joke.`,
    songs: `The last thing that you kept was the little speaker. There were only three songs on it. ${name ? `Neither of you had ever liked the second one, and by the morning you both knew the words` : `You had never liked the second one, and by the morning you knew the words`}.`
  }[how];
}

// What the last scene left behind, said once in the ending. "" for a save from before it.
function lastNightLine(title) {
  const how = state.flags.last_night;
  if (!how || !LAST_NIGHTS[title] || !LAST_NIGHTS[title].ends.includes(how)) return "";
  if (title === "The Quiet Ship" && nearlyAlone()) return lastNightAlone(how);
  return {
    lit: `The number outside the vault says ${state.embryos}%. It won't go up again. It's still lit, and there's a chair in front of it now. Nobody will say who brought it.`,
    galley: `The number from outside the vault is up on the galley wall, over the kettle. It says ${state.embryos}%, and it won't go up again. People look at it while they're waiting for the water.`,
    unlit: `There's no light on the number outside the vault. It says ${state.embryos}%. It won't go up again, and you can all do it from memory.`,
    bed: `They took your watch away from you one night, and you let them. In the morning there were eight hours in the log that you weren't in, and nothing had fallen off.`,
    sit: `They took your watch away from you one night, and you stayed for it anyway. Nobody minded. There are usually three or four people on the bridge now who aren't on the rota.`,
    hour: `You have one hour on the rota, like everybody else. You asked for the one that nobody wanted. People keep turning up to it.`,
    heater: `The heater was the last thing that you kept. It's in the middle of the floor, and you sit round it with your boots nearly touching the bars.`,
    radio: `The radio was the last thing that you kept. You all said your names into it, and then you did the names of the others. There was some of the night left over after that, so somebody told it a joke.`,
    songs: `The last thing that you kept was the little speaker. There were only three songs on it. Nobody had ever liked the second one, and by the morning you all knew the words.`,
    near: `You sat down at the nearer supper, because it was nearer. The other one still puts out a plate for you. It has been empty every night since, and they make sure that you see it.`,
    middle: `You eat standing up, in the gap between the two suppers. You did it once, to make a point. Now it's where you eat.`,
    both: `You eat in your quarters. Two plates come, from two different people. They've usually met at your door, and neither of them has said a word.`,
    ask: `You asked them at supper what was wrong. "Nothing, Commander," they said, all of them, at very nearly the same time.`,
    work: `Supper is for the work now. You ask, and they answer, and the answers are very good. It takes eleven minutes.`,
    go: `You leave the table early these days. You can hear them start to talk before you've got to the end of the corridor.`,
    again: `The calendar in the galley is on its second time round. It's wrong about what day it is, and everybody goes by it.`,
    ruled: `There's a new calendar in the galley, ruled by hand. It has thirteen months in it, because somebody miscounted, and nobody will hear of giving up the extra one.`,
    ink: `The calendar in the galley is still on its last page. People write on it all the same. By now it's nearly all ink.`
  }[how];
}

registerScenes({

  // PRE: The Living Ship is ahead | WRITES: last_night | DEATH: none
  // IMAGE: images/coats_passage.jpg (people-free)
  last_warm: {
    image: "images/coats_passage.jpg",
    onEnter: () => lastIsNot("last_warm"),
    text: () => {
      const f = state.flags, emb = numberWord(state.embryos), who = ["jiro", "elias", "mira"].find(isAlive);
      const third = toldThird(); // SUN-THIRD-RUN-05
      let t = third ? THIRD_LATE.last_warm(numberWord(visibleLivingCrewCount())) : `It has been warm for a while, but tonight is the first time that anybody has trusted it. There are ${numberWord(visibleLivingCrewCount())} coats on the hooks outside the galley, and nobody is watching theirs.`;
      if (f.crisis === "vent") t += ` There's a run of hooks at the end with nothing on them. People would sooner put a coat on the floor.`;
      t += `\n\n${{
        endure: `The order's up on the board. It says TOMORROW. Somebody has written AGAIN underneath, and somebody else has put a time for breakfast.`,
        hold: `The course is up on the board. People read it out to each other when they're waiting for the kettle. Nobody has started to pack.`,
        comfort: `You can hear the pipes knocking, all the way down the spine. That's your last order. People are asleep to the sound of it.`,
        transmission: `The lamp over the radio is out. You've sent what there was to send. Nobody has mentioned it, and somebody has hung a wet sock on the aerial lead.`
      }[f.final] || `Nobody has asked you today where you're going.`}`;
      t += `\n\nThere's one light on in the long passage. It's the number behind the glass over the vault's door, that says how many of the embryos are still good. ${who ? `${crewFirstName(who)} is standing in front of it in shirtsleeves.` : `There's a note stuck to the glass. COULD THE GALLEY HAVE THIS BULB, it says. FOUR WATTS. It isn't signed.`}`;
      t += third && who ? `\n\n${THIRD_LATE.last_warm_who(emb)[who]}` : {
        jiro: `\n\n"${emb.charAt(0).toUpperCase() + emb.slice(1)} percent," says Jiro. "It was ${emb} yesterday. The light behind it takes four watts, and three people have asked me for four watts." He doesn't tell you which three. "I said that I'd put it to you. I've put it."`,
        elias: `\n\n"The light on that takes four watts," says Elias. "It's been on the essential list since the yard. The galley wants it." He waits. "I was told to ask you, Commander. I wasn't told to like it."`,
        mira: `\n\n"The light on that takes four watts," says Mira. "The galley wants it for a second lamp. I told them that it isn't an engineering question. They said that was why they'd sent me."`
      }[who] || "";
      const look = who ? ` ${crewFirstName(who)} looks round at the noise, and then back at the number.` : "";
      t += third ? `\n\n${THIRD_LATE.last_warm_end(look)}` : `\n\nBehind you, in the galley, somebody gets to the end of a story, and they all go off at once.${look} It's about a dozen steps from here to there.`;
      return t;
    },
    choices: [
      { text: "Leave it lit. Put a chair in front of it.", next: "ending_check", flag: { last_night: "lit" } },
      { text: "Take the number down to the galley, and hang it where people eat.", next: "ending_check", flag: { last_night: "galley" } },
      { text: "Let the galley have the light. We all know what it says.", next: "ending_check", flag: { last_night: "unlit" } }
    ]
  },

  // PRE: Still Burning is ahead | WRITES: last_night | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  last_lamps: {
    image: "images/observation_bridge_alt_3.jpg",
    onEnter: () => lastIsNot("last_lamps"),
    text: () => {
      const dead = new Set(state.dead).size;
      let t = `You come up for your watch, and it isn't yours.

The rota's on the hatch, where it always is. Your name has been crossed out from ten at night until six in the morning, with a ruler. The hours are shared out underneath, in ${numberWord(visibleLivingCrewCount())} different kinds of handwriting. ${dead > 1 ? `There's a line for each of the dead as well, and nobody has filled those in.` : `There's a line for ${crewFirstName(state.dead[0] || "rourke")} as well, and nobody has filled it in.`}

They've taken your night watch off you, so that you can sleep. They've all found some reason to be on the bridge, to see how you take it. `;
      t += {
        hold: `The planet's up on the forward screen. It's about as big as a crumb. People keep going over to look at it, and coming back.`,
        comfort: `It's warm enough to sit about in your shirt. That was your last order, and they've all got their sleeves rolled up, as if to show you.`,
        transmission: `The headset's on its hook. Every so often somebody holds it to one ear, and shakes their head, and hangs it up again.`
      }[state.flags.final] || `There's nothing on the forward screen, so they've turned it down, and they can see each other.`;
      t += "\n\n" + lastVoices({
        amara: `"We took a vote," says Amara. "You weren't told, because you'd have come."`,
        elias: `"The ruler was my idea," says Elias.`,
        sela: `"I have four until five," says Sela. "I will not touch anything. I have been told that this is the whole of the job."`,
        mira: `"I've moved the ${state.flags.final === "comfort" ? "hull" : "drive"} alarm off your bunk," says Mira. "It goes to mine now. I've tested it twice. I enjoyed the second time."`,
        lena: `"You've been up for twenty-two hours," says Lena. "I'm not being kind. I'm reading it off your eyes."`,
        tomas: `"I made something for whoever's up," says Tomas, "and I made too much of it, so there'll have to be a few of us."`,
        jiro: `"Two until three," says Jiro. "I asked for it. Nothing has ever happened between two and three. I've looked."`,
        vess: `"Relieving the watch," says Vess. She leaves a gap. "This is where you go to bed."`
      }, 3);
      t += `\n\nNobody has asked you for an order all evening. They're only waiting to see if you'll go to bed.`;
      return t;
    },
    choices: [
      { text: "Go to bed, and let them have it.", next: "ending_check", flag: { last_night: "bed" } },
      { text: "Stay. Find a seat at the back, and don't touch anything.", next: "ending_check", flag: { last_night: "sit" } },
      { text: "Ask for one hour, like everybody else. Whichever nobody wants.", next: "ending_check", flag: { last_night: "hour" } }
    ]
  },

  // PRE: The Quiet Ship is ahead | WRITES: last_night | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  last_fan: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => lastIsNot("last_fan"),
    text: () => {
      const alone = nearlyAlone(), name = lastOneName();
      let t = `${!alone ? "You've all" : name ? `You and ${name} have` : "You've"} moved into the observation blister. It's small, and it has a window.`;
      if (new Set(state.dead).size > 2) t += ` ${!alone ? "Somebody has" : name ? `${name} has` : "You've"} brought up all the blankets, and there are more than you need.`;
      t += `\n\n${{
        turn: `She got about a third of the way round before she stopped. The stars out there aren't ones that you know.`,
        hold: `The planet's dead ahead somewhere. She's still pointed at it.`,
        comfort: `It isn't cold yet. That was the last order, and it was carried out.`,
        transmission: `Your message is still going. It'll be going for a long time after this.`
      }[state.flags.final] || `Nobody has said the word "tomorrow" all day. It used to be the order.`}`;
      t += `\n\nThere's a list of what's still running. It used to go to four pages. Now it's the vault, the fans, and three things that she'd run without: the heater, the radio, and the little speaker from the galley.\n\n`;
      t += lastVoices({
        mira: `"There's enough for one of them until morning," says Mira. "I've done it on paper three ways, and it's still one. I'd like you to pick."`,
        jiro: `"It adds up to one of them until morning," says Jiro. "I did it again, and it's still one. I'm only telling you what it adds up to."`,
        elias: `"One of them until morning," says Elias. "Not two. Say which, Commander. I'll do the switches."`,
        lena: `"I can keep one of them going until morning," says Lena. "Don't ask me for two. I've done this sum before, with people in it. This is the easy one."`,
        tomas: `"It's one of them until the morning," says Tomas. "With all three on, we'd be in the dark by nine, and I never saw the point of a supper that was over in an hour. But you say which."`,
        amara: `"One of them gets us to morning," says Amara. "I'd have liked all three, like a party. But I'd like the morning more, love."`,
        sela: `"One of them will last until morning," says Sela. "I do not mind which one it is. I would like it to be the same one for ${alone ? "both" : "all"} of us."`,
        vess: `"One until morning," says Vess. She looks up. "I did this part by myself once. It's better with somebody to ask."`
      }, 1) || `There's enough for one of them until morning. You read that out, though there's nobody to read it to.`;
      return t;
    },
    choices: [
      { text: "The heater.", next: "ending_check", flag: { last_night: "heater" } },
      { get text() { return visibleLivingCrewCount() ? `The radio. We'll say who we were.` : `The radio. I'll say who we were.`; }, next: "ending_check", flag: { last_night: "radio" } },
      { text: "The speaker, and whatever's on it.", next: "ending_check", flag: { last_night: "songs" } }
    ]
  },

  // PRE: Fracture is ahead | WRITES: last_night | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  last_plates: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => lastIsNot("last_plates"),
    text: () => {
      if (fractureObeys()) {
        const who = ["elias", "jiro", "mira", "lena", "tomas", "amara", "sela", "vess"].find(isAlive);
        return `Supper's at six. At six, everybody's there.

They stand up when you come in. You never asked them to. You sit down, and then they sit down, and for a while there are only the forks.

"It's good soup," you say.

"${who === "sela" ? "It is" : "Yes"}, Commander," says ${who ? crewFirstName(who) : "somebody"}. Everybody agrees that it's good soup.

You ask for the salt. Three hands get to it at the same time, and then none of them wants to be the one that picked it up.

Your last order's on the wall by the hatch. Somebody has put it in a frame.`;
      }
      const either = ["mira", "vess"].filter(isAlive); // they lean to neither side
      const [far, near] = ["future", "living"].map(side => voicesFor(side).map(endingFirstName));
      const seats = far.length && near.length ? `At one end of the galley it's ${inWords(far)}. At the other it's ${inWords(near)}.` : `There's one at each end of the galley, and a good deal of floor in the middle.`;
      return `You're late, and both of the suppers have started.

${seats}${either.length ? ` ${namesOf(either)} ${either.length > 1 ? "are" : "is"} eating in the doorway, so as not to choose.` : ``} ${Math.min(far.length, near.length) > 1 ? `They stop talking` : `They put their spoons down`} when you come in. They do it at exactly the same moment. ${livesLove() && state.flags.lamp !== "apart" && ["lena", "elias"].every(isAlive) ? "Two of them will go to the same bunk tonight, all the same." : "It's the first thing they've done together all week."}

Your last order's on the wall. There are two copies of it, one at each end, and they've underlined different words.

There's a plate for you at both ends. You can see from their faces that neither side had told the other. Where do you sit?`;
    },
    get choices() {
      return fractureObeys() ? [
        { text: "\"What's wrong?\"", next: "ending_check", flag: { last_night: "ask" } },
        { text: "Ask about the work. They'll answer that.", next: "ending_check", flag: { last_night: "work" } },
        { text: "Finish quickly, and leave them to it.", next: "ending_check", flag: { last_night: "go" } }
      ] : [
        { text: "Sit down at the nearer table.", next: "ending_check", flag: { last_night: "near" } },
        { text: "Eat standing up, in the middle.", next: "ending_check", flag: { last_night: "middle" } },
        { text: "Take both plates, and go and eat in your quarters.", next: "ending_check", flag: { last_night: "both" } }
      ];
    }
  },

  // PRE: The Long Dark is ahead | WRITES: last_night | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  last_calendar: {
    image: "images/galley.jpg",
    onEnter: () => lastIsNot("last_calendar"),
    text: () => {
      let t = `There's a calendar in the galley. The yard gave one to every ship. It has a picture of a different ship for every month, and none of them looks anything like yours.

Tonight it runs out.

Nobody had thought about that. People have come in for something hot, and now they're standing in front of the last page with their mugs. `;
      t += {
        hold: `The planet isn't on it. Whoever printed it had never heard of the planet.`,
        comfort: `It's warm in here, at any rate. The corners have started to curl.`,
        transmission: `"We could've asked for a new one," somebody says, "when we sent the message."`
      }[state.flags.final] || `"One day at a time," somebody says. That was the order. "Right. Which one?"`;
      t += "\n\n" + lastVoices({
        jiro: `"It's a Tuesday tomorrow," says Jiro. "I can give you that. I can't give you a Tuesday of what."`,
        tomas: `"I went to cross off today," says Tomas, "the way I do, and I had the pencil in my hand, and there wasn't anything after it."`,
        amara: `"The beans don't go by it," says Amara. "I do, though, love. I like to see my birthday coming, so I can say it isn't."`,
        lena: `"I've got charts that need a date on them," says Lena. "I can't put 'later.' I tried it. It looks terrible on a dressing."`,
        mira: `"I can give you hours," says Mira. "I have hours to the second. I offered. Nobody wants hours."`,
        sela: `"I have the names in order," says Sela. "I do not have them by day. I would like there to be a day."`,
        elias: `"The log wants a date," says Elias. "It won't take a blank."`,
        vess: `"I used a wall," says Vess. "One scratch a day." She thinks about it. "You want to do it somewhere you can't see from the bunk."`
      }, 2);
      t += `\n\nThen they all look round at you. It isn't much of an emergency. Somebody has to say something, all the same.`;
      return t;
    },
    choices: [
      { text: "Turn back to the first page, and start again.", next: "ending_check", flag: { last_night: "again" } },
      { text: "Find a ruler, and make a new one.", next: "ending_check", flag: { last_night: "ruled" } },
      { text: "Leave it there. Write underneath.", next: "ending_check", flag: { last_night: "ink" } }
    ]
  }
});
