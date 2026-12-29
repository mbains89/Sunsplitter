// Sunsplitter — scenes-101.js
// SUN-CRISIS-BRANCHES-01 (L-066): what a branch taught the ship is one more way through the crisis.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: breath_alone, breath_oneroom, breath_bled, custody_alone, custody_steam, custody_shares
// SPINE: breath_hub and custody_hub (scenes-54, 55) offer these beside their own answers, and every way out goes on to
//   breath_after or custody_after exactly as theirs do.
// WHY: the two crises asked the same question of every run, whatever it had been through on the way.
// PRECONDITIONS, read by crisisWays():
//   left: somebody was left behind (anyLeftBehind). The Commander goes, and sends nobody.
//   dawn: Vess is living and was seen on her own ship (flags.dawn_end). Her way of keeping house.
//   tug: the cabin of the tug was seen (flags.tug berthed, stripped or answered). The way its two people stretched four
//     hours of air into a week: a little, by hand, every hour, in shifts.
//   None of them is offered to a crew of one: each needs at least two others living.
// STATE WRITES: breath_answer ("alone" | "oneroom" | "bled") or custody_answer ("alone" | "steam" | "shares") with
//   custody_roll; declared supplies, integrity and cohesion at the hub; small trust and affinity.
//   A made promise to Tomas is kept by all six in the two after-scenes: nobody else pays for the vault.
// DEATH EXPOSURE: none. The Commander is hurt, and lives.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive; whoever was left is remembered, and neither speaks nor appears.
//   The two on the tug are never named.
// IMAGE: REUSE of people-free plates only. Wanted: a whole crew asleep on one floor; a plume of steam behind the ship.
// CHRONOLOGY: VC-10, inside the crisis.
// ═════════════════════════════════════════════════════════════════

const CRISIS_OTHERS = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
function crisisOthers() { return CRISIS_OTHERS.filter(isAlive); }
// Everybody aboard, with the Commander, as a word.
function crisisHeads() { return ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][crisisOthers().length]; }
function leftFirst() { return ["tomas", "jiro", "vess"].find(leftBehind) || ""; }

const CRISIS_WAYS = {
  get before() { return BEFORE_WAY; }, // SUN-COMMANDER-PAST-01: who the Commander was, offered first (src/scenes-110.js, loaded after this)
  // SUN-REBUILD-SHIP-01, src/scenes-122.js: read when asked, since that file loads after this one.
  baths: { due: () => ROOMS_CRISIS_WAY.due(), get breath() { return ROOMS_CRISIS_WAY.breath; }, get custody() { return ROOMS_CRISIS_WAY.custody; } },
  left: {
    due: () => anyLeftBehind(),
    breath: { line: () => `${CRISIS_WAYS.before.due() ? "" : "Nobody has offered to go into the trunks. "}They are all looking at you, quite politely. You sent nobody for ${crewFirstName(leftFirst())}. They would like to see who you mean to send for this.`,
      choice: { text: "Go into the trunks yourself. Send nobody.", next: "breath_alone", effects: { integrity: -2, supplies: -3 }, lean: { living: 1 } } },
    custody: { line: () => `There is a suit laid out by the outer lock. It's yours. Nobody says who put it there. The ship has already seen what happens to people you leave outside.`,
      choice: { text: "Go outside and cut the junction yourself.", next: "custody_alone", effects: { integrity: -2, supplies: -1 }, lean: { living: 1 } } }
  },
  dawn: {
    due: () => isAlive("vess") && !!state.flags.dawn_end,
    breath: { line: () => `"You're trying to clean the whole ship," says Vess. "I never did. I had one good room and I kept it good. Everything else I opened to outside until whatever it was had died." She thinks about it. "You'd all have to fit in the room."`,
      choice: { text: "Do it Vess's way. Everybody in one room, and open the loop to space.", next: "breath_oneroom", alive: "vess", effects: { integrity: -4, cohesion: 2 } } },
    custody: { line: () => `"When she ran hot I boiled the bath," says Vess. "Then I opened a window. It takes the heat with it. You only get to do it once per bath."`,
      choice: { text: "Do it Vess's way. Boil the water, and let it go.", next: "custody_steam", alive: "vess", effects: { supplies: -8 }, lean: { future: 1 } } }
  },
  tug: {
    due: () => ["berthed", "stripped", "answered"].includes(state.flags.tug),
    breath: { line: () => `Somebody has written two numbers on the board, and it isn't anybody's shift total. "4 hours. 7 days." It's what the two on the tug were given, and what they made of it.`,
      choice: { text: "Do what the two on the tug did. Live off the suit tanks, and bleed them by hand.", next: "breath_bled", effects: { supplies: -5, cohesion: 1 }, lean: { living: 1 } } },
    custody: { line: () => `Somebody has written on the deck by the hatch, in chalk. "A little, by hand, every hour, in shifts." It's how the two on the tug got a week out of four hours. It ought to work on heat.`,
      choice: { text: "Do what the two on the tug did. Give every room a little of the heat, by hand, in shifts.", next: "custody_shares", effects: { supplies: -3, integrity: -2, cohesion: 1 }, lean: { living: 1 } } }
  }
};

// Read by the two hubs. Three branches in one run would make a long list, so a run is offered two at most.
function crisisWays(path) { return crisisOthers().length < 2 ? [] : Object.values(CRISIS_WAYS).filter(way => way.due()).slice(0, 2).map(way => way[path]); }
function crisisWayLines(path) { return crisisWays(path).map(way => `${way.line()}\n\n`).join(""); }

// What the after-scenes say in place of their own line for the older answers. Text only.
const CRISIS_WAY_AFTER = {
  bath: { breath: `Everywhere smells very faintly of the sea. There isn't a sea, and there never was. It's only a wall. All the same, people keep stopping to breathe it.`,
    custody: `The number on the baths comes down by a degree a day. There's a list on the door of who gets the last warm one. Yours isn't the only name on it that somebody else has put there.` },
  alone: { breath: `You sit down to take your boots off, and it takes a while. When you look up, somebody has already done the other one.`,
    custody: `The cut holds. You can't feel a cup in your left hand unless you look at it. People have started passing you things on the right.` },
  oneroom: { breath: `Everybody has gone back to their own bunks. Nobody slept very well. It was too quiet, and there was too much room.` },
  bled: { breath: `The rota is still up. All the hours on it have been ticked, in every sort of handwriting, and nobody has liked to take it down.` },
  steam: { custody: `The tanks are down to the last third, and the recyclers are making it back a liter at a time. Until they have, there's a line on every cup aboard, in grease pencil, and it's lower than you would like.` },
  shares: { custody: `The hatch is cool. Every wall in the ship is still a little warm. It won't last the week, and until it goes people lean on them while they talk.` }
};
function crisisWayAfter(path) {
  const answer = state.flags[path + "_answer"], own = before() && before()[path];
  const line = own && own.answer === answer ? own.after : (CRISIS_WAY_AFTER[answer] || {})[path]; // SUN-COMMANDER-PAST-01
  return line ? `${line}\n\n` : "";
}

// The promise to Tomas on the breath path: these three send nobody into the trunks in anybody's place.
// SUN-COMMANDER-PAST-01: nor do the four of src/scenes-111.js to 114. "hearing" sends everybody, and nobody for long.
const BREATH_WAYS = ["alone", "oneroom", "bled", "bath", "hearing", "sitdown", "doors", "window"];

registerScenes({

  // PRE: breath_hub, somebody left behind | WRITES: breath_answer; small trust by choice | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  breath_alone: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { state.flags.breath_answer = "alone"; },
    text: () => {
      const who = leftFirst();
      let t = `The trunks are sixty centimeters across. You go in head first, with a lamp, and a scraper made out of a tray rail. After the first bend you can't turn round, so that's one decision fewer.

The film comes off in long gray skins. It smells sweet, even through the seal. You scrape, and push the skins ahead of you, and scrape.

It should take four people a shift. It takes you three days. You come out to sleep and to be sick, and you go back in.`;
      t += {
        tomas: `\n\nOn the second day your lamp goes, and you lie in the dark and wait for the spare. It's a long time to look at nothing. You think about one light by a hatch, coming round, and going away, and coming round.`,
        jiro: `\n\nOn the second day you start doing it in fours. Four strokes, and a pause, and four more. You don't notice until you've been at it for an hour. After that you can't stop.`,
        vess: `\n\nOn the second day you ask the channel for the time, and nobody answers. It's only a dead spot in the trunk. It lasts six minutes. You ask again, politely, and leave the full interval, and listen to nothing at all.`
      }[who] || "";
      if (isAlive("lena")) t += `\n\n"You've got the lungs of somebody who used to smoke wallpaper," says Lena, the third time you come out. "I can't send you back in there. I can't stop you, either. Breathe out for me. All of it."`;
      if (isAlive("elias")) t += `\n\nElias is sitting on the deck by the grille with a line in his hands. The other end is on your harness. He has been there for three days as well, and he has not said a word about it.`;
      t += `\n\nAt frame eleven the grille ahead of you breathes in, and it smells of cold.`;
      return t;
    },
    choices: [
      { text: "Do frame twelve as well. It isn't on the list.", next: "breath_after", trust: { mira: 5, elias: 4 },
        reply: [`It takes you another four hours. There was hardly anything in it. When they pull you out by the ankles you can't open your hand, so the scraper has to come with you.`, { who: "mira", text: `"Twelve was clean," says Mira. She has looked. "Twelve was clean before you started." She writes it on the board anyway, with the time, and your name.` }] },
      { text: "Come out.", next: "breath_after", trust: { lena: 5 },
        reply: [`You come out backward, a hand's width at a time. There are people in the corridor. Nobody claps, or anything like that. They move back to let you through, and somebody has put a chair there.`, { who: "lena", text: `"Sit," says Lena. "That isn't a suggestion, it's the only order you're getting today."` }] }
    ]
  },

  // PRE: breath_hub, Vess living, Dawnbreak seen | WRITES: breath_answer; small affinity by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  breath_oneroom: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { state.flags.breath_answer = "oneroom"; },
    text: () => {
      let t = `It's the galley, because the galley has a tap.

Vess walks round it first with her hand flat on the wall, looking for drafts. She tapes the hatch, and then she tapes the tape. "Rules," she says. "One lamp. No running. If you want to shout, you go and stand in the cupboard." She has clearly had these rules for a long time, and she has never had to tell them to anyone.

Then she opens the air loop to space, all of it, from end to end. There's a thump, and a long sigh going away down the ship. After that the walls tick.

It takes thirty-one hours for the film to freeze, and dry, and die. You all spend them on one floor.`;
      const lines = [];
      if (isAlive("tomas")) lines.push(`Tomas snores.`);
      if (isAlive("jiro")) lines.push(`Jiro has worked out who breathes the most, and he is keeping it to himself.`);
      if (isAlive("amara")) lines.push(`Amara has brought the seedlings, and people hold them in their laps like cats.`);
      if (isAlive("mira")) lines.push(`Mira has gone to sleep sitting up with her hand on a pipe.`);
      if (isAlive("sela")) lines.push(`Sela asks if this is what a family is, and somebody says no, it's what a lift is.`);
      if (isAlive("elias")) lines.push(`Elias lies down across the hatch. Nobody asked him to.`);
      if (lines.length) t += `\n\n${lines.join(" ")}`;
      t += `\n\nVess doesn't sleep. She sits with her back to the warm wall and her knees up, and counts everybody. When she gets to the end she starts again. "I used to do this with spoons," she says.`;
      return t;
    },
    get choices() { return [
      { text: "Ask her how many she makes it.", next: "breath_after", affinity: { vess: 7 },
        reply: [{ who: "vess", text: `"${crisisHeads()}," says Vess. "With you and me." She goes round the floor again, to be certain, and her lips move. "${crisisHeads()}," she says. "I've never had that many. I keep thinking I've done somebody twice."` }] },
      { text: "Take the next watch, so that she can lie down.", next: "breath_after", trust: { vess: 6 },
        reply: [{ who: "vess", text: `"I'm all right, I've done longer," says Vess. Then she lies down where she is, in the middle of everybody, with somebody's feet in her back. She is asleep before you've got as far as counting to three.` }] }
    ]; }
  },

  // PRE: breath_hub, the tug's cabin seen, two others living | WRITES: breath_answer; small trust by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  breath_bled: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { state.flags.breath_answer = "bled"; },
    text: () => {
      let t = `You shut the loop down, and burn out the film with everything in the cleaning locker. Nobody can breathe what comes off it. So for six days nobody breathes the ship at all.

Every suit tank aboard is racked along the spine and piped together. They're good for a day and a half if you open the valves and let them run. You don't. On the hour, every hour, two people go down the line and give each valve a quarter turn, and count to nine, and close it.

It has to be two. One turns, and one counts. If you do both you start to hurry.`;
      if (isAlive("mira")) t += `\n\n"They had no gauge," says Mira, on the second night. She has her glove on the valve, and she isn't looking at it. "I have a gauge, and my hands are shaking. They did this by ear."`;
      if (tugCompanion() === "amara") t += `\n\nAmara has the Tuesday. She asked for it. She does all twenty-four of them, and she won't be relieved.`;
      if (isAlive("tomas")) t += `\n\nTomas counts out loud, and people lie in their bunks and listen to him get to nine.`;
      else if (isAlive("sela")) t += `\n\nSela counts out loud, and people lie in their bunks and listen to her get to nine.`;
      if (state.flags.tug_tree && state.flags.tug_end !== "planted") t += `\n\nThe lemon tree has a line of its own, taped to the top of its boot. It was the first thing anybody connected.`;
      t += `\n\nOn the sixth day the loop comes back up, clean. There are eleven minutes left in the tanks.`;
      return t;
    },
    choices: [
      { text: "Do the last hour anyway, the way they would have.", next: "breath_after", trust: { mira: 4, amara: 4 },
        reply: `It isn't needed. The fans are already running. Two of you go down the line all the same, a quarter turn, a count of nine, and close. Behind you the others have come out of their bunks to watch. Nobody has put the lights on.` },
      { text: "Write them into the log for it.", next: "breath_after", trust: { elias: 5, sela: 3 },
        reply: [`"Method: two hydroponics specialists, ring crew," you write. "Deck two, berths thirty-one and thirty-two." The log wants to know if they're on duty.`, `You think about it. You put yes.`] }
    ]
  },

  // PRE: custody_hub, somebody left behind | WRITES: custody_answer, custody_roll; small trust by choice | DEATH: none
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  custody_alone: {
    image: "images/debris_field_3.jpg",
    onEnter: () => { state.flags.custody_answer = "alone"; state.flags.custody_roll = true; },
    text: () => {
      const who = leftFirst();
      let t = `It's forty minutes in the cold, and the limit is written on the inside of the hatch. The limit is thirty.

You take the cutter and a lamp, and you go out along the skin of the ship on your hands.${pressHandsYou() ? ` They're the same hands that you turned the wheel with. You can feel every rung.` : ``} `;
      t += isAlive("mira") ? `Mira talks you through it. She gives you one weld at a time, and doesn't give you the next until you've read the last one back. "I should be doing this," she says, once. Then she says, "Weld nine."`
        : `There's nobody left who knows this junction, so you have the drawing taped to your sleeve. You read the welds out loud to yourself, one at a time.`;
      t += {
        tomas: `\n\nAt weld fourteen you look up. You shouldn't, but you do. It's all just dark, that way. Somewhere in it there's a room full of plants, going round and round, with nobody to say good night to them.`,
        jiro: `\n\nAt weld fourteen the ship trims itself under your hands, four little shoves and a pause. It's only the helm. You hold on, and wait for the other four, and you're a good way into the next weld before you know that you were waiting.`,
        vess: `\n\nAt weld fourteen the radio drops out. You say your name and your heading, the way you're supposed to. Then you leave the interval. It is a very long interval. You hadn't known how long it was.`
      }[who] || "";
      t += `\n\nThe cut is not exact, but it goes through. You can feel the heat leave, past your knees, like a door opening in a warm house. By then you can't feel your left hand at all.

The lock is a long way back. When you get there it's already open, and the light is on, and it looks as if everybody who can hold a line is holding it.`;
      return t;
    },
    choices: [
      { text: "Say thank you.", next: "custody_after", trust: { elias: 5, amara: 4 },
        reply: [`It comes out as a sort of croak.`, { who: "amara", text: `"Shut up, love," says Amara, and hauls.` }, `Nobody lets go of the line until the inner door has shut. Then nobody lets go of it for a bit after that.`] },
      { text: "\"I'd have waited for you, too.\"", next: "custody_after", trust: { tomas: 3, sela: 3 },
        reply: [`Nobody answers straight away. It isn't true, and they all know whose name it isn't true about.`, `But somebody starts to undo your glove, a finger at a time, and is careful with it.`] }
    ]
  },

  // PRE: custody_hub, Vess living, Dawnbreak seen | WRITES: custody_answer, custody_roll; small affinity by choice | DEATH: none
  // IMAGE: images/corridor_in_mist.jpg (people-free)
  custody_steam: {
    image: "images/corridor_in_mist.jpg",
    onEnter: () => { state.flags.custody_answer = "steam"; state.flags.custody_roll = true; },
    text: () => {
      let t = `You run the ship's water through the vault spine, two-thirds of all there is, and it comes out the other end as steam. There's one valve that opens on nothing. Vess has her hand on it.

"You have to let it scream first," she says. "If you open her before she screams, it's only a leak."

The pipes begin to knock. Then they begin to hum. Then there's a note, thin and very high, and it climbs until your teeth hurt.

"Now," says Vess, pleased, and opens the window.

It goes out behind the ship in one long white breath. Then it freezes, all at once, and what light there is gets into it. For most of an hour there's a road of ice back there, a thousand kilometers long, and all of it is glittering.`;
      if (isAlive("sela")) t += `\n\nSela watches it from the aft glass with her palms together. "We were going to drink that," she says. She doesn't say it as though it were a pity.`;
      if (isAlive("amara")) t += `\n\n"That's every bath I'll ever want, out there," says Amara. "Look at the state of it. It's gorgeous."`;
      if (isAlive("lena")) t += `\n\n"One cup in the morning and one at night," says Lena. "Nobody washes anything that isn't a wound."`;
      t += `\n\nWhen you put your palm on the vault hatch, it's cold.`;
      return t;
    },
    choices: [
      { text: "Ask her what she did after, with no bath.", next: "custody_after", affinity: { vess: 7 },
        reply: [{ who: "vess", text: `"Smelled," says Vess. "It was fine. There was only me." She looks round at everybody. It seems to come to her slowly. "Oh," she says.` }] },
      { text: "Stay at the glass until it's too far off to see.", next: "custody_after", trust: { vess: 4, sela: 4 },
        reply: `People come and stand, and don't talk. It goes from white to gold, and then it's a thread, and then you're only fairly sure of it. Somebody says that if there's anyone behind you, they'll think it was done on purpose.` }
    ]
  },

  // PRE: custody_hub, the tug's cabin seen, two others living | WRITES: custody_answer, custody_roll; small trust by choice | DEATH: none
  // IMAGE: images/valves_line.jpg (people-free; SUN-GROK-REDOS-03)
  custody_shares: {
    image: "images/valves_line.jpg",
    onEnter: () => { state.flags.custody_answer = "shares"; state.flags.custody_roll = true; },
    text: () => {
      let t = `If you put all that heat in one place, it burns whoever is standing there. So you don't put it in one place. You put it everywhere, a little at a time.

There are a hundred and twelve hand valves between the vault and the bow. Nobody has touched most of them since the ship was built. On the hour, every hour, somebody walks the whole line and gives each of them a quarter turn, and counts to nine, and shuts it again. Then the next one.

It goes on for eight days. It's thirty-nine degrees in the medbay, and in the galley, and on the bridge. It's thirty-nine degrees in your cabin. You made sure of that one.`;
      if (isAlive("elias")) t += `\n\nElias checks that it's the same in every room. He goes round with a thermometer, and writes it on the doors. "Nobody gets a cool one," he says. "Me included. Me first."`;
      if (isAlive("amara")) t += `\n\nAmara has given up on clothes from the waist up, and she has told everybody else to grow up about it.`;
      if (isAlive("jiro")) t += `\n\nJiro has the 0300, and he has not missed a valve. He says the numbers as he passes your door. You've started to find it restful.`;
      t += `\n\nOn the ninth day there's frost on the vault hatch. No room on the ship was ever too hot to stand in. Every one of them was too hot to like.`;
      return t;
    },
    choices: [
      { text: "Walk the last round with whoever has it.", next: "custody_after", trust: { mira: 4, jiro: 4, tomas: 3 },
        reply: `It takes fifty minutes. By the last valve the two of you have stopped counting out loud, and you still both let go at nine.` },
      { text: "Ask for the thirty-nines to be left on the doors.", next: "custody_after", trust: { elias: 5, amara: 3 },
        reply: `They're in grease pencil, and they would come off with a thumb. They're all the same, on every door, yours as well. After a while nobody sees them. Nobody rubs them out, either.` }
    ]
  }

});
