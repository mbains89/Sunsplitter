// Sunsplitter — last-hour.js
// SUN-WHOLE-STORIES-01: who asks for your last free hour (offshift_open), and what became of the ones you didn't go to.
//
// - Nobody is left out of a run. The hour used to be asked for by everybody at once, Mira and Amara hardly ever, and whoever you'd just been with as
//   loudly as somebody you hadn't spoken to in weeks. Now it's asked for by whoever has had nothing of you since the late crisis, and of those, by
//   whoever has had the least of this run. Partners always ask (src/state.js, LATE_HOURS).
// - Whoever is still owed after it has one line on the way to supper (leftOwed), which says how you two stand, by what happened in this run.
// Read from the Backlog, as the crew's page is (src/crew-history.js). A run whose Backlog doesn't go back to the crisis has everybody ask, as before.
// STATE WRITES: flags.hour_asks, who asked (names joined with "-"), as the hour begins, and flags.supper_now, whoever the supper tells of:
//   the Backlog isn't in every copy of a save, and the screen has to read the same after Continue.

const HOUR_CRISIS = ["act3_crisis_declare", "breath_hub", "custody_hub"];
const hourWith = (who, id) => !!crewHourTitle(who, id) || id.split("_").includes(who);
// How many screens of this run were theirs, and how many of those since the late crisis. null when the Backlog can't say.
function hoursHad(who, until) {
  const all = runBacklog.entries || [], end = until ? all.findIndex(entry => entry.s === until) : -1, entries = end < 0 ? all : all.slice(0, end), from = entries.findIndex(entry => HOUR_CRISIS.includes(entry.s));
  if (from < 0) return null;
  const theirs = entries.map((entry, at) => hourWith(who, entry.s) ? at : -1).filter(at => at >= 0);
  return { all: theirs.length, late: theirs.filter(at => at > from).length };
}
const withYou = who => !!state.romance[who] || hasMark(who, "held_only") || (["amara", "tomas"].includes(who) && !!state.romance.amara_tomas);

// Everybody who could ask, in the order that the scene tells them.
const HOUR_OPEN = { lena: () => eligLena(), elias: () => eligElias(), mira: () => eligMira(), tomas: () => eligTomas(), amara: () => eligAmara(), jiro: () => eligJiro(), sela: () => eligSela(), vess: () => eligVess() };
const HOUR_ASKS = 3; // one fewer beside somebody you're with
function hourAsks() {
  const open = LIVING_CREW_KEYS.filter(who => HOUR_OPEN[who]()), kept = open.filter(who => flagList("hour_asks").includes(who));
  return kept.length ? kept : hourDraw(open);
}
function hourDraw(open) {
  const had = Object.fromEntries(open.map(who => [who, hoursHad(who, "offshift_open")])); // as it was when they asked
  if (open.some(who => !had[who])) return open;
  const yours = open.filter(withYou), rest = open.filter(who => !withYou(who)).sort((a, b) => !!had[a].late - !!had[b].late || had[a].all - had[b].all).slice(0, yours.length ? HOUR_ASKS - 1 : HOUR_ASKS);
  return open.filter(who => yours.includes(who) || rest.includes(who));
}
function hourBegins() { delete state.flags.hour_asks; const asks = hourAsks(); if (asks.length) state.flags.hour_asks = asks.join("-"); return asks; }
function isHourAsks(value) { const list = typeof value === "string" ? value.split("-") : []; return list.length > 0 && list.join() === LIVING_CREW_KEYS.filter(who => list.includes(who)).join(); }
// What a telling has for each of them, for those who ask.
const hourLines = lines => hourAsks().map(who => `${lines[who]}\n\n`).join("");
const hourAsked = who => hourAsks().includes(who);

// ─── Whoever you didn't go to ───

// By who it is: the first line that is true. Each says one thing that they do now, and it comes from something you did.
const LEFT_LINES = {
  lena: f => ({
    half: `Lena has done the morning and no more, and shut the medbay door herself. She tells you so. "Mornings," she says.`,
    taught: livesOthers("lena").length > 0 && `Somebody else took the blood tonight. Lena stood behind them with her arms folded, and she only spoke twice.`,
    ordered: `Lena holds out her arm as you go past, so that you can see the tape. "Still cross," she says. "Still here."`,
    vault: `There's a ten on Lena's chart now, for what it cost the vault to keep her. She has written next to it: EARN IT.`,
    sterile: `Lena is boiling old needles. "You spent the good ones on me," she says. "I'm not complaining. I'm telling you."`,
    herself: `The line in Lena's arm is still taped down crooked. "I did that," she tells you, again.` })[f.alarm_lena || ({ power: "vault" })[f.said_lena] || f.said_lena] || earlyAlarmLate("bad_water", f) ||
    (isWary("lena") ? `Lena asks how you are, and writes it down. She used to tell you what she thought of it.` : `Lena takes your wrist as you go past, and counts. "You'll do," she says. She holds on to it for longer than the count.`),
  elias: f => earlyAlarmLate("live_charge", f) || (isWary("elias") ? `Elias stands up when you come past. He does it for a rank, and he sits down again.` : `Elias has checked the hatch to your cabin. He only tells you because you'd have noticed.`),
  mira: f => ({
    both: `Mira has been back to the board that the two of you held. "It's still terrible," she says. "It's still up."`,
    cold: `Mira has listened to the drive since it came back on. "It sounds the same," she tells you. "I checked four times. I wanted it to."` })[f.alarm_mira] || ({
    reserve: `The reserve that kept Mira out of that bay is at one percent again. She filled it a cup at a time. She has come up to tell you.`,
    collar: `Mira has drawn the drive again, without the piece that you cut off to keep her out of it. It's a better drawing. She has signed it.` })[f.said_mira] || earlyAlarmLate("too_fast", f) ||
    (isWary("mira") ? `Mira has sent you tonight's numbers on paper. She used to come and say them.` : `Mira stops you in the corridor to show you a page of her log. Nothing on it is broken. She wanted somebody to see.`),
  tomas: f => {
    const went = f.alarm_tomas || ({ annex: "loose", hull: "hull" })[f.said_tomas];
    return ({ carried: `Tomas has written out the fourteen kinds that you all carried, and who carried which. You had the beans.`,
      loose: `Tomas has written up the names of everything that went with the annex. Somebody has put the beans in twice, and he has left it.`,
      hull: `"Still on," says Tomas, about the collar that you rolled the ship for. He says it every time he sees you.`,
      less: `Tomas gives out what there is, since the annex went. Yours is the same size as his. He makes sure that you see it.` })[went === "line" ? "carried" : went] ||
      // What you told him when the calm went (tomas_break).
      ({ living: `Tomas has kept a bowl back for you, with a plate over it. "Always," he says. He's holding you to it.`,
        future: `Tomas has laid one place too many. He sees you see it. "That's for the vault," he says. "You said that they come first."`,
        hold: `Tomas holds his hand out flat, for you to look at. It's steady. "You asked me for a little longer," he says.` })[f.tomas] ||
      (isWary("tomas") ? `"Commander," says Tomas, and he stands back to let you by. He's very polite about it.` : `Tomas has kept a bowl back for you, with a plate over it. He asks you if you're sleeping. Then he asks you again.`);
  },
  amara: f => ({
    beer: `The barrel that drowned Amara's fire has been turned over, and people sit on it. "That was for the landing," she says. "Mind your language near it."`,
    woke: `Amara has washed every blanket that went on her fire. They're folded, and they've each got somebody's name on.`,
    space: `There's a loop of rope by the seedling shelves now. "For the next time you open the wall on me," says Amara.`,
    flood: `Amara's seedlings are up again, in the laundry. "They smell better than you do," she says.`,
    mattress: `Amara asks how you're sleeping. She has asked every day since the fire. It's a good mattress, and there are still some beans in it.` })[f.wire] || ({ // SUN-NEW-ALARMS-01
    handed: `Amara still has the rope that she tied you all together with. "For the next time," she says. "You were third from the end, and you sang."`,
    emptied: `Amara has put a new box of salt on the galley shelf. It says IN CASE. Nobody has asked her in case of what.`,
    locked: `Amara looks into every cupboard that she passes now. "I only want to be sure that you're all out," she says.`,
    coffee: `Amara has kept the coffee tin. There's nothing in it, and people still come and smell it.` })[f.bad_bread] ||
    (isWary("amara") ? `"Commander," says Amara, as you go past. She doesn't call you anything else now.` :
      ["cut", "self"].includes(f.crisis) ? `Amara is telling somebody how you got her out of the lower ring. You've got taller in it.` : `"There you are, love," says Amara. She had been about to go and look for you. She'd never say so.`),
  jiro: f => ({
    his: `"Ninety meters," says Jiro, when he sees you. It's how he says hello now.`,
    checked: `Jiro gives you tonight's position. Somebody else has put their initials on it. He asked them to.`,
    burned: `Jiro has worked out what that burn cost, in cups of tea. He tells you. He doesn't sound sorry.`,
    list: `Jiro has shown you the list of what he gets wrong. There's a new line at the end of it. It says SLEEP.`,
    crates: `There are four empty crates next to Jiro's desk. He has painted a number on each, for next time.`,
    eyes: `Jiro has cleaned the window in the nose. He looks out of it before he does his numbers, and he stays too long.` })[f.rounded] || ({ // SUN-NEW-ALARMS-01
    truth: `ARE YOU SURE? says the ship, when Jiro tells you the position. He's sure. It's nearly a joke between them by now.`,
    off: `Jiro has put a cover over the switch that stops the ship. He made it himself. He didn't tell you why.`,
    cargo: `HOW IS IT? asks the ship, as you go by with Jiro. "Still cold," says Jiro. It turns the heating up, by half a degree.`,
    guests: `There's a light on in the aft lock, for the passengers. Jiro says good night to the ship, and you both walk on.` })[f.touchdown] ||
    (isWary("jiro") ? `Jiro gives you the position, and then how far out it might be. He used to tell you what he thought, as well.` : `Jiro has the position for you, on a card. There's a small tick in the corner. He tells you that it's a good one.`),
  sela: f => hourAskedSela() ? `Sela said the names at yellow, and you weren't there. "I left a gap," she tells you, "in the place where you would stand."` :
    ({
      held: `"The Commander held the light," Sela is telling somebody. "I did the difficult part."`,
      sent: `Sela has mended a lamp that nobody asked her to mend. She puts it down in front of you, lit, and she goes.`,
      moved: `Sela has counted row seven again. "None lost," she tells you. She says it every night.`,
      hands: `Sela wants something held, and she asks for it in front of everybody. "It was not so bad," she reminds you.`,
      ice: `Sela brings you a glass of water, with ice in it. "It was round row six," she says. "I have drunk some. I am well."`,
      shared: `Row six and row seven each have a relay now. Sela has tied a thread between the two. "They were sad to be parted," she says.` })[f.red_light] ||
    ({ // SUN-NEW-ALARMS-01
      nursed: `Sela looks at your arms, to see that the spots have gone. "I have one left," she tells you. "I am keeping it."`,
      dosed: `There's an empty box on Sela's shelf. It's the one that the medicine was in. She keeps her good pencil in it.`,
      opened: `Sela is going round with soup. She has a list, and she crosses off a name. "That is everybody," she says.`,
      glass: `There are two smudges on the glass of the aft lock, one on each side. Sela has asked that nobody cleans it.` })[f.spots] ||
    (isWary("sela") ? `Sela looks at you for a long time. "No," she says, though you hadn't asked her anything.` : `"I have a question for you," says Sela. "I was going to wait. Then I found that I did not want to."`),
  vess: f => ({
    talked: `The radio clicks, and Vess stops talking. It was only the kettle. "I knew that," she tells you.`,
    burned: `Vess has turned the radio up again, by one notch. She tells you which notch.`,
    arm: `There's a drawing of the cargo arm on the hatch. Vess has written ON LOAN under it.`,
    word: `"Good night, Sugarplum," you say to Vess. She looks to see who heard. Nobody did.`,
    paid: `The rest of the receipt has come. Vess has put it up by the hatch, all nine pages. KETTLE, it says, near the end. ONE. THANK YOU.`,
    tow: `At ten o'clock Vess says good night to each of you, by name. "Before anything else does," she says.` })[f.good_night] || ({ // SUN-NEW-ALARMS-01
    answered: `"Deck two," says Vess, as you go past each other. "Somebody," you say. She does it every time now.`,
    cut: `There's a label on the main board, in Vess's writing. WAKE HER UP FIRST, it says.`,
    rung: `Vess has oiled the two doors that won't shut. They still don't shut. She comes and looks at them, most evenings.`,
    mother: `Vess is slouching against the hatch. She sees you, and she stands up straight, and then she gives you a very odd look.` })[f.last_drill] ||
    (isWary("vess") ? `Vess has logged where you were for your hour off. That's all that she says about it.` : `Vess has logged where you were for your hour off, with the time. Under that she's put: FORGIVEN, NINETEEN-FORTY.`)
};
// Her names are said whether you come or not, so she says if you didn't. Only when she asked you.
function hourAskedSela() { return state.flags.junctionChoice !== "sela" && crewWasAt("offshift_open") && hourAsked("sela"); }
const LEFT_SHOWN = 2, LEFT_ENTRIES = 3; // on a screen that already opens with an answer, one of them
// How one of them is now (ownNow) has one line at the supper. It goes to whoever has had nothing of you since the late crisis, if it can.
function nowAtSupper() {
  if (ownNow(state.flags.supper_now)) return state.flags.supper_now;
  const paid = (crisisPaid() || {}).who; // SUN-CRISIS-AFTER-01: they have something else to say there
  const due = who => { const had = hoursHad(who); return (had ? !!had.late * 1000 + had.all : 0) + (who === paid ? 1e6 : 0); };
  return CREW_ORDER.filter(who => who !== "mira" && ownNow(who)).sort((a, b) => due(a) - due(b))[0] || (fileFactionLine() || !ownNow("mira") ? "" : "mira");
}
// Those who've had nothing of you since the late crisis, the hour off included, and aren't the supper's one.
function leftOwed(until) {
  if (nearlyAlone() || !state.flags.junctionChoice || crewWasAt("final_choice")) return [];
  return CREW_ORDER.filter(who => LEFT_LINES[who] && isAlive(who) && !withYou(who) && who !== nowAtSupper() && state.flags.junctionChoice !== who)
    .map(who => ({ who, had: hoursHad(who, until) })).filter(({ had }) => had && !had.late).sort((a, b) => a.had.all - b.had.all).slice(0, LEFT_SHOWN)
    .map(({ who }) => ({ who, text: LEFT_LINES[who](state.flags), ...leftHour(who) }));
}
// SUN-FREE-TIME-RETURNS-01: somebody who has nothing to say but how you two stand has the last hour that you spent with them instead (src/hang-back.js).
function leftHour(who) {
  const word = LEFT_LINES[who](state.flags) === LEFT_LINES[who]({}) && !(who === "sela" && hourAskedSela()) && hangBackNext(who);
  return word ? { word, text: smallLine(word).text } : {};
}
// Under the answer to what came before: the first of them at the ship's answer (reply_ready), when that's straight after the hour, and the other at
// the supper. Otherwise both at the supper, as far as there's room.
function tellLeftOwed(at) {
  const entries = runBacklog.entries || [], hour = entries.findIndex(entry => entry.s === "offshift_open"), said = pendingChoiceReply || [];
  if (at === "reply_ready" && hour < 0) return;
  if (at !== "reply_ready" && nowAtSupper()) state.flags.supper_now = nowAtSupper();
  const early = at !== "reply_ready" && hour >= 0 && entries.findIndex(entry => entry.s === "reply_ready") > hour && leftOwed("reply_ready")[0];
  const room = at === "reply_ready" || early ? 1 : Math.max(1, LEFT_ENTRIES - said.length);
  const told = leftOwed().filter(line => !early || line.who !== early.who).slice(0, room);
  told.forEach(({ word }) => { if (word) hangBackTold(word); });
  pendingChoiceReply = [...said, ...told.map(({ who, text }) => ({ who, text }))];
}
