// Sunsplitter — scenes-88.js
// SUN-CREW-LIVES-05 (L-069): two stories that belong to the whole crew. The group declaration is in scenes-87.js.
// Strict scene shape only: text | choices | onEnter | image
// IMAGE: REUSE corridor_variant_2.jpg (people-free), for all five.
//   Wanted: a saucer of milk on a corridor deck at night, with a folded blanket beside it and paw prints; a sheet of
//   paper on a galley wall, headed IF IT'S ME, with a pencil on a string; a pair of polished boots in the middle of a
//   galley table with nobody near them.

Object.assign(LIVES_BEATS, {
  cat: { cast: ["amara", "elias"], due: id => id === "time_pass" && livesHas("cat") && !state.flags.cat },
  cat_late: { cast: [], due: id => LATE_WATCH.includes(id) && !!state.flags.cat && !state.flags.cat_end && livesOthers("").length > 2 },
  ifme: { cast: [], due: id => CALL_SCENES.includes(id) && livesHas("ifme") && !state.flags.ifme && !ifmeFor() && livesOthers("").length > 3 },
  ifme_read: { cast: [], due: id => LATE_WATCH.includes(id) && !!state.flags.ifme && !state.flags.ifme_end && !!ifmeFor() && livesOthers("").length > 1 },
  ifme_back: { cast: [], due: id => LATE_WATCH.includes(id) && !!state.flags.ifme && !state.flags.ifme_end && !ifmeFor() && livesOthers("").length > 2 }
});

// What each of them has written down, in case. In the order it went up.
const IFME_LINES = {
  get lena() { return isAlive("amara") ? `NO SPEECHES. IF AMARA SINGS, LEAVE.` : `NO SPEECHES. NO SINGING.`; },
  get elias() { return `COUNT THE HATCHES. THERE ARE ${ifmeCount().toUpperCase()}. SAY THEM OUT LOUD.`; },
  mira: `PUMP THREE IS NOT BROKEN. IT SOUNDS LIKE THAT.`,
  amara: `WATER THE BEANS BEFORE YOU CRY ON THEM. SALT.`,
  sela: `PLEASE DO NOT KEEP MY PLACE AT THE WALL. STAND IN IT.`,
  tomas: `EAT. I MEAN IT. HAVE SECONDS.`,
  jiro: `BOOTS ARE SIZE 44. THEY ARE GOOD BOOTS. NOT TO BE KEPT.`,
  vess: `SOMEBODY PLEASE SAY "RECEIVED."`
};
// Elias has always logged twelve. In a run where Vess walks the rounds with him, she has shown him the thirteenth.
function ifmeCount() { return state.flags.rounds ? "thirteen" : "twelve"; }
// Who the sheet was needed for: the first of them to die at one of the calls, or for a promise, after it went up.
const IFME_CAUSES = ["held the line", "would not leave the board", "finished the repair", "went back for the living and did not return",
  "refused the order and paid for it", "vented breathing in the service pocket", "lost the shared medical line to Lena"];
function ifmeFor() { return ["tomas", "elias", "mira", "jiro", "vess"].find(who => state.dead.includes(who) && IFME_CAUSES.includes((state.deathCause || {})[who])) || null; }

// ─── The endings. Text only. ───

function livesCatEnding() {
  const f = state.flags;
  if (!f.cat || livesOthers("").length < 2) return "";
  return {
    kept: `There is a cat on this ship. It's gray${isAlive("lena") ? `, and it has been vaccinated` : ``}. Nobody has ever seen it, and its saucer is empty every morning.`,
    seen: `Everybody aboard has seen the cat by now. They all agree that it's gray.`,
    read: `There is no cat. It has ${isAlive("sela") ? `a blanket, and ` : ``}a place on the cleaning rota, and people step over it.`
  }[f.cat_end] || "";
}
function livesIfmeEnding() {
  const f = state.flags;
  if (!f.ifme || livesOthers("").length < 2) return "";
  const down = f.ifme === "down", still = `The sheet is still ${down ? `inside the cupboard where the cups are` : `up on the galley wall`}.`;
  return {
    done: `${still} One line on it has a tick against it, in pencil. Everybody claims that somebody else did it.`,
    slow: `${still} One line on it is taking longer than the others would, and nobody has asked for it to be hurried.`,
    burned: down ? `There is a clean square on the inside of the cupboard where the cups are. People put their hands on it before they take one.` : `There is a clean square on the galley wall, where a sheet of paper was. People put their hands on it as they go past.`,
    turned: `There is a list ${down ? `inside the cupboard where the cups are` : `on the galley wall`}, headed IF IT ISN'T. It has a swim on it, and a dog, and a door that opens outward.`,
    stayed: `${still} It has gone to three pages. Most of it is about the washing-up.`
  }[f.ifme_end] || "";
}

registerScenes({

  // ═══ The cat ══════════════════════════════════════════════════════

  // PRE: before time_pass, Amara and Elias living | WRITES: cat by choice | DEATH: none
  // IMAGE: REUSE images/time_pass.jpg (people-free)
  cat: {
    image: "images/time_pass.jpg",
    onEnter: () => { if (!livesCast("cat")) return "lives_back"; },
    text: () => {
      let t = `There isn't a cat on this ship. You would know. It would have been on the manifest, and somebody would have had to make it a suit.

All the same, there's a saucer on the deck outside stores. It has milk in it, the powdered sort. This is the fourth morning.

"I heard it in the ducts," says Amara. "Plain as day. A little cough."

"Gray," says Elias. "I saw the tail. 02:40, going aft."\n\n`;
      if (isAlive("mira")) t += `"That's a cable," says Mira. "The one you saw is a cable. But something's been asleep on my console. It's warm in the morning, and there's a dent."\n\n`;
      if (isAlive("sela")) t += `"It sat with me at the wall yesterday," says Sela. "I did not look round. It seemed rude."\n\n`;
      if (isAlive("lena")) t += `"Three people have come to me this week with itchy eyes," says Lena. "I'd like that to go in the log without any comment."\n\n`;
      return t + `They all look at you. Between them these people can run a reactor, deliver a baby and land a ship on a rock.

You look at the saucer. It was full last night. You know that it was, because you nearly put your foot in it.`;
    },
    choices: [
      { text: "Fill it up again.", next: "lives_back", effects: { supplies: -1, cohesion: 3 }, flag: { cat: "fed" }, affinity: { amara: 2 },
        reply: [{ who: "amara", text: `"There," says Amara, to the ducts. "The Commander says you can stay." She says it in a voice that you haven't heard her use on a person.` }] },
      { text: "\"Search the ship. Every deck. I want it found.\"", next: "lives_back", effects: { integrity: 3 }, flag: { cat: "hunted" }, trust: { elias: 3 },
        reply: [{ who: "elias", text: `It takes them two days. They find a split seal, two loose panels, fourteen missing spoons and somebody's left sock. They have never been so thorough about anything. "No cat," says Elias. "It must have moved."` }] },
      { text: "\"There is no cat.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { cat: "denied" }, trust: { elias: 1 },
        reply: [`There's a long silence. They don't argue. They look at you as if you'd said it about one of them.`, { who: "elias", text: `The next day the saucer isn't there any more. It takes you a week to find where they've moved it to. It's behind a door with a sign on it that says NOTHING IN HERE.` }] }
    ]
  },

  // PRE: cat, at least three living, late | WRITES: cat_end by choice | DEATH: none
  // Each of the living comes by once. IMAGE: REUSE images/time_pass.jpg (people-free)
  cat_late: {
    image: "images/time_pass.jpg",
    onEnter: () => { if (livesOthers("").length < 3) return "lives_back"; },
    text: () => {
      let t = `${{ fed: `You have been filling the saucer for weeks.`, hunted: `The search never found it. The saucer has gone on being empty every morning.`, denied: `You told them that there was no cat. The saucer has gone on being empty every morning.` }[state.flags.cat] || `The saucer has gone on being empty every morning.`} Tonight you turn off your lamp, and sit down behind a crate, and wait to see who comes.\n\n`;
      const come = {
        elias: `01:10. Elias. He checks the corridor in both directions. Then he gets down on one knee and drinks the milk, all of it, and wipes his mouth, and goes on with his round.`,
        amara: `01:25. Amara, with a jug. She finds the saucer ${isAlive("elias") ? "empty" : "dry"}. She puts her hand on her heart, and she fills it to the brim.`,
        mira: `01:50. Mira, with tweezers. She puts three gray hairs on the rim, one at a time. They're off a brush.`,
        sela: `02:15. Sela, with a folded blanket. She lays it down, and presses a hollow into it with her fist. It's just the size of a cat.`,
        jiro: `02:40. Jiro. He has cut a paw out of rubber. He puts down a line of prints, wet, leading away, and he measures the stride.`,
        vess: `03:00. Vess. She opens the duct and puts a recorder in it, and closes it again. A long way off in the pipes there's a little cough.`,
        lena: `03:20. Lena. She sticks a form on the wall. CAT, it says. VACCINATED. It's signed.`,
        tomas: `03:40. Tomas, in his socks. He hasn't brought anything. He lies down on the deck with his cheek on the metal, and he looks into the dark under the pipes. "It's all right," says Tomas, very quietly. "You can come out. Nobody's cross."`
      };
      t += Object.keys(come).filter(isAlive).map(who => come[who]).join("\n\n");
      return t + (isAlive("tomas")
        ? `\n\nIt comes to you, behind your crate, that all of them know there isn't a cat. All of them but one.`
        : `\n\nIt comes to you, behind your crate, that every one of them knows there isn't a cat. Each of them thinks that the others don't.`);
    },
    get choices() { const dry = isAlive("elias") && !isAlive("amara"); return [
      { text: `Wait until they've all gone. Then ${dry ? "fill" : "empty"} the saucer yourself.`, next: "lives_back", effects: { cohesion: 3 }, flag: { cat_end: "kept" },
        reply: [dry ? `You use your own milk. You're the last one there, and you're quite sure of it. When you go by at six, it's empty.` : `It's horrible. It has been on the deck for hours${isAlive("mira") ? `, and there's a hair in it` : ``}.`, `At breakfast they all ask each other how the cat was. You say that you didn't hear a thing.`] },
      { text: "Tell them at breakfast. \"I saw it last night.\"", next: "lives_back", effects: { cohesion: 4, supplies: -1 }, flag: { cat_end: "seen" },
        reply: [`Every spoon at the table stops. "What color was it?" somebody asks you, carefully.`, `"Gray," you say.`, `They all nod. Then each of them looks round at the others, very kindly, like the one grown-up in a room full of children.`] },
      { text: "Read them the times, at breakfast. All of them.", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { cat_end: "read" },
        reply: [`Nobody can look at anybody. Then somebody snorts, and that's the end of breakfast. People have to be helped out of their chairs.`, `It's only when it's quiet again that somebody says, ${isAlive("mira") ? `"So who's been sleeping on the console?"` : `"So whose tail was it?"`}`, `They go round the table. It wasn't any of them.`] }
    ]; }
  },

  // ═══ If it's me ═══════════════════════════════════════════════════

  // PRE: before the first death among the calls, four or more living | WRITES: ifme by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  ifme: {
    image: "images/galley.jpg",
    onEnter: () => { if (livesOthers("").length < 4 || ifmeFor()) return "lives_back"; },
    text: () => {
      let t = `There's a new sheet of paper on the galley wall, next to the rota. It has a heading, and the heading has been underlined with a ruler.

IF IT'S ME.

Nobody has told you about it. It's dated last Tuesday, and now that you think about it, people have been standing in front of that bit of wall ever since.\n\n`;
      t += Object.keys(IFME_LINES).filter(isAlive).map(who => `${crew[who].first.toUpperCase()}: ${IFME_LINES[who]}`).join("\n\n") + `\n\n`;
      if (isAlive("amara")) t += `"It isn't morbid, love," says Amara. She has come in behind you with the bread. "It's housekeeping. You'd tell people where the stopcock was."`;
      else if (isAlive("lena")) t += `"Before you say anything," says Lena, from the hatch, "it's the healthiest thing they've done since launch. I've had people pay for that."`;
      else if (isAlive("jiro")) t += `"It's a contingency," says Jiro, from the hatch. "I hope that it won't be accurate."`;
      else t += `Whoever is in the hatch behind you has decided to come back later.`;
      return t + `

There's a pencil on a string. Down at the bottom, somebody has ruled one more line, and left it empty. It's about as long as "Commander".`;
    },
    get choices() {
      return [
        { text: "Pick up the pencil, and write your own.", next: "lives_back", effects: { cohesion: 3 }, flag: { ifme: "wrote" },
          reply: [`You put: COMMANDER: CARRY ON.`, `By the evening there's something under it, in somebody else's writing. THAT ISN'T A LINE. THAT'S A MUG.`, `So you cross it out. It takes you two days to think of the real one. COMMANDER: SOMEBODY SIT IN THE CHAIR. PUT YOUR FEET UP ON THE CONSOLE. I ALWAYS WANTED TO.`] },
        { text: "Leave it up, and leave your line empty.", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { ifme: "left" },
          reply: [`You sharpen the pencil before you go. They notice. In the morning somebody has written on your line for you, very faintly, so that you can rub it out. COMMANDER: NOT ALLOWED.`] },
        { text: "Take it down. \"Nobody's dying this week.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { ifme: "down" },
          reply: [`Nobody says a word. You fold it up and put it in your desk.`, `It's back the next day, on the inside of the cupboard where the cups are. They didn't need the old one to copy from. They all knew each other's by heart.`] }
      ];
    }
  },

  // PRE: ifme, and somebody whose line is on the sheet has died since, late | WRITES: ifme_end by choice | DEATH: none
  // Five versions, by who. Only their one written line is quoted. IMAGE: REUSE images/galley.jpg (people-free)
  ifme_read: {
    image: "images/galley.jpg",
    onEnter: () => { if (!ifmeFor() || livesOthers("").length < 2) return "lives_back"; }, // two of them speak
    text: () => {
      const who = ifmeFor();
      if (!who) return `The sheet is on the galley wall.`;
      const here = livesOthers(""), a = here[0] ? crew[here[0]].first : "Somebody", b = here[1] ? crew[here[1]].first : "somebody else";
      let t = `The sheet is ${state.flags.ifme === "down" ? `inside the cupboard where the cups are` : `still up on the galley wall`}. Nobody has said anything about it. Nobody has had to.

${crew[who].first.toUpperCase()}: ${IFME_LINES[who]}\n\n`;
      t += {
        elias: `It's lights out, and nobody has gone to bed. You're standing by the outer lock when you hear it start, a long way down.

"One," says ${a}'s voice.

You hear the handle tried. Then there are feet on a ladder.

"Two."

"Three," from somewhere else. There aren't enough people for one each, so they have to run. You can hear them passing each other. They're doing it in the right order. They all know the order. They must have been listening to him do it every night for months, lying in the dark, pretending that they weren't.

"${state.flags.rounds ? "Twelve" : "Eleven"}," says ${b}, out of breath, one deck below you.

Then nothing. It goes on being nothing for some time. You turn round and look at the outer lock. It's got a number on it.`,
        mira: `At ten past two, pump three starts up. There's a knock, and then a groan, and then a much longer knock. You've heard it every night since launch. There was always somebody swearing at it.

When you get there, everybody else has got there first. They're standing round it in their blankets. ${a} has a wrench.

"It does sound broken," says ${a}.

"It sounds like that," says ${b}.

Knock, says the pump. It groans.

"People must have asked her about it all the time," says ${a}.

The next knock is so long, and so badly timed, that somebody at the back starts to laugh, and has to stop. They all look at the wrench.`,
        tomas: `So here you all are, at supper. There's a pot in the middle of the table. Everybody has had one bowl out of it, and it took a long time. The pot is still half full.

Nobody is looking at it.

He used to stand there with the ladle. You'd put your hand over your bowl, and he'd wait, and he'd go on waiting, quite pleasantly, until you moved your hand.

"I'm not hungry," says ${a}.

"No," says ${b}.

The pot ticks a little as it cools down. ${a} has put one hand over the top of an empty bowl, without noticing.`,
        jiro: `The boots are in the middle of the galley table. They've been there for three days. People eat round them.

They've been polished. Nobody has owned up to it.

Nobody aboard is a size 44. All the same, somebody is trying them on. You can tell, because the laces are tied a different way every morning. Yesterday it was a sort of bow. Today it's a knot that nobody ties unless they were taught it. Each of them has come down here at night, on their own, in their socks, to find out if they could be the one.

"He would say it's a waste," says ${a}.

"He'd say how much of one," says ${b}.`,
        vess: `At 21:00 every night she used to read out the log. Position, hull, stores, nothing to report. It took about a minute. You'd stopped hearing it.

It's 21:00 now, and all the speakers on the ship click on. She'd set it on a timer.

There's nothing on it. It's the open channel, with the small hiss that it has. ${a} has stopped halfway up a ladder. ${b} has put down a cup. All over the ship people have stopped what they're doing, and they're looking up at the nearest speaker, and it goes on hissing, very patiently.

She did this for six years on Dawnbreak, and nobody ever answered her once.

The microphone is next to your hand.`
      }[who];
      return t;
    },
    get choices() {
      const who = ifmeFor(), here = livesOthers(""), a = here[0] ? crew[here[0]].first : "Somebody", last = state.flags.rounds ? "Thirteen" : "Twelve";
      const [first, second] = {
        elias: [[`"${last}."`, [`You can hear the whole ship let its breath go.`, `"Clear," says ${a}, a long way down. Then the doors close, one after another, and people go to bed.`]],
          ["Try the handle first, both ways. Then say it.", [`It takes a while. He'd have taken a while.`, `"${last}," you say. "And locked." There's a noise from the deck below you. "That's him," says ${a}. "That's exactly him."`]]],
        mira: [["\"Put down the wrench. Go to bed.\"", [`It knocks all night. You lie and listen to it, and you know that everybody else is lying there listening to it too.`, `You haven't slept so well for a week.`]],
          ["Swear at it, the way that she did.", [`You do your best. You get the first half right. ${a} supplies the second half, in a very small voice, and it's filthy.`, `Knock, says the pump.`]]],
        tomas: [["Hold out your bowl.", [`${a} looks at you, and picks up the ladle. It goes round. It's stone cold, and it was never very good.`, `They finish it. When it's all gone, ${a} runs a finger round the inside of the pot.`]],
          ["Leave the pot where it is. Put the lid on. \"Tomorrow, then.\"", [`It's there in the morning, and it has been to somebody's cabin and back. It's empty, and it has been washed.`, `There are spoons in it, one for everybody.`]]],
        jiro: [["Take off your own. Put them on.", [`They're two sizes too big, or one, or none. You don't say. You walk to the far end of the ship and back in them, and people come out of doors to listen.`, `"Accurate," says ${a}, when you've gone by.`]],
          [`Give them to ${a}, with three pairs of socks.`, [`They're the best boots on the ship, and they're far too big. ${a} wears them every day.`, `You can hear them coming from two decks away, dead regular, like somebody counting.`]]],
        vess: [["\"Received.\"", [`Nothing happens for a second. Then ${a} says it, from the ladder, without a microphone. "Received." You hear it go off down the ship from room to room.`, `At 21:01 the speakers click off.`]],
          ["Read the log. Position, hull, stores. Leave a gap at the end.", [`"Nothing to report," you say, and you stop there, and take your thumb off the key.`, `"Received," says the ship. It's all of them. They aren't together, and some of them are shouting it.`]]]
      }[who] || [["Leave it up.", [`It stays up.`]], ["Straighten it.", [`It hangs straight.`]]];
      return [
        { text: first[0], next: "lives_back", effects: { cohesion: 3 }, flag: { ifme_end: "done" }, reply: first[1] },
        { text: second[0], next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { ifme_end: "done" }, reply: second[1] },
        { text: "Go to your cabin. You can't do it tonight.", next: "lives_back", effects: { integrity: 1 }, flag: { ifme_end: "slow" },
          reply: [`Nobody comes after you. There's a tap on the door a good deal later. When you open it there's nobody there, only the pencil, on its string.`] }
      ];
    }
  },

  // PRE: ifme, and everybody on the sheet is still alive, late | WRITES: ifme_end by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  ifme_back: {
    image: "images/galley.jpg",
    onEnter: () => { if (ifmeFor() || livesOthers("").length < 3) return "lives_back"; },
    text: () => {
      const more = {
        lena: `NO SPEECHES ABOUT THIS SHEET EITHER.`, elias: state.flags.rounds ? `STILL THIRTEEN. I LOOKED.` : `THIRTEEN. I MISSED ONE.`, mira: `IT IS BROKEN NOW. SORRY.`,
        amara: `WHO HAS BEEN CRYING ON THE BEANS?`, sela: isAlive("amara") ? `IT WAS I.` : `NOBODY HAS STOOD IN IT. IT IS NOT HAUNTED.`,
        tomas: `WHO HAD THIRDS?`, jiro: `BOOTS NOW APPEAR TO BE SIZE 43. CAUSE UNKNOWN.`, vess: `RECEIVED. RECEIVED. RECEIVED. THANK YOU. THAT'S ENOUGH.`
      };
      return `${state.flags.ifme === "down" ? `The sheet is on the inside of the cupboard where the cups are.` : `The sheet is still up on the galley wall.`} Nobody has needed it. The worst week of the voyage has been and gone, and everybody who wrote on it is still here, and would like the paper back.

They've gone on adding to it.

${Object.keys(more).filter(isAlive).map(who => `${crew[who].first.toUpperCase()}: ${more[who]}`).join("\n\n")}

It's after supper. They've all found some reason to be in the galley. Nobody will say what the matter is, but they keep looking at the ${state.flags.ifme === "down" ? "cupboard" : "wall"}, the way that people look at a clock.

You see what it is. They were all quite ready. It took some doing, to get that ready, and now nobody knows where to put it.`;
    },
    choices: [
      { text: "Take it down. Light it at the heater, and hand it round.", next: "lives_back", effects: { cohesion: 4 }, flag: { ifme_end: "burned" },
        reply: [`It goes from hand to hand, burning, and each of them holds it for as long as they can stand to. The last corner goes out in somebody's tea.`, `Nobody makes a speech.`] },
      { text: "Turn it over, and write a new heading on the back. IF IT ISN'T.", next: "lives_back", effects: { cohesion: 3 }, flag: { ifme_end: "turned" },
        reply: [`Nobody goes near it while you're there. They say good night, one at a time, and look at the pencil on the way out.`, `In the morning it's full. They've had to write up the sides.`] },
      { get text() { return `"Leave it up. It's a good list.${isAlive("tomas") ? ` And who did have thirds?` : ` And who's been crying on the beans?`}"`; }, next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { ifme_end: "stayed" },
        reply: [`It all comes out. There's an inquiry, with witnesses, and it goes on until one in the morning.`, `It was everybody.`] }
    ]
  }

});
