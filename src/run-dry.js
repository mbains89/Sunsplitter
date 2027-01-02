// Sunsplitter — run-dry.js
// SUN-RUN-DRY-01: a ship with no hull left, or no food, is in trouble. Each has one crisis a run, when its number is at 10 or less.
//   SEEN COMING  at 20 or less somebody says so, with what happens at 10; and an order that would take it there says so on its button, in red.
//   FROM YOU     the crisis says which of your own orders spent the most of it (DRY_CAUSES, read from the run's flags).
//   THE CREW     the best way out is the one that only they can give, and it works if at least half of them trust you (dryEnough). It can always be tried.
//                When too few of them do, it isn't enough, the button says so, and something is lost for good. Nobody ever dies of either.
//   A WAY OUT    trying it costs nothing that the ship hasn't got, so nobody is ever stuck. The other two cost the vault, or the other number.
// Only in a run that plays by the big orders. In any other, and in a save that had one of them already, src/scenes-104.js stands as it was.

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: dry_hull, dry_food
// SPINE: owed scenes of laterHandoff (src/scenes-77.js), in the place of hull_spent and stores_bare. Every answer goes to later_back.
// PRECONDITIONS: integrity (dry_hull) or supplies (dry_food) at 10 or less, two people or more, not once hull_end or stores_end is written.
// STATE WRITES: hull_end ("held" | "torn" | "jacket" | "severed") and stores_end ("asked" | "hungry" | "gel" | "half" | "cabinet"), by choice; dry_told (which of
//   the two has been said out loud: "hull", "food", "hull-food", "food-hull"); declared integrity, cohesion, supplies and embryos.
// READ BY: What Remains (bareShipEndingLine), the supper (bareSupperLine), and what they make of you (OPINION_REASONS).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every name comes out of opinionCrew(), and every line is gated by isAlive.
// IMAGE: REUSE of people-free plates, images/ship_exterior_2.jpg and images/galley.jpg.
// ═════════════════════════════════════════════════════════════════

const DRY = {
  hull: { stat: "integrity", end: "hull_end", scene: "dry_hull", fate: "The hull gives way" },
  food: { stat: "supplies", end: "stores_end", scene: "dry_food", fate: "The food runs out" }
};
const DRY_AT = 10, DRY_WARNS_AT = 20;
const DRY_PLACES = [...BARE_CORRIDORS, "aftermath_seal", "sun_payoff"]; // the last two: after the alarms, and before the last order
const DRY_TOLD_IN = [...BARE_CORRIDORS, "rooms_plan", "vault_sacrifice", "course_open", "vess_signal", "breath_hub", "custody_hub", "faction_split"]; // where there's time to say so
const dryOpen = kind => bigRun() && !state.flags[DRY[kind].end] && !nearlyAlone();
for (const kind in DRY) LATER_SCENES[DRY[kind].scene] = { due: id => DRY_PLACES.includes(id) && dryOpen(kind) && state[DRY[kind].stat] <= DRY_AT && dryToldOf().includes(kind) }; // never without a warning: that comes first
for (const old of ["stores_bare", "hull_spent"]) { const { due } = LATER_SCENES[old]; LATER_SCENES[old].due = id => !bigRun() && due(id); }

// ─── Seen coming ───

const dryToldOf = () => flagList("dry_told");
function dryWarning(kind) {
  if (state[DRY[kind].stat] <= DRY_AT) return dryHere(kind); // one order took it from over twenty to under ten
  const says = kind === "hull" ? { mira: `Mira: We're down to the last good plates. If the hull gets to ten, the aft hold comes off the back of the ship.`, elias: `Elias: The hull's nearly gone. At ten percent we lose the aft hold.` }
    : { tomas: `Tomas: I do the sums for the food every night, and they've started to frighten me. If the stores get to ten, there's no supper, for anybody.`, elias: `Elias: The stores are nearly gone. At ten percent there's no supper. I've counted twice.` };
  const who = Object.keys(says).find(isAlive);
  return says[who] || (kind === "hull" ? `Somebody has written on the board: AT TEN PERCENT WE LOSE THE AFT HOLD.` : `Somebody has written on the slate: AT TEN PERCENT THERE'S NO SUPPER.`);
}
function dryHere(kind) {
  const says = kind === "hull" ? { mira: `Mira: We're past the last good plates. The aft hold is going to come off the back of the ship, and it won't be long.`, elias: `Elias: The hull's as good as gone. We're going to lose the aft hold.` }
    : { tomas: `Tomas: I've done the sums for the food again. There's going to be no supper soon, for anybody.`, elias: `Elias: The stores are as good as gone. I've been along every shelf with a lamp. Soon there's no supper.` };
  const who = Object.keys(says).find(isAlive);
  return says[who] || (kind === "hull" ? `Somebody has written on the board: WE ARE GOING TO LOSE THE AFT HOLD.` : `Somebody has written on the slate: SOON THERE'S NO SUPPER.`);
}
// A scene's text with the warning in it, the first time that somebody has to give one. `resumed`: the same screen again.
let dryWarned = ""; // the warning on this screen. Free time shows one paragraph of its scene, and then it's this one (src/free-time.js)
function dryText(id, raw, resumed) {
  dryWarned = "";
  if (!resumed) delete state.flags.dry_now;
  if (!DRY_TOLD_IN.includes(id)) return raw;
  const now = state.flags.dry_now; // after Continue: the one that stood on this screen, if it's still true, or none
  if (resumed) return now && (!AHEAD[now] || AHEAD[now].due(id)) ? beforeQuestion(raw, dryWarned = AHEAD[now] ? AHEAD[now].says() : dryWarning(now)) : raw;
  const told = dryToldOf(), kind = Object.keys(DRY).find(key => dryOpen(key) && state[DRY[key].stat] <= DRY_WARNS_AT && !told.includes(key));
  if (!kind) return aheadText(id, raw);
  Object.assign(state.flags, { dry_told: [...told, kind].join("-"), dry_now: kind });
  return beforeQuestion(raw, dryWarned = dryWarning(kind));
}
// SUN-FAIR-NUMBERS-01: things that only the end of a run used to tell you, said once each while there's time to mend them, and never on a screen
// that warns of the hull or the food. "crew": under CREW_SPLITS they end as two crews. "land": the vault was kept, and the ship or the crew isn't fit to land.
const CREW_SPLITS = 30, CREW_SPLITS_TOLD = 25;
const keptVault = () => ["future", "behind", "split"].includes(state.flags.vault_sacrifice) && state.flags.crisis !== "vent" && state.survivors >= 6 && state.embryos >= LANDING_VAULT;
// What the ship has to have on the day: what the landing asks for, and what the order itself will take (holdOrder, src/scenes-28.js).
const landingNeeds = stat => LANDING_TAKES[stat] + holdOrder().cost[stat];
const AHEAD = {
  crew: { due: () => state.cohesion <= CREW_SPLITS_TOLD && visibleLivingCrewCount() > 3, says: () =>
    isAlive("elias") ? `Elias: They do what you tell them, Commander. They stop talking when you come in. Do something for them soon, or by the end it's two crews, and I've only got one roster.`
      : isAlive("amara") ? `Amara: The table goes quiet when I sit down, love, because I still talk to you. Do something for them soon, or there'll be two crews on this ship.`
        : `Somebody has written on the board: DO SOMETHING FOR US SOON, OR WE'LL DO IT WITHOUT YOU.` },
  land: { due: id => id !== "vault_sacrifice" && keptVault() && (state.integrity < landingNeeds("integrity") || state.cohesion < landingNeeds("cohesion")), says: () => {
    const hullAt = landingNeeds("integrity"), crewAt = landingNeeds("cohesion");
    const hull = state.integrity < hullAt && [`the hull at ${numberWord(hullAt)}`, `it's at ${numberWord(state.integrity)}`], them = state.cohesion < crewAt && [`the crew at ${numberWord(crewAt)}`, `they're at ${numberWord(state.cohesion)}`];
    const needs = [hull, them].filter(Boolean), take = needs.map(n => n[0]).join(" and "), have = needs.length > 1 ? `we've got ${numberWord(state.integrity)} and ${numberWord(state.cohesion)}` : needs[0][1];
    return isAlive("mira") ? `Mira: We kept ${state.flags.vault_sacrifice === "split" ? "enough of " : ""}the vault, so we could still land on that planet. Not like this. I'd need ${take}, and ${have}.`
      : isAlive("jiro") && isRecovered("jiro") ? `Jiro: We kept ${state.flags.vault_sacrifice === "split" ? "enough of " : ""}the vault, so there's still a landing in this. It needs ${take}, and ${have}.`
        : `Somebody has written on the board, under the planet: TO LAND, HULL ${hullAt}, CREW ${crewAt}. WE HAVE ${state.integrity} AND ${state.cohesion}.`;
  } },
  // The embryos never come back, so it's said while one more order like the last would be too many (call 4172). Not in a run that can't land anyway.
  vault: { due: id => id !== "vault_sacrifice" && state.embryos <= LANDING_VAULT + 12 && state.flags.crisis !== "vent" && state.flags.vault_sacrifice !== "living" && state.survivors >= 6, says: () => {
    const has = numberWord(state.embryos), asks = numberWord(LANDING_VAULT), late = state.embryos < LANDING_VAULT, who = isAlive("mira") ? "Mira" : isAlive("jiro") && isRecovered("jiro") ? "Jiro" : "";
    return !who ? `Somebody has written on the vault door: TO LAND, ${LANDING_VAULT}. WE HAVE ${state.embryos}. ${late ? "WE CAN NEVER LAND NOW." : "UNDER THAT, WE NEVER LAND."}`
      : late ? `${who}: The vault's at ${has}. Starting a town takes ${asks}. We can never land now.` : `${who}: The vault's at ${has}. Starting a town takes ${asks}. If we lose many more of them, we can never land.`;
  } }
};
function aheadText(id, raw) {
  if (!bigRun()) return raw;
  const told = flagList("told_ahead"), key = Object.keys(AHEAD).find(one => AHEAD[one].due(id) && !told.includes(one));
  if (!key) return raw;
  Object.assign(state.flags, { told_ahead: [...told, key].join("-"), dry_now: key });
  return beforeQuestion(raw, dryWarned = AHEAD[key].says());
}
// The same two in the menu of the number (statPanelHtml, src/top-bar.js).
function aheadRule(stat) {
  if (!bigRun()) return "";
  return (stat === "cohesion" && state.cohesion < 45 && visibleLivingCrewCount() > 3 ? ` Under ${CREW_SPLITS}% at the end, they split up.` : "") + (LANDING_TAKES[stat] && keptVault() ? ` To land, it has to be ${landingNeeds(stat)}% or more.${stat === "integrity" && holdOrder().deck4 && state.flags.patch !== "aborted" ? ` Turning for the planet will take ${holdOrder().cost.integrity}% first, because Deck 4 was never mended properly, and the landing needs the other ${LANDING_TAKES.integrity}%.` : ""}` : "");
}
// The rule, in the menu of the number itself (statPanelHtml, src/top-bar.js).
function dryRule(stat) {
  const kind = Object.keys(DRY).find(key => DRY[key].stat === stat);
  return !kind || !dryOpen(kind) ? "" : kind === "hull" ? ` At ${DRY_AT}% the aft hold comes off the ship.` : ` At ${DRY_AT}% there's no supper.`;
}
// Under an order that would bring one of them on, in red (formatFateHtml, src/who-dies.js). Not once there's no place left for it to come.
function dryFate(choice) {
  const lost = { torn: "We lose the hold", hungry: "People go hungry" }[(choice.flag || {}).hull_end || (choice.flag || {}).stores_end];
  if (lost) return lost; // the crew's own way, when too few of them trust you
  if (state.flags.sun_doctrine || state.scene === "final_choice" || state.scene === "sun_payoff" || state.flags.later_next === "sun_payoff") return ""; // later_back goes straight there, and asks for nothing more
  const kind = Object.keys(DRY).find(key => { const has = state[DRY[key].stat], by = (choice.effects || {})[DRY[key].stat] || 0; return dryOpen(key) && by < 0 && has > DRY_AT && has + by <= DRY_AT; });
  return kind ? DRY[kind].fate : "";
}

// ─── From you ───

// [flag, answer, what it took, what you did]. The numbers are those of BIG_NUMBERS, and the two that took the most are said.
const DRY_CAUSES = {
  hull: [["crisis", "cut", 14, "cut the lower ring open to get people out"], ["vault_sacrifice", "behind", 14, "let the ring freeze, and moved everybody in behind the vault"], ["hydro", "full", 10, "took power from the ship to light the growing bay"], ["crisis", "self", 8, "went in through the lower ring yourself"],
    ["power", "burn", 8, "used up the drive's spare parts"], ["coolant", "medical", 8, "gave the coolant to the medbay, and not to the pump"], ["feedstock", "food", 8, "made food out of what could have sealed the hull"],
    ["power", "risk", 6, "ran the power on a repair that wasn't safe"], ["priority", "sleep", 6, "let everybody sleep, and let the hull wait"], ["signal", "chase", 4, "turned the ship round for a voice on the radio"], ["vault_sacrifice", "future", 4, "kept the vault running, and let the rest of the ship freeze"]],
  food: [["crisis", "lent", 12, "spent the stores on getting two people out of the lower ring"], ["signal", "light", 10, "left a week of food out there for a voice on the radio"], ["rourke", "tried", 10, "spent a shelf of medicine on Rourke"], ["vault_sacrifice", "behind", 10, "let the stores in the ring freeze"], ["stores", "ignore", 8, "let people keep what was in their lockers"], ["power", "burn", 8, "used up the spare parts to keep the lights on"], ["coolant", "split", 8, "paid to cool the pump and the medbay both"],
    ["feedstock", "seal", 8, "sealed the hull with what could have been food"], ["crisis", "self", 8, "used up the stores getting people out of the lower ring"], ["priority", "repairs", 6, "put the repairs first"], ["vault_sacrifice", "future", 4, "kept the vault warm, and let the rest of the ship go short"]]
};
// Not when the crew carried the price of it for you (src/ask-the-crew.js): that order took nothing. The Backlog has which of the two it was.
function dryCarried(flag, answer) {
  return Object.entries(ASK_THE_CREW).some(([id, ask]) => ask.as({ flag: { [flag]: answer } }) && runBacklog.entries.some(entry => entry.s === id && entry.c === ask.text));
}
function dryCause(kind) {
  const [first, second] = DRY_CAUSES[kind].filter(([flag, answer]) => state.flags[flag] === answer && !dryCarried(flag, answer));
  return first ? `\n\nSome of this is your doing. You ${first[3]}${second ? `, and you ${second[3]}` : ``}.` : "";
}
// SUN-WORN-SHIP-01: the two endings where the crew stays together come whatever the hull is, so they say what it's like to live on what is left, and which order
// it went on. The lower ring and the vault aren't in it, because the endings tell those already. Under 22 (hullWorn), as before.
const WORN_THIN = 15, WORN_OUT = 8;
function wornShipLine() {
  const at = state.integrity, again = state.flags.round === "2";
  if (at >= WORN_THIN) return `${hullSaid()} There are doors that stay shut for good now, and you've all moved in closer.`;
  const life = at >= WORN_OUT ? again ? `Every month or so you shut another door for good. People hang the number off it on a wall in the galley.` : `Every month or so you shut another door for good, and whoever lived behind it moves in with somebody else.`
    : again ? `At night it creaks from one end to the other. People have learned to sleep through that, and to wake up when it stops.` : `You all sleep along one corridor now, and somebody always stays up to listen to the walls.`;
  const cause = DRY_CAUSES.hull.find(([flag, answer]) => !["crisis", "vault_sacrifice"].includes(flag) && state.flags[flag] === answer && !dryCarried(flag, answer));
  return `${hullSaid()} ${life}${cause ? ` Part of that was you: you ${cause[3]}.` : ``}`;
}

// ─── The crew ───

const dryTrusting = () => opinionCrew().filter(trustsYou).sort((a, b) => opinionScore(b) - opinionScore(a));
const dryEnough = () => dryTrusting().length * 2 >= opinionCrew().length;
// Who would, and whether that's enough of you; `away` is where whoever is wary of you has got to.
function dryWho(would, tooFew, away) {
  const yes = dryTrusting(), no = refusers();
  return `${yes.length ? `${namesOf(yes)} would ${would}. ${dryEnough() ? "That's enough." : tooFew}` : `Nobody would ${would}.`}${no.length ? ` ${namesOf(no)} ${no.length > 1 ? "are" : "is"} ${away}` : ``}`;
}
// What one of them says when it's over: whoever trusts you most, and somebody else in the other crisis.
function drySays(lines, not) { const yes = dryTrusting(), who = yes.find(key => key !== not) || yes[0]; return who ? [{ who, text: lines[who] }] : []; }
const HELD_SAYS = {
  lena: `Lena: Show me your hands. All of you, in a line. Commander, you're first, because you'll tell me that you're fine.`,
  elias: `Elias: It held. I've logged everybody who was here. You're on the same line as the rest of us.`,
  mira: `Mira: I gave it four hours. It did six. I don't know why yet. Nobody touch it.`,
  tomas: `Tomas: I've never stood that close to so many people for so long without somebody starting a song. Is there anything to eat?`,
  amara: `Amara: I can't open my hands, love. Somebody put a cup in them, will you?`,
  jiro: `Jiro: Six hours and eleven minutes. I was counting out loud, and somebody asked me to stop. I think that it was you.`,
  sela: `Sela: I said every name aboard while I held it. I went round four times. Yours is one of them.`,
  vess: `Vess: Log, 0600. One ship. All of it still attached.`
};
const GAVE_SAYS = {
  lena: `Lena: Chocolate. I told everybody that we'd run out. I lied.`,
  elias: `Elias: It's food for one person, for nine days. So that's supper.`,
  mira: `Mira: It's 1.4 kilos of raisins. I was keeping them for the day that something stayed mended.`,
  tomas: `Tomas: I've put a spoonful by at every supper since I came aboard. I never knew who it was for, and now I do.`,
  amara: `Amara: Two jars of honey, love. I want the jars back.`,
  jiro: `Jiro: There are eleven biscuits. I said twelve. I'd sooner you heard it from me.`,
  sela: `Sela: It is a bag of dried apple. I ought to have said so before today.`,
  vess: `Vess: One tin of pears, from Dawnbreak. Best before a date that I'm not going to read out.`
};

// What somebody makes of it afterward (OPINION_REASONS, src/opinions.js).
const everybody = by => Object.fromEntries(Object.keys(START_TRUST).map(who => [who, by]));
OPINION_REASONS.push(
  [f => f.hull_end === "held", { mira: 6, vess: 6 }, "You held the frame with them all night."],
  [f => f.hull_end === "jacket" && f.orders === "big", { mira: 6, sela: -4 }, "You took a wall off the vault to mend the ship."],
  [f => f.hull_end === "severed", { elias: 6, tomas: -4 }, "You cut the aft hold off, with people's things in it."],
  [f => f.hull_end === "torn", everybody(-8), "You lost the aft hold, and people's things with it."],
  [f => f.stores_end === "asked", { amara: 6, tomas: 6 }, "You asked people for food, and you didn't search them."],
  [f => f.stores_end === "gel" && f.orders === "big", { lena: 6, sela: -4 }, "You gave the children's food to the crew."],
  [f => f.stores_end === "half", { tomas: 6, mira: -4 }, "You let people rest until there was food."],
  [f => f.stores_end === "hungry", everybody(-8), "You let people go hungry."]
);

registerScenes({

  // PRE: integrity 10 or less, a run with big orders, two people or more | WRITES: hull_end by choice | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  dry_hull: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      const says = isAlive("mira") ? "mira" : isAlive("elias") ? "elias" : "";
      return `The floor moves, and you wake up. All down the spine there's a noise like somebody tearing a sheet, very slowly.

${says ? `${crewFirstName(says)}: Frame nine has cracked. By morning the aft hold comes off the back of the ship, with everything that's in it.` : `The board says it in two lines. FRAME NINE IS CRACKED. AFT HOLD LOST BY MORNING.`}${dryCause("hull")}

You could hold the frame by hand until it's mended, if at least half of the crew would stay in there on your word. ${dryWho("stay", "That isn't enough to hold it.", "over by the hatch, and won't look at you.")}

${says ? `${crewFirstName(says)}: So it's hands, or a wall off the vault, or we cut the hold off first. Which?` : `It's hands, or a wall off the vault, or you cut the hold off first. Which is it?`}`;
    },
    asks: () => [whyNotAsk()].filter(Boolean),
    get choices() {
      const enough = dryEnough(), no = refusers(), away = no.length ? `${namesOf(no)} ${no.length > 1 ? "come" : "comes"} out to look at it, and then at you.` : `Everybody comes out to look at it. Nobody looks at you.`;
      return [
        enough ? { text: "Hold the frame together. All night.", next: "later_back", effects: { integrity: 14, ...whatThereIs({ supplies: 4 }) }, flag: { hull_end: "held" },
          reply: [`You take it in turns, an hour each on the jacks. At four it gets very loud, and nobody lets go. By six it's mended.`, ...drySays(HELD_SAYS)] }
          : { text: "Try to hold it. There are too few of you.", next: "later_back", effects: { integrity: 2, ...whatThereIs({ cohesion: 10, supplies: 10 }) }, flag: { hull_end: "torn" },
            reply: [`You can't hold a frame with that many hands. At four in the morning it goes, with a bang that you feel in your teeth, and every door on the ship shuts by itself.`,
              `Nobody was in the hold. The winter stores were, and most of what people had brought with them from home.`, away] },
        { text: "Take a wall off the vault. It has two.", next: "later_back", effects: { embryos: -8, integrity: 12 }, flag: { hull_end: "jacket" }, lean: { living: 1 },
          reply: [`It comes away in long curved pieces, very clean. By morning it's on the outside of the ship, and the noise has stopped. Some of the embryos behind it didn't last the night.`,
            { who: "sela", text: `Sela: It had two walls because somebody thought about it. I have written down the ones on the bottom row.` }] },
        { text: "Cut the hold off ourselves. Save what we can first.", next: "later_back", effects: { integrity: 10, cohesion: -4, supplies: -8 }, flag: { hull_end: "severed" }, lean: { future: 1 },
          reply: [`You get eleven crates out in an hour, hand to hand, all down the corridor. Then somebody has to pull the last bolt, and it's you.`, `The hold goes away from the ship quite gently, turning over. Its lights are still on.`,
            { who: "amara", text: `Amara: There goes forty kilos of rice, love. I had plans for that rice.` }] }
      ];
    }
  },

  // PRE: supplies 10 or less, a run with big orders, two people or more | WRITES: stores_end by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  dry_food: {
    image: "images/galley.jpg",
    text: () => `There's no supper. The bowls are out, and there's somebody sitting behind each of them.

${isAlive("elias") ? `Elias: I've been through the stores twice. There's salt.` : `Somebody has filled in the slate by the hatch. STORES, it says. SALT.`}${isAlive("lena") ? `\n\nLena: You've got four days before people start to fall over.` : ``}${dryCause("food")}

Everybody has something hidden for a day like this one. If at least half of them would tell you where, you'd get through. ${dryWho("tell you", "That isn't enough.", "looking at the wall.")}

They look into the bowls, and then they look at you.`,
    asks: () => [whyNotAsk()].filter(Boolean),
    get choices() {
      const fell = dryTrusting()[0] || opinionCrew()[0], her = fell ? crewFirstName(fell) : "";
      return [
        dryEnough() ? { text: "Ask them what they've hidden.", next: "later_back", effects: { supplies: 14, cohesion: 2 }, flag: { stores_end: "asked" },
          reply: [`It goes on the table, one thing at a time. There's half a cheese, and forty-one packets of mustard. By the end of it people are laughing.`, ...drySays(GAVE_SAYS, state.flags.hull_end === "held" && dryTrusting()[0])] }
          : { text: "Ask them what they've hidden. Few of them will say.", next: "later_back", effects: { supplies: 2, ...whatThereIs({ cohesion: 10, integrity: 6 }) }, flag: { stores_end: "hungry" },
            reply: [`You get a heel of bread and eleven sugar cubes. After that nobody has the strength to mend anything.`,
              { who: fell, text: `On the sixth day ${her} falls off a ladder. ${her} had been giving that bowl away every night.` },
              ...(isAlive("lena") && fell !== "lena" ? [{ who: "lena", text: `Lena: Nobody's going to die of it. But they'll remember it.` }] : [])] },
        { text: "Open the vault's feed tanks. It's the children's food.", next: "later_back", effects: { embryos: -8, supplies: 12 }, flag: { stores_end: "gel" }, lean: { living: 2 },
          reply: [`It's pink, and it tastes of vitamins. Everybody gets a mugful.`,
            { who: "sela", text: `Sela: I have written down how many first weeks that was. I would like somebody other than me to know the number.` }] },
        { text: "Half bowls, and everybody rests. Nothing gets mended.", next: "later_back", effects: { supplies: 10, integrity: -8, cohesion: -2 }, flag: { stores_end: "half" }, lean: { living: 1 },
          reply: [`For days the whole ship lies down. You can hear it creak.`,
            { who: "tomas", text: `Tomas: I read to them in the evenings. I got through two whole books, and nobody can remember the second one.` }] },
        ...(bareCabinet() ? [{ text: "Open Amara's cabinet. This is the very good reason.", next: "later_back", effects: { supplies: 11, cohesion: 3 }, flag: { stores_end: "cabinet" }, trust: { amara: 5 },
          reply: [isAlive("amara") ? { who: "amara", text: `Amara: It's six days, and there's a share for everybody, and they're all the same size. I did think that it'd be a grander reason, love.` }
            : `The shares are written down on the page that Amara left. There's one for everybody, and one for her. In the end somebody puts that one in the middle of the table, and it goes round.`] }] : [])
      ];
    }
  }
});
