// Sunsplitter — scenes-131.js
// SUN-WINTER-COUPLES-01 (L-086): the one door, and the first walk, in the first winter after Landfall. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: winter_door, winter_out
// SPINE: winter_name (src/scenes-109.js) → winter_door → winter_cold. A run with nobody to give a door to goes straight on.
//   winter_cold → winter_out → winter_cradle, for a run with a living partner whose promise isn't broken.
// PRECONDITIONS: a run that has landed, and any of these: a living partner whose promise isn't broken (landfallPartners), a
//   partner who has died, or two of the crew who are together.
// STATE WRITES: flags.winter_door (ours | hers | theirs | turns | open), flags.winter_out (names | stay | dark). Both are read by winterEndingText (src/scenes-109.js).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: a partner who has died is a name on a door, and never more than that. Every pair
//   is both of them living.
// IMAGE: REUSE images/berth_door_ajar.jpg and images/ending_landfall_ice.jpg (people-free). Wanted: a loose steel door leaning on a passage
//   wall, under a lamp; the same plain of ice with footprints going out over it, under a sky full of stars.
// CHRONOLOGY: day fourteen on the ground, between the name (day nine) and the snow (day twenty). The walk is on day thirty-one: the top of
//   the sky has come down as snow (winter_cold), so there are stars. They are the ones that you see from Earth.
// ═════════════════════════════════════════════════════════════════

// Two of the crew who are together, neither of them with the Commander. The first that fits.
const DOOR_PAIRS = {
  lena_elias: { of: ["lena", "elias"], when: () => livesLove(),
    says: `Elias has measured it, twice, in front of everybody, and he hasn't said why. "It's for the two of us," says Lena. "He'd sooner lose a finger than ask." Elias looks at his fingers. "Yes," he says.`,
    reply: [{ who: "elias", text: `Elias hangs it in ten minutes. He goes in, and he shuts it, and then he opens it again. "You knock," he tells you. "Everybody knocks."` }, { who: "lena", text: `"He's been waiting half a year to say that," says Lena.` }] },
  mira_jiro: { of: ["mira", "jiro"], when: () => livesPaired(),
    says: `Jiro has written on the wall beside it, in pencil, how far it is to Mira's cabin. It's twelve meters. "It's hardly a journey," he says. Mira has already been along there and cleared the side where the hinges would go.`,
    reply: [`They don't make any fuss about it. At twenty-two hundred the door shuts.`, { who: "jiro", text: `"Half a second late," says Jiro, behind it.` }, { who: "mira", text: `"I know," says Mira. "I was looking at you."` }] },
  sela_vess: { of: ["sela", "vess"], when: () => livesSelaVess(),
    says: `There's a form stuck to it. ONE DOOR, it says. OCCUPANTS: TWO. Vess has filled it in, and Sela has signed it. Next to REASON one of them has started to write something, and has stopped, and has drawn a small sun.`,
    reply: [{ who: "sela", text: `"It is approved," says Sela. She has to say it twice, because Vess has gone to fetch the bolts.` }, `In the morning the form's on the outside of the door. Somebody has finished the line. REASON: IT IS NICE.`] },
  amara_mira: { of: ["amara", "mira"], when: () => spoonTogether(),
    get says() { return `Mira has been holding it up in the end of the ${bayBare() ? `bare bay` : `bean rows`}, to check the gap. "It's for the draft," she says. "It is in its eye for the draft," says Amara, and she kisses her on the ear.`; },
    get reply() { return [{ who: "amara", text: `"Ah, well, if you insist," says Amara. She has one end of it off the floor before you've finished talking.` }, `In the morning there's a ${bayBare() ? `tin` : `jar`} of beans outside your cabin, with a label on it. The label says FOR THE DRAFT.`]; } }
};
function doorPartners() { return landfallPartners(); }
function doorPeople() { return doorPartners().flatMap(who => who === "amara_tomas" ? ["amara", "tomas"] : [who]); }
function doorPair() {
  const mine = doorPeople();
  return Object.keys(DOOR_PAIRS).find(key => DOOR_PAIRS[key].of.every(who => isAlive(who) && !mine.includes(who)) && DOOR_PAIRS[key].when()) || "";
}
// Only when nobody living is with the Commander: the partner who didn't get here.
function doorLost() { return doorPartners().length ? "" : ["lena", "mira", "amara", "sela", "vess"].find(who => state.romance[who] && !isAlive(who)) || ""; }
function doorDue() { return !!(doorPartners().length || doorLost() || doorPair()); }

const DOOR_WANTS = {
  lena: `"I've slept in a room with a drain in the floor for half a year," says Lena. "I'd like to try one without." There's a store at the end of the passage, and she has swept it. "I know how long I've got. I'm not asking for long. I'm asking for a door, and you, and nobody bleeding."`,
  mira: `"The old pump room's level," says Mira. "Nothing pumps in it now. It's the quietest place in the ship." She has her hand flat on the plate. "I can't sleep unless there's one thing to listen to. I tried it with a clock. I'd rather that it was you. So it would need a door, to keep the other things out."`,
  amara: `"Half a year I've had a key round my neck," says Amara, "and not a thing to put it in." There's a warm place behind the racks, the size of a bed and a bit. She gives the plate a slap, as you would a horse. "There's no lock on it, I know that. I'd hang the key on the back. And I'd want it shut a fair amount, love, I'm telling you now."`,
  sela: `"I do not want it for keeping people out," says Sela. "I have thought about this. I would like there to be a place that is known to be ours. Somebody would ask where we were, and somebody would say, they are at home." She stops, and she says it again, to hear it. "They are at home."`,
  vess: `"I had forty doors, on Dawnbreak," says Vess. "I wedged them all open. I wanted to hear if anybody came." She's standing well back from it, as if it might be hot. "There's a cabin under the bridge. I thought that somebody could knock. And I'd know who it was, and I'd make them wait." She goes pink. "Not for long."`,
  amara_tomas: `Amara has one end of it and Tomas has the other, and they've stopped in the passage to argue about which way up it goes. "There's a warm place behind the racks that'd take the three of us," says Amara, "so long as nobody turns over." Tomas thinks about this. "I turn over," he says.`
};
const DOOR_WANT = { lena: "Lena wants a room without a drain in the floor.", mira: "Mira wants it to be level.", amara: "Amara wants to be warm.",
  sela: "Sela wants people to say that you're all at home.", vess: "Vess wants somebody to knock.", amara_tomas: "" };
const DOOR_OURS = {
  lena: `It takes four bolts and some language. Lena shuts it, with the two of you on the inside, and she stands there and listens. Nobody's calling her. "Well," she says. "So that's what that's like." She's asleep before you've found the blanket.`,
  mira: `Mira shuts it, and opens it, and shuts it. Then she puts her head down on your chest, with her eyes wide open in the dark. You can feel her counting. "Sixty-four," says Mira. "That'll do." You don't get another word out of her until morning.`,
  amara: `It sticks. You have to lift it, and put your hip to it, and it makes a noise like a cow. "They'll all know," you tell her. "Let them," says Amara. She hangs the key up on the back. "Half a year I've been listening to theirs."`,
  sela: `There are two hooks on the back of it. Sela hangs her coat on one of them, and then she looks at the other one until you've hung up yours. She stands and looks at the two coats. "I did not know that it was this I wanted," she says. "I had thought it was the door."`,
  vess: `You hang it, and you go out, and you shut it behind you, and you knock. Nothing happens for a good long while. "Who is it?" says Vess. By the sound of it she has her back against the other side, and she's holding her nose so as not to laugh.`,
  amara_tomas: `Tomas turns over fourteen times in the first night. Amara counts them out loud. Somewhere about the seventh you start to laugh, and that sets off the other two, and somebody bangs on the wall. It's a good door, but it isn't that good.`
};

const DOOR_OURS_THREE = `It takes all three of you to hang it. When it's shut you stand there on the inside, and nobody says anything, and nobody comes. After about a minute somebody starts to laugh.`;

// How many of the crew aren't behind that door.
function doorOutside() { return visibleLivingCrewCount() - doorPeople().length - (doorThird() ? 1 : 0); }
function doorNames() { return whatRemainsJoinNames(doorPeople()); }
// The other half of a couple who have both asked the Commander in (share_lena, share_mira, share_sela), when she's the only partner.
function doorThird() { const who = doorPartners(); return who.length === 1 && ARC_SHARES[who[0]] && shareAgreed(who[0]) ? ARC_SHARES[who[0]].with : ""; }

const WALKS = {
  lena: {
    says: `Lena walks as if somebody at the other end were ill. After a bit she sees that she's doing it, and she slows down. "I've never been for a walk," she says in your ear. "I've been to things." She stops, and she puts her head back as far as the helmet goes.\n\n"I hadn't put this on the list," says Lena. "Things to see. I'd closed the list."`,
    names: `Lena writes like a doctor. Nobody is ever going to be able to read it, from down here or from up there. "It says keep off the grass," she tells you. It's your two names. You can tell by the lengths.`,
    stay: `You lie down on your backs. She has two fingers on your wrist, through two pairs of gloves, and she can't possibly feel anything. "Strong and regular," says Lena. The light on her sleeve goes red. She lets it be red for ten whole seconds before she gets up.`,
    dark: `"I've spent half a year looking at people under a lamp," says Lena, very close. "You look better like this." You ask her how she'd know. "I know where everything is," she says.`
  },
  mira: {
    says: `Mira hasn't brought anything to measure with. She has told you so twice. She puts her head back, and she goes through it all with one finger, from one side to the other.\n\n"It's the same," says Mira. "I'd worked out that it would be. We've come all of this way, and nothing up there has moved by the width of a hair." She sounds pleased about it. "That's the sky from our back step."`,
    names: `She does it with the heel of her boot, and she gets the spacing right the first time. "It won't melt," says Mira. "There's no wind left, either. It'll be here for about a million years." She thinks about that. "I'd better do the M again," she says.`,
    stay: `Mira hasn't looked at her gauge for some time. You don't mention it. "I know what it says," she tells you. "I'm rounding." You've never heard her round before. You get back in through the hatch with eleven seconds left.`,
    dark: `"I can see you," says Mira, in the dark. "You're the place where there aren't any." Then something knocks on your helmet, and it's hers. Sound goes through if you're touching. You can hear her breathing, without the radio.`
  },
  amara: {
    says: `"Would you look at that," says Amara. She has gone round in a whole circle with her arms out. "Would you look at it, though. There was no light on our road at home. You'd come out of the door at night and that'd be hanging there, right down on top of you, and you'd say, oh, it's only you."\n\nShe's quiet for a while.\n\n"It's only you," says Amara, to the sky.`,
    names: `Amara's letters are as long as she is, because she lies down to do some of them. There's an elbow in the second A. Then she does yours, and for that one she makes you lie down as well.`,
    stay: `"Five more minutes," says Amara. You haven't got five. "Two, so." You haven't got two. She takes you by the belt, and you both run for it. You fall over twice. She laughs all the way to the hatch, and she hasn't the breath for it.`,
    dark: `She doesn't say anything, and that isn't like her. After a time she finds your hand. "I was saying good night to a few people," says Amara. "It takes me a while. There's a good many of them." She gives your hand a shake. "Go on, now. Do yours."`
  },
  sela: {
    says: `Sela walks beside you with her hands folded, and she stops when you're past the last of the ship's light. "There are a great many of them," she says. "I knew that. I had been told the number."\n\nShe's still looking up. "I have been sorry for half a year that there was no sun," says Sela. "They are all suns. Every one of them. Nobody said."`,
    names: `She asks you for a stick. There isn't a stick anywhere on this world, so she does it with a spoon. She puts your name, and she puts hers. She thinks for a while, and then she puts PRESENT.`,
    stay: `"We ought to go in," says Sela. You say yes. Neither of you goes. "I am told that this is how it is done," she says. "One person says it, and the other one says yes, and then there are several minutes." And then there are.`,
    dark: `She takes hold of your sleeve as soon as it's dark. "I would like it to be known that I am not frightened," says Sela. She doesn't let go of the sleeve. "I am doing this in case you are."`
  },
  vess: {
    says: `"Comms check," says Vess. She's two meters away. You tell her that you can hear her. "I know," she says. "I just like it."\n\nShe has her head back. "I had a window, on Dawnbreak," says Vess. "I stopped looking out of it after the first year. They were only lights, and none of them was coming any closer." She turns round slowly, to see the rest. "I'd forgotten that you could look at them for nothing."`,
    names: `She writes DAWNBREAK first, out of habit, and she stands there and looks at it. Then she writes your name after it, and then hers, with an arrow to show which way to read. "It's a log," says Vess. "It's in order. It's just a short one."`,
    stay: `"Status," says Vess. "Air, not much. Feet, cold. Company, good." The light on her sleeve has gone red. "Nothing further," she says, and she takes the long way round to the hatch. It's about four steps longer.`,
    dark: `"Are you there?" says Vess, when it's dark. You tell her that you are. A minute goes by. "Are you there?" You are. She does it five or six times. It isn't that she's worried. She has never had anybody to do it to.`
  },
  amara_tomas: {
    says: `Tomas has brought a spoon, in case. Amara takes it off him. The three of you go along arm in arm, which can't be done in these suits, and you do it.\n\n"There's your man with the belt," says Amara, looking up.\n\n"My mother said that he was a butcher," says Tomas. "She said it was string."`,
    names: `There's some trouble about who goes first. In the end Tomas writes the three names in a ring, so that nobody does. Then he puts another ring round the outside, and he stands back. It's a plate.`,
    stay: `"Somebody will have put the soup on," says Tomas. Nobody moves. "They'll have gone off and left it." Nobody moves. "It'll be sticking," he says, and that's as much as he can stand.`,
    dark: `You can't see either of them. There's an arm through yours on the one side, and an arm through yours on the other, and somebody's humming. You'd know which of them it was, if it were anything like a tune.`
  },
  all: {
    says: () => `There's one rope, and ${doorNames()} are ${doorPeople().length > 2 ? "all" : "both"} on it, and so are you. You walk out past the last of the ship's light. Nobody can agree about where to stop, so you stop when somebody falls over, and somebody else falls over them.\n\nThen they look up, one after another, and the radio goes quiet. You hadn't known that it could.`,
    names: `Everybody writes their own, and then everybody writes yours. When you've finished, yours is there more often than anybody's, in a different hand each time, and one of them is spelled wrong. Nobody will say whose it is.`,
    stay: `Somebody says that it's time to go in, and everybody agrees. A minute later somebody else says so, and everybody agrees with that, too. By the time that anybody pulls on the rope there's a red light on every sleeve.`,
    dark: `The lamps go out one at a time. Somebody leans on you, and somebody leans on them. Then there's a small pull on the rope, and then another one, from each of them in turn. You pull back.`
  }
};
function walkWith() { const who = doorPartners(); return who.length > 1 ? "all" : who[0] || ""; }
// With nobody (the validator reads it so; no run gets here), the lines for several are used.
function walkReply(how) { const who = walkWith() || "all", text = WALKS[who][how]; return [who === "all" || who === "amara_tomas" ? text : { who, text }]; }

registerScenes({

  // PRE: winter_name | WRITES: winter_door, by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  winter_door: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { if (!doorDue()) return "winter_cold"; },
    text: () => {
      const mine = doorPartners(), pair = doorPair(), lost = doorLost(), out = [];
      out.push(`There's one piece of plate left over. It's two meters high, and a bit less than one across. Nobody cut it like that on purpose. It has been leaning in the passage for days, and everybody who goes by has a look at it.`);
      out.push(`It's a door. You've got plenty of doors, but they all belong to the ship, and she shuts them when she thinks that she ought to. This one hasn't any wires in it. It would only ever shut because somebody wanted it to.`);
      if (mine.length > 1) {
        out.push(`${doorNames()} have been up and down the passage with it all morning, trying it against things. ${mine.map(who => DOOR_WANT[who]).filter(Boolean).join(" ")} There's an old linen store that would do for everybody, if you took out the shelves and weren't fussy.`);
        out.push(`They've stood it up against the wall again. Now they're ${doorPeople().length > 2 ? "all" : "both"} looking at you.`);
      } else if (mine.length) {
        out.push(DOOR_WANTS[mine[0]]);
        if (doorThird()) out.push(`${crew[doorThird()].first} is holding up the other end of it, and looking hard at the ceiling. There'd have to be room for three.`);
      } else if (lost) {
        out.push(`Somebody has chalked a name on it, low down, and quite small. It says ${crew[lost].first.toUpperCase()}, and then there's a question mark.`);
        out.push(`Her cabin's just as it was. The ship opens it every morning, along with all the others. You've seen people walk the long way round so as not to go past.`);
      }
      if (pair) out.push(DOOR_PAIRS[pair].says);
      return out.join("\n\n");
    },
    get choices() {
      const mine = doorPartners(), pair = doorPair(), lost = doorLost(), out = [];
      const go = (key, text, reply) => ({ text, next: "winter_cold", flag: { winter_door: key }, reply });
      // Whoever wanted it and didn't get it.
      const blanket = mine.length ? [doorPeople().length > 1
        ? `That night they hang a blanket across the end of your bunk, on a bit of wire. It doesn't keep anything out. You all know when it's shut, though.`
        : `That night ${doorNames()} hangs a blanket across the end of your bunk, on a bit of wire. It doesn't keep anything out. You both know when it's shut, though.`] : [];
      if (mine.length > 1) out.push(go("ours", "It's ours. Take out the shelves.", [`Everything that was on the shelves goes out into the passage, and all of you go in. You can't open the door all the way, because of the bed. ${doorOutside() > 1 ? `By the evening somebody has put a notice on the outside. PLEASE KNOCK, it says. Somebody else has put under it, AND THEN PLEASE WAIT.` : doorOutside() ? `By the evening there's a notice on the outside. PLEASE KNOCK, it says.` : `There's nobody left outside to put up a notice.`}`]));
      else if (mine.length) out.push(go("ours", "It's ours. Give me the other end.", [doorThird() ? DOOR_OURS_THREE : { who: mine[0] === "amara_tomas" ? "amara" : mine[0], text: DOOR_OURS[mine[0]] }]));
      else if (lost) out.push(go("hers", `Hang it on ${crew[lost].first}'s cabin, and shut it.`, [`You do it by yourself. Nobody offers to help, and it's the kindest thing that they've done for you. You put her pillow straight before you go out.`, `When it's shut you stand there for a while with your hand flat on the plate. It isn't cold any more when you take your hand away.`]));
      if (pair) out.push(go("theirs", `Give it to ${whatRemainsJoinNames(DOOR_PAIRS[pair].of)}.`, [...DOOR_PAIRS[pair].reply, ...blanket]));
      out.push(go("turns", "Put it on an empty cabin. An hour each, and nobody's to knock.", [`By supper there's a list up beside it, and it's full until Thursday. As far as anybody can tell, people don't do anything in there. They come out looking as though they'd been somewhere.`, ...blanket]));
      if (out.length < 3) out.push(go("open", "Leave it where it is. I like to hear everybody.", [`It stays where it is. People start to stand up against it, and get somebody to mark how tall they are. There's one line a long way down, at about the height of your knee. It hasn't got a name next to it yet.`, ...blanket]));
      return out;
    }
  },

  // PRE: winter_cold, and a living partner whose promise isn't broken | WRITES: winter_out, by choice | DEATH: none
  // IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  winter_out: {
    image: "images/ending_landfall_ice.jpg",
    onEnter: () => { if (!walkWith()) return "winter_cradle"; },
    text: () => {
      const says = WALKS[walkWith() || "all"].says;
      return `The top of the sky fell down, and now there's nothing in the way. On the thirty-first day somebody looks up, on their way in with the ice, and there are stars.

Nobody has been outside yet for no reason. ${roomFixed("suits") ? `The good suits have an hour in them. That's half an hour out, and half an hour back.` : `The old suits are good for nine minutes. That's four and a half out, and four and a half back.`}

${typeof says === "function" ? says() : says}`;
    },
    get choices() { return [
      { text: walkWith() === "all" || walkWith() === "amara_tomas" ? "Write all your names in the snow." : "Write your two names in the snow.", next: "winter_cradle", flag: { winter_out: "names" }, reply: walkReply("names") },
      { text: "Stay out until the light on your sleeve goes red.", next: "winter_cradle", flag: { winter_out: "stay" }, reply: walkReply("stay") },
      { text: "Put out the lamps.", next: "winter_cradle", flag: { winter_out: "dark" }, reply: walkReply("dark") }
    ]; }
  }
});

// ─── Afterward ───────────────────────────────────────────────────

// winter_cold: when you come in from the snow.
function doorSnowLine() {
  const mine = doorPeople();
  return mine.length > 1 ? ` Somebody has your gloves off before the hatch has shut, and then there's some discussion about who gets which hand.`
    : mine.length ? ` ${crew[mine[0]].first} has your gloves off before the hatch has shut, and she puts both of your hands inside her own coat.` : ``;
}
// The Landfall ending. One or two sentences.
function doorEndingLine() {
  const how = state.flags.winter_door, pair = DOOR_PAIRS[doorPair()], lost = doorLost(), mine = doorPeople();
  if (how === "ours" && doorPartners().length > 1) return ` There's one door here that the ship can't open. It's on the old linen store, with the ${["", "", "", "three", "four", "five", "six", "seven"][mine.length + 1]} of you behind it, and ${doorOutside() > 0 ? `people have learned to knock` : `nobody has to knock`}.`;
  if (how === "ours" && mine.length) return ` There's one door here that the ship can't open. It's on the room that you share with ${whatRemainsJoinNames([...mine, doorThird()].filter(Boolean))}, and ${doorOutside() > 0 ? `people have learned to knock` : `nobody has to knock`}.`;
  if (how === "hers" && lost) return ` There's one door here that the ship can't open. It's on ${crew[lost].first}'s cabin. Somebody keeps the plate polished, and it isn't always you.`;
  if (how === "theirs" && pair) return ` There's one door here that the ship can't open. It belongs to ${whatRemainsJoinNames(pair.of)}, and there's always somebody who forgets to knock.`;
  if (how === "turns") return ` There's one door here that the ship can't open, and there's a list beside it. Everybody gets their hour.`;
  if (how === "open") return ` A piece of plate leans in the passage, with everybody's height on it. The lowest line still hasn't got a name.`;
  return ``;
}
function walkEndingLine() {
  return { names: ` Out past the lamps there are some names in the snow. It doesn't melt here.`,
    stay: ` There's a track that goes out from the hatch, and stops at nothing, and comes back. It's wider than one person.`,
    dark: ` Now and then people walk out past the last of the light, and put out their lamps, and look up. You started that.` }[state.flags.winter_out] || ``;
}
