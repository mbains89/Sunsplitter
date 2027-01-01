// Sunsplitter — scenes-136.js
// SUN-HIS-OWN-STORY-01 (L-095): Elias, Tomas and Jiro each come and find you, twice in a run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: coat_measure, coat_done, coat_left, pot, pot_up, pot_left, star
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-80.js. Nobody has to pick a door for them.
//   coat_measure  the quiet stretch between the vault order and Jiro's briefing, or the corridor (hisCorridor).
//   pot           once Tomas is aboard: the vault at night, or the corridor.
//   jiro_gap      (src/scenes-63.js) the corridor. Its own door there still opens for a player who sat down with him.
//   coat_done, coat_left, pot_up, pot_left, star    after the late crisis has been answered, and always before the supper (hisLate, LIVES_SECOND in scenes-80.js).
//                 coat_done, pot_up and star may come in the corridor already, two hours after the last first half (hisBack).
//   Two of the three men have a story in a run (hisStories), and a different one sits out in each of three runs. When one of them is dead,
//   the third stands in. Each first half counts as one of the corridor's seven hours (hisHours, read by arcHours), so a run gets no longer.
//   To take one out: take its lines out of LIVES_BEATS below.
// PRECONDITIONS: whoever it is alive and aboard. Not Elias once a promise to him is broken, or Mira has died by your order.
// STATE WRITES: flags coat, coat_end, pot, pot_end, star, his_at; cohesion; trust and affinity for the one person; one memory each.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. coat_left and pot_left are for the runs where he has died, and nobody
//   speaks for him. Amara speaks only when she's alive.
// CANON: Elias's uncle had a shop with a bell on the door (src/scenes-58.js). Tomas was a hospital chaplain first. Jiro's section was eight,
//   and argued about one star for three weeks (bond_jiro). No romance with any of the three.
// IMAGE: REUSE elias_waiting_hatch.jpg, quiet_elias.jpg, offshift_tomas_r.jpg, prom_make_tomas.jpg, observation_nightshift.jpg, and three
//   people-free corridors. Wanted: a gray coat on a hook, with odd buttons; a tin of soil with one small weed in it; Jiro out of breath at a hatch.
// CHRONOLOGY: a plain day in the middle of the run; some weeks later, or a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

// Who sits out this run is last in its row. `round` goes 1, 2, 3 and round again (src/tellings.js).
const HIS_ORDER = { 1: ["elias", "jiro", "tomas"], 2: ["tomas", "jiro", "elias"], 3: ["elias", "tomas", "jiro"] };
const HIS_FIRST = { elias: "coat", tomas: "pot", jiro: "jiro_gap" };
function hisShut(who) { return state.dead.includes(who) || (who === "elias" && (state.promises.elias === "broken" || miraDiedByCommanderCall())); }
function hisStories() {
  if (ownStories()) return BAND.filter(who => ownHas(HIS_FIRST[who])); // SUN-OWN-STORY-01, src/scenes-145.js
  return (HIS_ORDER[state.flags.round] || HIS_ORDER[1]).filter(who => state.flags[HIS_FIRST[who]] || !hisShut(who)).slice(0, 2);
}
// Nor next to what a branch still owes the run, nor straight out of somebody's bed.
function hisClear(id) { return !LATER_SCENES[state.scene] && !Object.values(LATER_SCENES).some(later => later.due(id)) && !state.flags.lull && !/^act3_lethal|_end$/.test(state.scene) && !PRIVATE_HOURS[state.scene]; }
function hisDue(who, id) { return hisClear(id) && hisStories().includes(who) && !state.flags[HIS_FIRST[who]] && !hisJust(who); }
function hisJust(who) { return String(state.scene).includes(who); } // never straight after another scene of his
// SUN-OWN-STORY-01: and of the new ones, Elias's and Jiro's. With all of them counted the late alarms come close together; with none the evenings get long.
function hisHours() { return ["coat", "pot", "want_elias", "want_jiro", "two_elias", "two_jiro"].filter(key => state.flags[key]).length; } // jiro_gap is one of the corridor's own
function hisLate(id) { return ["spine_late", ...LATE_WATCH].includes(id) && !!(state.flags.breath_answer || state.flags.custody_answer); }
// SUN-LAST-STRETCH-01: his second half may come before the crisis as well, when two hours of the corridor have gone by since the last first half.
// Not behind another story, and not in the place of somebody's first.
function hisBack(id) {
  return hisLate(id) || (hisCorridor(id) && hisClear(id) && state.scene !== "lives_back" && !corridorCallDue() && act3SpineSpent() >= (state.flags.his_at || 0) + 2 &&
    !["words", "tune", "jar", "blue"].some(key => livesCast(key) && LIVES_BEATS[key].due(id)));
}
function hisStart(key) { if (!livesCast(key)) return "lives_back"; state.flags.his_at = act3SpineSpent(); }
// The corridor, once a door has been opened there, and the late alarms for a run that doesn't stop in it.
function hisCorridor(id) { return state.crisisPath == null && (id === "act3_spine_next" ? act3SpineSpent() > 0 : CALL_SCENES.includes(id) || (id === "act3_crisis_declare" && state.flags.refusal !== "door")); } // refuse_door leads straight into it

Object.assign(LIVES_BEATS, {
  coat_measure: { cast: ["elias"], due: id => (["act2_spine_next", "act3_reckoning_pattern", "act3_vault_face"].includes(id) || hisCorridor(id)) && !!state.flags.vault_sacrifice && hisDue("elias", id) },
  pot: { cast: ["tomas"], due: id => (id === "act3_vault_face" || hisCorridor(id)) && hisDue("tomas", id) },
  jiro_gap: { cast: ["jiro"], due: id => hisCorridor(id) && hisDue("jiro", id) },
  coat_done: { cast: ["elias"], due: id => hisBack(id) && !!state.flags.coat && !state.flags.coat_end && !hisJust("elias") },
  coat_left: { cast: [], due: id => hisLate(id) && !!state.flags.coat && !state.flags.coat_end && !isAlive("elias") },
  pot_up: { cast: ["tomas"], due: id => hisBack(id) && !!state.flags.pot && !state.flags.pot_end && !hisJust("tomas") },
  pot_left: { cast: [], due: id => hisLate(id) && !!state.flags.pot && !state.flags.pot_end && !isAlive("tomas") },
  star: { cast: ["jiro"], due: id => hisBack(id) && !!state.flags.jiro_gap && !state.flags.star && !hisJust("jiro") }
});

// ─── The buttons. One from everybody who has been aboard, and one from the first day. ───
function coatButtons() {
  const n = CREW_ORDER.filter(isAlive).length + livesLost(true).length + 1;
  return ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || `${n}`;
}
function coatLostLine() {
  const lost = livesLost(true).filter(who => who !== "elias").map(who => crew[who].first);
  if (!lost.length) return "";
  if (lost.length < 3) return `${lost.length > 1 ? `Two of them were ${lost[0]}'s and ${lost[1]}'s` : `The third one down was ${lost[0]}'s`}. `;
  return `Some of them came from people who aren't here now. You can tell which. The thread's been gone over twice. `;
}

// SUN-WHOLE-RUN-02: he did somebody's hour at the wheel (src/scenes-141.js), and he sewed the last of it with his hands in bandages.
function coatHandsLine() { return pressHands("elias") ? ` The last two are on crooked. He did those in bandages.` : ""; }

// ─── The endings and What Remains. Text only. ───
function hisEndingLine() {
  const f = state.flags, lines = [];
  if (["worn", "owed", "shop"].includes(f.coat_end)) lines.push(`There's a gray coat on the back of your chair, and no two of its buttons match.${isAlive("elias") ? ` Elias counts them when he thinks that you aren't looking.` : ""}`);
  if (f.coat_end === "bag") lines.push(`There's a coat in a bag on your shelf. All of it is there. Nobody has sewn it.`);
  if (f.coat_end === "self") lines.push(`You're on the second sleeve of the coat. The stitches are getting smaller.`);
  if (f.coat_end === "sewn") lines.push(`There's a gray coat on the back of your chair. You sewed the buttons on yourself, and the top one's straight.`);
  if (f.coat_end === "theirs") lines.push(`There's a gray coat on the back of your chair. Every button on it was sewn by somebody different, and you can tell.`);
  if (f.coat_end === "tin") lines.push(`You rattle when you walk. It's the tin of buttons in your coat.`);
  if (f.pot_end === "seed") lines.push(isAlive("amara") && f.breath_answer !== "garden" ? `There's groundsel all through the bean rows. Amara knows whose fault it is.` : `There are forty small weeds in tins along the spine. Nobody has thrown one out.`);
  if (f.pot_end === "listed") lines.push(`The last thing on the vault's list is a weed. Under USES, it says NONE.`);
  if (f.pot_end === "safe") lines.push(`There's a weed in a tin by your bunk. It's the one green thing aboard that nobody is allowed to eat.`);
  if (f.pot_end === "trays") lines.push(`There's a weed in a tin, in the place where Tomas used to work. It has a lamp to itself.`);
  if (f.pot_end === "shelf") lines.push(`There's a weed in a tin by your bunk. It gets a spoonful of water, every other day.`);
  if (isAlive("jiro")) lines.push({ told: `Jiro has told you about the star four times now. He does all the voices.`, named: `There's one star in the ship's catalog with eight sets of initials next to it.`,
    far: `Jiro checks one star every night, last thing. It's still near.` }[f.star]);
  return lines.filter(Boolean).join("\n\n");
}
function hisRemains(who) {
  const f = state.flags;
  if (who === "elias" && f.coat_end) return ["bag", "self"].includes(f.coat_end) ? ` He cut out one coat in his life, and he left the sewing to you.` : ` He made one coat in his life. It had two ways out.`;
  if (who === "tomas" && f.pot_end) return ` He gave you a tin of dirt to look after, and it came up.`;
  if (who === "jiro" && f.star) return ` He was wrong about one star, in writing, and he ran the length of the ship to say so.`;
  return "";
}

registerScenes({

  // ═══ Elias ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.coat_measure | WRITES: coat by choice | DEATH: none | IMAGE: REUSE images/elias_waiting_hatch.jpg
  coat_measure: {
    image: "images/elias_waiting_hatch.jpg",
    onEnter: () => hisStart("coat_measure"),
    get text() {
      const rack = state.flags.before === "coat" ? `It was cut for somebody else.` : `It was cut for a rack.`;
      if (toldThird()) return THIRD_LATE.coat_measure(rack); // SUN-THIRD-RUN-05
      if (toldAgain()) return `You've gone to sleep at the console. When you wake up there's a piece of string lying across your shoulders, and Elias is on the end of it.

"Don't move," he says. "I've lost count twice."

You ask him what he's doing.

"You've got one jacket. ${rack}" He ties a knot in the string. "My uncle made suits. I did the buttonholes. I was ten."

He talks to the string while he works. They had a customer who got thinner every year, and who wouldn't have it said. So his uncle took the man's suit in, at night, and told him that cloth stretches.

He does your wrist. "Two men came in once who didn't want a suit," he says. "I was under the table, with the buttons. The shop had one door, and a bell on it." He ties another knot. "I've counted doors ever since."

Then he stands up straight. "You don't ask a customer what he wants. You ask where he's going in it. So where are you going in it, Commander?"`;
      return `"Stand still," says Elias.

He's been waiting by your hatch. He has a piece of string with knots in it, and he's holding it across the back of your shoulders before you've said anything.

"That jacket," he says. "${rack}" He does your arm, from the shoulder to the wrist, and he ties another knot. "My uncle had a shop. I did the buttonholes, from when I was ten."

There was a man who came in every spring for the same suit, he tells you, and every spring there was less of him. His uncle took the suit in at night, and told the man that cloth stretches.

"One day two men came in who didn't want a suit. I was under the table." He measures your other arm. "It had one door, that shop. With a bell on it. That's when I started counting doors."

He winds the string round his hand. "You don't ask a customer what he wants," says Elias. "You ask where he's going in it. So."`;
    },
    choices: [
      { text: "\"Somewhere with weather.\"", next: "lives_back", flag: { coat: "rain" }, affinity: { elias: 5 }, trust: { elias: 4 }, remember: "Elias measured you with a piece of string, and asked where you'd be going in it.",
        reply: [{ who: "elias", text: `"There isn't any," says Elias. He ties a knot for it anyway. "Collar, then."` }] },
      { text: "\"To supper. I'd like to sit down in it.\"", next: "lives_back", flag: { coat: "supper" }, affinity: { elias: 6 }, trust: { elias: 3 }, remember: "Elias measured you with a piece of string, and asked where you'd be going in it.",
        reply: [{ who: "elias", text: `"Short," says Elias. He looks at your cuffs for some time. "And sleeves that keep out of the soup."` }] },
      { text: "\"How many of these have you made?\"", next: "lives_back", flag: { coat: "first" }, affinity: { elias: 4 }, trust: { elias: 5 }, remember: "Elias measured you for the first coat that he has ever made.",
        reply: [{ who: "elias", text: `"None," says Elias. "I did the buttonholes. I'd seen it done."` }] },
      { text: "\"I've got a jacket, Elias.\"", next: "lives_back", flag: { coat: "no" }, trust: { elias: 1 },
        reply: [{ who: "elias", text: `"You have," says Elias. He puts the string in his pocket. There's a knot in it for everything he needed.` }] }
    ]
  },

  // PRE: LIVES_BEATS.coat_done | WRITES: coat_end by choice | DEATH: none | IMAGE: REUSE images/quiet_elias.jpg
  coat_done: {
    image: "images/quiet_elias.jpg",
    onEnter: () => { if (!livesCast("coat_done")) return "lives_back"; },
    get text() {
      if (miraDiedByCommanderCall()) return `There's a bag on the hook outside your berth. It has a coat in it, in pieces. They're gray, and they were blankets. Each of them has been cut out and chalked, and the string with the knots in it is lying on top.

Elias is at the far end of the corridor, by the hatch.

"I'd got as far as the sleeves," he says. "Then you gave an order, and it was Mira."

He looks at the bag, and not at you.

"It's yours. It won't fit anybody else," says Elias. "I can't sew it for you, Commander."`;
      if (toldThird()) return THIRD_LATE.coat_done(); // SUN-THIRD-RUN-05
      const others = CREW_ORDER.filter(who => who !== "elias" && isAlive(who)).length;
      return `There's a coat on the hook outside your berth. It's gray, and you know the gray. It was four blankets.

Elias is sitting across from it. He isn't going to say anything until it's on, so you put it on. It fits. You hadn't known that the other one didn't.

${{ rain: `The collar goes up as far as your ears. "Weather," says Elias.`, supper: `You sit down in it, on the deck, to see. Nothing pulls. He lets out a breath.`, first: `One of the sleeves has been cut twice. "That's the first one," says Elias. "The other's better."`,
        no: `"You said that you'd got a jacket," says Elias. "It was cut out by then."` }[state.flags.coat] || ""}

There are ${coatButtons()} buttons, and none of them match. "One off everybody," he says. "I went round.${others > 1 ? ` They thought it was an inspection.` : ""}" ${coatLostLine()}The bottom one's brass, and it's off a docking jacket. He's had that one since the first day.${coatHandsLine()}

You put your hand in the pocket, and it goes right through, and out at the lining. The hole has been hemmed.

"It's got two ways out," says Elias.`;
    },
    get choices() {
      if (miraDiedByCommanderCall()) return [
        { text: "Take the bag in. Put it on the shelf.", next: "lives_back", flag: { coat_end: "bag" }, reply: [`It weighs about as much as a coat. When you look out again, he's gone, and he has left the hatch the way he likes it.`] },
        { text: "\"Have you got a needle I could borrow?\"", next: "lives_back", flag: { coat_end: "self" }, trust: { elias: 4 },
          reply: [{ who: "elias", text: `He's quiet for some time. Then he turns back his lapel. He keeps three there, and he gives you the middle one. "Small stitches," says Elias. "It'll take you a month."` }] }
      ];
      return [
        { text: "Do up every button.", next: "lives_back", effects: { cohesion: 1 }, flag: { coat_end: "worn" }, affinity: { elias: 6 }, trust: { elias: 5 }, remember: "Elias made you a coat. There's a button on it from everybody.",
          reply: [{ who: "elias", text: `It takes a while. He watches you do it, from the bottom one to the top. "It'll do," says Elias. He says it to the coat.` }] },
        { text: "\"You should have had the shop.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { coat_end: "shop" }, affinity: { elias: 8 }, trust: { elias: 3 }, remember: "Elias made you a coat. There's a button on it from everybody.",
          reply: [{ who: "elias", text: `"Then somebody else would have had the list," says Elias. He thinks about that for longer than you'd meant him to. "I'd have liked the bell," he says.` }] },
        { text: "\"What do I owe you?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { coat_end: "owed" }, affinity: { elias: 4 }, trust: { elias: 7 }, remember: "Elias made you a coat. There's a button on it from everybody.",
          reply: [{ who: "elias", text: `"Nothing," says Elias. He brushes something off your shoulder that isn't there. "My uncle used to tell people to wear it until it fell apart. So do that."` }] }
      ];
    }
  },

  // PRE: LIVES_BEATS.coat_left | WRITES: coat_end by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  coat_left: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (isAlive("elias")) return "lives_back"; },
    get text() {
      return `There's a gray coat on the hook by Elias's berth. ${nearlyAlone() ? `You've` : `Everybody has`} gone past it for days, and thought that it was his.

You try it on. It fits you.

It's finished, all but the buttons. They're in a tin in the left pocket, ${coatButtons()} of them, and none of them match. Each one is in a twist of paper with a name on it. ${nearlyAlone() ? "" : `You think of all the people who've gone about lately with a button missing, and hadn't liked to say. `}The brass one says ROURKE.

The right pocket has a hole in it. Your hand goes in, and comes out at the lining. Then you feel round the edge, and it's been hemmed.`;
    },
    get choices() {
      const alone = visibleLivingCrewCount() < 2;
      return [
        alone ? { text: "Sew them on yourself.", next: "lives_back", flag: { coat_end: "sewn" }, reply: [`It takes you most of the night, and there's blood on two of them. The top one's straight.`] }
          : { text: "Take it down to supper, with the tin.", next: "lives_back", effects: { cohesion: 2 }, flag: { coat_end: "theirs" }, remember: "Elias left you a coat. The others sewed the buttons on.",
            reply: [`They pass it round the table, and they sew on one each. It takes all evening. There are some left over that aren't anybody's now, and nobody gets up until those are on as well.`] },
        { text: "Leave the buttons in the tin.", next: "lives_back", flag: { coat_end: "tin" }, remember: "Elias left you a coat, and a tin of buttons.", reply: [`You wear it open. It's warm enough. It rattles when you walk${alone ? `` : `, so people know that it's you`}.`] }
      ];
    }
  },

  // ═══ Tomas ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.pot | WRITES: pot by choice | DEATH: none | IMAGE: REUSE images/offshift_tomas_r.jpg
  pot: {
    image: "images/offshift_tomas_r.jpg",
    onEnter: () => hisStart("pot"),
    get text() {
      if (toldAgain()) return `Tomas has a tin on the table with some dirt in it. He's picking the bits of deck out, one at a time, and he pulls out a stool for you with his foot.

"I swept this up from under the trays, in the annex," he says. "There might be something in it, or it might only be dirt. I'd like you to have it."

He tells you about a man on his ward who hadn't said a word in five weeks. Tomas gave him a bean in a paper cup, and asked him to mind it. Then he hid in the laundry for four days, so that he wouldn't have to hear that it had died.

"On the fifth day he came and found me," says Tomas. "He'd walked down two floors in his socks. He said, 'You've drowned it, you idiot.' It was too wet when I gave it to him." He presses the dirt down with his thumb. "I was only the chaplain, until then. I asked them if I could have a tray."

He pushes the tin across to you. "Everything else that you look after knows that you're the Commander," says Tomas. "This doesn't."`;
      return `Tomas has something for you. It's a tin, with about two fingers of dirt in it.

"I swept it up off the floor of the annex, before I left," he says. "I don't know what's in it. It may be nothing, and I'd rather say so now."

He doesn't give it to you yet.

"There was a man at the hospital who hadn't spoken for five weeks. I was the chaplain, and I'd run out of things to say to him. So I gave him a bean in a cup to look after, and then I went and hid in the laundry. I hid for four days, because I was afraid that he'd killed it. And he came down two floors in his socks to find me, and tell me that I'd watered it too much." Tomas looks into the tin. "That was the first thing I ever grew. People think it was the other way about, the growing and then the hospital."

He holds it out.

"You've had nothing but people to look after," he says. "I thought you'd like something that doesn't know who you are."`;
    },
    get choices() {
      return [
        { text: "Put it by your bunk, and give it some water.", next: "lives_back", flag: { pot: "kept" }, affinity: { tomas: 6 }, trust: { tomas: 4 }, remember: "Tomas gave you a tin of dirt from the annex to look after.",
          reply: [{ who: "tomas", text: `He has come along to see where you put it. "Not so much," says Tomas.` }] },
        { text: "\"Are you going to hide in the laundry?\"", next: "lives_back", flag: { pot: "asked" }, affinity: { tomas: 8 }, trust: { tomas: 2 }, remember: "Tomas gave you a tin of dirt from the annex to look after.",
          reply: [{ who: "tomas", text: `"I'm going to be very good about it," says Tomas. "I won't ask." He gets as far as the bend in the corridor, and he comes back. "A spoonful," he says. "Every other day. That's all I'll say." He comes back twice more.` }] },
        { text: isAlive("amara") ? "\"Give it to Amara. She'd know what to do.\"" : "\"I haven't got time for this, Tomas.\"", next: "lives_back", flag: { pot: "no" }, trust: { tomas: 1 },
          reply: [{ who: "tomas", text: isAlive("amara") ? `"She would," says Tomas. "That's why I didn't." He puts it on the deck just inside your hatch, where you'll have to step over it.` : `"No," says Tomas. "It only wants a spoonful." He puts it on the deck just inside your hatch, where you'll have to step over it.` }] }
      ];
    }
  },

  // PRE: LIVES_BEATS.pot_up | WRITES: pot_end by choice | DEATH: none | IMAGE: REUSE images/prom_make_tomas.jpg
  pot_up: {
    image: "images/prom_make_tomas.jpg",
    onEnter: () => { if (!livesCast("pot_up")) return "lives_back"; },
    get text() {
      return `Something has come up in the tin.

${{ kept: `It wasn't there last night. `, asked: `Tomas hasn't asked. He's been past your hatch six times in two days, not asking. `, no: `You've been giving it a spoonful of water when you stepped over it. You don't remember deciding to. ` }[state.flags.pot] || ""}It's about as long as your thumbnail, and it's green, and it has two leaves with teeth on them.${state.flags.breath_answer === "garden" ? ` There isn't anything else growing on the ship now.` : ""}

You take it to Tomas. He puts his face down next to it, and he stays there. Then he starts to laugh, and he has to hold on to the table.

"It's groundsel," he says. "It's a weed. It comes in on people's boots. I ate thirty-one kinds of seed in that annex, and I said sorry to every one of them, and this was on the floor the whole time." He wipes his eyes with his wrist. "That's thirty-two."`;
    },
    get choices() {
      const rows = isAlive("amara") && state.flags.breath_answer !== "garden";
      return [
        { text: "\"Can you eat it?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { pot_end: "safe" }, affinity: { tomas: 8 }, trust: { tomas: 4 }, remember: "A weed came up in Tomas's tin. You can't eat it.",
          reply: [{ who: "tomas", text: `"You can't," says Tomas. "It's bad for the liver." He looks at it for a while, with his chin on his arms. "Thank God," he says.` }] },
        { text: "\"Then it goes on the vault's list.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { pot_end: "listed" }, affinity: { tomas: 5 }, trust: { tomas: 7 }, remember: "A weed came up in Tomas's tin. It's on the vault's list now.",
          reply: [{ who: "tomas", text: `He prints it himself, in very big letters, under all the others. GROUNDSEL, he puts. ONE. He thinks for a long time about USES. NONE, he writes, and he underlines it.` }] },
        { text: "\"Let it flower.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { pot_end: "seed" }, affinity: { tomas: 7 }, trust: { tomas: 5 }, remember: "A weed came up in Tomas's tin, and you let it flower.",
          reply: [{ who: "tomas", text: rows ? `"It'll be in the beans by the end of the month," says Tomas. "Amara will have my hide for it." He's delighted.` : `"Then there'll be forty of them," says Tomas. "And after that you can't stop it." He's delighted.` }] }
      ];
    }
  },

  // PRE: LIVES_BEATS.pot_left | WRITES: pot_end by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  pot_left: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (isAlive("tomas")) return "lives_back"; },
    get text() {
      const amara = isAlive("amara");
      return `Something has come up in the tin. It's about as long as your thumbnail, and it's green, and it has two leaves with teeth on them.

You're halfway down the corridor to tell Tomas before you remember.

${amara ? `You take it to Amara, since you're out there with it in your hands. She looks at it for a long time.

"That's groundsel, love," she says. "It's a weed. It'll have come in on his boots." She gives it back to you with both hands.` : `You look it up, since you're out there with it in your hands. GROUNDSEL, says the ship's book of plants. A WEED. CARRIED ON BOOTS. NO USES.`}

He ate thirty-one kinds of seed in that annex, and this was on the floor the whole time.`;
    },
    get choices() {
      const rows = isAlive("amara") && state.flags.breath_answer !== "garden";
      return [
        { text: "Put it where Tomas used to work.", next: "lives_back", effects: { cohesion: 1 }, flag: { pot_end: "trays" }, remember: "A weed came up in Tomas's tin, after he died.",
          reply: [rows ? { who: "amara", text: `Amara moves a tray of beans to make room, and then she moves the lamp. "The first person who tells me that's a weed," she says.` } : `It looks very small there. You find a lamp for it.`] },
        { text: "Keep it by your bunk.", next: "lives_back", flag: { pot_end: "shelf" }, remember: "A weed came up in Tomas's tin, after he died.", reply: [`You give it a spoonful of water. You start to give it another one, and you stop.`] }
      ];
    }
  },

  // ═══ Jiro ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.star, after jiro_gap | WRITES: star by choice | DEATH: none | IMAGE: REUSE images/observation_nightshift.jpg
  star: {
    image: "images/observation_nightshift.jpg",
    onEnter: () => { if (!livesCast("star")) return "lives_back"; },
    get text() {
      if (toldAgain()) return `There's a slip of paper on your deck, just inside the hatch. IT HAS MOVED, it says. The time on it is ten to two.

You find Jiro at the chart table, with one shoe on. He has the same patch of sky on four sheets. He takes hold of your finger, and he moves it across them from one dot to the next.

"These don't change," says Jiro. "This one does."

${hasMark("jiro", "bonded") || state.flags.said_check ? "It's the star that the eight of them argued about for three weeks. He'd told you about the argument, and he hadn't told you which side he was on." : "There were going to be eight in his section, he tells you, and they argued about that dot for three weeks."} The other seven said that it had moved since the old tables were made, and so it had to be near. He said that the old tables were wrong. He put it in writing.

"You'd have to go a very long way out to be sure," he says. "I'm a very long way out."

He looks along the four sheets again.

"They were right," says Jiro. "All seven. I haven't got an address for any of them."`;
      return `Somebody's running in the corridor. It's two in the morning, and they stop at your hatch.

It's Jiro. He has two different shoes on. You've never seen him run.

"It has moved," he says.

He sits you down at the chart table, and he can't get the sheets flat fast enough. ${hasMark("jiro", "bonded") || state.flags.said_check ? "It's the one that the eight of them argued about for three weeks. He'd told you about the argument, and he hadn't told you which side he was on." : "There were going to be eight in his section, and they argued about one star for three weeks."} The other seven said that it had moved since the old tables were made, and so it had to be near. Jiro said that the old tables were wrong. He put it in writing.

"From here you can see it," he says. "The far ones haven't shifted. I've checked two hundred. That one has."

He puts his finger on it, and he leaves it there.

"They were right," says Jiro. "All seven." The breath has gone out of him. "I came to tell somebody. There isn't anybody that it's any use to."`;
    },
    choices: [
      { text: "\"Tell me. I'll be the seven.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { star: "told" }, affinity: { jiro: 8 }, trust: { jiro: 5 }, remember: "Jiro was wrong about a star, and he ran to tell you.",
        reply: [{ who: "jiro", text: `So he tells you, from the beginning, and he tells you what each of them would have said. He does all the voices. They're all the same voice. It takes until four. "They'd have been unbearable," says Jiro.` }] },
      { text: "\"So how far is it?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { star: "far" }, affinity: { jiro: 5 }, trust: { jiro: 7 }, remember: "Jiro was wrong about a star, and he ran to tell you.",
        reply: [{ who: "jiro", text: `"Twelve light-years, to within two," says Jiro. "That's near. It's how you can tell. The near ones move when you do."` }] },
      { text: "\"Put it in the catalog, with their initials.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { star: "named" }, affinity: { jiro: 6 }, trust: { jiro: 7 }, remember: "Jiro was wrong about a star, and he put it in the catalog with seven other names.",
        reply: [{ who: "jiro", text: `He writes the new position. Then he writes seven sets of initials, from memory, in the order that they sat. He puts his own last. Next to it he writes "dissenting."` }] }
    ]
  }
});
