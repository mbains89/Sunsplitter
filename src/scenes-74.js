// Sunsplitter — scenes-74.js
// SUN-TURN-BACK-01 (L-066): turning the ship around for Earth, and the eighth ending, The Way Back.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: turn_count, turn_over, turn_watch, turn_watch_hour, turn_light
// SPINE: the "turn" order in final_choice goes to turn_count. A run that would not end in The Way Back is
//   redirected on entry to the last scene of the ending that is ahead (lastScene, src/scenes-115.js), before anything renders, and gets the ending it would have had.
// SUN-LONG-FALL-01: turn_over goes on to turn_cost in src/scenes-79.js, and turn_watch and its hour to turn_who there.
// PRECONDITIONS: wayBackAhead() in src/engine-endings.js, the ending's own gate. No order here can leave it: hull is
//   spent only where the order needs 24, and no order writes survivors, embryos or a cohesion loss.
// RULING: Manraj, 2026-12-24, chose "Both" on the card that offered this. The ending does not say what is left there.
//   No scene, ending, board line or ship echo may answer it. The last thing anyone does is look.
// STATE WRITES: flags turn_why ("look" | "home" | "unknown"), turn_stop ("frame" | "stores" | "vault"), turn_watch
//   ("listen" | "walk" | a partner | "amara_tomas"), turn_last ("call" | "names" | "dark" | "quiet"); one private memory
//   for the hour. Declared hull, supplies and cohesion.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line and every offer is gated on isAlive.
// IMAGE: REUSE of people-free plates only. Wanted: a small blue disc in a dark forward window.
// CHRONOLOGY: VC-11. The way back is longer than the way out and no number is given for it. Lena is not cured (§4).
// ═════════════════════════════════════════════════════════════════

const TURN_HOURS = {
  lena: `Lena is in your bunk before you are, on her back, with the reader propped on her chest and her boots on the floor for once.

"I've looked at the sum," she says. "I'm not telling you what it says. Come here."

She is lighter than she was. She sees you notice, and she takes your hand and puts it where she wants it, so that you will notice that instead. She is in no hurry. She has you turn the lamp up. "I spend all day looking at people for what's wrong with them," she says, and her breath goes short. "I'd like to look at one for the other reason."

Afterward she keeps her leg across both of yours, so that you can't get up without a discussion.

"Wake me when there's something in the window," she says. Then, nearly asleep: "Wake me anyway."`,
  mira: `Mira has worked out how long the two of you have before the next adjustment. It is fifty-one minutes. She has brought a blanket up to the drive gallery, and she has thought about where the deck is warm.

"I used to run this through in my head," she says, getting you out of your sleeves. "On the way out. I had a list of things I would do if there was ever a direction I liked."

She tells you some of the list. Then she stops telling you. She has a scar along one hip that she got on this ship, and she lets you be slow about it, and she says your name in the voice that she uses for a reading she didn't expect.

At fifty minutes she puts her head down on your chest and does not move.

"I built in an error bar," she says.`,
  amara: `There is a bed in hydroponics that is lying fallow. Amara has put a sheet over the soil and says that it's the best mattress on the ship, and she is right.

"When I was small we'd a field that went down to the water," she says, with her chin on your shoulder and her hand flat on your stomach. "I'm not going to think about whether it's there. I'm going to think about you, and you're going to give me plenty to think about."

You do. She laughs, and swears, and at one point she takes hold of the edge of the bed with both hands and a corner of the sheet comes loose. By the end there is soil in everything.

"Well," she says, picking a bean seed off your ribs and looking at it. "That one'll want planting."`,
  sela: `Sela asks you to come to the forward glass with her at the hour when nobody has the watch. She has brought the lamp, and she does not light it.

"There is enough to see by," she says. "I wanted to know if there was."

It is very little, a light with no warmth in it, and it lies along her shoulder when she takes her shift off. She looks down at it for some time. Then she looks at you looking. She draws you down onto the deck with her, and she is not quiet, and she does not once close her eyes.

"I have said its name every evening for as long as I have had a lamp," she says afterward. She has her back against your chest, and she is watching the window. "I had never been touched by it. Now I have been touched by both of you. I would like to stay here until I can tell the difference."`,
  vess: `Vess wants the lights off and the door open.

"There's nobody out there," she says. "That's not me being sad. I just like that I could shout and somebody'd come and complain."

She doesn't shout. She gets her cold feet against your shins and laughs at the noise you make, and after that she is warm all over, and greedy, and talks the whole time, half of it to you and half of it to the ceiling. When she can't talk any more she bites your shoulder, and then she says sorry, and then she does it again.

"I've never gone back to anywhere," she says later, in the dark. "Not once. You always hear that it's smaller." She thinks about it. "I hope it's enormous."`,
  amara_tomas: `It's a cold cycle, and there are three blankets between the three of you, so it is only sensible. Tomas says so. Amara says that she has never in her life been called sensible, and gets in between you.

Nobody is young about it. Tomas has a bad shoulder, and Amara props it with a rolled-up coat before she does anything else about him, and then she turns round to you. There is a good deal of moving over, and somebody's knee, and Tomas saying "Is that all right?" and being told, by both of you, that it is.

Later he lies looking up with his hand in her hair and his foot against yours.

"There was a baker's by the hospital," he says. "You could smell it from the wards at four in the morning. I'm only saying."

"Don't," says Amara, and she reaches across for your hand, and she holds on to it.`
};

// The people this ship put outside, who are still going the way it was going.
function turnStillOutbound() {
  const vented = ["vented with the lower ring", "vented at twenty"];
  // SUN-REVIEW-STORY-01: not the ones you went in for, who were carried back; and the ones you all let go of are out there too.
  const aboard = farewellAboard(), released = !!state.flags.farewell;
  return [...new Set(state.dead)].filter(who => aboard.includes(who) ? released : vented.includes(state.deathCause[who]) || leftBehind(who)).map(crewFirstName);
}

registerScenes({

  // PRE: the turn order | WRITES: turn_why by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/observation_reckon_3.jpg (people-free)
  turn_count: {
    image: "images/observation_reckon_3.jpg",
    onEnter: () => { if (!wayBackAhead()) return lastScene(); },
    text: () => {
      let t = `You say it on the open channel, so that nobody has to hear it from somebody else. We're turning around. We're going back to Earth.

For a while there is only the sound of the fans. Then people start to come up to the bridge. Nobody has called them.\n\n`;
      t += isAlive("jiro") ? `"I have the heading," Jiro says. "I've had it since the blister. I run it every night, after the real one, and I don't log it." He puts it on the board. "First she has to stop. Then she has to fall. It's longer back than it was out, and I can't give you a date that I'd sign."\n\n`
        : `The heading isn't hard. It's the one you came out on, read backwards. First she has to stop, and then she has to fall. It's longer back than it was out, and there is nobody aboard who could sign you a date.\n\n`;
      if (isAlive("mira")) t += `"The drive has one burn in it that's long enough to stop us," says Mira. "One. I want everyone to have heard me say the number."\n\n`;
      if (isAlive("lena")) t += `"It's longer than I've got, probably," Lena says. She says it to the whole room, in the voice that she uses for other people's results. "That isn't a vote. I just don't want anybody to find it out by doing the sum. I'd still like to be pointed at it."\n\n`;
      if (isAlive("tomas")) t += `"There might be soil," says Tomas. "There might not. I've planted on worse odds than that. So has everybody who ever planted."\n\n`;
      if (isAlive("amara")) t += `"There's a whole hydroponics cohort that never left the pad," Amara says. "I've had their trays for company all this time. If there's one of them sat there yet with a bag, I'd like to say sorry about the wait."\n\n`;
      if (isAlive("vess")) t += `"I've never been," says Vess. Everybody looks at her. "What? I was born on a ship. My mother had a mug with it on."\n\n`;
      if (isAlive("elias")) t += `Elias has been counting who came up and who didn't. "Not everybody," he says to you quietly. "They're not angry. They'd packed, that's all. In their heads. They'd packed for the other place."\n\n`;
      t += `What nobody says is what they are all looking at you to say. You left because it was ending. Nobody aboard saw the end of it.`;
      return t;
    },
    get choices() {
      return [
        { text: `"Somebody ought to go and look. It's going to be us."`, next: "turn_over", effects: { cohesion: 1 }, flag: { turn_why: "look" },
          reply: isAlive("elias") ? [{ who: "elias", text: `"Look," says Elias. He tries the word out as though it were an order he had been waiting for. "Yes. I can do that."` }]
            : [`It's a small enough thing to be asked. You can see people pick it up and find that they can carry it.`] },
        { text: `"I want to go home. I don't have a better reason."`, next: "turn_over", effects: { cohesion: 1 }, flag: { turn_why: "home" },
          reply: isAlive("tomas") ? [`Somebody at the back sits down on the deck and puts a sleeve across their face.`, { who: "tomas", text: `"There isn't a better one," says Tomas.` }]
            : [`Somebody at the back sits down on the deck and puts a sleeve across their face.`] },
        { text: `"I don't know what's there. I won't guess, and I won't let you think I'm not guessing."`, next: "turn_over", effects: { cohesion: 1 }, flag: { turn_why: "unknown" },
          reply: isAlive("jiro") ? [{ who: "jiro", text: `"Insufficient data," says Jiro. It is the kindest that you have ever heard him sound. "Thank you, Commander. I was going to have to say it if you didn't."` }]
            : [`It isn't what they came up here for. All the same, nobody goes back down until you do.`] }
      ];
    }
  },

  // PRE: turn_count | WRITES: turn_stop by choice; declared hull or supplies | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  turn_over: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      const out = turnStillOutbound(), names = inWords(out), vault = state.flags.vault_sacrifice !== "living";
      let t = `She goes over end for end with the drive shut down, so slowly that it takes a whole watch. The stars slide the wrong way along the glass. People hold on to things, though there's no need to.

When she stops, there is a light in the forward window with no size to it at all. It has been behind you since the day you left. It's bright enough to put the shadow of your hand on the console.

Turning her was free. She is still going the other way, tail first, as fast as she ever was.\n\n`;
      if (out.length) t += `So is everything else that this ship ever let go of. ${isAlive("jiro") ? `"${names} ${out.length > 1 ? "are" : "is"} still on the old heading," Jiro says. He has them on the plot. He always has. "${out.length > 1 ? "They" : "That one"} won't slow down. We're the ones who turned."` : `${names} ${out.length > 1 ? "are" : "is"} still out there on the old heading, and won't slow down. You're the ones who turned.`}\n\n`;
      t += isAlive("mira") ? `"Now we stop her," says Mira. "I can do it hard, and the frame pays. I can do it soft, and it takes so long that the stores pay. Or I can do it with less ship." She doesn't look at anyone. "The vault is the heaviest thing aboard that nobody lives in."\n\n`
        : `Now you have to stop her. Do it hard, and the frame pays. Do it soft, and it takes so long that the stores pay. Or do it with less ship. The vault is the heaviest thing aboard that nobody lives in.\n\n`;
      t += `Anything you unbolt before the burn will not stop when you do. It will go on along the old course by itself, all the way out to the cold world on the chart, with ${vault ? "everyone in it" : "whoever is still in it"} asleep.`;
      if (isAlive("sela")) t += `\n\n"They were always going there," Sela says. "It is we who were only taking them." She has gone a bad color. "I am not advising you. I am telling you that I would understand it."`;
      return t;
    },
    get choices() {
      return [
        { text: "Hard. Let the frame pay for it.", next: "turn_cost", requires: { integrity: { min: 24 } }, effects: { integrity: -8 }, flag: { turn_stop: "frame" },
          reply: isAlive("mira") ? [`It lasts ten hours. In the eighth, something aft lets go with a bang, and everybody waits to find out what it was.`, { who: "mira", text: `"That was a door," says Mira, at last. "We can live without that door."` }]
            : [`It lasts ten hours. In the eighth, something aft lets go with a bang, and everybody waits to find out what it was. It was a door. You can live without it.`] },
        { text: "Soft. We'll eat less, and take longer.", next: "turn_cost", requires: { supplies: { min: 10 } }, effects: { supplies: -10 }, flag: { turn_stop: "stores" },
          reply: isAlive("tomas") ? [{ who: "tomas", text: `"I've fed people on less," says Tomas. "Not nicer people." He takes the chalk, and he changes the board himself, so that nobody has to watch you do it.` }]
            : [`The board in the galley is changed that night. The burn is so soft that a cup of water on the table hardly leans.`] },
        { text: "Cut the vault loose. Let it go on without us.", next: "turn_cost", flag: { turn_stop: "vault" },
          reply: isAlive("sela") ? [`Sela asks to close it herself. She is in there for an hour. When she comes out, there is yellow on her fingers.`, { who: "sela", text: `"I have left them one," she says. "On the inside, where they will see it first."`}, `The bolts go. For a moment the vault hangs there beside you. Then your own drive lights, and the vault draws ahead along the old road, dark, in no hurry. It isn't leaving. You are.`]
            : [`It takes four hours to unbolt. Somebody has written on the outer hatch, in grease pencil: GO ON, WE FORGOT SOMETHING.`, `The bolts go. For a moment the vault hangs there beside you. Then your own drive lights, and the vault draws ahead along the old road, dark, in no hurry. It isn't leaving. You are.`] }
      ];
    }
  },

  // PRE: turn_over, by way of src/scenes-79.js | WRITES: turn_watch by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/time_pass.jpg (people-free: cases on a dim deck)
  turn_watch: {
    image: "images/time_pass.jpg",
    text: () => {
      let t = `It takes as long as it takes. Nobody puts a count on the wall. After a while you find out that everybody has one, and that no two of them agree.

People change. Hair is cut, badly. A child's coat turns up at the bottom of a locker, belonging to nobody aboard, and it gets washed and hung up with the others.\n\n`;
      if (isAlive("lena")) t += `Lena has stopped telling you her number, and you've stopped asking. She's thinner, and she is never late for a shift. "I'm being very interesting," she says. "Medically. I'm taking notes."\n\n`;
      if (isAlive("jiro")) t += `One night Jiro logs that the Sun has a width. He measures it four times. Then he goes and wakes people up to tell them, one door after another, and nobody minds.\n\n`;
      else t += `One night the Sun has a width. Whoever is on watch goes and wakes people up to tell them, one door after another, and nobody minds.\n\n`;
      t += `The dish points forward now, on the old channel. There is hiss on it. `;
      t += isAlive("vess") ? `"It's what you'd hear if there was nobody," Vess tells anyone who asks. "It's also what you'd hear if there was, from here, with this dish. I know that's annoying." They ask her again the next day.\n\n`
        : `It's what you would hear if there was nobody. It's also what you would hear if there was, from here, with this dish. That has been explained to everyone, and everyone comes back the next day to ask.\n\n`;
      t += landfallPartners().length ? `Tonight nobody needs an order from you. You could go and find somebody.` : `Tonight nobody needs an order from you.`;
      return t;
    },
    get choices() {
      const names = { amara_tomas: "Amara and Tomas" }, vault = state.flags.turn_stop === "vault";
      const opts = landfallPartners().map(who => ({ text: `Spend it with ${names[who] || crewFirstName(who)}.`, next: "turn_watch_hour", tag: "private", flag: { turn_watch: who } }));
      if (nightAll()) opts.unshift({ text: "Go home, and wait for all of them to come in.", next: "turn_watch_hour", tag: "private", flag: { turn_watch: "all" } }); // SUN-FIRST-DATES-01
      opts.push({ text: "Sit up with the hiss, so that somebody is.", next: "turn_who", effects: { cohesion: 1 }, flag: { turn_watch: "listen" },
        reply: isAlive("elias") ? [`About three in the morning you're certain that there is a voice in it. You turn it up, and it's gone.`, { who: "elias", text: `"I get that too," Elias says, from the hatch. "About three."` }]
          : [`About three in the morning you're certain that there is a voice in it. You turn it up, and it's gone. In the log you find that everybody who sits here gets that, at about three.`] });
      opts.push(vault ? { text: "Go down and stand where the vault was.", next: "turn_who", flag: { turn_watch: "walk" },
        reply: [`There are eight bolt holes and a very clean piece of floor. It's still colder there than anywhere else. You work out how far they've got by now, and you wish them a good night.`] }
        : { text: "Go down to the vault and tell them.", next: "turn_who", flag: { turn_watch: "walk" },
          reply: [`You feel stupid for about a minute. Then you tell them where you're going, and that it's a change of plan, and that you'll wake them when you know. It takes longer than you meant it to.`] });
      return opts;
    }
  },

  // PRE: turn_watch with a living partner whose promise is not broken | WRITES: one private memory | DEATH: none
  // DEAD SPEECH/APPEARANCE: entry redirects unless the partner is living and aboard
  // IMAGE: nightPlate (src/scenes-128.js): the partner's own picture, or REUSE images/art_r2_empty_berths.jpg (people-free)
  turn_watch_hour: {
    get image() { return nightPlate("turn", state.flags.turn_watch); },
    onEnter: () => {
      const who = state.flags.turn_watch;
      if (!landfallPartners().includes(who) && !nightAllHas(who)) return "turn_who";
      remember(`Spent a night with ${who === "all" ? nightAllNames() : who === "amara_tomas" ? "Amara and Tomas" : crewFirstName(who)} on the way back.`);
    },
    text: () => nightAllHas(state.flags.turn_watch) ? nightAllText("turn") : landfallPartners().includes(state.flags.turn_watch) ? TURN_HOURS[state.flags.turn_watch] : `The berth is empty. The lamp has been left on.`,
    get choices() { return [
      { text: "Stay until morning.", next: "turn_who",
        reply: `There has been no morning on this ship in all the time that you've had her. There is something a little like one now, about the width of a finger, on the wall by the hatch.` },
      { text: "Lie awake, and listen to the ship going the right way.", next: "turn_who",
        reply: `She sounds exactly as she did before. You lie there for a long time, trying to hear the difference.` },
      ...leadOffer("turn_watch_hour")
    ]; }
  },

  // PRE: turn_who (src/scenes-79.js) | WRITES: turn_last by choice | DEATH: none
  // IMAGE: REUSE images/observation_reckon_2.jpg (people-free)
  turn_light: {
    image: "images/observation_reckon_2.jpg",
    text: () => {
      let t = `There are shadows on the bridge now, with edges. The Sun comes in through the forward glass and lies across the deck, and people have started to arrange to be standing in it.\n\n`;
      if (isAlive("sela")) t += `Sela has painted a circle on the bulkhead where it falls. At the end of each watch she compares them. "Mine was too kind," she says. She doesn't change it.\n\n`;
      else if (state.flags.sun_doctrine !== "scrubbed") t += `It falls on one of the yellow circles for about an hour in every watch. Nobody painted it there on purpose.\n\n`;
      if (isAlive("lena")) t += `Lena has the only chair. It was put there for her, with a blanket on it, and she is furious about the blanket.\n\n`;
      t += `Beside the Sun, and a little below it, there is something that isn't a star. It's been there for a week. It got brighter, and then it got wider, and now it is a thin bright curve with a great deal of dark inside it.\n\n`;
      t += isAlive("jiro") ? `"There's only one way in that I trust," says Jiro, "and it comes round the night side first." He has clearly been putting off saying it. "So we'll see the dark half before anything else. All of it at once. In about twenty minutes."\n\n`
        : `The only way in that you trust comes round the night side first. You'll see the dark half before anything else, all of it at once, in about twenty minutes.\n\n`;
      t += shipNote("turn_light"); // SUN-SHIP-WRITES-01
      t += `Everyone on the bridge has worked out what that means. If there are lights, you'll see them. If there aren't, you'll see that.\n\n`;
      t += isAlive("elias") ? `"Twenty minutes, Commander," Elias says. He has come to stand beside you, where he can't see any of the doors.` : `You have twenty minutes, and they are all looking at you.`;
      return t;
    },
    get choices() {
      const dead = [...new Set(state.dead)];
      const opts = [{ text: "Call ahead on the old channel. Tell them who we are.", next: "ending_check", flag: { turn_last: "call" } }];
      if (dead.length) opts.push({ text: "Say the names of the ones who aren't here to see it.", next: "ending_check", flag: { turn_last: "names" } });
      opts.push({ text: "Put out every light aboard, so that we can see.", next: "ending_check", flag: { turn_last: "dark" } });
      opts.push({ text: "Say nothing. Move over, and make room at the glass.", next: "ending_check", flag: { turn_last: "quiet" } });
      return opts;
    }
  }
});
