// Sunsplitter — scenes-56.js
// SUN-LANDFALL-ROUTE-01 (L-051, ROADMAP §14A Wave 3): the Landfall ending as a route.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: landfall_window, landfall_ground, landfall_night, landfall_night_hour, landfall_threshold
// SPINE: every "hold" order (final_choice, patch_fails) goes to landfall_window. A run that would not
//   end in Landfall is redirected on entry, before anything renders: to circle_count (src/scenes-57.js)
//   when The Yellow Circle is ahead, and otherwise to the last scene of the ending that is (lastScene, src/scenes-115.js).
// PRECONDITIONS: landfallAhead() in src/engine.js (the ending's own gate, read once more by
//   resolveEnding). No order here can leave that gate: hull is spent only above the 35 the ending
//   needs, no order writes lean, embryos or survivors, and cohesion only rises.
// STATE WRITES: flags landfall_pass (centre | stores | edge), landfall_site (basin | shelf),
//   landfall_night (walk | watch | a partner | amara_tomas), landfall_first (lamp | noor | dead | walk);
//   one private memory for the hour. Declared hull and supplies costs.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line and every offer is gated on isAlive.
// IMAGE: REUSE of people-free plates only; no new art.
// CHRONOLOGY: VC-07 (day 181 to 184, one pass) and VC-11. This route is the "later scene" that
//   advances the passage; the length of the passage is not stated.
// ═════════════════════════════════════════════════════════════════

// Partners who may be asked for on the last night (and on the ordinary one in src/scenes-57.js): a line you crossed together and a promise not broken.
function landfallPartners() {
  const who = ["lena", "mira", "amara", "sela", "vess"].filter(key =>
    state.romance[key] && isAlive(key) && state.promises[key] !== "broken");
  if (state.romance.amara_tomas && !state.romance.amara && isAlive("amara") && isAlive("tomas") &&
      state.promises.amara !== "broken" && state.promises.tomas !== "broken") who.push("amara_tomas");
  return who;
}

const LANDFALL_HOURS = {
  lena: `Lena locks the medbay door, which she has never done while there was a patient list. "There is no patient list," she says. "I checked twice. Take that off."

She is not careful with you, and she asks you not to be careful with her. Two of her fingers stay on your pulse for longer than the work needs. She calls the number once, against your neck, and it is high, and she laughs, which is rarer than the number. After that neither of you counts anything.

Later she lies with her ear on your chest, listening to it come down. "I charted my own range," she says. "It did not include a planet. I'd like that noted."

Then your name, the private one. "I want more of these. I know exactly what I'm asking for. I'm asking anyway."`,
  mira: `Mira shuts down the bay's lights, then its monitors, then, after a second, the sensor that logs who is in the room. "That is the first instrument I have ever disabled without a fault," she says. Her hands are already at your collar.

She tells you what she wants, and in what order, and partway through she loses the order. You feel it go. "Revise," she says into your shoulder. "No. Keep going. Revise later." The deck hums up through both of you, and for once she is not listening to it.

Afterward she lays your palm flat on the plating beside hers.

"The drive stops tomorrow. I have slept to that vibration since the insertion burn, and I do not know what quiet does to me. Unverified." A breath. "I would like you there when I find out."`,
  amara: `Hydroponics is down to its red lamps. Amara has spread a blanket between the second rack and the third, and hung her key on a hook where you can both see it.

"No confession," she says. "You've none left I haven't heard. Come here to me for nothing, for once."

She is loud, and laughing, and she will not hurry or let you hurry. The leaves shake. By morning somebody will be able to say which rack. She holds your face in both hands at the end of it and looks at you the whole way through, as though that were the part she had come for.

"That's one I'm not writing down," she says afterward, with soil on her shoulder and no wish to see to it. "There's things you don't keep books on, love. I'd forgotten."`,
  sela: `Sela has lit the lamp and not dimmed it. It has gone past amber and past yellow, and it is nearly white.

"There will be no sun tomorrow," she says. "There was none yesterday. I find I would rather be warm with you than be correct about it."

She undresses the way she does everything, completely and in order, and this time she folds nothing. She asks you to look at her in the full light, and you do. She is exact about where she wants your hands until she is not exact about anything, and the sound she makes then is not a word, and she does not apologize for spending it.

The filter hums. The lamp burns down to yellow by itself.

"I had a sentence prepared," Sela says against your arm. "I do not need it. Please notice that as well."`,
  vess: `Vess asks for the procedure, and then she interrupts it.

She is not fast anymore. When you ask her something she thinks about it, and you can watch her think. When she wants something she reaches for it, and does not check first whether reaching is allowed. She keeps her eyes open. Halfway through she says your rank, hears it, and laughs out loud, a real one, cracked down the middle.

"Dawnbreak log, personal," she says afterward, to the overhead, with your arm under her head. "Crew of two. Status..."

She stops for so long that you think she has gone to sleep.

"No. I'm not logging this one. The things I log are finished."`,
  amara_tomas: `It is Amara's idea and Tomas's blanket, and the three of you between the racks with the lamps turned down.

"You're both sure," Amara says, and she waits until each of you has said so out loud. Tomas says it twice. Then he says grace over the whole arrangement, briefly, and Amara laughs so hard that he has to begin again.

It is slow and warm and not graceful. Somebody's elbow finds a seed tray. Nobody is anybody's confessor. There is a long while when you could not say whose hand is whose, and nobody asks you to.

Afterward they lie on either side of you, listening to the water move in the lines.

"Tomorrow there'll be dirt," Tomas says to the dark. "Frozen. Poison, probably." He sounds like a man describing a feast. "Dirt."`
};

registerScenes({

  // PRE: a hold order | WRITES: none on entry | DEATH: none
  // IMAGE: REUSE images/rogue_planet.jpg (people-free)
  landfall_window: {
    image: "images/rogue_planet.jpg",
    onEnter: () => { if (!landfallAhead()) return canYellowCircle() ? "circle_count" : lastScene(); },
    text: () => {
      let t = `The passage has no story in it, which is the best thing anyone can say of a passage. Everyone who was breathing when you gave the order is breathing now.\n\n`;
      t += state.flags.course_briefed || state.flags.position_certain
        ? `Day one hundred eighty-one. The window is open. It shuts on day one hundred eighty-four.\n\n`
        : `The window is open. It will not stay open.\n\n`;
      t += `The planet stops being a number. It comes up in the glass as an absence, a round place with no stars in it, and by second shift it has an edge.\n\n`;
      if (state.flags.patch === "failed") t += `Deck 4 is still open from the turn that aimed you here. The ring groans whenever the attitude jets fire.\n\n`;
      if (isAlive("jiro")) t += `"One corridor, one pass," Jiro says. "I can put us down the center, where the braking is hardest and we choose our ground. Or I can take the shallow edge, where it's gentler and the ground chooses us. I've run it nine times. There's no third number."\n\n`;
      else if (isAlive("vess")) t += `${isRecovered("jiro") ? `Jiro's corridor is on the board in his own figures. ` : ``}"Corridor's good," Vess says. "Center brakes hard, and we choose our ground. Shallow edge is easy, and the ground chooses us. I've flown a ship alone. I can fly this one with help. Say which."\n\n`;
      else t += `Nobody left aboard is a navigator. The corridor is on the board all the same. Down the center the braking is hardest and you choose your ground. Along the shallow edge it is gentler, and the ground chooses you.\n\n`;
      if (isAlive("mira")) t += `"The center loads the frame past its last inspection," Mira says. "Or we throw stores forward as reaction mass and spare the frame. Mass is mass. It doesn't matter to the drive that some of it was supper."\n\n`;
      else t += `There is one other way to brake down the center: throw stores forward as reaction mass, and spare the frame.\n\n`;
      if (isAlive("elias")) t += `Elias has already cleared the outer ring. "Strapped or sealed," he says. "Nobody stands."\n\n`;
      if (isAlive("lena")) t += `Lena is laying out slings by size. "Collarbones go first," she says. "I have eleven. I'd like to finish the day with eleven."\n\n`;
      t += `One pass. Give the order.`;
      return t;
    },
    get choices() {
      const mira = isAlive("mira"), jiro = isAlive("jiro");
      return [
        { text: "Down the center. Let the frame carry it.", next: "landfall_ground", requires: { integrity: { min: 40 } }, effects: { integrity: -5 }, flag: { landfall_pass: "centre" },
          reply: mira ? [`It lasts eleven minutes. Somewhere aft, metal says one long vowel and stops.`, { who: "mira", text: `"Four ribs buckled," Mira says. "All four where I said. The keel is straight."` }]
            : [`It lasts eleven minutes. Somewhere aft, metal says one long vowel and stops. The keel is still straight.`] },
        { text: "Down the center, on stores. Throw them forward and spare the frame.", next: "landfall_ground", requires: { supplies: { min: 8 } }, effects: { supplies: -8 }, flag: { landfall_pass: "stores" },
          reply: isAlive("tomas") ? [`The stores go out ahead of you in one bright line.`, { who: "tomas", text: `"I've counted that every week since I came aboard, and now I've counted it out," Tomas says. "Best use anyone ever made of the paste."` }]
            : [`The stores go out ahead of you in one bright line. The frame does not make a sound.`] },
        { text: "The shallow edge. We land where it lets us.", next: "landfall_ground", flag: { landfall_pass: "edge" },
          reply: jiro ? [{ who: "jiro", text: `"Shallow edge, copied," Jiro says. An hour later: "We're through. Position confirmed. One landing field in reach, and I don't get to like it."` }]
            : [`It is almost gentle. When it is over, one landing field is in reach. The others have gone round the curve of the world.`] }
      ];
    }
  },

  // PRE: landfall_window | WRITES: landfall_site | DEATH: none
  // IMAGE: REUSE images/observation_reckon_2.jpg (people-free: empty bridge, cloud at the windows)
  landfall_ground: {
    image: "images/observation_reckon_2.jpg",
    text: () => {
      const edge = state.flags.landfall_pass === "edge";
      let t = `There is weather. Nobody had expected weather. It lies under you in one gray deck, lit by nothing except your own running lamps, and below it is the ice.\n\n`;
      if (edge) {
        t += `One place in reach will take a ship this size. It is a shelf of old rock, harder than the hull and colder than the vault needs. Nothing there will melt under you. Nothing there will melt for you, either.\n\n`;
        t += `Beyond it, over the curve, the instruments mark a basin with heat coming up through the ice. The shallow edge has already carried you past it.\n\n`;
        if (isAlive("amara")) t += `Amara watches the heat mark slide off the board. "Ah, well," she says, to it and not to you. "We'd have been grand together."\n\n`;
      } else {
        t += `Two places will take a ship this size.\n\n`;
        t += `The first is a basin over something warm. The ice there is thin, and there is heat coming up through it. Heat may mean water. It may mean that the floor is not a floor.\n\n`;
        t += `The second is a shelf of old rock, harder than the hull and colder than the vault needs. Nothing there will melt under you. Nothing there will melt for you, either.\n\n`;
        if (isAlive("amara")) t += `"Roots want the warm one," Amara says. "So do I, and I'll own that. A garden on that rock lives on our power till our power's gone."\n\n`;
      }
      if (isAlive("elias")) t += edge ? `"Rock," Elias says. "Good. It holds."\n\n` : `"Rock," Elias says. "It holds. The other might."\n\n`;
      if (isAlive("tomas")) t += edge ? `"Then somebody hauls ice from over the hill," Tomas says. "Say who, when you know. That's a person, not a plan."\n\n` : `"If it's the ice, somebody has to be first out onto it," Tomas says. "Say who, when you know. That's a person, not a plan."\n\n`;
      if (isAlive("sela")) t += `"The vault will be cold in either case," Sela says. "I am asked what a place means. It means that when they wake, someone can tell them why it was here."\n\n`;
      t += edge ? `The approach will take a night to line up.` : `The approach will take a night to line up, whichever it is.`;
      return t;
    },
    get choices() {
      if (state.flags.landfall_pass === "edge") return [
        { text: "The shelf. Line it up.", next: "landfall_night", flag: { landfall_site: "shelf" },
          reply: [`The running lights swing round to the rock. It gives back nothing at all, evenly, the way a thing does when it is solid.`] },
        { text: "The shelf. But dim the bridge first, and let everyone come up and see it.", next: "landfall_night", effects: { cohesion: 2 }, flag: { landfall_site: "shelf" },
          reply: [`They come up in twos and stand at the glass. Nobody calls it beautiful. Nobody leaves early.`] }
      ];
      return [
        { text: "The basin. Put us down near the heat.", next: "landfall_night", requires: { integrity: { min: 38 } }, effects: { integrity: -3 }, flag: { landfall_site: "basin" },
          reply: isAlive("mira") ? [{ who: "mira", text: `"Thin ice wants a slow ship, and slow is hard on the tanks," Mira says. "I'm venting two of them now. That's the price, and it's already paid."` }]
            : [`Thin ice wants a slow ship, and slow is hard on the hull. Two tanks are vented before the shift is out.`] },
        { text: "The shelf. Put us down on something that holds.", next: "landfall_night", flag: { landfall_site: "shelf" },
          reply: isAlive("amara") ? [{ who: "amara", text: `"The rock, so," Amara says. She does not argue it. She goes below to count grow lamps, and she counts them twice.` }]
            : [`The running lights swing round to the rock. It gives back nothing at all, evenly, the way a thing does when it is solid.`] }
      ];
    }
  },

  // PRE: landfall_ground | WRITES: landfall_night | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  landfall_night: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `The board calls it a hold: nine hours, descent at the end of them. Everyone else calls it the last night, and then stops, because nobody can say the last night of what.\n\n`;
      t += `The ship is loud with small work.\n\n`;
      if (isAlive("elias") && isAlive("mira")) t += `Elias is mending a glove. It is one of Mira's. Neither of them mentions it.\n\n`;
      else if (isAlive("elias")) t += `Elias has a torn glove on his knee and his kit closed beside it. He does not say whose it was.\n\n`;
      if (isAlive("vess")) t += `Vess is logging stars, by number, because tomorrow there will be cloud over them. "Six years of those," she says. "I know what they look like. I'm letting them see what I look like."\n\n`;
      if (isAlive("jiro")) t += `Jiro switches off the position display, looks at the dark glass for a count of ten, and switches it on again. "Just to see if I could," he says.\n\n`;
      if (isAlive("tomas")) t += `Tomas has scraped out one tray and is turning the empty box over in his hands, deciding which side is up.\n\n`;
      t += landfallPartners().length ? `There are nine hours. You know where you would be welcome.` : `There are nine hours. Nobody is asking you for any of them.`;
      return t;
    },
    get choices() {
      const names = { amara_tomas: "Amara and Tomas" };
      const opts = landfallPartners().map(who => ({
        text: `Spend it with ${names[who] || crewFirstName(who)}.`, next: "landfall_night_hour", tag: "private", flag: { landfall_night: who }
      }));
      if (nightAll()) opts.unshift({ text: "Don't choose. Spend it with all of them.", next: "landfall_night_hour", tag: "private", flag: { landfall_night: "all" } }); // SUN-FIRST-DATES-01
      const dead = [...new Set(state.dead)].map(crewFirstName);
      opts.push({ text: "Walk the ship end to end. Stop at the doors the dead used.", next: "landfall_threshold", flag: { landfall_night: "walk" },
        reply: [dead.length > 1 ? `You stop ${numberWord(dead.length)} times and say ${numberWord(dead.length)} names: ${dead.join(", ")}. The doors do not answer. You had not come for that.`
          : dead.length ? `You stop once and say one name: ${dead[0]}. The door does not answer. You had not come for that.`
          : `Every door you pass has somebody behind it. You had braced for the other thing, and it takes you a while to put it down.`] });
      opts.push({ text: "Take the watch, so that somebody else can sleep.", next: "landfall_threshold", effects: { cohesion: 1 }, flag: { landfall_night: "watch" },
        reply: isAlive("lena") ? [{ who: "lena", text: `Lena finds you there at the sixth hour and looks at your eyes one at a time. "Medically inadvisable," she says. She sets down something hot, and goes to bed.` }]
          : [`At the sixth hour somebody leaves something hot beside your hand, and is gone before you turn round.`] });
      return opts;
    }
  },

  // PRE: landfall_night with a living partner whose promise is not broken | WRITES: one private memory
  // DEATH: none | DEAD SPEECH/APPEARANCE: entry redirects unless the partner is living and aboard
  // IMAGE: nightPlate (src/scenes-128.js): the partner's own picture, or REUSE images/art_r2_empty_berths.jpg (people-free)
  landfall_night_hour: {
    get image() { return nightPlate("landfall", state.flags.landfall_night); },
    onEnter: () => {
      const who = state.flags.landfall_night;
      if (!landfallPartners().includes(who) && !nightAllHas(who)) return "landfall_threshold";
      remember(`Spent the last night before landing with ${who === "all" ? nightAllNames() : who === "amara_tomas" ? "Amara and Tomas" : crewFirstName(who)}.`);
    },
    text: () => nightAllHas(state.flags.landfall_night) ? nightAllText("landfall") : landfallPartners().includes(state.flags.landfall_night)
      ? LANDFALL_HOURS[state.flags.landfall_night].replace("She is not fast anymore.", state.flags.vess_intimate ? "She is not fast anymore." : "She is not fast.") : `The berth is empty. The descent bell is an hour off.`,
    choices: [
      { text: "Stay until the descent bell.", next: "landfall_threshold",
        reply: `The bell goes. Nobody in the berth moves for one whole minute, which is the longest you have been late for anything.` },
      { text: "Stay until they are asleep. Then go up and watch the clouds come.", next: "landfall_threshold",
        reply: `You are on the bridge when the first cloud closes over the glass. You still smell of someone else's skin. Nobody remarks on it.` }
    ]
  },

  // PRE: landfall_night or landfall_night_hour | WRITES: landfall_first | DEATH: none
  // IMAGE: REUSE images/abandoned_sealed.jpg (people-free: the welded 7-4 hatch, sparks)
  landfall_threshold: {
    image: "images/abandoned_sealed.jpg",
    text: () => {
      let t = state.flags.landfall_site === "basin"
        ? `The ice takes the ship the way mud takes a boot, slowly, and then it stops. Everyone waits for the second half of the sound. It does not come.\n\n`
        : `The rock does not give at all. The ship gives instead, along a line nobody had inspected, and then she is lying on something that is not moving.\n\n`;
      t += `The drive winds down. The floor stops humming. You had stopped hearing it, and now you can hear people breathe.\n\n`;
      if (isAlive("mira")) t += `"Drive secured," Mira says, and she keeps her hand on the plating a while longer, in case it changes its mind.\n\n`;
      t += `The only hatch on the ground side is in Section 7-4, and it has been welded shut for longer than anyone wants to work out. `;
      t += isAlive("elias") ? `Elias cuts it. He does not hurry the last ten centimeters. "On your word, Commander," he says.\n\n`
        : `The weld takes forty minutes to cut. When the torch goes out, everyone looks at you.\n\n`;
      t += `Outside there is no dawn, and there is not going to be one. The hand lamps reach thirty meters. After that it is a world.\n\n`;
      t += `Something goes through that hatch first. It does not have to be a person.`;
      return t;
    },
    get choices() {
      const opts = [];
      if (isAlive("sela")) opts.push({ text: "Let Sela's lamp go first.", next: "winter_first", alive: "sela", flag: { landfall_first: "lamp" } });
      opts.push({ text: "One name from the manifest. Noor.", next: "winter_first", flag: { landfall_first: "noor" } });
      if (state.dead.length) opts.push({ text: "The names of the dead, all of them, before anyone's boots.", next: "winter_first", flag: { landfall_first: "dead" } });
      opts.push({ text: "Nothing first. Open it, and let them walk.", next: "winter_first", flag: { landfall_first: "walk" } });
      return opts;
    }
  }
});
