// Sunsplitter — scenes-164.js
// SUN-PLANET-YEAR-01, month one: the night that the ship rolled, and the evening after it. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_roll, year_after
// SPINE: year_house (src/scenes-163.js) → year_roll → year_after → year_leave (src/scenes-165.js).
// PRECONDITIONS: a run that has landed and stayed for the year: at least five crew, flags.winter_built and flags.year_lead.
// STATE WRITES: flags.year_roll (with | rope | stop), by choice. year_after writes no flag. Affinity only, and no effects.
// WHO GOES UNDER: rollWho. Mira, or else Elias, Amara, Vess or Sela; five alive always leaves one of them. Never whoever is carrying a
//   child (childWho, src/scenes-133.js): she tells the other one how it's done.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker and every name comes through isAlive.
// IMAGE: REUSE images/corridor_half_dark.jpg and images/faction_split.jpg. Wanted: a jack under the edge of a hull, lit by one lamp.
// CHRONOLOGY: day sixty-three, at night, and the evening of day sixty-four.
// ═════════════════════════════════════════════════════════════════

const ROLL_ABLE = ["mira", "elias", "amara", "vess", "sela"];
function rollWho() { const child = childWho(); return ROLL_ABLE.find(who => isAlive(who) && who !== child) || ROLL_ABLE.find(isAlive) || "mira"; }
const rollShe = who => who === "elias" ? { she: "he", her: "him", hers: "his" } : { she: "she", her: "her", hers: "her" };
const rollBuilt = () => ({ porch: "porch", garden: "garden", hall: "new room" }[state.flags.winter_built] || "porch");
const rollLead = () => ["table", "you", "own"].includes(state.flags.year_lead) ? state.flags.year_lead : "own";
// What came of it: with | rope | obey | refuse. Only a commander who still decides is obeyed.
const rollEnd = () => state.flags.year_roll === "stop" ? (rollLead() === "you" ? "obey" : "refuse") : state.flags.year_roll === "with" ? "with" : "rope";

const ROLL = {
  mira: {
    table: `We decide things at supper. I know. This is five minutes, and I'm not spending one of them on a show of hands.`,
    you: `You're the one who decides, until the winter's over. So decide. I'm putting my gloves on while you do it.`,
    own: `Everybody runs their own work, and the hull's mine. I could use another pair of hands. I'm not waiting for them.`,
    with: `"Thirty-eight turns," says Mira, in your ear. "You did forty. It doesn't matter. Give me your hand. No, I'm not checking it. I want to hold it."`,
    rope: `"I'd dropped the handle," says Mira. "Two pulls would have told you that I was all right. I didn't think of it. That's my fault, and I'll fix it."`,
    no: `"No," says Mira, and the hatch shuts behind her.`,
    why: `"If you'd had a number, I'd have listened," says Mira. "I had five minutes, and I needed four. You can be cross with me sitting down. My legs have gone."`,
    out: `"I had five minutes, and I needed four," says Mira. "I stayed in because you're the one who decides. Don't talk to me until tomorrow."`
  },
  elias: {
    table: `Put it on the list for supper. I'll be back by then. The gap's sixty centimeters. I need forty.`,
    you: `There wasn't an order. There wasn't time to wait for one. If you've got one now, you have until my gloves are on.`,
    own: `Keeping the air in is my work. I don't need a yes. I could use a second jack.`,
    with: `"Stopped," says Elias. "You can let go." You can't, as it turns out. He takes your hand off the handle for you, one finger at a time.`,
    rope: `"I dropped the handle," says Elias. "I had to find it by feel. Forty seconds." He looks at the rope, and then at your hands. "You didn't pull," he says. "Good."`,
    no: `"No," says Elias, and the hatch shuts behind him.`,
    why: `"You were wrong," says Elias. "I'm only going to say it once. There were five minutes. It took four." Then he sits down on the floor, in his suit, and he stays there.`,
    out: `"Understood," says Elias. He takes off the gloves, and he folds them. "It needed four minutes," he says. "There were five. You were wrong, and I did as you said."`
  },
  amara: {
    table: `We'll have the vote after, love, and you can all vote that I was grand. Somebody pass me that other glove.`,
    you: `You're in charge until the winter's out, and you were asleep, love. So I've started without you. Stop me, or pass me that glove.`,
    own: `Everybody minds their own patch, we said. Well, I'm minding this one. There's a second jack, love, if you're only standing there.`,
    with: `"I'm never going into a small place again," says Amara. "I'm going to live in a field." Then she remembers where you are, and she laughs until her visor's white.`,
    rope: `"I dropped the bloody handle," says Amara. "It's as black as a boot under there. I was on my belly in the dark, saying things to it that I'd not say to a goat."`,
    no: `"I will not," says Amara, and the hatch shuts behind her.`,
    why: `"I heard you, love. I'm not deaf," says Amara. "But we carried every sheet of that out there by hand. I wasn't going to stand in my socks and listen to it go."`,
    out: `"There you are, Commander," says Amara. "I stayed in. I hope that it was worth a wall." She hangs the jack on its hook, and misses, and hangs it again.`
  },
  vess: {
    table: `Status: not voting. There isn't time, and I fit. I've measured. Well, I've looked.`,
    you: `Requesting permission to go under the ship. I've got the suit on already. So it's mostly manners.`,
    own: `Status: nobody had this job, so I've taken it. There are two jacks, and one of me. I'm only mentioning it.`,
    with: `"Status: stopped," says Vess. "The ship, I mean. I'm still going." She holds up her gloves, and they're shaking. "Is that normal? Is that what people do, after?"`,
    rope: `"I dropped the handle," says Vess. "I should have reported it. I was busy swearing." She sees the marks on your hands, from the rope. "Oh," she says. "Were you worried?"`,
    no: `"No, thank you," says Vess, and the hatch shuts behind her.`,
    why: `"I've put in the log that the line was bad," says Vess. "It wasn't. I heard you. I just thought that you were wrong." Half a beat. "I'll take it out of the log."`,
    out: `"Order received," says Vess. She hangs the suit up, very neatly. "I could have done it," she says. "I'd like that written down somewhere. I don't mind where."`
  },
  sela: {
    table: `I would have asked everybody. There are five minutes, and asking takes longer. I will answer for it at supper.`,
    you: `You said that you would decide. You were asleep, and it was moving. I have not gone yet. Please be quick.`,
    own: `Nobody had this work, so I have taken it. There is a second jack. I would like it if somebody came.`,
    with: `"It has stopped," says Sela. "I would like to go in now, please." Neither of you moves for quite some time.`,
    rope: `"I dropped the handle, and I had to look for it," says Sela. "I knew that you would be frightened. I could not do both."`,
    no: `"No," says Sela. "I will explain it afterward." The hatch shuts behind her.`,
    why: `"You were afraid that I would be killed," says Sela. "So was I. But there were five minutes, and it took four. I did not think that being afraid was a good enough reason."`,
    out: `"I have done what you said," says Sela. "I think that you were wrong. I did not know that a person could do both, and I do not like it."`
  }
};

// Whoever else has something to say at the hatch.
function rollAside(who) {
  const she = rollShe(who);
  if (who !== "mira" && isAlive("mira")) return `Mira: That ought to be me. I can't get under there, the shape that I am. It's thirty-eight turns. Not forty. Stop when it goes stiff.`;
  if (isAlive("lena")) return `Lena: If that ship comes down on you, there's nothing that I can do about it. I want that understood before you go. Keep your head flat.`;
  if (isAlive("tomas")) return `Tomas: I've put the kettle on. I know that it's no help. I only want there to be something hot for ${she.her} to come back to.`;
  if (who !== "elias" && isAlive("elias")) return `Elias: The gap's sixty centimeters. Lying flat, you're thirty. Don't sit up.`;
  return who !== "amara" && isAlive("amara") ? `Amara: You come back out of there the same shape that you went in. Do you hear me?` : ``;
}

const ROLL_COST = {
  garden: {
    whole: `Every bean in the garden is alive. They lean a bit to the left now, like everything else.`,
    some: `The end row of beans is black. A seam opened there for about a minute, and a minute was enough.`,
    lost: `Half of the garden is gone. The beans froze where they stood. When somebody touched one, it broke.`
  },
  porch: {
    whole: `The porch is whole. The boots are still in their row between the two doors, all leaning on each other.`,
    some: `The porch is standing. Its outer door is bent, though, and it takes two people to lean on it before it'll shut.`,
    lost: `The porch is flat, and half of the boots are still under it. Whenever the hatch opens, the ship breathes out again.`
  },
  hall: {
    whole: `The new room is whole. Somebody has been in there and shouted, to check, and it still has its echo.`,
    some: `The new room has a crease down one wall, from the roof to the floor. The echo comes back a bit late.`,
    lost: `Half of the new room is gone. The wall folded up like a letter. What's left is too small to have an echo.`
  }
};
const rollCost = how => (ROLL_COST[state.flags.winter_built] || ROLL_COST.porch)[how];

// The evening after, from somebody who wasn't under the ship. Closest first; when you were wrong, the angriest.
const AFTER_SAYS = {
  with: {
    lena: () => `The next time that you lie down under a ship, tell me first. I'd like to shout at you before, as well as after. Eat with the other hand.`,
    elias: () => `I'd have gone. I was in my socks. I'll be sleeping in my boots from now on.`,
    tomas: () => `You went under there together, and you came out together. I've been thinking about it all day. I've saved you the bit off the bottom of the pan.`,
    amara: () => `The pair of you! If you'd died I'd have killed you. Here, love, have mine. I'm not hungry. I am, but have it.`
  },
  rope: {
    lena: () => `Show me those hands. Grease, twice a day, and no being brave about it. Everybody asks after whoever's under the ship. Nobody ever asks about the one with the rope.`,
    elias: () => `You kept it slack enough to work on. Most people pull. I'd have pulled.`,
    tomas: () => `I was watching you with that rope, and I don't think that you took a breath. It's hard as well, the standing there. I thought that somebody ought to say so.`,
    amara: () => `I had hold of the back of your shirt the whole time, love, and you never noticed. I thought that somebody had better have hold of you.`
  },
  refuse: {
    lena: she => `You were frightened, and ${she.she} was right. It happens. I haven't got anything for either one. Have some soup.`,
    elias: () => `You said stop, and you got a no. It worked. It might not have. I'd have gone too.`,
    tomas: she => `I was watching your face when ${she.she} said no. I thought that you took it very well, for somebody who had gone that color.`,
    amara: she => `${she.she === "he" ? "He" : "She"} told you no, and you kept a bowl back for ${she.her}. That's the nicest thing that I've seen all week, love.`
  },
  obey: {
    lena: () => `You were wrong, and everybody's breathing. I've had better days than that, and I've had a great many worse. Sit down and eat.`,
    elias: () => `I measured it afterward. There was time. I'm telling you once, so that you know. I won't bring it up again.`,
    tomas: she => `${she.she === "he" ? "He" : "She"} says that ${she.she} isn't hungry. I thought that you'd want to be told, Commander. I'm sure that you did what you thought was best.`,
    amara: () => `Well, Commander. We've a wall in bits, and nobody dead. I'd shout at you, only I keep getting to the second part and having to stop.`
  }
};
function afterVoice(end, who) {
  const can = key => key !== who && isAlive(key) && !!AFTER_SAYS[end][key], angry = end === "obey" ? yearAngriest() : "";
  return can(angry) ? angry : yearHere().find(can) || Object.keys(AFTER_SAYS[end]).find(can) || "";
}
function afterHands(end) {
  if (end === "rope") return ` The rope has left a red line across both of your palms.`;
  if (end !== "with") return ``;
  const doc = yearDoc();
  if (doc === "you" || !doc || !isAlive(doc)) return ` Two of your fingers are cracked. You've strapped them up yourself, out of a book, and it looks like it.`;
  return doc === "lena" ? ` Two of your fingers are cracked. Lena has strapped them together, rather tighter than she needed to.`
    : ` Two of your fingers are cracked. ${crewFirstName(doc)} has strapped them together, and has done it twice, to get it right.`;
}

registerScenes({

  // PRE: year_house | WRITES: year_roll, by choice | DEATH: none | IMAGE: REUSE images/corridor_half_dark.jpg (people-free)
  year_roll: {
    image: "images/corridor_half_dark.jpg",
    text: () => {
      const who = rollWho(), name = crewFirstName(who), she = rollShe(who), built = rollBuilt();
      return [
        `${["one", "two"].includes(state.flags.year_house) ? `On the sixty-third night a groan wakes you, through the wall of the new house. You open the door. The lamp over the ship's hatch isn't where you left it.` : `On the sixty-third night you wake up because the floor is leaning. A cup slides the whole length of a shelf, and goes off the end.`} By the time that you get to the low hatch, most of the others are there, in their socks.`,
        isAlive("jiro") ? `Jiro: She has rolled two degrees. She's still going, at a centimeter a minute. She's leaning on the ${built}. That wall can take nine centimeters. She has done four.`
          : `The ship has rolled two degrees on the ice, and she's still going, a centimeter a minute. She's leaning on the ${built}. Its wall can take nine centimeters. She has done four.`,
        `${name} is in a suit already, with a jack under one arm. Nobody told ${she.her} to. ${who === "elias" ? "He" : "She"} means to crawl in under the edge of the ship, and stop her there.`,
        `${name}: ${ROLL[who][rollLead()]}`,
        rollAside(who),
        `${doorPeople().includes(who) ? `${name} looks at you for a second longer than there's time for.` : `${name} has one hand on the hatch.`} What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = rollWho(), name = crewFirstName(who), she = rollShe(who), built = rollBuilt(), says = ROLL[who];
      return [
        { text: `Go under with ${name}. There's a second jack, and two are faster.`, next: "year_after", flag: { year_roll: "with" }, affinity: { [who]: 3 },
          reply: [`You lie on your backs in the dark, with the ship a hand's width above your faces, and you turn the handles. Her weight comes onto the jacks a little at a time. At seven centimeters she stops.`,
            ...winterSaid(who, who === "mira" && isWary(who) && !doorPeople().includes(who) ? `"Thirty-eight turns," says Mira, in your ear. "You did forty. It doesn't matter." For a bit there's only breathing. "I'm still angry with you," says Mira. "I'm glad that there were two of us."` : says.with), `It's only when you're back inside, and somebody is pulling off your gloves, that you find out about your fingers.`] },
        { text: `Hold ${name}'s rope, at the hatch. You'd be in ${she.hers} way down there.`, next: "year_after", flag: { year_roll: "rope" }, affinity: { [who]: 2 },
          reply: [`You can feel ${she.her} through the rope, a little at a time. Then the rope stops moving. You count to forty. The ${built} groans, and goes on groaning, and quits. Then the rope moves.`, ...winterSaid(who, says.rope)] },
        { text: `Tell ${name} to stay in. We can build another ${state.flags.winter_built === "hall" ? "room" : built}.`, next: "year_after", flag: { year_roll: "stop" },
          reply: rollLead() === "you"
            ? [`${name} looks at you. Then ${she.she} puts the jack down on the floor, very carefully. Somebody shuts the inner door. Five minutes later the ${built} goes, with a noise like a tray of plates.`, ...winterSaid(who, says.out)]
            : [...winterSaid(who, says.no), `You stand there with everybody else, and you listen. It's four minutes. Then the groaning stops, and ${name} crawls back in, with ice all down ${she.hers} front. The ${built} is whole.`, ...winterSaid(who, says.why)] }
      ];
    }
  },

  // PRE: year_roll | WRITES: nothing but affinity | DEATH: none | IMAGE: REUSE images/faction_split.jpg (people-free)
  year_after: {
    image: "images/faction_split.jpg",
    text: () => {
      const who = rollWho(), name = crewFirstName(who), end = rollEnd(), voice = afterVoice(end, who);
      return [
        `By the next evening there are six steel props under the ship, and she has stopped. She has stopped crooked. In the galley the soup's deeper at one end of the pot, and everybody has an arm round their bowl.`,
        { table: `Somebody has put it on the list for supper. THE SHIP: MAY SHE ROLL? It's voted on. Nobody's in favor.`,
          you: `Somebody asks if there are any orders for tonight. There's one. Everybody sleeps in their boots.`,
          own: `There's a slate for who looks after what. It has a new line on it. JACKS, it says, and everybody has signed it.` }[rollLead()],
        `${rollCost({ with: "whole", refuse: "whole", rope: "some", obey: "lost" }[end])}${afterHands(end)}`,
        voice ? `${crewFirstName(voice)}: ${AFTER_SAYS[end][voice](rollShe(who))}` : ``,
        isAlive("jiro") ? `Jiro: I've put a pencil mark on the wall, by the low hatch. It was level with the floor at noon. It's two millimeters off now. That's all that I've got.`
          : `There's a pencil mark on the wall by the low hatch, with the time next to it. By supper there's a second mark. They're two millimeters apart.`,
        `${name} hasn't come to supper, and there's a bowl going cold. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = rollWho(), name = crewFirstName(who), she = rollShe(who), end = rollEnd(), voice = afterVoice(end, who), id = who === "sela" ? "I would" : "I'd";
      const She = who === "elias" ? "He" : "She", why = { with: `You can't carry a bowl with those fingers.`, rope: `You can't close your hands on a bowl.` }[end] || `You two would only have the argument again.`;
      return [
        { text: `Take it along yourself. Bring one spoon.`, next: "year_leave", affinity: { [who]: 2 },
          reply: {
            with: [`${name} is on the floor by the low hatch, with ${she.hers} back against the hull, to feel if it moves. You sit down too. You've got one bowl, one spoon, and three good hands between you.`, `It doesn't move. After a while neither of you is checking.`],
            rope: [`${name} is by the low hatch, tying a label onto the rope. ONE PULL: STILL HERE, it says. TWO PULLS: STILL HERE, DROPPED SOMETHING.`, `You ask what three pulls would be. ${name} thinks about it. "Supper," ${she.she} says, and takes the bowl.`],
            refuse: [`${name} is on the floor by the low hatch. ${She} moves over, so that there's room. "${id} do it again," ${she.she} says.`, `You say that you know. You say that you'd tell ${she.her} to stop again, too. ${name} looks into the bowl for a bit. "All right," ${she.she} says, and gives you first go with the spoon.`],
            obey: [`${name} is in the passage, hammering bent plate flat. ${She} doesn't stop when you come. You put the bowl down by the lamp, and you hold the other end of the sheet.`, `You're there for an hour. "Left a bit," says ${name}, at last. It's the first thing that ${she.she} has said to you all day.`]
          }[end] },
        { text: `${voice ? `Ask ${crewFirstName(voice)} to take it` : `Put it back on the stove`}. ${why}`, next: "year_leave", ...(voice ? { affinity: { [voice]: 1 } } : {}),
          reply: [voice ? (end === "obey" ? `${crewFirstName(voice)} takes the bowl, and doesn't say anything. For a while you can hear one hammer, along the passage. Then you can hear two.`
            : `${crewFirstName(voice)} is gone for an hour. You can hear the two of them laughing, all the way along the passage. You'd like to know what about.`) : `In the morning the bowl's empty, and it has been washed.`] },
        { text: `Go and look at the mark. The soup can wait.`, next: "year_leave",
          reply: [`You hold the lamp up to it for a whole hour. It doesn't move. You go back and tell everybody, and some of them go to bed.`, `The rest bring their blankets down to the low hatch, and lie in a row with their heads uphill. ${name} is there already, at the end of the row, asleep with the jack.`] }
      ];
    }
  }
});
