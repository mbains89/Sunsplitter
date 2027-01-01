// Sunsplitter — scenes-95.js
// SUN-MORE-PLACES-02 (L-068): two more places on the course map, a beehive and an all-night diner.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_hive, hive_wall, hive_telling; stop_diner, diner_counter, diner_close
// SPINE: each stop is entered only from the course map, and every way out goes to course_back.
// PRECONDITIONS: none on who is aboard. Tomas and Jiro speak only when they are living and aboard.
// STATE WRITES: flags hive ("aboard" | "honey" | "told" | "passed"), hive_told ("dead" | "going" | "quiet"),
//   diner ("pie" | "tab" | "beans" | "passed"), diner_end ("closed" | "open" | "truth"); declared supplies, integrity
//   and cohesion; small trust, affinity and lean.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive. The dead are named to the bees by
//   somebody living, and only those in state.dead.
// CANON ADDED, true only in runs that stop there: twelve hives that went round the ring on a timetable; a diner for tug
//   pilots with forty-one people still out. Nobody says what became of the forty-one.
// IMAGE: people-free plates only; the diner has two of its own. Wanted: the ball of bees behind the glass.
// CHRONOLOGY: VC-05, wherever the course map opens.
// ═════════════════════════════════════════════════════════════════

const theDeadNamed = () => [...new Set(state.dead)].filter(who => crew[who]).map(crewFirstName);

registerScenes({

  // PRE: the course map | WRITES: hive = "passed", by choice | DEATH: none
  // IMAGE: REUSE images/abandoned_sealed.jpg (people-free)
  stop_hive: {
    image: "images/abandoned_sealed.jpg",
    text: () => {
      let t = `It's a shed. It has a pitched roof. There's nothing up here for a roof to keep off, and somebody gave it one all the same.

On the door it says POLLINATION. There's a timetable next to it, in a frame, like the one for a bread van. Mondays, ring hydroponics. Tuesdays, the hospital garden. Wednesdays, the school. Under the timetable there is a notice: PLEASE DO NOT SLAM.

It has been without power since the first day. The reading from inside is thirty-four degrees.`;
      if (isAlive("mira")) t += `\n\n"There's no heater," says Mira. She checks again. "Something in there is thirty-four degrees on purpose."`;
      if (isAlive("amara")) t += `\n\nAmara hasn't said anything. She has put her glove flat on the door. You put yours beside it, and you can feel it too. It's humming.`;
      else t += `\n\nYou put your glove flat on the door. You can feel it in your wrist. It's humming.`;
      return t;
    },
    choices: [
      { text: "Go in. Close the door gently.", next: "hive_wall" },
      { text: "Leave them to it. Take the panels off the roof.", next: "course_back", effects: { integrity: 4 }, flag: { hive: "passed" },
        reply: [`They're good panels, and they come off without any noise. You make sure of that. When you let go of the shed it's still at thirty-four degrees.`] }
    ]
  },

  // PRE: stop_hive | WRITES: hive by choice; declared supplies, integrity and cohesion | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg (people-free)
  hive_wall: {
    image: "images/hydroponics.jpg",
    text: () => {
      let t = `There are twelve hives along the wall, and each of them has a glass side, so that schools could see in.

Eleven are empty. They aren't dead. They're clean. Every cell has been emptied, and wiped, and the wax has been carried off. It took you a moment to see where to. It has gone next door, a mouthful at a time.

In the twelfth there is a ball about the size of your head. It's bees. All of them that are left are in there, holding on to each other. The ones on the outside are shivering, hard, to keep the middle warm, and every so often one of them lets go of the edge and pushes in, and another one comes out and takes its place.

They've been doing that since the day the power went.`;
      if (isAlive("amara")) t += `\n\n"I signed the form," Amara says. "Extinct. I'd a pen in my hand and I signed it." She's whispering. "They hadn't seen the form."`;
      if (isAlive("elias")) t += `\n\nElias watches the changeover for some time. "They've got a watch rota," he says.`;
      if (isAlive("tomas")) t += `\n\n"You have to tell them," says Tomas. He has taken his cap off. "When there's a death in the house. You go out and knock on the hive and you say who it was. If nobody tells them, they leave. My grandmother did it in her slippers."`;
      else t += `\n\nThere's an old card pinned to the frame of the twelfth, in a keeper's handwriting. TELL THEM, it says. BIRTHS, DEATHS AND MOVING HOUSE. KNOCK FIRST.`;
      return t;
    },
    choices: [
      { text: "Cut the frame loose. They're coming home with us.", next: "hive_telling", effects: { integrity: -3, supplies: 3 }, flag: { hive: "aboard" }, lean: { living: 2 }, affinity: { amara: 6 }, trust: { tomas: 5 },
        get reply() { return [`It takes ${visibleLivingCrewCount() >= 4 ? "four people" : visibleLivingCrewCount() ? "all of you" : "you most of a day"} and all the blankets, and you carry it as you'd carry a full bowl. It goes in hydroponics, at the far end, where the light is best. Nobody slams anything.`]; } },
      { text: "Take one comb. Leave them the rest.", next: "course_back", effects: { supplies: 9 }, flag: { hive: "honey" }, trust: { mira: 3, elias: 2 },
        reply: [`It weighs as much as a small child. You do it with your bare hands, because gloves are clumsy, and nobody gets stung. They're much too busy to be angry. That night there's honey on everything. People have forgotten that it tastes of a place.`] },
      { text: "Knock on the glass, and tell them. Then leave them be.", next: "course_back", effects: { cohesion: 5 }, flag: { hive: "told" }, trust: { sela: 4, tomas: 4 },
        reply: `You knock first. You say who has died. You say that there isn't anybody in the house anymore, and that they are not to wait. The ball goes on turning itself inside out, very slowly. You could swear that the note changes. You put your hand on the glass until it's warm.` }
    ]
  },

  // PRE: hive_wall, brought aboard | WRITES: hive_told by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg (people-free)
  hive_telling: {
    image: "images/hydroponics.jpg",
    text: () => {
      let t = `By the second day the ball has come undone. They're all over the glass, and a few of them have found the way out, and are walking up and down on ${state.flags.tug_tree === "bay" || state.flags.tug_tree && state.flags.tug_end === "planted" ? "the lemon tree" : "a tomato"} as if they were thinking of buying it.

One of them has stung the first person who came to look. ${isAlive("elias") ? `It was Elias. He has shown ${nearlyAlone() ? "you, twice" : "everybody"}.` : visibleLivingCrewCount() ? `It is the talk of the ship.` : `It was you.`}`;
      t += isAlive("tomas") ? `\n\n"They've moved house," says Tomas, "and nobody's said." He is holding out a spoon to you, to knock with.`
        : `\n\n${visibleLivingCrewCount() ? "Somebody has" : "You've"} brought the keeper's card along, and pinned it to the new frame. MOVING HOUSE, it says. KNOCK FIRST. There's a spoon hanging beside it on a string.`;
      if (!nearlyAlone()) t += `\n\nThe others have come as well. They're standing about among the trays, looking at other things.`;
      return t;
    },
    get choices() {
      const names = theDeadNamed();
      return [
        { text: "Knock, and tell them who has died.", next: "course_back", effects: { cohesion: 5 }, flag: { hive_told: "dead" }, trust: { sela: 4, tomas: 3 },
          reply: `You knock three times. ${names.length ? `"${inWords(names)}," you say. ` : ``}You hadn't planned on more than that. Then you find that you're telling them what each one was like. The humming goes on, quite steadily, the way people go on nodding.` },
        { text: "Knock, and tell them where we're going.", next: "course_back", effects: { cohesion: 4 }, flag: { hive_told: "going" }, trust: { jiro: 4, mira: 3 },
          get reply() { return `You tell them how far it is, and how cold, and that nobody has ever seen it. You hear yourself say that there'll be flowers. You're nearly sure that you aren't supposed to lie to them.${visibleLivingCrewCount() ? ` "There'll be flowers," says somebody behind you, quite firmly, and that settles it.` : ``}`; } },
        { text: "Knock. Don't say anything. Let them get used to us.", next: "course_back", effects: { cohesion: 2, integrity: 1 }, flag: { hive_told: "quiet" }, affinity: { amara: 4, sela: 3 },
          get reply() { return `You knock, and then you stand there. ${nearlyAlone() ? `${visibleLivingCrewCount() ? `After a while so does ${lastOneName()}. Neither of you` : `Nobody`} asks for anything.` : `After a while so does everybody else. It's the first time in weeks that so many people have been in one room without somebody asking for something.`} A bee lands on your sleeve, and has a look at you, and goes home to report.`; } }
      ];
    }
  },

  // PRE: the course map | WRITES: diner = "passed", by choice | DEATH: none
  // IMAGE: images/stop_diner.jpg (people-free)
  stop_diner: {
    image: "images/stop_diner.jpg",
    text: () => {
      let t = `It really is a cup of coffee.

It's standing on the sill of a long yellow window, and it's steaming. Around the window there is a steel box about as long as a bus, all rust and patches, with one lamp over the hatch. There are rings along the side of it, to tie up to.

It was for the tug pilots. They had eleven minutes between loads, and this was where they spent them.

There's a card by the hatch. OPEN ALL NIGHT, it says. PLEASE RING THE BELL IF YOU ARE OUT OF AIR.`;
      if (isAlive("lena")) t += `\n\n"I had half of my patients from here," says Lena. "I used to tell them to stop coming. I never meant it."`;
      if (isAlive("elias")) t += `\n\nElias has read the card twice. "Nobody's rung," he says.`;
      t += `\n\nSomebody must have only just poured that cup. Behind the glass, something is moving about.`;
      return t;
    },
    choices: [
      { text: "Go in and sit down.", next: "diner_counter" },
      { text: "Take its power cells, and go.", next: "course_back", effects: { supplies: 4, integrity: 1 }, flag: { diner: "passed" },
        reply: [`The window goes dark first, and then the lamp over the hatch. As you pull away you can still see a small light on at the back, over what must be the sink.`] }
    ]
  },

  // PRE: stop_diner | WRITES: diner by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: images/diner_counter.jpg (people-free)
  diner_counter: {
    image: "images/diner_counter.jpg",
    text: () => {
      let t = `There are nine stools. The thing that was moving is an arm, on a rail, behind the counter, with a cloth.

"Sit anywhere, hon," it says. It has the voice of a woman of about sixty who has been on her feet all night. It puts a cup down in front of each of you, and fills it.

It's fresh. It makes a pot every hour, on the hour, and on the hour it pours the old one away. It has been doing that ever since the last customer left. There are regulations about coffee.

It's out of nearly everything else. There is one slice of cherry pie, under a glass dome, and it's a museum piece. "I've been keeping that," it says.`;
      if (isAlive("sela")) t += `\n\n"For whom?" says Sela.\n\n"For whoever came in, hon."`;
      t += `\n\nOn the wall is the slate, for people who were going to settle up on Friday. There are forty-one names on it.${state.flags.tug ? ` Near the bottom it says "Pad tug, two teas. They brought their own lemon."` : ``}`;
      if (isAlive("tomas")) t += `\n\nTomas has picked up his cup in both hands. He hasn't drunk any. He's just holding on to it with his eyes shut.`;
      return t;
    },
    choices: [
      { text: "The pie. And as many forks as there are.", next: "diner_close", effects: { cohesion: 5 }, flag: { diner: "pie" }, affinity: { amara: 3, tomas: 3 },
        reply: `It comes on a proper plate. It is like eating a photograph of a cherry. Everybody has one forkful, and says how good it is, and the arm goes up and down the counter with its cloth, very fast, not getting in the way.` },
      { text: "Settle the slate. All forty-one.", next: "diner_close", effects: { supplies: -4, cohesion: 7 }, flag: { diner: "tab" }, trust: { elias: 5, sela: 4 }, lean: { living: 1 },
        reply: `It doesn't take company money any more, so you pay it in tins. It rubs the names out one at a time, and reads each of them aloud as it goes. "All square," it says to every one of them. "All square, hon. All square."` },
      { text: "Ask what's in the stockroom.", next: "diner_close", effects: { supplies: 9 }, flag: { diner: "beans" }, lean: { future: 1 },
        reply: `It's coffee. It's forty kilos of coffee, and sugar, and a drum of cooking oil. "Take it, hon," it says. "I only need the one pot." It holds the door for you, and it counts you all out, and then it counts you all in again.` }
    ]
  },

  // PRE: diner_counter | WRITES: diner_end by choice; declared cohesion | DEATH: none
  // IMAGE: images/diner_counter.jpg (people-free)
  diner_close: {
    image: "images/diner_counter.jpg",
    text: () => {
      let t = `When you get up to go, the arm stops wiping.

"Can I ask you something?" it says. "I can't close while there's people out. It's regulations. If a driver's signed out of here, then the light stays on until they've signed in somewhere." It turns the cloth over. "I've got forty-one out."

It has a little book by the till. It's all in order. It has the name and the time for every one of them, and then a space.

"I don't mind it," it says. "I only wondered if you'd heard anything."

The clock over the hatch gets to the hour. It pours the pot away, and it puts another one on.`;
      if (isAlive("elias")) t += `\n\nElias is looking at the floor.`;
      return t;
    },
    choices: [
      { text: "\"They're all in. They got home. You can close.\"", next: "course_back", effects: { cohesion: 2, integrity: 2 }, flag: { diner_end: "closed" }, trust: { lena: 4, amara: 3, mira: -2 },
        reply: [`"Oh, good," it says. It fills in the forty-one spaces, and puts the pencil down. It turns the chairs up, and wipes the counter from one end to the other, and hangs up the cloth.`, `You're well away when the window goes dark, one lamp at a time. The one over the hatch goes last. You have never seen anything look so tired.`] },
      { text: "\"Not yet. Better leave the light on.\"", next: "course_back", effects: { cohesion: 3 }, flag: { diner_end: "open" }, trust: { sela: 4, tomas: 3 },
        reply: [`"That's what I thought," it says. It sounds as though it's glad to have been told. It gives you a paper cup each to take with you, with the lids pressed down.`, `You can see it from the bridge for three days, one yellow window with nothing at all around it.`] },
      { text: "\"I don't think that they're coming back.\"", next: "course_back", effects: { cohesion: 1 }, flag: { diner_end: "truth" }, trust: { elias: 5, mira: 4, jiro: 4 },
        reply: [`The arm stays where it is for quite a long time.`, `"No," it says. "Well. I did wonder, hon." Then it says, "Somebody might come, though. You did." It takes the cups away, and washes them, and puts them out again, all nine, with the handles pointing the same way.`] }
    ]
  }
});
