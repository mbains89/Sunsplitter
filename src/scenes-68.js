// Sunsplitter — scenes-68.js
// SUN-MORE-PLACES-01 (L-068): two more places on the course map, a customs post and a door that knocks.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_customs, customs_table, customs_minors; stop_knock, knock_answer, knock_open
// SPINE: each stop is entered only from the course map, and every way out goes to course_back.
// PRECONDITIONS: none on who is aboard. Tomas and Jiro speak only when they are living and aboard.
// STATE WRITES: flags customs ("signed" | "all" | "cargo" | "passed"), knock ("stores" | "shut" | "open" | "left");
//   declared supplies, integrity and cohesion; small trust, affinity and lean.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive. Nobody is found behind the door.
// CANON ADDED, true only in runs that stop there: what each of the crew brought aboard and never mentioned; the
//   Commander's name on a form for the embryos. The door is never explained, and no one aboard settles it.
// IMAGE: REUSE of people-free plates only. Wanted: the customs post and its two gates; the welded door with the writing.
// CHRONOLOGY: VC-05, wherever the course map opens.
// ═════════════════════════════════════════════════════════════════

const CUSTOMS_DECLARED = {
  lena: [`Lena puts a bottle of whiskey on it. "I told everybody that was for wounds," she says.`, `DUTY PAID`],
  elias: [`Elias puts down four knives. The light goes on waiting. He puts down a fifth.`, `THANK YOU`],
  mira: [`Mira puts down one steel bearing, about as big as a plum. "I took it from work," she says. "It was the best one that they ever made, and they were going to weigh it in for scrap."`, `NO COMMERCIAL VALUE`],
  amara: [`Amara goes back to the ship, and is gone for a while, and comes back dragging her mattress. It's full of earth. It's eleven kilos of her own front garden. She has been sleeping on it since the pad.`, `PROHIBITED. SOIL MAY NOT LEAVE EARTH`, `"Well," says Amara, "it has." She sits down on it.`],
  sela: [`Sela puts down one yellow crayon, worn to a stub. "I stole it from a school," she says. "I was seven. I have always meant to say."`, `UNDER THE LIMIT`],
  tomas: [`"One bottle of altar wine," says Tomas. There's nothing in his hands. "I drank it. The first night. I'd like it written down somewhere."`, `CONSUMED IN TRANSIT`],
  jiro: [`Jiro puts down a library book. He squares it up to the edge of the table. "It's overdue," he says.`, `PLEASE RETURN PROMPTLY`]
};
const KNOCK_COUNT = ["no times", "once", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times", "ten times"];
const knockAboard = () => Object.keys(crew).filter(isAlive).length + 1;

// SUN-MORE-PLACES-01: one line for the first quiet walk after the crises (spine_late). Text only.
function morePlacesLateLine() {
  const f = state.flags;
  if (f.knock === "stores") return `Halfway along, there's a knock from inside the store. Three, and then one. You stand and look at the door. It's the pipes. ${nearlyAlone() ? "You've decided" : "You've all agreed"} that it's the pipes.`;
  if (f.customs === "all" || f.customs === "signed") return nearlyAlone() ? `The form from the customs post is still on the wall outside the vault. You've dusted it.` : `The form from the customs post is on the wall outside the vault, in a frame that somebody has made out of cable clips. Somebody has also dusted it.`;
  if (f.suite === "bath" || f.suite === "night") return `There's a white robe with a heart on the pocket hanging outside the galley. There is a list next to it, for whose turn it is.`;
  if (f.sail && f.sail !== "silent") return nearlyAlone() ? `You've worked out how many weeks she has to go, the woman with the sail, and chalked it up by the bridge hatch. You keep it up to date.` : `Someone has worked out how many weeks she has to go, the woman with the sail, and chalked it up by the bridge hatch. Somebody else has been keeping it up to date.`;
  return "";
}

// What the ending says about the four places. Text only.
function morePlacesEndingLine(title) {
  const f = state.flags, lines = [], back = title === "The Way Back";
  if (f.suite === "bath") lines.push(`There are two white robes aboard with a heart on the pocket. They go to whoever has had the worst day. It is put to a vote.`);
  else if (f.suite === "bar") lines.push(`The price list from the little fridge is up in the galley. People run up terrible bills on it.`);
  else if (f.suite === "night") {
    const who = f.suite_with, here = who === "amara_tomas" ? isAlive("amara") && isAlive("tomas") : who && isAlive(who);
    const left = who === "amara_tomas" && !here ? ["amara", "tomas"].find(isAlive) : ""; // one of the two is still here
    lines.push(left ? `There's a round pink room a long way behind you with its lights on. You and ${crewFirstName(left)} are the only ones left who know what was funny about the bed. Neither of you brings it up.` : here ? `There's a round pink room a long way behind you with its lights on. You and ${suiteName(who)} are the only people who ever stayed in it, and ${who === "amara_tomas" ? "none" : "neither"} of you will say what is funny about the bed.`
      : `There's a round pink room a long way behind you with its lights on. You are the only one left who knows what was funny about the bed.`);
  }
  if (f.sail === "told") lines.push(back ? `Somewhere in front of you there's a small sail with a 7 on it. She knows what she's going to. She said that she'd have a look for you.` : `There's a woman in a very small boat who knows what she's sailing home to. She said that somebody ought to finish.`);
  else if (f.sail === "won") lines.push(back ? `Somewhere in front of you there's a small sail with a 7 on it. She'll be in before you. You'll have to tell her about the race.` : `There's a woman in a very small boat who believes that she won. As far as anyone aboard is concerned, she did.`);
  else if (f.sail === "asked") lines.push(back ? `Somewhere in front of you there's a small sail with a 7 on it. She'll be in before you, and you said it was a thing to have somebody with you for. You've asked for a little more speed.` : `There's a woman in a very small boat who asked you not to tell her how it comes out. Some nights you're glad you didn't. Other nights you go and stand by the radio.`);
  else if (f.sail === "silent") lines.push(`Every so often, when a radio doesn't answer, somebody aboard says "It'll be my set." Nobody laughs. They say it anyway.`);
  if (f.customs === "signed" || f.customs === "all") {
    const whose = f.customs === "all" ? `everybody aboard` : `you`;
    if (title === "Landfall") lines.push(`There is a form that says ${whose} would meet one hundred forty thousand and six children at the other end, and see them home. You were there. It's been stamped.`);
    else if (back && f.turn_stop === "vault") lines.push(`There is a form that says ${whose} would meet one hundred forty thousand and six children at the other end. They'll be there. You won't. You haven't been able to take it down.`);
    else lines.push(`On paper, one hundred forty thousand and six children have been promised that ${whose} will meet them at the other end. The form's still on the wall.`);
  } else if (f.customs === "cargo") lines.push(`The vault is down on a customs form as cargo. You got a very good rate.`);
  if (f.knock === "stores") lines.push(`There's still a knock now and then, from the inside of the store. Three, and then one. It's the pipes.`);
  else if (f.knock === "shut") lines.push(`You put the weld back on that door just as you'd found it. No one aboard has ever asked why.`);
  else if (f.knock === "open" && !turnMet("knock")) lines.push(`There's a door behind you that's standing open with a lamp in it. Nobody has knocked since. You have all noticed that you listen for it.`);
  else if (f.knock === "left") lines.push(`People on this ship knock before they open a door now, three and then one. Nobody ever decided to.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: the course map | WRITES: customs = "passed", by choice | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  stop_customs: {
    image: "images/observation_bridge_alt_2.jpg",
    text: () => {
      let t = `It's a customs post.

Everything that went up from Earth used to stop here and be asked what it had in its bags. There's nobody in it. There's a red light, and a barrier with stripes on, and beside it a sign made of small bulbs, about a third of which are gone.

W LCOME, it says. PLE SE H VE YOUR B GS READY.

You could just go round the barrier. There's nothing but space on both sides of it. All the same, you've stopped at the line.`;
      if (isAlive("elias")) t += `\n\n"Habit," says Elias. He has stopped at the line too, and got his papers out.`;
      if (isAlive("jiro")) t += `\n\n"It's still a border," says Jiro. "Nobody has told it otherwise."`;
      t += `\n\nThere are two doors. One has a green lamp over it, and it says NOTHING TO DECLARE. The other one is red.`;
      return t;
    },
    choices: [
      { text: "The red door. Everybody brings one thing.", next: "customs_table" },
      { text: "The green door. Take the lamps off the barrier on the way out.", next: "course_back", effects: { integrity: 2, supplies: 1 }, flag: { customs: "passed" },
        reply: [`TH NK YOU FOR YOUR HON STY, says the sign, as you go by with the barrier under one arm. It's a good solid barrier. You keep your eyes in front of you until you're well away.`] }
    ]
  },

  // PRE: stop_customs | WRITES: none | DEATH: none | IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  customs_table: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const here = Object.keys(CUSTOMS_DECLARED).filter(isAlive);
      let t = `Behind the red door there's a steel table with a light over it, and another sign. ANYTHING TO DECLARE?\n\n`;
      t += here.length > 1 ? `Nobody wants to go first. Then everybody does.` : `The light over the table is very bright.`;
      for (const who of here) t += `\n\n${CUSTOMS_DECLARED[who][0]}\n\n${CUSTOMS_DECLARED[who][1]}, says the sign.${CUSTOMS_DECLARED[who][2] ? `\n\n${CUSTOMS_DECLARED[who][2]}` : ""}`;
      t += `\n\nThen it's you. You don't have anything. You came aboard in what you were standing up in. You put your empty hands on the table, under the light, and it looks at them for longer than it looked at anything else.

WELCOME ABOARD, it says.

You've got your coat half on when it lights up again.

AND WHO IS WITH THE CHILDREN?`;
      return t;
    },
    choices: [
      { text: "\"What children?\"", next: "customs_minors" }
    ]
  },

  // PRE: customs_table | WRITES: customs by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: images/customs_form.jpg (people-free)
  customs_minors: {
    image: "images/customs_form.jpg",
    text: () => {
      let t = `It has read your manifest. It has counted.

140,006 MINORS TRAVELING WITHOUT AN ADULT, says the sign. A drawer opens in the table. There's a form in it, and a pen on a chain.

It's an old form. It was meant for a child of nine or so, being put on a shuttle to stay with a grandmother. It asks if they've had something to eat. It asks if they are afraid of the dark. It has a box for a favorite toy.

At the bottom it says: "I am the responsible adult. I will meet the above at the other end, and see them home." There is a line to sign on.`;
      if (isAlive("lena")) t += `\n\nLena reads it over your shoulder. "They were never on anybody's list as children," she says. "Not even mine. I've had them down as a percentage."`;
      if (state.flags.vault_sacrifice === "living") t += `\n\nThere are fewer of them now than it says on the manifest. You were the one who decided that. The sign doesn't know, and it isn't asking.`;
      if (isAlive("mira")) t += `\n\n"There's another box," says Mira. "If they're goods, and not people, nobody has to meet them. It gives back the duty, too." She says it to the table. "I read all of it. I always read all of it."`;
      else t += `\n\nThere's a smaller box underneath, for goods. Goods don't have to be met by anyone. You'd even get the duty back.`;
      return t;
    },
    choices: [
      { text: "Sign it.", next: "course_back", effects: { cohesion: 4 }, flag: { customs: "signed" }, trust: { elias: 4, lena: 3 }, lean: { future: 2 },
        reply: [`You fill in all of it. Under "afraid of the dark" you put "not yet known". The table stamps it, and gives you the bottom copy. HAVE A SAFE JOURN Y, it says. THEY WILL BE LOOKING FOR YOU.`] },
      { text: "Pass the pen round. Everybody signs.", next: "course_back", effects: { cohesion: 7, supplies: -3 }, flag: { customs: "all" }, affinity: { amara: 3, sela: 3 }, lean: { future: 1, living: 1 },
        reply: [`There's only the one line, so people write smaller and smaller. It takes up most of the watch, and somebody goes back for food. The table reads every name, and then stamps it once for each of you.`] },
      { text: "Tick the box for goods.", next: "course_back", effects: { supplies: 11, cohesion: -4 }, flag: { customs: "cargo" }, trust: { sela: -4 },
        reply: [`A shutter goes up along the back wall. It's where they kept what they took off people: tins, bottles, coffee, whole hams. THANK YOU, says the sign. CARGO DOES NOT NEED TO BE MET.`] }
    ]
  },

  // PRE: the course map | WRITES: knock = "left", by choice | DEATH: none
  // IMAGE: REUSE images/abandoned_sealed.jpg (people-free)
  stop_knock: {
    image: "images/abandoned_sealed.jpg",
    text: () => {
      let t = `It's one compartment off some bigger ship. There is no telling which. It's a black box the size of a bus, with one door in it. SECTION 7-4, it says on the hatch, and SEALED.

The door has been welded shut. It was done from the outside, all the way round, by somebody in a hurry who then came back and did it again properly. Across it, in grease pencil, someone has written: NO. WE ASKED IT TWICE.

You've got a glove on the hull, to steady yourself, so you feel it before anyone hears it.

There's a knock. There's another, and another. There's a gap, and then there's one more.`;
      if (isAlive("mira")) t += `\n\n"Metal does that," says Mira, very quickly. "One side is in the sun. It expands." She looks for the sun. That side has its back to it.`;
      if (isAlive("elias")) t += `\n\nElias has moved, without seeming to, so that he's between the door and everybody else. "How long's it been out here?" he says. Nobody can tell him less than a year.`;
      if (isAlive("lena")) t += `\n\n"If there's a person in there, I have to ask you to open it," says Lena. She hasn't come any nearer. "I'm asking. I just want you to notice that I'm not enjoying it."`;
      t += `\n\nThree, and then one.`;
      return t;
    },
    choices: [
      { text: "Knock back.", next: "knock_answer" },
      { text: "Leave it alone. Take what's bolted to the outside, and go.", next: "course_back", effects: { supplies: 4 }, flag: { knock: "left" },
        reply: [`There are two tanks and a coil of good line on the outside. While you're undoing the last bolt it stops. That's worse. Nobody speaks until the ship's own door is shut.`] }
    ]
  },

  // PRE: stop_knock | WRITES: knock = "left", by choice | DEATH: none | IMAGE: as above
  knock_answer: {
    image: "images/abandoned_sealed.jpg",
    text: () => {
      const n = knockAboard();
      let t = `You use the end of a wrench. Three, and then one.

It stops.

You all wait. Then it begins again, and it's different. It's slower, and there's the same space after each one, like somebody counting on their fingers. You find that you're counting with it.

It knocks ${KNOCK_COUNT[Math.min(n, 10)]}. That's one for every person on your ship.

Then it knocks once more.`;
      if (isAlive("sela")) t += `\n\nSela is looking at the faces, one after another, with her lips moving. She gets to the end, and she starts again from the beginning. "It is only being polite," she says at last. "It has counted itself."`;
      else if (isAlive("elias")) t += `\n\nElias goes back to the lock and calls the roll over the radio. Everybody answers. He does it a second time. "All aboard," he says. "That's the right number. That's our number." He doesn't say what the other one was.`;
      else t += `\n\nYou call the ship and count them over the radio, twice. Everybody who ought to be there is there.`;
      return t;
    },
    choices: [
      { text: "Cut the weld.", next: "knock_open" },
      { text: "Go home. Now.", next: "course_back", flag: { knock: "left" }, effects: { cohesion: 2 },
        reply: [`You don't run, because you can't run in a suit. All of you go through the lock together, though it's meant for two. Somebody starts to laugh, and it goes round, and it's a while before it stops.`] }
    ]
  },

  // PRE: knock_answer | WRITES: knock by choice; declared supplies and cohesion | DEATH: none, and nobody is found
  // IMAGE: REUSE images/art_r2_vault_racks.jpg (people-free)
  knock_open: {
    image: "images/art_r2_vault_racks.jpg",
    text: () => {
      let t = `It takes an hour to cut. It knocks the whole time, three and then one, quite patiently. As the last inch goes, it stops.

There's nobody there.

There is a room with a lamp on. The air's good. There is a bunk with the blanket pulled straight, and a table, and a chair pushed in. There are shelves up to the ceiling on three sides, all full: tins, water, filters, everything. You could live in here for years. You look under the bunk, and behind the shelves, and then you look under the bunk again.

On the inside of the door, at about the height of your chest, there's a place where the paint has been worn down to the metal. It's as big as the side of a fist.

The door handle is on the table. It has been unscrewed, and put down neatly, with the four screws in a row beside it.`;
      if (isAlive("mira")) t += `\n\nMira picks up one of the screws, and puts it back exactly where it was. "This side," she says. "Whoever it was took it off from this side." She looks at the weld, which is on the other. "So they agreed about it."`;
      else t += `\n\nIt was taken off from in here. The weld was put on from out there. Whoever they were, they had both agreed about it.`;
      if (isAlive("tomas")) t += `\n\nTomas says something under his breath, and makes a small sign with his thumb in the air of the doorway. He leaves room for somebody to get past him.`;
      else if (isAlive("amara")) t += `\n\nAmara has laid the back of her hand against the kettle. She takes it away again. She doesn't tell you, until you ask her a good deal later, that it was warm.`;
      return t;
    },
    choices: [
      { text: "Take the stores. All of them.", next: "course_back", effects: { supplies: 12, cohesion: -3 }, flag: { knock: "stores" }, lean: { future: 1 },
        reply: [`It takes six trips. Everyone carries something. When it's all stowed, you find that somebody has brought the chair.`] },
      { text: "Leave the lamp on and the door open.", next: "course_back", effects: { cohesion: 4, supplies: 2 }, flag: { knock: "open" }, affinity: { sela: 4, tomas: 3 }, lean: { living: 1 },
        reply: [`You wedge it, so that it can't swing shut. You take two tins, and you say thank you out loud, feeling silly. Nothing says anything back.`] },
      { text: "Put everything back. Weld it shut again, just as it was.", next: "course_back", effects: { cohesion: 1, integrity: 2 }, flag: { knock: "shut" }, affinity: { mira: 3, elias: 3 },
        reply: [`It's done all the way round, and then it's done again properly. You go over the letters on the door, where the cutting has smudged them. You're well on your way home before anybody will say that it started again.`] }
    ]
  }
});
