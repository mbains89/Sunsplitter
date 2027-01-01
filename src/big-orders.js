// Sunsplitter — big-orders.js
// SUN-BIG-ORDERS-01 (Manraj 2026-12-31): a few big orders move the ship's numbers, and everything else is talk.
// BIG_NUMBERS holds what each order does to hull, cohesion and supplies, by the flag that the order writes. Every other scene is talk: it keeps its
// answers, their trust and their closeness, and moves no ship number. SETTLED scenes used to ask one more small thing after an order: now they show what became of it, with
// their own picture, and go on. In a run from before this (no flag `orders`), nothing here does anything.
// The balance: /mnt/project-files/notes/fewer-choices/model.py. Each of the three goes up in about as many orders as the others, early and late.
// STATE WRITES: only what the settled scene's own order wrote. The draw is in shorter-run.js.

function bigRun() { return state.flags.orders === "big"; }

// Each row is [hull, cohesion, supplies]. `by` is the flag that says which answer it is, or a function of the choice that gives the key.
// `any` is for an answer that has no row of its own. No two answers on one screen may have the same row (Manraj 2026-12-31): the check goes through them all.
// The late alarms: somebody dies of it, or one of the usual ways out, or the way that this run has opened, each with a price of its own.
// `own`: the ways that their opinion of you adds (opinion-alarms.js), each with a price of its own.
const alarmKey = (who, usual, own = []) => c => { const f = c.flag || {}; return c.next === `act3_lethal_${who}_end` ? "dead" : own.includes(f["alarm_" + who]) ? f["alarm_" + who] : f["said_" + who] || f["way_" + who] || (f["alarm_" + who] ? "yours" : usual); };
const BIG_NUMBERS = {
  dying: { by: "rourke", tried: [0, 12, -10], stayed: [0, 8, -4], stopped: [0, -10, 8] },
  intro_elias: { by: "elias_power", high: [8, -10, 0], limited: [-4, 8, 0] },
  vault_reveal: { by: "vault_priority", living: [0, 8, 0], future: [6, -8, 4], both: [0, 4, -6] },
  status: { by: "priority", repairs: [14, 0, -6], ration: [0, -8, 14], planet: [-2, 12, -2] },
  lead_prompt: { by: "leadership", together: [-6, 12, 0], hard: [8, -12, 6], watch: [4, -14, 12] },
  hydroponics: { by: "hydro", full: [-10, 4, 14], minimal: [8, -6, -4], rebuild: [-6, 6, 6] },
  power_crisis: { by: "power", cut: [12, -10, 4], burn: [-8, 10, -8], risk: [-6, 8, -4] },
  private_stores: { by: "stores", seize: [0, -12, 14], ignore: [0, 6, -8], vote: [-4, 8, 4] },
  coolant_trade: { by: "coolant", loop: [12, -8, 0], medical: [-8, 10, 0], split: [4, 4, -8] },
  event_knock_out: { by: "live_charge", a: [-8, 2, 6], b: [6, -7, 2], c: [2, 6, -7] },
  event_spin: { by: "too_fast", a: [9, -6, 0], b: [2, 8, -9], c: [-9, 4, 5] },
  event_water: { by: "bad_water", a: [10, -8, 0], b: [-8, 9, 2], c: [3, 2, -7] },
  event_cold: { by: "cold", together: [-4, 10, 0], ice: [12, -6, -4], vault: [4, 4, 0] },
  seal_or_food: { by: "feedstock", seal: [14, -4, -8], food: [-8, 4, 14], thin: [4, -2, 4] },
  crisis: { by: "crisis", cut: [-14, 12, 0], lent: [-2, 12, -12], self: [-8, 10, -8], vent: [8, -18, 8] },
  ring_channel: { by: "crisis", cut: [-14, 12, 0], lent: [-2, 12, -12], self: [-8, 10, -8], vent: [8, -18, 8] },
  // The voyage. The voice on the radio, and the tug that it comes from.
  transmission: { by: "signal", chase: [-4, 8, -2], ignore: [10, -6, 0], study: [0, 8, -4] },
  tug_lamps: { by: "tug", shut: [0, -8, 12] },
  tug_berths: { by: "tug", berthed: [0, 12, -4], stripped: [0, -10, 18], answered: [4, 6, 4] },
  vault_sacrifice: { by: "vault_sacrifice", future: [-4, -10, -4], living: [4, 10, 6] },
  // The shut room: what it costs to open, and then what it's for.
  rooms_plan: { by: "rooms_last", none: [14, -4, 0], surgery: [0, 0, -5], kitchen: [-3, 0, -2], baths: [-5, 0, 0], cinema: [0, 0, -3], lathe: [0, 0, -6], suits: [-2, 0, -3], archive: [-3, 0, 0] },
  room_kitchen: { by: "room_kitchen", table: [0, 10, 4], stores: [0, -4, 16] },
  room_baths: { by: "room_baths", swim: [0, 14, 0], reserve: [0, -4, 14] },
  room_cinema: { by: "room_cinema", fridays: [0, 14, 0], seats: [14, -6, 0] },
  room_lathe: { by: "room_lathe", hers: [16, 0, 0], mending: [8, 8, 0] },
  room_suits: { by: "room_suits", names: [4, 10, 0], ours: [12, -4, 4] },
  room_surgery: { by: "room_surgery", hers: [0, 0, 10], taught: [0, 12, 0], kept: [0, -4, 12] },
  room_archive: { by: "cascade_truth", sealed: [10, -4, 0], senior: [4, 4, 0], open: [0, 12, -4] },
  // Going back for the men.
  act2_tether_sighting: { by: c => c.next === "left_tomas" ? "left" : c.next === "act2_tether_rush" ? "fast" : c.flag ? "jiro" : "gently", gently: [0, 10, -8], fast: [-7, 10, 4], jiro: [-4, 10, -4], left: [4, -12, 10] },
  left_tomas: { by: c => c.next === "left_tomas_dark" ? "held" : "turned", held: [0, 0, 0], turned: [-10, 14, -6] },
  act3_reckoning_heading: { by: c => ({ act3_reckoning_burn_verified: "checked", act3_reckoning_delay: "heard", left_jiro: "left" })[c.next] || (c.effects && c.effects.supplies ? "now" : "slowly"),
    now: [-6, 10, 0], checked: [0, 8, -8], slowly: [0, -4, 4], heard: [-2, 10, -6], left: [4, -10, 10] },
  left_jiro: { by: "left_jiro", open: [4, 0, 0], locked: [0, 0, 0], any: [-7, 12, -8] },
  act3_lethal_lena_clock: { by: c => c.next === "act3_lethal_lena_end" ? "dead" : c.next === "act3_lethal_lena_power" ? "vault" : c.next === "clock_marrow" ? "room" : c.next === "clock_blood" ? "blood" : ({ taught: "taught", half: "half", herself: "herself" })[(c.flag || {}).alarm_lena] || "packs",
    packs: [0, 4, -10], taught: [-4, 8, -6], half: [0, 2, -4], herself: [0, -4, -4], vault: [-6, 6, 0], room: [0, 8, -6], blood: [-6, 8, 0], dead: [0, -14, 10] },
  packs_gone: { by: "packs", stood: [0, 4, -6], table: [0, 8, -8], keys: [0, -8, -2] },
  // One trip. What you find there keeps its own prices, only bigger (stopNumbers), except where two of them would come out the same.
  hive_telling: { by: "hive_told", dead: [0, 8, 0], going: [0, 4, 4], quiet: [2, 4, 0] },
  relay_read: { by: "relay", opened: [-2, 8, 0], held: [0, 4, 0] },
  course_open: { by: c => String(c.next).startsWith("stop_") ? "went" : "stayed", went: [0, 0, 0], stayed: [12, 0, -4] },
  vess_signal: { by: c => c.next === "left_vess" ? "left" : c.effects ? "fuel" : "dark", fuel: [0, 10, -6], dark: [-7, 12, 0], left: [6, -10, 10] },
  left_vess: { by: c => c.next === "vess_boarding" ? "turned" : "held", turned: [-4, 14, -8], held: [0, 0, 0] },
  // SUN-MEND-THE-HULL-01: two of a week's three evenings go on a shift outside, so mending the hull mends it. And the potatoes are food.
  outside_hull: { by: "outside_weld", nine: [8, 0, -4], four: [4, 0, 0], lockers: [2, 0, 6] },
  trouble_drums: { by: "annex_end", netted: [-3, 0, 6], passed: [0, 0, 0], one: [0, 4, -1] },
  // SUN-KEPT-PROMISES-01: the button says what the ship gets or gives up, so the ship gets it or gives it up.
  turn_over: { by: "turn_stop", frame: [-8, 0, 0], stores: [0, 0, -10], vault: [0, 0, 0] },
  favor_mira: { by: c => (c.flag || {}).mira_favor ? "opened" : "shut", opened: [3, 0, 8], shut: [0, 0, 0] },
  dawn_loose: { by: "dawn_end", stripped: [0, 0, 7] },
  tug_trunks: { by: "tug_end", opened: [0, 0, 7], shelved: [0, 4, 0], given: [0, 2, 3] },
  left_crate: { by: "left_crate", planted: [0, 0, 6], read: [0, 5, 0], vault: [2, 0, 0] },
  list_boat: { by: "list_boat", stripped: [0, 0, 5] },
  trouble_beacon: { by: "collar_end", pulled: [5, -2, 0], hers: [0, 4, -1] },
  farewell: { by: "farewell", names: [0, 3, 0], lamps: [0, 5, -4], kept: [0, -4, 5] },
  circle_table: { by: "circle_table", feast: [0, 6, -6] },
  still_green: { by: "green_end", vault: [-4, 0, -4], plate: [0, 0, -4], store: [-4, 0, 0], pan: [0, -4, 0] },
  // The end. One of them has made a bad mistake.
  wire: { by: "wire", shut: [0, 4, -10], space: [-9, 4, 0], woke: [4, -8, 4], beer: [0, 8, -4] },
  rounded: { by: "rounded", his: [-4, 8, 0], checked: [-9, 0, 4], burned: [4, 0, -10], list: [0, 8, -2] },
  red_light: { by: "red_light", held: [0, 8, 0], sent: [6, -8, -4], moved: [-9, 4, 0], hands: [0, 10, -2] },
  good_night: { by: "good_night", talked: [-6, 8, 0], burned: [4, -4, -10], arm: [-9, 4, 6], word: [-2, 10, 0] },
  bad_bread: { by: "bad_bread", handed: [-6, 8, 2], emptied: [0, 4, -10], locked: [4, -8, 4], coffee: [0, 8, -4] }, // SUN-NEW-ALARMS-01
  touchdown: { by: "touchdown", truth: [-4, 8, 0], off: [4, -4, -10], cargo: [-9, 4, 0], guests: [-2, 10, 0] },
  spots: { by: "spots", nursed: [-6, 8, 0], dosed: [0, 4, -10], opened: [-9, 0, 6], glass: [-2, 10, 0] },
  last_drill: { by: "last_drill", answered: [-5, 8, 0], cut: [4, 2, -10], rung: [-8, -2, 4], mother: [0, 8, -2] },
  hands_up: { by: "vote_how", fight: [12, -12, 8], live: [0, 14, -6], half: [0, 6, 0] },
  act3_lethal_elias_order: { by: c => !c.flag && c.effects && c.effects.integrity === -2 ? "wire" : alarmKey("elias", "mira", ["kept", "shut", "pulled"])(c),
    sealant: [0, 8, -10], brace: [-9, 8, 4], yours: [-8, 8, 0], kept: [0, -2, 0], shut: [-6, 0, -4], pulled: [-7, 0, -3], mira: [-5, 8, -3], wire: [-4, 8, -4], vess: [-3, 8, -5], amara: [-2, 8, -6], archive: [-6, 8, -2], suits: [0, 8, -8], dead: [4, -14, 8] },
  act3_lethal_mira_board: { by: alarmKey("mira", "tanks", ["cold"]),
    reserve: [0, 8, -10], collar: [-9, 8, 6], yours: [-3, 8, -5], cold: [-6, 0, -4], tanks: [-4, 8, -4], jiro: [-8, 8, 0], amara: [-5, 8, -3], sela: [-6, 8, -2], lathe: [-2, 8, -6], dead: [8, -14, 6] },
  act3_lethal_tomas_cost: { by: c => alarmKey("tomas", c.effects && c.effects.embryos ? "rack" : "annex", ["less"])(c),
    annex: [0, 4, -11], hull: [-7, 4, 12], rack: [4, 6, 0], yours: [-4, 10, -6], less: [0, -4, -11], jiro: [-6, 10, -4], sela: [-7, 10, -3], suits: [-2, 10, -8], dead: [4, -14, 8] },
  // One pump: the air, or the vault. What you do about the other one.
  breath_hub: { by: "next", breath_racks: [10, -8, 0], breath_trunks: [12, -10, 0], breath_garden: [0, 8, -11], breath_blacksleep: [0, -10, 12], breath_oneroom: [-9, 10, 4], breath_bath: [-4, 10, -8], breath_alone: [-6, 10, 0], breath_bled: [0, 8, -10] },
  custody_hub: { by: "next", custody_possession: [12, -14, 4], custody_thaw: [0, 4, 8], custody_severed: [-7, -4, 14], custody_shared: [-4, 10, 0], custody_steam: [10, 4, -11], custody_shares: [-2, 10, -4], custody_bath: [-2, 8, -4], custody_alone: [-7, 14, 0] },
  posts: { by: "posts_end", well: [12, 6, 0], held: [4, 4, 0], hurt: [-4, -2, 0] },
  faction_split: { by: c => { const f = c.flag || {}; return f.rooms_supper || f.side || f.reckon; }, public: [-2, 12, -4], suppress: [4, -10, 14], room: [-4, 14, -8], vault: [14, -12, 4], memory: [0, 8, 0], truth: [0, 10, -4], table: [0, 14, -8], film: [0, 12, -6] },
  sun_payoff: { by: "sun_doctrine", doctrine: [-2, 12, 0], scrubbed: [12, -12, 4], silent: [2, 8, 2] }
};
// These keep the numbers that they have: the last order and what comes of it, and a ship that has run out of something.
const OWN_NUMBERS = new Set("final_choice patch_fails stores_bare hull_spent dry_food dry_hull".split(" "));

// What a stop on the one trip gives and takes. The places keep their own balance, at the size of a big order.
const STOP_SCENE = /^(event_before$|(stop|tender|relay|lighter|barge|suite|sail|customs|knock|hive|diner|probe|mirror)_)/;
function stopNumbers(effects) {
  return ["integrity", "cohesion", "supplies"].map(key => { const v = (effects || {})[key] || 0; return Math.sign(v) * Math.min(16, Math.round(Math.abs(v) * (v < 4 ? 2 : 1.7))); });
}
function orderRow(id, choice) {
  const asked = askedRow(id, choice); if (asked) return asked; // SUN-ASK-THE-CREW-01
  const table = BIG_NUMBERS[id], other = otherRow(id, choice); // SUN-OTHER-ORDERS-01, src/other-orders.js
  if (other) return other;
  if (table) return table[typeof table.by === "function" ? table.by(choice) : table.by === "next" ? choice.next : (choice.flag || {})[table.by]] || table.any || null;
  return STOP_SCENE.test(id) && choice.effects ? stopNumbers(choice.effects) : null;
}

// The slate's button is open whatever the names on it are, so a ship that can't pay pays nothing. Whether it can is settled when the screen is drawn,
// and there is one object for each price: what is shown is what is paid, and what is said to have been paid.
const SLATE_PRICES = {}, SLATE_FREE = {};
function slatePrice(effects, had) { return !effects || Object.keys(effects).some(key => had[key] + effects[key] < 0) ? SLATE_FREE : SLATE_PRICES[JSON.stringify(effects)] ||= effects; }

// SUN-FAIR-NUMBERS-01: there are only two or three answers at the vault, so a crew with nothing left to give doesn't shut one of them: it takes what there is.
const spares = (id, choice) => id === "vault_sacrifice" && (choice.flag || {}).vault_sacrifice === "future";

// A screen's buttons, with the numbers that this run plays by. Whatever isn't an order is talk: it keeps its answers, its trust and its closeness,
// and moves no ship number. Embryos stay as the scene has them.
function weighedChoices(id, list) {
  const weighed = payableChoices(id, list);
  return weighed.some(choiceIsOpen) ? weighed : list; // L-021: never a screen without a way on
}
// The same without that way out: what an order really asks. Whoever wants to know what a ship can pay for asks here (SUN-GEMINI-FULL-01).
function payableChoices(id, list) {
  if (!bigRun() || OWN_NUMBERS.has(id)) return list;
  const numbers = choice => {
    const row = orderRow(id, choice), kept = choice.effects && choice.effects.embryos ? { embryos: choice.effects.embryos } : {};
    if (row) ["integrity", "cohesion", "supplies"].forEach((key, i) => {
      const by = choice.least || spares(id, choice) ? Math.max(row[i], -state[key]) : row[i]; // least: what's left, and no more (opinion-alarms.js)
      if (by) kept[key] = by;
    });
    return Object.keys(kept).length ? kept : undefined;
  };
  const had = { ...state };
  return list.map(choice => {
    // The plants are one of the emergencies now, so what follows them is whatever this run has next.
    if (id === "hydroponics" && state.flags.act1_now === "plants") choice = { ...choice, next: "power_crisis" };
    // The slate (posts) is read when the button is pressed, and so is what comes of it: getters stay getters.
    const parts = Object.getOwnPropertyDescriptors(choice), made = Object.defineProperties({}, parts);
    delete made.effects; delete made.requires;
    // What a choice needed of a number was the price of it. The new price is asked for by itself (canAffordEffects).
    const needs = Object.fromEntries(Object.entries(choice.requires || {}).filter(([key]) => !["integrity", "cohesion", "supplies"].includes(key)));
    if (Object.keys(needs).length) made.requires = needs;
    if (parts.flag && parts.flag.get) Object.defineProperty(made, "effects", { get: () => slatePrice(numbers(choice), had), enumerable: true, configurable: true });
    else if (numbers(choice)) made.effects = numbers(choice);
    return made;
  });
}

// What became of an order. `take` is the place, in the scene's own list, of the answer that is taken as given; its flags and what people think of it stand.
// `next` sends the run on where that answer doesn't.
const SETTLED = {
  silence: { take: 1, told: () => [`You don't say anything. They each think that one of the others is going to start.`, `Somewhere in the middle of that, Rourke dies. It's a moment before anybody notices.`, `"Status," you say, to the whole room.`, `Elias: One dead. The hull's holding, for now. We need orders, Commander.`] },
  rourke_end: { take: 0, told: () => [`You take his hand, and it holds on. It lasts for twelve minutes, and then you're the only one who's holding on.`, `Lena covers his face. She looks at you as if she'd got you wrong.`] },
  rourke_stop: { take: 1, told: () => [`Lena's hands stop. Rourke makes one small sound, and it isn't a word. After that you can hear the lamp.`, `She writes on his chart: TREATMENT STOPPED, BY ORDER, and the time. You've gone to see to the others before anybody has closed his eyes.`] },
  rourke_try: { take: 0, told: () => [`It takes forty-three minutes, and Rourke dies anyway. Half of what was on the shelf has gone with him. You thank Lena for trying.`, `Lena: Don't thank me. I'm putting him down as tried, though. I'm not putting him down as wasted.`] },
  priority_repairs: { take: 1, next: "crew_walk", told: () => [`You put Mira and Amara on the hull and the life support. Neither of them had ever mended a hull.`, `Elias: That'll hold a month. Then what?`, `Amara: Then we've had a month, love. Hold the torch.`] },
  priority_ration: { take: 1, next: "crew_walk", told: () => [`At supper you're served last. Everybody looks into your bowl. It's half full, like theirs, and after that they start to eat.`, `Lena: If anybody goes without to be noble, I want the name. That isn't kindness. That's a second patient.`] },
  priority_planet: { take: 0, next: "crew_walk", told: () => [`You ask Mira to find you somewhere to go, anywhere at all. It takes her nine hours.`, `Mira: I have one. It's a planet, and it hasn't got a star. Fourteen months, if I ever get you any thrust. Jiro's the navigator. He'd have given you the hour, if we knew where he was.`, `Elias: I've had worse postings.`, `Mira: Name one.`, `You set the course. Elias thinks about it for the rest of the meeting.`] },
  lead_together: { take: 0, next: () => state.flags.early_side === "evening" ? "competence_watch" : "power_crisis", told: () => [`You say it at supper, to everybody at once: you're all in this together, and nobody here gets ruled by fear. The table was built for forty, and people sit as far apart as they can get.`, `Elias: Together. Is that an order?`, `You tell him that it is. He picks up his plate and moves three places nearer.`] },
  lead_hard: { take: 0, told: () => [`You put up six rules by the galley. By the next shift people keep all six, and it's very quiet at meals.`, `Somebody has added a seventh in pencil. It says PLEASE.`] },
  lead_watch: { take: 0, told: () => [`You've asked Elias who's talking against you. He gives you names.`, `Elias: Lena. She'd say it to your face. Amara. Sela, though you'd have to ask her. That's three.`, `There are four people it could be. He's looking at something on the wall.`, `By the end of the watch, everybody knows that you asked.`] },
  cut_out: { take: 0, told: () => [cutWhy(), `After two minutes there's a hole as big as a tea tray. It's big enough for one of them.`, `Amara: Take Sela first. She's half my size. She'll fit through it now.`, `Sela says that she can wait. Amara doesn't listen. She pushes her through the hole.`, `Then Sela turns round and reaches back in. She gets hold of Amara's wrist, and she keeps hold of it until the hole is big enough for Amara too.`] }
};
// A table picks one of a scene's orders by what it writes (habits, other-orders, ask-the-crew), and an order needn't write anything.
const byOrder = by => c => by({ ...c, flag: c.flag || {} });
function settledHere(id) { return bigRun() && !!SETTLED[id] && !(id === "cut_out" && laterRound()) && everybodyEarly(); }
// The one way on, with everything that the settled answer wrote except the ship's numbers.
function settledChoices(id, list) {
  if (!settledHere(id)) return list;
  const { take, next } = SETTLED[id], { effects, reply, requires, lean, remember: told, ...order } = list[take];
  return [{ ...order, text: "Go on.", ...(next ? { next: typeof next === "function" ? next() : next } : {}) }];
}
function settledText(id, raw) { return settledHere(id) ? SETTLED[id].told().join("\n\n") : raw; }
