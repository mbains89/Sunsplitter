// Sunsplitter — picture-faces.js
// SUN-SCREENS-01: where the faces are in each picture, in hundredths of its height: [the top of the highest, the bottom of the lowest].
// On a phone the words stand on the picture, and turnFaceUp (src/turn.js) moves the picture up by what is above the faces, so that whoever
// is in it can be seen over the buttons. A picture without people has no row. A new one without a row yet stays where it is.
// STATE WRITES: none.

const PICTURE_FACES = {
  // SUN-PICKED-PICTURES-03
  almost_amara: [6, 30], amara_page: [7, 36], arc_future_1: [14, 39], bond_amara: [3, 32], breath_garden: [6, 28], cards_table: [21, 47],
  amara_tea: [6, 29], parts_cage: [6, 35], phrases_late: [14, 36], your_voice: [6, 31],
  // SUN-PICKED-PICTURES-02
  words: [8, 31], sofa_new: [3, 59], jiro_second_chair: [16, 40], lander: [7, 32], book_bet: [18, 45], mugs: [8, 29], jar: [8, 36],
  refuse_line: [6, 52], confession: [8, 53], history_elias: [6, 41], file_drawer: [5, 38], refuse_door: [11, 38], dose_late: [8, 58],
  // SUN-PICKED-PICTURES-01
  good_night_after: [16, 39], lander_crowd: [13, 43], mira_cuts_pipe: [17, 42], file_second: [10, 31], six_mugs: [13, 39],
  cold_water: [6, 27], pot_up: [8, 48], star: [5, 39], tune: [7, 30], noodles_jiro: [5, 39], half_second: [16, 38], coat_measure: [5, 45],
  lena_folders: [13, 30], tomas_supper: [3, 40], mira_asleep: [17, 42], vess_and_mira: [10, 40], radio_first: [8, 38], drink_tomas: [4, 41],
  lamp_on: [7, 31], triage_chart: [7, 37], wrestle_elias: [12, 41], sofa: [10, 31], pot: [5, 44], blue_log: [4, 29],
  off_duty: [5, 37], lena_last_hour: [10, 32], tug_tree: [8, 34], drift_loose: [3, 22], good_night: [9, 37], blue: [4, 32], kettle_mira: [2, 38],
  amara_tomas_invitation: [19, 35], amara_growing_bay: [18, 28], mira_baths_slow: [26, 49],
  vess_amara_way_back: [27, 51], afterglow_amara_lamp: [27, 44],
  act2_tether_dock: [4, 25], act2_tether_hand_elias: [6, 32], act2_tether_hand_mira: [13, 27], act2_tether_hand_sela: [17, 28],
  act2_tether_lie: [12, 42], act2_tether_truth: [21, 42], act2_tether_vent: [18, 29], act3_lethal_elias_order: [17, 38],
  act3_lethal_mira_board: [19, 32], act3_lethal_mira_reserve: [23, 31], act3_lethal_tomas_cost: [21, 27], act3_reckoning_briefing: [13, 26],
  act3_reckoning_burn_stale: [16, 29], act3_reckoning_burn_verified: [8, 36], act3_reckoning_cut: [8, 28], act3_reckoning_delay: [21, 32],
  act3_reckoning_heading: [33, 45], act3_reckoning_pattern: [17, 32], afterglow_amara: [19, 28], afterglow_lena: [26, 44], afterglow_mira: [22, 33],
  afterglow_sela: [30, 44], afterglow_vess: [21, 36], lena_clock: [13, 32], amara_drill: [13, 32], aftermath_seal: [15, 27], aftermath_seal_holds: [14, 32], aftermath_seal_order: [15, 27],
  amara: [18, 41], amara_berths_list: [18, 33], amara_leak: [25, 40], amara_rear: [16, 28], amara_single_amber: [40, 51], amara_tomas_2: [22, 44],
  amara_tomas_afterglow: [22, 39], amara_tomas_explicit_2: [32, 50], amara_tomas_intimate: [21, 47], arc_future_3: [11, 28], arc_living_3: [23, 34],
  berths_manifest: [36, 43], bodysuit_amara: [13, 29], bodysuit_elias: [13, 29], bodysuit_jiro: [13, 28], bodysuit_lena: [12, 26],
  bodysuit_mira: [14, 29], bodysuit_rourke: [11, 24], bodysuit_sela: [14, 29], bodysuit_tomas: [13, 30], bodysuit_vess: [12, 25], bond_elias: [14, 28],
  bond_elias_close: [18, 31], bond_jiro: [20, 33], bond_jiro_close: [35, 50], bond_sela: [14, 28], bond_tomas: [20, 40], book_slate: [24, 35],
  breath_word_given: [20, 38], breath_word_refused: [25, 43], cascade_records: [20, 34], close_sela: [16, 34], competence_watch: [14, 60],
  corridor: [34, 44], corridor_pressure_1: [20, 38], corridor_pressure_2: [25, 43], crisis: [12, 55], crisis_pump: [14, 24], custody_severed: [21, 38],
  custody_shared: [21, 36], cut_out: [40, 74], date_amara: [20, 28], date_lena: [25, 53], date_mira: [18, 31], date_sela: [17, 30], date_vess: [20, 34],
  elias: [14, 34], elias_amara_seal: [21, 35], elias_asks_ship: [26, 40], elias_sews_jacket: [17, 28], elias_waiting_hatch: [15, 32],
  empty_berths: [28, 35], evening_sela: [18, 36], half_after: [17, 32], hydroponics_amara: [21, 35], jiro: [20, 46], jiro_star_window: [17, 30],
  jiro_vault_count: [12, 32], lead_prompt: [26, 38], lead_together: [13, 33], lead_supper: [16, 42], lena: [19, 41], lena_elias_medbay_lamp: [24, 53],
  lena_star_bench: [13, 30], lena_star_window: [13, 29], lingerie_amara: [12, 26], lingerie_lena: [17, 30], lingerie_mira: [16, 28], lingerie_sela: [18, 28],
  lingerie_vess: [15, 29], locked_in: [12, 24], medbay_dim: [18, 33], medical_bay: [16, 33], mend_sela: [14, 32], mira: [19, 42],
  mira_arms_folded: [28, 44], mira_bunk_lamp: [26, 36], mira_rear: [23, 35], mira_shower: [28, 41], mira_thermal_cut: [21, 38],
  mira_warped_hatch: [29, 43], night_amara: [16, 27], observation: [21, 38], observation_bridge_alt: [35, 44], observation_nightshift: [29, 45],
  observation_nightshift_ask: [19, 31], observation_nightshift_leave: [15, 27], offshift_amara: [24, 43], offshift_elias: [22, 33],
  offshift_jiro: [25, 39], offshift_lena: [19, 36], offshift_mira: [16, 31], offshift_sela: [29, 46], offshift_sela_lamp: [28, 46],
  offshift_tomas: [25, 44], offshift_tomas_r: [22, 35], offshift_vess: [20, 35], opening_blister: [20, 45], opening_count: [16, 30],
  opening_hands: [16, 30], opening_hatch: [16, 26], opening_keys: [10, 29], opening_listen: [21, 33], opening_names: [10, 49], opening_seeds: [24, 41],
  pair_grudge_settle: [12, 32], power_crisis: [17, 29], pregnancy_amara: [14, 30], pregnancy_lena: [15, 29], pregnancy_mira: [15, 30],
  pregnancy_sela: [14, 32], pregnancy_vess: [19, 37], priority_ration: [24, 42], priority_repairs: [21, 34], private_stores: [35, 43],
  prom_direct: [26, 33], prom_direct_break: [21, 33], prom_direct_keep: [9, 36], prom_line: [9, 48], prom_line_keep: [31, 56],
  prom_make_elias: [22, 33], prom_make_lena: [6, 23], prom_make_tomas: [12, 22], prom_price: [34, 43], prom_price_break: [34, 43],
  prom_price_keep: [34, 43], prom_r_tomas: [22, 35], prom_vent: [33, 46], prom_vent_break: [33, 46], prom_vent_keep: [14, 33], pursuit_amara: [24, 40],
  pursuit_lena: [15, 30], pursuit_mira: [18, 34], pursuit_sela: [15, 30], quarrel_sela: [12, 27], quiet_amara: [24, 38], quiet_elias: [34, 47],
  quiet_mira: [16, 31], quiet_sela: [14, 32], quiet_tomas: [22, 35], quiet_tomas_2: [33, 50], rear_amara: [16, 28], rear_lena: [17, 30],
  rear_mira: [23, 35], rear_sela: [22, 34], rear_vess: [18, 32], reckoning_pattern_three: [11, 43], records_changeorders: [4, 33],
  records_changeorders_after: [26, 36], repairs_three: [11, 45], romance_amara_1: [21, 36], romance_amara_tomas: [28, 44], romance_lena_1: [28, 36],
  romance_mira_1: [26, 37], romance_sela_1: [24, 39], romance_vess_1: [16, 34], rourke: [17, 37], sela: [17, 40], sela_reads_names: [46, 52],
  sela_rear: [22, 34], sela_ritual: [28, 37], sela_vess_circles: [14, 51], ship_interrupt_resolve: [12, 33], shower_amara: [24, 41],
  shower_lena: [20, 35], shower_mira: [28, 41], shower_sela: [19, 35], shower_vess: [26, 39], sofa_out: [12, 24], status_roll: [20, 32],
  sun_drawing_adult: [40, 47], sun_payoff: [5, 28], tether_dock_ruined: [9, 27], tomas: [18, 41], tomas_break: [12, 28],
  tomas_medbay_confession: [29, 43], tomas_reads_motion: [16, 43], tomas_vault_bolts: [20, 32], transmission: [13, 28], vault_opens: [19, 33],
  vault_reveal: [34, 43], vault_sacrifice: [13, 35], vent: [46, 60], vess: [23, 44], vess_amara_covering: [28, 41], vess_boarding: [14, 31],
  vess_cost: [17, 33], vess_intimate: [21, 30], vess_offer: [9, 31], vess_signal: [9, 33], vess_signal_2: [19, 43], vess_signal_3: [14, 27],
  vess_transmission: [18, 33], vess_window_night: [30, 43], warmth_laughter: [26, 46], warmth_music: [25, 35], work_elias: [31, 44],
  work_jiro_nav: [22, 35]
};
function pictureFaces(src) { return PICTURE_FACES[String(src || "").split("/").pop().replace(/\.\w+$/, "")]; }

// SUN-SCREENS-02: the same for three endings, which have nobody in them: what each is a picture of. Under a long page Landfall was black,
// with the ship and the light in the ice behind the words (cinematicUp, src/engine-opening.js).
Object.assign(PICTURE_FACES, { ending_landfall_ice: [28, 60], ending_ship: [46, 78], ending_way_back: [45, 77], ending_fracture: [33, 60] });
// SUN-GPT-PICTURES-09
Object.assign(PICTURE_FACES, { slate_found: [10, 24], tap_flood: [12, 27], tomas_bare_racks: [6, 30], aftermath_lena: [3, 27] });
