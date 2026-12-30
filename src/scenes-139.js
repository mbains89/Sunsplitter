// Sunsplitter — scenes-139.js
// SUN-IN-ON-IT-01 (L-099): the Commander, Elias, Tomas and Jiro do something stupid together, twice in a run, and it comes back later.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: tap, tap_flood, tap_part, rob, rob_night, rob_back, rob_left, lander, lander_crowd, lander_down
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-136.js, whose places and guards these use.
//   tap (then tap_flood)        they mend a dripping tap that Mira has told them not to touch, and there's a part left over.
//   rob (then rob_night)        Elias wants somebody to try to rob him. The left boot. He'll be in it.
//   lander (then lander_crowd)  Jiro has a landing game that he can't win, and it gets out.
//   Two of the three in a run (bandStories), a different one sitting out in each of three runs. The first comes out of the ninety-one days,
//   if everybody who is coming is aboard by then, and otherwise at the vault at night. The second comes on the way into the corridor. Each takes one of the
//   corridor's hours, once two of the late alarms have been (bandTaken, read by arcHours).
//   tap_part, rob_back, rob_left, lander_down    two corridor hours later at the earliest, or after the late crisis (bandBack).
//   While they're about, the corridor doesn't offer the laughter that you only listen to from round a corner (warmth_laughter).
//   To take one out: take its lines out of LIVES_BEATS below.
// PRECONDITIONS: two of the three men aboard, living, and on terms with the Commander (hisShut). tap: Mira living. rob: Elias. lander: Jiro.
// STATE WRITES: flags tap, tap_by, tap_over, tap_end, rob, rob_say, rob_end, lander, lander_by, lander_how, lander_end, band_at (the corridor hour
//   of the last first half); cohesion; trust and affinity for the men; one memory each. No price.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every name is read from bandMen or isAlive. Whoever has died since is only in what he hid, wrote down or left running.
// CANON: friendship, and nobody is flirting. The Commander has no gender, so nobody says "the men", "boys" or "lads". Elias eats standing up, and does
//   his rounds at four. Tomas was a hospital chaplain first. Jiro can fly; it's landing that he failed, and the ship does that part by itself.
//   Mira never jokes: the part was an experiment.
// IMAGE: REUSE after_supper_cold.jpg, days_go_by.jpg, spine_late_night.jpg, corridor_variant_2.jpg, berth_door_ajar.jpg (people-free); work_elias.jpg,
//   bond_elias.jpg, bond_tomas.jpg, bond_jiro.jpg, observation_nightshift_leave.jpg. Wanted: four people soaked to the skin round a galley tap; one
//   boot standing by itself on a deck plate; a small screen with a ship made of six lines standing on a field.
// CHRONOLOGY: nights in the quiet months; some weeks later.
// ═════════════════════════════════════════════════════════════════

const BAND = ["elias", "tomas", "jiro"];
const BAND_ORDER = { 1: ["tap", "rob", "lander"], 2: ["lander", "rob", "tap"], 3: ["tap", "lander", "rob"] };
function bandMen() { return BAND.filter(who => isAlive(who) && !hisShut(who)); }
function bandCan(story) {
  const men = bandMen();
  return men.length >= 2 && { tap: isAlive("mira"), rob: men.includes("elias"), lander: men.includes("jiro") }[story];
}
function bandStories() { return (BAND_ORDER[state.flags.round] || BAND_ORDER[1]).filter(story => state.flags[story] || bandCan(story)).slice(0, 2); }
function bandHours() { return ["tap", "rob", "lander"].filter(story => state.flags[story]).length; }
// The hours that they take from the corridor: none until two of the three late alarms have been, because those are counted in doors (corridorCallDue).
function bandTaken() { return eventsLeft(EVENT_GROUPS.calls).length < 2 ? bandHours() + (state.flags.sofa ? 1 : 0) : 0; } // and one for the sofa (scenes-144.js)
// Everybody who is coming is here, or never will be.
function bandGathered() { return ["tomas", "jiro"].every(who => isRecovered(who) || state.dead.includes(who)); }
function bandDue(story, id) {
  if (!bandStories().includes(story) || state.flags[story] || !hisClear(id) || BAND.some(hisJust)) return false;
  if (!bandHours()) return bandStories()[0] === story && ((id === "act3_lethal_lena_clock" && !!state.flags.months && bandGathered()) || ["act3_vault_face", "vess_signal"].includes(id) || bandCorridor(id));
  // SUN-MEN-EARLY-01: the second waits on the way into the corridor, before any door. If it can't come there, it comes after one.
  return id === "act3_spine_next" && state.crisisPath == null && !act3SpineSpent() && !corridorCallDue() || bandCorridor(id) && act3SpineSpent() > (state.flags.band_at || 0);
}
// The corridor, but never in the place of an alarm that's about to break into it (corridorCallDue, src/state.js).
function bandCorridor(id) { return hisCorridor(id) && !(id === "act3_spine_next" && corridorCallDue()); }
function bandBack(id) { return hisLate(id) || (bandCorridor(id) && hisClear(id) && act3SpineSpent() >= (state.flags.band_at || 0) + 2); }
// Whoever they stood in front of in the corridor still gets a look in (lives_back reads this, scenes-80.js). After the crisis livesHandoff sees to it (LIVES_SECOND).
function bandMore() { const next = state.flags.lives_next; if (hisCorridor(next)) state.flags.lives_more = true; }
function bandStart(story) {
  if (!bandCan(story)) return "lives_back";
  state.flags.band_at = act3SpineSpent();
  if (story !== "rob") state.flags[`${story}_by`] = bandMen().join("-");
}
// Who was in on it, and who of them has died since.
function bandBy(story) { return String(state.flags[`${story}_by`] || "").split("-").filter(who => BAND.includes(who)); }
function bandLost(story) { return bandBy(story).filter(who => !isAlive(who)); }
// Of those, the ones who are here and still on terms with you.
function bandHere(story) { const men = bandMen(); return bandBy(story).filter(who => men.includes(who)); }
const bandNames = list => inWords(list.map(who => crew[who].first));

// These stand in line ahead of the stories in scenes-136.js and scenes-138.js: the first beat in LIVES_BEATS that is due is the one that comes.
function livesAhead(beats) {
  const keys = Object.keys(LIVES_BEATS), after = keys.slice(keys.indexOf("coat_measure")).map(key => [key, LIVES_BEATS[key]]);
  for (const [key] of after) delete LIVES_BEATS[key];
  Object.assign(LIVES_BEATS, beats, Object.fromEntries(after));
}
livesAhead({
  tap: { cast: ["mira"], due: id => bandDue("tap", id) },
  rob: { cast: ["elias"], due: id => bandDue("rob", id) },
  lander: { cast: ["jiro"], due: id => bandDue("lander", id) },
  tap_part: { cast: [], due: id => bandBack(id) && !!state.flags.tap && !state.flags.tap_end && (bandLost("tap").length > 0 || bandHere("tap").length > 0) },
  rob_back: { cast: ["elias"], due: id => bandBack(id) && !!state.flags.rob && !state.flags.rob_end && !hisShut("elias") && !hisJust("elias") },
  rob_left: { cast: [], due: id => hisLate(id) && !!state.flags.rob && !state.flags.rob_end && !isAlive("elias") },
  lander_down: { cast: ["jiro"], due: id => bandBack(id) && !!state.flags.lander && !state.flags.lander_end && !hisJust("jiro") }
});

// ─── The endings and What Remains. Text only. ───
function bandEndingLine(title) {
  const f = state.flags, lines = [], few = visibleLivingCrewCount() < 2;
  if (BAND.includes(f.tap_end)) lines.push(`There's a piece of brass aboard that isn't from anything. It's where ${crew[f.tap_end].first} put it. It's still his turn.`);
  else lines.push({
    mira: isAlive("mira") ? `Mira checks her pockets before she sits down. You think that she's hoping.` : ``,
    graph: `There's a graph on the galley wall. It hasn't got a title. ${few ? `You know which line is yours.` : `Everybody knows which line is theirs.`}`,
    on: few ? `There's a piece of brass aboard that isn't from anything. It's in your pocket. It's nobody's turn.` : `There's a piece of brass aboard that isn't from anything. It's somebody's turn.`,
    kept: `You carry a piece of brass that isn't from anything. It's as big as a walnut, and it has worn a hole in your pocket.`
  }[f.tap_end]);
  if (f.rob === "glue" && f.rob_end) lines.push(f.rob_end === "pair" ? `There's a pair of boots on the ninth deck plate, pointing at the bow. People step over them.` : `There's a boot on the ninth deck plate. ${few ? `You step over it.` : `Nobody has tripped on it yet. Everybody has been told whose it is.`}`);
  else if (f.rob_end) lines.push({ guard: `You sleep like somebody who thinks that there's a guard on. ${isAlive("elias") ? `There is.` : `You still do.`}`, bed: `Your bed has been out in the corridor twice more. You've stopped waking up for it.`, boot: isAlive("elias") ? `You own one left boot. It's never where you left it.` : `You own one left boot. It stays where you leave it now.`,
    pair: `There's a pair of boots on your shelf that don't fit you.`, stolen: `There's a right boot under your bunk, and you stole it, fair and square.` }[f.rob_end]);
  if (f.lander_end) lines.push(title === "Landfall" && isAlive("jiro") ? `When the dust had come down, Jiro went and found the list from the wall in navigation. He put one more line on it. He wrote NO HOLE, and then he had to go and sit by himself for a while.`
    : isAlive("jiro") ? `There's a small gray ship on a screen in navigation, standing in a field. Nobody is allowed to turn it off.` : `There's a small gray ship on a screen in navigation, standing in a field. It's Jiro's. You won't have it turned off.`);
  else if (f.lander && !isAlive("jiro")) lines.push(`There's a list on the wall in navigation. It says HOLE two hundred and forty times, in Jiro's writing.`);
  return lines.filter(Boolean).join("\n\n");
}
function bandRemains(who) {
  const f = state.flags;
  if (who === "elias" && f.rob_end) return ` He asked to be robbed, and he wore the boot.`;
  if (who === "jiro" && f.lander_end) return ` He crashed three hundred and eleven times, and then he didn't.`;
  if (who === "tomas" && f.lander_how && bandBy("lander").includes("tomas")) return ` He landed a ship once, by talking to it, and he wouldn't do it again in case he spoiled it.`;
  if (f.tap_over && bandBy("tap").includes(who)) return { elias: ` He put out the lights in the whole berth row once, mending a tap.`, tomas: ` He held his thumb over a pipe for three hours, and he couldn't bend it until the Sunday.`, jiro: ` He read the manual out loud from page one, with the water coming down.` }[who];
  if (who === "mira" && f.tap_end) return ` She made one part too many, to see what you'd all do.`;
  return sofaRemains(who); // SUN-MEN-EARLY-01
}

registerScenes({

  // ═══ The tap ══════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.tap | WRITES: tap_by, band_at; tap by choice | DEATH: none | IMAGE: REUSE images/after_supper_cold.jpg (people-free)
  tap: {
    image: "images/after_supper_cold.jpg",
    onEnter: () => bandStart("tap"),
    get text() {
      const men = bandMen(), elias = men.includes("elias"), tomas = men.includes("tomas"), jiro = men.includes("jiro");
      const open = toldAgain() ? `There's a light on in the galley at one in the morning, and there are people in there, and nobody's talking.

They're standing round the tap. It drips. It has dripped for two weeks, and you can hear it in every berth on the row. There's a card tied to it, in small square capitals. DO NOT TOUCH. I'LL DO IT THURSDAY. MIRA.`
        : `The tap in the galley drips. It has dripped for two weeks. There's a card tied to it, in small square capitals. DO NOT TOUCH. I'LL DO IT THURSDAY. MIRA.

It's one in the morning. You can't sleep for it, and when you get there it turns out that you aren't the only one.`;
      const who = [];
      if (elias) who.push(`Elias has his arms folded. He's looking at the tap as if it had been seen near a fence.`);
      if (tomas) who.push(`Tomas has brought a bucket, and something for people to sit on.`);
      if (jiro) who.push(`"It's one every four seconds," says Jiro. "That's twenty-one thousand, six hundred a day. I've been lying there."`);
      return `${open}

${who.join(" ")}

Everybody listens to it for a minute. That's fifteen.

"It'll only be a washer," says ${elias ? "Elias" : "Tomas"}.`;
    },
    get choices() {
      const jiro = bandMen().includes("jiro");
      const list = [
        { text: "\"It is only a washer. Who's got a wrench?\"", next: "tap_flood", flag: { tap: "wrench" } },
        { text: "\"Somebody watch the door for Mira.\"", next: "tap_flood", flag: { tap: "door" } },
        { text: "\"It says DO NOT TOUCH. Go to bed, all of you.\"", next: "tap_flood", flag: { tap: "bed" } }
      ];
      if (jiro) list.splice(1, 0, { text: "\"Hold on. Is there a manual?\"", next: "tap_flood", flag: { tap: "manual" } });
      return list;
    }
  },

  // PRE: tap answered | WRITES: tap_over by choice | DEATH: none | IMAGE: REUSE images/work_elias.jpg, or the galley with nobody in it
  tap_flood: {
    get image() { return bandBy("tap").includes("elias") && isAlive("elias") ? "images/work_elias.jpg" : "images/after_supper_cold.jpg"; },
    onEnter: () => { if (!state.flags.tap || bandBy("tap").length < 2 || bandLost("tap").length) return "lives_back"; },
    get text() {
      const by = bandBy("tap"), elias = by.includes("elias"), tomas = by.includes("tomas"), jiro = by.includes("jiro"), hand = elias ? "Elias" : "Tomas";
      const open = {
        wrench: `There is a wrench. ${hand} has had it up his sleeve the whole time. He gives the tap a quarter of a turn, and it comes off in his hand.`,
        manual: `There is a manual. Jiro starts at page one, because that's where it starts. "Congratulations on your new ship," he reads. By then ${hand} has given the tap a quarter of a turn, and it has come off in his hand.`,
        door: `You watch the door. So you don't see it. You hear a wrench go round, a quarter of a turn. Then you hear ${hand} say, "Ah."`,
        bed: `You get as far as your own hatch. Then there's a bang, and a hiss, and somebody shouts a word that you wouldn't have thought ${jiro ? "Jiro" : "he"} knew. You go back. The tap has come off in ${hand}'s hand.`
      }[state.flags.tap];
      const thumb = tomas ? `Tomas puts his thumb over the end of the pipe, and that stops it. Then it comes out of the pipe next door. "I've got this one," says Tomas. "Somebody else will have to have that one. I can't let go of this one."`
        : `Jiro puts his thumb over the end of the pipe, and that stops it. Then it comes out of the pipe next door. "That's a second pipe," says Jiro. He hasn't got a second hand. He's holding the torch.`;
      const under = elias ? `Elias is under the floor, turning off everything that turns. The galley goes dark. The whole berth row goes dark. A long way off, something stops humming that has hummed since the day you came aboard. "Not that," says Elias, and it starts again.`
        : `You're under the floor, turning off everything that turns. The galley goes dark. The whole berth row goes dark. A long way off, something stops humming that has hummed since the day you came aboard. "Not that!" everybody shouts, and you turn it on again.`;
      const book = jiro && (tomas || elias) ? `\n\n${tomas ? `Jiro has the torch in his teeth, and he's holding the manual up over his head. ` : ``}"It says that before you start you should turn the water off," ${tomas ? "he says" : "says Jiro"}. "It's on page forty."` : ``;
      const laugh = tomas ? `Then Tomas starts to laugh. He still has his thumb stuck out, because he can't get it to bend. After that it's no use. You all have to sit down in it.` : `Then Jiro laughs. You've never heard him do it, and it's a sort of honk. After that it's no use. You all have to sit down in it.`;
      return `${open}

It's surprising how far water goes. It hits the ceiling, and it comes back down on everybody.

${thumb}

${under}${book}

It takes until four. Nobody has given an order since about half past one. At the end of it the tap's on, and you're all standing in water up to the ankles, looking at it.

It doesn't drip.

Nobody breathes. ${jiro ? "Jiro counts" : "You count"} a whole minute. ${laugh}

"What's that?" says ${hand}.

It's on the deck between your feet. It's made of brass, and it's about as big as a walnut, with a hole through it and a little arm on one side. It has come out of something. Nobody can say what.`;
    },
    get choices() {
      const by = bandBy("tap").filter(isAlive), elias = by.includes("elias"), jiro = by.includes("jiro"), fast = elias ? "Elias" : "Tomas", other = jiro ? "Jiro" : "Tomas";
      const give = (a, t) => ({ affinity: Object.fromEntries(by.map(who => [who, a])), trust: Object.fromEntries(by.map(who => [who, t])) });
      return [
        { text: "Put it in your pocket. Nobody saw it.", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_over: "pocket" }, ...give(5, 3), remember: "You all mended the galley tap at one in the morning. There was a part left over.",
          reply: [`Everybody looks at the ceiling.`, { who: "mira", text: `In the morning Mira turns the tap on, and off, and on. She looks at the deck, which has never been so clean. "Somebody has done this properly," she says. "Was there anything over?"\n\n"No," says ${fast}, much too fast.` }] },
        { text: "\"We tell her about it. All of us, at breakfast.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_over: "told" }, ...give(3, 5), remember: "You all mended the galley tap at one in the morning. There was a part left over.",
          reply: [{ who: "mira", text: `You stand in a row in front of her, and you tell her everything, except for the part. Mira looks along the row. "It doesn't drip," she says.\n\n"No," says ${other}.\n\n"Then I didn't read my own card," says Mira. "What have you got behind your back?"\n\n"Nothing," says ${fast}.` }] },
        { text: "\"Whoever she catches with it did it.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_over: "game" }, ...give(6, 2), remember: "You all mended the galley tap at one in the morning. There was a part left over.",
          reply: [`"Done," says ${fast}, before anybody has had time to think about it.`, `Mira turns the tap on in the morning, and off. "Who did this?" she says. Nobody knows. You all sit down to breakfast, with very clean faces, and there's something hard at the bottom of your bowl.`] }
      ];
    }
  },

  // PRE: LIVES_BEATS.tap_part | WRITES: tap_end by choice | DEATH: none | IMAGE: people-free galley or corridor
  tap_part: {
    get image() { return bandLost("tap").length ? "images/corridor_variant_2.jpg" : "images/days_go_by.jpg"; },
    onEnter: () => { if (!state.flags.tap || state.flags.tap_end) return "lives_back"; bandMore(); },
    get text() {
      const lost = bandLost("tap"), men = bandHere("tap"), mira = isAlive("mira");
      if (lost.length) {
        const who = lost[0];
        return `The brass part has been missing since ${crew[who].first} died. It had gone round for weeks, from boot to bunk to breakfast, and it was his turn, and nobody has looked for it.

You find it.

${{
          elias: `It's in the lining of your jacket. He'd unpicked the seam, and put it in, and sewn it up again. The stitches are so small that you'd never have known, if you hadn't caught the cloth on a hatch. He must have done it at night, with you asleep, and the jacket on its hook a meter from your head.`,
          tomas: `It's in with the seed. You've gone to see what there is to plant, and there's a packet that's heavier than the others. BRASS, it says on it, in his big round writing. SOW THINLY. KEEP MOIST. MAY NOT COME UP.`,
          jiro: `It's in the case with the star tracker. There's a slip of paper wound round it, with a row of figures. POSITION OF PART, it says. CONFIRMED TO WITHIN ONE BOX. He has signed it, and he's put the time.`
        }[who]}

You sit down on the deck with it. ${men.length ? `After a while ${bandNames(men)} ${men.length > 1 ? "come and sit" : "comes and sits"} down there as well. You pass it along, and it comes back.` : `It weighs about as much as an egg.`}

It was a very good place. You'd never have looked there.`;
      }
      const spots = [`It was in your boot, on the first Monday.`];
      if (men.includes("elias")) spots.push(`You put it in Elias's sewing tin. He found it with his thumb, and he didn't say a word.`);
      if (men.includes("tomas")) spots.push(`Tomas came across it in a tray of beans, with a label on it, and a stick for it to climb.`);
      if (men.includes("jiro")) spots.push(`Jiro worked out where it would turn up next. He wrote it down, and he sealed the paper, and he was right. It was in his own left shoe.`);
      const round = `The brass part has been going round for weeks. Nobody has ever said that it's a game.

${spots.join(" ")}`;
      if (!mira) return `${round}

Today ${bandNames(men)} ${men.length > 1 ? "have" : "has"} asked you to come down to engineering, and to bring it with you.

There's a drawing pinned up on the inside of Mira's cupboard door. It's very exact, and it's to scale. It's the part. NOT FROM THE TAP, she has written underneath. NOT FROM ANYTHING. LEAVE UNDER GALLEY FLOOR, NIGHT BEFORE. SEE WHAT THEY DO IF THERE'S ONE OVER.

Next to that there's a graph, with a line for each of you. It goes up to the day that she died.

It's quiet in there for some time.

"She told us not to touch it," you say. "She wrote it on a card."

"${men.includes("elias") ? `She knew us," says Elias.` : men.includes("tomas") ? `She knew that we would," says Tomas.` : `That was the bait," says Jiro.`} And that's what does it. You have to hold on to the cupboard.`;
      return `${round}

Tonight it's in your soup. You find that out with your teeth. You look round the table, and ${men.length > 1 ? `${bandNames(men)} are eating as if they'd never seen food before` : `${bandNames(men)} is eating as if he'd never seen food before`}.

Mira puts down her spoon. "How long are you going to keep that up?" she says.

Nobody knows what she means.

"The brass piece," says Mira. "It isn't from the tap. It isn't from anything. I made it, and I left it under the galley floor the night before. I wanted to see what you'd do if there was one over." She has some more soup. "I thought that you'd come and ask me. I gave it until the Friday. I've got a graph."

${men.includes("elias") ? `Elias has turned round very slowly. "You'd have had to know that we'd touch it," he says.` : `"You'd have had to know that we'd touch it," says ${crew[men[0] || "tomas"].first} slowly.`}

"I wrote DO NOT TOUCH on it," says Mira.`;
    },
    get choices() {
      const lost = bandLost("tap"), men = bandHere("tap");
      if (lost.length) {
        const name = crew[lost[0]].first;
        const list = [{ text: `Put it back where it was. It's still ${name}'s turn.`, next: "lives_back", effects: { cohesion: 1 }, flag: { tap_end: lost[0] }, remember: `${name} had hidden the brass part before he died. You put it back.`,
          reply: [men.length ? `You put it back exactly as it was. Nobody asks how long for.` : `You put it back exactly as it was. You go past there more often than you need to.`] }];
        if (men.length) list.push({ text: `Wait until ${crew[men[0]].first} isn't looking.`, next: "lives_back", effects: { cohesion: 2 }, flag: { tap_end: "on" }, affinity: { [men[0]]: 6 }, remember: `${name} had hidden the brass part before he died. You passed it on.`,
          reply: [{ who: men[0], text: { elias: `Elias finds it at four in the morning, on his rounds. You hear the boots stop. They stay stopped for a while. Then they come back along the row, on tiptoe, toward your hatch.`,
            tomas: `Tomas finds it in his bread. He takes it out and looks at it. "Oh, you terrible people," says Tomas. He has to wipe his eyes, and he's smiling, and he puts it in his top pocket and does up the button.`,
            jiro: `Jiro finds it in the morning, on top of his charts, in the exact middle of the ocean of nothing that you're flying through. He gets his ruler, and he takes its position. "It's moving again," says Jiro.` }[men[0]] }] });
        else list.push({ text: "Keep it.", next: "lives_back", flag: { tap_end: "kept" }, remember: `${name} had hidden the brass part before he died.`, reply: [`You put it in your pocket. Every so often you find it there, and it surprises you.`] });
        return list;
      }
      const first = men[0] || "tomas", on = { text: `Hide it on ${crew[first].first} before anybody has stopped ${isAlive("mira") ? "talking" : "laughing"}.`, next: "lives_back", effects: { cohesion: 2 }, flag: { tap_end: "on" }, affinity: { [first]: 7 }, trust: { [first]: 2 },
        remember: "The part left over from the tap was never from the tap. Mira had made it.",
        reply: [{ who: first, text: { elias: `"I had it Tuesday," says Elias, when he finds it. "It isn't my turn." It's the longest argument that you've ever heard him have. By the end of it there's a rota.`,
          tomas: `Tomas finds it when he puts his hat on. "I've been a chaplain for most of my life," he says, "and I've never wanted to get even with anybody before. It's wonderful."`,
          jiro: `"There was a one in five chance that it would be me," says Jiro, looking into his cup. "I'd like it noted that it's been me four times."` }[first] }] };
      if (!isAlive("mira")) return [on, { text: "Draw the next bit of the graph.", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_end: "graph" }, remember: "The part left over from the tap was never from the tap. Mira had made it.",
        reply: [`You use her ruler, and you do it the way that she'd have wanted, with the days along the bottom. Then you all take it up to the galley, and you hang it where everybody can see how badly they're doing.`] }];
      return [
        { text: "\"Can we see the graph?\"", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_end: "graph" }, affinity: { mira: 4, [first]: 3 }, trust: { mira: 3 }, remember: "The part left over from the tap was never from the tap. Mira had made it.",
          reply: [{ who: "mira", text: `She has it with her. There's a line for each of you, and yours is the lowest. "You put it back in the same place twice," says Mira. "I was embarrassed for you."` }] },
        { text: "Say nothing. Put it in Mira's pocket when she gets up.", next: "lives_back", effects: { cohesion: 2 }, flag: { tap_end: "mira" }, affinity: { mira: 7, [first]: 3 }, trust: { mira: 2 }, remember: "The part left over from the tap was never from the tap. Mira had made it. Now it's her turn.",
          reply: [{ who: "mira", text: `She gets as far as the hatch. Then she stops, and puts her hand in her pocket. She stands there with her back to you all.\n\n"Oh," says Mira. Her ears have gone pink. "I'm in it."` }] },
        on
      ];
    }
  },

  // ═══ The left boot ════════════════════════════════════════════════

  // PRE: LIVES_BEATS.rob | WRITES: band_at; rob by choice | DEATH: none | IMAGE: REUSE images/bond_elias.jpg
  rob: {
    image: "images/bond_elias.jpg",
    onEnter: () => bandStart("rob"),
    get text() {
      const men = bandMen(), tomas = men.includes("tomas"), jiro = men.includes("jiro");
      const open = toldAgain() ? `Elias shuts your hatch behind him, and he checks that it's shut, and then he looks under your bunk.

"I want to be robbed," he says.

You wait for the rest of it.

"On the pad somebody tried it twice a week. They'd be after keys, or a pass. One of them went for my hat." He sounds quite fond of them. "It's been months. Nobody has so much as leaned on me. I'm getting slow, and you only find that out on the day."`
        : `Elias sits down across from you. He never sits down. You put your cup on the table, and you wait to hear who has died.

"Nobody has tried to rob me," says Elias.

You ask him if he'd say that again.

"On the pad it was twice a week. Keys, passes. One of them went for my hat." He turns his cup a quarter of a turn. "It's been months. I'm getting slow. You only find that out on the day."`;
      const plot = `${tomas && jiro ? `You tell Tomas and Jiro in the dry store, in the dark, with the door shut.` : `You tell ${tomas ? "Tomas" : "Jiro"} in the dry store, in the dark, with the door shut.`}${tomas ? ` Tomas has to sit down on a sack. "In it," he says, when he can. "Oh, God love him."` : ``}${jiro ? ` Jiro has got his pencil out already. "He passes the galley at four in the morning and seven seconds," says Jiro. "He has been early once. It was by two."` : ``}`;
      return `${open}

He wants something stolen. You can have help. You've got until Sunday. He won't make it easy, and he won't tell anybody. He thinks about what it should be, and then he looks under the table.

"Left boot," says Elias.

You ask him where he keeps it.

"I'll be in it," says Elias.

${plot}`;
    },
    get choices() {
      const men = bandMen(), list = [];
      if (men.includes("jiro")) list.push({ text: "Jiro's plan. Put glue on one deck plate, and wait.", next: "rob_night", flag: { rob: "glue" }, affinity: { jiro: 4 } });
      if (men.includes("tomas")) list.push({ text: "Tomas's plan. He'll offer to wash his feet.", next: "rob_night", flag: { rob: "feet" }, affinity: { tomas: 4 } });
      list.push({ text: "Your plan. Get under the table at supper, and undo the laces.", next: "rob_night", flag: { rob: "laces" } });
      return list;
    }
  },

  // PRE: rob answered | WRITES: rob_say by choice | DEATH: none | IMAGE: REUSE images/spine_late_night.jpg, berth_door_ajar.jpg or days_go_by.jpg (all people-free)
  rob_night: {
    get image() { return { glue: "images/spine_late_night.jpg", feet: "images/berth_door_ajar.jpg" }[state.flags.rob] || "images/days_go_by.jpg"; },
    onEnter: () => { if (!state.flags.rob || !isAlive("elias")) return "lives_back"; },
    get text() {
      const men = bandMen(), tomas = men.includes("tomas"), jiro = men.includes("jiro"), mates = bandNames(men.filter(who => who !== "elias"));
      if (state.flags.rob === "glue") return `It's four in the morning. You're behind the big pipe with ${mates}, and all of you are trying to breathe through your noses. The ninth deck plate is a bit shinier than the others.

You can hear the boots coming. They're very regular. Jiro's lips are moving.

"Now," says Jiro.

Nothing happens. The boots have stopped.

Elias is standing on the eighth plate. He looks at the ninth one. He looks at the pipe. Then he bends down, and he undoes his left boot, and takes it off, and stands it in the exact middle of the glue with the toe pointing forward. He goes on with his rounds. You can hear him all the way to the bow. It's a boot, and then a sock, and then a boot.

There's a note in it. He must have been carrying it about for days. GOOD PLAN, it says. I COULD SMELL IT FROM THE GALLEY. KANE.

You all get hold of the boot, and you pull. It isn't ever going to come up.

He's in the galley at breakfast, eating his porridge standing up, in one boot. He doesn't look at you. He's enjoying himself so much that it must hurt.`;
      if (state.flags.rob === "feet") return `Tomas asks him. That's all there is to the plan. He stands in front of Elias with a bowl of warm water, and a towel over his arm. He says that he used to do it on the wards once a year, on a Thursday, for anybody who'd let him, and that he misses it.

You're behind the door${jiro ? " with Jiro" : ""}. You're supposed to go in when the boot comes off.

It takes Elias a long time to say anything. "This is a trick," he says.

"It was," says Tomas. "I'd like to do it anyway."

You hear a lace. It goes through every hole. After that there's only the water.

"How did you do that one?" says Tomas, once.

"Door," says Elias.

That's all that either of them says. The boot's just inside. You could reach it from where you are. ${jiro ? `You look at Jiro, and Jiro looks at you, and neither of you puts out a hand.` : `You don't put out a hand.`}

When Elias comes out he's in his socks. He walks as though the deck was new. He knew that you were there, of course. He gives you the boot as he goes by.

"Stand it by a heater," says Elias. "It's damp."`;
      return `You drop your spoon at supper, and you go down after it.

It's another world under there. ${jiro ? `Jiro's feet are exactly side by side. ` : ``}${tomas ? `Tomas puts his hand down and gives you a wave. ` : ``}Elias is on his feet at the end of the table, because that's how he eats, and his left boot has sixteen holes in it and a double knot.

It takes you four minutes. Up above, Elias has started to talk. You've never known him do it. He tells the table about doors. When the knot sticks he tells them about hinges. ${mates} ${men.length > 2 ? "ask" : "asks"} him some very good questions about hinges.

You've got it down to the last hole when he lifts up his foot. It's only an inch. He might have had an itch. The boot comes off in your hands.

"And that's all that I know about doors," says Elias. He finishes his soup, and he walks out of there in one boot and one sock.

${isAlive("amara") ? `"Isn't it lovely to see him coming out of himself?" says Amara.` : `Nobody else at the table has noticed a thing.`}

He's waiting for you round the corner.`;
    },
    choices: [
      { text: "\"So did we rob you?\"", next: "lives_back", effects: { cohesion: 2 }, flag: { rob_say: "won" }, affinity: { elias: 7 }, trust: { elias: 3 }, remember: "Elias asked to be robbed of his left boot, while he was in it.",
        reply: [{ who: "elias", text: `"No," says Elias. "I was there the whole time." He thinks about it. "I liked being there," he says.` }] },
      { text: "\"You aren't slow, Elias.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { rob_say: "slow" }, affinity: { elias: 5 }, trust: { elias: 5 }, remember: "Elias asked to be robbed of his left boot, while he was in it.",
        reply: [{ who: "elias", text: `"No," says Elias. "I know." He looks at his sock. "I wondered if anybody would bother."` }] },
      { text: "\"You could just come and sit with us.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { rob_say: "sit" }, affinity: { elias: 6 }, trust: { elias: 5 }, remember: "Elias asked to be robbed of his left boot, while he was in it.",
        reply: [{ who: "elias", text: `Elias looks at that from every side. "What would I be there for?" he says.\n\n"Nothing."\n\nIt's a hard one, and he gives it some time. "I could do nothing on Thursdays," says Elias.` }] }
    ]
  },

  // PRE: LIVES_BEATS.rob_back | WRITES: rob_end by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  rob_back: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { if (!livesCast("rob_back") || !state.flags.rob) return "lives_back"; bandMore(); },
    get text() {
      const mates = bandMen().filter(who => who !== "elias"), jiro = mates.includes("jiro"), tomas = mates.includes("tomas");
      const help = `${tomas ? `Tomas is holding your lamp up, like something in a stable at Christmas. ` : ``}${jiro ? `Jiro has a stopwatch. "Nineteen minutes," says Jiro. "You turned over twice. We waited."` : ``}`.trim();
      return `You wake up because you're cold. You haven't got a blanket.

You haven't got a pillow. You haven't got a mattress, either. You're lying on the bare frame, and there's nothing else in the room. The lamp has gone, and the shelf has gone, and so have the four screws that held it up. The hatch is locked, from the inside, the way you left it.

It's all out in the corridor. It's against the opposite wall, just as it was, with the blanket turned down, and the mug on the shelf with its handle to the left. Elias is sitting on the end of your bed.

${help ? `${help}\n\n` : ``}"That's how it's done," says Elias.

He's trying to keep his face straight. He's had a lifetime of practice, and it isn't enough, and it goes all over the place.

It takes him some time to put it away again. "You sleep like somebody who thinks that there's a guard on," he says.`;
    },
    get choices() {
      return [
        { text: "\"There is.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { rob_end: "guard" }, affinity: { elias: 5 }, trust: { elias: 7 }, remember: "Elias stole your whole room while you were asleep in it.",
          reply: [{ who: "elias", text: `Elias looks at the wall for a while. "Yes," he says. "All right." He gets up, and he takes the other end of the mattress.` }] },
        { text: "Get into bed. \"Lights out when you go, please.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { rob_end: "bed" }, affinity: { elias: 7 }, trust: { elias: 3 }, remember: "Elias stole your whole room while you were asleep in it. You slept in the corridor.",
          reply: [`You sleep there until the shift bell. In the morning there's a sign on the end of the bed, in very neat capitals. COMMANDER ASLEEP. GO ROUND.`] },
        { text: "Look down at your feet. \"Where's my left boot?\"", next: "lives_back", effects: { cohesion: 2 }, flag: { rob_end: "boot" }, affinity: { elias: 8 }, trust: { elias: 3 }, remember: "Elias stole your whole room while you were asleep in it, and one boot.",
          reply: [{ who: "elias", text: `"You've got until Sunday," says Elias. He stands up. It's plainly too small for him, and he walks away down the corridor in it without so much as a limp.` }] }
      ];
    }
  },

  // PRE: LIVES_BEATS.rob_left | WRITES: rob_end by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  rob_left: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (isAlive("elias") || !state.flags.rob) return "lives_back"; },
    get text() {
      const other = state.flags.rob === "glue" ? `The other one's on the ninth deck plate, where he stood it. It still won't come up.` : `You've got the other one. He never asked for it back. He'd gone and drawn a spare pair, and he said that he couldn't think what had happened to the first.`;
      return `The laundry has sent up a bag, because it doesn't know who else to send it to. KANE, it says on the tag.

There are two shirts in it, and a cloth for his needles, and one boot. It's the right one.

${other}

There's something stuffed down in the toe. It's a note. It's been folded very small, and it isn't dated, so he must have put it in there to be ready.

RIGHT BOOT, it says. UNTIL SUNDAY. I WON'T HELP. KANE.`;
    },
    get choices() {
      const glue = state.flags.rob === "glue";
      return [
        { text: glue ? "Take it down to the ninth plate, and stand it next to the other one." : "Stand it on your shelf, next to the other one.", next: "lives_back", effects: { cohesion: 1 }, flag: { rob_end: "pair" }, remember: "Elias had left a note in his right boot, for the next time.",
          reply: [glue ? `It takes the last of the glue. You point the toe at the bow. ${nearlyAlone() ? `When you go by there you step over them, with care, as if somebody was in them.` : `People step over the two of them after that, and nobody has to be asked to.`}` : `You get them level. You find that you've lined them up with the door, the way he'd have wanted them.`] },
        { text: "Steal it.", next: "lives_back", effects: { cohesion: 1 }, flag: { rob_end: "stolen" }, remember: "Elias had left a note in his right boot, for the next time. You stole it.",
          reply: [`You put it back in the bag, and you leave the bag in his berth, and you go to bed. Then at four in the morning and seven seconds you go and get it. You carry it the length of the ship under your coat, listening for boots.\n\nIt's Saturday. You've made it with a day to spare.`] }
      ];
    }
  },

  // ═══ The landing game ═════════════════════════════════════════════

  // PRE: LIVES_BEATS.lander | WRITES: lander_by, band_at; lander by choice | DEATH: none | IMAGE: REUSE images/observation_nightshift_leave.jpg
  lander: {
    image: "images/observation_nightshift_leave.jpg",
    onEnter: () => bandStart("lander"),
    get text() {
      const open = toldAgain() ? `You're going past navigation, late, when you hear it. It goes beep, beep, beep, and then it goes crunch.

You wait. It does it again.

When you put your head in, Jiro sits on the keyboard. It goes crunch.

"I was checking the buttons," says Jiro. He looks at you, and he gives it up, and he moves over.`
        : `There's a noise that comes out of navigation at night. It goes beep, beep, beep, and then it goes crunch.

Jiro turns round so fast that he knocks his stool over.

"It was in the test menu," he says. "It's for checking the buttons."`;
      return `${open}

There's a small gray ship on the screen, made out of six lines. There's a flat place underneath it, marked FIELD. The ship's upside down in the field, and it's in more than one piece.

He has his hand over the score. You go on standing there until he takes it away. LANDINGS, it says, 0. CRASHES, 206.

"I can fly," says Jiro. "I can put this ship next to a door in the dark, to the width of my hand. That's only getting near to things. It's the stopping." He straightens up his pencil. "They put me in for pilot. I failed the landing fourteen times. Then they told me that I had a gift for maps."

He looks at the wall. It's the one with the planet on it.

"If we ever do go down, the ship does the last part by itself," says Jiro. "I've read the page that says so a good many times. I thought that I'd practice anyway."`;
    },
    choices: [
      { text: "\"Move over. Let me have a go.\"", next: "lander_crowd", flag: { lander: "go" }, affinity: { jiro: 6 }, trust: { jiro: 3 } },
      { text: "\"Show me. I won't say a word.\"", next: "lander_crowd", flag: { lander: "watch" }, affinity: { jiro: 4 }, trust: { jiro: 5 } },
      { text: "\"I never saw it. Nobody's going to hear it from me.\"", next: "lander_crowd", flag: { lander: "secret" }, affinity: { jiro: 3 }, trust: { jiro: 7 } }
    ]
  },

  // PRE: lander answered | WRITES: lander_how by choice | DEATH: none | IMAGE: REUSE images/bond_jiro.jpg
  lander_crowd: {
    image: "images/bond_jiro.jpg",
    onEnter: () => { if (!state.flags.lander || !isAlive("jiro") || bandBy("lander").length < 2 || bandLost("lander").length) return "lives_back"; },
    get text() {
      const by = bandBy("lander"), elias = by.includes("elias"), tomas = by.includes("tomas");
      const open = {
        go: `You hit the field at four hundred meters a second, sideways. "That's faster than I've ever done it," says Jiro. He sounds a good deal better. "Go again."

It's the two of you laughing that gives it away.`,
        watch: `He hits the field. He hits it again. You don't say a word. You do breathe in, the fifth time, just before the end. "I know," says Jiro.

You keep it quiet. It's the crunch that gives it away.`,
        secret: `You don't tell anybody. He doesn't, either. It's the crunch. You can hear it all along the berth row, and people have begun to lie awake for it.`
      }[state.flags.lander];
      const bits = [];
      if (elias) bits.push(`Elias won't land. He brings it down to fifty meters, and he has a look at the field, and he goes back up. "One way in," says Elias. "No cover." It turns out that if you go up far enough you don't come down. So that's where he leaves it. Jiro has to write something, so he writes STILL UP.`);
      if (tomas) bits.push(`Tomas has one go. He doesn't look at the numbers. He talks to it all the way down, very quietly, as if it had got itself stuck up a tree, and it lands. It doesn't even bounce. LANDINGS, says the screen, 1.

"Is that good?" says Tomas.

"What was your rate of descent?" says Jiro. He's gone white. "What was your angle?"

"My what?" says Tomas. He won't do it again. He says that he'd only spoil it.`);
      return `${open}

By the end of the week there's a list on the wall, and you can't get near the table. Jiro has ruled it himself. It has a column for RESULT. HOLE, it says. HOLE. HOLE. HOLE.

${bits.join("\n\n")}

Then it's Jiro's turn, and everybody leans over his chair and tells him what to do. "Left," they say. "Other left." It's hot in there, and it smells of socks, and nobody can hear the beeps. He was meant to have a section of eight, and a room that sounded like this.

He crashes it six times running. You've never seen anybody so happy.`;
    },
    get choices() {
      const by = bandBy("lander").filter(isAlive), mate = by.includes("tomas") ? "tomas" : "elias";
      const all = n => Object.fromEntries(by.map(who => [who, who === "jiro" ? n + 3 : n]));
      return [
        { text: "Give him some advice. Give him a great deal of advice.", next: "lives_back", effects: { cohesion: 2 }, flag: { lander_how: "shout" }, affinity: all(4), trust: { jiro: 3 }, remember: "Jiro has a landing game that he can't win. Everybody helped.",
          reply: [{ who: "jiro", text: `Crunch. "That one was yours," says Jiro. He writes your initials on it. By the time you go to bed you've got a dozen of them.` }] },
        { text: "\"Everybody out. Let the man fly.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { lander_how: "out" }, affinity: { jiro: 5 }, trust: { jiro: 7 }, remember: "Jiro has a landing game that he can't win. Everybody helped.",
          reply: [{ who: "jiro", text: `They go. It's very quiet. Jiro lines it up, and he takes his time, and he hits the field just as hard as he did before.\n\n"You can let them back in," says Jiro. "It wasn't them."` }] },
        { text: "Bet your pudding on him.", next: "lives_back", effects: { cohesion: 2 }, flag: { lander_how: "bet" }, affinity: all(5), trust: { jiro: 4 }, remember: "Jiro has a landing game that he can't win. You bet your pudding on him, every night.",
          reply: [{ who: mate, text: mate === "tomas" ? `Tomas takes the bet, and he eats your pudding in front of you, with real sorrow. You bet it again the next night, and the night after that.` : `Elias takes the bet. He eats your pudding in front of you, standing up, with no expression at all. You bet it again the next night, and the night after that.` },
            { who: "jiro", text: `"That's seven puddings," says Jiro, on the seventh night. He's kept count. "Nobody has ever lost a pudding on me before."` }] }
      ];
    }
  },

  // PRE: LIVES_BEATS.lander_down | WRITES: lander_end by choice | DEATH: none | IMAGE: REUSE images/observation_nightshift_leave.jpg
  lander_down: {
    image: "images/observation_nightshift_leave.jpg",
    onEnter: () => { if (!livesCast("lander_down") || !state.flags.lander) return "lives_back"; bandMore(); },
    get text() {
      const by = bandBy("lander"), t = by.includes("tomas"), e = by.includes("elias"), men = bandMen(), here = [];
      if (t && men.includes("tomas")) here.push(`Tomas comes along in his blanket. He looks at the screen. Then he takes Jiro's head in both hands and kisses him on the top of it, hard, as if he was stamping something.`);
      if (e && men.includes("elias")) here.push(`Elias walks round the table, and looks at the field from every side. "That'll do," he says. Then he puts a chair in front of it, facing the door, and he sits down. "Nobody touches it," says Elias.`);
      if (isAlive("vess")) here.push(`"Logged," says Vess, from the hatch. She's in her socks. "Arrived. All hands." Half a beat. "There's only six lines. I've said all hands."`);
      if (t && !isAlive("tomas")) here.push(`The list's still up. TOMAS, it says. ONE TRY. ONE LANDING.

"I wanted to ask him again how he did it," says Jiro. "So I talked to it. I couldn't think of anything else to do. I told it about the bus I used to get."`);
      if (e && !isAlive("elias")) here.push(`The list's still up. Next to ELIAS it says STILL UP.

"It's all one file," says Jiro. "Whenever you start a new one, his goes over, at the very top of the screen. It takes about a minute. I always wait for it." He clears his throat. "I waited for him to go by, and then I went down."`);
      return `Jiro is outside your hatch. He isn't knocking. He's only standing there.

"Come and look at something," he says. "Don't run. Don't shake the deck."

It's on the screen in navigation. The small gray ship is standing in the field, on three legs, the right way up. LANDINGS, it says, ${t ? 2 : 1}. CRASHES, 311.

He hasn't touched it since. He's afraid that it'll start again.

${here.join("\n\n")}`;
    },
    get choices() {
      return [
        { text: "\"What was it like?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { lander_end: "like" }, affinity: { jiro: 7 }, trust: { jiro: 5 }, remember: "Jiro landed it. It took him three hundred and twelve tries.",
          reply: [{ who: "jiro", text: `"Slow," says Jiro. "I'd always thought that you went down to it. You don't. You go on nearly stopping, and then there's nothing left to stop." He can't take his eyes off it. "I'd been in a hurry to get it over," he says.` }] },
        { text: "Hand him the pencil. \"Put it on the list.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { lander_end: "list" }, affinity: { jiro: 6 }, trust: { jiro: 6 }, remember: "Jiro landed it. It took him three hundred and twelve tries.",
          reply: [{ who: "jiro", text: `He finds the next line, and he gets as far as the last column, and he has to think. There has only ever been the one word for it. NO HOLE, he writes. He looks at that for so long that you go and put the kettle on.` }] },
        { text: "Sit down next to him, and look at it.", next: "lives_back", effects: { cohesion: 1 }, flag: { lander_end: "sat" }, affinity: { jiro: 9 }, trust: { jiro: 4 }, remember: "Jiro landed it. It took him three hundred and twelve tries. You sat up with it.",
          reply: [`You sit there for most of the night. Nothing moves. It's a very good field.`, { who: "jiro", text: `"I'd have liked them to see it," says Jiro, at about four. "The ones who gave me the maps." A while after that he says, "This is better, though. They'd have asked about the other three hundred and eleven."` }] }
      ];
    }
  }
});
