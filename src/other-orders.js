// Sunsplitter — other-orders.js
// SUN-OTHER-ORDERS-01: a second and a third run ask the big questions again, and one of the answers isn't one that you've had.
//
// OTHER_ORDERS[scene][round] is an order that stands in the place of one of the scene's own (`instead` finds it). Round 2 is every second run, round 3
// every third (runRound, tellings.js), so the words lean on that run's telling. The two in ORDER_BY_TELLING go by the telling itself, because a fifth run is
// round 2 in the other one. A first run has none of them. Nothing else changes: as many
// buttons, as many screens. Each of them is a new way to something that the story already knows (it writes the flag of the order that it replaces, or a value
// of its own where the two don't come to the same), at a price of its own: `row` is [hull, cohesion, supplies], as in BIG_NUMBERS.
// OTHER_LATER[scene] is what's said of it later on.
// Also here: who gets out first at the lower ring is asked again in those two runs, where a first run is told of it (settledHere, big-orders.js). The other half
// of the change is in shorter-run.js: every second run has another early emergency in the place of the last drum.
// SUN-TALK-AGAIN-01: the screens where you talk have one too.
// SUN-ALARM-AGAIN-01: and the four emergencies of scenes-148.js, with values of their own: wire ("flood" | "mattress"), rounded ("crates" | "eyes"), red_light ("ice" | "shared"), good_night ("paid" | "tow").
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
    next === "prom_price" ? { who: "jiro", text: `Jiro: I had my hand up for the vault. I'd like to help with it, please.` } : { who: "lena", text: `Lena: I lost that. I'll be in the pipes, then, with a brush.` }];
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
        { who: "mira", text: `Mira: It's a good list. The hull dropped four percent while we were making it.` }] }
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
      reply: () => [`Half a push brings him to within ninety meters. After that it's one cable, and everybody who has two hands.`,
        { who: "tomas", text: `It takes five hours. Tomas calls the time. Nobody can hold a spoon at supper.` }] },
    3: { key: "askhim", instead: c => c.flag.burn_unverified, row: [-3, 8, -4], alive: "mira", next: "act3_reckoning_cut", flag: { margin_committed: true }, drop: ["burn_unverified", "course_option_lost"], text: `Ask him for his numbers first. He can see where he is.`,
      reply: () => [`Mira flashes the outside lamp at the blister: HEADING? Then he gives it to you, to three decimals, and he gives it to you again, in case.`,
        { who: "mira", text: `Mira: That's better than mine would have been. I'm not even cross.` }, `The burn lasts for ninety seconds. The landing fuel goes.`] }
  },
  // SUN-BEHIND-VAULT-01: one more answer here too, for the same reason. What comes of it: behind_vault (scenes-09.js).
  vault_sacrifice: {
    2: { key: "behind", row: [-14, 6, -10], alive: "mira", when: () => behindOpen(), next: "behind_vault", flag: { vault_sacrifice: "behind" }, trust: { mira: 8, elias: 8, jiro: 8, tomas: 4, amara: 4 }, lean: { future: 4, living: 4 },
      text: `Everybody moves in behind the vault. The ring can freeze.`,
      reply: () => [`You don't lose one of them. In the ring the lights go out, and by the evening there's ice on the door handles.`, { who: "mira", text: `Mira: I've walked past that gap every day since the breach, and complained about the heat.` }] }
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
    3: { key: "places", instead: c => c.flag.reckon === "public" && !c.flag.side, row: [-2, 12, -6], aliveAll: ["lena", "elias"], when: () => supperSide("future").includes("elias"), next: "change_places", text: `Change places. Argue for the other side.`,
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
    2: { key: "green", instead: c => c.flag.said_months === "outrank", flag: { said_months: "green" }, alive: "lena", affinity: { lena: 4 }, text: `Ask what she'd like to see.`,
      reply: () => [{ who: "lena", text: `"Something green," says Lena. "Outside, where nobody has watered it. I'd be very rude about it, and then I'd want to be left alone with it." She takes your pulse. It's a good one. She tells you so.` }] },
    3: { key: "signs", instead: c => c.flag.said_months === "outrank", flag: { said_months: "signs" }, alive: "lena", trust: { lena: 5 }, text: `Ask what you should look for.`,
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
    2: { key: "ajar", at: "first", when: () => !state.flags.evening && !state.flags.night_back && !!doorCaller(), next: () => dateFirst(doorCaller()) ? `date_${doorCaller()}` : `bond_${doorCaller()}`, text: `Leave your own door open. See who comes.`,
      reply: () => [`For an hour it's only boots, going by, and not slowing down. Then there's somebody who does.`, { who: doorCaller(), text: dateFirst(doorCaller()) ? { // SUN-DATE-FIRST-01
        mira: `Mira: You aren't doing anything. I've checked the board. Will you come with me for an hour?`,
        amara: `Amara: You've your door open, love. You'll have half the ship in. Come away out of that. I've something for you.`,
        sela: `Sela: I did not like to knock. It was open, so there was nothing to knock on. Will you give me an hour?`,
        lena: `Lena: You'll catch something, sitting in a draft. Get up. I want you for an hour.` }[doorCaller()] : {
        mira: `Mira: There's one chair in here. I've got two in engineering. I counted them before I came.`,
        amara: `Amara: You've your door open, love. You'll have half the ship in. Come on up to mine, where it's warm.`,
        sela: `Sela: I did not like to knock. It was open, so there was nothing to knock on. Will you come and sit with me?`,
        lena: `Lena: You'll catch something, sitting in a draft. Come with me. I've got a hatch that shuts.` }[doorCaller()] }] },
    3: { key: "watch", instead: c => c.next === "debt_notice", when: () => !state.flags.evening && !state.flags.night_back, alive: "elias", affinity: { elias: 5 }, trust: { elias: 3 }, text: `Take the night watch. Send Elias to bed.`,
      reply: () => [{ who: "elias", text: `"Until when?" says Elias. Until the morning, you tell him. He looks along the corridor, at all those doors, and then at you. He's asleep before you've found his lamp.` },
        `It's very quiet. Somebody laughs, once, behind one of the doors, and you log it.`] }
  },
  act2_tether_dock: {
    2: { key: "rows", instead: c => c.flag.said_trays === "medbay", flag: { said_trays: "rows" }, alive: "tomas", when: () => !state.flags.trays_dead, affinity: { tomas: 5 }, text: `Have him show you round. Every row.`,
      reply: () => [{ who: "tomas", text: `Tomas introduces you. "Beans," he says. "Beans. Those are beans as well. That one's a tomato, and it knows it." At the end of the last row he puts out a hand for the rail. There isn't one, so he gets you.` }] },
    3: { key: "soil", instead: c => c.flag.said_trays === "thank", flag: { said_trays: "soil" }, alive: "tomas", when: () => !state.flags.trays_dead, affinity: { tomas: 4 }, text: `Take your gloves off. Put your hands in.`,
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
    2: { key: "unstruck", instead: c => c.flag.said_hello === "going", alive: "mira", text: `He's crossed off on the board. Rub out the line, and go.`,
      reply: () => [`It comes off the board with your thumb. JIRO, it says, and the hours of his watch.`, { who: "mira", text: `Mira: That won't get him here any sooner.

Then she does the last bit of it, where you'd missed.` }] },
    3: { key: "tomashello", instead: c => c.flag.said_hello === "lights", aliveAll: ["tomas", "mira"], text: `"You answer him, Tomas. You know how."`,
      reply: () => [`Tomas takes the switch for the outside lights. He does four, and a rest, and four, as slowly as a bell.`, { who: "tomas", text: `"Somebody did that for me," he says. "I was beginning to think that I'd made you all up."` },
        { who: "mira", text: `Mira: He's stopped pushing. He's put both hands over his face, I'd think. I would.` }] }
  },
  act3_reckoning_cut: {
    2: { key: "fed", instead: c => c.flag.said_charts === "charts", flag: { said_charts: "fed" }, aliveAll: ["jiro", "amara"], affinity: { jiro: 3, amara: 2 }, text: `Feed him first. He can talk and eat.`,
      reply: () => [`Jiro eats standing up, with the first sheet in his other hand. "Day one," he says. Amara takes the spoon off him, and gives it back the right way up.`, { who: "amara", text: `Amara: Day one can wait for its turn, love. You've the soup of day ${blisterDays()} in front of you.` }] },
    3: { key: "dayone", instead: c => c.flag.said_charts === "charts", flag: { said_charts: "dayone" }, alive: "jiro", affinity: { jiro: 5 }, text: `"Show me. Start at day one."`,
      reply: () => [`He takes you through it on the deck of the corridor, sheet by sheet, until the supper bell. You follow about a third. You find that you can't nod at the wrong place, because he stops, and asks you why.`,
        { who: "jiro", text: `Jiro: Nobody has ever asked for all of it.` }] }
  },
  act3_reckoning_briefing: {
    2: { key: "would", instead: c => c.flag && c.flag.said_brief === "down", flag: { said_brief: "would" }, alive: "jiro", affinity: { jiro: 3 }, text: `"What would you do, Jiro?"`,
      reply: () => [`Nobody has asked him that for a long time. He looks at the chart, and then at the stores, and then at all of you.`, { who: "jiro", text: `Jiro: I'd go and look. I've had ${blisterDays()} days of it out of one window. It's the only thing out there that stayed where I'd put it.` }] },
    3: { key: "ten", instead: c => c.flag && c.flag.said_brief === "rest", flag: { said_brief: "ten" }, alive: "jiro", affinity: { jiro: 4 }, text: `"I'll remember the ten."`,
      reply: () => [`You write it on the back of your hand, with his pencil. TEN.`, { who: "jiro", text: `Jiro: That's two of us, then. It washes off. I'll ask you again tomorrow.` }] }
  },
  tomas_break: {
    2: { key: "nightly", instead: c => c.flag.tomas === "living", alive: "tomas", mark: { tomas: "held" }, affinity: { tomas: 4 }, text: `"Always. Ask me every night, if you like."`,
      reply: () => [{ who: "tomas", text: `"Every night?" says Tomas. "You'd be sick of it by Sunday." Then he asks you again, there and then, to see what it's like. You tell him again. He nods, and he goes in to the others.` }] },
    3: { key: "whoforyou", instead: c => c.flag.tomas === "living", alive: "tomas", mark: { tomas: "held" }, trust: { tomas: 5 }, text: `"Always. Now, who do you go to?"`,
      reply: () => [{ who: "tomas", text: `"I've a minute and a half, between one of them and the next," says Tomas. "I sing, in that." You tell him that there's a second chair in your cabin. He looks as if he'd been handed something hot, and hadn't anywhere to put it down.` }] }
  },
  list_words: {
    2: { key: "together", instead: c => c.flag.list_told === "all", alive: "sela", trust: { sela: 5 }, text: `"We'll tell them together, Sela."`,
      reply: () => [`You hold the card up at supper, and she reads it. When she gets to the letters she stops, and you read those.`, { who: "sela", text: `Sela: I had thought that I would mind it more. It is easier when somebody has the other end.` }] },
    3: { key: "wall", instead: c => c.flag.list_told === "all", alive: "sela", trust: { sela: 4 }, text: `Write it on the galley wall.`,
      reply: () => [`She does it in yellow, because that's the paint she has. It's all twenty-three lines, and the first letters are twice as big as the rest.`, { who: "sela", text: `Sela: Now nobody has to be told. They only have to come in for their breakfast.` }] }
  },
  // The two usual answers each have a screen of their own. These are all said here.
  aftermath_seal: {
    2: { key: "thefour", at: "first", flag: { said_order: "four" }, alive: "elias", next: "offshift_open", trust: { elias: 4 }, text: `"Tell me about the four."`,
      reply: () => [{ who: "elias", text: `"One of them did the gate," says Elias. "She'd let me off a fine. Two of them, I played cards with. I was ahead." He presses the panel again. "The other one waved."` }] },
    3: { key: "wheel", at: "first", flag: { said_order: "wheel" }, alive: "elias", next: "offshift_open", affinity: { elias: 4 }, text: `Lean on the door with him.`,
      reply: () => [`You push, and he pushes. It doesn't go any further. It has been shut since the pad.`, { who: "elias", text: `Elias: No. I didn't think that it would.\n\nHe steps back from it first.` }] }
  },
  // A late emergency's second half. What each of them leaves behind is a line in what you'll remember.
  wire_after: {
    2: { key: "afraid", instead: c => c.flag.wire_end === "cross", alive: "amara", affinity: { amara: 7 }, trust: { amara: 5 }, text: `"I was frightened, Amara. So were you."`, remember: "Amara waited for somebody to be angry about the fire. You told her that you'd been frightened.",
      reply: () => [{ who: "amara", text: `"I was," says Amara. She stops the watch, and looks at it, and winds it back to nothing. "That's what I was waiting for, love. I'd thought that it would be louder."` }] },
    3: { key: "firewatch", instead: c => c.flag.wire_end === "drill", alive: "amara", affinity: { amara: 4 }, trust: { amara: 7 }, text: `Put her in charge of fires.`, remember: "Amara started a fire, and didn't say. You put her in charge of fires.",
      reply: () => [{ who: "amara", text: `"Me?" says Amara. You can't think of anybody who'd take it more seriously. That night she goes round and smells every socket on the ship, and some of the people.` }] }
  },
  rounded_after: {
    2: { key: "pickone", instead: c => c.flag.rounded_end === "one", alive: "jiro", affinity: { jiro: 6 }, trust: { jiro: 6 }, text: `Turn them all over. Pick one.`, remember: "Jiro did the same sum six times. You picked one with your eyes shut, and it was right.",
      reply: () => [{ who: "jiro", text: `You shut your eyes, and put a finger on one. "That isn't how it's done," says Jiro. You ask him if it'd be the wrong one. He thinks about it. "No," he says, and it's some time before he says anything else. "It couldn't be."` }] },
    3: { key: "wrongone", instead: c => c.flag.rounded_end === "night", alive: "jiro", affinity: { jiro: 7 }, trust: { jiro: 4 }, text: `Write him a wrong one.`, remember: "Jiro was afraid that he'd miss a mistake. You made one, and he had it in four seconds.",
      reply: () => [{ who: "jiro", text: `You do it on the back of the last page, as badly as you can. Jiro has put a line through it in four seconds. He looks at the line. Then he looks through the other six, and there isn't one. "I'd have seen it," he says.` }] }
  },
  red_light_after: {
    2: { key: "onher", instead: c => c.flag.red_light_end === "job", alive: "sela", affinity: { sela: 6 }, trust: { sela: 6 }, text: `Put some tape on her.`, remember: "Sela put red tape on whatever was wrong. You put some on her, because she hadn't slept.",
      reply: () => [{ who: "sela", text: `"What is wrong with me?" says Sela. She isn't offended. She has got out her list. You tell her that she hasn't slept since she began it. She writes that down, and reads it over. "That is true," she says. "I am number thirty-two."` }] },
    3: { key: "whatsright", instead: c => c.flag.red_light_end === "first", alive: "sela", affinity: { sela: 7 }, trust: { sela: 4 }, text: `Ask her what isn't wrong.`, remember: "Sela had a list of thirty-one things that were wrong. You asked her for the other list.",
      reply: () => [{ who: "sela", text: `She's quiet for so long that you think there isn't anything. "The kettle," says Sela. "The fourth stair. You, after supper." By the evening some of the ship has a bit of yellow thread on it.` }] }
  },
  good_night_after: {
    2: { key: "forthem", instead: c => c.flag.good_night_end === "all", alive: "vess", affinity: { vess: 7 }, trust: { vess: 5 }, text: `Say good night back, for them.`, remember: "Vess read out Dawnbreak's dead for years, and nobody answered. You said good night back, once for each of them.",
      reply: () => [{ who: "vess", text: `She gives you the names, one at a time, and after each of them you tell her good night. It takes a while. By the end she has got her hands out from under her. "They'd have said it," says Vess. "They only couldn't."` }] },
    3: { key: "toradio", instead: c => c.flag.good_night_end === "you", alive: "vess", affinity: { vess: 8 }, trust: { vess: 3 }, text: `Say good night to the radio.`, remember: "Vess was afraid of the radio. You said good night to it, and it was off.",
      reply: () => [{ who: "vess", text: `You lean across her, and you say it to the switch. Nothing happens, because it's off. Vess starts to laugh, and stops, and has to start again. "You've lovely manners," she says. "For somebody who's talking to a box."` }] }
  },
  // SUN-TALK-AGAIN-03: what was left that came back the same. Each of these counts as the usual answer whose flag it writes.
  intro_lena: {
    2: { key: "afterward", instead: c => c.flag.lena_authority === true, alive: "lena", affinity: { lena: 12 }, trust: { lena: 14 }, text: `"You decide. Tell me about it afterward."`,
      reply: () => [{ who: "lena", text: `Lena: Afterward one of us will be asleep, and it won't be me.` }, `${opensOtherwise() ? "She puts both of the keys on one string, and the string round her neck. " : ""}She's gentler with you for the rest of the morning, and it annoys her.`] },
    3: { key: "outloud", instead: c => c.flag.lena_authority === false, alive: "lena", affinity: { lena: 2 }, trust: { lena: 2 }, text: `"Both of us. Out loud, every time."`,
      reply: () => [{ who: "lena", text: `Lena: Out loud? In front of whoever it is?\n\nYou tell her yes.` }, { who: "lena", text: `Lena: That's horrible. No, leave it. It ought to be.` }] }
  },
  vault_voice: {
    2: { key: "sayalong", instead: c => !c.flag.vault_voice, alive: "mira", affinity: { mira: 2 }, text: `Say the names along with it.`,
      reply: () => [`You know most of them. Mira does the ones that you don't, from over by the wall, with a screwdriver in her teeth. Somebody at the end of the corridor joins in for the last one.`, `Ship: Thank you. Have we arrived?`, { who: "mira", text: `Mira: Not yet.\n\nShe has said it before she can stop herself.` }] },
    3: { key: "tea", instead: c => !c.flag.vault_voice, text: `Sit down by it. Tell it your day.`,
      reply: () => [`${toldAgain() ? "There's the tea. It's cold, and it isn't yours, and you drink it. " : ""}You sit down with your back to the hatch, and you tell the panel about the day. It doesn't follow very much of it.`, `Ship: Is the cargo well?\n\nYou tell it yes. It tells you good night. Nobody has said that to you since you woke up.`] }
  },
  reckon_public: {
    2: { key: "sick", instead: c => c.flag.said_room === "same", trust: { lena: 3 }, text: `"Yes. And I'd be sick again afterward."`,
      reply: () => [`Nobody had known about that. Somebody asks which time. You tell them which times. It's the only thing you've said all evening that anybody writes down.`] },
    3: { key: "helpme", instead: c => c.flag.said_room === "wrong", text: `"Some of it. Help me say which."`,
      reply: () => [`It goes on until the lamps are turned down. They don't agree about which. By the end there's a list, in everybody's handwriting, and some of it's crossed out, and put back in by somebody else. You keep it.`] }
  },
  reply_ready: {
    2: { key: "tencount", instead: c => c.flag.order_by === "wait", alive: "elias", trust: { elias: 6 }, text: `Type: COUNT TO TEN FIRST. ALWAYS.`,
      reply: () => [`Ship: ONE. TWO. THREE.\n\nIt does all ten of them, and it doesn't hurry.`, { who: "elias", text: `Elias has been counting with it, under his breath. "That's what I had left on the clock," he says. "It's long. I'd forgotten how long it is."` }, `Ship: THANK YOU. I'LL KNOW NEXT TIME.`] },
    3: { key: "wecame", instead: c => c.flag.order_by === "told", alive: "elias", lean: { living: 1 }, text: `Type: NOBODY ELSE. BUT WE CAME.`,
      reply: () => [`Ship: I KNOW. I COUNTED YOU IN.\n\nThere's a long gap. The square blinks.`, `Ship: I'VE BEEN KEEPING THEIR CABINS A LITTLE WARM. I'LL STOP. MAY I KEEP YOURS WARM?`, { who: "elias", get text() { return state.flags.vault_sacrifice === "future" ? `Elias: So there were some warm ones. Say yes to it, Commander.\n\nHe has his gloves on, and both hands on the hatch. He takes them off it.` : `Elias: Say yes to it, Commander.\n\nHe has both hands on the hatch. He takes them off.`; } }] }
  },
  // SUN-VESS-AGAIN-01: Vess on the radio, and the last long message.
  left_vess: {
    2: { key: "roll", instead: c => c.flag && c.flag.left_vess === "silent", flag: { left_vess: "told" }, lean: {}, text: `Everybody says their name to her. Then you tell her no.`,
      reply: () => [`You hold the microphone, and you go round with it. They each say it clearly, as you would to somebody who was writing it down. She is. You can hear the pen.`, `Then it's you, and after that there's the other thing.`] },
    3: { key: "talkfirst", instead: c => c.flag && c.flag.left_vess === "told", text: `Talk with her first. Then tell her no.`,
      reply: () => [`She hasn't asked about you, and you tell her all the same: what there is to eat, and what the heating's like, and who sings. There's nothing for so long that you check the light. "Go on," says the radio. So you go on, for most of the forty minutes.`] }
  },
  vess_transmission: {
    2: { key: "ournames", instead: c => c.flag && c.flag.vess_logs === "sent", alive: "vess", affinity: { vess: 4 }, trust: { vess: 3 }, text: `Send them, with our names after.`, remember: "Vess sent all six years of her logs through the last long-range window, and the names of this crew went after them.",
      reply: () => [`Hers go first, in the order that she lost them. Then all six years. There are nine seconds left at the end, and she reads your crew into it, very fast, and you last of all.`,
        { who: "vess", text: `The light goes out. "That's the first list I've read where people are still using the names," says Vess. She stays where she is for a bit. "Good night, Commander."` }] },
    3: { key: "second", instead: c => !(c.flag && c.flag.last_tx_spent), alive: "vess", affinity: { vess: 4 }, text: `Read them yourself. Keep the message.`,
      reply: () => [`She'd wanted there to be two people who'd read them. So you sit down and start. The first year is mostly valves. On page ninety the cook says something about the soup, and you laugh out loud.`,
        { who: "vess", text: `Vess has her hand over her mouth. "I've been waiting six years for somebody to get to that one," she says.` }] }
  },
  // SUN-ALARM-AGAIN-01: the four emergencies that are somebody's own mistake (scenes-148.js). Each order writes a value of its own, and last-hour.js has its line.
  wire: {
    2: { key: "flood", instead: c => c.flag.wire === "shut", row: [2, 6, -10], alive: "amara", flag: { wire: "flood" }, trust: { amara: 4 }, text: `Flood the bay with laundry water.`, remember: "Amara had taken the wire off the fire alarm. You put the fire out with the laundry water.",
      reply: () => [`It comes up to your knees, and it's gray. The fire goes out. The seedlings float off down the corridor in their trays, one behind another.`, { who: "amara", text: `"They'll taste of soap," says Amara. She's already wading after them.` }] },
    3: { key: "mattress", instead: c => c.flag.wire === "space", row: [-6, 8, -2], alive: "amara", flag: { wire: "mattress" }, trust: { amara: 5 }, affinity: { amara: 3 }, text: `Block the duct with your mattress.`, remember: "Amara had taken the wire off the fire alarm. You kept the fire out of the duct with your own mattress.",
      reply: () => [`Yours is the nearest. You both lean on it. It smolders, and the wall behind it buckles, and it holds until there's nothing left in there to burn.`, { who: "amara", text: `"Where will you sleep?" says Amara. She's black to the elbows. "I've a spare. It has beans in it."` }] }
  },
  rounded: {
    2: { key: "crates", instead: c => c.flag.rounded === "burned", row: [2, 4, -8], alive: "jiro", flag: { rounded: "crates" }, affinity: { jiro: 3 }, text: `Throw the full crates out ahead.`, remember: "Jiro rounded a number, and the ship flew into ice. You threw thirty crates out ahead of her, and they hit it first.",
      reply: () => [`Thirty of them go out in front of her, like dogs. Whatever they hit, she doesn't.`, { who: "jiro", text: `Jiro counts the flashes. "Twenty-six," he says. "So four of them are still out there. They're better at this than I am."` }] },
    3: { key: "eyes", instead: c => c.flag.rounded === "checked", row: [-7, 12, 0], alive: "jiro", flag: { rounded: "eyes" }, trust: { jiro: 4 }, affinity: { jiro: 6 }, text: `Put down the chart. Look outside.`, remember: "Jiro rounded a number, and the ship flew into ice. The two of you steered her through it by eye.",
      reply: () => [`There's a window in the nose that nobody uses. You kneel at it, side by side. Jiro says left, and the ship goes left. He's late twice.`, { who: "jiro", text: `Then it's clear, and neither of you gets up. "I only ever look out to measure something," says Jiro. "There's such a lot of it."` }] }
  },
  red_light: {
    2: { key: "ice", instead: c => c.flag.red_light === "sent", row: [0, 6, -7], alive: "sela", flag: { red_light: "ice" }, trust: { sela: 6 }, affinity: { sela: 3 }, text: `Pack the row in drinking ice.`, remember: "Sela hid a red lamp in the vault, and tried to mend it alone. You packed the row in the drinking ice while she did it.",
      reply: () => [`There's a month of water in the cold store, in blocks. You carry it, and Sela packs it round the trays as if they were fish. It buys her an hour.`, { who: "sela", text: `She uses fifty minutes. The lamp goes green. "You did not ask me why," says Sela. "I had an answer ready."` }] },
    3: { key: "shared", instead: c => c.flag.red_light === "moved", row: [-7, 6, 0], alive: "sela", flag: { red_light: "shared" }, trust: { sela: 4 }, affinity: { sela: 5 }, text: `Share row seven's relay, by turns.`, remember: "Sela hid a red lamp in the vault, and tried to mend it alone. You ran two rows on one relay until the morning.",
      reply: () => [`Row seven has the same part, and there it's working. So you take it out, and you put it back, every ten minutes, until the morning. The lights on the rest of the deck don't like it.`, { who: "sela", text: `"It is like feeding twins," says Sela. By then the old one is mended, and she's smiling at it.` }] }
  },
  good_night: {
    2: { key: "paid", instead: c => c.flag.good_night === "burned", row: [2, 4, -9], alive: "vess", flag: { good_night: "paid" }, trust: { vess: 3 }, affinity: { vess: 2 }, text: `Pay it off in spare parts.`, remember: "Vess said good night to a salvage drone until it came for the ship. You paid it in spare parts, and it gave you a receipt.",
      reply: () => [`They go out of the lock in a net: copper, and two pumps, and a kettle by mistake. The claw opens, to count them. RECEIPT FOLLOWS, says the radio.`, { who: "vess", text: `It follows for six minutes. "Well, it's honest," says Vess. She has some color back.` }] },
    3: { key: "tow", instead: c => c.flag.good_night === "arm", row: [-8, 10, 2], alive: "vess", flag: { good_night: "tow" }, affinity: { vess: 5 }, trust: { vess: 3 }, text: `Ask it for a tow.`, remember: "Vess said good night to a salvage drone until it came for the ship. You asked it for a tow, and it towed you all night.",
      reply: () => [`You ask it yourself, into her microphone. It thinks about it. TOWING, says the radio. It pulls you the right way for nine hours, and everything creaks, and everybody sleeps in their boots.`, { who: "vess", text: `Then it lets go. NINE HOURS, says the radio. NO CHARGE FOR FRIENDS.\n\nVess: Friends. Well. I've had worse.` }] }
  },
  aboard_alarm: {
    2: { key: "sock", instead: c => c.flag.aboard_alarm === "laugh", flag: { aboard_alarm: "sock" }, text: `"Nail up the sock. As a warning."`,
      reply: () => [`It goes up by the kettle, with the date under it. Nobody will say whose it is. By the end of the week there's another one next to it, so that it shouldn't be lonely.`] },
    3: { key: "robbed", instead: c => c.flag.aboard_alarm === "laugh", flag: { aboard_alarm: "hands" }, text: `Hold your hands up. Let everybody see.`,
      reply: () => [`Nobody laughs. Then somebody else holds theirs up, and they're shaking as well, and it goes all the way round. You stand there in the spine with your hands in the air, every one of you, as if you were being robbed. That's what sets you off again.`] }
  },
  aboard_day: {
    2: { key: "nothing", instead: c => c.flag.aboard_day === "class", flag: { aboard_day: "nothing" }, text: `"Nothing. Nobody does anything until supper."`,
      reply: () => [`It's very hard. By ten o'clock somebody has started to mend a chair, and has had it taken off them. By noon you're all lying on the deck of the spine in your socks, and somebody's telling you what each of the pipes is for. Nobody gets up to look.`] },
    3: { key: "jobs", instead: c => c.flag.aboard_day === "swap", flag: { aboard_day: "jobs" }, text: `"Swap jobs. Draw them out of a hat."`,
      reply: () => [`You get the laundry. By the afternoon the soup's blue, and there's a pump that has been mended with a hymn. Whoever drew yours has sat in your chair all day without touching anything, and goes to bed early, looking quite ill.`] }
  },
  aboard_birthday: {
    2: { key: "cake", instead: c => c.flag.aboard_birthday === "take", text: `Cut the cake first. Leave it lit.`,
      reply: () => [`It's a ration block, so it takes a saw. Everybody gets a piece, and they're all the same size, because somebody measures. The lamp stays on all through it, and nobody will turn it off until they've gone.`, ...aboardAfter()] },
    3: { key: "howvoted", instead: c => c.flag.aboard_birthday === "take", text: `"Who did you all vote for?"`,
      reply: () => [`It was close, it turns out. There were two other days, and there were speeches, and somebody had voted for all three. "We wanted to be sure that you got one," they say. Then they all blow at the lamp, and it's some time before anybody finds the switch.`, ...aboardAfter()] }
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
      reply: () => [`Ship: I GUESS THAT YOU'D LIKE YOUR COFFEE.\n\nIn the galley, the coffee machine starts up by itself.`, { who: "mira", text: `Mira: It's guessed right eleven times since then. It's told me about nine of them twice.` }, { who: "elias", text: `Elias: Doors as well? I'll sleep in my boots, then.` }] },
    3: { key: "nearest", instead: c => c.flag.leave_to === "ask", trust: { elias: 3 }, text: `Type: ASK WHOEVER'S NEAREST. ONE YES WILL DO.`,
      reply: () => [`Ship: AND IF NOBODY'S NEAR?\n\nThen it can wait, you type. It tells you that it's good at that.`, `By the evening it has a favorite. ${visibleLivingCrewCount() ? "Somebody has been saying yes with their mouth full since noon, and hasn't looked up once." : "It's you."}`] }
  }
};
// Whoever is out on the line, the winch is asked about in the same way (tetherOrders, scenes-11.js). Both of these hold on, and it costs your gloves.
for (const who of ["elias", "mira", "sela"]) OTHER_ORDERS[`act2_tether_hand_${who}`] = {
  2: { key: `belt_${who}`, instead: c => c.flag.said_winch === "held", alive: who, affinity: { [who]: 2 }, text: `Clip yourself to the winch. Hold on.`,
    reply: () => [`You clip your belt to the frame. Two of the bolts come out, and you go a meter along the deck on your knees with the winch. Then you both stop. The line has gone through your gloves.`, { who, text: TETHER_HELD[who] }] },
  3: { key: `sat_${who}`, instead: c => c.flag.said_winch === "held", alive: who, when: () => visibleLivingCrewCount() >= 4, affinity: { [who]: 2 }, text: `Shout for everybody. Hold on.`,
    reply: () => [`Everybody comes, and they all sit on it. Two of the bolts go anyway. You keep hold of the line, and it goes through your gloves, and the winch stays where it is, under the whole of the crew.`, { who, text: TETHER_HELD[who] }] }
};
const OTHER_KEYS = Object.values(OTHER_ORDERS).flatMap(at => Object.values(at).map(order => order.key));
function isOtherList(value) {
  const list = typeof value === "string" ? value.split("-") : [];
  return list.length > 0 && new Set(list).size === list.length && list.every(key => OTHER_KEYS.includes(key));
}

// The order that each of these stands in for. A habit's button (habits.js) goes by that one, because its words do.
const otherInsteadOf = new WeakMap();
function plainOrder(choice) { return otherInsteadOf.get(choice) || choice; }

// The line on the roster and the writing on the window are only there in one telling ("a"): order 2 answers them, and order 3 answers the other.
const ORDER_BY_TELLING = ["intro_elias", "lead_prompt"];
function orderRound(id) { return ORDER_BY_TELLING.includes(id) ? opensOtherwise() ? "2" : "3" : state.flags.round; }

function otherChoices(id, list) {
  const order = laterRound() && (OTHER_ORDERS[id] || {})[orderRound(id)];
  if (!order || !Array.isArray(list) || order.when && !order.when()) return list;
  const find = by => by ? list.findIndex(byOrder(by)) : -1, at = find(order.instead) < 0 ? find(order.or) : find(order.instead), was = list[at];
  if (order.instead && !was) return list;
  const { text, key, next, alive, aliveAll, trust, affinity, mark, remember, lean } = order, flag = { ...(was && was.flag), ...order.flag, others: [...new Set([...flagList("others"), key])].filter(Boolean).join("-") };
  for (const name of order.drop || []) delete flag[name];
  const made = { text, next: typeof next === "function" ? next() : next || was.next, flag, reply: order.reply() };
  for (const [name, value] of Object.entries({ alive, aliveAll, trust, affinity, mark, remember, lean: lean || was && was.lean })) if (value) made[name] = value;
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
// Whether you come to the signal for the first time, and not back from Elias and his file in the same hour (src/scenes-04.js).
function signalIsNew() { return !state.past_known_by?.elias; }
// At the end of the scene's own first paragraph, or `over` the whole of it.
// SUN-TALK-AGAIN-01: or in the place of that paragraph ("for").
const OTHER_LATER = {
  time_pass: [
    ["sleep", () => `Eight hours is still the rule. It's the only order of yours that nobody has ever argued with.`],
    ["count", () => `The list of what there is, and where, is still up in the galley. Next to the trumpet somebody has written NO.`]
  ],
  transmission: [
    ["noon", () => `It's noon, and you're in the galley, and nobody has asked you anything for days. They just come.`, "over", signalIsNew],
    ["days", () => `Nobody has wanted to be in charge for a week now. Mira asks if she can have ten minutes of it.`, "over", () => signalIsNew() && isAlive("mira")]
  ],
  long_middle: [
    ["names", () => `Most nights, at the end of his round, Elias stops and says two names, and you say them after him. Nobody has asked who they are.`, "", () => isAlive("elias")],
    ["nights", () => `You've learned to tell a fever from a warm room. Lena says that it's nearly all there is to it.`, "", () => isAlive("lena")]
  ],
  act2_tether_manifest: [
    ["pupil", () => `It wasn't Lena who found the vein. She'd held the lamp for ${crewFirstName(talkPupil())}, and said nothing, which is as good as a medal.`, "", () => isAlive("lena") && !!talkPupil() && !state.flags["tether_hand_" + talkPupil()]],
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
