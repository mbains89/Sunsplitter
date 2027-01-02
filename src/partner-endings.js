// Sunsplitter — partner-endings.js
// SUN-ROMANCE-ARCS-01: what an ending says about whoever you were with. Text only: nothing here writes a run or moves an ending.
// An ending gave everybody's partner one of two pictures of her, whatever had gone on between you, and the handover sheet, the graph, the house and the
// headset were only on the next page. With two partners it was nearly always Vess who came to the door, because her late hour is the last of the chain.
// And if you had broken your word to her, nothing said so.
//
// - closestLiving (src/engine-endings.js) asks sharedHistory who the run was about.
// - CLOSING_SHARED: the last picture, by what the two of you did with her story (close_did, src/scenes-89.js).
// - sharedEndingLine: one thing that the two of you have been through, or why there's nothing more to say.
// - notNamedLine: everybody who lived is in the ending, by name.

// How much of this run was hers. Every step of her own story counts for one, and so does coming back a second time, and so on.
function sharedHistory(who) {
  const f = state.flags;
  return arcSteps(who) + (state.pursuit[who] ? 2 : 0) + (f.junctionChoice === who ? 2 : 0) + (f.close === who ? 1 : 0) + (f.almost === who && f.almost_end !== "friend" ? 1 : 0) +
    (f.press && f.press_who === who ? 1 : 0) + (f.home_end && f.press_who === who ? 1 : 0);
}
// The night that you picked somebody for, just before the end: on the ice, by the lamp, or on the way back.
function pickedLastNight() {
  const f = state.flags;
  return [f.landfall_night, f.circle_evening, f.turn_watch].find(k => k === "amara_tomas" || LIVING_CREW_KEYS.includes(k)) || null;
}

// The last picture aboard. What it turns on is in close_<name>, so that whoever reads it has been there.
const CLOSING_SHARED = {
  lena: {
    signed: `The handover sheet is still on the wall in medbay, with how to look after you on it. The last line, SIT UP WITH THEM, was blank for months. Tonight there's a name on it, in block capitals. It's Lena's.`,
    hers: `The handover sheet says LENA, UNTIL THURSDAY. She has crossed out so many Thursdays that she's had to tape more paper on the end. She's asleep in your bunk with her boots on. It's Friday.`,
    torn: `Lena has thrown away the handover sheet, and all three copies. "I can't find anybody who'd do it properly," she says. She's asleep in your bunk with her boots on, because she has rounds in four hours.`
  },
  mira: {
    away: `There's a new graph on the inside of Mira's locker, with two lines on it. One is how long she sleeps, and the other is how long you do. They go up and down together. She hasn't tried to find out why.`,
    bearing: `Mira keeps the old bearing on the shelf over your bunk. When she can't sleep she reaches out and holds it, and it's cold, and she puts it back, and takes hold of you. "I'm only checking," she says.`,
    unknown: `The graph is still on the inside of Mira's locker. It stops halfway along. Under it she has written DO NOT FIX, and lately she has underlined that. She's asleep with one hand on the pipe and the other on you.`
  },
  amara: {
    window: `There's a line of tape down the middle of the bunk. Amara put it there. One side says HERS. The other says BY THE WINDOW, and there isn't a window. This morning you woke up on the wrong side of it, and so had she.`,
    light: `Every week you mend one light on this ship, and Amara holds the ladder. There aren't many left to do. "Then you'll go back to the first one, love, and start again," she says. "That's what a house is."`,
    none: `On the plan of the house in Lagos there was a gap where the bed goes. You drew one in last week, when Amara wasn't looking. "I saw that," she says. She'd like it a bit nearer to the window.`
  },
  sela: {
    argued: `Sela has put an argument down for nineteen hundred. It's about whose turn it is with the gray blanket. You've got your reasons ready, and she has four pages. She's looking forward to it so much that she has washed her hair.`,
    owned: `At nineteen hundred Sela reads to you, out of her pages. They used to be about what you'd got wrong. Tonight's is a list of what went well. "It is shorter," she says. "I have only just begun it."`,
    asked: `"Are you cold?" says Sela. She asks you every evening, and she waits for the answer, whatever else is going on. Tonight you tell her that you are. She thinks about it, and then she lifts up the edge of the blanket.`
  },
  vess: {
    line: `Vess is at the other end of the bunk, with her headset on. "Commander, Dawnbreak," she says. "Radio check." You're two feet away. You tell her that you can hear her. "Weather tonight," says Vess. "Rain."`,
    knock: `Vess still knocks. The hatch is open, and she has a cup in each hand, so she does it with her foot. "Come in," you say. She likes that part. She'd knock all day to hear it.`,
    backs: `In the evenings Vess sits with her back against yours and does the log. There's no hatch in between. When she's finished, she turns round. It used to take her an hour to do that. Tonight it was four minutes.`
  }
};
function sharedClosing(near) {
  if (!near.partner || !CLOSING_SHARED[near.who] || !state.romance[near.who]) return "";
  return CLOSING_SHARED[near.who][arcOf(near.who).close_did] || "";
}

// One thing that the two of you have been through: the worst hour, or a quarrel, or the hour out.
const SHARED_QUARREL = {
  lena: `You and Lena had one real quarrel, about whether you should have let her sleep. You wake her first now, every time.`,
  mira: `You and Mira had one real quarrel, over a valve that turned out to be shut. She wrote you a list afterward, and you keep to it.`,
  amara: `You and Amara had one real quarrel, about an onion. Since then, nobody aboard has eaten unless somebody saw them do it.`,
  sela: `You and Sela had one real quarrel, about something that you never asked her. You ask now. Mostly she has nothing to say, and she likes to be asked.`,
  vess: `You and Vess had one real quarrel, about a switch. Now, whichever of you goes off the air says good night first.`
};
const SHARED_DATE = {
  lena: () => `Lena still cuts your hair. One side always comes out longer.`,
  mira: () => `Mira's drum of stars is over your bunk. Some nights you both lie there and look for the way home.`,
  amara: () => `The swing is still up in the old cargo well. Amara has the first go in the morning, and you push.`,
  sela: () => state.flags.date_sela === "turned" ? `There's a drawing over Sela's bunk that looks like a potato. You did it, and she won't have it moved.` : `There's a drawing of you over Sela's bunk, and it hasn't got a face. She says that she isn't finished looking.`,
  vess: () => `Most mornings there's a washer in one of your boots. Vess says that it's how the film starts.`
};
function sharedEndingLine(near, title = "") {
  const quiet = title === "The Quiet Ship"; // nobody there has a "now"
  const f = state.flags, cold = CLOSE_PARTNERS.find(who => state.romance[who] && isAlive(who) && (state.promises[who] === "broken" || who === "sela" && f.sun_doctrine === "scrubbed") && (quiet || !(near && near.who === who)));
  if (cold) return `${coldOpening(cold)} ${coldReason(cold)}`;
  if (!near || near.away || !near.partner || !state.romance[near.who]) return "";
  const who = near.who, name = crewFirstName(who), arc = arcOf(who);
  if (f.press && f.press_who === who) return {
    sent: `${toldEnding("worst_job")} ${f.press_how === "gone" ? `${name} had gone in before you got there, and you let her finish.` : `You sent ${name}, and you waited outside.`}`,
    spared: `${toldEnding("worst_job")} It should have been ${name}'s, and you sent somebody else.`,
    self: `${toldEnding("worst_job")} ${name}'s name was down for it, and you went yourself.`
  }[f.press] + ({ rule: quiet ? ` ${name} heard every order first, after that.` : ` ${name} hears every order first now.`, held: quiet ? ` You talked about it, some nights, for as long as there were nights.` : ` Some nights the two of you still talk about it.` }[f.home_end] || (quiet ? ` The two of you never did talk about that.` : ` It's the one thing that the two of you don't talk about.`));
  if (quiet) return "";
  if (arc.quarrel && arc.mend) return ["made", "hers"].includes(arc.mend) ? SHARED_QUARREL[who] : `You and ${name} had one real quarrel, and you never finished it. You've both got very good at going round it.`;
  return f[`date_${who}`] && SHARED_DATE[who] ? (secondDate(who)?.shared || SHARED_DATE[who])() : "";
}

// Somebody who doesn't come to the door any more, and the order that did it.
function coldOpening(who) { return `${crewFirstName(who)} used to look for you at the end of the watch.`; }
function coldReason(who) {
  const f = state.flags, last = LIVING_CREW_KEYS.find(key => orderedIn(key, "lost the shared medical line to Lena")); // not prom_line_other: Amara's test writes that over
  if (state.promises[who] === "broken" && !(who === "elias" && f.file_late)) return { // as in closestLiving: he and you put it right
    lena: `That stopped when you ${last ? `let ${crewFirstName(last)} die to keep her` : `let somebody die to keep her`}. She'd asked you for one thing, and it was that you wouldn't.`,
    mira: `That stopped when you gave everybody's vote to a rule book. You'd told her that whoever was alive would decide.`,
    amara: `That stopped when you opened a vent with somebody breathing behind it. You'd given her your word.`,
    sela: `That stopped when you let frightened people take the vault away from her. You'd told her that you wouldn't.`,
    elias: `That stopped over the recording from Deck Four. He'd asked to have it from you, first and whole, and he didn't get it.`,
    tomas: f.crisisPath === "breath" || state.crisisPath === "breath" ? `That stopped when you sent people into the trunks. You'd promised him that the vault would pay first.` : `That stopped when you sent the vault's heat through the berths to save it. You'd promised him that people would come first.`
  }[who] || `That stopped, and you both know when.`;
  if (who === "sela" && f.sun_doctrine === "scrubbed") return `That stopped on the day that you painted over her circles.`;
  if (who === "tomas" && hasMark("tomas", "broke")) return `That stopped on the day that he told you he was going to pieces, and you told him about the future.`;
  return `That stopped, and you both know when.`;
}

// Everybody who lived, and whom the rest of the ending hasn't mentioned. It takes the place of a line about who you visited most.
const NOT_NAMED = {
  lena: [`Lena has the medbay door open, and a list of who's late for a checkup.`, `Lena counts everybody's fingers when they come in from outside. She does it out loud.`],
  elias: [`Elias still checks the doors at midnight, and then he checks them again.`, `Elias counts everybody out through the hatch, and then he counts them all back in.`],
  mira: [`Mira has found something that hums, and she's taking it apart.`, `Mira still wakes up at night, because nothing is humming.`],
  tomas: [`Tomas still puts out one bowl more than he needs, in case.`, `Tomas has soup on. He says that it's the best soup on the planet.`],
  amara: [() => state.flags.breath_answer === "garden" ? `Amara goes in and out of the empty growing bay with a twist of seed in her pocket. She's choosing where to start.` : `Amara sings in the growing bay, with the door open.`, `Amara keeps some of the ground in a jar, and she talks to it.`],
  jiro: [`Jiro reads out the position every four hours, whether or not anybody has asked.`, `Jiro writes down the position every four hours. It's always the same, and he's always pleased.`],
  sela: [`Sela lights the lamp at yellow, and people stop on their way past.`, `Sela takes her lamp out at yellow, and sets it down on the ice.`],
  vess: [`Vess reads the log out at night, and there's always somebody who says good night back.`, `Vess still does the log. She puts the weather in it now, because there is some.`]
};
function notNamedLine(title, text) {
  if (title === "The Quiet Ship" || title === "The Yellow Circle" || nearlyAlone()) return "";
  const missing = Object.keys(NOT_NAMED).filter(who => isAlive(who) && !text.includes(crewFirstName(who)));
  if (!missing.length) return "";
  if (title === "The Way Back") return `${namesOf(missing)} ${missing.length > 1 ? "have" : "has"} been up here since the last watch. Nobody could sleep.`;
  return missing.slice(0, 3).map(who => keptLine(who) || [NOT_NAMED[who][title === "Landfall" ? 1 : 0]].map(line => typeof line === "function" ? line() : line)[0]).join(" ");
}
