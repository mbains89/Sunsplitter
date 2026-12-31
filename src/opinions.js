// Sunsplitter — opinions.js
// SUN-OPINIONS-01 (Manraj 2026-12-31): what each of them makes of you, and what comes of it. One opinion for each person, in four plain
// words, with the reasons. Somebody who trusts you offers a way out that nobody else would; somebody who's wary of you says no.
// Nobody ever dies of a refusal (Manraj's card, 2026-12-31): a refusal takes an order away, and there is always another one left.
//
// WHERE IT COMES FROM: trust, half of closeness, and what they hold for or against you (OPINION_REASONS), read from the run's own flags.
//   So a save from before this has its opinions too. The big orders please one person and cost another; time spent with somebody mends it.
// STATE WRITES: none. No meter is shown: the words and the reasons are.

// Everybody starts in the same place: not sure about you.
const START_TRUST = freshState().trust, OPINION_START = 45, OPINION_LEVELS = [["wary", -Infinity], ["unsure", 34], ["trusts", 80], ["devoted", 118]];

// [is it so, who it moves and by how much, what they'd say it was]. The words finish "Holds against you:" or "Thinks well of you:".
const orderedIn = (who, cause) => state.dead.includes(who) && state.deathCause[who] === cause;
const OPINION_REASONS = [
  [f => f.crisis === "vent", { lena: -20, tomas: -18, mira: -12, jiro: -8 }, "You let the air out of the lower ring, with people in it."],
  [f => f.crisis === "cut", { sela: 6, amara: 6 }, "You cut the lower ring open to get them out."],
  [f => f.crisis === "self", { sela: 6, amara: 6 }, "You went into the lower ring yourself to get them out."],
  [f => f.leadership === "together", { elias: -6 }, "You ask everybody before you give an order."],
  [f => f.leadership === "hard", { amara: -10, tomas: -10, elias: 8 }, "You run the ship on hard rules."],
  [f => f.leadership === "watch", { lena: -12, mira: -12, tomas: -12, amara: -16, sela: -12 }, "You asked for the names of people who talk about you."],
  // SUN-BIG-ORDERS-01: the rest of the orders in the first days and the voyage. Each one wins somebody and costs somebody.
  [f => f.priority === "repairs", { mira: 6, amara: -4 }, "You put the ship first, on the first day."],
  [f => f.priority === "ration", { elias: 6, amara: -4 }, "You cut everybody's food on the first day."],
  [f => f.priority === "planet", { sela: 6, mira: -4 }, "You picked a planet before you'd mended the ship."],
  [f => f.vault_priority === "living", { lena: 6, jiro: -4 }, "You said that the crew comes before the vault."],
  [f => f.vault_priority === "future", { elias: 6, lena: -4 }, "You said that the vault comes before the crew."],
  [f => f.stores === "seize", { elias: 6, amara: -4 }, "You had people's lockers searched for food."],
  [f => f.stores === "vote", { lena: 6, elias: -4 }, "You let people vote on their own lockers."],
  [f => f.coolant === "loop", { elias: 6, lena: -4 }, "You gave the coolant to the pump, and not to the medbay."],
  [f => f.coolant === "medical", { lena: 6, elias: -4 }, "You gave the coolant to the medbay, and not to the pump."],
  [f => f.feedstock === "seal", { mira: 6, amara: -4 }, "You sealed the hull with what could have been food."],
  [f => f.feedstock === "food", { amara: 6, mira: -4 }, "You made food out of what could have sealed the hull."],
  [f => f.signal === "chase", { amara: 6, elias: -4 }, "You turned the ship round for a voice on the radio."],
  [f => f.signal === "ignore", { elias: 6, amara: -4 }, "You heard a voice on the radio, and you kept going."],
  [f => f.elias_power === "high", { amara: -8, lena: -6, elias: 4 }, "You gave Elias the keys to the guns."],
  [f => f.power === "cut", { sela: -10 }, "You turned off her lamp."],
  [f => f.past === "threatened", { elias: -14 }, "You threatened him over your file."],
  [f => f.vault_sacrifice === "living", { jiro: -8, elias: -8, lena: 4, tomas: 4 }, "You spent the vault to keep the crew warm."],
  [f => f.vault_sacrifice === "future", { lena: -8, tomas: -8, amara: -8, jiro: 4, elias: 4 }, "You kept the vault running, and let the crew go cold."],
  [() => orderedIn("elias", "held the line"), { lena: -14, vess: -6 }, "You let Elias shut that door, and he didn't come out."],
  [() => orderedIn("mira", "finished the repair"), { jiro: -14, amara: -6 }, "You let Mira do the repair, and she didn't come out."],
  [() => orderedIn("lena", "resources diverted to the vault"), { tomas: -14, elias: -14, sela: -8 }, "You gave Lena's medicine to the vault."],
  [() => leftBehind("tomas"), { amara: -12, lena: -8 }, "You left Tomas on the annex."],
  [() => leftBehind("jiro"), { mira: -12, elias: -6 }, "You left Jiro out in the blister."],
  [() => leftBehind("vess"), { sela: -12, amara: -8 }, "You left Vess on Dawnbreak."],
  [f => !!f.tomas_scapegoated, { tomas: -10 }, "You let them blame him for the garden."],
  [f => f.sun_doctrine === "doctrine", { sela: 10, mira: -6 }, "You had four hundred more circles painted, to hide the real ones."],
  [f => f.sun_doctrine === "scrubbed", { sela: -12 }, "You had her circles painted over."],
  [f => f.reckon === "suppress", { tomas: -8, lena: -8, vess: -8 }, "You wouldn't talk about what the crisis cost."],
  [f => ["public", "truth"].includes(f.reckon), { jiro: 6, lena: 6, vess: 6 }, "You told everybody the truth at supper."]
];
// What they hold for you (for) or against you (against), the heaviest first: [{ by, words }].
function opinionReasons(who) {
  const all = OPINION_REASONS.filter(([is, moves]) => moves[who] && is(state.flags)).map(([, moves, words]) => ({ by: moves[who], words }));
  if (state.promises[who] === "broken") all.push({ by: -30, words: "You broke your promise." });
  if (state.promises[who] === "kept") all.push({ by: 14, words: "You kept your promise." });
  return all.sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
}
function opinionScore(who) {
  return OPINION_START + (state.trust[who] || 0) - START_TRUST[who] + (state.affinity[who] || 0) / 2 + opinionReasons(who).reduce((sum, r) => sum + r.by, 0);
}
function opinionOf(who) { const score = opinionScore(who); return OPINION_LEVELS.filter(([, from]) => score >= from).pop()[0]; }
function opinionAtLeast(who, level) { const names = OPINION_LEVELS.map(([name]) => name); return names.indexOf(opinionOf(who)) >= names.indexOf(level); }
const isWary = who => !opinionAtLeast(who, "unsure"), trustsYou = who => opinionAtLeast(who, "trusts");
// `requires: { opinion: { elias: "trusts" } }` on a choice: it's there, and shut, with this under it (meetsRequirements, src/engine.js).
function opinionRefusal(who) { return `${crewFirstName(who)} won't do this for you.`; }

// ─── Their page, and the line after an order ───

const OPINION_WORDS = { wary: "wary of you", unsure: "not sure about you", trusts: "trusts you", devoted: "devoted to you" };
// On the row in the Crew menu. Nobody without an opinion (Rourke) has any words.
function opinionWords(who) { return isAlive(who) && who in START_TRUST ? OPINION_WORDS[opinionOf(who)] : ""; }
function opinionSentence(who) {
  const her = crew[who].first;
  return { wary: `${her} is wary of you, and may say no to you.`, unsure: `${her} isn't sure about you.`, trusts: `${her} trusts you.`, devoted: `${her} would do anything for you.` }[opinionOf(who)];
}
// The two that weigh most on each side.
function opinionWhyHtml(who) {
  const all = opinionReasons(who), side = (title, list) => list.length ? `<p class="crew-why"><b>${title}</b> ${list.slice(0, 2).map(r => escapeHtml(r.words)).join(" ")}</p>` : "";
  return side("Thinks well of you:", all.filter(r => r.by > 0)) + side("Holds against you:", all.filter(r => r.by < 0));
}

// ─── Station B-four (act3_lethal_elias_order) ───

// What it was, when somebody won't, in their own mouth. In plain words, and never a reading of a number.
function whyNot(who) {
  const against = opinionReasons(who).filter(r => r.by < 0).slice(0, 2).map(r => r.words.replace(/\bher (lamp|circles)\b/, "my $1").replace("threatened him", "threatened me").replace("blame him", "blame me"));
  return `${crew[who].first}: ${against.length ? against.join(" ") : who === "sela" ? `It is not any one thing. It was a lot of small ones, and you never came to ask.` : `It isn't any one thing. It was a lot of small ones, and you never came to ask.`}`;
}
// His third way, by hand, in the words of the telling: or else he says that he won't.
function eliasByHand(line) {
  return isWary("elias") ? `Elias: Somebody could hold it from the inside. It takes longer than there's air in the suit. I'm not going in there on your word, Commander.` : line;
}
function eliasHidOneLine() {
  return !trustsYou("elias") ? "" : eliasInside() ? `\n\nElias: There's one more cartridge, in my locker, behind the boots. It isn't in the log. I wouldn't tell just anybody that.`
    : `\n\nElias: There's one more. I kept a cartridge back. It isn't in the log. I wouldn't tell just anybody that.`;
}
function eliasOpinionChoices(others) {
  const next = "act3_lethal_mira_board", inside = eliasInside(), out = [];
  if (trustsYou("elias")) out.push({ text: "Use the one that he hid. Everybody will hear about it.", flag: { alarm_elias: "kept" }, next, alive: "elias", effects: spareable("cohesion", 2), reply: [
    inside ? `It's behind his boots, in a sock. You run both ways. It goes in round the edge of the door, and swells up, and sets.` : `It's behind his boots, in a sock. He puts it in the door himself, and it swells up, and sets. The air stops.`,
    { who: "elias", text: inside ? `He comes out through the compartment behind, and he holds out his hand for the sock.` : `He folds up the sock, and he puts it in his pocket.` },
    { who: "elias", text: `Elias: That goes in the log now. I'll write it. They can say what they like to me at supper.` }] });
  // A refusal never leaves only his death: with nothing else to pay with, the corridor goes.
  if (isWary("elias") && !others.some(c => c.next !== "act3_lethal_elias_end" && choiceIsOpen(c))) {
    const effects = Object.fromEntries([["integrity", 6], ["supplies", 4]].map(([key, most]) => [key, -Math.min(most, state[key])]).filter(([, by]) => by));
    out.push({ text: inside ? "Go in, and pull him out. We'll lose the corridor." : "Shut the hatch above. We'll lose the corridor.", flag: { alarm_elias: "out" }, next, alive: "elias", effects, reply: [
      inside ? `You open the door. He doesn't come. You get him by the harness, and you pull, and the wind does the rest.` : `You both go up the ladder, and the hatch comes down. You can hear the corridor going, one locker at a time.`,
      { who: "elias", text: `Elias: There were blankets in there. Most of the spare lamps.` }] });
  }
  return out;
}

// ─── The last order (final_choice), Landfall, and the endings ───

const opinionCrew = () => LIVING_CREW_KEYS.filter(isAlive);
const refusers = () => opinionCrew().filter(isWary).sort((a, b) => opinionScore(a) - opinionScore(b));
function willingCount() { return state.survivors - refusers().length; }
const LAST_ORDER_NO = {
  lena: `Lena: I'll patch up whatever comes of it. I'm not going to help you do it.`,
  elias: `Elias: I'll stand my watch. I won't stand this one. You can log that I said so.`,
  mira: `Mira: I'll keep the drive running, because there are people on it. I won't do the rest. Not for you.`,
  tomas: `Tomas: I'll see that everybody's fed, Commander. I'd sooner not have a hand in the other thing.`,
  amara: `Amara: Not this time, Commander. Write that down, if you're writing.`,
  jiro: `Jiro: The position's on the board. I'd prefer it if somebody else read it to you.`,
  sela: `Sela: No. I have thought about it for a long time, and it is still no.`,
  vess: `Vess: One order, declined. I've put the time next to it.`
};
// Who is with you, before the order is given: one paragraph, and one voice from whoever is furthest from you.
function whoIsWithYou() {
  if (nearlyAlone() || !opinionCrew().length) return "";
  const no = refusers(), sure = opinionCrew().filter(trustsYou), wait = opinionCrew().filter(who => !no.includes(who) && !sure.includes(who));
  const names = list => inWords(list.map(crewFirstName)), are = (list, one, more) => list.length > 1 ? more : one;
  if (!no.length) return sure.length < 2 ? `` : wait.length ? `${names(sure)} will do whatever you order. ${names(wait)} ${are(wait, "wants", "want")} to hear it first.` : `They'll do whatever you order, every one of them. You can see it from here.`;
  const rest = no.slice(1);
  return [sure.length ? `${names(sure)} ${are(sure, "is", "are")} standing with you.${wait.length ? ` ${names(wait)} ${are(wait, "wants", "want")} to hear it first.` : ``}` : `Nobody is standing very near you.`,
    LAST_ORDER_NO[no[0]], rest.length ? `${names(rest)} ${are(rest, "has", "have")} stayed over by the hatch, and that's a no as well.` : ``].filter(Boolean).join("\n\n");
}
function whyNotAsk() {
  const [who] = nearlyAlone() ? [] : refusers();
  return who ? { who, say: "Why won't you?", answer: whyNot(who) } : null;
}

const OPINION_AFTER = {
  lena: `Lena still looks after you when you're ill. She's quick about it.`,
  elias: `Elias does what you order, and he writes down the time that you ordered it.`,
  mira: `Mira sends you her reports in writing now. She used to come and find you.`,
  tomas: `Tomas puts your plate out with the others. He's very polite about it.`,
  amara: `Amara has drawn a line under your page in the ledger. Nobody's allowed to ask.`,
  jiro: `Jiro tells you the position when you ask for it. He doesn't when you don't.`,
  sela: `Sela says good evening to you, because it is polite, and then she goes somewhere else.`,
  vess: `Vess answers when you call her. She gives her rank, and then she waits.`
};
// In every ending with a crew left in it: who stood by you, and who didn't. `near` has the closing words, and isn't named twice.
function opinionEndingLine(near) {
  if (nearlyAlone()) return "";
  const no = refusers().filter(who => who !== near), sure = opinionCrew().filter(trustsYou);
  const names = list => inWords(list.map(crewFirstName));
  const stood = !refusers().length && sure.length === opinionCrew().length ? `Every one of them would do it again, if you asked them to.` : sure.length ? `${names(sure)} stood by you.` : `Nobody has said that they stood by you.`;
  return [stood, ...no.slice(0, 2).map(who => OPINION_AFTER[who]), no.length > 2 ? `${names(no.slice(2))} ${no.length > 3 ? "don't" : "doesn't"} sit down when you do.` : ``].filter(Boolean).join(" ");
}
