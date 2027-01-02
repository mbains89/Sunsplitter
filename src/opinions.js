// Sunsplitter — opinions.js
// SUN-OPINIONS-01 (Manraj 2026-12-31): what each of them makes of you, and what comes of it. One opinion for each person, in four plain
// words, with the reasons. Somebody who trusts you offers a way out that nobody else would; somebody who's wary of you says no.
// Nobody ever dies of a refusal (Manraj's card, 2026-12-31): a refusal takes an order away, and there is always another one left.
//
// WHERE IT COMES FROM: trust, half of closeness, and what they hold for or against you (OPINION_REASONS), read from the run's own flags.
//   So a save from before this has its opinions too. The big orders please one person and cost another; time spent with somebody mends it.
// What they do about it in the late emergencies is in src/opinion-alarms.js.
// STATE WRITES: none. No meter is shown: the words and the reasons are.

// Everybody starts in the same place: not sure about you.
const START_TRUST = freshState().trust, OPINION_START = 45, OPINION_LEVELS = [["wary", -Infinity], ["unsure", 34], ["trusts", 80], ["devoted", 118]];

// [is it so, who it moves and by how much, what they'd say it was]. The words finish "Holds against you:" or "Thinks well of you:".
const orderedIn = (who, cause) => state.dead.includes(who) && state.deathCause[who] === cause;
const OPINION_REASONS = [
  [f => f.crisis === "vent", { lena: -20, tomas: -18, mira: -12, jiro: -8 }, "You let the air out of the lower ring, with people in it."],
  [f => f.crisis === "cut", { sela: 6, amara: 6 }, "You cut the lower ring open to get them out."],
  [f => f.crisis === "self", { sela: 6, amara: 6 }, "You went into the lower ring yourself to get them out."],
  [f => f.crisis === "lent", { sela: 6, amara: 6 }, "You gave the lower ring everybody's air, so that they could get out."], // SUN-OTHER-SIDE-01
  [f => f.leadership === "together", { elias: -6 }, "You ask everybody before you give an order."],
  [f => f.leadership === "hard", { amara: -10, tomas: -10, elias: 8 }, "You run the ship on hard rules."],
  [f => f.leadership === "watch", { lena: -12, mira: -12, tomas: -12, amara: -16, sela: -12 }, "You asked for the names of people who talk about you."],
  // SUN-BIG-ORDERS-01: the rest of the orders in the first days and the voyage. Each one wins somebody and costs somebody.
  [f => f.priority === "repairs", { mira: 6, amara: -4 }, "You put the ship first, on the first day."],
  [f => f.priority === "ration", { elias: 6, amara: -4 }, "You cut everybody's food on the first day."],
  [f => f.priority === "planet", { sela: 6, mira: -4 }, "You picked a planet before you'd mended the ship."],
  [f => f.priority === "sleep", { lena: 6, elias: -4 }, "You told everybody to go to sleep, on the first day."], // SUN-OTHER-ORDERS-01
  [f => f.priority === "count", { jiro: 4, mira: 4, sela: -4 }, "You had other people's lockers opened, on the first day."],
  [f => f.vault_priority === "living", { lena: 6, jiro: -4 }, "You said that the crew comes before the vault."],
  [f => f.vault_priority === "future", { elias: 6, lena: -4 }, "You said that the vault comes before the crew."],
  [f => f.stores === "seize", { elias: 6, amara: -4 }, "You had people's lockers searched for food."],
  [f => f.stores === "vote", { lena: 6, elias: -4 }, "You let people vote on their own lockers."],
  [f => f.coolant === "loop", { elias: 6, lena: -4 }, "You gave the coolant to the pump, and not to the medbay."],
  [f => f.coolant === "medical", { lena: 6, elias: -4 }, "You gave the coolant to the medbay, and not to the pump."],
  [f => f.cold === "ice", { mira: 6, sela: -4 }, "You had everybody up all night, chipping ice, when the heat went off."], // SUN-GEMINI-FULL-10: nobody ever spoke of this order again
  [f => f.cold === "vault", { sela: 6, jiro: -4 }, "You took the vault's power to heat the ship for a night."],
  [f => f.feedstock === "seal", { mira: 6, amara: -4 }, "You sealed the hull with what could have been food."],
  [f => f.feedstock === "food", { amara: 6, mira: -4 }, "You made food out of what could have sealed the hull."],
  [f => f.signal === "chase", { amara: 6, elias: -4 }, "You turned the ship round for a voice on the radio."],
  [f => f.signal === "ignore", { elias: 6, amara: -4 }, "You heard a voice on the radio, and you kept going."],
  [f => f.signal === "answer", { amara: 6, mira: -4 }, "You talked to a voice on the radio that couldn't hear you."],
  [f => f.signal === "light", { jiro: 6, elias: -4 }, "You left food and a lamp behind for a voice on the radio."],
  [f => f.elias_power === "high", { amara: -8, lena: -6, elias: 4 }, "You gave Elias the keys to the guns."],
  [f => f.power === "cut", { sela: -10 }, "You had the daylight panels turned off."],
  [f => f.past === "threatened", { elias: -14 }, "You threatened him over your file."],
  [f => f.vault_sacrifice === "living", { jiro: -8, elias: -8, lena: 4, tomas: 4 }, "You spent the vault to keep the crew warm."],
  [f => f.vault_sacrifice === "behind", { jiro: 4, elias: 4, mira: 6, amara: 4 }, "You found room for everybody behind the vault."], // SUN-BEHIND-VAULT-01
  [f => f.vault_sacrifice === "future", { lena: -8, tomas: -8, amara: -8, jiro: 4, elias: 4 }, "You kept the vault running, and let the crew go cold."],
  [() => orderedIn("elias", "held the line"), { lena: -14, vess: -6 }, "You let Elias shut that door, and he didn't come out."],
  [() => orderedIn("mira", "finished the repair") || orderedIn("mira", "would not leave the board"), { jiro: -14, amara: -6 }, "You let Mira do the repair, and she didn't come out."],
  [f => f.alarm_lena !== "hers" && orderedIn("lena", "resources diverted to the vault"), { tomas: -14, elias: -14, sela: -8 }, "You gave Lena's medicine to the vault."],
  [f => f.alarm_lena === "hers" && orderedIn("lena", "resources diverted to the vault"), { tomas: -14, elias: -14, sela: -8 }, "You let Lena say no to being treated."],
  [f => f.alarm_lena !== "hers" && orderedIn("lena", "kept working until the clock ran out"), { tomas: -14, elias: -14, sela: -8 }, "You let Lena work until it killed her."],
  [() => orderedIn("tomas", "went back for the living and did not return"), { amara: -14, lena: -6 }, "You let Tomas go out to the garden, and he didn't come back."],
  [() => orderedIn("tomas", "refused the order and paid for it"), { amara: -14, lena: -6 }, "You shut a door on two people, and Tomas went back for them."],
  // SUN-PLANET-YEAR-03: whoever it was, everybody knows who gave the order.
  [() => orderedIn("vess", LONG_CAUSE.sent) || orderedIn("sela", LONG_CAUSE.sent) || orderedIn("amara", LONG_CAUSE.sent) || orderedIn("mira", LONG_CAUSE.sent), { elias: -8, tomas: -8, lena: -6, jiro: -6, sela: -6, vess: -6, amara: -6, mira: -6 }, "You sent her out into the snow."],
  [() => orderedIn("elias", LONG_CAUSE.sent) || orderedIn("tomas", LONG_CAUSE.sent) || orderedIn("jiro", LONG_CAUSE.sent), { amara: -8, lena: -8, mira: -6, sela: -6, vess: -6, elias: -6, tomas: -6, jiro: -6 }, "You sent him out into the snow."],
  [() => YEAR_KEYS.some(who => orderedIn(who, LONG_CAUSE.held)), { vess: -14, elias: -8, sela: -8, amara: -8, tomas: -8, lena: -6, mira: -6, jiro: -6 }, "You said that nobody goes, with their light still up."],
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
  if (weekList("week_cold").includes(who) && !weekSeen().includes(who)) all.push({ by: WEEK_COLD_BY, words: "You let two weeks go by, and never came." }); // SUN-WEEKS-01
  return all.sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
}
function opinionScore(who) {
  return OPINION_START + (state.trust[who] || 0) - START_TRUST[who] + (state.affinity[who] || 0) / 2 + opinionReasons(who).reduce((sum, r) => sum + r.by, 0);
}
function opinionOf(who) { const score = opinionScore(who); return OPINION_LEVELS.filter(([, from]) => score >= from).pop()[0]; }
function opinionAtLeast(who, level) { const names = OPINION_LEVELS.map(([name]) => name); return names.indexOf(opinionOf(who)) >= names.indexOf(level); }
const isWary = who => !opinionAtLeast(who, "unsure"), trustsYou = who => opinionAtLeast(who, "trusts");
// `requires: { opinion: { elias: "trusts" } }` on a choice: it's there, and shut, with this under it (meetsRequirements, src/engine.js).
function opinionRefusal(who) { return `${crewFirstName(who)} is wary of you, and won't do this.`; }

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
  const all = opinionReasons(who), side = (title, list, way) => list.length ? `<p class="crew-why ${way}"><b>${title}</b> ${list.slice(0, 2).map(r => escapeHtml(r.words)).join(" ")}</p>` : "";
  return side("Thinks well of you:", all.filter(r => r.by > 0), "is-good") + side("Holds against you:", all.filter(r => r.by < 0), "is-bad");
}

// What it was, when somebody won't, in their own mouth. In plain words, and never a reading of a number.
function whyNot(who) {
  const against = opinionReasons(who).filter(r => r.by < 0).slice(0, 2).map(r => r.words.replace(/\bher (lamp|circles)\b/, "my $1").replace("threatened him", "threatened me").replace("blame him", "blame me"));
  return `${crew[who].first}: ${against.length ? against.join(" ") : who === "sela" ? `It is not any one thing. It was a lot of small ones, and you never came to ask.` : `It isn't any one thing. It was a lot of small ones, and you never came to ask.`}`;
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
  amara: `Amara: Not this time, Commander. I'd never get my dinner down after it.`,
  jiro: `Jiro: The position's on the board. I'd prefer it if somebody else read it to you.`,
  sela: `Sela: No. I have thought about it for a long time, and it is still no.`,
  vess: `Vess: One order, declined. I've put the time next to it.`
};
// Elias read your file out, and asked for your keys: he isn't counted as standing by you (SUN-ONE-GAME-01).
const askedForKeys = who => who === "elias" && !!state.flags.file;
// Who is with you, before the order is given: one paragraph, and one voice from whoever is furthest from you.
function whoIsWithYou() {
  if (nearlyAlone() || !opinionCrew().length) return "";
  const away = who => who === "vess" && state.flags.press_who === "vess" && state.flags.home_end === "apart"; // SUN-GEMINI-FULL-05: she's on the channel, not in the room
  const no = refusers().filter(who => !away(who)), sure = opinionCrew().filter(who => trustsYou(who) && !away(who) && !askedForKeys(who)), wait = opinionCrew().filter(who => !away(who) && !no.includes(who) && !sure.includes(who));
  const are = (list, one, more) => list.length > 1 ? more : one;
  if (!no.length) return sure.length < 2 ? `` : wait.length ? `${namesOf(sure)} will do whatever you order. ${namesOf(wait)} ${are(wait, "wants", "want")} to hear it first.` : opinionCrew().some(away) ? `${namesOf(sure)} will do whatever you order.` : `They'll do whatever you order, every one of them. You can see it from here.`;
  const rest = no.slice(1), near = closestLiving(), came = near && !near.away && !homeLastOrderLine(near); // somebody has just come over to you (beforeLastOrderLine)
  return [(sure.length ? `${namesOf(sure)} ${are(sure, "is", "are")} with you.${wait.length ? ` ${namesOf(wait)} ${are(wait, "wants", "want")} to hear it first.` : ``}` : `Nobody ${came ? "else is" : "is"} standing very near you.`) + (rest.length ? ` ${namesOf(rest)} ${are(rest, "has", "have")} stayed over by the hatch, and that's a no.` : ``),
    LAST_ORDER_NO[no[0]]].join("\n\n");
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
function opinionEndingLine(near = {}) {
  if (nearlyAlone()) return "";
  // SUN-GEMINI-FULL-02: whoever has stopped looking for you, in the closing words, isn't said to have stood by you.
  const no = refusers().filter(who => who !== near.who), sure = opinionCrew().filter(who => trustsYou(who) && !askedForKeys(who) && !(near.away && who === near.who) && !(state.romance[who] && (state.promises[who] === "broken" || who === "sela" && state.flags.sun_doctrine === "scrubbed")));
  const stood = !refusers().length && sure.length === opinionCrew().length ? `Every one of them would do it again, if you asked them to.` : sure.length ? `${namesOf(sure)} stood by you.` : `Nobody has said that they stood by you.`;
  return [stood, ...no.slice(0, 2).map(who => yearAway(who) ? `${crewFirstName(who)} lives at the other lamp, and ${state.flags.born_last ? "came to the table, and sat at the far end of it" : state.flags.lamps_share ? "didn't ask for you before the radio went" : "doesn't ask for you on the radio"}.` : who === "lena" && state.flags.born_last ? `Lena shouts at everybody from her chair tonight, except you.` : (state.flags.round === "2" ? OPINION_AFTER_AGAIN : OPINION_AFTER)[who]), no.length > 2 ? `${namesOf(no.slice(2))} ${no.length > 3 ? "don't" : "doesn't"} sit down when you do.` : ``].filter(Boolean).join(" ");
}
