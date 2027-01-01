// Sunsplitter — other-orders.js
// SUN-OTHER-ORDERS-01: a second and a third run ask the big questions again, and one of the answers isn't one that you've had.
//
// OTHER_ORDERS[scene][round] is an order that stands in the place of one of the scene's own (`instead` finds it). Round 2 is every second run, round 3
// every third (runRound, tellings.js), so the words lean on that run's telling. A first run has none of them. Nothing else changes: as many
// buttons, as many screens. Each of them is a new way to something that the story already knows (it writes the flag of the order that it replaces, or a value
// of its own where the two don't come to the same), at a price of its own: `row` is [hull, cohesion, supplies], as in BIG_NUMBERS.
// OTHER_LATER[scene] is what's said of it later on.
// Also here: who gets out first at the lower ring is asked again in those two runs, where a first run is told of it (settledHere, big-orders.js). The other half
// of the change is in shorter-run.js: every second run has another early emergency in the place of the last drum.
// SUN-TALK-AGAIN-01: the screens where you talk have one too.
// STATE WRITES, by choice: others (the keys of those given, joined with "-"), priority ("sleep" | "count"), signal ("answer" | "light"), and what the order it replaces writes.

function laterRound() { return bigRun() && ["2", "3"].includes(state.flags.round); }
function gaveOther(key) { return flagList("others").includes(key); }
// The five who are aboard from the start.
function everybodyEarly() { return ["lena", "elias", "mira", "amara", "sela"].every(isAlive); }

// Hands up, for the pump: the four who'd say people, the three who'd say the vault, and Mira as you have. Whoever is gone can't vote.
function pumpHands() {
  const up = who => who.filter(isAlive).length, mira = isAlive("mira") ? state.flags.vault_priority : "";
  const air = up(["lena", "amara", "tomas", "vess"]) + (mira === "living" ? 1 : 0), vault = up(["jiro", "elias", "sela"]) + (mira === "future" ? 1 : 0);
  return { air, vault, next: vault > air ? "breath_onset" : "prom_price" };
}
function pumpHandsReply() {
  const { air, vault, next } = pumpHands(), count = n => numberWord(n).replace(/^./, c => c.toUpperCase());
  return [`${air ? count(air) : "No"} ${air === 1 ? "hand goes" : "hands go"} up for the air, and ${vault ? numberWord(vault) : "none"} for the vault. ${air === vault ? "So you put up your own, for the air. " : ""}By then there's a little less of either.`,
    next === "prom_price" ? { who: "jiro", text: `Jiro: I had my hand up for the vault. I'd like to help with the air, please.` } : { who: "lena", text: `Lena: I lost that. I'll be in the pipes, then, with a brush.` }];
}

// Who has been reading Lena's book. Sela has the steadiest hands (lenaPupil, late-alarms.js).
function talkPupil() { return ["sela", "amara", "mira"].find(isAlive) || null; }
// Whose step stops at your open door: of the four who'd open theirs for the first time tonight, whoever likes you best.
function doorCaller() {
  const open = ["mira", "amara", "sela", "lena"].filter(who => eveningFirst(who));
  return open.sort((a, b) => (state.affinity[b] || 0) - (state.affinity[a] || 0))[0] || null;
}

const OTHER_ORDERS = {
  intro_elias: {
    2: { key: "knock", instead: c => c.flag.elias_power === "limited", row: [-2, 8, -2], text: `"Somebody knocks, and asks them why."`, trust: { lena: 2 },
      reply: () => [{ who: "elias", text: `SOMEBODY KNOCKS, he writes. He reads it over. "I'd have put NO SUPPER," says Elias. Then he gives you the whole roster, and the pencil. "You'd better have this. I'd only change it back."` }] },
    3: { key: "hook", instead: c => c.flag.elias_power === "limited", row: [-3, 6, 2], text: `Hang them where everybody can see. Then nobody takes them quietly.`,
      reply: () => [{ who: "elias", text: `Elias finds a nail, and then a lamp to go over the nail. "It's a gun locker, Commander," he says. He hangs the keys up, and steps back to look. "If they're ever gone, I'll ask you first. Then I'll ask everybody else."` }] }
  },
  vault_reveal: {
    2: { key: "turns", instead: c => c.flag.vault_priority === "both", row: [-5, 8, 0], alive: "mira", text: `Take turns. The vault by day, the berths by night.`,
      reply: () => [{ who: "mira", text: `"That's pulling a live fuse, twice a day," says Mira. She puts on a glove and shows you how. "Left hand. The right one's the one that you need." It leaves a black mark on the wall. "It'll do that every time," she says.` }] },
    3: { key: "sleepin", instead: c => c.flag.vault_priority === "both", row: [0, 6, -4], text: `Everybody sleeps behind the vault. Its pumps keep that deck warm.`,
      reply: () => [`By ten o'clock you're all in a row on the deck, where the vault's pumps blow out, under every blanket on the ship. It's the warmest that anybody has been since the breach.`,
        { who: "lena", text: `"Four nights," says Lena, in the dark. "Then somebody will cough on the future, and it's back to the bunks."` }] }
  },
  status: {
    2: { key: "sleep", instead: c => c.flag.priority === "planet", row: [-6, 12, 0], when: everybodyEarly, next: "crew_walk", flag: { priority: "sleep" }, trust: { lena: 3 }, text: `Sleep, all of us. Eight hours.`,
      reply: () => [`Nobody says anything. Then Amara lies down, more or less where she's standing, and puts her coat over Sela.`, { who: "lena", text: `Lena: I'd have prescribed that. I didn't think that I'd be let.` },
        { who: "elias", text: `Elias sits up at the door, in case. In the morning he's there with his chin on his chest. The hull is a bit worse, and everybody's voice is different.` }] },
    3: { key: "count", instead: c => c.flag.priority === "ration", row: [-4, 2, 12], when: everybodyEarly, next: "crew_walk", flag: { priority: "count" }, trust: { mira: 3 }, text: `Count everything. Open all the lockers.`,
      reply: () => [`It takes until midnight. The lockers in the berths were packed by people who didn't come.`, { who: "amara", text: `Amara: That's nine days of food, love, out of other people's coats. And a trumpet.` },
        { who: "mira", text: `Mira: It's a good list. The hull dropped two percent while we were making it.` }] }
  },
  lead_prompt: {
    2: { key: "noon", instead: c => c.flag.leadership === "together", row: [-4, 10, 0], when: everybodyEarly, next: () => SETTLED.lead_together.next(), text: `Write under it: ASK ME. Noon, in the galley.`,
      reply: () => [`It isn't a good pencil, so you go over it twice. At noon they're all there, and nobody has a question. Then Amara has eleven.`,
        { who: "elias", text: `Elias stands at the back, and writes down the answers. "You said 'I don't know' four times," he tells you, afterward. "They liked those best. I don't see why."` }] },
    3: { key: "days", instead: c => c.flag.leadership === "together", row: [-6, 14, -4], when: everybodyEarly, next: () => SETTLED.lead_together.next(), text: `By turns. Everybody gets a day.`,
      reply: () => [`Sela goes first. She gives one order, and it's that nobody is to whisper. Elias gives forty. On Amara's day there are two suppers.`,
        `By the second week they've each found out how long a day is. They start to bring theirs back to you.`, { who: "elias", text: `Elias: So that's settled who's in command. I'd have done it with a vote.` }] }
  },
  // A second run has another emergency in the place of this one (shorter-run.js).
  seal_or_food: {
    3: { key: "panel", instead: c => c.flag.feedstock === "thin", row: [2, 4, 4], text: `Cut the patch from my cabin. All of the drum goes for food.`,
      reply: () => [{ who: "elias", text: `Elias takes the panel from over your bunk, because it's the right size. It's thin. He puts it on with a line of paste round the edge, and he sleeps next to it all the same, every other night.` },
        { who: "amara", text: `Amara: There's a hole in your wall, love. I can see you from the galley.` }] }
  },
  transmission: {
    2: { key: "answer", instead: c => c.flag.signal === "study", row: [-2, 8, 0], next: "vault_voice", flag: { signal: "answer" }, lean: { living: 1 }, text: `Get on the radio. Answer it.`,
      reply: () => [`You give it the ship's name, and then yours, and the time. Everybody has stopped chewing. It says a few letters, and a position, and then it starts again.`,
        { who: "amara", text: `Amara: It isn't listening, love. But it's been told. I feel better for it, and I couldn't say why.` }] },
    3: { key: "light", instead: c => c.flag.signal === "study", row: [4, 10, -10], next: "vault_voice", flag: { signal: "light" }, lean: { living: 1 }, text: `Leave a light for them. We aren't turning.`,
      reply: () => [`It's a crate with a lamp on it. There's a week of food inside, and some air. You work out between you where to let go of it, so that it comes to where the voice is.`,
        { who: "sela", text: `Sela: If they are alive, they will see it. If they are not, then there is a light there. I think that is all right.` },
        { who: "elias", text: `Elias: A week of food, Commander. I've written down where it went.` }] }
  },
  act2_tether_sighting: {
    2: { key: "push", instead: c => c.flag.tether_jiro, or: c => c.next === "act2_tether_rush", drop: ["tether_jiro"], row: [-3, 8, -2], alive: "mira", next: () => sentOut().next, text: `Have him push from his end. Mira can signal to him.`,
      reply: () => [`Mira flashes the outside lamp at the green window, a letter at a time: VENT YOUR AIR. Nothing happens for a long while. Then the far end of the annex breathes out, and the whole thing starts to come to you.`,
        { who: "amara", text: `Amara: That's what he was breathing, love. He never even asked how much.` }] },
    3: { key: "bunks", instead: c => c.flag.tether_jiro, or: c => c.next === "act2_tether_rush", drop: ["tether_jiro"], row: [-4, 8, 0], next: () => sentOut().next, text: `Throw out bunks, not water. Most of them are empty.`,
      reply: () => [`It takes sixty of them, and everybody carries. They go out of the lock two at a time, with the blankets off. Each one slows you down by about as much as you'd expect of a bed.`,
        { who: "mira", text: `Mira: We've matched him. I had to look up what a pillow weighs.` }] }
  },
  act3_reckoning_heading: {
    2: { key: "rope", instead: c => c.flag.burn_unverified, row: [-5, 12, -2], next: "act3_reckoning_cut", text: `Haul him in by hand. Burn half of the fuel, and pull.`,
      reply: () => [`Half a push brings him to within ninety meters, and leaves him there. After that it's one cable, and everybody who has two hands.`,
        { who: "tomas", text: `It takes five hours. Tomas calls the time, the way that he'd have called a hymn.` }, `Nobody can hold a spoon at supper.`] },
    3: { key: "askhim", instead: c => c.flag.burn_unverified, row: [-3, 8, -4], alive: "mira", next: "act3_reckoning_cut", flag: { margin_committed: true }, drop: ["burn_unverified", "course_option_lost"], text: `Ask him for his numbers first. He can see where he is.`,
      reply: () => [`Mira flashes the outside lamp at the blister: HEADING? It's nine minutes before a light comes on in there. Then he gives it to you, to three decimals, and he gives it to you again, in case.`,
        { who: "mira", text: `Mira: That's better than mine would have been. I'm not even cross.` }, `The burn lasts for ninety seconds. The needle for the last of the fuel goes down, and it stays down.`] }
  },
  // SUN-BEHIND-VAULT-01: one more answer here too, for the same reason. What comes of it: behind_vault (scenes-09.js).
  vault_sacrifice: {
    2: { key: "behind", row: [-14, 6, -10], alive: "mira", when: () => behindOpen(), next: "behind_vault", flag: { vault_sacrifice: "behind" }, trust: { mira: 8, elias: 8, jiro: 8, tomas: 4, amara: 4 }, lean: { future: 4, living: 4 },
      text: `Everybody moves in behind the vault. The ring can freeze.`,
      reply: () => [`You don't lose one of them. In the ring the lights go out, and by the evening there's ice in the showers.`, { who: "mira", text: `Mira: I've walked past that gap every day for a month, and complained about the heat.` }] }
  },
  // One more answer here, because there are only two: somebody else decides.
  act3_crisis_declare: {
    2: { key: "hands", row: [-4, 8, 0], when: () => visibleLivingCrewCount() >= 3, next: () => pumpHands().next, text: `Put it to a vote. Hands up.`, reply: pumpHandsReply },
    3: { key: "herpick", row: [4, -4, 0], alive: "mira", next: () => state.integrity < 45 ? "prom_price" : "breath_onset", trust: { mira: 4 }, text: `"You pick, Mira. You know them both."`,
      reply: () => [state.integrity < 45 ? `Mira: The air has four hours in it, on this hull. The vault has nine. So it's the air. I hadn't wanted it to be that simple.`
        : `Mira: I can clean a filter with my hands. I can't carry heat in them. So it's the vault. I hadn't wanted it to be that simple.`, `She's already walking.${nearlyAlone() ? "" : " The others look at you, and not at her."}`] }
  },
  // SUN-CHANGE-PLACES-01: the same argument, from the other chair. What comes of it: change_places (scenes-26.js).
  faction_split: {
    3: { key: "places", instead: c => c.flag.reckon === "public" && !c.flag.side, row: [-2, 12, -6], aliveAll: ["lena", "elias"], next: "change_places", text: `Change places. Argue for the other side.`,
      reply: () => [`Nobody moves. Then somebody picks up a bowl, and then they all do. It takes some time, because there's a coat on the back of every chair.`] }
  },
  sun_payoff: {
    2: { key: "labels", instead: c => c.flag.sun_doctrine === "silent", row: [4, 6, 0], aliveAll: ["sela", "jiro"], text: `Label them. Say what each one feeds.`,
      reply: () => [{ who: "jiro", text: `Jiro does the lettering. NUMBER NINE, he puts, by the laundry. SIX THOUSAND PEOPLE. PLEASE DON'T.` },
        { who: "sela", text: `"It was a blessing, and then it was a secret," says Sela. "Now it is a notice. I think that I like it best as a notice."` }] },
    3: { key: "heater", instead: c => c.flag.sun_doctrine === "silent", row: [0, 10, -4], text: `Put a heater at number nine. The circles stay.`,
      reply: () => [`It's the one out of your own cabin. It goes next to the saucer with the screws in it.`, { who: "sela", text: `Sela does the last screw up, and sits down against the wall. "They did not want the power," she says. "They only wanted to be warm."` },
        { who: "elias", text: `Elias takes the gray paint back to the stores. When he comes back, he has brought a cup.` }] }
  },
  // ─── SUN-TALK-AGAIN-01: the screens where you talk ───
  // They cost the ship nothing, so there's no `row`. `at: "first"` puts a new one over the way out, which stays. Everything that each of them leads to is known already.
  crew_walk: {
    2: { key: "hello", instead: c => c.next === "empty_berths", when: everybodyEarly, next: "lead_prompt", affinity: { sela: 2, mira: 2, amara: 2, lena: 2 }, text: `Say hello to everybody. Don't stop.`,
      reply: () => [`Mira doesn't wake up, so you put her coat over her. Amara gives you a cup to take to Sela. Sela gives you another one to take back.`,
        { who: "lena", text: `Lena: You've been round all of them in half an hour. That's how a cold does it.` }] },
    3: { key: "knocked", missing: true, instead: c => c.next === "empty_berths", when: () => everybodyEarly() && !isRecovered("tomas") && !isRecovered("jiro"), next: "lead_prompt", affinity: { amara: 5 }, trust: { amara: 2 }, text: `Find Amara's two. Knock on their doors.`,
      reply: () => [`Nobody says "Come in," so you go in. There's a hymn book on the first bunk, with a seed catalog inside it. On the second there's a pencil, sharp at both ends, and a list of things to do on Tuesday.`,
        { who: "amara", text: `Amara: Leave them made up, love. I've told them that supper's at six.` }] }
  },
  aftermath: {
    2: { key: "pupil", instead: c => c.flag.said_months === "moved", drop: ["said_months"], alive: "lena", when: () => !!talkPupil(), trust: { lena: 4 }, text: `"Pick somebody, Lena. Start teaching them."`,
      reply: () => [{ who: "lena", text: `Lena: I picked on the second day. I've been leaving a book open on the bench. ${crewFirstName(talkPupil())} is on page ninety, and thinks that I haven't noticed.` },
        `That night there are two of them in medbay with the lamp on, putting stitches in a pillow. Lena has them all out again, and hands back the needle.`] },
    3: { key: "nights", instead: c => c.flag.said_months === "moved", drop: ["said_months"], alive: "lena", affinity: { lena: 5 }, trust: { lena: 2 }, text: `"Go to bed, Lena. I'll take your nights."`,
      reply: () => [{ who: "lena", text: `Lena: You can't tell a fever from a warm room.` }, `You sit in her chair in medbay for four nights, and nobody comes. On the fifth night she's in it, with a blanket. She has brought another chair.`] }
  },
  lena_dying: {
    2: { key: "green", instead: c => c.flag.said_months === "outrank", drop: ["said_months"], alive: "lena", affinity: { lena: 4 }, text: `Ask what she'd like to see.`,
      reply: () => [{ who: "lena", text: `"Something green," says Lena. "Outside, where nobody has watered it. I'd be very rude about it, and then I'd want to be left alone with it." She takes your pulse. It's a good one. She tells you so.` }] },
    3: { key: "signs", instead: c => c.flag.said_months === "outrank", drop: ["said_months"], alive: "lena", trust: { lena: 5 }, text: `Ask what you should look for.`,
      reply: () => [{ who: "lena", text: `"My hands," says Lena. "Then my balance. Then my temper, but you won't be able to tell." She waits to see if you'll laugh. You do, and she looks a good deal better for it.` }] }
  },
  // A Commander with a past of their own has other answers here (scenes-111.js to 114).
  past_leak: {
    2: { key: "names", instead: c => c.flag.past === "owned", when: () => !before(), alive: "elias", trust: { elias: 4 }, text: `Ask him for their names. Say them.`,
      reply: () => [{ who: "elias", text: `Elias opens the folder, and holds it so that you can see. You read them both out. He waits for a moment, as if somebody might answer. "Nobody had said those aboard," he says. He shuts it again, and he does it quietly.` }] },
    3: { key: "pages", instead: c => c.flag.past === "deal", when: () => !before(), alive: "elias", trust: { elias: 3 }, text: `"Leave me some blank pages."`,
      reply: () => [{ who: "elias", text: `"What for?" says Elias. For whatever you do next, you tell him. He thinks it over, and then he counts four sheets into the back of the folder. He looks at you, and makes it six.` }] }
  },
  intimacy_window: {
    2: { key: "ajar", at: "first", when: () => !state.flags.evening && !!doorCaller(), next: () => `bond_${doorCaller()}`, text: `Leave your own door open. See who comes.`,
      reply: () => [`For an hour it's only boots, going by, and not slowing down. Then there's somebody who does.`, { who: doorCaller(), text: {
        mira: `Mira: There's one chair in here. I've got two in engineering. I counted them before I came.`,
        amara: `Amara: You've your door open, love. You'll have half the ship in. Come on up to mine, where it's warm.`,
        sela: `Sela: I did not like to knock. It was open, so there was nothing to knock on. Will you come and sit with me?`,
        lena: `Lena: You'll catch something, sitting in a draft. Come with me. I've got a hatch that shuts.` }[doorCaller()] }] },
    3: { key: "watch", instead: c => c.next === "debt_notice", when: () => !state.flags.evening, alive: "elias", affinity: { elias: 5 }, trust: { elias: 3 }, text: `Take the night watch. Send Elias to bed.`,
      reply: () => [{ who: "elias", text: `"Until when?" says Elias. Until the morning, you tell him. He looks along the corridor, at all those doors, and then at you. He's asleep before you've found his lamp.` },
        `It's very quiet. Somebody laughs, once, behind one of the doors, and you log it.`] }
  },
  act2_tether_dock: {
    2: { key: "rows", instead: c => c.flag.said_trays === "medbay", drop: ["said_trays"], alive: "tomas", when: () => !state.flags.trays_dead, affinity: { tomas: 5 }, text: `Have him show you round. Every row.`,
      reply: () => [{ who: "tomas", text: `Tomas introduces you. "Beans," he says. "Beans. Those are beans as well. That one's a tomato, and it knows it." At the end of the last row he puts out a hand for the rail. There isn't one, so he gets you.` }] },
    3: { key: "soil", instead: c => c.flag.said_trays === "thank", drop: ["said_trays"], alive: "tomas", when: () => !state.flags.trays_dead, affinity: { tomas: 4 }, text: `Take your gloves off. Put your hands in.`,
      reply: () => [`It's cold, and it's wet, and it goes straight under your nails. When you look round, they're all in there with you, each at a tray, up to the wrists. Nobody has said a word.`,
        { who: "tomas", text: `"That's the way to count them," says Tomas.` }] }
  },
  // Two answers in a first run, and a third here: the truth, from somebody else.
  act2_tether_manifest: {
    2: { key: "himself", at: "first", alive: "tomas", next: "act2_tether_truth", trust: { tomas: 5 }, text: `"You tell them, Tomas. I'll stand there."`,
      reply: () => [{ who: "tomas", text: `"Standing up?" says Tomas. He looks at the drip, and then at his feet. "No, you're right. It isn't a thing to say lying down." He asks you for a comb.` }] },
    3: { key: "grace", at: "first", alive: "tomas", next: "act2_tether_truth", trust: { tomas: 3 }, text: `"Say grace tonight. Read them the list."`,
      reply: () => [{ who: "tomas", text: `"It's a long one, for a grace," says Tomas. "There are thirty-one in it." He thinks about that. "Well. They all got eaten, so somebody ought to have said it."` }] }
  },
  act3_reckoning_pattern: {
    2: { key: "unstruck", instead: c => c.flag.said_hello === "going", alive: "mira", text: `Rub the line off his name. Then go.`,
      reply: () => [`It comes off the board with your thumb. JIRO, it says, and the hours of his watch.`, { who: "mira", text: `Mira: That won't get him here any sooner.

Then she does the last bit of it, where you'd missed.` }] },
    3: { key: "tomashello", instead: c => c.flag.said_hello === "lights", aliveAll: ["tomas", "mira"], text: `"You answer him, Tomas. You know how."`,
      reply: () => [`Tomas takes the switch for the outside lights. He does four, and a rest, and four, as slowly as a bell.`, { who: "tomas", text: `"Somebody did that for me," he says. "I was beginning to think that I'd made you all up."` },
        { who: "mira", text: `Mira: He's stopped pushing. He's put both hands over his face, I'd think. I would.` }] }
  },
  act3_reckoning_cut: {
    2: { key: "fed", instead: c => c.flag.said_charts === "charts", drop: ["said_charts"], aliveAll: ["jiro", "amara"], affinity: { jiro: 3, amara: 2 }, text: `Feed him first. He can talk and eat.`,
      reply: () => [`Jiro eats standing up, with the first sheet in his other hand. "Day one," he says. Amara takes the spoon off him, and gives it back the right way up.`, { who: "amara", text: `Amara: Day one can wait for its turn, love. You've the soup of day nineteen in front of you.` }] },
    3: { key: "dayone", instead: c => c.flag.said_charts === "charts", drop: ["said_charts"], alive: "jiro", affinity: { jiro: 5 }, text: `"Show me. Start at day one."`,
      reply: () => [`He takes you through it on the deck of the corridor, sheet by sheet, until the supper bell. You follow about a third. You find that you can't nod at the wrong place, because he stops, and asks you why.`,
        { who: "jiro", text: `Jiro: Nobody has ever asked for all of it.` }] }
  },
  list_lines: {
    2: { key: "hiding", instead: c => c.flag.list_read === "way", alive: "mira", trust: { mira: 3 }, text: `"It's too long. What's it hiding?"`,
      reply: () => [{ who: "mira", text: `Mira: That's what I say about reports. You cross out everything that anybody would like to hear, and you look at what's left.` }] },
    3: { key: "half", instead: c => c.flag.list_read === "way", aliveAll: ["elias", "sela"], trust: { elias: 3 }, text: `"It's half of something. He had the rest."`,
      reply: () => [{ who: "elias", text: `Elias: He had the bag. I've still got his form. He filled in every box but one. It says REASON.` }] }
  },
  vess_boarding: {
    2: { key: "logself", instead: c => c.flag.said_vess === "collar", drop: ["said_vess"], alive: "vess", affinity: { vess: 3 }, trust: { vess: 2 }, text: `"Log your own name. Under the living."`,
      reply: () => [{ who: "vess", text: `The log is inside her suit. It takes her a while to find a page that hasn't got a list on it. VESS, she puts, and the hour. "There's a box for who to tell," she says. "I'm going to leave that one until after supper."` }] },
    3: { key: "ourdead", instead: c => c.flag.said_vess === "collar", drop: ["said_vess"], alive: "vess", when: () => state.dead.length > 0, trust: { vess: 4 }, text: `Give her our dead to read.`,
      reply: () => [{ who: "vess", text: `"${crewFirstName(state.dead[0])}," says Vess, and she writes it. "Have I got that right? How's it said?" You tell her. She says it until she has it. "I'll read yours after mine," she says. "You can have the night off."` }] }
  },
  ship_asks: {
    2: { key: "guess", instead: c => c.flag.leave_to === "all", trust: { elias: -2, mira: 4 }, text: `Type: GUESS. THEN TELL US WHAT YOU GUESSED.`,
      reply: () => [`Ship: I GUESS THAT YOU'D LIKE YOUR BREAKFAST.\n\nThe door of the galley opens.`, { who: "mira", text: `Mira: It's guessed right eleven times since then. It's told me about nine of them twice.` }, { who: "elias", text: `Elias: Doors as well? I'll sleep in my boots, then.` }] },
    3: { key: "nearest", instead: c => c.flag.leave_to === "ask", trust: { elias: 3 }, text: `Type: ASK WHOEVER'S NEAREST. ONE YES WILL DO.`,
      reply: () => [`Ship: AND IF NOBODY'S NEAR?\n\nThen it can wait, you type. It tells you that it's good at that.`, `By the evening it has a favorite. ${visibleLivingCrewCount() ? "Somebody has been saying yes with their mouth full since noon, and hasn't looked up once." : "It's you."}`] }
  }
};
const OTHER_KEYS = Object.values(OTHER_ORDERS).flatMap(at => Object.values(at).map(order => order.key));
function isOtherList(value) {
  const list = typeof value === "string" ? value.split("-") : [];
  return list.length > 0 && new Set(list).size === list.length && list.every(key => OTHER_KEYS.includes(key));
}

// The order that each of these stands in for. A habit's button (habits.js) goes by that one, because its words do.
const otherInsteadOf = new WeakMap();
function plainOrder(choice) { return otherInsteadOf.get(choice) || choice; }

function otherChoices(id, list) {
  const order = laterRound() && (OTHER_ORDERS[id] || {})[state.flags.round];
  if (!order || !Array.isArray(list) || order.when && !order.when()) return list;
  const find = by => by ? list.findIndex(byOrder(by)) : -1, at = find(order.instead) < 0 ? find(order.or) : find(order.instead), was = list[at];
  if (order.instead && !was) return list;
  const { text, key, next, alive, aliveAll, trust, affinity, lean } = order, flag = { ...(was && was.flag), ...order.flag, others: [...new Set([...flagList("others"), key])].filter(Boolean).join("-") };
  for (const name of order.drop || []) delete flag[name];
  const made = { text, next: typeof next === "function" ? next() : next || was.next, flag, reply: order.reply() };
  for (const [name, value] of Object.entries({ alive, aliveAll, trust, affinity, lean: lean || was && was.lean })) if (value) made[name] = value;
  if (!choiceHasItsPeople(made)) return list;
  if (!was) return order.at === "first" ? [...list.slice(0, -1), made, ...list.slice(-1)] : [...list, made]; // over the way out
  otherInsteadOf.set(made, was);
  return list.map((c, i) => i === at ? made : c);
}
// What it does to the ship, for orderRow (big-orders.js), or null for any order but these.
function otherRow(id, choice) {
  const key = String((choice.flag || {}).others || "").split("-").pop();
  return key && (Object.values(OTHER_ORDERS[id] || {}).find(order => order.key === key) || {}).row || null;
}

// ─── What's said of it later ───
// At the end of the scene's own first paragraph, or `over` the whole of it.
// SUN-TALK-AGAIN-01: or in the place of that paragraph ("for").
const OTHER_LATER = {
  time_pass: [
    ["sleep", () => `Eight hours is still the rule. It's the only order of yours that nobody has ever argued with.`],
    ["count", () => `The list of what there is, and where, is still up in the galley. Next to the trumpet somebody has written NO.`]
  ],
  transmission: [
    ["noon", () => `It's noon, and you're in the galley, and nobody has asked you anything for days. They just come.`, "over"],
    ["days", () => `Nobody has wanted to be in charge for a week now. Mira asks if she can have ten minutes of it.`, "over", () => isAlive("mira")]
  ],
  long_middle: [
    ["names", () => `Most nights, at the end of his round, Elias stops and says two names, and you say them after him. Nobody has asked who they are.`, "", () => isAlive("elias")],
    ["nights", () => `You've learned to tell a fever from a warm room. Lena says that it's nearly all there is to it.`, "", () => isAlive("lena")]
  ],
  act2_tether_manifest: [
    ["pupil", () => `It wasn't Lena who found the vein. She'd held the lamp for ${crewFirstName(talkPupil())}, and said nothing, which is as good as a medal.`, "", () => isAlive("lena") && !!talkPupil()],
    ["knocked", () => `There's a bunk waiting for him, made up, with a hymn book on it. He has asked who kept it. It was Amara, and you'd knocked.`, "", () => isAlive("amara")]
  ],
  act2_tether_truth: [
    ["himself", () => `Tomas tells them himself, in the mess, on his feet, with his hair combed. You stand next to him. He was starving, he says, and he ate a third of the seed vault, and he wrote down every one. He puts the list up on the board, next to the rations.`, "for"],
    ["grace", () => `Tomas says grace. It begins with Hokkaidō cold-line rice, and it goes on for some time. They're at the eleventh before anybody understands what it's a list of, and then nobody will pick up a spoon. It's a third of the seed vault, he tells them, and he ate it. He puts the list up on the board, next to the rations.`, "for"]
  ],
  faction_split: [
    ["logself", () => `Vess has her log on her knee. There's a page in it for the living now, and she has had to turn over.`, "", () => isAlive("vess")],
    ["ourdead", () => `At ten o'clock Vess reads out the dead, hers and then yours. Both of the kettles stop for it.`, "", () => isAlive("vess")]
  ]
};
function otherLater(id, raw) {
  for (const [key, line, where, when] of laterRound() ? OTHER_LATER[id] || [] : []) if (gaveOther(key) && typeof raw === "string" && raw !== ABSENT_CAST_TEXT && (!when || when())) {
    const at = raw.indexOf("\n\n");
    raw = where === "for" ? line() + (at < 0 ? "" : raw.slice(at)) : where === "over" || at < 0 ? `${line()}\n\n${raw}` : `${raw.slice(0, at)}\n\n${line()}${raw.slice(at)}`;
  }
  return raw;
}

// The scenes keep their own orders and words, and stay what they were: a getter, a function or a plain value. These go round them.
function goRound(id, name, change) {
  const scene = scenes[id], own = Object.getOwnPropertyDescriptor(scene, name);
  Object.defineProperty(scene, name, typeof own.value === "function" ? { ...own, value() { return change(id, own.value.call(scene)); } }
    : { get: () => change(id, own.get ? own.get.call(scene) : own.value), enumerable: true, configurable: true });
}
for (const id of Object.keys(OTHER_ORDERS)) goRound(id, "choices", otherChoices);
for (const id of Object.keys(OTHER_LATER)) goRound(id, "text", otherLater);
