"use strict";

// SUN-BUTTON-ORDER-01: in most scenes the kindest order was written first and the coldest last, so a
// player could answer by position without reading. These scenes show their orders in another order. "213"
// shows the second one first. The scenes themselves keep the order they were written in, and nothing about
// an order changes but its place. A last button that only leaves stays last.
//
// Not here: the private hours, and scenes whose words lean on the order of the buttons.
// To put a scene back, take its line out. A scene that has one order fewer in some runs has a line for each, with a space between.
const BUTTON_ORDER = Object.freeze({
  transmission: "3124 231", act2_tether_sighting: "213 2413", act3_reckoning_heading: "1423 42513", crisis: "2314",
  vess_signal: "312", wake: "132", vault_reveal: "231", status: "231", lead_prompt: "213", lamp_on: "312",
  sun_payoff: "312", lena_dying: "231", names_up: "132", book_slate: "4132 132", hydroponics: "231", dying: "213",
  arc_living_2: "132", arc_future_3: "231", left_sign: "312", event_cold: "132", tooth_one: "231",
  trouble_word: "312", trouble_live: "231", packs_gone: "312", trouble_beacon: "312", left_jiro: "321",
  history_elias: "231", quiet_sela: "213", file_spent: "231", left_tomas_dark: "132", left_crate: "312",
  minutes: "132", dawn_loose: "132", tug_row: "132", noise: "312", dose: "132", quiet_mira: "213", poppies: "132",
  ifme: "213", half_second: "132", sunlamp: "231", cat: "132", spoon: "132", plate: "312", sill: "132",
  phrases: "231", plate_late: "132", eaten_row: "132", stripe_late: "231", stop_relay: "213", stop_tender: "312",
  course_test: "132", half_after: "231", rounds_alone: "132", dawn_leave: "312", request: "231", tug_radio: "231",
  locker_open: "132", dawn_hum: "321", tug_tape: "312", lighter_book: "132", customs_minors: "312",
  diner_counter: "132", file_row: "132", stripe_left: "231", sunlamp_empty: "231", plate_left: "132",
  dawn_marks: "132", chess_right: "312", file_small: "213", shop_bill: "321", duct_found: "231",
  hive_telling: "231"
});

// Only a run with a drawn event order: an older run keeps its buttons where they were.
function orderedChoices(id, choices) {
  const order = Object.hasOwn(BUTTON_ORDER, id) ? BUTTON_ORDER[id].split(" ").find(line => line.length === choices.length) : "";
  if (!order || !eventOrderDrawn("act1")) return choices;
  return [...order].map(place => choices[place - 1]);
}
