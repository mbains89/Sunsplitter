// Sunsplitter — audio.js
// SUN-AUDIO-01 (L-063; ROADMAP §14A Wave 4 workstream 1; Manraj 2026-12-23, "Yes to audio").
// Eight ambient beds by location, three music cues, and the Sound setting: on, low or off.
//
// Every sound is made here, in the browser, with Web Audio. There are no audio files, no downloads and
// nothing to license. docs/AUDIO.md lists the beds, the cues and the rules in plain words.
//
// Presentation only. It reads state and the scene id after a screen has rendered, and never writes run
// state, a save, an export or the backlog. It has its own random numbers, so it never moves Math.random.
// Where there is no Web Audio (Node checks, an old browser) nothing is wrapped and nothing plays; the
// setting still works.
//
// Rules the cues keep (AGENTS.md §5):
//   - Every ending gets the same music. Sound never grades a run.
//   - The loss cue follows a death the scene has just told, once its last paragraph is on screen, and
//     never plays again on a resume.
//   - The close cue plays only where the scene's own cast is alive and aboard, so it never scores an
//     empty room.

// ---------- Which bed each scene uses ----------
// One line per place. sun-playerflow-audio-checks fails if a live scene is missing, listed twice or
// retired. A scene id goes where its text happens, not where its fallback picture is.
const SOUND_SCENE_BEDS = {
  medbay: `wake dying rourke_end rourke_stop rourke_try intro_lena aftermath lena_dying romance_lena_1
    romance_lena_sex bond_lena pursuit_lena pursuit_lena_sex pregnancy_check lena_shower lena_rear
    act2_tether_manifest act3_lethal_lena_clock act3_lethal_lena_sterile act3_lethal_lena_power
    act3_lethal_lena_end prom_make_lena prom_r_lena prom_make_lena_ag prom_r_lena_ag prom_line
    prom_line_keep prom_line_break offshift_lena lena_last_hour breath_blacksleep drift_medbay lamp_on packs_gone refuse_door lighter_ward lighter_book`,
  corridor: `silence intro_elias past_leak priority_ration crew_walk lead_hard lead_watch private_stores dark_circuit dark_wrong dark_named relay_given relay_sela barge_aisle barge_lift customs_table trouble_quiet trouble_live trouble_page trouble_word trouble_mike
    time_pass arc_living_3 arc_living_4 act2_spine_next act3_spine_next act3_lethal_tomas_end
    act3_lethal_elias_end act3_lethal_mira_end aftermath_seal aftermath_seal_order aftermath_seal_holds
    faction_split reckon_public reckon_memory sun_payoff boarding_stories pursuit_window debt_notice
    favor_mira coolant_trade seal_or_food history_elias tomas_break offshift_open offshift_elias
    bond_elias_mending prom_make_elias prom_r_elias prom_deck4 prom_deck4_keep prom_deck4_break
    pair_shield_cold pair_triage_chart pair_triage_after pair_seal_ledger pair_seal_after warmth_laughter outside_lock
    book_slate book_pinned book_bet file_spent file_count file_watch drift_bell drift_loose drift_race spine_late
    warmth_music act3_crisis_router act3_crisis_declare breath_after custody_after quiet_sela
    prom_make_sela prom_r_sela circle_count circle_brush circle_evening filters_stencil offshift_sela
    arc_living_2 names_up lives_back later_back tug_row tug_radio dawn_marks dawn_hum left_sign diner_counter diner_close file_small file_page file_row`,
  bridge: `status priority_planet commit_planet lead_prompt lead_together competence_watch transmission
    arc_fork arc_future_3 records_changeorders records_changeorders_after act2_tether_truth
    act2_tether_lie act3_reckoning_pattern act3_reckoning_heading act3_reckoning_delay
    act3_reckoning_briefing observation_nightshift observation_nightshift_ask observation_nightshift_leave
    vess_signal vess_offer vess_transmission reckon_truth reckon_summary reckon_suppress final_choice
    ending_check intimacy_window bond_elias bond_jiro bond_jiro_distance offshift_jiro offshift_vess
    vess_item_two vess_item_two_logged pair_grudge_settle pair_burn_archive pair_burn_after
    pair_fix_track pair_fix_after landfall_window landfall_night circle_log
    radio_desk radio_first radio_second radio_record radio_round radio_private drift_blister
    jiro_gap jiro_gap_watch tug_lamps dawn_hatch dawn_box course_men course_open course_back stop_relay relay_read stop_sail sail_talk sail_tin
    left_tomas
    left_tomas_dark left_jiro left_jiro_quiet left_vess left_vess_night
    turn_count turn_light stop_lighter tug_trunks tug_tape dawn_slips dawn_leave left_crate left_heading left_fact stop_probe probe_page probe_answer mirror_lights file_second file_drawer`,
  garden: `hydroponics quiet_amara amara_rows bond_amara romance_amara_1 romance_amara_tomas
    romance_amara_tomas_sex pursuit_amara pursuit_amara_sex amara_rear arc_living_1 prom_make_amara
    prom_r_amara prom_make_amara_ag prom_r_amara_ag offshift_amara amara_page amara_page_reply
    pair_favor_confront warmth_meal breath_garden circle_table drift_garden tug_tree refuse_line hive_wall hive_telling`,
  vault: `vault_reveal vault_voice vault_sacrifice arc_future_2 act3_vault_face act3_vault_face_read
    hold_bolts prom_price prom_price_keep prom_price_break breath_racks custody_onset custody_hub
    custody_possession custody_thaw custody_severed custody_shared customs_minors knock_open`,
  engine: `crisis cut_out vent self_risk priority_repairs power_crisis arc_future_1 arc_future_4 quiet_mira
    bond_mira romance_mira_1 mira_shower mira_rear act3_reckoning_burn_stale act3_reckoning_burn_verified
    act3_reckoning_cut act3_lethal_tomas_cost act3_lethal_elias_order act3_lethal_elias_sealant
    act3_lethal_mira_board act3_lethal_mira_reserve mira_root_cause mira_root_cause_logged patch_fails
    ship_interrupt ship_interrupt_resolve prom_make_mira prom_r_mira prom_vent prom_vent_keep
    prom_vent_break prom_direct prom_direct_keep prom_direct_break offshift_mira breath_onset breath_hub
    breath_trunks refuse_ring`,
  berths: `empty_berths berths_manifest quiet_tomas bond_tomas bond_sela romance_sela_1 pursuit_mira
    pursuit_mira_sex pursuit_sela pursuit_sela_sex sela_rear prom_make_tomas prom_r_tomas offshift_tomas
    offshift_tomas_r sela_past_amber sela_past_amber_reply vess_intimate landfall_night_hour
    circle_evening_hour cards_table cards_hand cards_show cards_private drift_private vess_bunk vess_bunk_night file_back dawn_door dawn_room turn_watch turn_watch_hour suite_rooms suite_night`,
  outside: `act2_tether_sighting act2_tether_vent act2_tether_rush act2_tether_hand_elias
    act2_tether_hand_mira act2_tether_hand_sela act2_tether_dock vess_boarding trouble_beacon landfall_ground
    landfall_threshold outside_hull outside_dark outside_cycle tug_cabin tug_berths stop_tender tender_sign tender_done dawn_loose
    turn_over trouble_lamps trouble_drums trouble_refuse stop_barge stop_suite stop_customs stop_knock knock_answer stop_hive stop_diner stop_mirror`
};
// A far-off alarm over the bed, only where the scene is an emergency in progress.
const SOUND_ALARM_SCENES = new Set(`crisis ship_interrupt act3_crisis_declare breath_onset custody_onset
  act3_lethal_mira_board act3_lethal_elias_order`.trim().split(/\s+/));
// The close cue: private hours that have begun.
const SOUND_CLOSE_SCENES = new Set(`romance_lena_1 romance_lena_sex romance_mira_1 romance_amara_1
  romance_sela_1 romance_amara_tomas romance_amara_tomas_sex pursuit_mira pursuit_mira_sex pursuit_amara
  pursuit_amara_sex pursuit_sela pursuit_sela_sex pursuit_lena pursuit_lena_sex lena_shower mira_shower
  lena_rear mira_rear amara_rear sela_rear vess_intimate prom_make_amara_ag prom_r_amara_ag
  prom_make_lena_ag prom_r_lena_ag lena_last_hour sela_past_amber sela_past_amber_reply amara_page
  landfall_night_hour circle_evening_hour cards_private outside_cycle radio_private drift_private turn_watch_hour suite_night`.trim().split(/\s+/));

const SOUND_BED_BY_SCENE = (() => {
  const map = Object.create(null);
  for (const [bed, ids] of Object.entries(SOUND_SCENE_BEDS)) {
    for (const id of ids.trim().split(/\s+/)) map[id] = bed;
  }
  return map;
})();

// What a screen should sound like: { bed, music, alarm }. Pure, so the checks can read it.
function soundPlanForScreen(screen, sceneId) {
  if (screen !== "game") return { bed: "outside", music: "theme", alarm: false };
  // An unlisted scene still sounds like the ship.
  const plan = { bed: SOUND_BED_BY_SCENE[sceneId] || "corridor", music: null, alarm: SOUND_ALARM_SCENES.has(sceneId) };
  if (SOUND_CLOSE_SCENES.has(sceneId) && soundCloseCastPresent(sceneId)) plan.music = "close";
  return plan;
}

// The absent-cast fallbacks ("The berth is empty.") get the room and no music. The late hours name
// their partner in state rather than in the cast table.
function soundCloseCastPresent(id) {
  if (typeof livingCastPresent === "function" && !livingCastPresent(id)) return false;
  const named = /(?:^|_)(lena|mira|amara|sela|vess|tomas)(?=_|$)/g;
  if (typeof isAlive !== "function") return true;
  for (const match of id.matchAll(named)) if (!isAlive(match[1])) return false;
  if (id === "landfall_night_hour" || id === "circle_evening_hour" || id === "cards_private") return soundLateHourPartnerPresent();
  // The lock names its companion in state too.
  if (id === "outside_cycle") return !!outsideCompanion();
  if (id === "radio_private") return isAlive("vess");
  if (id === "drift_private") return !!driftPartner();
  return true;
}

function soundLateHourPartnerPresent() {
  const story = typeof document !== "undefined" ? document.getElementById("story") : null;
  return !(story && /The berth is empty\./.test(story.textContent || ""));
}

// ---------- The synthesizer ----------
// shipSound.create(ctx, destination, seed) builds one mixer on any audio context, live or offline, so
// the same code that plays in the game can be rendered to a file and measured.
const shipSound = (() => {
  const FADE = 1.1; // time constant of a bed or music change, in seconds
  const N = { D1: 36.71, G1: 49, A1: 55, Bb1: 58.27, C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98, A2: 110, Bb2: 116.54,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, Bb3: 233.08, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
    F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880 };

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

  // A long steel room: four echoes that keep feeding each other and lose their top as they go. A tenth
  // of the work of a convolution reverb, which was most of the cost of the whole mix on a phone.
  function steelRoom(ctx, output) {
    // Deep notes stay out of the room: a loop this short would ring on some of them and swallow others.
    const input = ctx.createBiquadFilter();
    input.type = "highpass";
    input.frequency.value = 260;
    const shared = ctx.createGain(); // every echo hears the others: x - (a + b + c + d) / 2
    shared.gain.value = -0.5;
    [0.0791, 0.0967, 0.1129, 0.1373].forEach((seconds, i) => {
      const echo = ctx.createDelay(0.2), dull = ctx.createBiquadFilter(), hold = ctx.createGain(), send = ctx.createGain();
      echo.delayTime.value = seconds;
      dull.type = "lowpass";
      dull.frequency.value = 2100;
      dull.Q.value = -3; // no bump at the corner, so the loop can never build
      hold.gain.value = 0.8;
      send.gain.value = i % 2 ? -0.5 : 0.5;
      input.connect(send);
      send.connect(echo);
      echo.connect(dull);
      dull.connect(hold);
      hold.connect(echo);
      hold.connect(shared);
      shared.connect(echo);
      let out = hold;
      if (typeof ctx.createStereoPanner === "function") {
        out = ctx.createStereoPanner();
        out.pan.value = i % 2 ? 0.8 : -0.8;
        hold.connect(out);
      }
      out.connect(output);
    });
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
        out, level, stopped: false,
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

    // ---------- Beds ----------
    // Set by measurement so every bed sits at the same loudness, well under the cues (docs/AUDIO.md).
    const BED_LEVELS = { medbay: 0.38, corridor: 0.27, bridge: 0.32, garden: 0.42, vault: 0.28, engine: 0.28, berths: 0.29, outside: 0.26 };
    const BEDS = {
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
      }
    };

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

    // ---------- Cues ----------
    // The three cues share one figure: A, D, E, a small rise that wants a fourth note. The theme gives
    // it one, the loss cue stops short of it, and the close cue settles it a step lower.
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
      [[N.E2, N.D3, N.G3, N.B3, N.E4], []]
    ];

    const CUES = {
      theme: { level: 0.44, wet: 0.7, play(p) {
        let bar = 0;
        p.every(0.6, 0, 0, at => {
          const [chord, melody] = THEME[bar % THEME.length];
          pad(p, at, chord, 0.036, 8.6);
          for (const [when, f] of melody) glass(p, at + when + between(-0.04, 0.04), f, 0.08, 4.2, between(-0.35, 0.35));
          bar++;
          // After each pass it leaves the room to the hull for a while.
          return bar % THEME.length === 0 ? 24 : 8.6;
        });
      } },
      close: { level: 0.72, wet: 0.4, play(p) {
        const beat = 1.08;
        let bar = 0;
        p.every(1.2, 0, 0, at => {
          const [chord, melody] = CLOSE[bar % CLOSE.length];
          const [root, ...upper] = chord;
          // A slow double pulse under everything, like something heard with an ear against it.
          for (const b of [0, 2]) {
            tone(p, at + b * beat, root, 0.085, 0.03, 1.5, { cut: 400 });
            tone(p, at + b * beat, root * 2, 0.04, 0.03, 1.1, { cut: 500 });
            tone(p, at + (b + 0.32) * beat, root, 0.045, 0.03, 0.9, { cut: 400 });
          }
          upper.forEach((f, i) => keys(p, at + i * between(0.018, 0.05), f, 0.06, 4.4, i * 0.24 - 0.36));
          if (bar % 2) upper.slice(1).forEach((f, i) => keys(p, at + 2.5 * beat + i * 0.03, f, 0.03, 2.6, i * 0.24 - 0.24));
          // The first pass is chords only; the tune comes in once you have stayed.
          if (bar >= 4) for (const [when, f] of melody) keys(p, at + when * beat + between(0, 0.05), f, 0.055, 3.4, between(-0.2, 0.3));
          bar++;
          return 4 * beat;
        });
      } },
      // One pass, about eighteen seconds: the figure, unfinished, over a floor that drops away.
      loss: { level: 0.62, wet: 0.8, once: 19, play(p) {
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

    // ---------- The mixer ----------
    let bed = null, bedName = "", music = null, musicName = "", bell = null, loss = null, lossEnds = 0;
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

    function duck() {
      const now = ctx.currentTime;
      const quiet = loss ? 0.35 : musicName ? 0.6 : 1;
      bedBus.gain.setTargetAtTime(quiet, now, 1.2);
      if (music) music.fadeTo(loss ? 0 : music.level, now, loss ? 0.8 : FADE);
    }

    const mixer = {
      get bed() { return bedName; },
      get music() { return musicName; },
      get alarm() { return !!bell; },
      get loss() { return !!loss; },
      get parts() { return (bed ? 1 : 0) + (music ? 1 : 0) + (bell ? 1 : 0) + (loss ? 1 : 0) + leaving.length; },
      setLevel(gain, constant) { master.gain.setTargetAtTime(gain, ctx.currentTime, constant || 0.25); },
      play(plan) {
        const now = ctx.currentTime;
        if (plan.bed !== bedName) {
          leave(bed);
          bedName = plan.bed && BEDS[plan.bed] ? plan.bed : "";
          bed = bedName ? part(BED_LEVELS[bedName], bedBus, 0.22) : null;
          if (bed) { BEDS[bedName](bed); bed.fadeTo(BED_LEVELS[bedName], now, FADE); }
        }
        if (!!plan.alarm !== !!bell) {
          if (bell) { leave(bell, 0.5); bell = null; }
          else { bell = part(1, bedBus, 0.9); alarm(bell); bell.fadeTo(1, now, 0.6); }
        }
        const wanted = plan.music && CUES[plan.music] ? plan.music : "";
        if (wanted !== musicName) {
          leave(music, 1.4);
          musicName = wanted;
          music = null;
          if (wanted) {
            const cue = CUES[wanted];
            music = part(cue.level, master, cue.wet);
            cue.play(music);
          }
        }
        duck();
        mixer.pump(1.6);
      },
      playLoss() {
        if (loss) return;
        const cue = CUES.loss;
        loss = part(cue.level, master, cue.wet);
        cue.play(loss);
        loss.fadeTo(cue.level, ctx.currentTime, 0.1);
        lossEnds = ctx.currentTime + cue.once;
        duck();
        mixer.pump(1.6);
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
        for (const p of [bed, bell, music, loss]) if (p) p.schedule(now, until);
        if (loss && now > lossEnds) { leave(loss, 0.6); loss = null; duck(); }
        for (let i = leaving.length - 1; i >= 0; i--) {
          if (now >= leaving[i].at) { leaving[i].p.end(); leaving.splice(i, 1); }
        }
      }
    };
    return mixer;
  }

  return { create, beds: Object.keys(SOUND_SCENE_BEDS), cues: ["theme", "close", "loss"] };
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
  const btn = document.getElementById("btn-sound");
  if (btn) btn.textContent = `Sound: ${sound}`;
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
const shipSoundPlayer = (() => {
  const Context = typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null;
  let ctx = null, mixer = null, timer = null, resting = null, broken = !Context;
  let screen = "", level = "", lossWaiting = false;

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
      mixer = shipSound.create(ctx, ctx.destination, (Date.now() & 0x7fffffff) | 1);
    } catch (e) {
      broken = true;
      ctx = mixer = null;
    }
  }

  // Called on a tap or a key, and whenever something that matters changed.
  function wake(fromGesture) {
    if (broken || !wanted() || hidden()) return;
    if (!ctx) { if (!fromGesture) return; start(); }
    if (!ctx) return;
    if (fromGesture && timer !== null && ctx.state === "running" && level === readSound()) return;
    level = readSound();
    if (resting !== null) { clearTimeout(resting); resting = null; }
    if (ctx.state !== "running") quietly(ctx.resume());
    mixer.setLevel(SOUND_LEVELS[level], 0.5);
    follow();
    if (timer === null) timer = setInterval(tick, 500);
  }

  function rest(constant) {
    if (!ctx) return;
    mixer.setLevel(0, constant);
    if (timer !== null) { clearInterval(timer); timer = null; }
    if (resting !== null) clearTimeout(resting);
    resting = setTimeout(() => { resting = null; if (ctx.state === "running") quietly(ctx.suspend()); }, constant * 5000);
  }

  function follow() {
    if (mixer && screen && wanted() && !hidden()) mixer.play(soundPlanForScreen(screen, currentScene()));
  }

  function tick() {
    if (!mixer || ctx.state !== "running") return;
    // The death is told before it is scored: wait for the scene's last paragraph (paced reveal).
    if (lossWaiting && !(typeof sceneReveal !== "undefined" && sceneReveal)) {
      lossWaiting = false;
      mixer.playLoss();
    }
    mixer.pump(1.6);
  }

  return {
    available: !!Context,
    wake,
    screenShown(id) {
      screen = id;
      if (id !== "game") { lossWaiting = false; if (mixer) mixer.dropLoss(); }
      follow();
    },
    sceneShown(deathTold) {
      lossWaiting = !!deathTold && !!mixer && wanted();
      follow();
    },
    settingChanged() {
      if (wanted()) wake(true);
      else { lossWaiting = false; rest(0.12); }
    },
    visibilityChanged() {
      if (hidden()) rest(0.08);
      else wake(false);
    },
    // For the browser checks.
    report() {
      return { context: ctx ? ctx.state : "none", bed: mixer ? mixer.bed : "", music: mixer ? mixer.music : "",
        alarm: !!(mixer && mixer.alarm), loss: !!(mixer && mixer.loss), lossWaiting, parts: mixer ? mixer.parts : 0 };
    }
  };
})();

(function wireSound() {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncSoundControls);
  else syncSoundControls();
  if (!shipSoundPlayer.available) return;

  if (typeof showScreen === "function") {
    const previousShowScreen = showScreen;
    showScreen = function(id) {
      const result = previousShowScreen.apply(this, arguments);
      shipSoundPlayer.screenShown(id);
      return result;
    };
  }
  if (typeof showScene === "function") {
    const previousShowScene = showScene;
    showScene = function(id, opts) {
      const deadBefore = state.dead.length;
      const result = previousShowScene.apply(this, arguments);
      shipSoundPlayer.sceneShown(!(opts && opts.resume) && state.dead.length > deadBefore);
      return result;
    };
  }
  for (const type of ["pointerup", "touchend", "keydown", "click"]) {
    document.addEventListener(type, () => shipSoundPlayer.wake(true), { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", () => shipSoundPlayer.visibilityChanged());
})();
