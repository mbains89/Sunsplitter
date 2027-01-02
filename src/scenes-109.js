// Sunsplitter — scenes-109.js
// SUN-FIRST-WINTER-01: the first forty days on the ground, after Landfall. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: winter_first, winter_name, winter_cold, winter_cradle
// SPINE: landfall_threshold (src/scenes-56.js) → these four, with winter_door after winter_name and winter_out after winter_cold (src/scenes-131.js) → ending_check. A run that isn't landing never sees them.
// PRECONDITIONS: flags.landfall_first, written at the hatch. The Landfall gate has been passed: at least five crew, nobody
//   vented, two thirds of a vault. No order here has an effect, so the gate can't be left again.
// STATE WRITES: flags winter_built (porch | garden | hall), winter_name (whose word it was | none), winter_cold (dig | wait |
//   built), winter_cradle (noor | asked | wait). Read by the Landfall ending (buildLandfallRouteText, endingLastWords, endingClosing).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive.
// IMAGE: REUSE of people-free plates. Wanted: a lean-to against a hull in the dark, lit from inside; a chalked wall; snow on a
//   hatch lamp; one light of another color in a vault.
// CHRONOLOGY: day three to day forty on the ground. Short on purpose: Lena has months.
// CANON: there is no sun, and nothing lives here. Whether there is water under the ice isn't answered.
// ═════════════════════════════════════════════════════════════════

const WINTER_WORDS = {
  lena: { word: "Recovery", says: `"It's a ward," says Lena. "It's where they put you when they've finished cutting. I'm not saying that anybody's well." Hers says RECOVERY.` },
  elias: { word: "Gate", says: `Elias has put GATE. "It's what we've got," he says. "I've stood at worse ones."` },
  mira: { word: "Level", says: `"Level," says Mira. "I put the glass on it. It's the first thing that I've ever stood on and not had to correct for."` },
  tomas: { word: "Table", says: `"It ought to be a word that you can say with your mouth full," says Tomas. He has written TABLE.` },
  amara: { word: "Lagos", says: `Amara's says LAGOS. She rubs it out. Later on she comes back, and puts it up again, smaller.` },
  jiro: { word: "Here", says: `Jiro has written HERE. "It's right to within a meter," he says. "I've never been able to say that about anywhere."` },
  sela: { word: "Morning", says: `"There is not going to be one," says Sela, "so nobody else is using the word. I would like it to be used." Hers says MORNING.` },
  vess: { word: "Dawnbreak", says: `Vess has written DAWNBREAK, very neatly, with a question mark. She has tried to rub out the question mark.` }
};
// Three of whoever is left, and not the same three in any two of the three rounds.
function winterWords() {
  const here = Object.keys(WINTER_WORDS).filter(isAlive), from = (runRound() - 1) * (here.length > 6 ? 3 : 2) % (here.length || 1);
  return [...here.slice(from), ...here.slice(0, from)].slice(0, 3);
}
function winterPlace() { const one = WINTER_WORDS[state.flags.winter_name]; return one ? one.word : ""; }

const winterSaid = (who, text) => isAlive(who) ? [{ who, text }] : [];

registerScenes({

  // PRE: landfall_threshold | WRITES: winter_built, by choice | DEATH: none | IMAGE: REUSE images/bridge_in_cloud.jpg (people-free)
  winter_first: {
    image: "images/bridge_in_cloud.jpg",
    onEnter: () => { if (!state.flags.landfall_first) return "ending_check"; },
    text: () => {
      let t = `You've been down for three days. ${state.flags.landfall_site === "basin" ? `The drill is at sixty meters, and all that it brings up is ice.` : `The ice comes over the hill on a sled. It takes two people most of a watch to fetch what everybody drinks in a day.`}

The hatch opens straight onto the cold. Whenever anybody goes out, the ship breathes out with them, and it isn't air that you'll get back.

There's plate, off the decks that you won't need again. There's gas for the torches. It comes to one building, and then the gas is gone. People have drawn what they'd like on the wall beside the hatch.`;
      const said = [];
      if (isAlive("elias")) said.push(`Elias has drawn two doors, with a space between them. "That's all," he says. "You shut one before you open the other."`);
      else said.push(`One of them is two doors, with a space between them, and an arrow through both. Whoever drew it has written ONE AT A TIME.`);
      if (isAlive("amara")) said.push(`Amara's is a garden, built onto the side of the ship. "It'd be the only green thing for a very long way, in any direction," she says. "I'd like to be able to say that."`);
      else if (isAlive("tomas")) said.push(`Tomas has drawn a garden. He's put himself in it, about as tall as the beans.`);
      else said.push(`One is a garden, built onto the side of the ship. All of the leaves have been colored in, and nothing else has.`);
      if (isAlive("sela")) said.push(`Sela has drawn a room with nothing in it. "It is for being in," she says. "We have not had one that was not part of a ship."`);
      else if (isAlive("lena")) said.push(`Lena's is an empty room. "People keep standing in my doorway," she says. "I'd like them to have another doorway."`);
      else said.push(`One is a room, with nothing in it. It's quite a big drawing, for a room with nothing in it.`);
      return `${t}\n\n${said.join("\n\n")}`;
    },
    get choices() { return [
      { text: "The two doors. Nobody loses any more air going out to look at it.", next: "winter_name", flag: { winter_built: "porch" },
        reply: [...winterSaid("elias", `Elias hangs both of the doors himself. Then he goes in and out through them, one after the other, a good many times. "It works," he says, and he does it once more.`), `By the end of the week there's a row of boots between the doors. Nobody had said that it was for boots.`] },
      { text: "The garden. We can hold our breath going through a hatch.", next: "winter_name", flag: { winter_built: "garden" },
        reply: [`On the first night, frost grows all over the inside of the plate, in the shape of leaves, before any of the real ones have come up.`, ...winterSaid("amara", `"Showing off," says Amara.`)] },
      { text: "The room. Somewhere to be that isn't the ship.", next: "winter_name", flag: { winter_built: "hall" },
        reply: [`It's eight meters long, and there isn't anything in it. People come and stand there and talk too loudly, because there's an echo, and it's theirs.`] }
    ]; }
  },

  // PRE: winter_first | WRITES: winter_name, by choice | DEATH: none | IMAGE: images/corridor_in_mist.jpg (people-free)
  winter_name: {
    image: "images/corridor_in_mist.jpg",
    text: () => `At the top of every page in the ship's log there's a box for where you are. It has been flashing since you landed. PLEASE NAME THIS LOCATION, it says. SUGGESTIONS: HOME. HOME (2). MY LOCATION.

Nobody had meant to hold a vote. But on the sixth day somebody chalks a word on the wall beside the hatch, and by supper there are more of them under it.

${winterWords().map(who => WINTER_WORDS[who].says).join("\n\n")}

The box says that it can wait.`,
    get choices() {
      return [...winterWords().map(who => ({ text: `Call it ${WINTER_WORDS[who].word}.`, next: "winter_door", alive: who, flag: { winter_name: who }, affinity: { [who]: 2 },
        reply: [`The box stops flashing. THANK YOU, says the log. ${WINTER_WORDS[who].word.toUpperCase()} IS A LOVELY NAME.`, `${crewFirstName(who)} doesn't say anything about it at supper. The word has been washed off the wall, though, and put up again, in paint.`] })),
      { text: "Leave the box empty. It'll get called something.", next: "winter_door", flag: { winter_name: "none" },
        reply: [`It does. People say "in," and "back," and once or twice, by mistake, "home." The box goes on flashing. After a while somebody hangs a cloth over it.`] }];
    }
  },

  // PRE: winter_name or winter_door | WRITES: winter_cold, by choice | DEATH: none | IMAGE: REUSE images/bridge_in_cloud.jpg (people-free)
  winter_cold: {
    image: "images/bridge_in_cloud.jpg",
    text: () => {
      const jiro = isAlive("jiro"), mira = isAlive("mira");
      let t = `On the twentieth day it snows.

It isn't water. ${mira ? `"It's the sky," says Mira. She has some of it in a dish, and it's boiling. "The top of it has frozen, and it's coming down. I didn't know that a sky could do that. I've written it up."` : `Somebody brings some of it in, in a dish, and it boils. It's the sky. The top of it has frozen, and it's coming down.`}

By the middle of the watch the hand lamps reach four meters, and then two. Then the fans change their note. The ship breathes out through a pipe on her back, about as thick as your leg, and the pipe is under the snow.

${jiro ? `"There's a day of air in here," says Jiro. "I've done it twice. The second time I got a bit less, because I'd been doing it."` : `There's a day of air in here, by the board. It has taken off an hour for the time that you've spent reading it.`}`;
      if (isAlive("lena")) t += `\n\n"Nobody runs," says Lena. "Nobody shouts. If you've got something to say to somebody, go and stand next to them."`;
      return t;
    },
    get choices() {
      const f = state.flags, suits = roomFixed("suits");
      const out = [
        { text: "We dig. Everybody takes a turn, on a rope.", next: "winter_out", flag: { winter_cold: "dig" },
          reply: [suits ? `The good suits have an hour in them, so it's an hour each. You can see one lamp from the hatch, going up and down. When it stops, somebody pulls on the rope, and it starts again.`
            : `The old suits are good for nine minutes off the hose, and the hose doesn't reach. So it's nine minutes each, and in again, and the next one. Everybody goes out six times. By the end nobody can close their hands.`,
            `The pipe's still warm when you get to it. You go in last.${doorSnowLine()} They've kept you some soup.`] },
        { text: "Nobody goes out in that. One room, one lamp, and sit still.", next: "winter_out", flag: { winter_cold: "wait" },
          reply: [roomFixed("cinema") ? `You use the cinema, since it has the chairs. Nobody puts the film on. People tell it to each other, a bit each, very quietly, and they don't agree about any of it.`
            : roomFixed("kitchen") ? `You use the big kitchen, for the oven. Everybody sits on the floor with their backs against it, in a row, like bread.`
            : `You use the galley. There are blankets, and one lamp, and a good deal of elbow. Somebody starts to count the hours aloud, and they're asked very nicely to stop.`,
            `It's the nineteenth hour when the snow slides off her back by itself, all at once, with a noise like a train. You had forgotten trains.`] }
      ];
      const built = {
        porch: { text: "The porch has a roof. Go up through that, and tunnel along her back.", reply: [`You can stand between the two doors, in the light, with no suit on, and hand up buckets. It takes three hours. The snow goes past the lamp in the wrong direction.`, ...winterSaid("elias", `"Two doors," says Elias. He doesn't say anything else about it, then or ever.`)] },
        garden: { text: "Everybody into the garden. It makes air.", reply: [`It doesn't make much. It makes enough for people who are sitting down. You spend a day and a night between the rows, with leaves in your hair, breathing out for the beans.`, ...winterSaid("amara", `"That's the most use that any of you have ever been to them," says Amara.`)] },
        hall: { text: "There's a stovepipe's worth of plate in the new room. Take the end wall off it.", reply: [`You roll the wall into a pipe, on the floor, with everybody kneeling on it. It goes up through the snow a meter at a time. When it comes out at the top you can hear the ship let go of her breath.`, ...winterSaid("mira", `"I'd like the wall back afterward," says Mira. She gets it back. It's never quite flat again.`)] }
      }[f.winter_built];
      return built ? [{ ...built, next: "winter_out", flag: { winter_cold: "built" } }, ...out] : out;
    }
  },

  // PRE: winter_cold or winter_out | WRITES: winter_cradle, by choice | DEATH: none | IMAGE: REUSE images/vault.jpg (people-free)
  winter_cradle: {
    image: "images/vault.jpg",
    onEnter: () => childDue() ? "child_coming" : undefined, // SUN-ONE-MORE-01, src/scenes-133.js
    text: () => {
      let t = `There's a book that came with the vault. The first page is a list of what has to be true before you may wake anybody.

A ROOF. WATER. AIR THAT STAYS IN. SOMEWHERE WARM TO PUT THEM DOWN. On the fortieth day somebody has been through it with a pencil, and has ticked every line but one. The last line says SOMEBODY WHO WANTS TO.

You wouldn't have to wake them all. The book says to begin with one. ${state.flags.landfall_first === "noor" ? `It gives a number, and it's one that you know. You said her name when the hatch opened: ${FIRST_CHILD}, Jakarta.` : `It gives a number, and after the number there's a name: ${FIRST_CHILD}, Jakarta.`}`;
      if (isAlive("lena")) t += `\n\n"It takes nine months," says Lena. "It's no quicker in there than it is anywhere else. I can't promise to be here at the end of it." She has put on a clean coat. "I'd like to have been here for the start."`;
      if (isAlive("sela")) t += `\n\n"I have read her name aloud every day that I could," says Sela. "I do not know what I will do if she answers."`;
      else if (isAlive("tomas")) t += `\n\n"I've been making a list of what I'd have to explain," says Tomas. "I've got as far as spoons."`;
      if (isAlive("elias")) t += `\n\nElias is standing by the door, with his back to you all. "One more," he says. "I've got room."`;
      return `${t}\n\n${shipNote("winter_cradle")}`.trim();
    },
    choices: [
      { text: `Begin with ${FIRST_CHILD}.`, next: "year_begin", flag: { winter_cradle: "noor" } },
      { text: "Put the pencil down next to the list, and go out. It isn't an order.", next: "year_begin", flag: { winter_cradle: "asked" } },
      { text: "Not yet. Let her sleep until there's something to wake up to.", next: "year_begin", flag: { winter_cradle: "wait" } }
    ]
  }
});

// ─── In the ending ───────────────────────────────────────────────

function winterEndingText() {
  const f = state.flags, place = winterPlace();
  if (!f.winter_cradle) return "";
  if (f.year_split) return yearEndingText(); // SUN-PLANET-YEAR-01
  let t = `It has been forty days.\n\n`;
  t += {
    porch: `There are two doors to go through now, with a space between them. It has boots in it, and a bench, and somebody's drawing of a dog.`,
    garden: `There's a garden against the side of the ship, lit from the inside. You can see it from a long way off. There's nothing else on this world that you can.`,
    hall: `There's a room now that was never part of any ship. It has a table in it, and nobody can remember who carried in the first chair.`
  }[f.winter_built] || ``;
  t += place ? ` The log says ${place.toUpperCase()} at the top of every page.` : ` The log is still asking what to call it.`;
  t += doorEndingLine(); // SUN-WINTER-COUPLES-01
  t += `\n\n${{
    dig: `There's a rope beside the hatch, with a knot in it for everybody who went up in the snow. Nobody has untied theirs.`,
    wait: `When it snows, people come and sit in the one room, whether or not they have to. They bring something to mend.`,
    built: { porch: `There's a second hatch in the roof of the porch, for when it snows. It's painted yellow, so that you can find it from above.`, garden: `The beans have done better since the snow. ${isAlive("amara") ? `Amara says that it was the company.` : `It may have been the company.`}`, hall: `One wall of the room is bent. People hang their coats on it.` }[f.winter_built] || ``
  }[f.winter_cold] || ``}`;
  t += walkEndingLine(); // SUN-WINTER-COUPLES-01
  t += `\n\n${{
    noor: `In the vault there's one light that's a different color from the others. People stop beside it on their way past. They can't think of what to say to it, so they tell it what's for supper.`,
    asked: `The vault's book has a list of what you need before you wake anybody. The last line is SOMEBODY WHO WANTS TO, and there's a tick beside it. It has been gone over so many times, in so many hands, that it's nearly through the paper. In the vault there's one light that's a different color from the others.`,
    wait: `The vault's book has a list of what you need before you wake anybody. You left the last line empty. Nobody argued with you. Somebody has put a chair in front of the rack, though, turned to face it, and there's nearly always somebody in it.`
  }[f.winter_cradle]}`;
  return t;
}
const WINTER_CLOSING = {
  lena: `Lena brings a stool and sets it down against yours, in the way of the door. "I had a date in my head, for me," she says. "It was last Tuesday. I haven't told anybody." She puts half of her blanket over your knees. "I'm telling you."`,
  elias: `There are two chairs by the door that fold flat against the wall. Elias takes them both down when he sees you coming. He sits in one of them, with his supper on his knee. You've never seen him sit down to eat before.`,
  mira: `Mira sleeps through the quiet now. "I've got a baseline for zero," she tells you. "It has all of us breathing in it. I couldn't get a reading without."`,
  tomas: `Every week Tomas puts a little of the ground on his tongue, and thinks about it. "No," he says. Then he looks at you sideways. "It's a better no than last week."`,
  amara: `There's a leaf on the plant that Amara keeps by the hatch. It has stopped looking for a sun, and it's leaning toward the lamp. Amara turns the pot round, a little at a time, until it's leaning toward you.`,
  jiro: `Jiro still writes down the position every four hours. It hasn't changed for forty days. Tonight he writes it down, and he gives you the pencil, and he goes to bed.`,
  sela: `Sela brings the lamp and sits down beside you, and she does not light it. "I have had it on every night, so that this would be like somewhere else," she says. "I would like to see what it is like." You sit there. After a while it isn't quite dark.`,
  vess: `Vess signs off at the end of her watch, the way that she always has. "Status," she says. Then she stops. She turns round in the chair, and she asks you.`
};
