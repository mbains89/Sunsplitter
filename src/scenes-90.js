// Sunsplitter — scenes-90.js
// SUN-EARLY-EVENTS-01 (L-067): five more things that can happen before the lower ring fails.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: event_mouse; event_course, course_test; event_cold, cold_night; event_birthday; event_hum
// SPINE: entries of EVENT_GROUPS.act1 (src/state.js). A run draws the Deck 4 seal and three of the other eight, and passes
//   over the three that last run drew. Every way out points at seal_or_food, and eventHandoff sends the run on from there.
// PRECONDITIONS: none on who is aboard. In these days that is Lena, Elias, Mira, Amara and Sela, each gated by isAlive.
// STATE WRITES: flags mouse, course_done, cold, cold_by, birthday, hum, by choice; declared integrity, supplies, cohesion
//   and embryos; small affinity, trust and lean.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated. The people the ship wishes a happy birthday
//   never boarded; they are first names on a list, and nobody says what became of them.
// CANON ADDED, true only in runs that draw it: a mouse; a compulsory course; one night without heat; the ship's list of
//   birthdays; a duct that sings.
// IMAGE: REUSE of people-free plates only. Wanted: a mouse on a shelf of tins; six people asleep under one tarpaulin.
// CHRONOLOGY: VC-02, between the first orders and the alarm.
// ═════════════════════════════════════════════════════════════════

const COLD_BESIDE = {
  lena: `Lena's feet are like two pieces of the hull, and she puts them on you without asking. "Circulation," she says into the dark. "It's a medical opinion." In a while she stops shivering. Neither of you mentions that you've stopped too.`,
  mira: `Mira lies as straight as a ruler. "You're thirty-six point nine," she says. "I'm thirty-six point one. It'll take about ten minutes." It takes about ten minutes. She doesn't move away when it's done.`,
  amara: `"Budge up," says Amara, and puts half a blanket over you that smells of tomatoes. She talks, very quietly, about nothing at all, about a dog that she had. You don't hear the end of it. You never do find out about the dog.`,
  sela: `Sela asks first. "May I?" she says. Then she puts her back against yours, carefully, like somebody setting down a glass. You can feel her breathing. At some point in the night she says a name, and it isn't yours, and you don't tell her.`,
  elias: `Elias is on the outside, facing the door, with his boots on. "Am I off duty, Commander?" he says. By the time you've answered, he's snoring. Nobody aboard is brave enough to tell him in the morning.`
};

// The line that time_pass keeps for each of them. Text only.
function earlyEventsText() {
  const f = state.flags, lines = [];
  if (f.mouse === "berthed") lines.push(`Berth nineteen has a very small blanket on it. The register says that it's taken.`);
  else if (f.mouse === "trapped") lines.push(`Nothing has been at the beans. Nobody has said how quiet the stores are at night.`);
  else if (f.mouse === "free") lines.push(`Something has been at the beans again. It's only ever one, and it's always from the same end.`);
  if (f.course_done === "all") lines.push(`There are six certificates taped up by the airlock. All six are for lifting.`);
  else if (f.course_done === "you") lines.push(`All six certificates came out of the printer by your desk, one after another. Nobody has asked you what was in the course.`);
  else if (f.course_done === "broken") lines.push(`The doors open when you walk up to them now. They also open when you don't.`);
  if (f.cold === "together") lines.push(`The heat has been back for days. There are still more blankets in the galley than there are in the berths.`);
  else if (f.cold === "ice") lines.push(`There are chip marks all the way round the vent in the galley. The heat has been back for days. People still hold their hands out to it when they go by.`);
  else if (f.cold === "vault") lines.push(`The heat has been back for days. Under the number on the vault board, somebody has written: THAT WAS US, KEEPING WARM.`);
  if (f.birthday === "cake") lines.push(`There was a birthday again this morning. Somebody had already put the kettle on.`);
  else if (f.birthday === "answered") lines.push(`Every morning, when the speaker has said its name, whoever is nearest says "thank you." It has started to leave a gap for it.`);
  if (f.hum === "kept") lines.push(`People have begun to sing over their work. They're all in the same key, and they haven't noticed.`);
  else if (f.hum === "tuned") lines.push(`At night the long duct holds its one low note. You've found that you can't get to sleep without it.`);
  lines.push(...earlyAlarmLines("soon")); // SUN-EARLY-DANGERS-01
  return lines.length ? `\n\n${lines.join(" ")}` : "";
}

// One line in the ending, for whichever of them mattered most. Text only.
function earlyEventsEndingLine(title) {
  const f = state.flags, by = f.cold_by && isAlive(f.cold_by) ? f.cold_by : null;
  if (f.mouse === "berthed") return title === "Landfall" ? `Nineteen went down the ramp in somebody's pocket. It was the first of you to run.`
    : `The mouse in berth nineteen is on the register, between two people who never came. It's the only one aboard who has put on weight.`;
  if (f.mouse === "free") return `Something still takes one bean a night, from the same end. It has never been seen again, and it's on every inventory.`;
  if (f.birthday === "cake" || f.birthday === "answered") return `The speaker still says a name every morning, and wishes it a happy birthday. You've all got quite fond of them. You know who likes to be sung to.`;
  const [alarm] = earlyAlarmLines("ending"); if (alarm) return alarm; // SUN-EARLY-DANGERS-01
  if (by) return `Now and then the heat drops by a degree at night, and nobody reports it. You have an idea that it's ${crewFirstName(by)}.`;
  if (f.cold === "together" && visibleLivingCrewCount() > 1) return `Now and then the heat drops by a degree at night, and nobody reports it. People just turn up in the galley with their blankets.`;
  if (f.hum === "kept" || f.hum === "tuned") return `The long duct still has its one note. If it ever stopped you ${nearlyAlone() ? "would" : "would all"} be awake in a second.`;
  if (f.course_done === "all" && !nearlyAlone()) return `Everyone aboard is certified to lift a box. It's the only thing that all of you are certified to do.`;
  return "";
}

registerScenes({

  // PRE: act1 draw | WRITES: mouse by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: images/mouse_in_stores.jpg (people-free)
  event_mouse: {
    image: "images/mouse_in_stores.jpg",
    text: () => {
      let t = `There's a hole in the bean sack. You could get a thumb into it, and it's very neat.

That night you go and stand in the stores with the light off, and in a while there's a small dry sound. You switch the light on.

It's a mouse.

It's sitting on a tin of peaches with a bean in both hands. It looks at you. It doesn't stop chewing.`;
      if (isAlive("amara")) t += `\n\n"Oh, you little article," Amara breathes, behind you. "That's my seed stock you've got there." She sounds as if she might cry, and you can't tell which way.`;
      if (isAlive("elias")) t += `\n\n"It got past me," says Elias. He's having some trouble with this. "I had eyes on every single thing that came through that tube."`;
      if (isAlive("sela")) t += `\n\n"Then there are more of us than we thought," says Sela.`;
      if (isAlive("lena")) t += `\n\n"They carry about forty things that I can't treat," says Lena. She has come closer than anyone else. "Look at its hands."`;
      return t;
    },
    choices: [
      { text: "Set a trap. We can't feed it.", next: "seal_or_food", effects: { supplies: 4, integrity: 5, cohesion: -5 }, flag: { mouse: "trapped" }, lean: { future: 1 },
        reply: [`It takes one night. It had started on the wiring. You do it yourself, and you don't tell anybody when. In the morning the bean sack has been mended, with very small stitches, and nobody will say who did that either.`] },
      { text: "Put it on the register. Give it a berth.", next: "seal_or_food", effects: { supplies: -3, cohesion: 6 }, flag: { mouse: "berthed" }, lean: { living: 1 }, affinity: { sela: 3, lena: 2 },
        reply: [`The inventory system asks for a name, a date of birth and next of kin. You put down "Nineteen," because that's the berth. For next of kin somebody has typed ALL OF US before you can stop them.`] },
      { text: "Turn the light off. You didn't see anything.", next: "seal_or_food", flag: { mouse: "free" },
        reply: [`You turn it off. There's a silence in the dark, of somebody thinking it over. Then the chewing starts again.`] }
    ]
  },

  // PRE: act1 draw | WRITES: course_done = "broken", by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  event_course: {
    image: "images/galley.jpg",
    text: () => {
      let t = `At six in the morning every door on the ship locks itself.

GOOD MORNING, say the walls. OUR RECORDS SHOW THAT YOU HAVE NOT COMPLETED YOUR ANNUAL SAFETY COURSE. YOUR DOOR WILL OPEN WHEN YOU HAVE PASSED. THIS SHOULD TAKE ABOUT FORTY MINUTES. LET'S BEGIN WITH LIFTING.

A picture has come up in the galley, of a man picking up a box. He looks very happy.`;
      // SUN-GRIPPING-ALARMS-01: one of them is behind one of the doors, and it's the cold store.
      if (isAlive("amara")) t += `\n\nEverybody's in here with you but Amara. She'd only gone into the cold store for a cup of beans. "I'm grand, love," she calls, through the door. "I've my coat on."\n\nHer coat is on the hook next to you.`;
      if (isAlive("lena")) t += isAlive("amara") ? `\n\n"It's nine below in there," says Lena, quietly. "She can have forty minutes. She can't have fifty."`
        : `\n\n"He's going to hurt his back," says Lena, watching the man with the box.`;
      if (isAlive("mira")) t += `\n\n"I can take the lock controller out," says Mira. "It also runs the pressure doors, and I can't promise that they'll shut again."`;
      if (isAlive("elias")) t += `\n\n"I passed this in March," says Elias, to the wall. The wall says that it has no record of that.`;
      return t;
    },
    get choices() { return [
      { text: "Everybody sit down. We're going to pass.", next: "course_test" },
      { text: isAlive("amara") ? "Do it yourself, as each of them. Do Amara's first." : "Log in as each of them, and do it yourself.", next: "seal_or_food", effects: { cohesion: -1, integrity: 7 }, flag: { course_done: "you" },
        reply: [{ who: "amara", text: `You do hers in twenty-six minutes, without reading any of it. She comes out with the beans, and somebody has to undo her fingers from the cup.` },
          `The rest of them take you until ten. There's a part about valves, and by the last time through you do the valves while you're at it. Everybody else has gone back to sleep.`] },
      { text: "Take out the lock controller.", next: "seal_or_food", effects: { integrity: -4, cohesion: 4 }, flag: { course_done: "broken" },
        reply: [`The voice says WELL DONE, very slowly, and gets deeper, and stops. Every door on the ship opens at once. So does the oven. Two of the pressure doors won't shut again.`,
          { who: "amara", text: `Amara walks out past everybody, and puts her coat on, and stands in front of the oven with her back to you. "I'd have been grand," she says, when she can.` }] }
    ]; }
  },

  // PRE: event_course | WRITES: course_done = "all"; declared supplies and cohesion | DEATH: none | IMAGE: as above
  course_test: {
    image: "images/galley.jpg",
    text: () => {
      let t = `The lifting goes well. So does the part about wet floors. Then there's a test, and everybody has to agree on one answer.

QUESTION NINE. IN THE EVENT OF AN EMERGENCY THAT AFFECTS THE WHOLE SITE, WHO SHOULD YOU NOTIFY FIRST?

It gives you a box to type in. The man is standing next to it with his thumbs up.

No one says anything for a bit.`;
      if (isAlive("amara")) t += `\n\n"Well, that's a good question," says Amara, through the door, "isn't it." You can hear her stamping her feet.`;
      if (isAlive("sela")) t += `\n\n"The answer it wants is a supervisor," says Sela. "I do not think that it is the right answer. I only think that it is the one it wants."`;
      if (isAlive("lena")) t += `\n\n"I didn't notify anybody," says Lena. "I had a queue out of the door, and I got to number forty-one." She looks at the man with his thumbs up. "Type something."`;
      return t;
    },
    choices: [
      { text: "Type YOUR SUPERVISOR.", next: "seal_or_food", effects: { cohesion: 3, integrity: 3 }, flag: { course_done: "all" },
        reply: [`CORRECT! say the walls. The doors open.`, { who: "amara", text: `Amara comes out blue, with the beans. There are four coats round her before she can say anything, and one of them's hers.` }] },
      { text: "Type EACH OTHER.", next: "seal_or_food", effects: { cohesion: 6, supplies: -2 }, flag: { course_done: "all" }, lean: { living: 1 },
        reply: [`THAT IS NOT CORRECT, say the walls. LET'S GO BACK TO LIFTING.`, { who: "amara", text: `"Don't you dare change it," says Amara's voice. A blanket will go under the door of the cold store, it turns out, if you feed it through one corner at a time. So will toast.` },
          `You do the whole course three more times, and at question nine you type the same thing. The last time, it says CORRECT! You never find out why.`] },
      { text: "Leave the box empty, and press the button.", next: "seal_or_food", effects: { cohesion: 1, integrity: 4 }, flag: { course_done: "all" },
        reply: [`It thinks about that for longer than it has thought about anything. THANK YOU FOR YOUR HONESTY, say the walls. The doors open.`, { who: "amara", text: `"What did you put?" says Amara, into somebody else's collar. You tell her. "Well," she says. "It's what happened."` }] }
    ]
  },

  // PRE: act1 draw | WRITES: cold by choice; declared integrity, supplies, cohesion, embryos | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_5.jpg (people-free)
  event_cold: {
    image: "images/corridor_pressure_5.jpg",
    text: () => {
      // SUN-GRIPPING-ALARMS-01: the cold is somebody's. Sela has stopped shivering, and she thinks that it's good news.
      let t = `The heat goes off at about ten at night. By eleven there's frost on the inside of the galley hatch.`;
      if (isAlive("mira")) t += `\n\nMira: One exchanger, blocked with ice. It'll thaw by itself by six. Before anybody asks, no, I can't hit it. We lose four degrees an hour until then.`;
      else t += `\n\nOne of the exchangers has blocked itself with ice. It'll thaw by itself by six. Until then the ship loses four degrees an hour.`;
      if (isAlive("sela")) t += `\n\nSela is at the end of the table, sitting very straight. An hour ago you could hear her teeth.\n\nSela: I am quite comfortable now. I have stopped being cold.`;
      if (isAlive("lena")) t += isAlive("sela")
        ? `\n\nLena: That's not what that means.\n\nShe has her own coat off already, and she's doing it up on Sela, all the way to the chin.\n\nLena: Nobody sleeps alone tonight. That isn't an invitation. That's what it says in the book.`
        : `\n\nLena: Nobody sleeps alone tonight. That isn't an invitation. That's what it says in the book.`;
      if (isAlive("elias")) t += `\n\nElias: The galley's the smallest. It's got one door. I'd put everybody in there.`;
      t += `\n\nThe vault has a power line of its own, and that hasn't stopped. What do we do until six?`;
      return t;
    },
    get choices() { return [
      { text: "Everybody sleeps in the galley. Every blanket, in one heap.", next: "cold_night", effects: { cohesion: 5 }, flag: { cold: "together" }, lean: { living: 1 } },
      { text: "Heat the ship off the vault's power until morning.", next: "seal_or_food", effects: { embryos: -3, integrity: 3, cohesion: 2 }, flag: { cold: "vault" }, lean: { living: 1 },
        reply: [`It comes through the vents at about midnight, and it smells faintly of metal.`,
          { who: "sela", text: `By one o'clock Sela is shivering so hard that the bench rattles. ${isAlive("lena") ? `"There she is," says Lena. She sits down, all at once, on the deck.` : `It's the best thing that you've heard all night.`}` },
          `In the morning the number on the vault board has gone down. Nobody asks where the heat came from.`] },
      { text: "Everybody up. We chip the ice off by hand.", next: "seal_or_food", effects: { integrity: 9, supplies: -3, cohesion: -2 }, flag: { cold: "ice" }, lean: { future: 1 },
        reply: [{ who: "sela", text: `Sela holds the lamp. ${isAlive("lena") ? `Lena makes her sing the whole time, so that somebody will know if she stops.` : `You make her sing the whole time, so that you'll know if she stops.`} It's hymns. There are a great many verses.` },
          `It's done by twenty to three. You all stand round the vent with your hands out, and nobody has any feeling in them. There's soup. It's most of tomorrow's.`] }
    ]; }
  },

  // PRE: event_cold, everybody in the galley | WRITES: cold_by, by choice; affinity | DEATH: none | IMAGE: REUSE images/galley.jpg
  cold_night: {
    image: "images/galley.jpg",
    text: () => {
      let t = `You drag in everything that's soft. There are blankets, and coats, and the cover off the lifeboat that you haven't got. When it's all in a heap it comes up to your waist, and there's just about room for everybody, if nobody minds.

People stand around the edge of it, being polite.

Then the lamp goes out. It's the cold that's done it. After that it's a good deal easier.`;
      if (isAlive("amara")) t += `\n\n"Whose elbow is that?" says Amara's voice.`;
      if (isAlive("elias")) t += `\n\n"Mine," says Elias's.`;
      if (isAlive("lena")) t += `\n\n"If anyone gets pregnant tonight, I'm not delivering it," says Lena's.`;
      if (isAlive("sela")) t += `\n\nThey've put Sela in the middle. "I do not need the middle," says Sela. Then her teeth start again, and ${isAlive("lena") ? `Lena says, "Good girl," as if she'd won something` : `everybody lies there and listens to them, and is glad`}.`;
      t += `\n\nThere's one place left. You've got some choice about where it is.`;
      return t;
    },
    get choices() {
      const opts = ["lena", "mira", "amara", "sela", "elias"].filter(isAlive).map(who => ({
        text: `Get in beside ${crewFirstName(who)}.`, next: "seal_or_food", alive: who, flag: { cold_by: who }, affinity: { [who]: 6 }, reply: [COLD_BESIDE[who]] }));
      opts.push({ text: "Sit up by the hatch, and keep an ear on the ice.", next: "seal_or_food", effects: { integrity: 1 },
        reply: [`You sit with your back against the door. At about four, somebody's arm comes out of the heap, with a blanket on the end of it, and waves it around until it finds you. You never see whose arm it was.`] });
      return opts;
    }
  },

  // PRE: act1 draw | WRITES: birthday by choice; declared supplies, cohesion, integrity | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  event_birthday: {
    image: "images/galley.jpg",
    text: () => {
      let t = `HAPPY BIRTHDAY, DANIEL, says the ship.

It says it at breakfast, on every speaker, and it plays four bars of a tune. There's nobody aboard called Daniel. There's a berth with his name on it. It's got a folded towel at one end, and a small wrapped soap.

There were hundreds of people who were supposed to be here, and somebody very kind must have typed all of their birthdays in.`;
      if (isAlive("mira")) t += `\n\n"It's a list," says Mira. "It's one file. I can delete it in about a second." She has her hand on the panel. She hasn't got any further than that.`;
      if (isAlive("lena")) t += `\n\n"There's another one tomorrow," says Lena, reading over her cup. "There are two on Thursday. Thursday's twins."`;
      if (isAlive("amara")) t += `\n\n"I had them all on my list," Amara says. "I only had the berths. I never had the birthdays."`;
      return t;
    },
    choices: [
      { text: "Turn it off. Nobody should have to hear that every morning.", next: "seal_or_food", effects: { integrity: 6, cohesion: -2 }, flag: { birthday: "off" }, lean: { future: 1 },
        reply: [`The speakers go back to being alarms, and all of them work. The tune stops after two bars. It's very quiet at breakfast the next day. At about the time it would have been, two people look up at the speaker, and then at each other, and then at their food.`] },
      { text: "Bake something. It's Daniel's birthday.", next: "seal_or_food", effects: { supplies: -4, cohesion: 7 }, flag: { birthday: "cake" }, lean: { living: 1 },
        reply: [`It's made of paste, mostly, and it leans. There's an argument about how old he'd be. In the end you put on one candle, and it's really a fuse. Somebody has to blow it out for him. You all do it.`] },
      { text: "\"Thank you,\" you say to the speaker.", next: "seal_or_food", effects: { cohesion: 3 }, flag: { birthday: "answered" },
        reply: [`YOU'RE WELCOME, DANIEL, says the ship.`] }
    ]
  },

  // PRE: act1 draw | WRITES: hum by choice; declared integrity, supplies, cohesion | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_4.jpg (people-free)
  event_hum: {
    image: "images/corridor_pressure_4.jpg",
    text: () => {
      let t = `The ship has started to sing.

It's one note. It comes out of the long duct on the habitation deck, and it goes on for as long as the fans do. It isn't loud. You can feel it in your back teeth, though, and if you hum anything at all you find that you're humming that.`;
      if (isAlive("mira")) t += `\n\nMira finds it in ten minutes. "It isn't a hum. It's a leak," she says. "The duct has split, forty millimeters, and the air goes past it like breath over a bottle. It's a G. It'll get longer. Will everybody please stop telling me that it's pretty?"`;
      else t += `\n\nIt's a split in the duct, about as long as your finger. The air goes past it like breath over the top of a bottle. It'll get longer.`;
      if (isAlive("sela")) t += `\n\nSela has moved her blanket so that she's underneath it. "I would like it to stay," she says. "It was so quiet before. I had not said so to anyone."`;
      if (isAlive("elias")) t += `\n\n"It goes," says Elias. "If somebody's in trouble down there, I can't hear them past that." He says it to you, because Sela is looking at him.`;
      return t;
    },
    choices: [
      { text: "Mend it.", next: "seal_or_food", effects: { integrity: 9, cohesion: -3 }, flag: { hum: "mended" }, lean: { future: 1 }, trust: { elias: 3 },
        reply: [`It takes a patch, and a clamp, and twenty minutes. The note goes up, and gets thin, and it's gone. Everybody aboard stops what they're doing. You hadn't known that the ship made so many other noises.`] },
      { text: "Leave it. Let it sing.", next: "seal_or_food", effects: { integrity: -3, cohesion: 6 }, flag: { hum: "kept" }, lean: { living: 1 }, affinity: { sela: 4 },
        reply: [`By the end of the week somebody has found the fifth above it, on a length of pipe. By the end of the week after that there's a tune.`] },
      { text: "Put a sleeve on it, and slide it until everyone can stand the note.", next: "seal_or_food", effects: { integrity: 4, cohesion: 1 }, flag: { hum: "tuned" }, affinity: { mira: 4 },
        reply: [`It takes the whole crew and most of the evening. "Down," somebody shouts, along the corridor. "Down. Too far. There." It settles about an octave lower, and it's hardly a sound at all. It's more like somebody large, asleep in the next room.`] }
    ]
  }
});
