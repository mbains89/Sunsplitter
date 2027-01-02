// Sunsplitter — scenes-165.js
// SUN-PLANET-YEAR-01: the end of the first month of the year on the ground. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_leave, year_month
// SPINE: year_after (src/scenes-164.js) → year_leave → year_month → lamps_list (src/scenes-166.js).
// PRECONDITIONS: flags.year is go. Any of the crew may be dead. yearSplit never names anybody who is.
// STATE WRITES: flags.year_split (go | wait | along) and flags.year_warm (who moved, as year_split has it), by choice. Nothing else, and no order here has an effect.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker and every name comes out of yearSplit, so each of them is alive.
// IMAGE: REUSE images/days_go_by.jpg.
// CHRONOLOGY: day seventy on the ground. Nobody has been born.
// ═════════════════════════════════════════════════════════════════

// Who is moving, most certain first. It's worked out from flags and from who is alive, so it's the same on both pages.
const YEAR_LEAN = { jiro: 6, vess: 5, elias: 4, amara: 3, tomas: 2, mira: 0, sela: -1, lena: -9 };
// Who moved, as the save holds it: always in the same order.
const yearWarmKey = warm => Object.keys(YEAR_LEAN).filter(who => warm.includes(who)).join("_");
function yearLeavers() {
  const f = state.flags, here = Object.keys(YEAR_LEAN).filter(isAlive);
  const walked = who => f.year_walk === who || (f.year_walk === "pair" && (who === "jiro" || who === "vess"));
  // Whoever has a child coming stays near the medbay.
  const score = who => YEAR_LEAN[who] - (who === childWho() ? 20 : 0) + (walked(who) ? 3 : 0) - (f.year_doc === who ? 4 : 0) - (f.year_raise === who ? 3 : 0)
    - (who === "elias" && isAlive("lena") && livesLove() ? 4 : 0);
  return here.sort((a, b) => score(b) - score(a)).slice(0, here.length > 5 ? 3 : here.length > 2 ? 2 : 1);
}
function yearLoves() { return doorPeople().filter(who => who !== "tomas" && isAlive(who)); }
// Who lives where after the button: { ship: [keys], warm: [keys], you: "ship" | "warm" }.
// before: as it was before everybody went to the other house (long_go, src/scenes-171.js).
function yearSplit(how = state.flags.year_split, before = false) {
  const going = yearLeavers(), all = Object.keys(YEAR_LEAN).filter(isAlive), f = state.flags;
  let warm = going;
  if (how === "wait") { warm = going.filter(who => !yearWill(who)); if (warm.length < 2) warm = [...warm, ...going.filter(who => !warm.includes(who))].slice(0, 2); } // nobody lives out there alone
  if (how === "along") {
    const extra = yearLoves().filter(who => !going.includes(who) && who !== "lena" && state.flags.year_doc !== who && yearWill(who));
    warm = [...going, ...extra];
    if (doorPeople().includes("tomas") && warm.includes("amara") && !warm.includes("tomas") && warm.length + 1 < all.length) warm.push("tomas"); // he goes where Amara goes
    while (all.length - warm.length < 2 && warm.length > going.length) warm = warm.slice(0, -1); // two of them have to stay with the vault
  }
  // Written down when they went, so that nobody changes houses because somebody has died since, or has come round to you.
  if (f.year_warm && how === f.year_split) warm = f.year_warm.split("_").filter(isAlive);
  const moved = state.flags.lamps_moved; // SUN-PLANET-YEAR-02: somebody took the sled, and stayed (src/scenes-168.js)
  if (all.includes(moved)) warm = warm.includes(moved) ? warm.filter(who => who !== moved) : [...warm, moved];
  const you = how === "along" ? "warm" : "ship";
  if (f.long_go === "all" && !before) return you === "ship" ? { ship: [], warm: all, you: "warm" } : { ship: all, warm: [], you: "ship" }; // SUN-PLANET-YEAR-03
  return { ship: all.filter(who => !warm.includes(who)), warm, you };
}

const yearNames = keys => whatRemainsJoinNames(keys);
const yearIs = keys => keys.length === 1 ? "is" : "are";
const yearWalked = who => state.flags.year_walk === who;

// [if they made the walk with you, if they didn't]
const YEAR_GO = {
  jiro: ["Nine kilometers. Eleven degrees in the rock. I had my glove on it for six minutes. I'm moving there, and I've packed.", "Nine kilometers. Eleven degrees in the rock. The ship loses heat every night, and the rock doesn't. I'm moving there. I've packed."],
  vess: ["Status: packed. I've stood on it, and my feet were warm. I've never lived anywhere that wasn't a ship. I'm going to.", "Status: packed. I was born on a ship, and I've lived on two. I'd like to try a place. I'm going to."],
  elias: ["I've seen it. One way in, rock on three sides, and it's warm. I'm going. I'm telling you so you can plan for it.", "One heater breaks here, and everybody's cold. Two houses is safer. I'm going. I'm telling you so you can plan for it."],
  amara: ["I had my hand on that rock, love, and I've thought about beans ever since. I'm off to grow some. I'm not asking you.", "Warm ground, love. Do you know how long I've been growing things in trays? I'm off. I'm not asking you."],
  tomas: ["I stood there, and I thought, this is where the table goes. So I'm going, and I wanted to tell you before supper.", "Somebody has to see that they eat over there, and it'll be me. I wanted to tell you before supper, not after."],
  mira: ["I measured it while we were there. It's level to four millimeters. The ship isn't, now. I'm going.", "The ship has moved once, and she'll move again. I can't sleep on her. I'm going. I ought to have told you on Monday."],
  sela: ["I have stood there, and it was warm, and I was happy. I am going to live there. I have thought about it properly.", "I have thought about it for nine days. I am going to live there. I am not asking, and I hope that is not rude."],
  lena: ["I'm going. I've felt that rock, and it's better for my hands than anything in my drawer.", "I'm going. It's warm, and I'm cold. That's the whole of the diagnosis."]
};
const YEAR_STAY = {
  mira: "I'm staying. She has rolled once, and I want to be here when she thinks about doing it again.",
  sela: "I am staying with the vault. Somebody ought to be there who knows all of their names.",
  lena: "I'm staying where my drawers are. They're right to go, though. Warm is good for people. Write that down.",
  tomas: "I'm staying. The stove's here. I'll send soup, and I want the pot back.",
  amara: "I'm staying, so. I've one bed in this world that's warm, and I'm not leaving it to you lot.",
  elias: "I'm staying. Somebody has to, and I've counted. It's me.",
  jiro: "I'm staying. I can give them the way there and the way back from here.",
  vess: "I'm staying. Somebody has to answer when they call. I'm good at that."
};
const YEAR_THANKS = {
  jiro: `Jiro writes down the time. "I had four answers ready, for if you said no," he says. "I didn't have one for this. Thank you."`,
  vess: `"Received," says Vess. Then she hugs you, very fast, and hits her head on your chin. "Sorry. Received."`,
  elias: `"Good," says Elias. He holds out his hand, and you shake it. "I'd have gone anyway. This is better."`,
  amara: `"Well, now I feel bad," says Amara. "I'd a whole speech. I was going to cry in the middle of it."`,
  tomas: `"You'll come on Sundays," says Tomas. "I'm not asking, either."`,
  mira: `"I'd allowed an hour for the argument," says Mira. "I'll use it to check the sled."`,
  sela: `"Thank you," says Sela. "I had prepared to be very firm. I am glad that I can stop."`,
  lena: `"Correct," says Lena. "I'll send you a list of what you're to eat."`
};
const YEAR_STILL = {
  jiro: `"I added it up again while you were talking," says Jiro. "It comes out the same. I'm going on Thursday."`,
  vess: `"No," says Vess. She looks surprised at how easily it came out. "Sorry. But no. I'm going."`,
  elias: `"No," says Elias. "You asked, and that was right. I'm still going."`,
  amara: `"Ah, don't ask me nicely, that's cheating," says Amara. "No, love. I'm going."`,
  tomas: `"I'd like to say yes," says Tomas, "and then I'd be cross with you until spring, and there isn't one. So, no."`,
  mira: `"No," says Mira. "I'd only lie awake and listen to the jacks."`,
  sela: `"No," says Sela. "I am sorry that it makes you sad. I am still going."`,
  lena: `"No," says Lena. "Next."`
};
const YEAR_YES = {
  jiro: `"Until day two hundred," says Jiro. "I'll write it on the wall." He goes to unpack.`,
  vess: `"Holding," says Vess. "Not canceled. Holding." She takes her bag back to her cabin, but she doesn't unpack it.`,
  elias: `"You're wrong," says Elias. "I'll stay till the winter's over." He picks up his bag.`,
  amara: `"Oh, for the love of God," says Amara. "Till the winter's out. And you can unpack the bag."`,
  tomas: `"Till the winter's over, then," says Tomas. "I hadn't told anybody, but I'd have missed the stove."`,
  mira: `"I can wait for one winter," says Mira. "I'll want that written down."`,
  sela: `"I will wait until the winter is over," says Sela. "Then I will not wait."`,
  lena: `"Fine," says Lena. "You need watching, anyway."`
};

registerScenes({

  // PRE: year_after | WRITES: year_split, by choice | DEATH: none | IMAGE: REUSE images/days_go_by.jpg
  year_leave: {
    image: "images/days_go_by.jpg",
    onEnter: () => { if (state.flags.year !== "go") return "ending_check"; },
    text: () => {
      const going = yearLeavers(), rest = Object.keys(YEAR_LEAN).filter(who => isAlive(who) && !going.includes(who));
      const loved = yearLoves().filter(who => going.includes(who)), stay = ["sela", "mira", "lena", "tomas", "amara", "elias", "jiro", "vess"].find(who => rest.includes(who));
      const out = [`On day seventy there ${going.length === 1 ? "is one bag" : `are ${going.length === 2 ? "two" : "three"} bags`} by the galley door. ${yearNames(going)} ${yearIs(going)} moving to the warm ground, nine kilometers off, for good. They want the sled, and a third of the vault.${state.flags.year_walk === "wait" ? ` Since the runner was mended the sled has been there and back twice. The rock's warm.` : ``}`];
      going.forEach(who => out.push(`${crewFirstName(who)}: ${YEAR_GO[who][yearWalked(who) ? 0 : 1]}`));
      if (loved.length) out.push(loved.length > 1 ? `${yearNames(loved)} told you last night, in the dark, so that you wouldn't hear it first in here. It hasn't helped much.`
        : `${yearNames(loved)} told you last night, in the dark, so that you wouldn't hear it first in here. It hasn't helped much. She's holding your sleeve under the table.`);
      else if (stay) out.push(`${crewFirstName(stay)}: ${YEAR_STAY[stay]}`);
      out.push(state.flags.year_lead === "you" ? `You decide things till the winter's over. Nobody has asked you to decide this. What do you say?` : `Nobody has asked you for leave to go. What do you say?`);
      return out.join("\n\n");
    },
    get choices() {
      const going = yearLeavers(), loves = yearLoves(), first = going[0];
      const at = yearSplit;
      const says = (from, who) => who ? [{ who, text: from[who] }] : [];
      const lovedGo = loves.filter(who => going.includes(who));
      const wait = at("wait"), kept = going.filter(who => !wait.warm.includes(who)), along = at("along");
      const come = doorPeople().filter(who => along.warm.includes(who)), left = doorPeople().filter(who => along.ship.includes(who));
      return [
        { text: "Help them load the sled. It's right, and they'd go anyway.", next: "year_month", flag: { year_split: "go", year_warm: yearWarmKey(at("go").warm) }, reply: [
          ...says(YEAR_THANKS, first),
          `It takes all day to load. Then you walk beside the sled as far as the end of the lamps, with a third of the vault under a blanket.`,
          lovedGo.length ? `${yearNames(lovedGo)} ${yearIs(lovedGo)} last through the hatch. "Nine kilometers," you say. It's all that you can think of. You get kissed for it, and then the hatch shuts.`
            : `That night you put out too many bowls. Nobody says anything. Somebody puts ${going.length === 1 ? "one" : "them"} back.` ] },
        { text: "Ask them to wait. The ship's short of hands till the winter's over.", next: "year_month", flag: { year_split: "wait", year_warm: yearWarmKey(at("wait").warm) }, reply: [
          ...says(YEAR_STILL, wait.warm[0]), ...says(YEAR_YES, kept[0]),
          kept.length ? `So ${yearNames(wait.warm)} ${wait.warm.length === 1 ? "goes" : "go"}, and ${yearNames(kept)} ${kept.length === 1 ? "stays" : "stay"} till the winter's over. The vault stays whole for now.`
            : `Nobody stays. You did ask, and they did listen. The vault stays whole for now, and they take the sled.` ] },
        { text: "Say that you're coming too. You want to live on warm ground.", next: "year_month", flag: { year_split: "along", year_warm: yearWarmKey(at("along").warm) }, reply: [
          `Nobody speaks. Then somebody gets up, and fetches another bag, and puts it down by the door with the rest.`,
          come.length || left.length ? `${come.length ? `${yearNames(come)} ${yearIs(come)} going where you're going.${come.includes(childWho()) ? ` ${crewFirstName(childWho())} rides on the sled, because of the baby.` : ``}` : ""}${come.length && left.length ? " " : ""}${left.length ? `${yearNames(left)} ${yearIs(left)} staying on the ship. You've promised to walk over as soon as you can. It's nine kilometers, and you'll do it.` : ""}`
            : `"Well, I'm not carrying your boots," somebody says. That seems to settle it.`,
          along.ship.length ? `${yearNames(along.ship)} ${along.ship.length === 1 ? "comes" : "come"} out as far as the end of the lamps to see you go. When you look back there's still a light there.` : `You leave one lamp on in the hatch.` ] }
      ];
    }
  },

  // PRE: year_leave | WRITES: none | DEATH: none | IMAGE: REUSE images/days_go_by.jpg
  year_month: {
    image: "images/days_go_by.jpg",
    onEnter: () => { if (state.flags.year !== "go") return "ending_check"; },
    text: () => yearMonthText(),
    choices: [{ text: "Put out the lamp. That's the first month.", next: "lamps_list" }]
  }
});

// Whoever put their bag down again because you asked them to.
const yearKept = () => { const { warm } = yearSplit("wait"); return yearLeavers().filter(who => !warm.includes(who)); };
// Whose lamp it is, nine kilometers off.
const YEAR_LAMP = {
  jiro: `That's Jiro. He's exactly on time.`, vess: `That's Vess. She forgets to stop.`, elias: `That's Elias. He won't go in until you do.`, amara: `Then it goes round in a circle. That's Amara, and it's probably rude.`,
  mira: `That's Mira. It pulls to the left.`, sela: `That's Sela. She holds it still until yours has gone.`, tomas: `That's Tomas. He'll want to know tomorrow if you've eaten.`, lena: `That's Lena. She's only checking that you're upright.`
};
function yearMonthText() {
  const f = state.flags, { ship, warm, you } = yearSplit(), out = [], alive = who => !!YEAR_GO[who] && isAlive(who);
  const live = (keys, mine) => mine ? (keys.length ? `You live there with ${yearNames(keys)}` : `You live there by yourself`) : `${yearNames(keys)} ${keys.length === 1 ? "lives" : "live"} there`;
  out.push(`That's the first month. There are two lamps on this world now, nine kilometers apart. One is on the ship. ${ship.length || you === "ship" ? `${live(ship, you === "ship")}.` : `Nobody lives there, and somebody walks over to look at the vault.`} The other is on the warm ground. ${live(warm, you === "warm")}.`);

  const how = [];
  how.push({ table: `Things get decided at supper, by everybody, and supper takes longer.`, you: `You still decide things, until the winter's over. People have started to count the days.`, own: `Everybody runs their own work. When they want a hand, they ask for it.` }[f.year_lead]);
  how.push({ go: `You helped to load the sled, and a third of the vault sleeps on warm rock.`, wait: yearKept().length ? `You asked people to wait. ${yearNames(yearKept())} ${yearIs(yearKept())} still here because you asked.` : `You asked people to wait, and they went.`, along: `You moved off the ship, with one bag, and a third of the vault came with you.` }[f.year_split]);
  out.push(how.filter(Boolean).join(" "));

  const walk = [];
  if (alive(f.year_walk)) walk.push(`You walked to the warm ground with ${crewFirstName(f.year_walk)}, and you both felt the heat in the rock.`);
  if (alive(f.year_walk)) walk.push({ say: `Out on the ice you said that you'd been wrong, and it's been easier to sit at a table together since.`, stand: `Out on the ice you said that you'd do the same again. ${iceLost() ? `${crewFirstName(f.year_walk)} hasn't forgiven you, and has stopped asking.` : `Nobody told you that you were wrong.`}`, ask: `Out on the ice you asked, and then you listened. You know some things now that aren't in the log.` }[f.year_ice]);
  if (walk.filter(Boolean).length) out.push(walk.filter(Boolean).join(" "));

  const care = [], doc = f.year_doc;
  if (isAlive("lena")) { if (doc === "you") care.push(`Lena is teaching you to be the doctor. She says that you hold a needle like a spoon.`); else if (alive(doc) && doc !== "lena") care.push(`Lena is teaching ${crewFirstName(doc)} to be the doctor${ship.includes("lena") !== ship.includes(doc) ? `, by radio, and loudly` : ``}.`); }
  else if (doc === "you") care.push(`You're the doctor now, out of Lena's cards. So far it's been stitches.`);
  else if (alive(doc)) care.push(`${crewFirstName(doc)} is the doctor now, out of Lena's cards. So far it's been stitches.`);
  const begun = ["noor", "asked"].includes(f.winter_cradle);
  if (alive(f.year_raise)) care.push(begun ? `${crewFirstName(f.year_raise)} is going to raise ${FIRST_CHILD}, and has started to tell people to keep the noise down.` : `When ${FIRST_CHILD} is begun, ${crewFirstName(f.year_raise)} is going to raise her.`);
  else if (f.year_raise === "all") care.push(`Everybody's name is in the book next to ${FIRST_CHILD}'s. Whoever's nearest will get up in the night.`);
  else if (f.year_raise === "later") care.push(`The line in the book next to ${FIRST_CHILD}'s name is still empty. ${begun ? `There are months yet.` : `There's no hurry.`}`);
  if (care.length) out.push(care.join(" "));

  const had = housePair().length ? housePair() : [houseGuest()].filter(who => who && yearWill(who)), gone = had.length && had.every(who => warm.includes(who)) ? yearNames(had) : "";
  const built = [{ one: `The first house has one room, and it's never cold.`, two: `The first house has two rooms and a door between them, and the door gets used.`, give: gone ? `${gone} had the first house for twelve days. Somebody else sleeps in it now.` : `You gave the first house away. There's a light in it most nights.`, none: `Nobody lives in the first house. It's got a lamp and somewhere to sit, and there's usually somebody in there.` }[f.year_house],
    { with: `When the ship rolled you went under her with the jack. She has moved two millimeters since.`, rope: `When the ship rolled you held the rope, and ${crewFirstName(rollWho())} came back in on the end of it.`, stop: f.year_lead === "you" ? `When the ship rolled you told ${crewFirstName(rollWho())} to stay in, and the wall was lost.` : `When the ship rolled you told ${crewFirstName(rollWho())} to stay in. ${crewFirstName(rollWho())} went anyway, and saved the wall.` }[f.year_roll]].filter(Boolean);
  if (built.length) out.push(built.join(" "));

  const lamp = yearHere().find(who => (you === "ship" ? warm : ship).includes(who));
  const far = doorPeople().filter(who => (you === "ship" ? warm : ship).includes(who));
  out.push(far.length ? `At twenty-two hundred you go out and hold up your lamp. Nine kilometers off a small light goes up, and down, and up again. ${far.length > 1 ? `That's ${yearNames(far)}.` : YEAR_LAMP[far[0]]} You stay out until your feet hurt.`
    : `At twenty-two hundred somebody at each house goes out and holds up a lamp. Tonight it's your turn. Nine kilometers off a small light goes up, and down, and up again.${lamp ? ` ${YEAR_LAMP[lamp]}` : ``}`);
  return out.join("\n\n");
}
