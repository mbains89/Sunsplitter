// Sunsplitter — validate.js
// Version 0.29 — + Cascade Allusive flag domains
// Scene validation. Runs when ?validate=1 or localStorage.sunsplitter_validate=1.
// Strict scene shape: only text | choices | onEnter | image
// Choice shape: ALLOWED_CHOICE_KEYS (text/next/effects/affinity/flag/lean/requires/trust/alive/aliveAll/aliveAny/mark/remember/tag/reply)
// Also: next-target graph, flag read/write, romance gate consistency, image map hygiene.

(function () {
  const ALLOWED_KEYS = new Set(["text", "choices", "onEnter", "image"]);
  const ALLOWED_CHOICE_KEYS = new Set([
    "text", "next", "effects", "affinity", "flag", "lean", "requires",
    "trust", "alive", "aliveAll", "aliveAny", "mark", "remember", "tag", "reply"
  ]);
  const ROMANCE_IDS = ["lena", "mira", "amara", "sela", "vess"];
  const ROMANCE_ID_PATTERN = ROMANCE_IDS.join("|");
  const LOCKED_FLAG_VALUES = {
    manifest: new Set(["read", "declined"]),
    changeorders: new Set(["logged", "buried"])
  };
  function shouldRun() {
    try {
      if (typeof location !== "undefined" && /[?&]validate=1\b/.test(location.search)) return true;
      if (typeof localStorage !== "undefined" && localStorage.getItem("sunsplitter_validate") === "1") return true;
    } catch (_) {}
    return false;
  }
  function collectChoiceLists(sc, id, warnings) {
    let choiceList = [];
    try {
      const raw = sc.choices;
      if (typeof raw === "function") choiceList = raw.call(sc) || [];
      else if (Array.isArray(raw)) choiceList = raw;
      else if (raw != null) warnings.push(`${id}: choices is not array/function`);
    } catch (e) {
      warnings.push(`${id}: choices getter threw (${e.message})`);
    }
    if (!Array.isArray(choiceList)) {
      warnings.push(`${id}: choices did not resolve to array`);
      return [];
    }
    const authored = livingCastOriginals.get(sc)?.choices;
    if (authored) {
      try {
        const raw = authored.get ? authored.get.call(sc) : authored.value;
        const original = typeof raw === "function" ? raw.call(sc) : raw;
        if (Array.isArray(original)) choiceList = [...new Set([...choiceList, ...original])];
      } catch (e) {
        warnings.push(`${id}: authored choices getter threw (${e.message})`);
      }
    }
    return choiceList;
  }
  function propertySource(object, key) {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    const source = d => d?.get ? d.get.toString() : String(d?.value || "");
    return source(descriptor) + "\n" + source(livingCastOriginals.get(object)?.[key]);
  }
  function validate() {
    const errors = [];
    const warnings = [];
    if (typeof ROMANCEABLE !== "undefined") {
      const runtimeIds = [...ROMANCEABLE].sort();
      const validatorIds = [...ROMANCE_IDS].sort();
      if (JSON.stringify(runtimeIds) !== JSON.stringify(validatorIds)) {
        errors.push(`romance validator IDs ${validatorIds.join(",")} != runtime IDs ${runtimeIds.join(",")}`);
      }
    }
    if (typeof scenes === "undefined" || !scenes || typeof scenes !== "object") {
      console.error("[Sunsplitter validate] scenes object missing");
      return { errors: ["scenes missing"], warnings: [], count: 0 };
    }
    const ids = Object.keys(scenes);
    if (ids.length === 0) errors.push("no scenes registered");
    const nextGraph = {};
    const writtenFlags = new Set();
    const readFlags = new Set();
    const allNexts = new Set();
    for (const id of ids) {
      const sc = scenes[id];
      if (!sc || typeof sc !== "object") { errors.push(`${id}: not an object`); continue; }
      const desc = Object.getOwnPropertyDescriptor(sc, "text");
      if (!desc && sc.text === undefined) errors.push(`${id}: missing text`);
      for (const k of Object.keys(sc)) {
        if (!ALLOWED_KEYS.has(k)) errors.push(`${id}: illegal key "${k}" (allowed: text, choices, onEnter, image)`);
      }
      const choiceList = collectChoiceLists(sc, id, warnings);
      nextGraph[id] = new Set();
      choiceList.forEach((c, i) => {
        if (!c || typeof c !== "object") { errors.push(`${id}: choice[${i}] not an object`); return; }
        for (const ck of Object.keys(c)) {
          if (!ALLOWED_CHOICE_KEYS.has(ck)) errors.push(`${id}: choice[${i}] illegal key "${ck}" (allowed: ${[...ALLOWED_CHOICE_KEYS].join(", ")})`);
        }
        if (!c.text) warnings.push(`${id}: choice[${i}] missing text`);
        // SUN-REPLY-ENGINE-01: reply is a string, { who, text }, or an array of those; who is a crew key.
        if (c.reply !== undefined) {
          const replies = Array.isArray(c.reply) ? c.reply : [c.reply];
          if (!replies.length || replies.length > 3) errors.push(`${id}: choice[${i}] reply must have 1-3 lines`);
          replies.forEach((r, ri) => {
            if (typeof r === "string") { if (!r.trim()) errors.push(`${id}: choice[${i}] reply[${ri}] empty`); return; }
            if (!r || typeof r !== "object" || typeof r.text !== "string" || !r.text.trim()) { errors.push(`${id}: choice[${i}] reply[${ri}] needs text`); return; }
            for (const rk of Object.keys(r)) if (rk !== "who" && rk !== "text") errors.push(`${id}: choice[${i}] reply[${ri}] illegal key "${rk}"`);
            if (r.who && !(typeof crew === "object" && crew[r.who])) errors.push(`${id}: choice[${i}] reply[${ri}] who "${r.who}" is not a crew key`);
          });
        }
        if (!c.next) { errors.push(`${id}: choice[${i}] missing next`); return; }
        nextGraph[id].add(c.next);
        allNexts.add(c.next);
        if (c.next !== "ending_check" && !scenes[c.next]) errors.push(`${id}: choice[${i}] next "${c.next}" does not exist`);
        if (c.flag && typeof c.flag === "object") {
          Object.keys(c.flag).forEach(fk => {
            writtenFlags.add(fk);
            const domain = LOCKED_FLAG_VALUES[fk];
            if (domain && !domain.has(c.flag[fk])) errors.push(`${id}: choice[${i}] invalid ${fk} value ${JSON.stringify(c.flag[fk])}`);
          });
        }
        if (c.mark && typeof c.mark === "object") Object.keys(c.mark).forEach(mk => writtenFlags.add("mark:" + mk));
      });
      try {
        const src = propertySource(sc, "text");
        const onSrc = propertySource(sc, "onEnter");
        const chSrc = propertySource(sc, "choices");
        const blob = src + "\n" + onSrc + "\n" + chSrc;
        for (const m of blob.matchAll(/flags\.([a-zA-Z0-9_]+)/g)) readFlags.add(m[1]);
        for (const m of blob.matchAll(/flags\[['\" ]([a-zA-Z0-9_]+)['\"]\]/g)) readFlags.add(m[1]);
        for (const m of blob.matchAll(/marks\.([a-zA-Z0-9_]+)/g)) readFlags.add("mark:" + m[1]);
      } catch (_) {}
      if (sc.image && typeof sc.image === "string") {
        if (!sc.image.startsWith("images/") && !sc.image.startsWith("./images/")) warnings.push(`${id}: image path "${sc.image}" looks nonstandard`);
      }
    }
    let allSource = "";
    try {
      for (const id of ids) {
        const sc = scenes[id];
        for (const key of ["choices", "text", "onEnter"]) allSource += propertySource(sc, key) + "\n";
      }
    } catch (_) {}
    for (const id of ids) {
      if (id === "wake" || id === "ending_check") continue;
      if (allNexts.has(id)) continue;
      if (allSource.includes('"' + id + '"') || allSource.includes("'" + id + "'")) continue;
      warnings.push(`graph: "${id}" is never referenced as next/onEnter target`);
    }
    const imagePaths = new Set();
    if (typeof sceneImages === "object" && sceneImages) {
      for (const [sid, path] of Object.entries(sceneImages)) {
        if (typeof path !== "string" || !path.length) errors.push(`sceneImages["${sid}"] empty`);
        else {
          imagePaths.add(path);
          if (!path.includes("/")) warnings.push(`sceneImages["${sid}"] path has no directory: ${path}`);
        }
        if (sid !== "ending_check" && !scenes[sid] && !sid.startsWith("ending_")) warnings.push(`sceneImages["${sid}"] has no matching scene id`);
      }
    } else warnings.push("sceneImages map missing");
    if (scenes.intimacy_window) {
      try {
        const src = [propertySource(scenes.intimacy_window, "choices"), propertySource(scenes.intimacy_window, "text")].filter(Boolean).join("\n");
        const affinityGate = new RegExp(`affinity\\.(${ROMANCE_ID_PATTERN})\\s*\\|\\|\\s*0\\)\\s*>=\\s*\\d+`);
        const trustGate = new RegExp(`trust\\.(${ROMANCE_ID_PATTERN})\\s*\\|\\|\\s*0\\)\\s*>=\\s*\\d+`);
        if (affinityGate.test(src)) warnings.push("romance: intimacy_window still has numeric affinity gates (expected default-offer)");
        if (trustGate.test(src)) warnings.push("romance: intimacy_window still has numeric trust gates (expected default-offer)");
        if (!/declined/.test(src) && !/hasMark\(/.test(src)) warnings.push("romance: intimacy_window may not check marks.*.declined");
      } catch (_) {}
    }
    const deadWrites = [...writtenFlags].filter(f => !readFlags.has(f) && !f.startsWith("mark:"));
    const engineFlags = new Set([
      "crisis", "vault_sacrifice", "mid_arc", "final", "planet", "leadership", "reckon", "berth_told", "course_heard",
      "hydro", "power", "stores", "signal", "past", "cascade_truth", "ship_memory",
      "sun_doctrine", "departure_truth", "ship_interrupt", "ship_interrupt_fired",
      "feedstock", "coolant", "pregnancy_risk", "vault_priority", "vault_voice",
      "abandoned", "tomas", "sela_attention", "priority", "rourke", "mira_favor",
      "patch", "elias_power", "lena_authority", "interrupt_return", "ring", "stores_who", "elias_list", "rules", "telling", "round", "night", "night_known", "night_found", "first", "evening", "evening_at", "her_at", "his_at", "evening_from", "call_back", "evening_with", "evening_seen", "evening_off",
      "sela_vault_vow", "lena_regen", "mira_memory_public", "amara_vent_delayed",
      "pursuit_mira_cost", "pursuit_amara_cost", "pursuit_sela_cost", "pursuit_lena_cost",
      "busDowngraded", "reaction_mass_spent", "last_tx_spent", "vess_intimate",
      "breath_word", "breath_answer", "custody_roll", "custody_answer",
      "prom_amara", "prom_tomas", "prom_elias", "prom_lena", "prom_sela", "prom_mira",
      "prom_deck4_edited", "prom_deck4_buried", "prom_line_other", "prom_line_held",
      "prom_amara_alluded", "prom_tomas_alluded", "prom_elias_alluded",
      "prom_lena_alluded", "prom_sela_alluded", "prom_mira_alluded",
      "junctionChoice", "lena_notes", "lena_last_hour", "mira_root_cause", "vess_item_two", "amara_page", "sela_amber", "mira_fault_known", "course_briefed",
      "pair_shield", "pair_grudge", "pair_favor", "pair_triage", "pair_seal", "pair_burn", "pair_fix",
      "warmth_meal", "warmth_laughter", "warmth_music", "hub_elias_hour",
      "turn_why", "turn_stop", "turn_watch", "turn_last", "turn_cost", "turn_place", "turn_did", "turn_first",
      "landfall_pass", "landfall_site", "landfall_night", "landfall_first", "winter_built", "winter_name", "winter_door", "winter_out", "aboard_alarm", "aboard_day", "aboard_birthday", "aboard_pass", "aboard_told", "child_coming", "water_joint", "vault_count", "months", "night_lena", "night_tomas", "night_elias", "night_mira", "list_held", "list_read", "list_told", "list_chart", "list_boat", "frame", "lives_more", "winter_cold", "winter_cradle",
      "circle_rule", "circle_hand", "circle_table", "circle_evening", "circle_log", "form", "side", "last_night", "last_order",
      "cards_night", "cards_vs", "cards_tell", "cards_one", "cards_two", "cards_three", "cards_private",
      "outside_with", "outside_weld", "outside_cycle", "book", "book_pin",
      "radio", "radio_one", "radio_two", "radio_voices", "drift", "drift_place", "spine_late", "jiro_gap", "vess_bunk", "amara_rows", "tug", "tug_with", "tug_tree",
      "course", "course_leg", "course_marks", "course_seen", "course_spare", "tender", "relay", "relay_sela", "lighter", "barge",
      "course_was", "suite", "suite_with", "sail", "customs", "knock",
      "day", "again", "aside", "aside_was", "shop", "shop_limit", "shop_round", "duct", "duct_rule", "duct_step", "duct_wrong", "chess", "chess_who", "chess_was", "chess_notes", "chess_asked", "wakeup", "wakeup_fix", "wakeup_say", "lost_bag", "lost_gave", "lost_end", "locker_code", "locker_holds", "locker_was", "locker", "locker_asked", "locker_end",
      "act1_drawn", "calls_drawn", "act1_was", "mouse", "course_done", "cold", "cold_by", "birthday", "hum",
      "hive", "hive_told", "diner", "diner_end", "probe", "mirror",
      "place_back", "place_did", "matter", "matter_was", "matter_one", "matter_two", "matter_end",
      "annex_trouble", "annex_was", "annex_end", "blister_trouble", "blister_was", "blister_end", "collar_trouble", "collar_was", "collar_end",
      "rooms_draw", "rooms_was", "rooms_frail", "rooms_stop", "rooms_fixed", "rooms_last", "rooms_gone", "room_surgery", "room_baths", "room_kitchen",
      "room_cinema", "room_lathe", "room_suits", "baths_night", "cinema_end", "rooms_supper",
      "secret", "secret_was", "secret_how", "secret_asked", "secret_end",
      "file", "file_call", "file_days", "file_end",
      "before", "before_did", "before_told", "before_end", "before_with",
      "dawn_box", "dawn_door", "dawn_end",
      "left_tomas", "tomas_missed", "vess_logs", "left_jiro", "left_vess", "later_next", "tug_end", "dawn_late", "left_sign", "left_crate", "left_heading", "left_fact", "file_late",
      "lamp", "packs", "refusal", "refusal_end", "names_up", "lives_next", "lives_last",
      "lives_draw", "lives_was", "almost", "almost_did", "almost_end", "poppies", "poppies_end", "sunlamp", "sunlamp_end", "eaten", "eaten_row", "rounds", "rounds_end", "half", "half_end",
      "plate", "plate_end", "dose", "dose_end", "dose_left", "noise", "noise_end", "bearing", "bearing_end", "request", "request_end",
      "stripe", "stripe_end", "spoon", "spoon_end", "phrases", "phrases_end", "sill", "sill_end", "minutes", "minutes_with", "minutes_end",
      "way_lena", "way_tomas", "way_elias", "way_mira", "alarm_elias", "alarm_mira", "alarm_lena", "alarm_tomas", "cat", "cat_end", "ifme", "ifme_end", "farewell", "order_by", "leave_to", "ship_did", "vote", "vote_how", "vote_end", "both",
      "close", "close_for", "close_did", "close_end", "close_told", "quarrel_for", "quarrel", "mend", "press", "press_who", "press_how", "press_for", "home_end", "waited", "date_lena", "date_mira", "date_amara", "date_sela", "date_vess", "arc_lena", "arc_mira", "arc_amara", "arc_sela", "arc_vess", "arc_home", "arc_last", "bunks", "share_lena", "share_mira", "share_sela", "hour", "hour_was", "hour_for", "hour_first", "hour_did", "hour_end", "coat", "coat_end", "pot", "pot_end", "star", "tune", "tune_end", "jar", "jar_end", "words", "words_end", "tap", "tap_by", "tap_over", "tap_end", "rob", "rob_say", "rob_end", "lander", "lander_by", "lander_how", "lander_end", "blue", "blue_end", "blue_late", "band_at",
      "manifest", "changeorders", ...Object.keys(SMALL_DOMAINS), "said_now", "said_back", "stores_end", "hull_end", "lull", "green_end", "ten", "ten_end"
    ]);
    deadWrites.forEach(f => { if (!engineFlags.has(f)) warnings.push(`flag WRITE-only (no scene read found): ${f}`); });
    const reachable = new Set();
    const queue = ["wake"];
    while (queue.length) {
      const cur = queue.shift();
      if (reachable.has(cur)) continue;
      reachable.add(cur);
      const outs = nextGraph[cur];
      if (outs) for (const n of outs) if (!reachable.has(n) && scenes[n]) queue.push(n);
    }
    for (const id of ids) {
      if (reachable.has(id)) continue;
      if (allSource.includes('"' + id + '"') || allSource.includes("'" + id + "'")) reachable.add(id);
    }
    ids.filter(id => id !== "ending_check" && !reachable.has(id)).forEach(id => warnings.push(`reachability: "${id}" not reachable from wake (static+source)`));
    // SUN-DIET-REPLY-FOLD-01: a retired answer screen stays retired (its id resumes old saves at
    // its exit) and a fixed exit must exist.
    if (typeof RETIRED_SCENE_EXITS === "object" && RETIRED_SCENE_EXITS) {
      for (const [rid, exit] of Object.entries(RETIRED_SCENE_EXITS)) {
        if (scenes[rid]) errors.push(`${rid}: retired scene id is registered again`);
        if (typeof exit === "string" && !scenes[exit]) errors.push(`${rid}: retired exit "${exit}" does not exist`);
      }
    }
    if (!scenes.ending_check) errors.push("missing required scene ending_check");
    if (!scenes.wake) errors.push("missing required scene wake");
    for (const id of ["act3_lethal_lena_clock", "act3_lethal_tomas_cost", "act3_lethal_elias_order", "act3_lethal_mira_board"]) {
      if (!scenes[id]) errors.push("missing required 0.25 scene " + id);
    }
    const summary = `[Sunsplitter validate] ${ids.length} scenes — ${errors.length} error(s), ${warnings.length} warning(s)`;
    if (errors.length) console.error(summary, errors);
    else if (warnings.length) console.warn(summary, warnings);
    else console.log(summary + " — clean");
    return {
      errors, warnings, count: ids.length,
      flags: { written: [...writtenFlags].sort(), read: [...readFlags].sort(), deadWrites },
      graph: Object.fromEntries(Object.entries(nextGraph).map(([k, v]) => [k, [...v]]))
    };
  }
  if (typeof window !== "undefined") window.validateSunsplitter = validate;
  function boot() {
    if (!shouldRun()) return;
    try { validate(); } catch (e) { console.error("[Sunsplitter validate] crashed", e); }
  }
  whenPageReady(boot);
})();
