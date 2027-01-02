// Sunsplitter — audio.js
// SUN-AUDIO-01 (L-063; ROADMAP §14A Wave 4 workstream 1; Manraj 2026-12-23, "Yes to audio").
// Eight ambient beds by location, three music cues, and the Sound setting: on, low or off.
//
// Every sound is made here, in the browser, with Web Audio. There are no audio files, no downloads and
// nothing to license, but for the spoken lines, which are recordings and belong to src/voices.js.
// docs/AUDIO.md lists the beds, the cues and the rules in plain words.
//
// Presentation only. It reads state and the scene id after a screen has rendered, and never writes run
// state, a save, an export or the backlog. It has its own random numbers, so it never moves Math.random.
// Where there is no Web Audio (Node checks, an old browser) nothing is wrapped and nothing plays; the
// setting still works.
//
// Rules the cues keep (AGENTS.md §5):
//   - Every ending gets the same tune, as loud and as fast as the next, with a place and an instrument of its own. Sound never grades a run.
//   - The loss cue follows a death the scene has just told, once its last paragraph is on screen, and
//     never plays again on a resume.
//   - The close cue plays only where the scene's own cast is alive and aboard, so it never scores an
//     empty room.

// ---------- Which bed each scene uses ----------
// One line per place. sun-playerflow-audio-checks fails if a live scene is missing, listed twice or
// retired. A scene id goes where its text happens, not where its fallback picture is.
const SOUND_SCENE_BEDS = {
  medbay:`dose act2_tether_lie pair_triage_chart
    silence darts_lena unfit_hers date_lena share_lena almost_lena close_lena close_lena_late mend_lena wake dying rourke_end rourke_stop rourke_try intro_lena aftermath
    romance_lena_sex bond_lena pursuit_lena pursuit_lena_sex pregnancy_check child_coming lena_shower lena_rear
    act2_tether_manifest act3_lethal_lena_clock act3_lethal_lena_sterile act3_lethal_lena_power
    act3_lethal_lena_end prom_make_lena prom_r_lena prom_make_lena_ag prom_r_lena_ag prom_line prom_line_keep
    prom_line_break offshift_lena lena_last_hour breath_blacksleep lamp_on packs_gone refuse_door dose_late
    dose_left clock_blood tooth_three before_wake
    room_surgery clock_marrow`,
  corridor:`door_six aboard_alarm date_vess wire_after red_light_after off_duty her_voice ladle_hers want_left trolley_lena drop_mira race_sela run_vess rounds_elias ball_tomas wakeup_box wakeup_play lost_crate lost_third lost_bottom locker_tag locker_ask locker_try locker_open locker_shut event_hum intro_elias
    past_leak crew_walk lead_watch private_stores dark_circuit dark_wrong dark_named
    relay_given relay_sela trouble_quiet trouble_live trouble_page trouble_word time_pass arc_living_3
    arc_living_4 act2_spine_next act3_spine_next act3_lethal_tomas_end act3_lethal_elias_end
    act3_lethal_mira_end aftermath_seal aftermath_seal_order aftermath_seal_holds
    sun_payoff boarding_stories pursuit_window debt_notice coolant_trade seal_or_food history_elias
    offshift_open prom_make_elias prom_r_elias prom_deck4
    prom_deck4_keep prom_deck4_break pair_shield_cold pair_seal_ledger
    warmth_laughter outside_lock file_watch drift_bell spine_late almost_sela almost_left
    act3_crisis_router act3_crisis_declare breath_after custody_after quiet_sela prom_make_sela prom_r_sela
    circle_count circle_brush circle_evening filters_stencil offshift_sela arc_living_2 names_up lives_back
    later_back hull_spent dry_hull lull still_green ring_channel tug_radio dawn_hum left_sign file_small file_page sunlamp
    sunlamp_empty sunlamp_late rounds rounds_alone plate_late bearing bearing_late bearing_left
    request_late stripe stripe_left stripe_late sill sill_late sill_left minutes minutes_late cat cat_late
    turn_cost last_warm roll_two roll_three place_back breath_bled custody_shares status
    event_before before_breath
    rooms_plan rooms_on coat_measure coat_done words_right sofa sofa_new sofa_out rob_left reply_ready ship_asks ship_did both_right talk_on order_out long_middle night_after list_string list_lines list_words frame_twice`,
  bridge:`lena_dying romance_lena_1
    lander lander_crowd lander_down share_mira rounded rounded_after two_for_it full_house hour_chair hour_alone hour_back priority_planet commit_planet lead_prompt competence_watch arc_fork arc_future_3 records_changeorders
    records_changeorders_after act3_reckoning_heading
    act3_reckoning_delay act3_reckoning_briefing observation_nightshift observation_nightshift_ask
    observation_nightshift_leave vess_offer reckon_summary final_choice ending_check
    intimacy_window bond_jiro bond_jiro_distance offshift_jiro pair_grudge_settle pair_burn_archive
    pair_fix_track almost_late star landfall_window landfall_night winter_first winter_name aboard_pass winter_door winter_out winter_cold circle_log last_lamps last_fan jiro_gap
    jiro_gap_watch tug_lamps course_men course_open course_back left_tomas left_tomas_dark left_jiro
    left_jiro_quiet turn_count turn_light stop_lighter tug_trunks dawn_leave left_crate left_heading
    list_chart list_boat file_second file_drawer half_after plate_left request request_left turn_pass`,
  garden:`spoon
    quiet_tomas offshift_tomas offshift_tomas_r song_amara wire your_voice date_amara almost_amara close_amara close_amara_late mend_amara home_amara hydroponics quiet_amara amara_rows bond_amara romance_amara_1 romance_amara_tomas
    romance_amara_tomas_sex pursuit_amara pursuit_amara_sex amara_rear water_joint arc_living_1 pot pot_up pot_left prom_make_amara prom_r_amara
    prom_make_amara_ag prom_r_amara_ag offshift_amara amara_page amara_page_reply pair_favor_confront
    warmth_meal breath_garden circle_table drift_garden tug_tree refuse_line poppies poppies_left poppies_spent
    eaten_row hive_telling spoon_left spoon_late `,
  vault:`vault_count tune red_light vault_reveal vault_voice winter_cradle vault_sacrifice behind_vault arc_future_2 act3_vault_face act3_vault_face_read hold_bolts
    breath_racks custody_hub
    custody_thaw custody_severed custody_shared before_custody eaten
    room_archive`,
  engine:`act3_reckoning_pattern favor_mira tug_tape
    pursuit_mira pursuit_mira_sex kettle_mira six_percent date_mira almost_mira mend_mira press_lena press_mira press_amara press_sela press_vess press_in posts crisis cut_out vent self_risk other_side priority_repairs power_crisis arc_future_1 arc_future_4 quiet_mira
    bond_mira romance_mira_1 mira_shower mira_rear act3_reckoning_burn_stale act3_reckoning_burn_verified
    act3_reckoning_cut act3_lethal_tomas_cost act3_lethal_elias_order act3_lethal_elias_sealant
    act3_lethal_mira_board mira_root_cause mira_root_cause_logged patch_fails
    ship_interrupt ship_interrupt_resolve prom_make_mira prom_r_mira prom_vent prom_vent_keep prom_vent_break
    prom_direct prom_direct_keep prom_direct_break offshift_mira breath_onset breath_hub breath_trunks
    refuse_ring half_second half_left
    room_lathe`,
  berths:`custody_possession warmth_music close_mira close_mira_late quarrel_amara quarrel_lena home_lena quarrel_vess almost tune_left tooth_one locked_in tug_row dawn_marks file_row offshift_elias coat_left rob cold_water wakeup_morning
    hair rob_back jar jar_open aboard_birthday aboard_told ladle penance mugs date_sela the_bunks close_sela close_sela_late close_vess_late quarrel_mira quarrel_sela mend_sela mend_vess home_mira home_sela home_vess chess_board chess_night empty_berths berths_manifest bond_sela
    romance_sela_1 pursuit_sela pursuit_sela_sex sela_rear prom_make_tomas
    prom_r_tomas sela_past_amber sela_past_amber_reply vess_intimate
    landfall_night_hour circle_evening_hour cards_private vess_bunk vess_bunk_night file_back turn_watch
    turn_watch_hour suite_rooms suite_night lead_tonight roll_one dream_three before_late room_cinema`,
  outside:`act2_tether_sighting act2_tether_vent act2_tether_rush act2_tether_dock vess_boarding trouble_beacon
    landfall_ground outside_cycle stop_barge stop_suite stop_customs stop_mirror mirror_lights custody_steam`,
  suit:`outside_hull outside_dark tug_cabin tug_berths stop_tender tender_sign tender_done stop_knock
    knock_answer trouble_lamps trouble_drums act2_tether_hand_elias act2_tether_hand_mira act2_tether_hand_sela
    custody_alone
    room_suits`,
  derelict:`barge_aisle barge_lift lighter_ward lighter_book customs_table customs_minors knock_open dawn_hatch
    dawn_box dawn_door dawn_room dawn_loose stop_hive stop_diner hive_wall`,
  adrift:`drift_loose drift_race drift_blister drift_medbay drift_private landfall_threshold turn_over farewell`,
  relay:`words blue blue_log good_night good_night_after six_mugs share_sela share_vess close_vess transmission vess_signal vess_transmission offshift_vess vess_item_two vess_item_two_logged radio_desk
    radio_first radio_second radio_record radio_round radio_private stop_relay relay_read stop_sail sail_talk
    sail_tin left_fact left_vess left_vess_night trouble_refuse trouble_mike noise noise_late noise_left stop_probe
    probe_page probe_answer phrases phrases_late turn_again phrases_left`,
  galley:`date_ask prom_price prom_price_keep prom_price_break reckon_public reckon_truth lead_hard duct_noise hands_after tap_part rob_night cold_night bond_tomas
    door_told tap tap_flood ten_minutes ten_zero good_news hands_up last_plates last_calendar plate priority_ration reckon_confess reckon_course act2_tether_truth aboard_day bond_elias bond_elias_mending stores_bare dry_food unfit confession faction_split change_places reckon_suppress lead_together event_mouse event_course course_test event_birthday
    event_cold chess_table chess_right chess_wrong dream_one dream_two tooth_two turn_who ifme ifme_read
    ifme_back breath_oneroom cards_table cards_hand cards_show book_slate book_pinned book_bet file_spent
    file_count dawn_slips tomas_break room_kitchen wrestle_elias drink_tomas cards_jiro noodles_jiro lies_amara swear_sela tins_vess`,
  duct:`duct_fork duct_found duct_stuck breath_alone`,
  counter:`shop_open shop_crate shop_bill diner_counter diner_close`,
  baths:`room_baths breath_bath custody_bath baths_evening baths_hour bath_lena bath_mira bath_amara bath_sela bath_vess baths_slow`,
  cinema:`cinema_evening`
};
// A far-off alarm over the bed, only where the scene is an emergency in progress.
const SOUND_ALARM_SCENES = new Set(`crisis ship_interrupt act3_crisis_declare breath_onset custody_hub
  act3_lethal_mira_board act3_lethal_elias_order packs_gone cut_out self_risk other_side rounded red_light good_night dry_hull`.trim().split(/\s+/));
// The close cue: private hours that have begun.
const SOUND_CLOSE_SCENES = new Set(`romance_lena_1 romance_lena_sex romance_mira_1 romance_amara_1
  romance_sela_1 romance_amara_tomas romance_amara_tomas_sex pursuit_mira pursuit_mira_sex pursuit_amara
  pursuit_amara_sex pursuit_sela pursuit_sela_sex pursuit_lena pursuit_lena_sex lena_shower mira_shower
  lena_rear mira_rear amara_rear sela_rear vess_intimate prom_make_amara_ag prom_r_amara_ag
  prom_make_lena_ag prom_r_lena_ag lena_last_hour sela_past_amber sela_past_amber_reply amara_page amara_page_reply
  landfall_night_hour circle_evening_hour cards_private outside_cycle radio_private drift_private turn_watch_hour suite_night baths_hour baths_slow lead_tonight`.trim().split(/\s+/));
// A date, an hour in the baths, the first time the two of you stand too near: the same tune, kept down.
const SOUND_DATE_SCENES = new Set(`date_lena date_mira date_amara date_sela date_vess bath_lena bath_mira bath_amara bath_sela bath_vess
  almost_lena almost_mira almost_amara almost_sela`.trim().split(/\s+/));

// The company tune: people in one room with nothing on fire. Only while there is still company to keep.
const SOUND_COMPANY_SCENES = new Set(`warmth_meal warmth_laughter warmth_music cards_table cards_hand cards_show
  circle_table circle_evening circle_log book_bet radio_round drift_race drift_garden customs_table suite_rooms
  tug_tree hive_telling diner_counter cold_night event_birthday turn_who roll_three duct_found ifme_back
  chess_right`.trim().split(/\s+/));
const SOUND_COMPANY_LEAST = 3;
// The far cue: the ship stopped beside something that is not the ship.
const SOUND_FAR_SCENES = new Set(`outside_hull drift_blister stop_relay stop_sail sail_talk sail_tin stop_suite
  stop_customs stop_tender stop_mirror stop_probe course_men course_open landfall_window landfall_ground
  turn_over turn_light mirror_lights probe_answer turn_pass final_choice`.trim().split(/\s+/));
// The strain cue: an order is wanted and every answer costs somebody, or people are out there doing it now. It's never on what came of
// it, so it says nothing about who will live. 1: the trouble has started. 2: it's here. 3: somebody has hold of it. An emergency climbs from
// one scene to the next, and when it's over the pulse slows down and stops.
const SOUND_HEAT = [``, `crisis trouble_quiet act2_tether_sighting act3_crisis_declare breath_onset act3_lethal_lena_clock act3_lethal_tomas_cost file_spent
  file_count ship_interrupt patch_fails stores_bare coolant_trade arc_living_4`,
`breath_hub custody_hub cut_out self_risk act3_lethal_elias_order act2_tether_vent act2_tether_rush trouble_live trouble_refuse wire rounded red_light
  good_night power_crisis hull_spent dry_food vault_sacrifice prom_vent`,
`posts press_lena press_mira press_amara press_sela press_vess press_in other_side act3_lethal_mira_board dry_hull act2_tether_hand_elias act2_tether_hand_mira
  act2_tether_hand_sela trouble_lamps trouble_drums breath_trunks breath_alone custody_alone custody_steam`].map(ids => ids.trim().split(/\s+/));
const SOUND_STRAIN_SCENES = new Map(SOUND_HEAT.flatMap((ids, heat) => heat ? ids.map(id => [id, heat]) : []));
// The play cue: a puzzle, a joke or a small mystery, with nobody in any danger from it.
const SOUND_PLAY_SCENES = new Set(`event_mouse event_course course_test locker_ask locker_try shop_open shop_crate shop_bill
  duct_noise duct_fork chess_board chess_night chess_table wakeup_box wakeup_play book_slate book_pinned cat cat_late sill
  minutes`.trim().split(/\s+/));

// The past cue: only in a run where the Commander was given one (src/scenes-110.js), and played by what that past left behind.
const SOUND_PAST_SCENES = new Set(`event_before past_leak before_late`.split(" "));
// A past also moves some of its scenes to another place. The table above has the place for the rest.
const SOUND_PAST_BEDS = {
  event_before: { coat: "bridge" },
  before_breath: { yard: "adrift", coat: "derelict" }, // the pumps off; a wind from end to end
  before_custody: { yard: "duct", boat: "corridor" }
};

// Short sounds the text names. Each waits until its own words are on the screen and there has been
// time to read as far as them, so it can never come first. Words that a scene does not print this run
// make no sound. The words may be in a reply.
const SOUND_TUNES = new Set(["birthday", "musicbox", "reelend"]); // these have a melody of their own
const SOUND_TOUCHES = [
  // the shut rooms (src/scenes-120.js to 123)
  ["The lamp over the table comes on by itself", "lampon"],
  ["There's a cough, a long way down, and then a brown noise", "filling"],
  ["It sounds like a kettle as big as a house", "bigkettle"],
  ["and you can hear every fork", "forks"],
  ["The lathe has been running all night", "lathe"],
  ["She cuts the other nine", "lathe"],
  ["a music box that turns out to play a tune nobody likes", "musicbox"],
  ["At ten he starts to hum", "waltz"],
  // Mira's music box (src/scenes-138.js)
  ["It's a dance. Neither of you", "musicbox"],
  ["The notes come out one at a time, like somebody", "musicbox"],
  ["It stops in the middle, where it always did", "musicbox"],
  ["It plays its four seconds, and it stops", "musicbox"],
  ["The dog goes home with a noise like a dropped tray", "tray"],
  ["Then the screen goes white", "reelend"],
  ["whistling so that you'll know", "whistle"],
  // the first night (src/first-night.js)
  ["\"Thank you for calling,\" it says", "holding"],
  ["He has a ring of keys on his belt", "bunch"],
  ["He puts the wrench down", "clank"],
  ["it went on leaning until the ring let go", "complain"],
  // the Commander's past (src/scenes-111.js to 114)
  ["It has come off the galley timer", "bell"],
  ["It rings all the way down", "bellfall"],
  ["you bang on the pipe, and a pair of boots", "clank"],
  ["Somebody bangs on the pipe at nine", "clank"],
  ["The pumps go off, and then the lights", "winddown"],
  ["You shut the hatch, and you open it", "hatch"],
  ["and he shuts it and opens it. He does it twice", "hatch"],
  ["You shut it, and you open it. It works", "hatch"],
  ["you sound the alarm, on every deck", "drill"],
  ["He knocks, just once, to see what you'll do", "oneknock"],
  ["and it has forty seconds on it", "seconds"],
  ["She tells you so, in every rib she has", "complain"],
  ["It comes up on every screen at once", "chime"],
  ["It's nineteen below. It howls", "howl"],
  ["you could swear that you felt her pull out", "bus"],
  ["takes the keys to Deck 3 off his belt", "bunch"],
  ["It ticks, and it cracks, and it begins to drip", "ice"],
  ["goes knock, now and then", "hull"],
  ["The ship still makes the same metallic knock", "hull"],
  ["The tether hums once as it takes the weight", "catch"],
  ["The whole ship shudders, all the way along", "burn"],
  ["burn lasts for ninety seconds", "burn"],
  ["The ship comes back to its heading", "burn"],
  ["of its own that work. The pressure evens out", "complain"],
  ["gives a long, high scrape", "complain"],
  ["four small pushes, a pause, and four more", "fourfour"],
  ["the ring twitches: four, a pause, four more", "fourfour"],
  ["the ring twitches four times, and pauses", "four"],
  ["the ring moves. Four, a pause, four", "fourfour"],
  ["every speaker on the ship clicks", "click"],
  ["They go one rack at a time", "switches"],
  ["goes off, a row at a time", "switches"],
  ["radio clicks on by itself", "click"],
  ["a click on the radio", "click"],
  ["The medbay channel clicks once", "click"],
  ["The medbay channel opens", "click"],
  ["The all-ship speaker wakes you", "click"],
  ["a small wet scraping sound", "brush"],
  ["a scrape, a stop", "scrape"],
  ["The tender hums while it works", "pump"],
  ["Then two together. Then a gap, and a tick", "pipe"],
  ["three notes going down", "callsign"],
  ["she gives your hull ID", "callsign"],
  ["There's a tone, and the number of a ship", "designator"],
  ["There's a gap, and then there's one more", "three"],
  ["Three, and then one", "three"],
  ["three and then one, quite patiently", "three"],
  ["That's one for every person on your ship", "count"], // as many as the page says: soundKnocks
  ["every speaker on the ship comes on at once", "beacon"],
  ["The collar's holding", "lock"],
  ["The drive winds down", "winddown"],
  ["runs down the scale and goes out", "winddown"],
  ["The ship begins to turn again", "windup"],
  ["Then the lamp cuts out", "lampout"],
  ["They come out of the printer warm", "printer"],
  ["On the sixth night Elias knocks", "door"],
  ["Elias knocks on your door", "door"],
  ["bumps against your chest", "bump"],
  ["Mind the third plate", "plate"],
  ["Water drips off the", "drip"],
  ["in the dark part of the ship knocks", "hull"],
  ["Somewhere under the deck the hull knocks twice", "twoknocks"],
  ["like somebody putting down a suitcase", "hull"],
  ["like somebody putting down a cup", "kiss"],
  ["Four pushes, a rest, and four more", "taps"],
  ["a groan that goes from one end to the other", "complain"],
  ["The speakers overhead are all talking", "click"],
  ["patch has come off, one bolt at a time", "spoons"],
  ["It still has the shape of a patch", "spoons"],
  ["politely, one rivet after another", "spoons"],
  ["Two pumps in there are pushing against each other", "pumps"],
  ["the one for patients, and there aren't any patients", "monitor"],
  ["and an alarm goes off", "monitor"],
  ["lies on the deck, ticking", "cooling"],
  ["It's ticking, like a car that's just been switched off", "cooling"],
  ["trying every door handle", "handles"],
  ["trying the doors", "handles"],
  ["Vess is four paces behind him", "steps"],
  ["She goes twenty-six steps", "steps"],
  ["it plays four bars of a tune", "birthday"],
  ["GOOD MORNING, say the walls", "chime"],
  ["Every morning at six the ship asks", "chime"],
  ["THIS IS THE FINAL CALL", "chime"],
  ["Then it reads out the roll", "click"],
  ["there's a small dry sound", "nibble"],
  ["It's one note. It comes out of the long duct", "note"],
  ["It makes a small, pleased noise", "pleased"],
  ["four bolts slide home, one after another", "bolts"],
  ["a shutter goes up on the habitation deck", "shutter"],
  ["The till opens instead", "till"],
  ["It scrapes along for a bit, and bumps, and stops", "cleaner"],
  ["It backs up, and bumps into the wall, and stops", "cleaner"],
  ["After a while there's a scrape", "cleaner"],
  ["one of the black ones had moved, too", "piece"],
  ["You sit on somebody's. It's your move", "piece"],
  ["You push the salt across the table", "slide"],
  ["Then the lamp goes out", "lampout"],
  ["is an arm, on a rail, behind the counter", "arm"],
  ["It's bees", "bees"],
  ["They're all over the glass", "bees"],
  ["It won't send the next page until", "page"],
  ["On the hour, every hour, it says ALL WELL", "allwell"],
  ["everything goes yellow", "sunset"],
  ["The deck lights go yellow", "sunset"],
  ["The deck lights have gone yellow", "sunset"],
  ["They are half a second apart", "clocks"],
  ["They are half a second apart", "clocks"],
  ["tapped it on every pipe", "jam"],
  ["drops a spoon outside your door", "spoon"],
  ["Then a hatch bangs", "bang"],
  ["with a bang that puts out a lamp on the bridge", "bang"],
  ["the power dips", "powerdip"],
  ["She had a pencil. She didn't know", "pencil"],
  ["give each valve a quarter turn", "valve"],
  ["gives each of them a quarter turn", "valve"],
  ["He leans on the door and presses the panel again", "wheel"],
  ["It says SHUT. He presses it again", "wheel"],
  ["two kettles, where there used to be one", "kettles"],
  ["while the kettle's going, and you have to wait", "kettles"],
  ["The kettle works. It has a whistle", "kettles"],
  ["There's a tone, and a ship's name in numbers", "designator"],
  ["It's one note, very quiet, and it never stops for breath", "note"],
  ["a note, thin and very high, and it climbs", "scream"],
  ["Water is running along the bench", "water"],
  ["The pipes tick all night", "cooling"],
  // the third tellings (src/tellings-*.js), and the corridor on a third run
  ["There are two knocks. You open the hatch", "door"],
  ["Something over the bench has started to ring", "monitor"],
  ["I said that I had a brush", "brush"],
  ["one button and then all of them", "spoons"],
  ["The pumps are shoving at each other", "pumps"],
  ["The other kettle boils, and there's nobody next to it", "kettles"],
  ["You let the hatch close by itself", "hatch"],
  ["some nights, in the dark part of the ship", "hull"],
  ["two notes, and the second is lower than the first", "chime"],
  ["with a bang that you can feel in your teeth", "bang"],
  ["The spine creaks, from one end right to the other", "complain"],
  // the emergencies, and the games and visits since (SUN-AUDIO-NEW-SCENES-01)
  ["Then the alarm sounds", "drill"],
  ["For most of a month nothing goes wrong. Then the alarm goes off", "drill"],
  ["The fire alarm goes off at four in the morning", "drill"],
  ["You ring it, and she counts", "drill"],
  ["It's three knocks, and a gap", "hull"],
  ["and a gap, and three more", "hull"], // it waits for the first three, and that's the gap
  ["You knock on the hatch with a wrench, three times", "hull"],
  ["Something in the drive loop has started to knock", "hull"],
  ["You can hear it get to each deck, because it knocks", "hull"],
  ["Then it knocks once more", "oneknock"],
  ["Something hits your hatch", "clank"],
  ["After a while a pipe knocks back", "twoknocks"],
  ["It wishes you both a good night, and mentions the jam", "jam"],
  ["It's nearly midnight, and somebody knocks", "door"],
  ["There's a knock on the hatch", "door"],
  ["like somebody tearing a sheet", "complain"],
  ["with a bang that you feel in your teeth", "bang"],
  ["goes bang under your bunk", "bang"],
  ["There's a bang inside the wall of medbay", "bang"],
  ["and you go on three. There's a bang", "bang"],
  ["Two of the bolts come out, and roll away", "spoons"],
  ["The bolts go. For a moment the vault hangs there", "lock"],
  ["The bolts go, and the annex drops away", "lock"],
  ["There's a thump, and a long sigh", "lock"],
  ["goes into the hot bay all at once, with a noise like a train", "burn"],
  ["the fans in the ring run down, one after another", "winddown"],
  ["It has dripped for two weeks", "drip"],
  ["a tap's dripping", "drip"],
  ["The water hits the ceiling", "water"],
  ["something begins to beep", "monitor"],
  ["eep, beep, beep, and then", "monitor"],
  ["The speaker in the galley ceiling says", "click"],
  ["The speakers click", "click"],
  // somebody says that the hull or the food is going (src/run-dry.js), and a week goes by: one for each day of it (src/weeks.js)
  ["If the hull gets to ten, the aft hold", "complain"],
  ["At ten percent we lose the aft hold", "complain"],
  ["AT TEN PERCENT WE LOSE THE AFT HOLD", "complain"],
  ["We're past the last good plates", "complain"],
  ["The hull's as good as gone", "complain"],
  ["WE ARE GOING TO LOSE THE AFT HOLD", "complain"],
  ["I do the sums for the food every night", "pencil"],
  ["I've done the sums for the food again", "pencil"],
  ["A week goes by. Most of it is repairs", "switches"],
  ["There's another one on the board, with your watches filled in", "switches"],
  ["Somebody wipes the board, and draws the lines again", "switches"],
  ["It's got the same seven days in it as the last one", "switches"],
  ["The board says that it's a new week", "switches"],
  // what the newer orders, visits and answers name (SUN-AUDIO-MOMENTS-01)
  ["There's a thump from the far end", "bump"],
  ["It goes off like a small bomb", "bang"],
  ["It goes ting, clank, ting", "clank"],
  ["The radio clicks, and Vess stops", "click"],
  ["like somebody dragging a wardrobe", "complain"],
  ["The collar drops home, and something cracks", "lock"],
  ["At about three there's a knock in the hiss", "oneknock"],
  ["One of the arms goes bang", "bang"],
  ["the speaker over your hatch clicks on", "click"],
  ["It goes out with a long hiss", "lock"],
  ["and everything creaks, and everybody sleeps in their boots", "complain"],
  ["there's a knock at the outer hatch", "door"],
  ["on the outer hatch with a bang that gets everybody up", "bang"],
  ["After that the walls tick", "cooling"],
  ["Something goes round inside, and clicks", "click"],
  ["Something ticks along the outside of the wall", "cooling"],
  ["three red lights come on together", "monitor"],
  ["You can hear the pipes knocking, all the way down", "pipe"],
  ["At six there's a knock", "door"],
  ["Something beeps", "monitor"],
  ["The ladder ticks", "cooling"],
  ["Then something knocks on your helmet", "bump"],
  ["Then there's a small knock, from the other side", "oneknock"],
  ["You wait, and then there's a knock", "oneknock"],
  ["somebody bangs on your hatch until you come out", "door"],
  ["that evening there's a knock in the pipes", "hull"],
  ["Somebody knocks at your hatch, twice", "twoknocks"],
  ["Then there's a bang, and a hiss", "bang"],
  ["The lights go out all along the berth row", "switches"],
  ["so fast that he knocks his stool over", "clank"],
  ["she knocks on the wall, once", "oneknock"],
  ["somebody bangs on the wall", "oneknock"],
  ["It's on, and it hisses", "click"],
  ["a month of water goes out of the back", "burn"],
  ["twelve heaters click off, one after another", "switches"],
  ["The heat goes off at ten at night", "winddown"],
  ["There's a small scrape, somewhere in front of you", "scrape"],
  ["There's a seam behind the bunks, and it ticks", "cooling"],
  ["The window goes dark first, and then the lamp", "lampout"],
  ["You knock three times", "door"],
  ["You knock, and then you stand there", "oneknock"],
  ["when the window goes dark, one lamp at a time", "switches"],
  ["knocking on the other side of the door, very evenly", "hull"],
  ["Somebody in there is knocking, quite politely", "hull"],
  ["The lights come on, one after another, a long way back", "lampon"],
  ["When the bell goes, nobody stays on to talk", "bell"],
  ["The door is cold, and it whistles", "howl"],
  ["letting the air out with a long, low whistle", "howl"],
  ["The lights go red first", "monitor"],
  ["the far end of the annex goes dark", "lampout"],
  ["In the ring the pipes tick for a while as they cool", "cooling"],
  ["One of the frames has started to tick", "cooling"],
  ["with a groan that goes the whole length of the ship", "complain"],
  ["The heater ticks", "cooling"],
  ["two lights come on, next to each other on the board", "monitor"],
  ["Somebody knocks on your hatch, and waits exactly", "oneknock"],
  ["Then the other alarm goes, up at the bow", "drill"],
  ["That night the alarm goes off", "drill"],
];

const SOUND_BED_BY_SCENE = (() => {
  const map = Object.create(null);
  for (const [bed, ids] of Object.entries(SOUND_SCENE_BEDS)) {
    for (const id of ids.trim().split(/\s+/)) map[id] = bed;
  }
  return map;
})();
// A scene that isn't in the tables yet goes by its own heading (src/scene-heads.js): first the place, and then what kind of hour it is.
const SOUND_PLACE_WORDS = [[/corridor|^outside (your|medbay|the growing|the vault)|your door/i, "corridor"], [/medbay|operating room/i, "medbay"], [/galley|supper|breakfast|common room|kitchen/i, "galley"],
  [/outside the ship|on the line/i, "suit"], [/bridge|navigation|observation|rear window|commander's chair|course map/i, "bridge"], [/growing bay/i, "garden"], [/vault|records/i, "vault"],
  [/radio/i, "relay"], [/bunk|berth|cabin|in bed/i, "berths"], [/duct|air pipes/i, "duct"], [/baths/i, "baths"], [/cinema/i, "cinema"], [/shop|diner/i, "counter"], [/engine|lower ring|machine|drive bay/i, "engine"]];
function soundBedOf(id) {
  if (SOUND_BED_BY_SCENE[id]) return SOUND_BED_BY_SCENE[id];
  const place = sceneHead(id)?.place || "", row = SOUND_PLACE_WORDS.find(([words]) => words.test(place));
  return row ? row[1] : "corridor";
}
// The music of one: { music, tint, heat }, or null. A scene in the tables has what they say, and nothing else.
function soundMusicOf(id) {
  if (SOUND_BED_BY_SCENE[id]) return null;
  if (privateHoursKnown(id)) return soundCloseCastPresent(id) ? { music: "close", tint: soundPartner(id) } : null;
  const who = /^date_(\w+)$/.exec(id)?.[1];
  if (LIVING_CREW_KEYS.includes(who)) return isAlive(who) ? { music: "date", tint: who } : null;
  return SHIP_ALARMS[id] || sceneHead(id)?.place === "Emergency" ? { music: "strain", heat: 1 } : null;
}

// How many times the page has just said it knocks (src/scenes-68.js).
function soundKnocks(text) {
  const said = /It knocks (no times|once|twice|\w+ times)\./.exec(text);
  return said && typeof KNOCK_COUNT === "object" ? Math.max(0, KNOCK_COUNT.indexOf(said[1])) : 0;
}

// Below this the hull is heard to be going: the same number the reader can see.
const SOUND_WORN_AT = 30, SOUND_FAILING_AT = 15;
// What you hear when you look into a room on the ship (src/ship-alive.js). One that is still shut is cold, and nothing runs in it.
function soundRoomBed(place, shut) {
  return shut ? "derelict" : place === "suits" ? "corridor" : SOUND_BED_BY_SCENE[`room_${place}`] || place;
}
const SOUND_SHIP_BEDS = ["medbay", "corridor", "bridge", "garden", "vault", "engine", "berths", "relay", "galley", "duct", "baths", "cinema"];

// What a screen should sound like: { bed, music, tint, heat, alarm, worn, failing, hush }. Pure, so the checks can read it.
// `room`: the bed of the room that is being looked into, in free time. `mourning`: somebody died a scene or two ago (shipSoundPlayer).
function soundPlanForScreen(screen, sceneId, room, mourning) {
  // The one thing outside a run with music of its own: what tore the ring open, once it has been shown.
  if (screen === "ending" || screen === "what-remains") {
    const ending = SHIP_MEMORY_ENDINGS[document.getElementById("ending-title").textContent] || "";
    return { bed: SOUND_ENDING_BEDS[ending] || "outside", music: "theme", tint: ending, alarm: false, worn: false };
  }
  if (screen !== "game") return { bed: "outside", music: screen === "memory" && soundNightTold() ? "far" : "theme", tint: "", alarm: false, worn: false };
  const past = before() ? state.flags.before : "";
  // An unlisted scene still sounds like the ship.
  const plan = { bed: room || (SOUND_PAST_BEDS[sceneId] || {})[past] || soundBedOf(sceneId), music: null, tint: "", heat: 0, alarm: SOUND_ALARM_SCENES.has(sceneId), worn: false };
  plan.worn = (!!room || SOUND_SHIP_BEDS.includes(plan.bed)) && typeof state === "object" && !!state && state.integrity <= SOUND_WORN_AT;
  plan.failing = plan.worn && state.integrity <= SOUND_FAILING_AT;
  plan.hush = false;
  if (SOUND_CLOSE_SCENES.has(sceneId)) {
    if (soundCloseCastPresent(sceneId)) {
      plan.music = "close";
      plan.tint = soundPartner(sceneId);
    }
  } else if (SOUND_DATE_SCENES.has(sceneId)) {
    const who = sceneId.split("_")[1];
    if (isAlive(who)) { plan.music = "date"; plan.tint = who; }
  } else if (SOUND_STRAIN_SCENES.has(sceneId)) {
    plan.music = "strain";
    plan.heat = SOUND_STRAIN_SCENES.get(sceneId);
  }
  else if (sceneId === "cinema_evening") {
    plan.music = "far"; // the film's own music, from the speaker behind the screen
    plan.tint = "speaker";
  }
  else if (SOUND_FAR_SCENES.has(sceneId)) plan.music = "far";
  else if (SOUND_PLAY_SCENES.has(sceneId)) plan.music = "play";
  else if (past && SOUND_PAST_SCENES.has(sceneId)) {
    plan.music = "past";
    plan.tint = past;
  }
  else if (SOUND_COMPANY_SCENES.has(sceneId) && soundCompanyPresent()) {
    plan.music = "company";
    if (sceneId === "warmth_music") plan.tint = "speaker"; // the tune is in the scene, on a small speaker
  }
  Object.assign(plan, soundMusicOf(sceneId));
  // After a death the small sounds of the ship stop, and nobody plays anything. What can't wait, and a private hour, still have their own.
  if (mourning && !plan.alarm && !["strain", "close"].includes(plan.music)) {
    plan.music = null;
    plan.tint = "";
    plan.hush = SOUND_SHIP_BEDS.includes(plan.bed) && plan.bed !== "cinema";
  }
  return plan;
}
// Where each ending is heard. The tune is the same one in all of them, as loud and as fast: only the place and who plays it differ (THEME_WITH).
const SOUND_ENDING_BEDS = { yellow_circle: "corridor", landfall: "outside", living_ship: "galley", quiet_ship: "adrift", still_burning: "engine", fracture: "vault", long_dark: "berths", way_back: "bridge" };

// Who a private hour is with, from the gallery's own table (src/private-hours.js), or "".
function soundNightTold() {
  const memory = shipMemoryCurrent();
  return !!memory && nightSolved(memory.night);
}
function soundPartner(id) {
  return (privateHoursKnown(id) && privateHoursWho(id)) || "";
}

// The absent-cast fallbacks ("The berth is empty.") get the room and no music. Some hours name their
// partner in state rather than in the cast table.
function soundCloseCastPresent(id) {
  if (!livingCastPresent(id)) return false;
  const named = /(?:^|_)(lena|mira|amara|sela|vess|tomas)(?=_|$)/g;
  for (const match of id.matchAll(named)) if (!isAlive(match[1])) return false;
  // The lock names its companion in state too.
  if (id === "outside_cycle") return !!outsideCompanion();
  if (!privateHoursKnown(id)) return true;
  const who = soundPartner(id);
  return !!who && who.split("_").every(isAlive);
}

function soundCompanyPresent() {
  return LIVING_CREW_KEYS.filter(isAlive).length >= SOUND_COMPANY_LEAST;
}

// ---------- The synthesizer ----------
// shipSound.create(ctx, destination, seed) builds one mixer on any audio context, live or offline, so
// the same code that plays in the game can be rendered to a file and measured.
const shipSound = (() => {
  const FADE = 1.1; // time constant of a bed or music change, in seconds
  const N = { D1: 36.71, F1: 43.65, G1: 49, A1: 55, Bb1: 58.27, C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98, A2: 110, Bb2: 116.54,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, Bb3: 233.08, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
    Eb3: 155.56, Eb4: 311.13, Fs4: 369.99, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880 };

  function randomFrom(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Six seconds of pink noise whose end is folded into its start, so the loop has no seam.
  function noiseBuffer(ctx, rand) {
    const rate = ctx.sampleRate, length = Math.floor(rate * 6), fold = Math.floor(rate * 0.5);
    const raw = new Float32Array(length + fold);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < raw.length; i++) {
      const white = rand() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      raw[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    const buffer = ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = raw[i];
    for (let i = 0; i < fold; i++) {
      const x = i / fold;
      data[i] = raw[i] * Math.sqrt(x) + raw[length + i] * Math.sqrt(1 - x);
    }
    return buffer;
  }

  // A long steel room: four echoes in a ring, each handing on to the next and losing its top as it goes.
  // The sound enters and leaves at every one. A tenth of the work of a convolution reverb, which was most
  // of the cost of the whole mix on a phone. There is only one way round the ring: browsers differ in
  // where they break a loop, and with crossed paths that changed how loud some notes came back.
  function steelRoom(ctx, output) {
    // Deep notes stay out of the room, where they would only be mud.
    const input = ctx.createBiquadFilter();
    input.type = "highpass";
    input.frequency.value = 260;
    const walls = [0.0791, 0.0967, 0.1129, 0.1373].map((seconds, i) => {
      const echo = ctx.createDelay(0.2), dull = ctx.createBiquadFilter(), hold = ctx.createGain(), send = ctx.createGain();
      echo.delayTime.value = seconds;
      // Each wall leans in and out by a hair, so there is no one note that the room likes best.
      const lean = ctx.createOscillator(), little = ctx.createGain();
      lean.frequency.value = [0.31, 0.43, 0.27, 0.53][i];
      little.gain.value = 0.0008;
      lean.connect(little);
      little.connect(echo.delayTime);
      lean.start();
      dull.type = "lowpass";
      dull.frequency.value = 2100;
      dull.Q.value = -3; // no bump at the corner, so the ring can never build
      hold.gain.value = 0.8;
      send.gain.value = i % 2 ? -0.5 : 0.5;
      input.connect(send);
      send.connect(echo);
      echo.connect(dull);
      dull.connect(hold);
      let out = hold;
      if (typeof ctx.createStereoPanner === "function") {
        out = ctx.createStereoPanner();
        out.pan.value = i % 2 ? 0.8 : -0.8;
        hold.connect(out);
      }
      out.connect(output);
      return { echo, hold };
    });
    walls.forEach((wall, i) => wall.hold.connect(walls[(i + 1) % walls.length].echo));
    return input;
  }

  function create(ctx, destination, seed) {
    const rand = randomFrom(seed || 1);
    const between = (lo, hi) => lo + rand() * (hi - lo);
    const noise = noiseBuffer(ctx, rand);

    const master = ctx.createGain();
    master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 10;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.01;
    limiter.release.value = 0.4;
    const floor = ctx.createBiquadFilter(); // nothing useful lives below here, and small speakers suffer
    floor.type = "highpass";
    floor.frequency.value = 30;
    master.connect(floor);
    floor.connect(limiter);
    limiter.connect(destination);
    const room = steelRoom(ctx, master);
    const bedBus = ctx.createGain();
    bedBus.connect(master);
    // A spoken line (src/voices.js) goes straight out, past the limiter and the room: the mix makes way for it instead.
    const voiceBus = ctx.createGain();
    voiceBus.gain.value = 0;
    voiceBus.connect(destination);

    // One playing part: a bed, the alarm or a cue. It owns its sources, its fade and its timed events.
    function part(level, bus, wetAmount) {
      const out = ctx.createGain();
      out.gain.value = 0;
      out.connect(bus);
      const wet = ctx.createGain();
      wet.gain.value = wetAmount;
      out.connect(wet);
      wet.connect(room);
      const sources = new Set();
      const emitters = [];
      const p = {
        out, level, stopped: false, still: false, heat: 2, over: false,
        // A source that runs until the part stops, or until `until`.
        keep(source, until) {
          sources.add(source);
          source.onended = () => { sources.delete(source); };
          if (until !== undefined) source.stop(until);
          return source;
        },
        every(first, lo, hi, fire) { emitters.push({ next: ctx.currentTime + first, lo, hi, fire }); },
        schedule(now, until) {
          for (const e of emitters) {
            while (e.next < until) {
              const at = Math.max(e.next, now + 0.02);
              if (p.still) { e.next = at + Math.max(1, between(e.lo, e.hi)); continue; } // the room goes on, and nothing in it moves
              const wait = e.fire(at);
              e.next = at + (typeof wait === "number" ? wait : between(e.lo, e.hi));
            }
          }
        },
        fadeTo(gain, at, constant) { out.gain.setTargetAtTime(gain, at, constant); },
        end() {
          p.stopped = true;
          for (const s of sources) { try { s.stop(); } catch (e) { /* already ended */ } }
          sources.clear();
          out.disconnect();
          wet.disconnect();
        }
      };
      return p;
    }

    function panned(pan, dest) {
      if (typeof ctx.createStereoPanner !== "function" || !pan) return dest;
      const node = ctx.createStereoPanner();
      node.pan.value = pan;
      node.connect(dest);
      return node;
    }

    function wobble(p, param, rate, depth) {
      const osc = ctx.createOscillator();
      osc.frequency.value = rate;
      const amount = ctx.createGain();
      amount.gain.value = depth;
      osc.connect(amount);
      amount.connect(param);
      osc.start();
      p.keep(osc);
    }

    // A steady tone. `drift` makes it swell and sink slowly.
    function hum(p, freq, gain, opts) {
      const o = opts || {};
      const osc = ctx.createOscillator();
      osc.type = o.type || "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      let head = osc;
      if (o.cut) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = o.cut;
        osc.connect(f);
        head = f;
      }
      head.connect(g);
      g.connect(panned(o.pan, p.out));
      if (o.drift) wobble(p, g.gain, o.drift, gain * (o.depth || 0.45));
      osc.start();
      p.keep(osc);
    }

    // Moving air, or anything else made of filtered noise. Two of these at different speeds never line up.
    function air(p, type, freq, q, gain, opts) {
      const o = opts || {};
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      src.playbackRate.value = o.rate || 1;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(f);
      f.connect(g);
      g.connect(panned(o.pan, p.out));
      if (o.drift) wobble(p, g.gain, o.drift, gain * (o.depth || 0.4));
      if (o.sweep) wobble(p, f.frequency, o.sweep, freq * (o.sweepDepth || 0.25));
      src.start(0, between(0, 5));
      p.keep(src);
    }

    // One struck or swelling tone: rises for `attack`, then dies over `decay`.
    function tone(p, at, freq, gain, attack, decay, opts) {
      const o = opts || {};
      const osc = ctx.createOscillator();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, at);
      if (o.glide) osc.frequency.exponentialRampToValueAtTime(freq * o.glide, at + (o.glideTime || decay));
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gain, at + attack);
      const release = at + attack + (o.hold || 0);
      g.gain.setValueAtTime(gain, release);
      g.gain.setTargetAtTime(0, release, decay / 5);
      let head = osc;
      if (o.cut) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = o.cut;
        osc.connect(f);
        head = f;
      }
      head.connect(g);
      g.connect(panned(o.pan, p.out));
      osc.start(at);
      p.keep(osc, release + decay * 1.4);
      return osc;
    }

    function puff(p, at, type, freq, q, gain, attack, decay, opts) {
      const o = opts || {};
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, at);
      if (o.glide) f.frequency.exponentialRampToValueAtTime(freq * o.glide, at + attack + decay);
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gain, at + attack);
      g.gain.setTargetAtTime(0, at + attack, decay / 5);
      src.connect(f);
      f.connect(g);
      g.connect(panned(o.pan, p.out));
      src.start(at, between(0, 5));
      p.keep(src, at + attack + decay * 1.4);
    }

    // The hull: an uneven stack of partials, struck far away.
    function knock(p, at, gain, pitch, pan) {
      const f = pitch * between(0.94, 1.06);
      for (const [ratio, level, decay] of [[1, 1, 1.6], [2.32, 0.55, 1.1], [3.87, 0.3, 0.7], [5.41, 0.14, 0.4]]) {
        tone(p, at, f * ratio, gain * level, 0.004, decay, { pan });
      }
      puff(p, at, "lowpass", 420, 0.6, gain * 0.9, 0.003, 0.18, { pan });
    }

    // Metal taking load: a low rasp that bends.
    function groan(p, at, gain, pan) {
      const f = between(68, 104), length = between(1.6, 3);
      tone(p, at, f, gain, length * 0.45, length, { type: "sawtooth", cut: 420, glide: between(0.8, 1.24), glideTime: length * 1.2, pan });
      tone(p, at + 0.05, f * 2.76, gain * 0.35, length * 0.5, length * 0.8, { glide: between(0.86, 1.14), glideTime: length, pan });
    }

    function beep(p, at, freq, gain, length, pan) {
      tone(p, at, freq, gain, 0.008, 0.12, { hold: length, pan });
    }

    // What the quiet pads sound like (SUN-MORE-HANDS-01, src/hold-it.js), by what is on them: on the way, and at the end of a line.
    let pin = 0;
    const HAND_SOUNDS = {
      // Thick cloth, and the button through it.
      button: (p, at, end) => { puff(p, at, "lowpass", end ? 900 : between(420, 620), 0.6, end ? 0.24 : 0.16, 0.03, end ? 0.1 : 0.16); if (end) ticks(p, at + 0.03, 1, 0.1, 520, 0.2, 0); },
      // The next pin of the music box, as fast as you turn it.
      box: (p, at) => tone(p, at, [783.99, 659.26, 880, 783.99, 523.25, 587.33, 659.26, 493.88][pin++ % 8], 0.11, 0.003, 0.9, { type: "triangle", cut: 3200 }),
      // Keeping hold makes no sound. The hull does, once for each line.
      rail: (p, at, end) => { if (end) ticks(p, at, 3, 0.16, 310, 0.16, -0.1); },
      // Your sleeve, and your boots finding the wall.
      door: (p, at, end) => end ? knock(p, at, 0.1, 118, 0) : puff(p, at, "bandpass", between(500, 760), 0.8, 0.09, 0.03, 0.14),
      // A breath on it, and a drop that stays whole.
      water: (p, at, end) => end ? tone(p, at, 330, 0.16, 0.01, 0.4, { glide: 1.9, glideTime: 0.14 }) : puff(p, at, "bandpass", between(620, 900), 0.7, 0.12, 0.05, 0.2),
      // Static, and the click of something coming in.
      dial: (p, at, end) => { puff(p, at, "bandpass", end ? 1500 : between(1800, 3600), 1.4, end ? 0.24 : 0.14, 0.01, end ? 0.45 : 0.12); if (end) ticks(p, at, 1, 0.1, 980, 0.14, 0); }
    };

    // A handful of small dry clicks, about `gap` seconds apart and never quite even.
    function ticks(p, at, count, gap, pitch, gain, pan) {
      let when = at;
      for (let i = 0; i < count; i++) {
        const g = gain * between(0.5, 1);
        tone(p, when, pitch * between(0.94, 1.06), g, 0.002, 0.07, { pan });
        puff(p, when, "bandpass", pitch * 1.9, 1.2, g * 1.6, 0.002, 0.04, { pan });
        when += gap * between(0.6, 1.4);
      }
    }

    // ---------- Beds ----------
    // Set by measurement so every bed sits at the same loudness, well under the cues (docs/AUDIO.md).
    const BED_LEVELS = { medbay: 0.38, corridor: 0.27, bridge: 0.32, garden: 0.42, vault: 0.28, engine: 0.28, berths: 0.29, outside: 0.26,
      suit: 0.42, derelict: 0.42, adrift: 0.54, relay: 0.42,
      galley: 0.38, duct: 0.55, counter: 0.52, baths: 0.5, cinema: 0.5 };
    const BEDS = {
      // Tiles, and a great deal of water with nobody in it.
      baths(p) {
        air(p, "bandpass", 540, 0.5, 0.13, { rate: 0.6, drift: 0.12, depth: 0.6, sweep: 0.09, pan: -0.3 });
        air(p, "bandpass", 1900, 0.6, 0.03, { rate: 1.1, drift: 0.05, pan: 0.45 });
        hum(p, 131, 0.02, { drift: 0.06 });
        hum(p, 393, 0.006, { drift: 0.1, pan: 0.2 });
        // It slaps the side, and somewhere along the wall one of the showers hasn't been turned off properly.
        p.every(1.2, 2.2, 5.5, at => { puff(p, at, "bandpass", between(420, 700), 1.8, 0.16, 0.09, 0.5, { glide: 1.5, pan: between(-0.6, 0.6) }); });
        p.every(2, 1.6, 4.2, at => {
          const f = between(880, 1180), pan = between(0.2, 0.6);
          for (const [t, g] of [[0, 1], [0.21, 0.4], [0.44, 0.18]]) tone(p, at + t, f, 0.045 * g, 0.003, 0.16, { glide: 1.4, glideTime: 0.07, pan: t ? -pan : pan });
        });
      },
      // Curtains, forty seats, and a projector behind the wall.
      cinema(p) {
        air(p, "bandpass", 380, 0.4, 0.11, { rate: 0.7, drift: 0.05 });
        hum(p, 120, 0.022, { type: "triangle", drift: 0.07, pan: 0.35 });
        hum(p, 360, 0.006, { drift: 0.13, pan: 0.35 });
        p.every(0.1, 0, 0, at => {
          for (let i = 0; i < 8; i++) {
            puff(p, at + i * 0.125, "bandpass", i % 2 ? 1250 : 1050, 2.2, 0.05 * between(0.7, 1.1), 0.004, 0.05, { pan: 0.35 });
          }
          return 1;
        });
        p.every(12, 14, 40, at => { tone(p, at, between(190, 230), 0.03, 0.05, 0.3, { type: "sawtooth", cut: 700, pan: -0.4 }); }); // a seat
      },
      // Vent air, a transformer, and one monitor still counting.
      medbay(p) {
        air(p, "bandpass", 520, 0.35, 0.2, { rate: 0.8, drift: 0.07, pan: -0.25 });
        air(p, "bandpass", 1500, 0.8, 0.05, { rate: 1.1, drift: 0.05, pan: 0.3 });
        hum(p, 100, 0.021, { drift: 0.04 });
        hum(p, 200.4, 0.022, { drift: 0.09, pan: 0.2 });
        hum(p, 401, 0.007, { drift: 0.13, pan: -0.2 });
        p.every(2.5, 3.1, 3.5, at => { beep(p, at, 740, 0.03, 0.07, 0.45); });
        p.every(9, 17, 34, at => {
          puff(p, at, "bandpass", 900, 1.4, 0.05, 0.5, 1.6, { glide: 0.6, pan: -0.5 });
        });
      },
      // The spine of the ship: a deep idle, long air, and the knock in the hull people stop hearing.
      corridor(p) {
        hum(p, 48, 0.0504, { drift: 0.05 });
        hum(p, 96.3, 0.0231, { type: "triangle", drift: 0.07, pan: -0.15 });
        hum(p, 144.8, 0.02, { type: "triangle", drift: 0.11, pan: 0.2 });
        air(p, "bandpass", 360, 0.35, 0.26, { rate: 0.7, drift: 0.045, sweep: 0.031, pan: 0.2 });
        air(p, "bandpass", 780, 1.2, 0.055, { rate: 0.9, drift: 0.06, pan: -0.35 });
        p.every(7, 13, 31, at => { knock(p, at, between(0.07, 0.15), between(150, 230), between(-0.8, 0.8)); });
        p.every(18, 28, 60, at => { groan(p, at, between(0.07, 0.12), between(-0.7, 0.7)); });
        // A duct flexing as the air changes, and a door a long way off that somebody has closed.
        p.every(11, 16, 38, at => { ticks(p, at, 3 + Math.floor(rand() * 4), between(0.1, 0.24), between(700, 1150), 0.05, between(-0.8, 0.8)); });
        p.every(26, 38, 80, at => {
          const pan = between(-0.9, 0.9);
          puff(p, at, "bandpass", 760, 1, 0.05, 0.7, 0.5, { glide: 0.7, pan });
          knock(p, at + 0.9, 0.1, 96, pan);
        });
      },
      // Glass, screens, and a lot of nothing outside.
      bridge(p) {
        hum(p, 60, 0.0252, { drift: 0.06 });
        hum(p, 180.3, 0.018, { drift: 0.08, pan: -0.3 });
        hum(p, 270.7, 0.011, { drift: 0.05, pan: 0.3 });
        air(p, "bandpass", 300, 0.35, 0.19, { rate: 0.6, drift: 0.04 });
        air(p, "bandpass", 2300, 1.4, 0.018, { rate: 1.2, drift: 0.09, pan: 0.4 });
        p.every(5, 9, 24, at => {
          const f = [880, 988, 1175][Math.floor(rand() * 3)], pan = between(-0.6, 0.6);
          const count = 1 + Math.floor(rand() * 3);
          for (let i = 0; i < count; i++) beep(p, at + i * 0.13, f, 0.016, 0.03, pan);
        });
        p.every(11, 22, 46, at => {
          tone(p, at, between(300, 420), 0.03, 2.2, 4.5, { glide: between(0.92, 1.09), pan: between(-0.7, 0.7) });
        });
      },
      // Pumps, warm lamps, water. The only bed with anything alive in it.
      garden(p) {
        hum(p, 110, 0.0189, { drift: 0.06 });
        hum(p, 220.5, 0.022, { type: "triangle", drift: 0.09, pan: 0.25 });
        hum(p, 330.6, 0.01, { drift: 0.12, pan: -0.25 });
        air(p, "bandpass", 620, 0.35, 0.16, { rate: 0.75, drift: 0.05, pan: -0.2 });
        air(p, "bandpass", 1250, 0.9, 0.06, { rate: 1.3, drift: 0.21, depth: 0.6, sweep: 0.17, sweepDepth: 0.3, pan: 0.35 });
        p.every(1.5, 0.7, 3.8, at => {
          const f = between(620, 1350), pan = between(-0.8, 0.8), g = between(0.008, 0.024);
          tone(p, at, f, g, 0.003, 0.16, { glide: between(1.3, 1.7), glideTime: 0.09, pan });
          if (rand() < 0.35) tone(p, at + between(0.1, 0.2), f * 1.2, g * 0.6, 0.003, 0.14, { glide: 1.5, glideTime: 0.08, pan });
        });
        p.every(6, 11, 19, at => { puff(p, at, "bandpass", 340, 1.1, 0.09, 0.9, 2.4, { glide: 0.75, pan: 0.3 }); });
      },
      // Cold storage: a slow compressor, a hiss, and a chord nobody chose.
      vault(p) {
        hum(p, 55, 0.0462, { drift: 0.11, depth: 0.6 });
        hum(p, 110.4, 0.0147, { drift: 0.11, depth: 0.6 });
        hum(p, 311, 0.0085, { drift: 0.043, depth: 0.8, pan: -0.45 });
        hum(p, 466.4, 0.0065, { drift: 0.031, depth: 0.85, pan: 0.45 });
        hum(p, 622.9, 0.0035, { drift: 0.057, depth: 0.9 });
        air(p, "bandpass", 240, 0.35, 0.2, { rate: 0.55, drift: 0.11, depth: 0.55 });
        air(p, "highpass", 3200, 0.5, 0.011, { rate: 1, drift: 0.05, pan: 0.2 });
        p.every(8, 15, 33, at => {
          const f = between(1500, 2300), pan = between(-0.7, 0.7);
          for (let i = 0; i < 3; i++) tone(p, at + i * between(0.03, 0.12), f * (1 + i * 0.17), 0.006, 0.002, 0.5, { pan });
        });
        p.every(12, 24, 44, at => { puff(p, at, "highpass", 2400, 0.6, 0.02, 0.2, 2.2, { pan: between(-0.5, 0.5) }); });
      },
      // Working machinery: a turning pulse, pressure letting go.
      engine(p) {
        hum(p, 41, 0.0546, { drift: 0.09 });
        hum(p, 82.5, 0.0252, { type: "sawtooth", cut: 330, drift: 0.62, depth: 0.5, pan: -0.15 });
        hum(p, 123.7, 0.0109, { type: "sawtooth", cut: 520, drift: 0.62, depth: 0.55, pan: 0.2 });
        air(p, "bandpass", 480, 0.35, 0.24, { rate: 0.8, drift: 0.62, depth: 0.28 });
        air(p, "bandpass", 1050, 1.1, 0.05, { rate: 1.1, drift: 0.08, pan: 0.3 });
        p.every(5, 9, 21, at => { puff(p, at, "bandpass", 2100, 0.8, 0.045, 0.08, between(0.8, 1.9), { glide: 0.55, pan: between(-0.8, 0.8) }); });
        p.every(8, 12, 30, at => { knock(p, at, between(0.07, 0.13), between(110, 180), between(-0.7, 0.7)); });
        p.every(15, 26, 50, at => { groan(p, at, between(0.07, 0.11), between(-0.6, 0.6)); });
      },
      // Small rooms with the door shut. The ship is still there, through the wall.
      berths(p) {
        hum(p, 65.4, 0.0315, { drift: 0.05 });
        hum(p, 130.9, 0.03, { type: "triangle", drift: 0.07, pan: 0.15 });
        hum(p, 196.4, 0.012, { drift: 0.06, pan: -0.2 });
        air(p, "bandpass", 330, 0.35, 0.2, { rate: 0.65, drift: 0.13, depth: 0.35 });
        air(p, "bandpass", 640, 1, 0.03, { rate: 0.9, drift: 0.07, pan: 0.25 });
        p.every(14, 26, 58, at => { knock(p, at, between(0.035, 0.07), between(120, 170), between(-0.6, 0.6)); });
        // The heater pipe warming and cooling, and water running somewhere behind the panel.
        p.every(5, 9, 24, at => { ticks(p, at, 2 + Math.floor(rand() * 5), between(0.16, 0.5), between(1100, 1500), 0.055, -0.45); });
        p.every(17, 30, 64, at => {
          puff(p, at, "bandpass", 1150, 1.6, 0.05, 1.4, 3.6, { glide: 0.82, pan: 0.5 });
          puff(p, at + 0.4, "bandpass", 520, 2, 0.06, 1.2, 3.2, { pan: 0.4 });
        });
      },
      // No air to carry anything: what you hear comes through the suit and the hull.
      outside(p) {
        hum(p, 36.7, 0.0504, { drift: 0.04 });
        hum(p, 73.6, 0.0252, { drift: 0.053, depth: 0.6, pan: -0.2 });
        hum(p, 220.8, 0.012, { drift: 0.037, depth: 0.85, pan: 0.4 });
        hum(p, 293.9, 0.009, { drift: 0.029, depth: 0.9, pan: -0.4 });
        air(p, "bandpass", 210, 0.35, 0.24, { rate: 0.5, drift: 0.05, sweep: 0.023 });
        air(p, "bandpass", 540, 2.2, 0.032, { rate: 0.7, drift: 0.045, sweep: 0.037, sweepDepth: 0.4, pan: 0.3 });
        p.every(10, 19, 41, at => { groan(p, at, between(0.07, 0.12), between(-0.8, 0.8)); });
      },
      // Inside a helmet: your own breath, a small fan, and whatever the hull says through your gloves.
      suit(p) {
        hum(p, 36.7, 0.042, { drift: 0.04 });
        hum(p, 236, 0.011, { type: "triangle", drift: 0.09, pan: 0.3 });
        hum(p, 473, 0.006, { drift: 0.13, pan: 0.3 });
        air(p, "bandpass", 1700, 0.8, 0.02, { rate: 1.1, drift: 0.06, pan: 0.3 });
        p.every(1.2, 0, 0, at => {
          const pull = between(0.9, 1.1), length = between(4.7, 5.9);
          puff(p, at, "bandpass", 1050, 1.1, 0.28 * pull, 1.15, 0.5, { glide: 1.35 });
          tone(p, at + 1.62, 1900, 0.008, 0.002, 0.05);
          puff(p, at + 1.95, "bandpass", 760, 0.9, 0.32 * pull, 0.5, 2.1, { glide: 0.62 });
          return length;
        });
        p.every(14, 24, 50, at => { groan(p, at, between(0.06, 0.1), between(-0.8, 0.8)); });
      },
      // Somebody else's ship, and nobody running it. No idle under the floor; the cold is what moves.
      derelict(p) {
        air(p, "bandpass", 176, 3, 0.3, { rate: 0.5, drift: 0.05, sweep: 0.027, sweepDepth: 0.12 });
        air(p, "bandpass", 418, 9, 0.26, { rate: 0.6, drift: 0.043, depth: 0.8, sweep: 0.019, sweepDepth: 0.06, pan: -0.4 });
        air(p, "bandpass", 627, 11, 0.15, { rate: 0.7, drift: 0.031, depth: 0.9, sweep: 0.023, sweepDepth: 0.05, pan: 0.45 });
        // Frost letting go of the walls.
        p.every(1.5, 1.2, 6.5, at => { ticks(p, at, 1 + Math.floor(rand() * 4), between(0.05, 0.3), between(1900, 3100), 0.028, between(-0.9, 0.9)); });
        // Something left loose, that the docking has set moving. It takes a while to stop.
        p.every(9, 19, 40, at => {
          const pan = between(-0.8, 0.8), pitch = between(300, 420);
          let when = at, gap = between(0.5, 0.72);
          for (let i = 0; i < 6; i++) { knock(p, when, 0.075 * Math.pow(0.74, i), pitch, pan); when += gap; gap *= 0.8; }
        });
        p.every(13, 18, 38, at => { groan(p, at, between(0.08, 0.14), between(-0.8, 0.8)); });
      },
      // The turning has stopped and the hum with it. Soft things meet soft things.
      adrift(p) {
        air(p, "bandpass", 430, 0.5, 0.13, { rate: 0.6, drift: 0.05, sweep: 0.021, pan: -0.2 });
        air(p, "bandpass", 1300, 1, 0.03, { rate: 0.8, drift: 0.037, depth: 0.7, pan: 0.35 });
        hum(p, 146.8, 0.012, { drift: 0.031, depth: 0.9, pan: -0.3 });
        hum(p, 220.4, 0.01, { drift: 0.023, depth: 0.95, pan: 0.3 });
        p.every(3, 4, 13, at => {
          const pan = between(-0.9, 0.9);
          puff(p, at, "lowpass", 520, 0.6, 0.12, 0.012, 0.22, { pan });
          tone(p, at, between(150, 260), 0.05, 0.006, 0.22, { glide: 0.8, pan });
        });
        // A spoon, a pen, a bolt: something small turning over until it finds a wall.
        p.every(6, 8, 22, at => { glass(p, at, between(1500, 2500), 0.013, 0.9, between(-0.9, 0.9)); });
        p.every(9, 16, 34, at => { puff(p, at, "bandpass", 900, 0.7, 0.05, 0.8, 1.4, { glide: 1.3, pan: between(-0.6, 0.6) }); });
      },
      // The long-range board, turned up: hiss, a carrier that comes and goes, and nobody in it.
      relay(p) {
        hum(p, 60, 0.022, { drift: 0.06 });
        hum(p, 180.3, 0.014, { drift: 0.08, pan: -0.3 });
        air(p, "bandpass", 340, 0.4, 0.13, { rate: 0.6, drift: 0.04 });
        air(p, "bandpass", 2100, 0.7, 0.05, { rate: 1.1, drift: 0.071, depth: 0.55, sweep: 0.047, sweepDepth: 0.3, pan: 0.15 });
        air(p, "bandpass", 1180, 7, 0.06, { rate: 1.3, drift: 0.11, depth: 0.9, sweep: 0.029, sweepDepth: 0.2, pan: -0.25 });
        hum(p, 1034, 0.0035, { drift: 0.043, depth: 0.95, pan: 0.2 });
        p.every(2, 0.6, 5.5, at => { ticks(p, at, 1 + Math.floor(rand() * 3), between(0.02, 0.09), between(1600, 3000), 0.02, between(-0.4, 0.5)); });
        // The dial passing something that was sent a long time ago. It never spells anything.
        p.every(10, 17, 36, at => {
          const f = between(620, 900), count = 4 + Math.floor(rand() * 5);
          let when = at;
          for (let i = 0; i < count; i++) {
            const long = rand() < 0.35;
            tone(p, when, f, 0.012 * (1 - i / (count + 2)), 0.01, 0.06, { hold: long ? 0.2 : 0.06, pan: 0.25 });
            when += (long ? 0.2 : 0.06) + 0.13;
          }
        });
      },
      // The one warm room: a heater with something loose in it, the cold cupboard, a tap.
      galley(p) {
        hum(p, 98, 0.03, { drift: 0.05 });
        hum(p, 196.5, 0.02, { type: "triangle", drift: 0.08, pan: -0.25 });
        hum(p, 294, 0.007, { drift: 0.11, pan: 0.3 });
        air(p, "bandpass", 460, 0.4, 0.17, { rate: 0.75, drift: 0.06, pan: 0.15 });
        air(p, "bandpass", 980, 1.1, 0.04, { rate: 1, drift: 0.09, pan: -0.35 });
        // The heater rattles, thinks about it, and goes on.
        p.every(4, 8, 22, at => { ticks(p, at, 5 + Math.floor(rand() * 8), between(0.07, 0.1), between(820, 1000), 0.032, -0.4); });
        p.every(6, 5, 15, at => {
          const f = between(1050, 1250);
          tone(p, at, f, 0.03, 0.003, 0.16, { glide: 1.45, glideTime: 0.08, pan: 0.5 });
          if (rand() < 0.4) tone(p, at + 0.7, f * 0.95, 0.022, 0.003, 0.14, { glide: 1.45, glideTime: 0.08, pan: 0.5 });
        });
        p.every(20, 30, 62, at => { knock(p, at, 0.06, between(110, 140), -0.3); tone(p, at + 0.1, 98, 0.03, 0.4, 5, { type: "triangle", cut: 400, pan: -0.3 }); });
      },
      // Inside the walls: tin close on every side, and a fan a long way down it.
      duct(p) {
        air(p, "bandpass", 310, 3.5, 0.3, { rate: 0.7, drift: 0.9, depth: 0.35, pan: 0.2 });
        air(p, "bandpass", 930, 4, 0.07, { rate: 0.9, drift: 0.9, depth: 0.4, pan: -0.2 });
        hum(p, 155, 0.018, { type: "triangle", drift: 0.9, depth: 0.3 });
        // The tin giving under a knee, and coming back.
        p.every(3, 5, 14, at => {
          const f = between(190, 260), pan = between(-0.4, 0.4);
          tone(p, at, f, 0.07, 0.004, 0.45, { glide: 1.35, glideTime: 0.12, pan });
          puff(p, at, "bandpass", 780, 1.2, 0.09, 0.003, 0.12, { pan });
          if (rand() < 0.5) tone(p, at + between(0.4, 0.9), f * 1.1, 0.045, 0.004, 0.4, { glide: 0.76, glideTime: 0.12, pan });
        });
        p.every(1.5, 4.2, 6, at => { puff(p, at, "bandpass", 700, 0.8, 0.13, 0.7, 1.4, { glide: 0.75 }); });
        p.every(5, 6, 17, at => { ticks(p, at, 2 + Math.floor(rand() * 3), 0.13, between(1400, 2100), 0.03, between(-0.7, 0.7)); });
      },
      // A lit counter that has been waiting for somebody: neon, a cooler, a motor with nothing to do.
      counter(p) {
        hum(p, 120, 0.024, { type: "sawtooth", cut: 700, drift: 0.11, depth: 0.25, pan: 0.35 });
        hum(p, 240.6, 0.012, { type: "triangle", drift: 0.17, depth: 0.5, pan: 0.35 });
        hum(p, 87, 0.03, { drift: 0.04, pan: -0.3 });
        air(p, "bandpass", 540, 0.5, 0.11, { rate: 0.8, drift: 0.05, pan: -0.2 });
        air(p, "bandpass", 2300, 3, 0.02, { rate: 1.2, drift: 0.31, depth: 0.8, pan: 0.4 });
        // One tube that has never quite caught.
        p.every(4, 6, 17, at => { ticks(p, at, 2 + Math.floor(rand() * 4), 0.06, between(1700, 2200), 0.035, 0.4); });
        p.every(9, 14, 30, at => {
          tone(p, at, 174, 0.035, 0.25, 0.4, { type: "triangle", cut: 900, hold: 0.7, glide: 1.12, pan: -0.45 });
          ticks(p, at + 1.2, 1, 0.1, 900, 0.05, -0.45);
        });
      }
    };

    // A hull that is nearly spent, on top of any bed in it: panels that rattle, a leak that whistles,
    // and metal that has started to answer back.
    function worn(p) {
      air(p, "bandpass", 1480, 14, 0.09, { rate: 0.9, drift: 0.067, depth: 0.95, sweep: 0.05, sweepDepth: 0.05, pan: -0.55 });
      p.every(3, 7, 18, at => { ticks(p, at, 6 + Math.floor(rand() * 7), 0.045, between(500, 800), 0.032, between(-0.8, 0.8)); });
      p.every(6, 11, 24, at => { groan(p, at, between(0.035, 0.055), between(-0.7, 0.7)); });
    }

    // Two notes down a corridor. It is somebody else's alarm until it is yours.
    // After half a minute it stops insisting and only reminds.
    function alarm(p) {
      let rung = 0;
      p.every(0.8, 0, 0, at => {
        tone(p, at, 466, 0.03, 0.05, 0.5, { type: "triangle", hold: 0.42, cut: 900, pan: 0.35 });
        tone(p, at + 0.62, 370, 0.03, 0.05, 0.6, { type: "triangle", hold: 0.42, cut: 900, pan: 0.35 });
        return ++rung < 7 ? 4.4 : 14;
      });
    }

    // ---------- Instruments ----------
    // Soft strings: two slightly mistuned voices per note.
    function pad(p, at, notes, gain, length) {
      notes.forEach((f, i) => {
        const pan = notes.length > 1 ? (i / (notes.length - 1)) * 1.1 - 0.55 : 0;
        for (const [detune, level] of [[1, 1], [1.0028, 0.45]]) {
          tone(p, at + i * 0.12, f * detune, gain * 1.3 * level * (f < 120 ? 0.7 : 1), length * 0.36, length * 0.8, { type: "triangle", cut: Math.min(1500, f * 4 + 260), hold: length * 0.3, pan });
        }
      });
    }

    // A struck glass bell, the note the theme is carried on.
    function glass(p, at, f, gain, decay, pan) {
      tone(p, at, f, gain, 0.012, decay, { pan });
      tone(p, at, f * 2.003, gain * 0.28, 0.008, decay * 0.55, { pan });
      tone(p, at, f * 3.01, gain * 0.1, 0.005, decay * 0.3, { pan });
    }

    // A worn electric piano.
    function keys(p, at, f, gain, decay, pan) {
      const carrier = ctx.createOscillator(), mod = ctx.createOscillator();
      const depth = ctx.createGain(), g = ctx.createGain();
      carrier.frequency.value = f;
      mod.frequency.value = f * 1.0008;
      depth.gain.setValueAtTime(f * 0.95, at);
      depth.gain.setTargetAtTime(f * 0.12, at, decay * 0.16);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.018);
      g.gain.setTargetAtTime(0, at + 0.02, decay / 3.6);
      mod.connect(depth);
      depth.connect(carrier.frequency);
      carrier.connect(g);
      g.connect(panned(pan, p.out));
      carrier.start(at);
      mod.start(at);
      p.keep(carrier, at + decay * 1.7);
      p.keep(mod, at + decay * 1.7);
      tone(p, at, f * 4, gain * 0.05, 0.002, 0.25, { pan });
    }

    // A plucked string on something homemade.
    function pluck(p, at, f, gain, decay, pan) {
      tone(p, at, f, gain, 0.004, decay, { type: "triangle", cut: f * 5, pan });
      tone(p, at, f * 2.004, gain * 0.35, 0.003, decay * 0.5, { pan });
      puff(p, at, "bandpass", Math.min(3200, f * 6), 1.5, gain * 0.35, 0.002, 0.05, { pan });
    }

    // A squeezebox with a slow leak.
    function reed(p, at, f, gain, decay, pan) {
      for (const [detune, level] of [[1, 1], [1.006, 0.7]]) tone(p, at, f * detune, gain * 0.42 * level, 0.07, decay * 0.4, { type: "sawtooth", cut: Math.min(2200, f * 4), hold: decay * 0.3, pan });
    }

    const VOICES = { keys, glass, pluck, reed };

    // ---------- Cues ----------
    // The cues share one figure: A, D, E, a small rise that wants a fourth note. The theme gives it
    // one, the loss cue stops short of it, and the close cue settles it a step lower. In company it
    // gets home every time, the far cue leaves it open, and under strain the last step falls flat.
    // Heard from outside, the ship's own call is the same three notes going down.
    const THEME = [
      [[N.D2, N.A2, N.F3, N.C4], [[1.2, N.A4], [3.4, N.D5], [5.6, N.E5]]],
      [[N.Bb1, N.F2, N.D3, N.A3], [[2.2, N.F5], [6.4, N.D5]]],
      [[N.F2, N.C3, N.A3, N.E4], [[1.2, N.C5], [4.6, N.A4]]],
      [[N.C2, N.G2, N.E3, N.D4], [[2.8, N.G4], [6.2, N.E4]]],
      [[N.G1, N.D2, N.Bb3, N.F4], [[1.2, N.A4], [3.4, N.D5], [5.6, N.E5]]],
      [[N.Bb1, N.F2, N.D3, N.C4], [[1.8, N.A5], [5.2, N.F5]]],
      [[N.A1, N.E2, N.D3, N.G3], [[2.4, N.E5], [6.4, N.D5]]],
      [[N.D2, N.A2, N.E3, N.A3], [[3.2, N.A4]]]
    ];
    const CLOSE = [
      [[N.D2, N.F3, N.A3, N.C4, N.E4], [[2.5, N.A4]]],
      [[N.G1, N.F3, N.A3, N.B3, N.E4], [[1.5, N.D5], [3, N.B3 * 2]]],
      [[N.C2, N.E3, N.G3, N.B3, N.D4], [[2, N.G4]]],
      [[N.A1, N.E3, N.G3, N.C4, N.E4], [[2.5, N.E5], [3.5, N.C5]]],
      [[N.D2, N.F3, N.A3, N.C4, N.E4], [[1, N.A4], [2, N.D5], [3, N.E5]]],
      [[N.Bb1, N.F3, N.A3, N.C4, N.D4], [[2.5, N.F5]]],
      [[N.F2, N.E3, N.A3, N.C4, N.G4], [[1.5, N.E5], [3, N.C5]]],
      [[N.E2, N.D3, N.G3, N.B3, N.E4], []],
      [[N.Bb1, N.D3, N.F3, N.A3, N.C4], [[1, N.D5], [2.5, N.F5]]],
      [[N.C2, N.E3, N.G3, N.B3, N.D4], [[1.5, N.E5], [3, N.D5]]],
      [[N.A1, N.C3, N.E3, N.G3, N.C4], [[1, N.C5], [2.5, N.A4]]],
      [[N.D2, N.F3, N.A3, N.C4, N.E4], []],
      [[N.G1, N.D3, N.F3, N.Bb3, N.A4], [[1, N.Bb4], [2, N.A4], [3, N.G4]]],
      [[N.C2, N.E3, N.G3, N.Bb3, N.D4], [[2, N.E5]]],
      [[N.F2, N.A3, N.C4, N.E4], [[1, N.G5], [2.5, N.E5], [3.5, N.C5]]],
      [[N.E2, N.D3, N.G3, N.B3, N.E4], [[2, N.B3 * 2]]]
    ];
    // The same hour is not the same with everybody: how fast, how high, and what carries the tune.
    // Vess comes in half a beat late.
    const CLOSE_WITH = {
      lena: { beat: 1.16, step: 0, lead: "keys", heart: 1.15 },
      mira: { beat: 0.98, step: -2, lead: "pluck", heart: 0.9, even: true },
      amara: { beat: 1.08, step: 3, lead: "keys", heart: 0.9 },
      amara_tomas: { beat: 1.06, step: 3, lead: "keys", heart: 0.95, under: true },
      sela: { beat: 1.26, step: 2, lead: "glass", heart: 0.8 },
      vess: { beat: 1.2, step: -3, lead: "glass", heart: 0.95, late: 0.5 }
    };
    const COMPANY = [
      [[N.F2, N.C3, N.A3, N.D4], [[0, N.A4], [1, N.D5], [2, N.E5], [2.66, N.F5]]],
      [[N.F2, N.C3, N.A3, N.D4], [[0, N.C5], [2, N.A4]]],
      [[N.D2, N.C3, N.F3, N.A3], [[0, N.A4], [1, N.D5], [2, N.E5], [2.66, N.F5]]],
      [[N.D2, N.C3, N.F3, N.A3], [[0, N.E5], [1.66, N.D5]]],
      [[N.G2, N.D3, N.F3, N.Bb3], [[0, N.Bb4], [1, N.D5], [2, N.F5], [2.66, N.D5]]],
      [[N.C2, N.E3, N.G3, N.Bb3], [[0, N.E5], [1, N.C5], [2, N.Bb4], [2.66, N.G4]]],
      [[N.F2, N.C3, N.E3, N.A3], [[0, N.A4], [0.66, N.C5], [2, N.A4]]],
      [[N.C2, N.E3, N.G3, N.Bb3], [[2, N.G4], [2.66, N.G4]]],
      [[N.F2, N.C3, N.A3, N.D4], [[0, N.A4], [1, N.D5], [2, N.E5], [2.66, N.F5]]],
      [[N.A1, N.C3, N.F3, N.A3], [[0, N.A5], [1.66, N.F5], [2.66, N.C5]]],
      [[N.Bb1, N.D3, N.F3, N.Bb3], [[0, N.D5], [1, N.F5], [2, N.D5], [2.66, N.Bb4]]],
      [[N.Bb1, N.D3, N.F3, N.G3], [[0, N.D5], [1.66, N.Bb4]]],
      [[N.C2, N.C3, N.F3, N.A3], [[0, N.C5], [1, N.A4], [2, N.F4], [2.66, N.A4]]],
      [[N.C2, N.E3, N.G3, N.Bb3], [[0, N.G4], [1, N.Bb4], [2, N.E5]]],
      [[N.F2, N.C3, N.A3, N.D4], [[0, N.F5]]],
      [[N.F2, N.C3, N.A3, N.C4], []]
    ];
    const FAR = [
      [[N.D2, N.A2, N.E3, N.A3], [[1, N.A4], [3.6, N.D5], [6.2, N.E5]]],
      [[N.G2, N.D3, N.B3, N.Fs4], [[4, N.B4]]],
      [[N.D2, N.A2, N.Fs4, N.A4], [[1.4, N.A5], [5, N.Fs5]]],
      [[N.A1, N.E3, N.B3, N.D4], []],
      [[N.G2, N.D3, N.A3, N.E4], [[1, N.A4], [3.6, N.D5], [6.2, N.E5]]],
      [[N.D2, N.A2, N.E3, N.B3], [[4.4, N.A5]]]
    ];
    // Tiptoe: a bass, an answer, and a question that is left standing on one leg.
    const PLAY = [
      [N.D2, [N.F3, N.A3], [[1, N.A4], [1.5, N.D5], [2, N.E5]]],
      [N.A1, [N.E3, N.G3], []],
      [N.D2, [N.F3, N.A3], [[1, N.A4], [1.5, N.D5], [2, N.E5], [3, N.F5], [3.5, N.E5]]],
      [N.A1, [N.E3, N.G3], [[1, N.C5]]],
      [N.Bb1, [N.D3, N.F3], [[0.5, N.Bb4], [1, N.D5], [2, N.F5]]],
      [N.G1, [N.D3, N.Bb3], [[0.5, N.D5], [1, N.Bb4], [2, N.G4]]],
      [N.E2, [N.D3, N.Bb3], [[1, N.G4], [1.5, N.Bb4], [2, N.D5]]],
      [N.A1, [N.E3, N.G3], [[1, N.E5], [3, N.A4]]]
    ];
    // The figure from the far end, walking back to where it began. It gets there once, and stops.
    const PAST = [
      [[N.D2, N.A2, N.F3], [[0, N.E5], [1, N.D5], [2, N.A4]]],
      [[N.C2, N.G2, N.E3], [[2, N.G4]]],
      [[N.Bb1, N.F2, N.D3], [[0, N.D5], [1, N.C5], [2, N.F4]]],
      [[N.A1, N.E2, N.G3], [[1, N.A4], [2.5, N.G4]]],
      [[N.F2, N.C3, N.A3], [[0, N.E5], [1, N.F5], [2, N.C5]]],
      [[N.G1, N.D3, N.Bb3], [[0, N.D5], [1.5, N.Bb4], [3, N.G4]]],
      [[N.A1, N.E3, N.G3], [[0, N.A4], [1, N.D5], [2, N.E5]]],
      [[N.D2, N.A2, N.F3], [[0, N.D5]]]
    ];
    // A bell that rings everybody out on time; a squeezebox and a boot; a slow swell with a knock in it;
    // and an old engine, ticking over at the stop.
    const PAST_WITH = {
      bench: { beat: 0.8, step: 0, lead: "glass", loud: 0.06, under(p, at, beat) { ticks(p, at, 4, beat, 900, 0.03, 0.4); glass(p, at + 3.5 * beat, N.A5, 0.02, 1.6, 0.4); } },
      yard: { beat: 0.66, step: -5, lead: "reed", loud: 0.1, under(p, at, beat) { for (const b of [0, 2]) puff(p, at + b * beat, "bandpass", 330, 0.8, 0.16, 0.004, 0.2, { pan: -0.3 }); } },
      boat: { beat: 1.02, step: -2, lead: "pluck", loud: 0.085, under(p, at, beat) { knock(p, at + 3 * beat, 0.028, 190, 0.5); puff(p, at, "bandpass", 420, 0.6, 0.05, 1.6 * beat, 2 * beat, {}); } },
      coat: { beat: 0.74, step: 3, lead: "keys", loud: 0.06, under(p, at, beat) { for (let i = 0; i < 8; i++) tone(p, at + i * beat / 2, 92 + (i % 2) * 5, 0.03, 0.03, 0.22, { type: "sawtooth", cut: 520, pan: -0.2 }); } }
    };
    // Eight bars of pulse. The number is how hard the bar leans.
    const STRAIN = [
      [0.55, [N.D3], []],
      [0.65, [N.D3, N.Eb3], []],
      [0.75, [N.D3], [[0, N.A3], [2, N.D4], [4, N.Eb4]]],
      [0.85, [N.D3, N.Eb3, N.Bb3], []],
      [1, [N.D3, N.G3], [[0, N.A3], [2, N.D4], [4, N.Eb4]]],
      [1, [N.D3, N.Eb3, N.A3], [[3, N.D4]]],
      [0.8, [N.D3, N.Eb3], []],
      [0.6, [N.D3], []]
    ];

    // The theme at the end of a run, by who is there to play it. All of it at the same pace, and as loud.
    const THEME_WITH = {
      yellow_circle(p, at, f, pan) { keys(p, at, f / 2, 0.085, 4.6, pan); }, // the worn piano, by itself
      landfall(p, at, f, pan) { keys(p, at, f / 2, 0.07, 4, pan); glass(p, at + 0.9, f, 0.03, 4, -pan); }, // and it comes back off the ice
      living_ship(p, at, f, pan) { pluck(p, at, f / 2, 0.13, 2.6, pan); pluck(p, at + 0.05, f, 0.04, 1.8, -pan); }, // what they play at the card table
      quiet_ship(p, at, f, pan) { glass(p, at, f, 0.085, 5.5, pan); }, // the glass, and no piano after it
      still_burning(p, at, f, pan) { reed(p, at, f / 2, 0.15, 4, pan); }, // the squeezebox
      fracture(p, at, f, pan, i) { if (i % 2) pluck(p, at, f / 2, 0.14, 2.6, 0.7); else keys(p, at, f / 2, 0.08, 4, -0.7); }, // two players, one at each end of the ship
      long_dark(p, at, f, pan) { tone(p, at, f / 2, 0.085, 0.12, 2.6, { type: "triangle", cut: 1300, hold: 0.5, pan }); }, // somebody humming it
      way_back(p, at, f, pan) { glass(p, at, f, 0.055, 4.2, pan); keys(p, at + 0.03, f / 2, 0.05, 4.6, -pan); } // both of the ones who play it on the title
    };
    // How an emergency leans: the length of a beat, and how hard.
    const STRAIN_AT = [null, [1.08, 0.72], [0.92, 1], [0.78, 1.06]];

    const CUES = {
      theme: { level: 0.44, wet: 0.7, play(p, tint) {
        const who = THEME_WITH[tint];
        let bar = 0;
        p.every(0.6, 0, 0, at => {
          const [chord, melody] = THEME[bar % THEME.length];
          pad(p, at, chord, 0.036, 8.6);
          // Every other pass a worn piano has the tune, an octave down, and the glass only finishes it.
          const second = Math.floor(bar / THEME.length) % 2 === 1;
          melody.forEach(([when, f], i) => {
            const then = at + when + between(-0.04, 0.04), pan = between(-0.35, 0.35);
            if (who) { who(p, then, f, pan, i); return; }
            if (second) keys(p, then, f / 2, 0.06, 4.6, pan);
            if (!second || i === melody.length - 1) glass(p, then, f, second ? 0.045 : 0.08, 4.2, pan);
          });
          bar++;
          // After each pass it leaves the room to the hull for a while.
          return bar % THEME.length === 0 ? 24 : 8.6;
        });
      } },
      close: { level: 0.72, wet: 0.4, play(p, tint) {
        const who = CLOSE_WITH[tint] || CLOSE_WITH.amara, beat = who.beat;
        const lead = VOICES[who.lead], up = Math.pow(2, who.step / 12), loud = who.lead === "keys" ? 0.055 : 0.062;
        let bar = 0;
        p.every(1.2, 0, 0, at => {
          const [chord, melody] = CLOSE[bar % CLOSE.length];
          const [root, ...upper] = chord.map(f => f * up);
          // A slow double pulse under everything, like something heard with an ear against it.
          for (const b of who.even ? [0, 1, 2, 3] : [0, 2]) {
            const g = who.heart * (b % 2 ? 0.55 : 1);
            tone(p, at + b * beat, root, 0.085 * g, 0.03, 1.5, { cut: 400 });
            tone(p, at + b * beat, root * 2, 0.04 * g, 0.03, 1.1, { cut: 500 });
            if (!who.even) tone(p, at + (b + 0.32) * beat, root, 0.045 * g, 0.03, 0.9, { cut: 400 });
          }
          upper.forEach((f, i) => keys(p, at + i * between(0.018, 0.05), f, 0.06, 4.4, i * 0.24 - 0.36));
          if (bar % 2) upper.slice(1).forEach((f, i) => keys(p, at + 2.5 * beat + i * 0.03, f, 0.03, 2.6, i * 0.24 - 0.24));
          // The first four bars are chords only; the tune comes in once you have stayed.
          if (bar >= 4) for (const [when, f] of melody) {
            const then = at + (when + (who.late || 0)) * beat + between(0, 0.05), pan = between(-0.2, 0.3);
            lead(p, then, f * up, loud, 3.4, pan);
            if (who.under) keys(p, then + 0.06, f * up / 2, 0.04, 3.4, -pan);
          }
          bar++;
          return 4 * beat;
        });
      } },
      // Three beats and a swing: a tune for a table, played by whoever is nearest.
      company: { level: 0.68, wet: 0.3, play(p) {
        const beat = 0.62;
        let bar = 0;
        p.every(1, 0, 0, at => {
          const n = bar % COMPANY.length, [chord, melody] = COMPANY[n], pass = Math.floor(bar / COMPANY.length);
          const [root, ...upper] = chord;
          pluck(p, at, root * 2, 0.11, 1.3, -0.1);
          for (const b of [1, 2]) upper.forEach((f, i) => pluck(p, at + b * beat + i * 0.018, f, b === 1 ? 0.045 : 0.032, 0.6, i * 0.3 - 0.45));
          // The first four bars are somebody finding the chords.
          if (bar >= 4) for (const [when, f] of melody) (pass % 2 ? pluck : keys)(p, at + when * beat + between(0, 0.03), f, 0.075, 1.5, between(0, 0.3));
          bar++;
          return bar % COMPANY.length === 0 ? 3 * beat + 16 : 3 * beat;
        });
      } },
      // A very long way across. Most of it is the space between the notes.
      far: { level: 0.33, small: 0.7, wet: 0.95, play(p) {
        let bar = 0;
        p.every(1.4, 0, 0, at => {
          const [chord, melody] = FAR[bar % FAR.length];
          pad(p, at, chord, 0.034, 10);
          for (const [when, f] of melody) {
            const pan = between(-0.6, 0.6);
            glass(p, at + when, f, 0.075, 5, pan);
            glass(p, at + when + 0.9, f, 0.026, 4, -pan);
          }
          bar++;
          return bar % FAR.length === 0 ? 24 : 10.4;
        });
      } },
      play: { level: 1.1, wet: 0.35, play(p) {
        const beat = 0.5;
        let bar = 0;
        p.every(0.8, 0, 0, at => {
          const [root, pair, line] = PLAY[bar % PLAY.length], pass = Math.floor(bar / PLAY.length);
          pluck(p, at, root * 2, 0.1, 0.5, -0.2);
          pluck(p, at + 2 * beat, root * 3, 0.07, 0.4, -0.2);
          for (const b of [1, 3]) pair.forEach((f, i) => pluck(p, at + b * beat, f, 0.035, 0.22, 0.2 + i * 0.25));
          // Nobody says anything the first time round.
          if (pass || bar >= 4) for (const [when, f] of line) {
            if (pass % 2) glass(p, at + when * beat, f, 0.045, 0.7, 0.25);
            else tone(p, at + when * beat, f / 2, 0.075, 0.03, 0.24, { type: "triangle", cut: 1300, hold: 0.09, pan: 0.1 });
          }
          bar++;
          return bar % PLAY.length === 0 ? 4 * beat + (pass % 2 ? 14 : 2) : 4 * beat;
        });
      } },
      past: { level: 0.8, wet: 0.45, play(p, tint) {
        const who = PAST_WITH[tint] || PAST_WITH.coat, up = Math.pow(2, who.step / 12), lead = VOICES[who.lead];
        let bar = 0;
        p.every(1, 0, 0, at => {
          const [[root, ...upper], melody] = PAST[bar % PAST.length];
          tone(p, at, root * up * 2, 0.06, 0.02, 3 * who.beat, { type: "triangle", cut: 500 });
          pad(p, at, upper.map(f => f * up), 0.018, 4 * who.beat);
          who.under(p, at, who.beat);
          // It is a while before anybody says who they were.
          if (bar >= 2) for (const [when, f] of melody) lead(p, at + when * who.beat + between(0, 0.03), f * up, who.loud, 2.2, between(-0.15, 0.25));
          bar++;
          return bar % PAST.length === 0 ? 4 * who.beat + 14 : 4 * who.beat;
        });
      } },
      // A pulse that will not settle, and two notes too close together.
      strain: { level: 0.9, wet: 0.5, play(p) {
        let bar = 0, slowing = 0;
        p.every(0.5, 0, 0, at => {
          // It's over: the same pulse, slower each time, and then not.
          if (!p.heat) {
            const gaps = [1.05, 1.15, 1.3, 1.5, 1.8];
            if (slowing >= gaps.length) { p.over = true; return 60; }
            tone(p, at, N.D2, 0.06 - slowing * 0.008, 0.012, 0.9, { type: "triangle", cut: 480 });
            tone(p, at, N.D3, 0.03 - slowing * 0.004, 0.012, 0.6, { type: "triangle", cut: 600 });
            return gaps[slowing++];
          }
          slowing = 0;
          const [beat, hard] = STRAIN_AT[p.heat], [leans, swell, line] = STRAIN[bar % STRAIN.length], lean = leans * hard;
          for (let b = 0; b < 6; b++) {
            const g = 0.075 * lean * (b % 3 ? 0.55 : 1);
            tone(p, at + b * beat, N.D2, g, 0.012, 0.75, { type: "triangle", cut: 520 });
            tone(p, at + b * beat, N.D3, g * 0.5, 0.012, 0.5, { type: "triangle", cut: 700 });
            if (p.heat > 1 && lean > 0.8 || p.heat > 2) tone(p, at + (b + 0.5) * beat, N.D2, g * 0.4, 0.012, 0.4, { type: "triangle", cut: 420 });
          }
          pad(p, at, swell.map(f => f * 2), 0.02 * lean, 6 * beat);
          if (p.heat > 1) for (const [when, f] of line) tone(p, at + when * beat, f, 0.05 * lean, 0.25, 2.4, { type: "sawtooth", cut: 900, hold: 0.8, pan: between(-0.3, 0.3) });
          bar++;
          return bar % STRAIN.length === 0 && p.heat < 3 ? 6 * beat + 7 : 6 * beat;
        });
      } },
      // One pass, about eighteen seconds: the figure, unfinished, over a floor that drops away.
      loss: { level: 0.62, wet: 0.65, once: 19, play(p) {
        let done = false;
        p.every(0.15, 1e9, 1e9, at => {
          if (done) return 1e9;
          done = true;
          pad(p, at, [N.D1 * 2, N.A2, N.D3, N.F3], 0.05, 9);
          tone(p, at, N.D2, 0.09, 0.05, 6, { cut: 300, glide: 0.94, glideTime: 6 });
          glass(p, at + 2.2, N.A4, 0.1, 5, -0.15);
          glass(p, at + 4.6, N.D5, 0.085, 6, 0.15);
          pad(p, at + 8, [N.Bb1, N.F2, N.D3], 0.036, 7);
          return 1e9;
        });
      } }
    };

    // ---------- Touches ----------
    // One short sound each, for something the text has just named. [seconds, wet, level, play(part, at)].
    const strike = (p, at, gain, pitch, pan) => {
      knock(p, at, gain, pitch, pan);
      ticks(p, at, 1, 0.1, pitch * 4, gain * 0.25, pan);
    };
    const adjust = (p, at) => { // an attitude jet, a long way round the ring
      puff(p, at, "bandpass", 640, 0.8, 0.16, 0.03, 0.3, { glide: 0.6, pan: -0.5 });
      knock(p, at + 0.03, 0.09, 132, -0.5);
    };
    const slide = (p, at, from, to, length, rise) => {
      for (const [ratio, level] of [[1, 1], [2.01, 0.5], [3.02, 0.22]]) {
        tone(p, at, from * ratio, 0.075 * level, rise ? length * 0.7 : 0.4, length * (rise ? 0.8 : 1.6), { type: "triangle", cut: 900, glide: to / from, glideTime: length });
      }
      puff(p, at, "bandpass", rise ? 380 : 620, 0.7, 0.14, rise ? length * 0.8 : 0.3, length, { glide: rise ? 1.7 : 0.35 });
    };
    const TOUCHES = {
      hull: [4, 0.8, 0.38, (p, at) => { for (const [t, g] of [[0, 0.2], [0.9, 0.15], [1.8, 0.19]]) strike(p, at + t, g, 176, 0.5); }],
      twoknocks: [3, 0.8, 0.38, (p, at) => { for (const [t, g] of [[0, 0.2], [0.9, 0.17]]) strike(p, at + t, g, 176, 0.5); }], // the page has counted them
      catch: [7, 0.8, 0.3, (p, at) => {
        for (const [f, g, pan] of [[410, 0.045, -0.4], [617, 0.03, 0.4], [1236, 0.012, 0.1]]) tone(p, at, f, g, 1.6, 3, { glide: 1.12, glideTime: 3.4, pan });
        strike(p, at + 3.6, 0.2, 104, 0);
        puff(p, at + 3.9, "bandpass", 1900, 0.7, 0.07, 0.06, 1.8, { glide: 0.5 });
      }],
      burn: [9, 0.5, 0.46, (p, at) => {
        puff(p, at, "bandpass", 210, 0.5, 0.3, 1.6, 6, { glide: 0.8 });
        puff(p, at, "bandpass", 520, 0.6, 0.13, 2, 5.4, { glide: 0.7, pan: 0.2 });
        tone(p, at, 58, 0.09, 1.4, 5.5, { type: "sawtooth", cut: 300, hold: 1.5 });
        ticks(p, at + 1.4, 14, 0.2, 620, 0.035, -0.4);
      }],
      complain: [6, 0.9, 0.38, (p, at) => { groan(p, at, 0.14, -0.3); groan(p, at + 0.9, 0.11, 0.4); strike(p, at + 2.7, 0.15, 120, 0.1); }],
      fourfour: [6, 0.7, 0.56, (p, at) => { for (let i = 0; i < 8; i++) adjust(p, at + i * 0.46 + (i > 3 ? 1.3 : 0)); }],
      four: [4, 0.7, 0.56, (p, at) => { for (let i = 0; i < 4; i++) adjust(p, at + i * 0.5); }],
      switches: [7, 0.7, 0.5, (p, at) => {
        for (let i = 0; i < 7; i++) {
          strike(p, at + i * 0.8, 0.075 * (1 - i * 0.07), 330, -0.8 + i * 0.26);
          tone(p, at + i * 0.8, 240, 0.02, 0.01, 0.6, { glide: 0.6, pan: -0.8 + i * 0.26 });
        }
      }],
      click: [2, 0.2, 2.8, (p, at) => {
        ticks(p, at, 1, 0.1, 1500, 0.11, 0.1);
        puff(p, at + 0.02, "bandpass", 2300, 0.7, 0.07, 0.01, 1.1, { pan: 0.1 });
      }],
      brush: [6, 0.3, 4, (p, at) => { for (const t of [0, 0.7, 1.5, 2.9, 3.6]) puff(p, at + t, "bandpass", between(1500, 1900), 1.3, 0.09, 0.16, 0.34, { glide: 1.3, pan: -0.2 }); }],
      scrape: [6, 0.8, 1.4, (p, at) => {
        for (const t of [0, 2.7]) {
          puff(p, at + t, "bandpass", 1150, 3, 0.18, 0.5, 0.6, { glide: 1.25, pan: 0.4 });
          tone(p, at + t, 226, 0.03, 0.4, 0.6, { type: "sawtooth", cut: 800, glide: 1.1, pan: 0.4 });
        }
      }],
      pump: [9, 0.5, 0.6, (p, at) => {
        for (let i = 0; i < 10; i++) {
          tone(p, at + i * 0.72, i % 2 ? 147 : 131, 0.07, 0.12, 0.5, { type: "triangle", cut: 620, hold: 0.2 });
          puff(p, at + i * 0.72, "bandpass", 620, 1.2, 0.22, 0.14, 0.4, { pan: 0.2 });
        }
      }],
      // A tick. Then two together. Then a gap, and a tick.
      pipe: [5, 0.6, 0.36, (p, at) => { for (const t of [0, 1, 1.22, 3]) strike(p, at + t, 0.09, 540, 0.15); }],
      callsign: [6, 0.6, 0.68, (p, at) => {
        puff(p, at, "bandpass", 2200, 0.7, 0.06, 0.5, 4.6, {});
        [N.E5, N.D5, N.A4].forEach((f, i) => tone(p, at + 0.9 + i * 0.62, f, 0.03, 0.03, 0.4, { hold: 0.34, pan: 0.1 }));
      }],
      // A preamble, the name, and the gap where an answer would go. Then the preamble again.
      designator: [10, 0.4, 1.5, (p, at) => {
        for (const t of [0, 5.4]) {
          tone(p, at + t, 880, 0.028, 0.02, 0.1, { hold: 0.7, pan: 0.2 });
          if (t === 0) [N.G5, N.D5, N.G5, N.C5].forEach((f, i) => tone(p, at + 1.1 + i * 0.3, f, 0.026, 0.01, 0.1, { hold: 0.18, pan: 0.2 }));
        }
        puff(p, at, "bandpass", 2300, 0.7, 0.04, 0.4, 8, {});
      }],
      three: [5, 0.7, 0.34, (p, at) => { for (const t of [0, 0.62, 1.24, 2.9]) strike(p, at + t, 0.19, 158, 0); }],
      count: [16, 0.7, 0.34, (p, at, count) => {
        // One for each of you, evenly. Then once more.
        for (let i = 0; i <= count; i++) strike(p, at + i * 1.05 + (i === count ? 1.9 : 0), 0.17, 158, 0);
      }],
      // A loudspeaker through a hull: the length of the words, and none of the words.
      beacon: [9, 0.9, 0.7, (p, at) => {
        const say = [[0, 0.3, 1.1], [0.36, 0.42, 1], [1.3, 0.16, 0.95], [1.5, 0.3, 1.12], [1.84, 0.2, 1], [2.2, 0.14, 0.95], [2.38, 0.26, 1.08], [2.68, 0.36, 0.86]];
        for (const start of [0, 4.2]) for (const [t, length, pitch] of say) {
          for (const [formant, level] of [[520, 0.07], [1150, 0.045]]) {
            tone(p, at + start + t, 118 * pitch, level, 0.03, 0.12, { type: "sawtooth", cut: formant, hold: length * 0.7, glide: 0.95, glideTime: length });
            puff(p, at + start + t, "bandpass", formant, 5, level * 0.5, 0.02, length, {});
          }
        }
      }],
      lock: [5, 0.6, 0.5, (p, at) => {
        strike(p, at, 0.17, 112, -0.2);
        puff(p, at + 0.3, "bandpass", 2400, 0.7, 0.09, 0.15, 2.6, { glide: 0.45, pan: 0.2 });
        strike(p, at + 2.9, 0.12, 140, 0.2);
      }],
      winddown: [8, 0.6, 0.55, (p, at) => { slide(p, at, 193, 48, 5.5, false); }],
      windup: [10, 0.6, 0.48, (p, at) => {
        slide(p, at, 48, 144, 5, true);
        // Everything that nobody tied down, all along the ship.
        for (let i = 0; i < 16; i++) {
          const t = at + 4.6 + between(0, 1) * between(0, 4), pan = between(-0.9, 0.9);
          if (i % 3) strike(p, t, between(0.03, 0.09), between(180, 420), pan);
          else glass(p, t, between(1300, 2300), between(0.01, 0.02), 0.6, pan);
        }
      }],
      lampout: [3, 0.3, 1.4, (p, at) => {
        ticks(p, at, 1, 0.1, 1200, 0.12, 0.2);
        tone(p, at + 0.02, 780, 0.05, 0.01, 1.1, { glide: 0.2, glideTime: 0.8, pan: 0.2 });
      }],
      printer: [5, 0.3, 3.6, (p, at) => {
        for (let i = 0; i < 9; i++) {
          puff(p, at + i * 0.42, "bandpass", 1500, 1.6, 0.08, 0.02, 0.26, { pan: 0.35 });
          tone(p, at + i * 0.42, i % 3 ? 392 : 349, 0.014, 0.01, 0.12, { type: "sawtooth", cut: 1400, hold: 0.14, pan: 0.35 });
        }
      }],
      door: [3, 0.4, 1.1, (p, at) => {
        for (const t of [0, 0.3, 0.62]) {
          tone(p, at + t, 210, 0.13, 0.003, 0.16, { glide: 0.75 });
          puff(p, at + t, "bandpass", 760, 0.8, 0.4, 0.002, 0.09, {});
        }
      }],
      bump: [2, 0.1, 1.1, (p, at) => {
        tone(p, at, 170, 0.16, 0.004, 0.24, { glide: 0.6 });
        puff(p, at, "bandpass", 760, 0.7, 0.4, 0.004, 0.14, {});
      }],
      plate: [3, 0.6, 0.4, (p, at) => { strike(p, at, 0.14, 236, -0.3); strike(p, at + 0.21, 0.09, 262, -0.25); strike(p, at + 1.4, 0.05, 236, -0.3); }],
      lampon: [4, 0.3, 0.5, (p, at) => {
        ticks(p, at, 1, 0.1, 1100, 0.12, 0);
        for (const [f, g] of [[240, 0.05], [480, 0.03], [963, 0.016]]) tone(p, at + 0.15, f, g, 0.6, 1.6, { hold: 1, pan: 0.05 });
      }],
      filling: [9, 0.7, 0.65, (p, at) => {
        for (const [t, g] of [[0, 0.3], [0.5, 0.2], [1.3, 0.35]]) { puff(p, at + t, "bandpass", 310, 1.4, g, 0.03, 0.4, { glide: 0.6 }); knock(p, at + t, g * 0.25, 150, 0.2); }
        puff(p, at + 1.9, "bandpass", 420, 0.9, 0.3, 0.8, 4, { glide: 2.6 });
        puff(p, at + 3, "bandpass", 1700, 0.6, 0.12, 1.6, 3.6, { pan: 0.2 });
      }],
      bigkettle: [9, 0.7, 0.5, (p, at) => {
        puff(p, at, "bandpass", 330, 0.7, 0.35, 1.8, 4, { glide: 1.7 });
        for (let i = 0; i < 26; i++) tone(p, at + 0.5 + i * 0.2 + between(0, 0.12), between(260, 620), 0.055 * Math.min(1, i / 8), 0.01, 0.16, { glide: 1.7, glideTime: 0.12, pan: between(-0.6, 0.6) });
      }],
      // Nineteen meters of table.
      forks: [8, 0.7, 1.7, (p, at) => {
        for (const [t, f, pan] of [[0, 1720, 0.6], [1.1, 1960, -0.6], [1.9, 1650, 0.6], [3.6, 2080, -0.6], [3.9, 1780, 0.6], [5.7, 1900, 0.6]]) { ticks(p, at + t, 1, 0.1, f, 0.06, pan); tone(p, at + t, f, 0.03, 0.002, 0.5, { pan }); }
      }],
      lathe: [9, 0.5, 0.6, (p, at) => {
        slide(p, at, 70, 140, 1.6, true);
        for (const t of [2.2, 4.3, 6.2]) {
          tone(p, at + t, 610, 0.05, 0.2, 0.5, { type: "sawtooth", cut: 1600, hold: 1, glide: 1.06, glideTime: 1.4, pan: 0.2 });
          puff(p, at + t, "bandpass", 2300, 1.4, 0.12, 0.2, 1.4, { pan: 0.2 });
        }
      }],
      musicbox: [9, 0.4, 0.8, (p, at) => {
        [[0, 1175], [0.4, 1319], [0.8, 1397], [1.2, 1245], [2, 1175], [2.4, 1109], [2.8, 1319], [3.7, 1245], [4.7, 1175], [6, 1109]].forEach(([t, f]) => glass(p, at + t, f, 0.06, 1.1, 0.2));
      }],
      // He gets the middle part wrong every time, and goes back for it.
      waltz: [16, 0.3, 0.55, (p, at) => {
        [[0, 196, 1.1], [1.5, 247, 0.4], [2, 294, 0.9], [3, 294, 0.4], [3.5, 262, 0.4], [4, 247, 0.9], [5, 262, 0.4], [5.5, 277, 1],
          [7.6, 247, 0.4], [8.1, 262, 0.4], [8.6, 277, 1], [10.6, 247, 0.4], [11.1, 262, 0.4], [11.6, 294, 1.8]].forEach(([t, f, hold]) => {
          tone(p, at + t, f, 0.09, 0.08, 0.35, { type: "triangle", cut: 900, hold: hold * 0.8, pan: -0.15 });
          tone(p, at + t, f * 2, 0.025, 0.08, 0.3, { hold: hold * 0.7, pan: -0.15 });
        });
      }],
      tray: [4, 0.6, 0.35, (p, at) => {
        strike(p, at, 0.16, 390, 0);
        for (let i = 0; i < 9; i++) { const t = 0.12 + 1.5 * (1 - Math.pow(0.78, i)); ticks(p, at + t, 1, 0.1, 1500 + (i % 2) * 260, 0.13 * Math.pow(0.86, i), 0.1); }
      }],
      // The end of the film going round and round.
      reelend: [10, 0.35, 2.2, (p, at) => {
        for (let i = 0; i < 22; i++) puff(p, at + i * 0.42, "bandpass", 1500, 1, 0.6 * between(0.8, 1.1) * (i > 17 ? (22 - i) / 5 : 1), 0.003, 0.07, { glide: 0.6, pan: 0.35 });
      }],
      // Somebody outside, waiting for a turn. It's the tune from the card table.
      whistle: [7, 0.8, 0.45, (p, at) => {
        [[0, 880, 0.5], [0.62, 1175, 0.5], [1.24, 1319, 0.35], [1.65, 1397, 0.8], [3.1, 1047, 1], [4.4, 880, 1.2]].forEach(([t, f, hold]) => {
          tone(p, at + t, f * 0.97, 0.06, 0.05, 0.2, { hold: hold * 0.8, glide: 1.03, glideTime: 0.09, pan: 0.5 });
          puff(p, at + t, "bandpass", f, 8, 0.05, 0.04, hold, { pan: 0.5 });
        });
      }],
      // You are first in the queue: something cheerful, on a very small speaker, that has been going since the first night.
      holding: [9, 0.35, 1.2, (p, at) => {
        [[0, 659], [0.3, 784], [0.6, 880], [1.2, 784], [1.8, 659], [2.1, 587], [2.4, 523], [3.6, 587], [3.9, 659], [4.2, 784], [4.8, 659], [5.4, 587]].forEach(([t, f]) => tone(p, at + t, f, 0.05, 0.008, 0.45, { type: "square", cut: 1900, pan: -0.25 }));
      }],
      bunch: [3, 0.25, 1.6, (p, at) => { for (const [t, f] of [[0, 2300], [0.09, 2750], [0.21, 2050], [0.34, 2900], [0.72, 2400], [0.8, 2650]]) ticks(p, at + t, 1, 0.1, f, 0.09, 0.2); }],
      clank: [4, 0.7, 0.32, (p, at) => { strike(p, at, 0.15, 470, -0.2); strike(p, at + 0.42, 0.06, 510, -0.2); }],
      // Off the galley timer, and onto a folded cloth.
      bell: [5, 0.5, 0.55, (p, at) => { glass(p, at, 1568, 0.09, 2.6, 0.1); glass(p, at + 0.012, 2093, 0.03, 1.6, 0.1); }],
      bellfall: [8, 0.8, 0.55, (p, at) => {
        [0, 0.35, 0.62, 1.05, 1.32, 1.8, 2.3, 2.95, 3.8].forEach((t, i) => glass(p, at + t, 1568 * (1 - i * 0.022), 0.1 * Math.pow(0.8, i), 1.4, i % 2 ? 0.4 : -0.4));
      }],
      // Shut, and open. Shut, and open.
      hatch: [7, 0.6, 0.42, (p, at) => {
        for (const [t, pitch] of [[0, 150], [1.5, 196], [3.3, 150], [4.8, 196]]) {
          puff(p, at + t, "bandpass", 900, 1.2, 0.07, 0.3, 0.4, { glide: pitch < 170 ? 0.6 : 1.5 });
          strike(p, at + t + 0.55, 0.13, pitch, 0);
        }
      }],
      // Nine doors, three in the morning, and only you know that it isn't real.
      drill: [7, 0.7, 0.45, (p, at) => { for (let i = 0; i < 5; i++) for (const [t, f] of [[0, 520], [0.45, 415]]) tone(p, at + i * 1.1 + t, f, 0.1, 0.02, 0.2, { type: "sawtooth", cut: 1500, hold: 0.3 }); }],
      oneknock: [4, 0.7, 0.35, (p, at) => strike(p, at + 0.4, 0.2, 230, 0)],
      // It has forty on it. You hear the first dozen.
      seconds: [13, 0.35, 1.5, (p, at) => { for (let i = 0; i < 12; i++) { ticks(p, at + i, 1, 0.1, i % 2 ? 1150 : 1400, 0.15, 0.3); tone(p, at + i, i % 2 ? 290 : 350, 0.03, 0.002, 0.08, { pan: 0.3 }); } }],
      howl: [10, 0.7, 0.8, (p, at) => {
        for (const [t, f, glide, pan] of [[0, 420, 1.7, -0.4], [2.6, 560, 0.7, 0.4], [5, 390, 1.5, 0]]) {
          puff(p, at + t, "bandpass", f, 7, 0.5, 1.5, 3.4, { glide, pan });
          puff(p, at + t + 0.3, "bandpass", f * 2.1, 9, 0.2, 1.6, 2.8, { glide, pan: -pan });
        }
      }],
      // The number three, from the terminal, leaving on time.
      bus: [8, 0.2, 0.5, (p, at) => {
        puff(p, at, "bandpass", 1500, 0.8, 0.12, 0.03, 0.6, { glide: 0.5, pan: 0.4 });
        for (const [ratio, level] of [[1, 1], [2, 0.6], [3.02, 0.35]]) {
          tone(p, at + 0.7, 78 * ratio, 0.09 * level, 0.8, 2, { type: "sawtooth", cut: 700, hold: 1.4, glide: 1.65, glideTime: 2.4 });
          tone(p, at + 3.5, 92 * ratio, 0.08 * level, 0.4, 3, { type: "sawtooth", cut: 700, hold: 1.2, glide: 1.4, glideTime: 2.4 });
        }
      }],
      ice: [10, 0.7, 0.5, (p, at) => {
        ticks(p, at, 5, 0.42, 1500, 0.1, -0.3);
        for (const t of [2.4, 3.7]) { puff(p, at + t, "bandpass", 1900, 0.8, 0.4, 0.002, 0.14, { pan: 0.2 }); strike(p, at + t, 0.1, 330, 0.2); }
        for (const [t, f] of [[5.4, 940], [6.6, 1010], [7.5, 900], [8.2, 980]]) tone(p, at + t, f, 0.07, 0.003, 0.16, { glide: 1.35, glideTime: 0.07, pan: 0.1 });
      }],
      // The collar closes without a bang.
      kiss: [4, 0.5, 0.6, (p, at) => {
        strike(p, at, 0.1, 290, 0);
        puff(p, at + 0.12, "bandpass", 1700, 0.7, 0.11, 0.1, 1.4, { glide: 0.5 });
      }],
      taps: [5, 0.3, 0.4, (p, at) => { for (let i = 0; i < 8; i++) strike(p, at + i * 0.4 + (i > 3 ? 1 : 0), 0.13, 420, 0.2); }],
      // Fasteners landing on a deck, each when it feels like it.
      spoons: [8, 0.7, 1.1, (p, at) => {
        for (const [t, f] of [[0, 1180], [1.7, 1320], [2.9, 1050], [4.6, 1240]]) {
          let when = at + t, gap = 0.2;
          for (let i = 0; i < 5; i++) { glass(p, when, f * between(0.98, 1.02), 0.06 * Math.pow(0.6, i), 0.35, 0.3); when += gap; gap *= 0.66; }
        }
      }],
      // Two pumps not quite in step, coming together.
      pumps: [10, 0.5, 1, (p, at) => {
        for (let t = 0, i = 0; t < 8.5; t += 0.46, i++) tone(p, at + t, 74, 0.09 + i * 0.002, 0.03, 0.34, { type: "sawtooth", cut: 620, pan: -0.3 });
        for (let t = 0.22, i = 0; t < 8.5; t += 0.445, i++) tone(p, at + t, 79, 0.09 + i * 0.002, 0.03, 0.34, { type: "sawtooth", cut: 620, pan: 0.3 });
      }],
      // Hers, and she stops it without looking.
      monitor: [3, 0.3, 1.1, (p, at) => { for (let i = 0; i < 6; i++) tone(p, at + i * 0.24, i % 2 ? 740 : 932, 0.05, 0.006, 0.08, { type: "triangle", hold: 0.1, pan: 0.1 }); }],
      handles: [7, 0.7, 0.7, (p, at) => {
        for (const [t, pan] of [[0, -0.6], [2.1, -0.1], [4.2, 0.4]]) {
          ticks(p, at + t, 2, 0.16, 880, 0.12, pan);
          strike(p, at + t + 0.42, 0.09, 205, pan);
        }
      }],
      // Boots, there and back. The second pair is four paces behind.
      steps: [10, 0.8, 1.4, (p, at) => {
        for (let i = 0; i < 15; i++) for (const [late, g] of [[0, 0.11], [0.28, 0.05]]) {
          const when = at + i * 0.58 + late, pan = -0.8 + i * 0.11;
          tone(p, when, 118, g, 0.004, 0.13, { glide: 0.7, pan });
          puff(p, when, "bandpass", 820, 0.9, g * 3.2, 0.003, 0.07, { pan });
        }
      }],
      birthday: [6, 0.5, 0.5, (p, at) => {
        const tune = [[0, N.G4], [0.3, N.C5], [0.6, N.E5], [0.9, N.G5], [1.5, N.E5], [1.8, N.G5], [2.4, N.D5], [2.7, N.B4], [3, N.G4], [3.3, N.B4], [3.6, N.C5]];
        for (const [t, f] of tune) for (const [ratio, level] of [[1, 0.06], [2, 0.03], [0.5, 0.02]]) tone(p, at + t, f * ratio, level, 0.008, 0.18, { type: "triangle", cut: 2600, hold: t === 3.6 ? 0.8 : 0.16 });
      }],
      // The ship clearing its throat: the figure again, as cheerful as it will ever be.
      chime: [5, 0.8, 0.45, (p, at) => { [N.A4, N.D5, N.E5].forEach((f, i) => glass(p, at + i * 0.42, f, 0.08, 1.8, 0)); }],
      nibble: [5, 0.2, 1.6, (p, at) => { for (const t of [0, 0.9, 1.5, 3]) ticks(p, at + t, 6, 0.055, 2100, 0.045, 0.45); }],
      // A split in the duct. It is a G.
      note: [13, 0.8, 0.33, (p, at) => {
        tone(p, at, N.G3, 0.075, 1.6, 4, { hold: 7, pan: -0.2 });
        tone(p, at, N.G4, 0.022, 2.2, 4, { hold: 6.4, pan: -0.2 });
        puff(p, at, "bandpass", N.G4, 9, 0.5, 2, 10, { pan: -0.2 });
      }],
      pleased: [3, 0.4, 1.3, (p, at) => {
        tone(p, at, 620, 0.06, 0.02, 0.2, { type: "triangle", glide: 1.5, glideTime: 0.16 });
        tone(p, at + 0.26, 830, 0.06, 0.02, 0.35, { type: "triangle", glide: 1.2, glideTime: 0.2 });
        ticks(p, at + 0.9, 1, 0.1, 640, 0.12, 0);
      }],
      bolts: [5, 0.7, 0.33, (p, at) => { for (let i = 0; i < 4; i++) { puff(p, at + i * 0.7, "bandpass", 900, 1.6, 0.1, 0.1, 0.08, {}); strike(p, at + i * 0.7 + 0.14, 0.16, 172 - i * 6, 0); } }],
      shutter: [5, 0.5, 0.45, (p, at) => {
        for (let i = 0; i < 26; i++) ticks(p, at + i * 0.085, 1, 0.1, 520 + i * 14, 0.085, 0.2);
        strike(p, at + 2.35, 0.14, 230, 0.2);
        glass(p, at + 3.1, 1760, 0.05, 1.4, 0.3); // the small brass bell
      }],
      till: [7, 0.3, 0.6, (p, at) => {
        strike(p, at, 0.1, 340, 0.1);
        glass(p, at + 0.05, 1480, 0.05, 0.9, 0.1);
        for (let i = 0; i < 40; i++) ticks(p, at + 1 + i * 0.12, 1, 0.1, 1250, 0.05, 0.1);
      }],
      // One of its six wheels does not touch the floor.
      cleaner: [8, 0.7, 0.5, (p, at) => {
        for (const [t, length, pan] of [[0, 2.6, -0.5], [4.2, 2.2, 0.2]]) {
          tone(p, at + t, 233, 0.035, 0.12, 0.2, { type: "sawtooth", cut: 900, hold: length, glide: 1.06, glideTime: length, pan });
          puff(p, at + t, "bandpass", 1300, 1.4, 0.09, 0.3, length * 1.6, { pan });
          ticks(p, at + t, Math.round(length / 0.21), 0.21, 760, 0.05, pan);
          strike(p, at + t + length + 0.15, 0.11, 215, pan);
        }
      }],
      piece: [2, 0.3, 0.9, (p, at) => {
        puff(p, at, "bandpass", 1500, 1.4, 0.05, 0.12, 0.2, { pan: -0.1 });
        ticks(p, at + 0.42, 1, 0.1, 980, 0.2, 0.1);
      }],
      slide: [3, 0.2, 2.8, (p, at) => {
        for (const t of [0, 0.75]) puff(p, at + t, "bandpass", 1250, 1.2, 0.13, 0.12, 0.42, { glide: 1.15, pan: t - 0.3 });
        ticks(p, at + 1.25, 1, 0.1, 760, 0.12, 0.4);
      }],
      arm: [6, 0.3, 0.8, (p, at) => {
        tone(p, at, 185, 0.05, 0.2, 0.25, { type: "triangle", cut: 1100, hold: 1.5, glide: 1.2, glideTime: 1.4, pan: -0.4 });
        ticks(p, at + 1.8, 1, 0.1, 700, 0.12, 0.1);
        for (const t of [2.4, 3, 3.6]) puff(p, at + t, "bandpass", 1700, 1.2, 0.07, 0.18, 0.3, { pan: 0.2 });
        glass(p, at + 4.4, 1900, 0.03, 0.4, 0.25); // a cup, put down in front of you
      }],
      // Holding on to each other, to keep the middle warm.
      bees: [10, 0.3, 0.9, (p, at) => {
        for (const [f, pan, late] of [[228, -0.3, 0], [241, 0.25, 0.3], [219, 0, 0.7], [252, 0.4, 1.1], [235, -0.5, 1.6]]) {
          tone(p, at + late, f, 0.02, 1.5, 3, { type: "sawtooth", cut: 1500, hold: 4.6 - late, glide: between(0.95, 1.06), glideTime: 6, pan });
        }
        puff(p, at, "bandpass", 480, 5, 0.2, 2.4, 6.5, {});
        ticks(p, at + 1, 30, 0.2, 1900, 0.012, 0.1);
      }],
      page: [9, 0.4, 1.2, (p, at) => {
        for (const start of [0, 5]) for (let i = 0; i < 22; i++) tone(p, at + start + i * 0.085, (i * 7 + (i >> 2)) % 3 ? 1180 : 885, 0.022, 0.004, 0.03, { hold: 0.05, pan: 0.2 });
      }],
      allwell: [6, 0.7, 1.1, (p, at) => {
        puff(p, at, "bandpass", 2100, 0.7, 0.06, 0.6, 4.6, {});
        [N.D5, N.D5, N.A4].forEach((f, i) => tone(p, at + 1.2 + i * 0.55, f, 0.022, 0.03, 0.3, { hold: 0.25, pan: 0.15 }));
      }],
      // All the way down the corridor, one lamp after another.
      sunset: [9, 0.9, 0.36, (p, at) => {
        for (let i = 0; i < 6; i++) ticks(p, at + i * 0.22, 1, 0.1, 560, 0.09, -0.75 + i * 0.3);
        pad(p, at + 0.4, [N.G3, N.D4, N.A4], 0.028, 6.5);
      }],
      clocks: [9, 0.2, 1.7, (p, at) => { for (let i = 0; i < 8; i++) { ticks(p, at + i, 1, 0.1, 1450, 0.13, -0.5); ticks(p, at + i + 0.5, 1, 0.1, 1120, 0.13, 0.5); } }],
      // Good night, in hull code. Anybody who follows it through will find out what it says.
      jam: [16, 0.7, 0.25, (p, at) => {
        let when = at;
        for (const mark of ".. / ... - . .- .-.. / - .... . / .--- .- --") {
          if (mark === " ") when += 0.26;
          else if (mark === "/") when += 0.3;
          else { strike(p, when, 0.13, 510, -0.2); if (mark === "-") tone(p, when, 1020, 0.03, 0.01, 0.12, { hold: 0.22, pan: -0.2 }); when += mark === "-" ? 0.42 : 0.17; }
        }
      }],
      spoon: [3, 0.5, 0.8, (p, at) => {
        let when = at, gap = 0.24;
        for (let i = 0; i < 9; i++) { glass(p, when, 1520 * between(0.94, 1.06), 0.1 * Math.pow(0.74, i), 0.4, 0.2); when += gap; gap *= 0.74; }
      }],
      bang: [3, 0.8, 0.28, (p, at) => { strike(p, at, 0.25, 128, 0.5); strike(p, at + 0.16, 0.1, 150, 0.5); }],
      powerdip: [5, 0.5, 0.5, (p, at) => {
        slide(p, at, 220, 96, 0.9, false);
        strike(p, at + 1.3, 0.14, 168, 0.1);
      }],
      // On watch. She didn't know that she did it.
      pencil: [9, 0.4, 1.1, (p, at) => { for (const t of [0, 2.2, 3.9, 6.6]) { ticks(p, at + t, 1, 0.1, 1050, 0.17, 0.2); tone(p, at + t, 330, 0.05, 0.003, 0.09, { pan: 0.2 }); } }],
      // A quarter turn, a count of nine, and shut.
      valve: [9, 0.6, 0.65, (p, at) => {
        for (const [t, glide] of [[0, 1.3], [6.4, 0.78]]) {
          tone(p, at + t, 510, 0.035, 0.1, 0.25, { type: "sawtooth", cut: 1500, hold: 0.25, glide, glideTime: 0.5, pan: -0.2 });
          strike(p, at + t + 0.62, 0.08, 240, -0.2);
        }
        puff(p, at + 0.7, "bandpass", 1900, 0.8, 0.07, 0.3, 7, { pan: 0.1 });
      }],
      // A seal that was shut already, and Elias leaning on it.
      wheel: [4, 0.6, 0.45, (p, at) => {
        tone(p, at, 190, 0.05, 0.5, 0.5, { type: "sawtooth", cut: 1300, hold: 0.7, glide: 0.88, glideTime: 1.4, pan: 0.15 });
        tone(p, at + 0.2, 612, 0.02, 0.4, 0.4, { type: "sawtooth", cut: 2100, hold: 0.6, glide: 0.93, glideTime: 1.2, pan: 0.15 });
        strike(p, at + 1.9, 0.12, 210, 0.15);
      }],
      // Two tables, two kettles, a little out of time.
      kettles: [8, 0.5, 0.6, (p, at) => {
        for (const [t, pitch, pan] of [[0, 1180, -0.35], [0.9, 1320, 0.35]]) {
          puff(p, at + t, "bandpass", 700, 0.8, 0.05, 1.6, 4.5, { pan });
          tone(p, at + t + 1.4, pitch * 0.8, 0.03, 1.2, 0.9, { hold: 2.4, glide: 1.25, glideTime: 1.6, pan });
        }
      }],
      // Wait for it to scream first.
      scream: [9, 0.6, 0.5, (p, at) => {
        for (const t of [0, 0.4, 0.9, 1.2, 1.8]) strike(p, at + t, 0.09, between(200, 260), -0.3);
        tone(p, at + 1.4, 196, 0.04, 1.2, 1.5, { type: "triangle", hold: 2, glide: 1.5, glideTime: 4 });
        tone(p, at + 2.4, 700, 0.035, 2.4, 0.5, { hold: 0.9, glide: 2.4, glideTime: 3.3, pan: 0.1 });
        puff(p, at + 5.7, "bandpass", 1500, 0.5, 0.3, 0.08, 2.8, { glide: 0.4 });
      }],
      water: [8, 0.5, 1.8, (p, at) => {
        puff(p, at, "bandpass", 1100, 1, 0.1, 0.8, 7, { pan: -0.2 });
        for (let i = 0; i < 16; i++) tone(p, at + 0.4 + i * between(0.35, 0.42), between(800, 1500), 0.035, 0.003, 0.14, { glide: 1.4, glideTime: 0.07, pan: 0.4 });
      }],
      drip: [7, 0.7, 1.6, (p, at) => {
        for (const t of [0, 1.1, 2.6, 3.4, 5.2]) tone(p, at + t, between(950, 1300), 0.05, 0.003, 0.2, { glide: 1.5, glideTime: 0.09, pan: between(-0.5, 0.5) });
      }],
      cooling: [7, 0.7, 1.1, (p, at) => {
        let gap = 0.22, when = at;
        for (let i = 0; i < 12; i++) { ticks(p, when, 1, 0.1, 1280 - i * 22, 0.1, 0.3); when += gap; gap *= 1.17; }
      }]
    };

    // ---------- The mixer ----------
    let bed = null, bedName = "", music = null, musicName = "", musicTint = "", bell = null, wear = null, loss = null, lossEnds = 0, voice = null;
    let easing = null, easingEnds = 0, hush = false, hands = null, handAt = 0; // easing: an emergency's pulse, slowing down after it
    let shot = null, shotEnds = 0, tune = false; // tune: what sounds now has a melody of its own, and the music makes room for it
    const leaving = [];

    function leave(p, constant) {
      if (!p) return;
      const c = constant || FADE;
      p.fadeTo(0, ctx.currentTime, c);
      leaving.push({ p, at: ctx.currentTime + c * 6 });
      // Someone reading fast can cross several rooms in a breath: hurry the oldest out.
      for (let i = 0; i < leaving.length - 3; i++) {
        const old = leaving[i];
        if (old.at > ctx.currentTime + 0.8) { old.p.fadeTo(0, ctx.currentTime, 0.12); old.at = ctx.currentTime + 0.8; }
      }
    }

    // Everything below a cheap little speaker's range gone, and most of what is above it. There's one of it, for every tune that wants it.
    let speaker = null;
    function smallSpeaker() {
      if (speaker) return speaker;
      const low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), loud = ctx.createGain();
      low.type = "highpass"; low.frequency.value = 480; low.Q.value = 1.5;
      high.type = "lowpass"; high.frequency.value = 2400;
      loud.gain.value = 1.05;
      low.connect(high);
      high.connect(loud);
      loud.connect(master);
      return speaker = low;
    }

    function duck() {
      const now = ctx.currentTime;
      const quiet = (loss ? 0.35 : musicName ? 0.6 : hush ? 0.55 : 1) * (voice ? 0.5 : 1);
      bedBus.gain.setTargetAtTime(quiet, now, voice ? 0.25 : 1.2);
      if (music) music.fadeTo(loss ? 0 : voice || tune ? music.level * 0.35 : music.level, now, loss ? 0.8 : voice || tune ? 0.25 : FADE);
    }

    CUES.date = { ...CUES.close, level: CUES.close.level * 0.7 }; // 3 dB under the private hours

    const mixer = {
      get bed() { return bedName; },
      get music() { return musicName; },
      get tint() { return musicTint; },
      get alarm() { return !!bell; },
      get worn() { return !!wear; },
      get touch() { return !!shot; },
      get loss() { return !!loss; },
      get heat() { return musicName === "strain" ? music.heat : 0; },
      get easing() { return !!easing; },
      get still() { return hush; },
      get voice() { return !!voice; },
      get parts() { return (bed ? 1 : 0) + (music ? 1 : 0) + (bell ? 1 : 0) + (wear ? 1 : 0) + (loss ? 1 : 0) + (shot ? 1 : 0) + (easing ? 1 : 0) + leaving.length; },
      setLevel(gain, constant) {
        master.gain.setTargetAtTime(gain, ctx.currentTime, constant || 0.25);
        voiceBus.gain.setTargetAtTime(gain ? 0.5 + 0.4 * gain : 0, ctx.currentTime, constant || 0.25); // Low still has to be understood
      },
      play(plan) {
        const now = ctx.currentTime;
        if (plan.bed !== bedName) {
          leave(bed);
          bedName = plan.bed && BEDS[plan.bed] ? plan.bed : "";
          bed = bedName ? part(BED_LEVELS[bedName], bedBus, 0.22) : null;
          if (bed) { BEDS[bedName](bed); bed.fadeTo(BED_LEVELS[bedName], now, FADE); }
        }
        hush = !!plan.hush;
        if (bed) bed.still = hush;
        if (!!plan.alarm !== !!bell) {
          if (bell) { leave(bell, 0.5); bell = null; }
          else { bell = part(1, bedBus, 0.9); alarm(bell); bell.fadeTo(1, now, 0.6); }
        }
        if (!!plan.worn !== !!wear) {
          if (wear) { leave(wear); wear = null; }
          else { wear = part(1, bedBus, 0.5); worn(wear); }
        }
        if (wear) wear.fadeTo(plan.failing ? 1.5 : 1, now, 3); // at half of what made it rattle, it does little else
        const wanted = plan.music && CUES[plan.music] ? plan.music : "", tint = wanted && plan.tint || "";
        if (wanted !== musicName || tint !== musicTint) {
          if (musicName === "strain" && !wanted) {
            leave(easing);
            easing = music;
            easing.heat = 0;
            easing.fadeTo(easing.level * 0.75, now, 3);
            easingEnds = now + 22;
          } else leave(music, 1.4);
          musicName = wanted;
          musicTint = tint;
          music = null;
          if (wanted) {
            const cue = CUES[wanted];
            music = part(tint === "speaker" && cue.small || cue.level, tint === "speaker" ? smallSpeaker() : master, tint === "speaker" ? 0.12 : cue.wet);
            cue.play(music, tint);
          }
          if (wanted && easing) { leave(easing, 0.6); easing = null; }
        }
        if (wanted === "strain") music.heat = plan.heat || 2;
        duck();
        mixer.pump(1.6);
      },
      playLoss() {
        if (loss) return;
        const cue = CUES.loss;
        if (easing) { leave(easing, 0.3); easing = null; }
        loss = part(cue.level, master, cue.wet);
        cue.play(loss);
        loss.fadeTo(cue.level, ctx.currentTime, 0.1);
        lossEnds = ctx.currentTime + cue.once;
        duck();
        mixer.pump(1.6);
      },
      // One at a time. False while another is still sounding, so the caller can hold it.
      playTouch(name, count) {
        if (shot || !TOUCHES[name]) return !TOUCHES[name];
        const [seconds, wet, level, play] = TOUCHES[name];
        shot = part(level, master, wet);
        play(shot, ctx.currentTime + 0.05, count === undefined ? 10 : count);
        shot.fadeTo(level, ctx.currentTime, 0.005);
        shotEnds = ctx.currentTime + seconds;
        if (tune = SOUND_TUNES.has(name)) duck();
        return true;
      },
      // The handle under the thumb (src/hold-it.js): one notch of its way, or the end of it. Made of the ticks and knocks that are in the rooms.
      hand(art, end) {
        const now = ctx.currentTime;
        if (now < handAt) return false;
        handAt = now + (end ? 0.16 : 0.07);
        if (!hands) { hands = part(0.5, master, 0.35); hands.fadeTo(0.5, now, 0.001); }
        const at = now + 0.01, quiet = HAND_SOUNDS[art];
        if (quiet) quiet(hands, at, end);
        else if (art === "pipe") puff(hands, at, "bandpass", end ? 620 : between(900, 1400), 1.1, end ? 0.4 : 0.2, 0.02, end ? 0.7 : 0.16, { glide: 0.7 });
        else if (end) knock(hands, at, 0.2, art === "rope" ? 150 : 196, 0);
        else if (art === "rope") ticks(hands, at, 1, 0.1, 760, 0.16, 0.1);
        else tone(hands, at, art === "wheel" ? 236 : 148, 0.07, 0.02, 0.22, { type: "sawtooth", cut: 900, glide: between(0.9, 1.1) });
        return true;
      },
      dropTouch() {
        if (!shot) return;
        leave(shot, 0.5);
        shot = null;
        if (tune) { tune = false; duck(); }
      },
      // One line at a time. The room and the music drop under it, and come back when it ends or is cut short.
      speak(buffer) {
        mixer.hush();
        const source = ctx.createBufferSource(), out = ctx.createGain();
        source.buffer = buffer;
        source.connect(out);
        out.connect(voiceBus);
        const spoken = voice = { source, out };
        source.onended = () => { out.disconnect(); if (voice === spoken) { voice = null; duck(); } };
        source.start(ctx.currentTime + 0.15);
        duck();
      },
      hush() {
        if (!voice) return;
        voice.out.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
        voice.source.stop(ctx.currentTime + 0.2);
        voice = null;
        duck();
      },
      // Leaving the run ends a loss cue early; the next screen has its own music.
      dropLoss() {
        if (!loss) return;
        leave(loss, 0.6);
        loss = null;
        duck();
      },
      // Books the next `ahead` seconds of timed sounds and clears away what has faded out.
      pump(ahead) {
        const now = ctx.currentTime, until = now + ahead;
        for (const p of [bed, bell, wear, music, easing, loss]) if (p) p.schedule(now, until);
        if (loss && now > lossEnds) { leave(loss, 0.6); loss = null; duck(); }
        if (easing && (easing.over || now > easingEnds)) { leave(easing, 1); easing = null; }
        if (shot && now > shotEnds) mixer.dropTouch();
        for (let i = leaving.length - 1; i >= 0; i--) {
          if (now >= leaving[i].at) { leaving[i].p.end(); leaving.splice(i, 1); }
        }
      }
    };
    return mixer;
  }

  return { create, beds: Object.keys(SOUND_SCENE_BEDS), cues: ["theme", "close", "date", "company", "far", "play", "past", "strain", "loss"],
    touches: [...new Set(SOUND_TOUCHES.map(([, touch]) => touch))] };
})();

// ---------- The Sound setting ----------
// A reader setting like Size and Font: per-browser localStorage, a session value that wins when storage
// throws, unknown values read "on". Never in run state, saves or exports.
const SOUND_KEY = "sunsplitter_sound_v1";
const SOUND_STEPS = ["on", "low", "off"];
const SOUND_LEVELS = { on: 1, low: 0.4, off: 0 };
const SOUND_CHIPS = {
  on: "On · the ship, and a little music",
  low: "Low · the same, further away",
  off: "Off · silent"
};
let soundSession = null;

function readSound() {
  if (soundSession) return soundSession;
  try {
    const stored = localStorage.getItem(SOUND_KEY);
    return SOUND_STEPS.includes(stored) ? stored : "on";
  } catch (e) {
    return "on";
  }
}

function syncSoundControls() {
  const sound = readSound();
  paintSetting("btn-sound", `Sound: ${sound}`);
  const chip = document.getElementById("sound-chip");
  if (chip) chip.textContent = SOUND_CHIPS[sound];
}

function setSound(step) {
  const next = SOUND_STEPS.includes(step) ? step : "on";
  soundSession = next;
  try { localStorage.setItem(SOUND_KEY, next); } catch (e) { /* storage blocked: this session only */ }
  syncSoundControls();
  shipSoundPlayer.settingChanged();
  return next;
}

function cycleSound() {
  return setSound(SOUND_STEPS[(SOUND_STEPS.indexOf(readSound()) + 1) % SOUND_STEPS.length]);
}

// ---------- The player ----------
// Browsers allow sound only after a tap or a key, so nothing is created until the first one, and
// nothing at all while the setting is off. Leaving the tab suspends the audio clock.
const SOUND_READING_PACE = 4.5; // words a second
const SOUND_NOTCH = 24; // pixels of a handle's way between two clicks of it
const SOUND_MOURNING = 3; // the scene of a death, and the two after it
const SOUND_READING_MOST = 14; // seconds, however long the page is
const SOUND_STUCK_AT = 4, SOUND_LOST_AT = 8; // ticks of half a second with the audio clock standing still
const shipSoundPlayer = (() => {
  const Context = typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null;
  let ctx = null, mixer = null, timer = null, resting = null, broken = !Context;
  let screen = "", level = "", lossWaiting = false;
  let listening = false, read = 0, touches = []; // named sounds this scene still owes
  let heldBack = false, room = "", stale = false; // heldBack: the old room goes on. room: looked into, in free time
  let pulled = 0, notches = 0; // how far the thumb has gone since the handle last made a sound
  let mourning = 0, toldNow = false; // scenes that are still quiet after a death; and that this scene's own has been told
  let clock = -1, stood = 0, rebuilt = 0, made = 0; // how many ticks the audio clock has stood still

  function wanted() { return readSound() !== "off"; }
  function hidden() { return document.visibilityState === "hidden"; }
  function currentScene() { return typeof state === "object" && state ? state.scene : ""; }

  function quietly(promise) { if (promise && typeof promise.catch === "function") promise.catch(() => {}); }

  function start() {
    if (broken || ctx) return;
    try {
      // On an iPhone: respect the silent switch and play along with the reader's own music.
      if (navigator.audioSession) navigator.audioSession.type = "ambient";
    } catch (e) { /* not supported */ }
    try {
      ctx = new Context({ latencyHint: "playback" });
      made++;
      mixer = shipSound.create(ctx, ctx.destination, (Date.now() & 0x7fffffff) | 1);
    } catch (e) {
      broken = true;
      ctx = mixer = null;
    }
  }

  // Called on a tap or a key, and whenever something that matters changed.
  function wake(fromGesture) {
    if (broken || !wanted() || hidden()) return;
    // SUN-REVIEW-SCREENS-01: silence until the player has answered the notice for adults. Scrolling it is a touch, too.
    if (!ctx && screen === "tone") return;
    if (ctx && fromGesture && stood >= SOUND_LOST_AT && rebuilt < 3) rebuild();
    if (!ctx) { if (!fromGesture) return; start(); }
    if (!ctx) return;
    if (fromGesture && timer !== null && ctx.state === "running" && stood < SOUND_STUCK_AT && level === readSound()) return;
    level = readSound();
    if (resting !== null) { clearTimeout(resting); resting = null; }
    if (ctx.state !== "running") quietly(ctx.resume());
    else if (!fromGesture) restart(); // back before it had stopped, or Safari only says that it's running
    mixer.setLevel(SOUND_LEVELS[level], 0.5);
    follow();
    if (timer === null) timer = setInterval(tick, 500);
  }

  function rest(constant) {
    if (!ctx) return;
    mixer.setLevel(0, constant);
    stood = 0;
    if (timer !== null) { clearInterval(timer); timer = null; }
    if (resting !== null) clearTimeout(resting);
    resting = setTimeout(() => { resting = null; if (ctx.state === "running") quietly(ctx.suspend()); }, constant * 5000);
  }

  // After another app or a call, Safari can say "running" while its clock stands still, and it can leave resume() unanswered.
  // Stopping it and starting it again mends the first. Only a new context mends the second, and it may only be made in a tap.
  function restart() {
    const again = () => { if (ctx && wanted() && !hidden()) quietly(ctx.resume()); };
    const stopped = ctx.suspend();
    if (stopped && typeof stopped.then === "function") stopped.then(again, again);
  }
  function rebuild() {
    const old = ctx;
    rebuilt++; stood = 0; clock = -1;
    ctx = mixer = null; level = ""; touches = []; heldBack = false;
    try { quietly(old.close()); } catch (e) { /* it's gone already */ }
    start();
  }
  function runs() {
    if (ctx.state === "running" && ctx.currentTime !== clock) { clock = ctx.currentTime; stood = rebuilt = 0; return true; }
    if (++stood % SOUND_LOST_AT === SOUND_STUCK_AT) { if (ctx.state === "running") restart(); else quietly(ctx.resume()); }
    return false;
  }

  // The answer to the last order is read on the old picture (src/turn.js). The old room goes on until it has been.
  // turnHeld: it has still to be printed, and turnBegins follows.
  function answering() { return turnOn() && (!!turnHeld || !!(turnPages && turnPages[turnAt]?.answer)); }

  function follow() {
    if (!mixer || !screen || !wanted() || hidden()) return;
    if (heldBack && (heldBack = answering())) return;
    stale = false;
    mixer.play(soundPlanForScreen(screen, currentScene(), screen === "game" ? room : "", mourning > 0 && toldNow));
  }

  // The story text that is on the screen now, replies included: all of it, or as far as "Read on" has got.
  function shownText() {
    const story = document.getElementById("story");
    if (!story || typeof story.querySelectorAll !== "function") return "";
    return Array.from(story.querySelectorAll(".scene-text > p"))
      .filter(p => !p.classList.contains("reveal-hidden")).map(p => p.textContent || "").join("\n");
  }

  function endingText() { return document.getElementById("ending-text").textContent; }

  // Finds named sounds in whatever text is new, and plays each once there has been time to read to it.
  function listen() {
    if (!listening) return;
    const text = shownText(), now = ctx.currentTime;
    if (text.length > read) {
      for (const [words, touch] of SOUND_TOUCHES) {
        const at = text.indexOf(words, Math.max(0, read - words.length));
        if (at < 0) continue;
        const before = text.slice(read, at + words.length).split(/\s+/).length;
        touches.push({ touch, count: touch === "count" ? soundKnocks(text) : undefined, due: now + Math.min(SOUND_READING_MOST, before / SOUND_READING_PACE) });
      }
      touches.sort((a, b) => a.due - b.due);
      read = text.length;
    }
    while (touches.length && now >= touches[0].due && mixer.playTouch(touches[0].touch, touches[0].count)) touches.shift();
  }

  function tick() {
    if (!mixer || !runs()) return;
    if (heldBack || stale) follow();
    listen();
    shipVoices.tick(ctx, mixer, listening ? shownText : screen === "ending" ? endingText : null, currentScene());
    // The death is told before it is scored: wait for the scene's last paragraph (paced reveal).
    if (lossWaiting && !sceneReveal) {
      lossWaiting = false;
      mixer.playLoss();
      toldNow = true;
      follow();
    }
    mixer.pump(1.6);
  }

  return {
    available: !!Context,
    wake,
    screenShown(id) {
      const answered = screen === "tone" && id !== "tone";
      screen = id;
      if (id !== "game") shipVoices.leave(mixer);
      if (answered) wake(true); // still inside the tap that answered it, which is what a browser asks for
      if (id !== "game") { lossWaiting = listening = heldBack = false; mourning = 0; room = ""; touches = []; if (mixer) { mixer.dropLoss(); mixer.dropTouch(); } }
      follow();
    },
    // `itself`: not one that only led on to another. `fresh`: walked into just now, not a resume or a redraw. Only a fresh scene owes its named sounds.
    sceneShown(deathTold, fresh, itself) {
      lossWaiting = !!deathTold && !!mixer && wanted();
      // The quiet begins where the page has said it, and it lasts for the next two scenes as well.
      if (lossWaiting) { mourning = SOUND_MOURNING; toldNow = false; }
      else if (fresh && itself && mourning) { mourning--; toldNow = true; }
      listening = !!fresh && !!mixer && wanted();
      read = 0;
      touches = [];
      if (mixer) mixer.dropTouch();
      shipVoices.leave(mixer);
      room = "";
      if (screen !== "game") lossWaiting = listening = false; // it led straight to an ending: #story still holds the scene before
      heldBack = !!fresh && screen === "game" && !!mixer && !!mixer.bed && answering();
      follow();
    },
    // A page is being turned. What it still owes is heard now or not at all: later, it would belong to other words.
    pageTurning() {
      if (!listening || !mixer || ctx.state !== "running") return;
      listen();
      const last = touches.pop();
      touches = [];
      if (last && !mixer.touch) mixer.playTouch(last.touch, last.count);
    },
    answerPrinted() { if (heldBack) follow(); },
    pageTurned() {
      if (heldBack) follow();
      if (!listening || !turnPages) return;
      // Pages that were passed over, because they have been read before, owe nothing.
      const here = turnPages[turnAt].els.filter(el => el.tagName === "P").map(el => el.textContent || "").join("\n").length;
      read = Math.max(read, shownText().length - here);
    },
    // You look into a room on the ship, or ("") you are over the whole of it again. Going out waits for the next tick, in case a scene begins there.
    roomShown(place, shut) {
      room = place ? soundRoomBed(place, shut) : "";
      stale = !place;
      if (place) follow();
    },
    // The thumb has moved the handle by `way` pixels; `end`: a line of it is done.
    handMoved(art, way, end) {
      if (!mixer || !wanted() || ctx.state !== "running") return;
      pulled += way;
      if (end) { if (mixer.hand(art, true)) { pulled = 0; notches++; } }
      else if (pulled >= SOUND_NOTCH && mixer.hand(art, false)) { pulled = 0; notches++; }
    },
    roomOpened() { if (mixer && wanted() && !hidden()) mixer.playTouch("lampon"); },
    voicesChanged() { shipVoices.leave(mixer); },
    settingChanged() {
      if (wanted()) wake(true);
      else { lossWaiting = listening = false; touches = []; shipVoices.leave(mixer); if (mixer) mixer.dropLoss(); rest(0.12); } // its clock stops: it would go on over another scene
    },
    visibilityChanged() {
      if (hidden()) rest(0.02); // a phone stops this page's clock almost at once
      else wake(false);
    },
    // For the browser checks.
    report() {
      return { context: ctx ? ctx.state : "none", bed: mixer ? mixer.bed : "", music: mixer ? mixer.music : "",
        tint: mixer ? mixer.tint : "", worn: !!(mixer && mixer.worn), touch: !!(mixer && mixer.touch), voice: !!(mixer && mixer.voice), voices: shipVoices.waiting, touches: touches.map(t => t.touch),
        heat: mixer ? mixer.heat : 0, easing: !!(mixer && mixer.easing), hush: !!(mixer && mixer.still), notches,
        alarm: !!(mixer && mixer.alarm), loss: !!(mixer && mixer.loss), lossWaiting, made, parts: mixer ? mixer.parts : 0 };
    }
  };
})();

(function wireSound() {
  if (typeof document === "undefined") return;
  whenPageReady(syncSoundControls);
  if (!shipSoundPlayer.available) return;

  onScreenChange({ after: id => shipSoundPlayer.screenShown(id) });
  const previousShowScene = showScene;
  let shown = 0;
  showScene = function(id, opts) {
    const deadBefore = state.dead.length, mine = ++shown; // one scene can lead straight on to another, in here
    const result = previousShowScene.apply(this, arguments);
    const o = opts || {};
    shipSoundPlayer.sceneShown(!o.resume && state.dead.length > deadBefore, !(o.resume || o.skipOnEnter) || !!o.firstView, shown === mine);
    return result;
  };
  const previousTurnBegins = turnBegins;
  turnBegins = function() {
    const result = previousTurnBegins.apply(this, arguments);
    shipSoundPlayer.answerPrinted();
    return result;
  };
  const previousTurnNext = turnNext;
  turnNext = function() {
    shipSoundPlayer.pageTurning();
    const result = previousTurnNext.apply(this, arguments);
    shipSoundPlayer.pageTurned();
    return result;
  };
  // The handle that you pull yourself: it clicks as it goes, and it knocks at the end of its way.
  let thumb = null;
  const previousHoldDown = holdDown;
  holdDown = function(x, y) {
    const took = previousHoldDown.apply(this, arguments);
    if (took) thumb = { x, y, at: holdNow.at };
    return took;
  };
  const previousHoldDrag = holdDrag;
  holdDrag = function(x, y) {
    const art = holdNow?.down && thumb && holdNow.moves[holdNow.at] !== "keep" ? HOLDS[holdNow.id].art : "";
    const result = previousHoldDrag.apply(this, arguments);
    if (!art) return result;
    shipSoundPlayer.handMoved(art, Math.hypot(x - thumb.x, y - thumb.y), !holdNow || holdNow.at > thumb.at);
    thumb = { x, y, at: holdNow?.at };
    return result;
  };
  // To keep hold is done by the clock, not by moving (src/hold-it.js).
  const previousHoldKeep = holdKeep;
  holdKeep = function() {
    const was = holdNow, at = was?.at;
    const result = previousHoldKeep.apply(this, arguments);
    if (was && was.at > at) shipSoundPlayer.handMoved(HOLDS[was.id].art, 0, true);
    return result;
  };
  // The answer on the memory board can bring its music with it.
  const previousAnswer = answerMemoryNight;
  answerMemoryNight = function() {
    const result = previousAnswer.apply(this, arguments);
    shipSoundPlayer.screenShown("memory");
    return result;
  };
  for (const type of ["pointerup", "touchend", "keydown", "click"]) {
    document.addEventListener(type, () => shipSoundPlayer.wake(true), { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", () => shipSoundPlayer.visibilityChanged());
  window.addEventListener("pageshow", event => { if (event.persisted) shipSoundPlayer.visibilityChanged(); }); // Safari's Back
})();
