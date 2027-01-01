// Sunsplitter — scenes-145.js
// SUN-OWN-STORY-01 (L-107): each of the eight does one thing without asking you, and what you say to it changes them.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: unfit, unfit_hers, locked_in, off_duty, cold_water, six_percent, your_voice, her_voice, ladle, ladle_hers
//   (src/scenes-146.js has Tomas, Jiro and Vess, and want_left for whoever has died in between.)
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-136.js, whose places and guards these use.
//   A run has four stories in which somebody comes to you by themselves, as it had before. All eight take turns at them now: four people in one run, the
//   other four in the next (drawOwn, flags.own), and whoever was drawn and never got here comes first in the next. Six of them have two stories, the one here and the one in scenes-136.js, 138.js or 63.js, and get
//   the one that they haven't had lately. When somebody can't have theirs, somebody else stands in (ownStories). A run from before this has no
//   flags.own, and goes on as it was.
//   first half    the quiet stretch after the vault order (not Tomas, Jiro or Vess), the vault at night, or the corridor.
//   second half   two corridor hours later at the earliest, or after the late crisis, and always before the supper (LIVES_SECOND).
//   want_left comes once in a run at most, for the first of them.
//   To take them out: take the first name out of each row of OWN_STORIES.
// PRECONDITIONS: whoever it is alive and aboard, not the Commander's partner when it starts, and no promise to them broken (ownShut).
// STATE WRITES: flags own, own_was, want_<who>, had_<who>, want_at (the corridor hour of the last first half); cohesion; trust and affinity
//   for the one person; one memory each. Nothing that another scene's gates read. The heater's seam costs one supply to look at.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. Anybody else is named from isAlive or whoElse.
// CANON: what each of them wants is what they say on the crew sheet (src/crew-word.js, `want`). Amara had a brother (docs/STORY_BIBLE.md).
//   New here: he rang her on her birthday; and Sela has a ladle. No romance with any of the men.
// IMAGE: REUSE lena.jpg, quiet_elias.jpg, mira_arms_folded.jpg, quiet_mira.jpg, hydroponics_amara.jpg, quiet_amara.jpg, quiet_sela.jpg, sela.jpg, and
//   (people-free) spine_late_night.jpg. Wanted: Sela with a ladle behind her back that's too big to hide.
// CHRONOLOGY: a plain day in the middle of the run; some weeks later, or a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

const ownFlag = key => { const who = ownWho(key); return key === OWN_STORIES[who][0] ? `want_${who}` : key; };
function ownWho(key) { return Object.keys(OWN_STORIES).find(who => OWN_STORIES[who].includes(key)); }
function ownShut(who) { return ["elias", "tomas", "jiro"].includes(who) ? hisShut(who) || state.promises[who] === "broken" : herShut(who); }
// This run's four, or null for a run from before there was a draw. Whoever can't have theirs gives the place to the next who can.
function ownStories() {
  if (!state.flags.own) return null;
  // An alarm that took somebody else's place stays this run's one, or a third person's would come after it.
  const came = Object.values(OWN_ALARMS).find(key => state.flags[key] && !calledAlarm(key)), called = [...flagList("calls_drawn"), ...flagList("calls_had")]; // SUN-OTHER-FOUR-01
  const drawn = state.flags.own.split("-").map(key => came && Object.values(OWN_ALARMS).includes(key) ? came : key).filter(key => !came || key === came || ownWho(key) !== ownWho(came)), spare = Object.keys(OWN_STORIES).filter(who => !drawn.some(key => ownWho(key) === who)).sort((a, b) => called.includes(a) - called.includes(b) || callsMixed() && ALWAYS_TOLD.indexOf(a) - ALWAYS_TOLD.indexOf(b)).map(who => OWN_STORIES[who][0]);
  const all = [...drawn, ...spare], begun = all.filter(key => state.flags[ownFlag(key)]);
  const four = [...begun, ...all.filter(key => !begun.includes(key) && !ownShut(ownWho(key)))].slice(0, bigRun() ? OWN_DRAW - 1 : OWN_DRAW), alarms = Object.values(OWN_ALARMS), has = key => alarms.includes(key);
  if (!drawn.some(has) || four.some(has)) return four;
  const other = four.find(key => !begun.includes(key) && OWN_ALARMS[ownWho(key)] && !(callsMixed() && called.includes(ownWho(key)))); // SUN-WHOSE-ALARM-01: whoever's alarm it was can't have it, so it's somebody else's
  return four.map(key => key === other ? OWN_ALARMS[ownWho(key)] : key);
}
function ownHas(key) { return (ownStories() || []).includes(key); }
// Somebody else who's here, for a line in passing: the first of these who is alive and aboard.
function whoElse(...order) { return order.find(who => isAlive(who)) || null; }

function ownDue(who, id) {
  if (!state.flags.vault_sacrifice || !ownHas(OWN_STORIES[who][0]) || state.flags[`want_${who}`] || !hisClear(id) || hisJust(who)) return false;
  if (livesCast("sofa_new") && LIVES_BEATS.sofa_new.due(id)) return false; // scenes-147.js: that evening has one place
  if (OWN_LATE.includes(who)) return bandCorridor(id) || id === "act3_vault_face";
  // In the order that they were drawn: whoever has waited longest is first.
  const line = ownStories().map(key => [key, ownWho(key)]).filter(([key, other]) => !isOwnAlarm(key) && !OWN_LATE.includes(other) && !state.flags[ownFlag(key)] && !ownShut(other) && !hisJust(other));
  return line[0][1] === who && (bandCorridor(id) || herQuiet(id) || (id === "observation_nightshift" && !!state.flags.vault_sacrifice));
}
function ownBack(who, id) {
  return !!state.flags[`want_${who}`] && !state.flags[`had_${who}`] && !hisJust(who) &&
    (hisLate(id) || (bandCorridor(id) && hisClear(id) && act3SpineSpent() >= (state.flags.want_at || 0) + 2));
}
// Tomas, Jiro and Vess come aboard later, and have fewer places than the others: in the corridor theirs go ahead of everybody else's.
function ownTurn(id) { return bandCorridor(id) && [...Object.values(OWN_ALARMS), ...["vess", "jiro", "tomas"].flatMap(who => OWN_STORIES[who])].find(key => ownHas(key) && livesCast(key) && LIVES_BEATS[key].due(id)); }
function ownStart(who) { if (!isAlive(who)) return "lives_back"; state.flags.want_at = act3SpineSpent(); }
// Not Amara or Sela: they can only die in the lower ring, and that comes before all of this.
function ownGone() { return CREW_ORDER.find(who => state.flags[`want_${who}`] && !state.flags[`had_${who}`] && !isAlive(who)); }

livesAhead({ // scenes-139.js
  unfit: { cast: ["lena"], due: id => ownDue("lena", id) },
  locked_in: { cast: ["elias"], due: id => ownDue("elias", id) },
  cold_water: { cast: ["mira"], due: id => ownDue("mira", id) },
  your_voice: { cast: ["amara"], due: id => ownDue("amara", id) },
  ladle: { cast: ["sela"], due: id => ownDue("sela", id) },
  confession: { cast: ["tomas"], due: id => ownDue("tomas", id) },
  two_for_it: { cast: ["jiro"], due: id => ownDue("jiro", id) },
  mugs: { cast: ["vess"], due: id => ownDue("vess", id) },
  unfit_hers: { cast: ["lena"], due: id => ownBack("lena", id) },
  off_duty: { cast: ["elias"], due: id => ownBack("elias", id) },
  six_percent: { cast: ["mira"], due: id => ownBack("mira", id) },
  her_voice: { cast: ["amara"], due: id => ownBack("amara", id) },
  ladle_hers: { cast: ["sela"], due: id => ownBack("sela", id) },
  penance: { cast: ["tomas"], due: id => ownBack("tomas", id) },
  full_house: { cast: ["jiro"], due: id => ownBack("jiro", id) },
  six_mugs: { cast: ["vess"], due: id => ownBack("vess", id) },
  want_left: { cast: [], due: id => hisLate(id) && !!ownGone() && !CREW_ORDER.some(who => ["done", "left"].includes(state.flags[`had_${who}`])) }
});

// ─── For free time: what somebody has for you right now, as a choice, or null. ───
// Every story in OWN_STORIES, its two halves: how the button puts it, the flag that ends it, and the hour that its first half was in. Whoever starts one
// sets flags.lives_next to the screen to come back to: they all end in lives_back.
const OWN_OPEN = {
  unfit: ["Hear what Lena has written.", "It's about you.", "unfit_hers", "Look in on Lena."], locked_in: ["Ask Elias when he last slept.", "He's grayer than he was.", "off_duty", "Ask Elias how he's sleeping."],
  cold_water: ["Ask Mira what she has turned off.", "People are complaining.", "six_percent", "Go and see the heater."], your_voice: ["Find out who's on the intercom.", "It sounds just like you.", "her_voice", "Look in on Amara."],
  ladle: ["Ask Sela what she's hiding.", "It's behind her back.", "ladle_hers", "Ask Sela about the ladle."], confession: ["Sit down to supper with Tomas.", "He has something to say.", "penance", "Hear the rest from Tomas."],
  two_for_it: ["Help Jiro find the ship.", "He says that it takes two.", "full_house", "Go up for the four o'clock fix."], mugs: ["See what Vess has broken.", "That's the third.", "six_mugs", "Look in on Vess."],
  coat: ["Stand still for Elias.", "He has a piece of string.", "coat_done", "See what Elias has made."], pot: ["Take the tin from Tomas.", "He says that it's only dirt.", "pot_up", "Look in the tin with Tomas."],
  jiro_gap: ["Sit up with Jiro.", "Something's bothering him.", "star", "See why Jiro is running."], tune: ["See what Mira has made.", "It isn't a repair.", "hair", "Take Mira the music box."],
  jar: ["Ask Amara what's in the jar.", "It's making a noise.", "jar_open", "Open the jar with Amara."], words: ["Listen to Vess read.", "She isn't sure of one of the words.", "words_right", "Hear Vess get it right."],
  wire: [null, null, "wire_after", "Find out why Amara is ringing bells."], rounded: [null, null, "rounded_after", "See why Jiro is late."], // SUN-WHOSE-ALARM-01: nobody taps on an emergency
  red_light: [null, null, "red_light_after", "Ask Sela about the red tape."], good_night: [null, null, "good_night_after", "Sit by the radio with Vess."],
  bad_bread: [null, null, "bad_bread_after", "Ask Amara about the bread."], touchdown: [null, null, "touchdown_after", "See what Jiro is holding."], // SUN-NEW-ALARMS-01
  spots: [null, null, "spots_after", "Find Sela at the aft lock."], last_drill: [null, null, "last_drill_after", "Ask Vess about the string."]
};
const OWN_FIRST = { coat: "coat_measure" }, OWN_END = { jiro_gap: "star" }, OWN_AT = { coat: "his_at", pot: "his_at", jiro_gap: "his_at", tune: "her_at", jar: "her_at", words: "her_at", wire: "alarm_at", rounded: "alarm_at", red_light: "alarm_at", good_night: "alarm_at", bad_bread: "alarm_at", touchdown: "alarm_at", spots: "alarm_at", last_drill: "alarm_at" };
function ownReady(who) {
  const f = state.flags, key = isAlive(who) && (ownStories() || []).find(story => ownWho(story) === who);
  if (!key || !f.vault_sacrifice || (state.crisisPath != null && !hisLate("spine_late")) || f.lull) return null;
  const [order, why, back, again] = OWN_OPEN[key], ended = OWN_END[key] || (ownFlag(key) === key ? `${key}_end` : `had_${who}`);
  if (!f[ownFlag(key)]) return order && state.crisisPath == null && !ownShut(who) ? { text: `${order} ${why}`, next: OWN_FIRST[key] || key, alive: who } : null;
  return !f[ended] && (state.crisisPath != null || act3SpineSpent() > (f[OWN_AT[key] || "want_at"] || 0)) ? { text: again, next: back, alive: who } : null;
}

// ─── What it did to them. Text only. ───

// faction_split, and the ending: how each of them is now.
const OWN_NOW = {
  lena: { signed: `Lena is sitting down. She has her feet on the next chair, and she's telling somebody to bring her some water.`, sat: `Lena is sitting down. She has her feet on the next chair, and she's telling somebody to bring her some water.`,
    kept: `Lena eats standing up, between one person's knee and the next person's cough.` },
  elias: { round: `Elias is sitting with his back to the door. Everybody has seen it. Nobody says a word.`, both: `Elias is sitting with his back to the door. Everybody has seen it. Nobody says a word.`,
    watch: `Elias eats on his feet, where he can see both doors. He looks better for it.` },
  mira: { note: `When anybody gets something wrong, Mira tells them that she was wrong about the heater. She thinks that it helps. It does.`, again: `Mira has got up twice to turn something off. Nobody argues with her now. They wait until she sits down, and then they go on.`,
    get right() { return nearlyAlone() ? `Mira has written down that you said she was right, with the date.` : `Mira has told ${visibleLivingCrewCount() > 4 ? "four people" : "everybody"} that you said she was right. She gives them the date.`; },
    get shout() { return `Mira raised her voice at lunch, once, to see how it went. ${visibleLivingCrewCount() > 3 ? "Three people dropped their spoons" : nearlyAlone() ? "You dropped your spoon" : "Somebody dropped a spoon"}. She wrote that down.`; }, listen: `Mira is late. She has been to look at the heater. There's nothing wrong with it, she tells everybody, and she very nearly smiles.`,
    signed: `Mira is late. She has been to look at the heater. There's nothing wrong with it, she tells everybody, and she very nearly smiles.` },
  amara: { slice: `Amara has cut the loaf, and you take the first piece. They watch you chew it. Then the plate goes round.`, ears: `Amara holds a slice up to the lamp before she eats it. Then she passes it to you, and you do the same.`, beans: `It's beans. It's been beans for a week. Amara puts some more on your plate, and she looks very calm.`, // SUN-NEW-ALARMS-01
    cross: `Amara has counted the way out from every chair. She tells people, whether they ask or not.`, seeds: `Amara has put a seedling in the middle of the table. Nobody's allowed to breathe on it.`, drill: `Amara looks at her stopwatch, and at the hatch. Everybody at the table stops chewing.`,
    told: `Amara is telling them about her brother, in nobody's voice but her own. It's quieter than you'd expect. They lean in.`, flat: `Amara does you, to your face, with the pause. Everybody looks at you, to see whether they can laugh.`,
    badly: `Amara does you, to your face, with the pause. Everybody looks at you, to see whether they can laugh.`, grand: `Amara does everybody at the table, one after another. When somebody asks for Amara, she throws a crust at them.`,
    sorry: `Amara does everybody at the table, one after another. When somebody asks for Amara, she throws a crust at them.` },
  sela: { boiled: `There's a doll propped up by Sela's bowl. It has a new smile, and it looks as though it knows something.`, lamp: `Sela asks what day it is. It's after Thursday. She nods, and she goes on eating.`, glass: `Sela has brought the jar to supper. She turns it round, so that the doll can see who's there.`, // SUN-NEW-ALARMS-01
    first: `Sela has brought a screwdriver to supper. She has it next to her spoon.`, fed: `Sela looks into your bowl, to see that it's empty. Then she looks at you, to see that it was you.`, job: `Sela comes in late. "I was working," she says. She has been waiting to say it.`,
    asked: `Sela serves the soup. It's her ladle, and she looks at everybody before she decides how much.`, took: `Sela serves the soup. It's her ladle, and she looks at everybody before she decides how much.`,
    fair: `Sela serves the soup. It's her ladle, and she looks at everybody before she decides how much.`, own: `Sela serves the soup. It's her ladle, and she looks at everybody before she decides how much.`,
    mine: `Sela has your pen behind her ear. When you need to sign something, she lends it to you.`, given: `Sela lets her ladle go round the table by itself. She watches it the whole way.` },
  tomas: { too: `Tomas is eating while it's hot. He has a full bowl, and he isn't looking into anybody else's.`, no: `Tomas is eating while it's hot. He has a full bowl, and he isn't looking into anybody else's.`,
    sela: `Tomas asks Sela, across the table, what she thinks. "I have not finished listening," says Sela. He nods, and he goes on eating.`, vault: `Tomas is eating while it's hot. He's kept a place next to him, and he won't say who it's for.` },
  jiro: { pinned: `Somebody asks Jiro how heavy the soup will be, when you land. He works it out for them. It's rather heavier.`, seen: `Jiro has taken off his shoes under the table. He's getting his feet used to it, he tells you.`, receipt: `Jiro pats the pocket with his receipt in it, and he goes on eating.`, // SUN-NEW-ALARMS-01
    one: `Jiro gives somebody the time, and he says "about." Everybody looks up.`, aloud: `Jiro does the sum for the soup out loud. He gets it wrong, and he puts it right, and he goes on eating.`, night: `Jiro is telling them about the night that you flew the ship into a moon.`,
    lamp: `Jiro has sat down at the loud end. He's lost at cards already, and he's asking for the rule in writing.`, error: `Jiro has sat down at the loud end. He's lost at cards already, and he's asking for the rule in writing.`,
    chair: `Jiro has put out the chair next to his. He tells everybody who tries to sit in it that it's taken, until you do.`, asked: `Jiro has put out the chair next to his. "Would you like to sit here?" he says. He has been practicing.`,
    box: `Jiro has sat down at the loud end. He's lost at cards already, and he's asking for the rule in writing.`, mine: `Jiro has put out the chair next to his. He tells everybody who tries to sit in it that it's taken, until you do.` },
  vess: { doorway: `There's a bruise on your shin from Vess. She looks at it, under the table, and she goes pink.`, middle: `Vess is yawning. She slept for nine hours, and she's told everybody twice.`, signs: `Vess has white paint on her elbow. "People," she says, and she points round the table with her spoon.`, // SUN-NEW-ALARMS-01
    you: `Vess leans across, and she tells you good night. It's far too early. She says that she's practicing.`, all: `Vess has the crew list folded up in her sleeve. She looks round the table, and you see her lips move.`, log: `Vess has the radio next to her plate. It's on, and it hisses. Nobody asks her to turn it off.`,
    furious: `Vess has had a row with somebody, and they aren't speaking. She tells you all about it, twice.`, quiet: `Vess has had a row with somebody, and they aren't speaking. She tells you all about it, twice.`,
    boring: `Vess is complaining about the washing-up. Nobody's listening to her. She couldn't be happier.`, list: `Vess is complaining about the washing-up. Nobody's listening to her. She couldn't be happier.`,
    enough: `Vess drops a cup, by accident. "VESS!" says the whole table. She goes pink to the ears.`, together: `Vess drops a cup, by accident. "VESS!" says the whole table. She goes pink to the ears.` }
};
function ownHad(who) { return state.flags[`had_${who}`] || state.flags[`${OWN_ALARMS[who]}_end`]; } // SUN-WHOSE-ALARM-01
function ownNow(who) { return (isAlive(who) && (OWN_NOW[who] || {})[ownHad(who)]) || ""; }

const OWN_ENDS = {
  lena: { signed: `Lena takes one day off in seven. She does the forms for it herself, and she brings them to you to sign.`, sat: `Lena goes to bed when she's told. You have to say it twice, and mean it.`, kept: `Lena never did get her day off. She has it in writing that you owe her one.` },
  elias: { round: `You do one round a week, so that Elias doesn't have to. He tells you which doors you got wrong.`, both: `You and Elias walk the last round together. When he gets to the last door, he takes its word for it.`, watch: `Elias still walks the spine every night. Somebody leaves a cup for him at each end.` },
  mira: { note: `You've kept Mira's note about the heater. It says that she was wrong, and it's initialed.`, again: `Mira turns off one thing a month without asking anybody. She's right about nine in ten.`, shout: `Mira frightens people on purpose now, when it matters. She says that a number on its own isn't enough.`, right: `Mira was right once in front of everybody, about the heater. She'll still give you the date.`,
    listen: `The heater has never broken down again. Mira still goes to see it.`, signed: `There are two letters scratched in the back of the heater, where nobody looks. It has never broken down again.` },
  amara: { slice: `Amara bakes every other day. You get the first slice, and nobody has looked at your eyes for a long time.`, ears: `You go through the barley with Amara, every harvest, one ear at a time. Neither of you has missed one yet.`, beans: `Amara grows beans where the barley was. She says that no bean has ever lied to her.`, // SUN-NEW-ALARMS-01
    cross: `The wire is back on the fire alarm. Amara tests it every Sunday, and then she tells you off about something, to be fair.`, seeds: `Something is growing from the seeds that you gave Amara. She won't say what it is until she's sure.`, drill: `Amara still rings the bell at four in the morning. Everybody's out in fifty seconds.`,
    told: `People ask Amara how she is, and they wait for the second answer.`, flat: `Somebody sings to Amara once a year, at six in the morning, flat.`, badly: `You do an Amara over the intercom, on bad days. It hasn't got any better.`, grand: `Amara still says that she's grand. She does it now in a voice that means the opposite.`, sorry: `It's written in Amara's book that you said sorry. It has a page to itself.` },
  sela: { boiled: `There's a doll on Sela's pillow with a crooked smile. It's the cleanest thing aboard.`, lamp: `Somewhere behind you there's a doll with a lamp round its neck. Sela can tell you how far back it is.`, glass: `There's a doll in a jar on Sela's shelf. Every morning she turns it round, so that it can see the room.`, // SUN-NEW-ALARMS-01
    first: `There's a roll of red tape on a hook, and Sela's name is over it. Most days nobody needs it.`, fed: `Sela asks you if you've eaten. You've stopped lying to her about it.`, job: `It says so on the roster: "Sela. Finds what is wrong." She has asked for it in ink.`,
    asked: `Sela owns one ladle. She asked for it.`, took: `Sela owns one ladle. She wouldn't take no for an answer.`, fair: `Sela serves the soup. If you've been unkind to anybody, you get less.`, own: `Sela serves the soup. Nobody put her in charge of it but Sela.`, mine: `Everything that you sign, you sign with Sela's pen.`, given: `Sela has a shelf now. There's a ladle on it, and nobody touches it without asking.` },
  tomas: { too: `Tomas sleeps. He says that it's the oddest thing.`, no: `Tomas asked you to forgive him for eating the seeds, and you said no. He says that he sleeps better for having asked.`, sela: `Every week Tomas asked Sela if she'd forgiven him. "Not yet," she said. Then one day she stopped saying it.`, get vault() { return state.flags.turn_stop === "vault" ? `Tomas went and talked to the vault once a week, until you cut it loose. He says that they never once told him no.` : `Tomas goes and talks to the vault once a week. He says that they've never once told him no.`; } },
  jiro: { pinned: `The numbers for the landing are still up by the galley door. People have written on them what they'll do first.`, seen: `Jiro told you once what he sees when he thinks of landing. He practices standing on one foot now.`, receipt: `Jiro still has your receipt for one landing. He asks you, now and then, whether the drawer's locked.`, // SUN-NEW-ALARMS-01
    one: `Jiro does the fix once. Some nights he stands there afterward, with his hand on the page, and then he goes to bed.`, aloud: `Jiro reads his numbers out loud now. Somebody always reads them back.`, night: `There's a page in your writing over Jiro's desk. According to it, you're all inside a moon.`,
    lamp: `The four o'clock fix still takes more people than it needs.`, error: `The four o'clock fix still takes more people than it needs.`, chair: `There are two chairs in observation. One of them has your shape in it now.`, asked: `Jiro asks people to come and sit with him. He doesn't give a reason any more.`, box: `There's a box in observation with COMMANDER on it. It's to sit on.`, mine: `There are three chairs in observation. One of them is yours, and Jiro will say so to anybody.` },
  vess: { doorway: `Vess hasn't walked in her sleep since the night that she fell over you. She says that she's afraid of the bruises.`, middle: `Vess has the bunk in the middle. She counts people in her sleep, and she gets it right.`, signs: `It still says PEOPLE on every door of the ship. Nobody has wanted to paint it out.`, // SUN-NEW-ALARMS-01
    you: `Vess says good night to you, every night, and she waits until you've said it back.`, all: `Vess reads out the names every night. They're all alive, and they all answer.`, log: `Vess leaves the radio on at night. She doesn't talk to it. She likes to know that it's there.`,
    furious: `Vess loses her temper about twice a week. She's getting very good at it.`, quiet: `Vess is told to keep it down about twice a week. She writes it in the log.`, boring: `Vess hates the washing-up. She has never missed a turn.`, list: `Vess hates the washing-up. She has never missed a turn.`, enough: `There are six mugs left aboard. Vess looks after them.`, together: `There are a few mugs left aboard. You and Vess get the tins.` }
};
function ownEndingLine() { return CREW_ORDER.filter(isAlive).map(who => (OWN_ENDS[who] || {})[ownHad(who)]).filter(Boolean).join("\n\n"); }

// The first of somebody's own rows on the crew sheet, once it's over (src/crew-word.js).
const OWN_MOODS = {
  lena: { signed: `Had a lie-in this week. She's told everybody, as a warning.`, sat: `Had a lie-in this week. She's told everybody, as a warning.`, kept: `Tired. She'd like it noted that she asked.` },
  elias: { round: `Slept until six. Nobody has dared to mention it.`, both: `Slept until six. Nobody has dared to mention it.`, watch: `On his feet, and glad to be asked.` },
  mira: { note: `Being kind to people who get things wrong. It's alarming.`, again: `Looking at one of your switches.`, right: `Pleased. She has the date written down.`, shout: `Working out how loud to be.`, listen: `Not listening for anything.`, signed: `Not listening for anything.` },
  amara: { slice: `Baking. Cut yourself a piece, and let them see you do it.`, ears: `Wants to borrow your eyes, later, for the barley.`, beans: `Calm. It's the beans.`, // SUN-NEW-ALARMS-01
    cross: `Slept. She'd been wanting somebody to shout at her.`, seeds: `Has something in her shirt pocket. She says it's sprouting.`, drill: `Timing people.`,
    told: `Talking about herself, now and then. She stops when she notices.`, flat: `Humming. It's flat.`, badly: `Still laughing about it.`, grand: `Being asked how she is. She hates it. She's stopped hiding.`, sorry: `You're "love" again.` },
  sela: { boiled: `Sewing. It's a very small hat.`, lamp: `Counting days, on somebody else's battery.`, glass: `Turning a jar round.`, // SUN-NEW-ALARMS-01
    first: `Has a screwdriver. Is looking for somebody to show her what else it does.`, fed: `Watching what you eat.`, job: `At work. She'd like you to know that.`,
    asked: `Working out what else she wants.`, took: `Working out what else she wants.`, fair: `Watching how you talk to people. It'll be in the soup.`, own: `Watching how you talk to people. It'll be in the soup.`, mine: `Writing something down, with your pen.`, given: `Getting used to it.` },
  tomas: { too: `Had seconds.`, no: `Had seconds.`, sela: `Waiting to be told. He doesn't seem to mind.`, vault: `Had seconds. He talked to somebody first.` },
  jiro: { pinned: `Being asked about the landing. He's pretending to mind.`, seen: `Thinking about his feet.`, receipt: `Has a receipt, and will show it to anybody.`, // SUN-NEW-ALARMS-01
    one: `Said "about," twice, in one day.`, aloud: `Talking to himself, in numbers.`, night: `Telling people about the moon.`,
    lamp: `In company. He's complaining about the noise.`, error: `In company. He's complaining about the noise.`, chair: `Keeping your chair for you.`, asked: `Asking people things. He's surprised at how often they say yes.`, box: `In company. He's complaining about the noise.`, mine: `Keeping your chair for you.` },
  vess: { doorway: `Slept through. She looked outside her door first.`, middle: `Slept for nine hours. Ask her. She's hoping that you will.`, signs: `Has paint on her. Won't say where the rest of it is.`, // SUN-NEW-ALARMS-01
    you: `Looking forward to tonight. She only wants to say two words.`, all: `Learning everybody's middle names, for the list.`, log: `Listening to nothing, on the radio. She says that it's a good night for it.`,
    furious: `Not speaking to somebody. It's going very well.`, quiet: `Being quiet. You can hear it from here.`, boring: `On the washing-up. Ask her about it. She'd love you to.`, list: `On the washing-up. Ask her about it. She'd love you to.`, enough: `Carrying a mug with both hands.`, together: `Drinking out of a tin. She won't say why.` }
};
function ownMood(who) { return (OWN_MOODS[who] || {})[ownHad(who)] || ""; }

registerScenes({

  // ═══ Lena ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.unfit | WRITES: want_lena by choice | DEATH: none | IMAGE: REUSE images/lena.jpg
  unfit: {
    image: "images/lena.jpg",
    onEnter: () => ownStart("lena"),
    get text() {
      return `Lena wants you to go to bed. You've said no three nights running, so tonight she has done it on paper. She reads it out.

"'The Commander is unfit for duty for twenty-four hours,'" says Lena. "'Four hours' sleep since Sunday. Put salt in the coffee. Said good night to a door.'" She turns the page round. "It needs two doctors to sign it. I've signed it twice."${isAlive("elias") ? `

"It's legal," says Elias. He reads the form again. "I'd qualify."` : ""}`;
    },
    choices: [
      { text: "Go to bed. She can have the ship for a day.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_lena: "slept" }, affinity: { lena: 5 }, trust: { lena: 5 }, remember: "Lena took you off duty for a day, on paper, and you went.",
        reply: [{ who: "lena", text: `She takes your boots, so that you can't change your mind. The last thing you hear is Lena on the intercom. No, they can't talk to the Commander, and does it hurt when they press on it?` }] },
      { text: "Tear it up. You're still in command.", next: "lives_back", effects: { cohesion: -1 }, flag: { want_lena: "torn" }, trust: { lena: -4 }, remember: "Lena tried to take you off duty, and you tore it up.",
        reply: [{ who: "lena", text: `Lena picks up both halves, and she puts them in her pocket. "Of course," she says. She's polite to you for nine days.` }] },
      { text: "Send her to bed instead. She hasn't slept either.", next: "lives_back", flag: { want_lena: "first" }, affinity: { lena: 6 }, trust: { lena: 2 }, remember: "Lena tried to take you off duty. You sent her to bed instead.",
        reply: [{ who: "lena", text: `"I'm a doctor," says Lena. "It's different." She hears herself say it. She crosses out your name, and writes in her own. "Two hours," she says.` }] }
    ]
  },

  // PRE: LIVES_BEATS.unfit_hers | WRITES: had_lena by choice | DEATH: none | IMAGE: REUSE images/lena.jpg
  unfit_hers: {
    image: "images/lena.jpg",
    onEnter: () => { if (!livesCast("unfit_hers")) return "lives_back"; },
    get text() {
      const open = {
        slept: `Lena is at your hatch, long after lights out. "I had your job for a day," she says. "Nobody told me where it hurt. They kept asking me where we were going. I hid in the linen store and counted sheets."`,
        torn: `Lena is asleep on the floor of medbay, sitting up. She hasn't told anybody to sit down since you tore up her page, and ${nearlyAlone() ? "you've" : "people have"} started to miss it. She opens one eye. "I can't sign my own," she says. "I tried."`,
        first: `Lena slept for nine hours, the time that you sent her to bed. Somebody cut a hand, and they put a plaster on it and let her sleep. She has kept the plaster. "It was on crooked, and it was fine," she says. "I've been awake since I was twenty-six, in case somebody cut their hand."`
      }[state.flags.want_lena];
      return `${open}

She has the same form with her. ${state.flags.want_lena === "first" ? "It's still got her own name on it" : "This time it's her own name on it"}, and the line for the second signature is empty.${state.dying && state.dying.lena ? `

"You know what my scans say," says Lena. "I don't want to be awake for all of what's left."` : ""}`;
    },
    choices: [
      { text: "Sign it. Give her the day off.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_lena: "signed" }, affinity: { lena: 6 }, trust: { lena: 6 }, remember: "You signed Lena off duty for a day, and she went.",
        reply: [{ who: "lena", text: `She reads it twice, to see if there's a mistake in it. In the morning there's a note on the door of medbay. BACK TOMORROW. IF YOU'RE BLEEDING, PRESS ON IT.` }] },
      { text: "Sit with her until she's asleep.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_lena: "sat" }, affinity: { lena: 8 }, trust: { lena: 4 }, remember: "You sat with Lena until she went to sleep.",
        reply: [{ who: "lena", text: `"If you hold my hand, I'll break it," says Lena. She lasts four minutes. When you get up to go, she tells you to stand up straight. Her eyes are shut.` }] },
      { text: "Say no. You can't spare her yet.", next: "lives_back", flag: { had_lena: "kept" }, trust: { lena: 3 }, remember: "Lena asked you for a day off, and you couldn't give it to her.",
        reply: [{ who: "lena", text: `"No," says Lena. "I'd have said the same." It takes her two goes to get up. "Put me down for tomorrow, too," she says.` }] }
    ]
  },

  // ═══ Elias ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.locked_in | WRITES: want_elias by choice | DEATH: none | IMAGE: images/locked_in.jpg (Elias, through the window in the door)
  locked_in: {
    image: "images/locked_in.jpg", // SUN-GPT-PICTURES-08
    onEnter: () => ownStart("elias"),
    get text() {
      const loud = whoElse("amara", "vess", "mira", "lena");
      return `You can't get out of your berth. It's four in the morning, and Elias has locked everybody in.${loud ? ` You can hear ${crew[loud].first} shouting.` : ""}

"It isn't an alarm," says Elias, through the door. "I went to sleep standing up tonight, at door seven. I don't know who went past me."

He sounds very tired.

"If nobody can go anywhere, I can shut my eyes," he says. "I only want an hour. I know what it looks like."`;
    },
    choices: [
      { text: "Order the doors unlocked. Nobody gets locked in on this ship.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_elias: "opened" }, trust: { elias: -2 }, remember: "Elias locked everybody in so that he could sleep. You made him open the doors.",
        reply: [{ who: "elias", text: `"Commander," says Elias. The locks go back, one after another. He stands at each door until whoever's inside has had a look at him. He doesn't explain.` }] },
      { text: "Let him sleep. You'll calm the others down.", next: "lives_back", effects: { cohesion: -1 }, flag: { want_elias: "hour" }, affinity: { elias: 5 }, trust: { elias: 6 }, remember: "Elias locked everybody in so that he could sleep. You let him.",
        reply: [`You call along the row that it's all right. Somebody calls back that it isn't. Then you hear his breathing change. It's nearer to five hours. Nobody makes a sound.`] },
      { text: "Take him off duty. Nobody ever has.", next: "lives_back", flag: { want_elias: "off" }, affinity: { elias: 6 }, trust: { elias: 4 }, remember: "You told Elias that he was off duty. Nobody ever had.",
        reply: [{ who: "elias", text: `"Say that again," says Elias. You say it again. The locks go back. He's standing there with his boots in his hand, looking for whoever it is that takes over from him.` }] }
    ]
  },

  // PRE: LIVES_BEATS.off_duty | WRITES: had_elias by choice | DEATH: none | IMAGE: REUSE images/quiet_elias.jpg
  off_duty: {
    image: "images/quiet_elias.jpg",
    onEnter: () => { if (!livesCast("off_duty")) return "lives_back"; },
    get text() {
      const guard = whoElse("amara", "tomas", "sela", "vess", "mira", "jiro", "lena");
      if (state.flags.want_elias === "hour" && guard) return `Somebody's guarding the berths at four in the morning, and it isn't Elias. It's ${crew[guard].first}, in a blanket, with a saucepan. They've made a list among themselves, so that he can sleep.

He isn't asleep. He's at the bend in the corridor, in his socks, watching it being done wrong.

"With a saucepan," says Elias, under his breath. "I can't take over. They've got a list." He rubs his face. "I don't know what I'm for."`;
      if (state.flags.want_elias === "off") return `Elias is at your hatch in the middle of the night, in his socks.

"I've been off duty for two hours," he says. "You told me to try it."

You ask him how it's going.

"I lay down," says Elias. "I looked at the ceiling. There's a bolt missing. Then I sat on the edge for a bit." He looks at the corridor, and at his own feet. "What do people do?"`;
      if (keysOnHook()) return `Elias puts one key on your desk, and he lines it up with the edge.

"I locked people in, so that I could sleep," he says. "The rest are on the hook, in the galley. This one does the berths, and nobody had thought to ask me for it. So I've brought it."

He hasn't taken his finger off it yet. He looks as if he hasn't slept since.`;
      if (state.flags.packs === "keys") return `Elias puts his watch sheet on your desk, and he lines it up with the edge.

"I locked people in, so that I could sleep," he says. "You've had my keys since the packs, and you left me the watch. If it was anybody else, I'd have had it off them that night. So I've brought it."

He hasn't taken his finger off it yet. He looks as if he hasn't slept since.`;
      return `Elias puts all his keys on your desk, and he lines them up with the edge.

"I locked people in, so that I could sleep," he says. "If it was anybody else, I'd have had the keys off them that night. You didn't ask for them. So I've brought them."

He hasn't let go of the ring yet. He looks as if he hasn't slept since.`;
    },
    choices: [
      { text: "Send him to bed. You'll do his round for him.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_elias: "round" }, affinity: { elias: 6 }, trust: { elias: 6 }, remember: "You walked Elias's round for him, and he slept.",
        reply: [{ who: "elias", text: `He tells you what order the doors go in, twice. When you get back he's asleep in your chair, with one hand flat on the deck, so that he'd feel it if anybody ran.` }] },
      { text: "Walk the round together. Then you both stop for the night.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_elias: "both" }, affinity: { elias: 8 }, trust: { elias: 4 }, remember: "You and Elias walked the round together, and then you both stopped.",
        reply: [{ who: "elias", text: `At the last door he puts out his hand for the handle, and he doesn't touch it. "It's shut," says Elias. In all this time he has never taken a door's word for it.` }] },
      { text: "Give him back his watch. You only sleep because he's there.", next: "lives_back", effects: { integrity: 1 }, flag: { had_elias: "watch" }, trust: { elias: 8 }, remember: "You told Elias that you sleep because he's on watch.",
        reply: [{ who: "elias", text: `"I didn't know that you did," says Elias. "Sleep." He goes off to find his boots. You hear him go by at four, and at five.` }] }
    ]
  },

  // ═══ Mira ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.cold_water | WRITES: want_mira by choice | DEATH: none | IMAGE: REUSE images/mira_arms_folded.jpg
  cold_water: {
    image: "images/mira_arms_folded.jpg",
    onEnter: () => ownStart("mira"),
    get text() {
      const doubt = whoElse("elias", "lena", "jiro", "tomas", "vess");
      return `Mira has turned off the hot water for the whole ship, without asking anybody. ${visibleLivingCrewCount() < 3 ? "You find out with soap in your hair." : "There are people at your hatch with soap in their hair."}

"The heater's going to split," says Mira. "Along the back seam, in nine days. I'm ninety-four percent sure."

${doubt ? `"It sounds all right to me," says ${crew[doubt].first}.

"It sounds all right NOW," says Mira.` : `It sounds all right to you.`} "If I'm right, somebody gets burned. If I'm wrong, somebody gets cold. I can do that one in my head."`;
    },
    choices: [
      { text: "Back Mira. Everybody washes in cold water.", next: "lives_back", effects: { cohesion: -2 }, flag: { want_mira: "off" }, affinity: { mira: 4 }, trust: { mira: 7 }, remember: "Mira turned off the hot water without asking, and you backed her.",
        reply: [{ who: "mira", text: `"Good," says Mira. She'd got eleven pages ready, and she doesn't know what to do with them. She gives them to you anyway.` }] },
      { text: "Overrule Mira. Turn it back on.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_mira: "on" }, trust: { mira: -5 }, remember: "Mira turned off the hot water without asking, and you had it turned back on.",
        get reply() { return [{ who: "mira", text: `She does it herself, in front of you. "It's on," says Mira. "I've written down the time, and who said so." ${nearlyAlone() ? "She doesn't look at you." : "Down the corridor somebody cheers. She doesn't look round."}` }]; } },
      { text: "Have Mira open it up. You want to see this crack.", next: "lives_back", effects: { supplies: -1 }, flag: { want_mira: "apart" }, affinity: { mira: 5 }, trust: { mira: 3 }, remember: "Mira turned off the hot water without asking. You told her to take the heater apart.",
        reply: [{ who: "mira", text: `"That's eleven hours," says Mira. She already has the spanner in her hand.` }] }
    ]
  },

  // PRE: LIVES_BEATS.six_percent | WRITES: had_mira by choice | DEATH: none | IMAGE: REUSE images/quiet_mira.jpg
  six_percent: {
    image: "images/quiet_mira.jpg",
    onEnter: () => { if (!livesCast("six_percent")) return "lives_back"; },
    get text() {
      if (state.flags.want_mira === "on") return `The heater split in the night, the way Mira said it would. Nobody's hurt. She had put a tank under it, and slept in front of it every night.

She's wet to the shoulders. ${state.flags.months ? `"I said nine days," says Mira. "It waited until I'd nearly stopped looking at it."` : `"Eight days and twenty hours," says Mira. "I said nine."`}

She doesn't look pleased.

Mira: I should have told you that I was frightened. I thought you'd see it from the number.`;
      if (state.flags.want_mira === "apart") return `There was a crack in the heater, as long as a fingernail. Mira mended it, and the water has been hot for weeks. Tonight you find her on the floor in front of it, in the dark.

"It isn't doing anything," says Mira.

You ask her if that's bad.

"No. It's mended." She sounds quite lost. "Everything that I mend, I'm back there in a week. I don't know what comes next. I've never got this far."`;
      return `Mira was wrong about the heater. She has it in pieces, all round her on the floor.

"There's nothing the matter with it," she says. "${state.flags.months ? "Nine days of cold water, and then all the rest of it, because I wanted to be sure" : "Nine days of cold water"}. I was ninety-four percent sure. This is the six."

${nearlyAlone() ? "She has written you a note" : "She has written a note to everybody aboard"}. I WAS WRONG ABOUT THE HEATER. M. SOLIS. ${nearlyAlone() ? "She holds it out" : "She holds out yours"}.

"You backed me," says Mira. "I'd like you to be angry now, please. I've left time for it."`;
    },
    get choices() {
      if (state.flags.want_mira === "on") return [
        { text: nearlyAlone() ? "Tell her that she was right." : "Tell everybody that she was right. You'll say so at supper.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_mira: "right" }, affinity: { mira: 4 }, trust: { mira: 9 }, remember: nearlyAlone() ? "Mira was right about the heater, and you said so." : "Mira was right about the heater, and you said so in front of everybody.",
        reply: [{ who: "mira", text: `She listens to all of it with her head down. "It was ten past four," says Mira, when you've finished. "You left that out." She's red to the ears.` }] },
        { text: "Tell her to shout, next time. Numbers don't sound frightened.", next: "lives_back", flag: { had_mira: "shout" }, affinity: { mira: 7 }, trust: { mira: 5 }, remember: "Mira was right about the heater. You told her to shout next time.",
        reply: [{ who: "mira", text: `"How loud?" says Mira. You tell her to try it. ${visibleLivingCrewCount() > 2 ? "It brings two people running with fire extinguishers" : nearlyAlone() ? "It goes all the way down the spine, and it comes back" : "It brings somebody running with a fire extinguisher"}. "I see," she says. "That's much quicker."` }] }
      ];
      if (state.flags.want_mira === "apart") return [
        { text: "Sit down and listen to it. She could use the company.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_mira: "listen" }, affinity: { mira: 9 }, trust: { mira: 4 }, remember: "You sat in the dark with Mira, and listened to something that stayed mended.",
        reply: [{ who: "mira", text: `It hums. Now and then it ticks. "That's the casing," says Mira. "It's meant to." Some time later she says, "I could mend something else," and she doesn't get up.` }] },
        { text: "Have her sign it. It's good work.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_mira: "signed" }, affinity: { mira: 5 }, trust: { mira: 7 }, remember: "Mira mended something, and it stayed mended. She put her initials on it.",
        reply: [{ who: "mira", text: `She takes a long time to choose the place. It's round the back, where nobody will ever see it. "I only sign for faults, as a rule," says Mira.` }] }
      ];
      return [
        { text: "Keep the note. You aren't angry.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_mira: "note" }, affinity: { mira: 7 }, trust: { mira: 6 }, remember: "Mira was wrong about the heater, and she wrote everybody a note.",
        reply: [{ who: "mira", text: `She watches to see where you put it. It goes in your top pocket. "People generally throw them away," says Mira. You hadn't known that there had been others.` }] },
        { text: "Tell her to do it again. Ninety-four percent is good enough.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_mira: "again" }, affinity: { mira: 5 }, trust: { mira: 8 }, remember: "Mira was wrong about the heater. She'd do the same again, and you told her to.",
        reply: [{ who: "mira", text: `"I would," says Mira. "At ninety-four percent. Yes." She looks at you to see if it's a trick. She writes that down on the back of the note, with the time.` }] }
      ];
    }
  },

  // ═══ Amara ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.your_voice | WRITES: want_amara by choice | DEATH: none | IMAGE: REUSE images/hydroponics_amara.jpg
  your_voice: {
    image: "images/hydroponics_amara.jpg",
    onEnter: () => ownStart("amara"),
    get text() {
      return `You're brushing your teeth when you hear yourself on the intercom.

"This is the Commander," says your voice. "Everybody is to stop work at noon. That's an order."

It's Amara, in the growing bay, with the microphone in her lap. "I do everybody, love," she says. "For the beans."

You ask her why today.

"It's my birthday," says Amara. "Not one of you ever asked me when it is. So who could get me the day off? You could."`;
    },
    choices: [
      { text: "Have everybody sing to her. You take the microphone.", next: "lives_back", effects: { cohesion: 2 }, flag: { want_amara: "sung" }, affinity: { amara: 5 }, trust: { amara: 5 }, remember: "Amara used your voice to give herself a birthday. You had the whole ship sing.",
        reply: [{ who: "amara", text: `It comes back down the corridors, in at least three tunes. "Would you listen to the state of that," says Amara. She has turned her back. She doesn't turn round until it's over.` }] },
      { text: "Ask her to do Amara. She does everybody else.", next: "lives_back", flag: { want_amara: "asked" }, affinity: { amara: 8 }, trust: { amara: 3 }, remember: "Amara does everybody's voice. You asked her to do her own.",
        reply: [{ who: "amara", text: `She opens her mouth, and nothing comes. She laughs. "Give me a minute," says Amara. You've never seen her stuck before. "I don't believe I've got one, love," she says.` }] },
      { text: "Forbid it. Nobody gives orders in your voice.", next: "lives_back", effects: { integrity: 1, cohesion: -1 }, flag: { want_amara: "never" }, trust: { amara: -5 }, remember: "Amara used your voice to give herself a birthday, and you told her never to do it again.",
        reply: [{ who: "amara", text: `"Right you are, Commander," says Amara. She winds the wire round the microphone very neatly, and she goes back to work.` }] }
    ]
  },

  // PRE: LIVES_BEATS.her_voice | WRITES: had_amara by choice | DEATH: none | IMAGE: REUSE images/quiet_amara.jpg
  her_voice: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!livesCast("her_voice")) return "lives_back"; },
    get text() {
      if (state.flags.want_amara === "asked") return `Amara has been practicing her own voice, since you asked for it. "Don't look at me," she says. So you look at the beans.

It's quiet and slow, and there aren't any jokes in it.

"I'm Amara Vale. I'd a brother. He rang me every birthday at six in the morning, and he sang it flat on purpose." It stops. "Nobody rang this year."

"That's her," says Amara. "She's not much of a laugh, is she?"`;
      if (state.flags.want_amara === "never") return `The ship has gone flat, and you know why. Nobody's doing the voices. Amara has called you "Commander" ever since you told her never to use yours.

${nearlyAlone() ? `Neither of you has said a word about it.` : `People have begun to come and see you about it.`}${!nearlyAlone() && isAlive("elias") ? ` "I'd got used to being the beans' favorite," says Elias.` : ""}

You're outside the growing bay. She has her back to you, and she's working. The microphone's on its hook, by your hand.`;
      const asks = whoElse("sela", "elias", "jiro", "tomas", "mira", "lena", "vess");
      if (!asks) return `"You won't leave me alone," says Amara. She has shut your hatch, and she's leaning on it.

It's been like this since her birthday. Now there's only you left to ask, and you've asked her what she was like when she was six.

"I say 'I'm grand,' and you're meant to go away," says Amara. "Now you stand there and wait for the next bit." She has gone a bit pink. "I haven't got a next bit, love."`;
      return `"They won't leave me alone," says Amara. She has shut your hatch, and she's leaning on it.

It's been like this since you had them sing. ${crew[asks].first} wants to know what she was like when she was six.

"I say 'I'm grand,' and they're meant to go away," says Amara. "Now they stand there and wait for the next bit." She has gone a bit pink. "I haven't got a next bit, love."`;
    },
    get choices() {
      if (state.flags.want_amara === "asked") return [
        { text: "Ask to hear more of her.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_amara: "told" }, affinity: { amara: 9 }, trust: { amara: 4 }, remember: "Amara does everybody's voice. You've heard her own.",
        reply: [{ who: "amara", text: `So you get the time that he fell in the slurry pit, and the time that she did. It's an hour before one of the jokes gets back in. "There, now," says Amara. "I was wondering where I'd got to."` }] },
        { text: "Sing it to her. Flat.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_amara: "flat" }, affinity: { amara: 8 }, trust: { amara: 6 }, remember: "You sang to Amara, flat, the way her brother did.",
        reply: [{ who: "amara", text: `She lets you get to the end of it. She has both hands over her mouth. "Flatter," says Amara, when she can. You do it again. It isn't hard.` }] }
      ];
      if (state.flags.want_amara === "never") return [
        { text: "Do Amara over the intercom. Badly.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_amara: "badly" }, affinity: { amara: 9 }, trust: { amara: 4 }, remember: "You did an Amara over the intercom, for the whole ship. It was terrible.",
        reply: [`"Would you look at the state of ye," you tell the whole ship. There's a long silence. Then your own voice comes out of the speaker, perfect. "This is the Commander," it says. "That was a disgrace."`] },
        { text: "Go in and say sorry.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_amara: "sorry" }, affinity: { amara: 4 }, trust: { amara: 9 }, remember: "You told Amara that you were sorry about her birthday.",
        reply: [{ who: "amara", text: `"It's forgotten, love," says Amara. It isn't. It's in her book, with the date and the time, and she shows you. But it was "love."` }] }
      ];
      return [
        { text: "Ask her again. This time, wait for the next bit.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_amara: "told" }, affinity: { amara: 9 }, trust: { amara: 4 }, remember: "You asked Amara about herself, and you waited for the answer.",
        reply: [{ who: "amara", text: `"Small," says Amara. You wait. She looks at the hatch. "I'd a brother who was smaller," she says, and she sits down. She talks until two.` }] },
        nearlyAlone() ? { text: "Offer to stop asking.", next: "lives_back", flag: { had_amara: "grand" }, affinity: { amara: 5 }, trust: { amara: 5 }, remember: "You kept asking Amara how she was. She isn't used to it.",
        reply: [{ who: "amara", text: `"You will not!" says Amara. She's shocked. "You mean it, you creature." She goes off to think of something else for you to ask.` }] }
        : { text: "Offer to call them off.", next: "lives_back", flag: { had_amara: "grand" }, affinity: { amara: 5 }, trust: { amara: 5 }, remember: "The whole ship started asking Amara how she was. She isn't used to it.",
        reply: [{ who: "amara", text: `"You will not!" says Amara. She's shocked. "They mean it, the creatures." She goes off to be asked something else.` }] }
      ];
    }
  },

  // ═══ Sela ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.ladle | WRITES: want_sela by choice | DEATH: none | IMAGE: REUSE images/quiet_sela.jpg
  ladle: {
    image: "images/quiet_sela.jpg",
    onEnter: () => ownStart("sela"),
    get text() {
      return `Sela has come to give herself up. "I have stolen something," she says.

It's the big ladle from the galley. It sticks up over her shoulder.

"I do not want a ladle," says Sela. "But everything that I have was given to me. I have never once taken a thing. So I took what would be missed the most." She brings it round, and looks at it. "It was wonderful. What is the punishment?"`;
    },
    choices: [
      { text: "Make her take it back.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_sela: "back" }, trust: { sela: 3 }, remember: "Sela stole the ladle, to see what it was like. You made her take it back.",
        reply: [{ who: "sela", text: `She carries it in front of her with both hands, down the whole length of the corridor. She tells everybody she meets that she's returning it.` }] },
      { text: "Pretend that you can't see it. She can keep it.", next: "lives_back", effects: { cohesion: -1 }, flag: { want_sela: "kept" }, affinity: { sela: 7 }, trust: { sela: 2 }, remember: "Sela stole the ladle, to see what it was like. You didn't see a thing.",
        reply: [{ who: "sela", text: `"You are looking straight at it," says Sela. Then you watch it reach her. "Oh," she says. "You are lying. For me." She backs out of the door, so that you won't have to see it.` }] },
      { text: "Make her serve the soup. It's her ladle now.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_sela: "soup" }, affinity: { sela: 4 }, trust: { sela: 5 }, remember: "Sela stole the ladle, to see what it was like. So she has to serve the soup.",
        reply: [{ who: "sela", text: `She hadn't thought of that. "Yes," says Sela, in the end. "It is my ladle." At six o'clock she does it. Nobody has ever been given soup so seriously.` }] }
    ]
  },

  // PRE: LIVES_BEATS.ladle_hers | WRITES: had_sela by choice | DEATH: none | IMAGE: REUSE images/sela.jpg
  ladle_hers: {
    image: "images/sela.jpg",
    onEnter: () => { if (!livesCast("ladle_hers")) return "lives_back"; },
    get text() {
      if (state.flags.want_sela === "kept") {
        if (nearlyAlone()) return `Sela can't stand it any longer. You haven't said a word about the ladle, and she sleeps with it.

"You look at the ceiling when I come in," says Sela.

She's furious.

"It was mine because I stole it," says Sela. "Now it is mine because you are letting me have it. It is a present!"`;
        const liar = whoElse("amara", "tomas", "lena", "vess");
        return `Sela can't stand it any longer. Nobody has said a word about the ladle, and she sleeps with it.

${isAlive("elias") ? `Elias has put up a notice, and he has measured the hook. ` : `There's a notice up on the galley door. `}"They are all lying for me," says Sela. "${liar ? `${crew[liar].first} told a whole story, about a rat.` : `They look at the ceiling when I come in.`}"

She's furious.

"It was mine because I stole it," says Sela. "Now it is mine because they are letting me have it. It is a present!"`;
      }
      if (state.flags.want_sela === "soup") {
        const hurt = whoElse("jiro", "mira", "tomas", "vess", "lena", "elias", "amara");
        return `Sela has given you half a bowl of soup. ${hurt ? `Everybody else has` : `She has given herself`} a full one.

It's her ladle, so she serves. She looks at ${hurt ? `each person` : `you`}, and then she decides how much. Nobody ever told her that she could.

"You were short with ${hurt ? crew[hurt].first : "me"} this morning," says Sela. "${hurt ? `I heard it from the corridor.` : `I have thought about it since.`}" She has gone a little pale, and she's holding on to the ladle. She isn't sorry.`;
      }
      return `Sela is in front of your desk again. This time her hands are empty.

"I put back the ladle, as you told me," she says. "If I steal a thing, I must give it back. So I would like to try the other way. I have never done it. I do not know where to stand."

She tries it a little to the left. She takes a very deep breath.

"I want the ladle," says Sela. "Please."`;
    },
    get choices() {
      if (state.flags.want_sela === "kept") return [
        { text: "Dare her to rob you. Nobody would be giving her that.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_sela: "mine" }, affinity: { sela: 9 }, trust: { sela: 4 }, remember: "You told Sela to steal something of yours. She did.",
        reply: [{ who: "sela", text: `"Do not watch," says Sela. It takes you two days to find out what's gone. It's the pen that you sign the orders with. She lends it to you.` }] },
        { text: "Tell her that this is friendship. It's supposed to feel like that.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_sela: "given" }, affinity: { sela: 5 }, trust: { sela: 7 }, get remember() { return nearlyAlone() ? "You lied for Sela about a ladle." : "The whole ship lied for Sela about a ladle."; },
        reply: [{ who: "sela", text: `"I do not like it," says Sela. She looks down at the ladle. "How long does it take, before you like it?" You tell her that you'll let her know.` }] }
      ];
      if (state.flags.want_sela === "soup") return [
        { text: "Go and say sorry. She's right.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_sela: "fair" }, affinity: { sela: 5 }, trust: { sela: 8 }, remember: "Sela gave you half a bowl, because you'd been unkind. She was right.",
        reply: [{ who: "sela", text: `When you come back your bowl's full, right up to the edge, and she's looking somewhere else. "It was already in the pot," says Sela.` }] },
        { text: "Ask who put her in charge.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_sela: "own" }, affinity: { sela: 8 }, trust: { sela: 4 }, remember: "Sela is in charge of the soup. She put herself there.",
        reply: [{ who: "sela", text: `She opens her mouth to tell you, and she finds out who it was. "I did," says Sela. She says it again, to see if it's still true. "I did. Eat it before it gets cold."` }] }
      ];
      return [
        { text: "Say yes. It's hers.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_sela: "asked" }, affinity: { sela: 6 }, trust: { sela: 7 }, remember: "Sela asked for something, for the first time in her life. It was a ladle.",
        reply: [{ who: "sela", text: `"Thank you," says Sela. Then she shakes her head. "No. I do not thank you. I asked, and you said yes. That is different." She gets as far as the door. "Is there a limit to how often?" she says.` }] },
        { text: "Say no.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_sela: "took" }, affinity: { sela: 8 }, trust: { sela: 4 }, remember: "Sela asked for the ladle, and you said no. She asked you why.",
        reply: [{ who: "sela", text: `Sela nods, and she goes. Then she comes back. "Why?" she says. You haven't got a reason. She waits until you've noticed that. Then she goes and gets it.` }] }
      ];
    }
  }
});
