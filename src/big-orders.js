// Sunsplitter — big-orders.js
// SUN-BIG-ORDERS-01 (Manraj 2026-12-31): a few big orders move the ship's numbers, and everything else is talk.
// BIG_NUMBERS holds what each order does to hull, cohesion and supplies, by the flag that the order writes. TALK scenes keep their answers, their trust
// and their closeness, and move no ship number. SETTLED scenes used to ask one more small thing after an order: now they show what became of it, with
// their own picture, and go on. In a run from before this (no flag `orders`), nothing here does anything.
// The balance: /mnt/project-files/notes/fewer-choices/model.py. Each of the three goes up in about as many orders as the others, early and late.
// STATE WRITES: orders ("big") and early_side, when a run is drawn; otherwise only what the settled scene's own order wrote.

function bigRun() { return state.flags.orders === "big"; }

const BIG_NUMBERS = {
  dying: { by: "rourke", tried: [0, 8, -10], stayed: [0, 10, -4], stopped: [0, -10, 8] },
  intro_elias: { by: "elias_power", high: [8, -10, 0], limited: [-4, 8, 0] },
  vault_reveal: { by: "vault_priority", living: [0, 8, 0], future: [6, -8, 4], both: [0, 4, -6] },
  status: { by: "priority", repairs: [14, 0, -8], ration: [0, -8, 14], planet: [-4, 12, -4] },
  lead_prompt: { by: "leadership", together: [-6, 12, 0], hard: [8, -12, 6], watch: [4, -14, 8] },
  hydroponics: { by: "hydro", full: [-10, 4, 14], minimal: [8, -6, -4], rebuild: [-6, 6, 6] },
  power_crisis: { by: "power", cut: [12, -10, 4], burn: [-8, 10, -8], risk: [-6, 8, -4] },
  private_stores: { by: "stores", seize: [0, -12, 14], ignore: [0, 6, -8], vote: [-4, 8, 4] },
  coolant_trade: { by: "coolant", loop: [12, -8, 0], medical: [-8, 10, 0], split: [4, 4, -8] },
  event_cold: { by: "cold", together: [-4, 10, 0], ice: [12, -6, -4], vault: [4, 4, 0] },
  event_before: null,
  seal_or_food: { by: "feedstock", seal: [14, -4, -8], food: [-8, 4, 14], thin: [4, -2, 4] },
  crisis: { by: "crisis", cut: [-14, 12, 0], self: [-8, 10, -8], vent: [8, -18, 8] },
  ring_channel: { by: "crisis", cut: [-14, 12, 0], self: [-8, 10, -8], vent: [8, -18, 8] }
};
// Talk. The list grows with each part of a run that is done.
const TALK = new Set(`wake silence intro_lena list_string crew_walk quiet_sela quiet_mira quiet_amara prom_make_sela prom_make_amara lead_together lead_hard lead_watch competence_watch
  locker_tag locker_ask locker_open locker_try locker_shut duct_noise duct_fork duct_stuck duct_found chess_board chess_night chess_right chess_wrong chess_table wakeup_box wakeup_more
  wakeup_last wakeup_play wakeup_morning lost_crate lost_second lost_third lost_bottom sofa event_mouse event_hum event_birthday cold_night almost almost_lena almost_mira almost_amara
  almost_sela vent self_risk aftermath`.split(/\s+/));

// A screen's buttons, with the numbers that this run plays by. Embryos stay as the scene has them.
function weighedChoices(id, list) {
  if (!bigRun() || !(BIG_NUMBERS[id] || TALK.has(id))) return list;
  const table = BIG_NUMBERS[id];
  const weighed = list.map(choice => {
    // The plants are one of the emergencies now, so what follows them is whatever this run has next.
    if (id === "hydroponics" && state.flags.act1_now === "plants") choice = { ...choice, next: "power_crisis" };
    const { effects, ...rest } = choice, row = table && table[(choice.flag || {})[table.by]], kept = effects && effects.embryos ? { embryos: effects.embryos } : {};
    if (row) ["integrity", "cohesion", "supplies"].forEach((key, i) => { if (row[i]) kept[key] = row[i]; });
    return Object.keys(kept).length ? { ...rest, effects: kept } : rest;
  });
  return weighed.some(choiceIsOpen) ? weighed : list; // L-021: never a screen without a way on
}

// What became of an order. `take` is the place, in the scene's own list, of the answer that is taken as given; its flags and what people think of it stand.
// `next` sends the run on where that answer doesn't.
const SETTLED = {
  silence: { take: 1, told: () => [`You don't say anything. They each think that one of the others is going to start.`, `Somewhere in the middle of that, Rourke dies. It's a moment before anybody notices.`, `Elias: Commander. We need orders. Now.`] },
  rourke_end: { take: 0, told: () => [`You take his hand, and it holds on. It lasts for twelve minutes, and then you're the only one who's holding on.`, `Lena covers his face. She looks at you as if she'd got you wrong.`] },
  rourke_stop: { take: 1, told: () => [`Lena's hands stop. Rourke makes one small sound, and it isn't a word. After that you can hear the lamp.`, `She writes on his chart: TREATMENT STOPPED, BY ORDER, and the time.`] },
  rourke_try: { take: 0, told: () => [`It takes forty-three minutes, and Rourke dies anyway. There's nothing left on the shelf.`, `Lena: I told you. I'm putting him down as tried, though. I'm not putting him down as wasted.`] },
  priority_repairs: { take: 1, next: "crew_walk", told: () => [`You put Mira and Amara on the hull and the life support. Neither of them had ever mended a hull.`, `Elias: That'll hold a month. Then what?`, `Amara: Then we've had a month, love. Hold the torch.`] },
  priority_ration: { take: 1, next: "crew_walk", told: () => [`At supper you're served last. Everybody looks into your bowl. It's half full, like theirs, and after that they start to eat.`, `Lena: If anybody goes without to be noble, I want the name. That isn't kindness. That's a second patient.`] },
  priority_planet: { take: 0, next: "crew_walk", told: () => [`Mira: I have one. It's a planet, and it hasn't got a star. Fourteen months, if I ever get you any thrust.`, `Elias: I've had worse postings.`, `Mira: Name one.`, `You set the course. Elias thinks about it for the rest of the meeting.`] },
  lead_together: { take: 0, next: () => state.flags.early_side === "evening" ? "competence_watch" : "power_crisis", told: () => [`You say it at supper, and it has to carry. The table was built for forty, and people sit as far apart as they can get.`, `Elias: Together. Is that an order?`, `You tell him that it is. He picks up his plate and moves three places nearer.`] },
  lead_hard: { take: 0, told: () => [`You put up six rules by the galley. By the next shift people keep all six, and it's very quiet at meals.`, `Somebody has added a seventh in pencil. It says PLEASE.`] },
  lead_watch: { take: 0, told: () => [`Elias: Lena. She'd say it to your face. Amara. Sela, though you'd have to ask her. That's three.`, `There are four people it could be. He's looking at something on the wall.`, `By the end of the watch, everybody knows that you asked.`] },
  cut_out: { take: 0, told: () => [`Every strip of the bulkhead screams as it comes out. At two minutes there's a hole as big as a tea tray.`, `Amara: Take her. She's half the size of me. She'll go through it like a letter.`, `Sela comes through. Then she turns round, gets hold of Amara's wrist, and keeps hold of it until the rest of the metal goes.`] }
};
function settledHere(id) { return bigRun() && !!SETTLED[id] && ["lena", "elias", "mira", "amara", "sela"].every(isAlive); }
// The one way on, with everything that the settled answer wrote except the ship's numbers.
function settledChoices(id, list) {
  if (!settledHere(id)) return list;
  const { take, next } = SETTLED[id], { effects, reply, requires, lean, remember: told, ...order } = list[take];
  return [{ ...order, text: "Go on.", ...(next ? { next: typeof next === "function" ? next() : next } : {}) }];
}
function settledText(id, raw) { return settledHere(id) ? SETTLED[id].told().join("\n\n") : raw; }

// What a run has in its first days: one emergency beside the last drum, and one side story. The rest wait for later runs.
const EARLY_ALARMS = ["power", "stores", "coolant", "plants", "cold"], EARLY_SIDES = ["aside", "evening", "mouse", "hum", "birthday"];
function drawBigOrders() {
  const f = state.flags, was = String(f.act1_was || "").split("-"), pick = (list, seen) => { const fresh = list.filter(key => !seen.includes(key)); return (fresh.length ? fresh : list)[Math.floor(chance() * (fresh.length || list.length))]; };
  f.orders = "big";
  // The notes on your door are an evening with somebody already, so a run that has them has no other side story here.
  f.early_side = String(f.lives_draw || "").split("-").includes("almost") ? "almost" : pick(EARLY_SIDES, was);
  const events = [pick(EARLY_ALARMS, was), "seal", ...(["mouse", "hum", "birthday"].includes(f.early_side) ? [f.early_side] : [])];
  f.act1_left = f.act1_drawn = drawnOrder(events);
}
// The small games (src/scenes-91.js on) are one of the side stories.
function sideWaits() { return bigRun() && state.flags.early_side !== "aside"; }
