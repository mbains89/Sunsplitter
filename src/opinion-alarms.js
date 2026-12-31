// Sunsplitter — opinion-alarms.js
// SUN-OPINIONS-01 and SUN-OPINIONS-02 (L-113): what somebody's opinion of you does in their own late emergency. Elias at Station B-four, Lena's red line,
// Mira's welded switch, Tomas's annex. In each of them:
//   - somebody who trusts you (trustsYou) tells you of a way out that they'd tell nobody else, and says so in the text;
//   - somebody who's wary of you (isWary) won't do the one thing that only they can do. The order is there, and shut, with "Mira won't do this for you.";
//   - nobody dies of it. If their refusal would leave nothing that you can pay for (leftWithNothing), there's one more way, for what there is.
// The scenes are in scenes-19, 21, 23 and 24, their other tellings, and late-alarms.js. A new price for a big run goes in BIG_NUMBERS (big-orders.js).
// STATE WRITES, by choice: alarm_elias ("kept" | "out" | "shut"), alarm_lena ("half" | "herself"), alarm_mira ("both" | "cold"), alarm_tomas ("line" | "carried" | "less").

const willDo = who => ({ opinion: { [who]: "unsure" } });
// It carries `least`, so a big run takes no more than there is for it either.
function leftWithNothing(who, others, scene, death) { return isWary(who) && !weighedChoices(scene, others).some(c => c.next !== death && choiceIsOpen(c)); }
// As much of a price as the ship has got.
function whatThereIs(most) { return Object.fromEntries(Object.entries(most).map(([key, by]) => [key, -Math.min(by, state[key])]).filter(([, by]) => by)); }

// ─── Elias: Station B-four (act3_lethal_elias_order) ───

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
  if (leftWithNothing("elias", others, "act3_lethal_elias_order", "act3_lethal_elias_end")) {
    const effects = whatThereIs({ integrity: 6, supplies: 4 });
    out.push({ text: inside ? "Go in, and pull him out. We'll lose the corridor." : "Shut the hatch above. We'll lose the corridor.", flag: { alarm_elias: inside ? "out" : "shut" }, next, alive: "elias", least: true, effects, reply: [
      inside ? `You open the door. He doesn't come. You get him by the harness, and you pull, and the wind does the rest.` : `You both go up the ladder, and the hatch comes down. You can hear the corridor going, one locker at a time.`,
      { who: "elias", text: `Elias: There were blankets in there. Most of the spare lamps.` }] });
  }
  return out;
}

// ─── Lena: her own red line (act3_lethal_lena_clock) ───

// The last thing she says, over the buttons, when she'd let you do neither; or else that she won't.
function lenaLastLine(line) {
  return `${trustsYou("lena") ? `\n\nLena: There's a third way, and I wouldn't say it to anybody else. I need to lie down. A small circuit, and half days, and you do the thumbs.` : ``}\n\n${isWary("lena")
    ? `Lena: You don't get to do nothing. I'm not dying to save you a crate. Which one is it?` : line}`;
}
// In the telling where she says no to being treated.
function lenaNoOpinionLine() {
  return trustsYou("lena") ? `\n\nLena: If somebody else could do a thumb, I'd think about it. I wouldn't say that to anybody but you.`
    : isWary("lena") ? `\n\nLena: And I'm not taking an order about it. Not one of yours.` : "";
}
function lenaOpinionChoices(others) {
  const out = [], next = "act3_lethal_lena_sterile";
  if (trustsYou("lena") && !lenaSaysNo()) out.push({ text: "Give her half days. You do the rest.", flag: { alarm_lena: "half" }, next, alive: "lena",
    effects: { supplies: -3, cohesion: -2 }, requires: { supplies: { min: 3 }, cohesion: { min: 2 } }, trust: { lena: 4 } });
  if (leftWithNothing("lena", others, "act3_lethal_lena_clock", "act3_lethal_lena_end")) out.push({ text: "Leave her the last few packs. She'll do it herself.", flag: { alarm_lena: "herself" }, next, alive: "lena", least: true, effects: whatThereIs({ supplies: 4 }) });
  return out;
}
// act3_lethal_lena_sterile, after either of them.
function lenaOwnWayText() {
  return { half: `You put it up on the door yourself: MEDBAY, MORNINGS ONLY. Somebody has a cough by noon, and they get you.

You do two thumbs and a burn. You're slow, and you talk too much, and everybody is very polite about it. When you look in, Lena is asleep with her boots on, and the trace on the wall is under the red line.

"I heard all that through the wall," she says, when she wakes up. "You held the burn under the tap for nine minutes. It's ten." She turns over. "Mornings," says Lena. "It's not bad, is it?"`,
  herself: `You put what's left in the drawer on the end of her cot, and you shut the door behind you.

For an hour there's no sound at all. Then there's some bad language, and something falls over. When you're let back in, the line in her arm is taped down crooked, because she did it with the other hand. The trace on the wall has come down under the red.

"I did that," says Lena. "You didn't. I'd like it written up that way."` }[state.flags.alarm_lena] || "";
}

// ─── Mira: the welded switch (act3_lethal_mira_board) ───

// Her repair by hand, in the words of the telling; or else that she won't.
function miraByHand(line) {
  return isWary("mira") ? `Mira: Or somebody goes in, and brings the pumps together by hand. It takes longer than there's air in the suit. I'm not going in there on one of your numbers.` : line;
}
function miraTakesYouLine() { return trustsYou("mira") ? `\n\nMira: Two people could do it in half the time. I'd only take you.` : ""; }
// A partner is asked afterward whether it was the drive or her. Not if she had said no.
function miraAfter() { return state.romance.mira && !isWary("mira") ? "mira_root_cause" : "faction_split"; }
function miraOpinionChoices(others) {
  const out = [];
  if (trustsYou("mira")) out.push({ text: "Go in with her. Two at the board, and half the time.", flag: { alarm_mira: "both" }, next: "faction_split",
    effects: { integrity: -4, supplies: -3 }, requires: { integrity: { min: 14 }, supplies: { min: 3 } }, alive: "mira", affinity: { mira: 4 }, trust: { mira: 4 }, reply: [
      { who: "mira", text: `Mira: You don't know how.` },
      `You: I can hold a thing where I'm told to.`,
      `She points, and you hold. You're out with a minute and a half of air between you.`,
      { who: "mira", text: `Mira: It's a terrible repair. It'll do.` }] });
  if (leftWithNothing("mira", others, "act3_lethal_mira_board", "act3_lethal_mira_end")) out.push({ text: "Shut the whole drive down. We'll drift until it's cool.", flag: { alarm_mira: "cold" }, next: "faction_split", alive: "mira", least: true, effects: whatThereIs({ integrity: 6, supplies: 4 }), reply: [
    { who: "mira", text: `Mira pulls the breakers, one row after another. The deck stops shaking. It's so quiet that people come out into the corridor to ask.` },
    { who: "mira", text: `Mira: It'll start again. I don't know what it'll sound like.` }] });
  return out;
}

// ─── Tomas: the annex (act3_lethal_tomas_cost) ───

function tomasPushesLine() {
  return `Tomas: Or somebody goes out there and pushes. That's twelve minutes' work, and there are nine minutes in the suit. ${isWary("tomas") ? `I'd have gone for some people, Commander. I'm not going for you.` : `That'd be me.`}`;
}
function tomasLineOpen() { return trustsYou("tomas") && visibleLivingCrewCount() >= 4; }
function tomasCarryLine() { return tomasLineOpen() ? `\n\nTomas: There's one more way. We open the door, and we carry out what we can. I'd say when to stop, and you'd have to believe me.` : ""; }
function tomasOpinionChoices(others) {
  const out = [], next = "act3_lethal_elias_order";
  if (tomasLineOpen()) out.push({ text: "\"Everybody in a line. What we can carry in five minutes, we keep.\"", flag: { alarm_tomas: tomasSaysNo() ? "line" : "carried" }, next,
    effects: { supplies: -4, integrity: -3 }, requires: { supplies: { min: 4 }, integrity: { min: 13 } }, alive: "tomas", affinity: { tomas: 4 }, reply: [
      { who: "tomas", text: `You stand all down the corridor, and pass things. Tomas has to say what goes into the next pair of hands. Then you let the rest of it go.` },
      { who: "tomas", text: `Tomas: Fourteen kinds. There were more. Fourteen's a garden.` }] });
  if (leftWithNothing("tomas", others, "act3_lethal_tomas_cost", "act3_lethal_tomas_end")) out.push({ text: "Let it go. We'll all eat less.", flag: { said_tomas: "annex", alarm_tomas: "less" }, next, alive: "tomas", least: true, effects: whatThereIs({ supplies: 8 }), reply: [
    `The bolts go by themselves in the end. Nobody has given an order.`,
    { who: "tomas", text: `Tomas: That's that, then, Commander. I'll do the sums for supper.` }] });
  return out;
}

// "Why won't you?", among what can be asked there, in the place of a question that doesn't fit a refusal.
function whyNotHere(who, say, otherwise) { return isWary(who) ? { who, say, answer: whyNot(who) } : otherwise; }
