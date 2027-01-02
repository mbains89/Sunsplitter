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
// Not Sela once you've painted over her circles: every ending says that she stopped looking round for you that day (call 4170).
const selaPaintedOut = () => state.flags.sun_doctrine === "scrubbed";
function landfallPartners() {
  const who = ["lena", "mira", "amara", "sela", "vess"].filter(key =>
    state.romance[key] && isAlive(key) && state.promises[key] !== "broken" && !(key === "sela" && selaPaintedOut()));
  if (state.romance.amara_tomas && !state.romance.amara && isAlive("amara") && isAlive("tomas") &&
      state.promises.amara !== "broken" && state.promises.tomas !== "broken") who.push("amara_tomas");
  return who;
}

const LANDFALL_HOURS = {
  lena: `Lena locks the medbay door. She has never done that while there was a patient list. "There isn't a list," she says. "I've checked twice. Take that off."

She isn't careful with you, and she'd like you not to be careful with her. She has you flat on your back on the good couch, with a knee on either side of you, before you've got your second boot off. She keeps two fingers on your pulse the whole way through. She says the number out loud, once, into your neck, when you're as far inside her as you can get. It's high, and she laughs, and you can feel the laugh go all the way down. After that neither of you counts anything.

Later on she lies with her ear on your chest, listening to it come down. "I charted myself to the end of the trip," says Lena. "I never put in a planet. I'd like that noted."

Then she says your name, the private one. "I want more of these," she says. "I know exactly what I'm asking for. I'm asking anyway."`,
  mira: `Mira turns off the lights in the bay, and then the monitors. Then she stands and looks at the little sensor that logs who's in the room, and she turns that off as well. "That's the first one I've ever shut down that wasn't broken," she says. She already has your collar undone.

She tells you what she wants, and in what order. You do the first thing on your knees, on the deck, with her back up against the drive housing and her suit round her ankles, and she keeps hold of the list for quite a long time. You can tell when she loses it. "I'll revise it," says Mira, with both her hands in your hair. "No. Keep going. I'll revise it later." The deck's humming up through the pair of you, and for once she isn't listening to it.

Afterward she takes your hand and puts it flat on the plates, next to hers.

"The drive stops tomorrow," she says. "I've slept on top of that noise since we left. I don't know what I'll do without it. I haven't any data." She thinks about that. "I'd like you to be there when I find out."`,
  amara: `The growing bay's down to its red lamps. Amara has spread a blanket between the second rack and the third, and hung her key on a hook where you can both see it.

"No confessing," she says. "You've none left that I haven't heard. Come here to me for nothing, for once."

She's loud, and she's laughing, and she won't hurry, and she won't let you hurry either. She gets you down on the blanket, and gets astride you, and takes her time over every inch of it. The leaves shake. By the morning somebody's going to be able to say which rack. When she comes she has your face in both her hands, and she looks at you the whole way through it, as if that was the part she'd come for.

"That's one I'm not writing down," she says afterward. There's soil on her shoulder, and she's in no hurry to see to it. "There's things you don't keep books on, love. I'd forgotten."`,
  sela: `Sela has lit the lamp, and she hasn't turned it down. It has gone past amber, and past yellow, and it's nearly white.

"There will be no sun tomorrow," she says. "There was none yesterday. I find that I would rather be warm with you than be right about it."

She undresses the way that she does everything, completely, and in order. This time she doesn't fold any of it. She asks you to look at her with the light full on, and you do, all of her, for as long as she likes. She's exact about where she wants your hands, and then your mouth, and she goes on being exact until she can't. The sound that she makes then isn't a word. She doesn't apologize for it.

The filter hums. The lamp burns down to yellow by itself.

"I had prepared a sentence," says Sela, with her face against your arm. "I do not need it. Please notice that as well."`,
  vess: `Vess asks what the procedure is, and then she interrupts it.

She isn't fast anymore. You ask her what she'd like, and she thinks about it, and you can watch her thinking. When she wants something she reaches out and takes it, and she doesn't look first to see if she's allowed. She'd like you underneath her. She'd like the light on. She keeps her eyes open the whole time. Halfway through she calls you Commander, and hears herself, and laughs out loud, a real one, with a crack down the middle, and she doesn't stop moving to do it.

"Dawnbreak log, personal," says Vess afterward, up at the ceiling, with your arm under her head. "Crew of two. Status."

She leaves it so long that you think she has gone to sleep.

"No," she says. "I'm not logging this one. I only log things that are over."`,
  amara_tomas: `It was Amara's idea, and it's Tomas's blanket, and it's the three of you in between the racks with the lamps down. Amara has been up a ladder first, and turned off the sprinklers.

"Are you both sure?" she says, and she waits until each of you has said so out loud. Tomas says it twice. Then he says grace over the whole arrangement, quite a short one, and Amara laughs so hard that he has to start again.

It's slow and warm, and nobody could call it graceful. Somebody gets an elbow in a seed tray. He has his mouth on her, and she has hers on you, and there's a good long while when you couldn't say whose hand is whose, and nobody asks you to.

Afterward they lie on either side of you, and you all listen to the water going round in the pipes.

"There'll be dirt tomorrow," Tomas says, into the dark. "It'll be frozen, and I expect that it'll be poison." He sounds like somebody describing a dinner. "Dirt," he says.`
};

registerScenes({

  // PRE: a hold order | WRITES: none on entry | DEATH: none
  // IMAGE: images/dark_planet.jpg (people-free)
  landfall_window: {
    image: "images/dark_planet.jpg",
    onEnter: () => { if (!landfallAhead()) return canYellowCircle() ? "circle_count" : lastScene(); },
    text: () => {
      let t = `Nothing happens on the way, and nobody has a word to say against it. Everybody who was breathing when you gave the order still is.\n\n`;
      t += state.flags.course_briefed || state.flags.position_certain
        ? `It's day one hundred eighty-one. The window's open, and it shuts on day one hundred eighty-four.\n\n`
        : `The window's open. It isn't going to stay open.\n\n`;
      t += `You can't see the planet. You can see where it is, because there aren't any stars there. At breakfast it's a hole about as big as a coin. By supper the hole has got an edge.\n\n`;
      if (state.flags.patch === "failed") t += `Deck 4 is still open, from the turn that got you here. The ring groans whenever the jets fire.\n\n`;
      if (isAlive("jiro")) t += `"There's one corridor, and we get one pass at it," says Jiro. "I can put us down the middle. That's where the braking's hardest, and we pick our ground. Or I can take the shallow edge. It's gentler, and the ground picks us. I've run it sixteen times. There isn't a third one."\n\n`;
      else if (isAlive("vess")) t += `${isRecovered("jiro") ? `Jiro's corridor is on the board, in his own figures. ` : ``}"Corridor's good," says Vess. "Middle brakes hard, and we pick our ground. Edge is easy, and the ground picks us. I've flown a ship alone. This one, I'd like some help. Say which."\n\n`;
      else t += `There isn't a navigator left aboard. The corridor's on the board all the same. Down the middle the braking's hardest, and you pick your ground. Along the shallow edge it's gentler, and the ground picks you.\n\n`;
      if (isAlive("mira")) t += `"The middle loads the frame past its last inspection," says Mira. "Or we throw the stores out in front of us, and let them do some of the braking. The drive doesn't mind what it throws. It won't know that some of it was supper."\n\n`;
      else t += `There's one other way to brake down the middle. You could throw the stores out in front of you, and spare the frame.\n\n`;
      if (isAlive("elias")) t += `Elias has already cleared the outer ring. "Strapped in or sealed in," he says. "Nobody stands."\n\n`;
      if (isAlive("lena")) t += `Lena's laying out slings by size. "It's the collarbones that go first," she says. "I've got eleven slings. I'd like to have eleven tonight."\n\n`;
      t += `You get one pass. They're waiting for you to say.`;
      return t;
    },
    get choices() {
      const mira = isAlive("mira"), jiro = isAlive("jiro");
      return [
        { text: "Down the middle. Let the frame take it.", next: "landfall_ground", requires: { integrity: { min: 40 } }, effects: { integrity: -5 }, flag: { landfall_pass: "centre" },
          reply: mira ? [`It takes six minutes. Somewhere aft the metal says one long word, and stops.`, { who: "mira", text: `"Four ribs have buckled," says Mira. "They're the four that I said. The keel's straight."` }]
            : [`It takes six minutes. Somewhere aft the metal says one long word, and stops. The keel's still straight.`] },
        { text: "Down the middle, and throw the stores out ahead of us.", next: "landfall_ground", requires: { supplies: { min: 8 } }, effects: { supplies: -8 }, flag: { landfall_pass: "stores" },
          reply: isAlive("tomas") ? [`The stores go out ahead of you in one bright line.`, { who: "tomas", text: `"I've counted that lot every week since I came aboard, and now I've counted it out," says Tomas. "It's the best use that anybody ever made of the paste."` }]
            : [`The stores go out ahead of you in one bright line. The frame doesn't make a sound.`] },
        { text: "The shallow edge. We land where it lets us.", next: "landfall_ground", flag: { landfall_pass: "edge" },
          reply: jiro ? [{ who: "jiro", text: `"Shallow edge," says Jiro. It's an hour before he says anything else. "We're through. There's one landing field that we can reach. I don't get to like it."` }]
            : [`It's nearly gentle. When it's over there's one landing field that you can reach. The others have gone round the back.`] }
      ];
    }
  },

  // PRE: landfall_window | WRITES: landfall_site | DEATH: none
  // IMAGE: REUSE images/bridge_in_cloud.jpg (people-free: empty bridge, cloud at the windows)
  landfall_ground: {
    image: "images/bridge_in_cloud.jpg",
    text: () => {
      const edge = state.flags.landfall_pass === "edge";
      const shelf = `a shelf of old rock, harder than the hull, and colder than the vault would like. Nothing there's going to melt under you. It isn't going to melt for you, either.\n\n`;
      let t = `There's weather. Nobody had thought of weather. It lies underneath you in one gray sheet, with nothing to light it but your own lamps, and under that there's the ice.\n\n`;
      if (edge) {
        t += `There's one place in reach that'll take a ship this size. It's ${shelf}`;
        t += `Past it, over the curve, there's a basin with heat coming up through the ice. The shallow edge has carried you by it already.\n\n`;
        if (isAlive("amara")) t += `Amara watches the warm patch slide off the end of the board. "Ah, well," she tells it. "We'd have been grand together."\n\n`;
      } else {
        t += `There are two places that'll take a ship this size.\n\n`;
        t += `The first is a basin, with something warm underneath it. The ice is thin there. Where there's heat there may be water. There may also not be a floor.\n\n`;
        t += `The second is ${shelf}`;
        if (isAlive("amara")) t += `"Roots want the warm one," says Amara. "So do I, and I'll own up to it. A garden on that rock lives on our power till our power's gone."\n\n`;
      }
      if (isAlive("elias")) t += edge ? `"Rock," says Elias. "Good. It holds."\n\n` : `"Rock," says Elias. "It holds. The other one might."\n\n`;
      if (isAlive("tomas")) t += edge ? `"Then somebody's going to be hauling ice from over the hill," says Tomas. "Say who, when you know, because it'll have to be a person."\n\n` : `"If it's the ice, somebody's got to be the first one out on it," says Tomas. "Say who, when you know, because it'll have to be a person."\n\n`;
      if (isAlive("sela")) t += `"The vault will be cold in either place," says Sela. "People ask me what a place means. I think it means that somebody can tell them, when they wake, why it was here."\n\n`;
      t += edge ? `It'll take a night to line up.` : `It'll take a night to line up, whichever it is.`;
      return t;
    },
    get choices() {
      const solid = `The lamps swing round to the rock. It doesn't do anything. It's what you want in a rock.`;
      if (state.flags.landfall_pass === "edge") return [
        { text: "The shelf. Line it up.", next: "landfall_night", flag: { landfall_site: "shelf" }, reply: [solid] },
        { text: "The shelf. But turn the bridge lights down first, and let everybody come up and see it.", next: "landfall_night", effects: { cohesion: 2 }, flag: { landfall_site: "shelf" },
          reply: [`They come up in twos, and stand at the glass. Nobody says that it's beautiful. Nobody goes down early, either.`] }
      ];
      return [
        { text: "The basin. Put us down where it's warm.", next: "landfall_night", requires: { integrity: { min: 38 } }, effects: { integrity: -3 }, flag: { landfall_site: "basin" },
          reply: isAlive("mira") ? [{ who: "mira", text: `"Thin ice wants a slow ship, and slow's hard on the tanks," says Mira. "I'm venting two of them now. That's the price. It's paid."` }]
            : [`Thin ice wants a slow ship, and slow's hard on the hull. Two of the tanks are vented before the shift's out.`] },
        { text: "The shelf. Put us down on something that holds.", next: "landfall_night", flag: { landfall_site: "shelf" },
          reply: isAlive("amara") ? [{ who: "amara", text: `"The rock, so," says Amara. She doesn't argue. She goes below to count the grow lamps, and she counts them twice.` }] : [solid] }
      ];
    }
  },

  // PRE: landfall_ground | WRITES: landfall_night | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  landfall_night: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `The board calls it a hold. It's nine hours, and at the end of them you go down. Everybody else calls it the last night, and then they stop, because they can't think of what.\n\n`;
      t += `The ship's full of small noises. People are mending things.\n\n`;
      if (isAlive("elias") && isAlive("mira")) t += `Elias is mending a glove. It's one of Mira's. Neither of them mentions it.\n\n`;
      else if (isAlive("elias")) t += `Elias has a torn glove on his knee, and his kit shut next to it. He doesn't say whose it was.\n\n`;
      if (isAlive("vess")) t += `Vess is logging stars, by number, because there'll be cloud over them tomorrow. "Had six years of those," she says. "I know what they look like. Thought I'd let them have a look at me."\n\n`;
      if (isAlive("jiro")) t += `Jiro turns off the position display, and looks at the dark glass while he counts to ten, and turns it on again. "I wanted to see if I could," he says.\n\n`;
      if (isAlive("tomas")) t += `Tomas has scraped out a growing tray, and he's walking about with the empty box, trying it against things. He wants it for the dirt.\n\n`;
      t += landfallPartners().length ? `There are nine hours. You know where you'd be welcome.` : `There are nine hours. Nobody's asking you for any of them.`;
      return t;
    },
    get choices() {
      const names = { amara_tomas: "Amara and Tomas" };
      const opts = landfallPartners().map(who => ({
        text: `Spend it with ${names[who] || crewFirstName(who)}.`, next: "landfall_night_hour", tag: "private", flag: { landfall_night: who }
      }));
      if (nightAll()) opts.unshift({ text: "Don't choose. Spend it with all of them.", next: "landfall_night_hour", tag: "private", flag: { landfall_night: "all" } }); // SUN-FIRST-DATES-01
      const dead = [...new Set(state.dead)].filter(who => !leftBehind(who)).map(crewFirstName); // whoever was left behind never had a door here
      opts.push({ text: "Walk the ship from end to end. Stop at the doors that the dead used.", next: "landfall_threshold", flag: { landfall_night: "walk" },
        reply: [dead.length > 1 ? `You stop ${numberWord(dead.length)} times, and say ${numberWord(dead.length)} names: ${dead.join(", ")}. Nobody comes to the door. You hadn't thought that they would.`
          : dead.length ? `You stop once, and say one name: ${dead[0]}. Nobody comes to the door. You hadn't thought that anybody would.`
          : `Every door that you pass has somebody behind it. You'd braced yourself for the other thing, and it takes you a while to put it down.`] });
      opts.push({ text: "Take the watch, so that somebody else can sleep.", next: "landfall_threshold", effects: { cohesion: 1 }, flag: { landfall_night: "watch" },
        reply: isAlive("lena") ? [{ who: "lena", text: `Lena finds you there in the sixth hour, and has a look at your eyes, one at a time. "Medically, I'm against it," she says. She puts something hot down next to you, and goes to bed.` }]
          : [`In the sixth hour somebody leaves something hot next to your hand. They've gone by the time you turn round.`] });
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
      ? LANDFALL_HOURS[state.flags.landfall_night].replace("She isn't fast anymore.", state.flags.vess_intimate ? "She isn't fast anymore." : "She isn't fast.") : `There's nobody in the bunk. It's an hour to the bell.`,
    get choices() { return [
      { text: "Stay until the bell.", next: "landfall_threshold",
        reply: `The bell goes. Nobody moves for a whole minute. It's the latest that you've ever been for anything.` },
      { text: "Stay until they're asleep. Then go up, and watch the cloud come.", next: "landfall_threshold",
        reply: `You're on the bridge when the first of the cloud shuts over the glass. You still smell of somebody else. Nobody mentions it.` },
      ...leadOffer("landfall_night_hour")
    ]; }
  },

  // PRE: landfall_night or landfall_night_hour | WRITES: landfall_first | DEATH: none
  // IMAGE: REUSE images/abandoned_sealed.jpg (people-free: the welded 7-4 hatch, sparks)
  landfall_threshold: {
    image: "images/abandoned_sealed.jpg",
    text: () => {
      let t = state.flags.landfall_site === "basin"
        ? `The ice takes the ship the way that mud takes a boot, slowly, and then it stops. Everybody waits for the other half of the noise. There isn't one.\n\n`
        : `The rock doesn't give at all. The ship gives instead, along a line that nobody ever inspected, and then she's lying on something that isn't moving.\n\n`;
      t += `The drive winds down. The floor stops humming. You'd stopped hearing it a long time ago, and now you can hear everybody breathing.\n\n`;
      if (isAlive("mira")) t += `"The drive's secured," says Mira. She keeps her hand on the plates for a while longer, in case it changes its mind.\n\n`;
      t += `The only hatch on the ground side is in Section 7-4, and it has been welded up for longer than anybody cares to work out. `;
      t += isAlive("elias") ? `Elias cuts it. He doesn't hurry the last bit. "On your word, Commander," he says.\n\n`
        : `It takes forty minutes to cut. When the torch goes out they all look at you.\n\n`;
      t += `There's no dawn out there, and there isn't going to be one. The hand lamps go about thirty meters. After that it's a world.\n\n`;
      t += `Something goes out of that hatch first. It needn't be a person.`;
      return t;
    },
    get choices() {
      const opts = [];
      if (isAlive("sela")) opts.push({ text: "Let Sela's lamp go first.", next: "winter_first", alive: "sela", flag: { landfall_first: "lamp" }, reply: [`Sela puts it down on the sill, and gives it a push with two fingers. It slides a long way. You can all see it, burning, and then you can all see what it's standing on.`] });
      opts.push({ text: `One name, off the manifest. ${FIRST_CHILD}.`, next: "winter_first", flag: { landfall_first: "noor" }, reply: [`You say it into the dark. "${FIRST_CHILD}." Nobody here has met her, and she hasn't been started yet. You say it again, a bit louder, so that it gets there. Then you all go down.`] });
      if (state.dead.length) opts.push({ text: "The names of the dead, all of them, before anybody's boots.", next: "winter_first", flag: { landfall_first: "dead" }, reply: [`You stand at the edge, and read the dead out to it: ${[...new Set(state.dead)].map(crewFirstName).join(", ")}. You leave a gap after ${new Set(state.dead).size > 1 ? "each one" : "it"}, about as long as it takes somebody to step past you. Then it's your turn.`] });
      opts.push({ text: "Nothing first. Open it, and let them walk.", next: "winter_first", flag: { landfall_first: "walk" }, reply: [`So they walk. Nobody says anything that anybody will want to put on a wall. Somebody says, "Mind, it's slippy."`] });
      return opts;
    }
  }
});
