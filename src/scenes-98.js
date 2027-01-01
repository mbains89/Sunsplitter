// Sunsplitter — scenes-98.js
// SUN-SMALL-MATTERS-01 (L-067): the second small matter. Everybody aboard dreams about the same house, except you.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: dream_one, dream_two, dream_three
// SPINE, PRECONDITIONS and STATE WRITES: as in src/scenes-97.js, for flags.matter "dream".
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive. Only the living are in the house. A dead
//   crewmate's coat may hang in the hall; nobody says whose it is.
// CANON ADDED, true only in runs that draw it: a dream. Nobody finds out why, and nothing says that it was more than one.
// IMAGE: REUSE of people-free plates only. Wanted: a narrow landing with a line of light under the last door.
// CHRONOLOGY: VC-04, VC-07 and VC-10.
// ═════════════════════════════════════════════════════════════════

const DREAM_HOUSE = {
  lena: `"There's a kettle that's only just boiled," says Lena. "Somebody's been in the room a second ago. I always think that I've missed them on the stairs."`,
  elias: `"Back door won't lock," says Elias. "I've been round and checked it every night for a week."`,
  mira: `"Nineteen stairs," says Mira. "The ninth is loose. I've started bringing a screwdriver, but I never have it when I get there."`,
  amara: `"There's washing out," says Amara, "and it's going to rain, and I can never find the basket."`,
  sela: `"The curtain on the landing is yellow," says Sela. "It is not the yellow that I would have chosen. I have been getting used to it."`
};
const DREAM_KITCHEN = {
  lena: `Lena is pouring the tea.`, elias: `Elias has his chair tipped back against the door that won't lock.`, mira: `Mira is under the sink with a torch in her teeth.`, amara: `Amara has the washing in.`,
  tomas: `Tomas is cutting bread.`, jiro: `Jiro is winding the clock.`, sela: `Sela has moved her chair so that she can see the garden.`, vess: `Vess is sitting on the counter, eating jam out of the jar.`
};

// The morning after the last dream. SUN-EMPTY-SHIP-01: with one person at the table, or none.
function dreamBreakfast() {
  const name = lastOneName();
  if (!nearlyAlone()) return `You wake up. At breakfast nobody asks. They look at you, and then they all move up.`;
  return name ? `You wake up. At breakfast ${name} doesn't ask. ${name} looks at you, and then moves up.` : `You wake up. At breakfast you sit at the end of the bench, so that there's room.`;
}

registerScenes({

  // PRE: matter "dream", in front of transmission | WRITES: matter_one by choice | DEATH: none
  // IMAGE: REUSE images/time_pass.jpg (people-free)
  dream_one: {
    image: "images/time_pass.jpg",
    text: () => {
      const seen = Object.keys(DREAM_HOUSE).filter(isAlive).slice(0, 4).map(who => DREAM_HOUSE[who]);
      return `Somebody is telling a dream at breakfast. Nobody is listening, because it's a dream.

It was just an ordinary house, on a corner. You go in at the back. There's a staircase, and a landing, and right at the end of the landing there's a door with a light on under it.

Somebody else has put their spoon down.

"What color's the stair carpet?" they say. "It's red, isn't it? It's got a burn on it."

After that they all talk at once.

${seen.length ? `${seen.join("\n\n")}\n\n` : ``}They've all been there, most nights, for about a week. None of them has ever lived in it. They're as pleased as if they'd met somebody from home.

Then it stops, and they're all looking at you. You haven't had any dreams at all.`;
    },
    choices: [
      { text: "\"Draw it for me. All of you.\"", next: "later_back", effects: { cohesion: 4 }, flag: { matter_one: "drawn" },
        reply: `They each do the bit that they know, on the backs of old charts. Nobody has drawn the same room. When you put the sheets edge to edge on the floor, they fit. There's one gap. It's at the end of the landing.` },
      { text: "\"It'll be the air. Somebody check the mix.\"", next: "later_back", effects: { integrity: 3 }, flag: { matter_one: "air" }, trust: { mira: 3 },
        reply: `The mix is perfect. It has never been better. "That's what the house smells of," somebody says. "I couldn't place it. It smells of nothing being wrong."` },
      { text: "\"Yes. I've had it too.\"", next: "later_back", effects: { cohesion: 3 }, flag: { matter_one: "lied" },
        reply: `They're delighted. They move up to make room for you. "What was behind the door?" somebody says. You say that you woke up. Everyone nods. That's when everyone wakes up.` }
    ]
  },

  // PRE: matter "dream", matter_one | WRITES: matter_two by choice | DEATH: none
  // Three versions, by the answer given. IMAGE: REUSE of people-free plates
  dream_two: {
    get image() { return { drawn: "images/corridor_variant_2.jpg", air: "images/corridor_variant_3.jpg" }[state.flags.matter_one] || "images/observation_bridge_alt_2.jpg"; },
    text: () => {
      const one = state.flags.matter_one;
      if (one === "drawn") {
        let t = `The plan of the house has gone up on the galley wall. People stop in front of it with their cups. They put things in, very small, in pencil. There's a boot scraper. There's a cat, with a question mark.

They've started to leave things for each other. ${isAlive("mira") && isAlive("elias") ? `Mira says that she left a screwdriver on the ninth stair. She said it to nobody else. The next morning Elias comes in limping, and wants to know who leaves a screwdriver on a stair.` : `One of them says that they left a cup upside down on the back step. They'd said it to nobody. The next morning somebody else comes in and wants to know why.`}`;
        return `${t}

You've counted, and it's the seventh day in a row that everybody was in bed by eight.

There's still the gap at the end of the landing. Nobody's got the door open. They've begun to ask each other, in a careful sort of way, who it's for.`;
      }
      if (one === "air") {
        let t = `They're sleeping eleven hours a night.

It isn't illness. ${isAlive("lena") ? `"They've never been so well," says Lena. "Their blood pressure's a disgrace to the profession. I had to wake myself up to come and tell you."` : `Nobody has ever looked so well.`} They do their watches, and they do them properly, and they're kind to each other. But they're all being kind in the way that people are at a station. They look at the clock. At eight they say good night, and you can hear them trying not to hurry.`;
        return `${t}

You've got the ship to yourself for half the day. You've learned what it sounds like.

Last night you tried it. You went to bed at eight. You lay there with your eyes shut until six, very politely, like somebody waiting outside a shop.`;
      }
      const who = ["elias", "mira", "lena", "sela", "amara", "tomas", "vess"].find(isAlive);
      return `You've got quite good at it. You let someone else go first. You say, "That's it, that's exactly it." You've said that you liked the kitchen.

${who ? `${crewFirstName(who)} finds you by yourself at the end of a watch, and sits down, and doesn't say anything for a while.

"Which side are the stairs on?" says ${crewFirstName(who)}.` : `Somebody sits down beside you at the end of a watch, and doesn't say anything for a while. "Which side are the stairs on?" they ask you.`}

It's said quite kindly. It's a good question. In all these weeks nobody has mentioned it, because everybody knows.`;
    },
    get choices() {
      const one = state.flags.matter_one, who = ["elias", "mira", "lena", "sela", "amara", "tomas", "vess"].find(isAlive);
      if (one === "drawn") return [
        { text: "\"Leave something for me.\"", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "left" },
          reply: `They won't tell you what it is, or where. They look at one another. For the rest of the day they're all unbearably pleased with themselves. You go to bed at eight, and lie there, and nothing comes. It's the first time that you've minded.` },
        { text: "Take the plan down. We live here.", next: "later_back", effects: { integrity: 4 }, flag: { matter_two: "down" }, trust: { mira: 3, elias: 3 },
          reply: `You roll it up and put it in your locker. Nobody argues. There's a pale patch on the wall where it was. That week the watches all start on time, and everyone's a little short with each other, as people are when they've come back from somewhere.` }
      ];
      if (one === "air") return [
        { text: "Six hours each, and then a bell.", next: "later_back", effects: { integrity: 4 }, flag: { matter_two: "woken" }, trust: { elias: 4 },
          reply: `It works. The work gets done. In the first hour after the bell nobody will look at you. You're the reason that there's never time to finish the washing-up.` },
        { text: "Let them sleep. I'll take the nights.", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "slept" }, trust: { lena: 4 },
          reply: `You go round last thing and turn the lamps down. They all sleep on the same side. Somewhere about the third night you catch yourself walking quietly, as you would on a landing.` }
      ];
      const trust = who ? { trust: { [who]: 6 } } : {}, name = who ? crewFirstName(who) : "Your visitor";
      return [
        { text: "\"I don't know. I've never been.\"", next: "later_back", effects: { cohesion: 3 }, flag: { matter_two: "honest" }, ...trust,
          reply: `"No," says ${name}. "I thought not." There's a pause. "I haven't told the others. I'll tell them that you like the kitchen." After that somebody brings you a cup of tea every night at eight, on their way to bed, as you would for a person who has to stay and mind the shop.` },
        { text: "\"On the left.\"", next: "later_back", effects: { cohesion: 3 }, flag: { matter_two: "guess" },
          reply: `${name} thinks about it for much too long. "On the left. That's right." You get a pat on the shoulder, and that seems to be that. It's three days before you see the drawing that somebody's done in the back of the log. The stairs go straight up the middle.` }
      ];
    }
  },

  // PRE: matter "dream", matter_two | WRITES: matter_end by choice | DEATH: none
  // A dream. Only living crew are in it. IMAGE: images/dream_landing.jpg (people-free)
  dream_three: {
    image: "images/dream_landing.jpg",
    text: () => {
      const f = state.flags, coat = [...new Set(state.dead)].length > 1;
      let t = `You go in at the back.

The door isn't locked. There's a boot scraper. The carpet's red, and it has a burn on it, and you know who did it, and you know that nobody has ever owned up.${coat ? ` There are some coats in the hall that nobody has moved.` : ``}

There are nineteen stairs. You step over the ninth.`;
      t += { left: ` There's a tin on the window sill, with your name on it, and a yellow curtain, and it's not a bad yellow at all.`, down: ` There's a pale patch on the wall at the turn, where something used to hang.`, woken: ` Somewhere a long way off there's a bell, and you've got some time yet.`, slept: ` You walk quietly. You've had practice.`, honest: ` Somebody has left a cup of tea on the top one, with a saucer over it to keep it hot.`, guess: ` They go straight up the middle. You want to laugh.` }[f.matter_two] || ``;
      return `${t}

You can hear them all down in the kitchen, behind you. They're having one of those arguments that nobody wants to win. Somebody's drying up.

You're on the landing. At the end of it there's a door, with a light on underneath.

You've got a feeling that you've only a minute. It's quite a nice feeling. It's like the last minute of a holiday.`;
    },
    get choices() {
      const there = Object.keys(DREAM_KITCHEN).filter(isAlive).slice(0, 4).map(who => DREAM_KITCHEN[who]);
      return [
        { text: "Knock.", next: "later_back", effects: { cohesion: 4 }, flag: { matter_end: "knocked" },
          reply: nearlyAlone() ? (lastOneName() ? [`"Come in, then," says ${lastOneName()}.`, `${lastOneName()} must have come up some other way. It's just the one of you on the bed, and ${lastOneName()} has plainly been waiting for ages. "You took your time."`, dreamBreakfast()]
            : [`Nobody answers. You go in anyway. The lamp's on, and the bed has been turned down.`, dreamBreakfast()])
            : [`"Come in, then," says everybody.`, `They're all in there. They must have come up some other way. They're sitting along the bed in a row with their shoes on, and they've plainly been waiting for ages. "You took your time," somebody says.`, dreamBreakfast()] },
        { text: "Open it.", next: "later_back", effects: { cohesion: 4 }, flag: { matter_end: "opened" },
          reply: [`It's a bedroom. It isn't big. The lamp's on. The bed has been made up, with the corners done properly, and there's a folded towel at one end, and a small wrapped soap.`, `You look round for whoever it belongs to. It takes you a while.`, dreamBreakfast()] },
        { text: nearlyAlone() ? (lastOneName() ? `Go down to ${lastOneName()}.` : "Go back down.") : "Go down to the others.", next: "later_back", effects: { cohesion: 5 }, flag: { matter_end: "kitchen" },
          reply: [there.length === 1 ? `The door can wait. You go down. ${there[0]} There's a chair with nobody in it, and neither of you says anything about it. The kettle's on.` : there.length ? `The door can wait. You go down. ${there.join(" ")} There's a chair with nobody in it, and nobody says anything about it. They just go on arguing, a little louder, so that you can join in.` : `The door can wait. You go down. The arguing stops just before you get there. The kettle's on. All the chairs are out from the table, and all of them are still warm.`, dreamBreakfast()] }
      ];
    }
  }
});
