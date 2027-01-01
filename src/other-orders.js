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

// The line on the roster and the writing on the window are only there in one telling ("a"): order 2 answers them, and order 3 answers the other.
const ORDER_BY_TELLING = ["intro_elias", "lead_prompt"];
function orderRound(id) { return ORDER_BY_TELLING.includes(id) ? opensOtherwise() ? "2" : "3" : state.flags.round; }

function otherChoices(id, list) {
  const order = laterRound() && (OTHER_ORDERS[id] || {})[orderRound(id)];
  if (!order || !Array.isArray(list) || order.when && !order.when()) return list;
  const find = by => by ? list.findIndex(byOrder(by)) : -1, at = find(order.instead) < 0 ? find(order.or) : find(order.instead), was = list[at];
  if (order.instead && !was) return list;
  const { text, key, next, alive, aliveAll, trust, lean } = order, flag = { ...(was && was.flag), ...order.flag, others: [...new Set([...flagList("others"), key])].filter(Boolean).join("-") };
  for (const name of order.drop || []) delete flag[name];
  const made = { text, next: typeof next === "function" ? next() : next || was.next, flag, reply: order.reply() };
  for (const [name, value] of Object.entries({ alive, aliveAll, trust, lean: lean || was && was.lean })) if (value) made[name] = value;
  if (!choiceHasItsPeople(made)) return list;
  if (!was) return [...list, made];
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
const OTHER_LATER = {
  time_pass: [
    ["sleep", () => `Eight hours is still the rule. It's the only order of yours that nobody has ever argued with.`],
    ["count", () => `The list of what there is, and where, is still up in the galley. Next to the trumpet somebody has written NO.`]
  ],
  transmission: [
    ["noon", () => `It's noon, and you're in the galley, and nobody has asked you anything for days. They just come.`, "over"],
    ["days", () => `Nobody has wanted to be in charge for a week now. Mira asks if she can have ten minutes of it.`, "over", () => isAlive("mira")]
  ]
};
function otherLater(id, raw) {
  for (const [key, line, where, when] of laterRound() ? OTHER_LATER[id] || [] : []) if (gaveOther(key) && typeof raw === "string" && raw !== ABSENT_CAST_TEXT && (!when || when())) {
    const at = raw.indexOf("\n\n");
    raw = where === "over" || at < 0 ? `${line()}\n\n${raw}` : `${raw.slice(0, at)}\n\n${line()}${raw.slice(at)}`;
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
