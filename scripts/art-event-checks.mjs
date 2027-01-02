import assert from "node:assert/strict";

// Pixel-reviewed aliases, not filename-derived expectations. See ART_REQUESTS.
export const FIXED_EVENT_ART = {
  silence: "images/covered_body.jpg",
  offshift_lena: "images/lena_folders.jpg", // SUN-BETTER-PICTURES-01: her private talk, with no patient in the bed
  breath_blacksleep: "images/medbay_dim.jpg",
  // SUN-DIET-MEMORY-FOLD-01: ship_memory_payoff (corridor_pressure_4 alias) is retired; its text is
  // final_choice's first-arrival preamble, under final_choice's own plate (checked below).
  patch_fails: "images/power_stress_2.jpg",
  custody_possession: "images/custody_onset.jpg",
  prom_deck4: "images/corridor_pressure_3.jpg",
  private_stores: "images/hidden_rations.jpg" // SUN-NEW-PICTURES-01: people-free, so nobody's death moves it
};
const PORTRAIT_EVENTS = {
  prom_deck4_keep: "elias", prom_deck4_break: "elias", pregnancy_check: "lena",
  filters_stencil: "sela", offshift_sela: "sela" // SUN-DIET-REPLY-FOLD-01: _luck/_silent are replies now
};

export function artEventChecks(runtime) {
  const errors = [];
  const check = (label, source) => {
    try { assert.equal(runtime.evaluate(source), true); }
    catch (error) { errors.push(`event art ${label}: ${error.message}`); }
  };
  check("fixed location and committed-outcome aliases stay pure", `(() => {
    const expected = ${JSON.stringify(FIXED_EVENT_ART)};
    for (const roster of ["fresh", "recovered", "depleted"]) for (const memory of [null, "proper_seal", "jury_rig", "open_wound"]) {
      resetRunState(); state.flags.ship_memory = memory;
      state.recovered.tomas = state.recovered.jiro = state.recovered.vess = roster !== "fresh";
      if (roster === "depleted") state.dead.push("lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess");
      const before = JSON.stringify(state);
      for (const [id, image] of Object.entries(expected)) {
        // SUN-PLATE-FACES-06: the HITL re-art put named crew into medbay_dim (Lena, Jiro) and
        // corridor_pressure_1 (Tomas); a fixed alias holds only while everyone it shows is aboard.
        const gated = PLATE_FACES[image] && !PLATE_FACES[image].every(isAlive) ? (PLATE_FACE_FALLBACK[image] || "images/corridor_variant_3.jpg") : image;
        if (resolveSceneImage(id, scenes[id]) !== gated) return false;
      }
      if (JSON.stringify(state) !== before) return false;
    }
    return true;
  })()`);
  // SUN-NEW-PICTURES-01: a picture is up only while what it shows is true.
  check("new plates follow the run", `(() => {
    const at = (id, dead = [], aboard = [], flags = {}) => {
      resetRunState(); state.dead.push(...dead); for (const who of aboard) state.recovered[who] = true;
      Object.assign(state.flags, flags); state.scene = id;
      return resolveSceneImage(id, scenes[id]).replace(/^images\\/|\\.jpg$/g, "");
    };
    const all = ["tomas", "jiro", "vess"];
    const want = [
      [at("vault_voice"), "vault_panel_speaking"], [at("vault_voice", ["amara"]), "vault"],
      [at("crisis"), "mira_warped_hatch"], [at("crisis", ["mira"]), "corridor_variant_2"],
      [at("status", ["rourke"]), "status_roll"], [at("status", ["rourke", "lena"]), "roll_outside_medical"], [at("status"), "art_r2_observation_wreck"],
      [at("past_leak"), "elias_waiting_hatch"], [at("seal_or_food"), "elias_amara_seal"],
      [at("seal_or_food", ["elias"]), "corridor_variant_3"], [at("seal_or_food", ["amara"]), "corridor_variant_3"],
      [at("lead_prompt"), "elias_asks_ship"], [at("lead_prompt", ["elias"]), "observation_bridge_alt_2"],
      [at("act3_vault_face", [], all), "sela_reads_names"], [at("act3_vault_face", ["sela"], all), "bridge_briefing_charts"],
      [at("act2_tether_manifest", [], ["tomas"]), "tomas_medbay_confession"], [at("hold_bolts", [], all), "tomas_vault_bolts"],
      [at("act2_spine_next", [], ["tomas"]), "annex_green_hatch"], [at("act2_spine_next", [], ["tomas"], { trays_dead: true }), "art_r2_empty_berths"],
      [at("act2_spine_next"), "art_r2_empty_berths"], [at("almost"), "four_notes_door"], [at("almost", ["amara", "sela"]), "corridor_variant_2"],
      [at("act3_spine_next", [], all), "corridor_vault_ajar"], [at("spine_late", [], all), "spine_late_night"],
      [at("spine_late", [], all, { spine_late: "open" }), "corridor_half_dark"], [at("debt_notice"), "after_supper_cold"],
      [at("order_out", [], all, { final: "hold" }), "drive_key"], [at("names_up", [], all), "sela_vess_circles"],
      [at("six_mugs", [], all), "six_mugs"], [at("six_mugs", [], all, { want_vess: "rota" }), "vess_transmission"],
      [at("off_duty", [], all), "off_duty"], [at("off_duty", [], all, { packs: "keys" }), "quiet_elias"],
      [at("offshift_tomas", [], all), "tomas_supper"], [at("offshift_tomas", [], all, { trays_dead: true }), "tomas_bare_racks"],
      [at("vess_transmission", [], all), "vess_and_mira"], [at("vess_transmission", ["mira"], all), "vess_transmission"],
      [at("tug_tree"), "tug_tree"], [at("tug_tree", ["amara"]), "hydroponics"],
      [at("warmth_laughter", [], all), "warmth_laughter"], [at("warmth_laughter", ["jiro"], all), "corridor"],
      [at("confession", [], all), "confession"], [at("confession", ["lena"], all), "tomas_reads_motion"], [at("confession", ["lena", "mira"], all), "prom_make_tomas"],
      [at("sofa_new", [], all, { lives_next: "act2_spine_next" }), "sofa_new"], [at("sofa_new", ["elias"], all, { lives_next: "act2_spine_next" }), "tomas"],
      [at("sofa_new", [], all, { lives_next: "observation_nightshift" }), "jiro"], [at("prom_line", [], all, { prom_line_other: "jiro" }), "prom_line"],
      [at("prom_line", [], all, { prom_line_other: "mira" }), "medbay_dim_empty"], [at("prom_vent_keep", [], all, { prom_line_other: "vess" }), "prom_vent_keep"],
      [at("hydroponics"), "dark_bay"], [at("warmth_meal", [], all), "hydroponics"], [at("warmth_meal", [], all, { breath_answer: "garden" }), "dark_bay"],
      [at("arc_future_1"), "arc_future_1"], [at("arc_future_1", ["elias"]), "power_stress_2"],
      [at("arc_living_3"), "parts_cage"], [at("arc_living_3", [], [], { lena_authority: false }), "corridor_variant_2"],
      [at("arc_living_3", [], all, { lena_authority: false }), "arc_living_3"], [at("arc_living_3", [], all, { leadership: "hard" }), "arc_living_3"],
      [at("cards_table", [], all), "cards_table"], [at("cards_table", ["elias"], all), "bond_tomas"],
      [at("your_voice", [], all), "your_voice"], [at("your_voice", [], all, { trays_dead: true }), "amara"],
      [at("bond_amara", [], all), "bond_amara"], [at("offshift_amara", [], all), "amara_tea"]
    ];
    const wrong = want.filter(([got, expected]) => got !== expected);
    if (wrong.length) throw new Error(JSON.stringify(wrong));
    return true;
  })()`);
  // SUN-DIET-MEMORY-FOLD-01: the folded memory preamble rides final_choice's own plate, which stays
  // put across every structural memory and roster, first arrival and abort return, without writes.
  check("folded memory preamble keeps the final-orders plate", `(() => {
    for (const roster of ["fresh", "recovered", "depleted"]) for (const memory of [null, "proper_seal", "jury_rig", "open_wound"]) for (const patch of [null, "aborted"]) {
      resetRunState(); state.flags.ship_memory = memory; if (patch) state.flags.patch = patch;
      state.recovered.tomas = state.recovered.jiro = state.recovered.vess = roster !== "fresh";
      if (roster === "depleted") state.dead.push("lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess");
      const before = JSON.stringify(state);
      if (resolveSceneImage("final_choice", scenes.final_choice) !== "images/final_choice.jpg") return false;
      if (scenes.final_choice.text.includes("There's one order left to give: where the ship goes.") !== !patch) return false;
      if (JSON.stringify(state) !== before) return false;
    }
    return true;
  })()`);
  check("speaker portraits never survive a dead speaker", `(() => {
    for (const [id, who] of Object.entries(${JSON.stringify(PORTRAIT_EVENTS)})) for (const live of [true, false]) {
      resetRunState(); if (!live) state.dead.push(who);
      const before = JSON.stringify(state);
      // SUN-CREW-ARCS-01: her Off-Shift hour shows her own amber-lit plate.
      const portrait = id === "offshift_sela" ? "offshift_sela_lamp" : who; // SUN-SELA-PICTURES-01: with the lantern
      const expected = live ? "images/" + portrait + ".jpg" : "images/corridor_pressure_3.jpg";
      if (resolveSceneImage(id, scenes[id]) !== expected || JSON.stringify(state) !== before) return false;
    }
    return true;
  })()`);
  check("EVA riders retain helmeted exterior context; dead Sela never paints", `(() => {
    for (const who of ["elias", "mira", "sela"]) for (const live of [true, false]) for (const rushed of [true, false]) {
      resetRunState(); state.flags.tether_rushed = rushed; if (!live) state.dead.push(who);
      const id = "act2_tether_hand_" + who, before = JSON.stringify(state);
      // HITL wire (MEASURE_LIVE_VS_HITL_88 + OWNER): living Elias uses staged event_id plate. SUN-ART-REVIEW-01: so do Mira and Sela.
      const livingPlate = "images/" + id + ".jpg";
      const expected = live ? livingPlate : "images/corridor_pressure_3.jpg";
      if (resolveSceneImage(id, scenes[id]) !== expected || JSON.stringify(state) !== before) return false;
    }
    resetRunState();
    if (resolveSceneImage("arc_living_2", scenes.arc_living_2) !== "images/sela_ritual.jpg") return false;
    state.dead.push("sela");
    return resolveSceneImage("arc_living_2", scenes.arc_living_2) === "images/corridor_pressure_3.jpg" &&
      scenes.arc_living_2.text.includes("half a yellow circle");
  })()`);
  check("real vent and silent-opening outcomes use post-event images", `(() => {
    resetRunState(); showScene("silence");
    if (isAlive("rourke") || resolveSceneImage("silence", scenes.silence) !== "images/covered_body.jpg") return false;
    resetRunState(); state.flags.crisis = "vent"; showScene("vent");
    if (isAlive("sela") || isAlive("amara")) return false;
    for (const id of ["vent", "aftermath", "crisis", "priority_repairs"]) {
      if (resolveSceneImage(id, scenes[id]) !== "images/aftermath.jpg") return false;
    }
    state.flags.crisis = "cut";
    // SUN-PLATE-FACES-06: cut_out.jpg shows Mira, Amara and Sela; this fixture's vent already killed two.
    const cutPlate = PLATE_FACES[sceneImages.cut_out] && !PLATE_FACES[sceneImages.cut_out].every(isAlive)
      ? "images/corridor_variant_3.jpg" : sceneImages.cut_out;
    // SUN-GPT-PICTURES-11: while Lena lives, the hour after the cut shows her at the window; without her, the hole as before.
    if (resolveSceneImage("aftermath", scenes.aftermath) !== "images/aftermath_lena.jpg") return false;
    state.dead.push("lena");
    return resolveSceneImage("aftermath", scenes.aftermath) === cutPlate;
  })()`);
  check("current saved renders keep exact state and new image without entry replay", `(() => {
    const ids = [...Object.keys(${JSON.stringify(FIXED_EVENT_ART)}), ...Object.keys(${JSON.stringify(PORTRAIT_EVENTS)}),
      "act2_tether_hand_elias", "act2_tether_hand_mira", "act2_tether_hand_sela", "arc_living_2", "vent", "aftermath", "crisis", "priority_repairs",
      "final_choice"]; // SUN-DIET-MEMORY-FOLD-01: the folded memory preamble's screen
    for (const id of ids) for (const dead of [false, true]) {
      resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true;
      state.flags.crisis = "vent";
      if (dead) state.dead.push("lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess");
      state.scene = id;
      const before = JSON.stringify(state);
      const saved = snapshotState(); saved.sceneEntered = true;
      localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
      if (!resumeGame() || state.scene !== id || JSON.stringify(state) !== before) return false;
      const first = document.getElementById("scene-image").__ssManagedSource;
      if (first !== resolveSceneImage(id, scenes[id])) return false;
      if (!resumeGame() || JSON.stringify(state) !== before || document.getElementById("scene-image").__ssManagedSource !== first) return false;
    }
    return true;
  })()`);
  return errors;
}
