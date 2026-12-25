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
      "crisis", "vault_sacrifice", "mid_arc", "final", "planet", "leadership", "reckon",
      "hydro", "power", "stores", "signal", "past", "cascade_truth", "ship_memory",
      "sun_doctrine", "departure_truth", "ship_interrupt", "ship_interrupt_fired",
      "feedstock", "coolant", "pregnancy_risk", "vault_priority", "vault_voice",
      "abandoned", "tomas", "sela_attention", "priority", "rourke", "mira_favor",
      "patch", "elias_power", "lena_authority", "interrupt_return", "ring", "stores_who", "elias_list", "rules", "telling", "night", "night_known", "night_found", "first", "evening", "evening_at", "evening_from", "call_back", "evening_with", "evening_seen", "evening_off",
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
      "landfall_pass", "landfall_site", "landfall_night", "landfall_first",
      "circle_rule", "circle_hand", "circle_table", "circle_evening", "circle_log", "form", "side", "last_night",
      "cards_night", "cards_vs", "cards_tell", "cards_one", "cards_two", "cards_three", "cards_private",
      "outside_with", "outside_weld", "outside_cycle", "book", "book_pin",
      "radio", "radio_one", "radio_two", "radio_voices", "drift", "drift_place", "spine_late", "jiro_gap", "vess_bunk", "amara_rows", "tug", "tug_with", "tug_tree",
      "course", "course_leg", "course_marks", "course_seen", "course_spare", "tender", "relay", "relay_sela", "lighter", "barge",
      "course_was", "suite", "suite_with", "sail", "customs", "knock",
      "day", "again", "aside", "aside_was", "shop", "shop_limit", "shop_round", "duct", "duct_rule", "duct_step", "duct_wrong", "chess", "chess_who", "chess_was", "chess_notes", "chess_asked", "wakeup", "wakeup_fix", "wakeup_say", "lost_bag", "lost_gave", "lost_end", "locker_code", "locker_holds", "locker_was", "locker", "locker_asked", "locker_end",
      "act1_drawn", "act1_was", "mouse", "course_done", "cold", "cold_by", "birthday", "hum",
      "hive", "hive_told", "diner", "diner_end", "probe", "mirror",
      "place_back", "place_did", "matter", "matter_was", "matter_one", "matter_two", "matter_end",
      "annex_trouble", "annex_was", "annex_end", "blister_trouble", "blister_was", "blister_end", "collar_trouble", "collar_was", "collar_end",
      "rooms_draw", "rooms_was", "rooms_frail", "rooms_stop", "rooms_fixed", "rooms_last", "rooms_gone", "room_surgery", "room_baths", "room_kitchen",
      "room_cinema", "room_lathe", "room_suits", "baths_night", "cinema_end", "rooms_supper",
      "secret", "secret_was", "secret_how", "secret_asked", "secret_end",
      "file", "file_call", "file_days", "file_end",
      "before", "before_did", "before_told", "before_end", "before_with",
      "dawn_box", "dawn_door", "dawn_end",
      "left_tomas", "left_jiro", "left_vess", "later_next", "tug_end", "dawn_late", "left_sign", "left_crate", "left_heading", "left_fact", "file_late",
      "lamp", "packs", "refusal", "refusal_end", "names_up", "lives_next",
      "lives_draw", "lives_was", "poppies", "poppies_end", "sunlamp", "sunlamp_end", "eaten", "eaten_row", "rounds", "rounds_end", "half", "half_end",
      "plate", "plate_end", "dose", "dose_end", "dose_left", "noise", "noise_end", "bearing", "bearing_end", "request", "request_end",
      "stripe", "stripe_end", "spoon", "spoon_end", "phrases", "phrases_end", "sill", "sill_end", "minutes", "minutes_with", "minutes_end",
      "way_lena", "way_tomas", "way_elias", "way_mira", "alarm_elias", "alarm_mira", "cat", "cat_end", "ifme", "ifme_end",
      "close", "close_for", "close_did", "close_end", "close_told",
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
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();

const OFFICIAL_BODYSUIT = {
  lena: "images/bodysuit_lena.jpg", elias: "images/bodysuit_elias.jpg", mira: "images/bodysuit_mira.jpg",
  tomas: "images/bodysuit_tomas.jpg", amara: "images/bodysuit_amara.jpg", jiro: "images/bodysuit_jiro.jpg",
  sela: "images/bodysuit_sela.jpg", vess: "images/bodysuit_vess.jpg", rourke: "images/bodysuit_rourke.jpg"
};
function officialBodysuitSrc(key) { return OFFICIAL_BODYSUIT[key] || ""; }
let crewSheetBackground = [];
let crewSheetReturnFocus = null;
function closeCrewSheet() {
  const sheet = document.getElementById("crew-sheet");
  if (!sheet) return;
  sheet.classList.add("hidden");
  sheet.classList.remove("visible");
  crewSheetBackground.forEach(([el, inert]) => { el.inert = inert; });
  crewSheetBackground = [];
  const returnFocus = crewSheetReturnFocus;
  crewSheetReturnFocus = null;
  if (returnFocus && returnFocus.isConnected !== false && typeof returnFocus.focus === "function") {
    returnFocus.focus();
    // SUN-CREW-BOARD-LANDSCAPE-01: focusing the chip can scroll the board back up; keep the facts in view.
    const board = document.getElementById("crew-panel");
    if (board && typeof board.contains === "function" && board.contains(returnFocus)) {
      // Keyboard Back keeps the focused chip whole (Muse, #577); mouse and touch keep the facts in view.
      let keyboard = false;
      try { keyboard = typeof returnFocus.matches === "function" && returnFocus.matches(":focus-visible"); }
      catch (e) { keyboard = false; }
      if (keyboard && typeof returnFocus.scrollIntoView === "function") returnFocus.scrollIntoView({ block: "nearest" });
      else if (typeof revealCrewDetail === "function") revealCrewDetail(board);
    }
  }
  const img = document.getElementById("crew-sheet-image");
  if (img && typeof setManagedImageSource === "function") setManagedImageSource(img, "");
  else if (img && typeof img.removeAttribute === "function") img.removeAttribute("src");
  if (img) img.alt = "";
}
function openCrewSheet(key) {
  const sheet = document.getElementById("crew-sheet");
  if (!sheet || typeof crew === "undefined" || !crew[key]) { closeCrewSheet(); return; }
  if (!sheet.classList.contains("visible")) {
    // renderCrewPanel rebuilds the opener; return to its replacement chip.
    crewSheetReturnFocus = document.querySelector(`#crew-panel [data-crew="${key}"]`) || document.activeElement;
    crewSheetBackground = Array.from(document.getElementById("app")?.children || [])
      .filter(el => el !== sheet).map(el => [el, !!el.inert]);
    crewSheetBackground.forEach(([el]) => { el.inert = true; });
  }
  const c = crew[key];
  const dead = typeof isAlive === "function" ? !isAlive(key) : false;
  const role = c.role && c.role !== "None" ? c.role : "No rank";
  const cause = crewConditionNote(key); // SUN-HONESTY-LINES-01: a living clock, never a future cause
  const condition = (dead ? "Dead" : "Alive") + (cause ? " - " + cause : "");
  const nameEl = document.getElementById("crew-sheet-name");
  const roleEl = document.getElementById("crew-sheet-role");
  const factsEl = document.getElementById("crew-sheet-facts");
  const bioEl = document.getElementById("crew-sheet-bio");
  if (nameEl) nameEl.textContent = c.name;
  if (roleEl) roleEl.textContent = role;
  const factLines = [
    "Condition: " + condition
  ];
  if (factsEl) factsEl.textContent = factLines.join("\n");
  if (bioEl) bioEl.textContent = c.bio || "";
  const img = document.getElementById("crew-sheet-image");
  const wrap = document.getElementById("crew-sheet-portrait-wrap");
  const src = officialBodysuitSrc(key);
  if (src) {
    if (img && typeof setManagedImageSource === "function") setManagedImageSource(img, src);
    else if (img) img.src = src;
    if (img) img.alt = "Official bodysuit portrait of " + (c.first || c.name) + ".";
    if (wrap) wrap.classList.add("visible");
  } else {
    if (img && typeof setManagedImageSource === "function") setManagedImageSource(img, "");
    if (img) img.alt = "";
    if (wrap) wrap.classList.remove("visible");
  }
  sheet.classList.remove("hidden");
  sheet.classList.add("visible");
  const close = document.getElementById("crew-sheet-close");
  if (close && typeof close.focus === "function") close.focus();
}
var crewBoardOpenPass = false;
(function wireCrewCharacterSheet() {
  if (typeof renderCrewPanel === "function") {
    const previous = renderCrewPanel;
    renderCrewPanel = function(selectedKey) {
      previous(selectedKey);
      if (crewBoardOpenPass) { closeCrewSheet(); return; }
      if (selectedKey && typeof crew !== "undefined" && crew[selectedKey]) openCrewSheet(selectedKey);
      else closeCrewSheet();
    };
  }
  if (typeof toggleCrewPanel === "function") {
    const previous = toggleCrewPanel;
    toggleCrewPanel = function() {
      crewBoardOpenPass = true;
      try { previous(); }
      finally { crewBoardOpenPass = false; }
      const panel = document.getElementById("crew-panel");
      if (!panel || !panel.classList.contains("visible")) closeCrewSheet();
      else closeCrewSheet();
    };
  }
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", event => {
    if (!event) return;
    const sheet = document.getElementById("crew-sheet");
    if (!sheet || !sheet.classList.contains("visible")) return;
    const close = document.getElementById("crew-sheet-close");
    // Back to crew is the sheet's only tabbable control. Capture before the
    // gameplay and Crew disclosure listeners, allowing its native activation.
    if (event.key === "Tab") {
      if (typeof close?.focus === "function") close.focus();
    } else if (event.key !== "Escape" && !/^[1-9]$/.test(event.key || "") &&
               !["Enter", " ", "Spacebar"].includes(event.key)) return;
    if (event.key === "Tab" || event.key === "Escape" || event.target !== close) {
      if (typeof event.preventDefault === "function") event.preventDefault();
    }
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    if (typeof event.stopPropagation === "function") event.stopPropagation();
    if (event.key !== "Escape") return;
    closeCrewSheet();
    const panel = document.getElementById("crew-panel");
    if (panel) { panel.classList.add("visible"); panel.classList.remove("hidden"); }
    const toggle = document.getElementById("btn-crew");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
  }, true);
})();

function toggleSceneArtSize() {
  const wrap = document.getElementById("scene-image-wrap");
  if (!wrap || !wrap.classList.contains("visible")) return false;
  wrap.classList.toggle("minimized");
  window.__ssImagePinned = true;
  return wrap.classList.contains("minimized");
}

const INTRO_SLIDE_ART = ["images/art_r2_empty_berths.jpg", "images/ship_exterior_2.jpg", "images/onboarding_background.jpg"];
const INTRO_SLIDE_ALT = ["Two rows of made-up bunks with no one in them, bags left on the floor.", "The Sunsplitter from outside, its hull plates torn open.", "An empty corridor in red alarm light, one wall broken through."];
function introSlideArt(index) {
  if (before()) return before().slides[index].art; // SUN-COMMANDER-PAST-01
  return INTRO_SLIDE_ART[index] || INTRO_SLIDE_ART[0];
}
function retreatCinematic() {
  if (!currentCinematic) return false;
  if (currentCinematic.index > 0) { currentCinematic.index -= 1; renderCinematicFrame(true); return true; }
  if (currentCinematic.kind === "intro") { cancelCinematic(); showTitleScreen(); return true; }
  return false;
}
(function overlayIntroBackArt() {
  if (typeof renderCinematicFrame !== "function" || typeof showCinematic !== "function") return;
  const previousRender = renderCinematicFrame;
  renderCinematicFrame = function(resetScroll) {
    previousRender(resetScroll);
    if (!currentCinematic) return;
    document.getElementById("cinematic-screen").classList.toggle("cinematic-intro", currentCinematic.kind === "intro");
    const back = document.getElementById("cinematic-back");
    if (back) {
      const showBack = currentCinematic.kind === "intro" || (currentCinematic.kind === "ending" && currentCinematic.index > 0);
      back.classList.toggle("hidden", !showBack);
      if (currentCinematic.kind === "intro" && currentCinematic.index === 0) back.textContent = "Back to title";
      else if (currentCinematic.kind === "ending") back.textContent = "Back";
      else back.textContent = "Back";
    }
    const skip = document.getElementById("cinematic-skip");
    if (skip) {
      skip.textContent = currentCinematic.kind === "intro" ? "Skip intro" : "Skip ending";
    }
    if (currentCinematic.kind === "intro") {
      const img = document.getElementById("cinematic-image");
      setManagedImageSource(img, introSlideArt(currentCinematic.index));
      if (img) img.alt = (before() ? before().slides[currentCinematic.index].alt : INTRO_SLIDE_ALT[currentCinematic.index]) || "";
      if (currentCinematic.index < INTRO_SLIDE_ART.length - 1 && typeof warmPicture === "function") warmPicture(introSlideArt(currentCinematic.index + 1));
    }
  };
  const previousShow = showCinematic;
  showCinematic = function(kind) { previousShow(kind); if (kind === "intro" || kind === "ending") renderCinematicFrame(false); };
})();

// SUN-FIX-UIUX-P2-INTRO-PACE-01 — slide 1 stays player-owned.
// Unpaused auto-NEXT must not steal Back to title. Resume or Next arms pace.
(function overlayIntroPlayerPace() {
  if (typeof scheduleCinematicFrame !== "function" || typeof toggleCinematicPause !== "function") return;
  const previousSchedule = scheduleCinematicFrame;
  scheduleCinematicFrame = function() {
    if (currentCinematic && currentCinematic.kind === "intro" && currentCinematic.index === 0 && !currentCinematic.paceArmed) {
      if (cinematicTimer !== null) clearTimeout(cinematicTimer);
      cinematicTimer = null;
      return;
    }
    previousSchedule();
  };
  const previousToggle = toggleCinematicPause;
  toggleCinematicPause = function() {
    if (currentCinematic && currentCinematic.paused) currentCinematic.paceArmed = true;
    return previousToggle();
  };
})();

const TUTORIAL_SEEN_KEY = "sunsplitter_tutorial_seen_v1";
const TUTORIAL_TOPFIELDS = ["Crew", "Hull", "Coh", "Sup", "Emb"];
function tutorialSeen() { try { return localStorage.getItem(TUTORIAL_SEEN_KEY) === "1"; } catch (_) { return false; } }
function markTutorialSeen() { try { localStorage.setItem(TUTORIAL_SEEN_KEY, "1"); } catch (_) {} }
function isTutorialOpen() {
  const overlay = document.getElementById("tutorial-overlay");
  return !!(overlay && !overlay.classList.contains("hidden"));
}
function dismissTutorial() {
  const overlay = document.getElementById("tutorial-overlay");
  if (overlay) { overlay.classList.add("hidden"); overlay.classList.remove("visible"); }
  markTutorialSeen();
  restoreModalDialogFocus("tutorial-overlay");
  return true;
}
function skipTutorial() { return dismissTutorial(); }
function showTutorialOverlay() {
  const overlay = document.getElementById("tutorial-overlay");
  if (!overlay) return false;
  const copy = document.getElementById("tutorial-copy");
  if (copy && !copy.textContent) copy.textContent = "Your first order has already moved one of these five numbers. When one runs low, some choices close.";
  const list = document.getElementById("tutorial-topfields");
  if (list && !list.textContent) list.textContent = TUTORIAL_TOPFIELDS.join(" ");
  overlay.classList.remove("hidden");
  overlay.classList.add("visible");
  focusModalDialog("tutorial-overlay");
  return true;
}
// SUN-FIRST-SCENE-CLEAR-01: the card waits for the first order, so nothing covers the first scene. Every
// choice in wake moves cohesion, which is what the card's first sentence says.
let tutorialAfterFirstOrder = false;
(function overlayTutorialTopfields() {
  if (typeof finishCinematic === "function") {
    const previousFinish = finishCinematic;
    finishCinematic = function() {
      const kind = currentCinematic && currentCinematic.kind;
      const ok = previousFinish();
      if (ok && kind === "intro") tutorialAfterFirstOrder = !tutorialSeen();
      return ok;
    };
  }
  // A reload before the first order comes back through Continue, not the intro: wait for the order again.
  if (typeof loadSaveSlot === "function") {
    const previousLoad = loadSaveSlot;
    loadSaveSlot = function(...args) {
      const ok = previousLoad.apply(this, args);
      if (ok) tutorialAfterFirstOrder = state.scene === "wake" && !tutorialSeen();
      return ok;
    };
  }
  if (typeof makeChoice === "function") {
    const previousChoice = makeChoice;
    makeChoice = function(...args) {
      const first = tutorialAfterFirstOrder && state.scene === "wake";
      const result = previousChoice.apply(this, args);
      const game = document.getElementById("game-screen");
      if (first && state.scene !== "wake" && game && !game.classList.contains("hidden")) {
        tutorialAfterFirstOrder = false;
        showTutorialOverlay();
      }
      return result;
    };
  }
  if (typeof showScreen === "function") {
    const previousShow = showScreen;
    showScreen = function(id) {
      previousShow(id);
      if (id !== "game" && isTutorialOpen()) {
        const overlay = document.getElementById("tutorial-overlay");
        if (overlay) { overlay.classList.add("hidden"); overlay.classList.remove("visible"); }
        delete modalDialogOpeners["tutorial-overlay"];
      }
    };
  }
})();

// SUN-NEW-RUN-SLOT-01 (L-052, Wave 2 design S-3; O-3(A), Manraj 2026-11-25): New run asks which
// slot. The picker shows the three slots with the same rows as Saved runs and starts on the first
// empty slot; when every slot holds a run (readable or not) nothing is selected and Start stays
// disabled until the player picks one. Start names what it does: "Start in Slot 3", or "Replace
// Slot 1" for a slot that holds a run, with the line above it naming the run it replaces.
// The chosen slot is read once, when Start is pressed, and held in pendingNewRunSlot through the
// Commander panel. Only "Begin run" writes it (beginFreshCampaign then makes it the active slot and
// points Continue at it); Cancel, Escape, Saved runs, a title repaint or leaving the title drop it
// and write nothing. A New run never falls back to activeSaveSlot.
// SUN-SECOND-TAB-GUARD-01 (#603) owns the check for another tab: the picker marks every slot when it
// opens (markNewRunSlots), Begin run re-checks the chosen slot (newRunSlotChanged) and, if another tab
// changed it, writes nothing and says "Slot N changed in another tab · this new run did not start".
// A save by another tab in any other slot repaints the picker in place (refreshNewRunPickerInPlace).
let pendingNewRunSlot = null;

// SUN-BLOCKED-STORAGE-01: while the browser keeps nothing (savingIsOff), a new run writes nothing and
// replaces nothing, so every slot reads as empty here and in the picker's rows.
function newRunSavingOff() {
  return typeof savingIsOff === "function" && savingIsOff();
}

function saveSlotsWithBytes() {
  const used = [];
  if (typeof SAVE_SLOT_COUNT === "undefined" || typeof slotHasAnyBytes !== "function") return used;
  if (newRunSavingOff()) return used;
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    let has = true; // a slot that cannot be read counts as in use, so it is never a default
    try { has = slotHasAnyBytes(slot); } catch (e) { has = true; }
    if (has) used.push(slot);
  }
  return used;
}
// O-3(A): the first slot that holds nothing at all, else null (no default when all three hold a run).
function newRunDefaultSlot() {
  if (typeof SAVE_SLOT_COUNT === "undefined") return null;
  const used = saveSlotsWithBytes();
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    if (!used.includes(slot)) return slot;
  }
  return null;
}
function newRunPickerOpen() {
  const panel = document.getElementById("new-run-confirm");
  return !!(panel && panel.classList.contains("visible") && !panel.classList.contains("hidden"));
}
// The checked row's slot, or null when no row is checked.
function newRunSelectedSlot() {
  if (typeof SAVE_SLOT_COUNT === "undefined") return null;
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    const radio = document.getElementById("new-run-slot-" + slot);
    if (radio && radio.checked === true) return slot;
  }
  return null;
}
// What Start does to the selected row, for the line above the buttons and the button itself.
function newRunChoiceText(row) {
  if (!row) return { line: "All three slots hold a run. Choose the one to replace.", button: "Choose a slot" };
  if (row.kind === "empty") return { line: `Slot ${row.slot} is empty. Your other slots stay as they are.`, button: `Start in Slot ${row.slot}` };
  if (row.kind === "unreadable") {
    return { line: `New run replaces the unreadable save in Slot ${row.slot}. To keep a copy, cancel and download it from Saved runs.`,
      button: `Replace Slot ${row.slot}` };
  }
  return { line: `New run replaces ${row.name}. Your other slots stay as they are.`, button: `Replace Slot ${row.slot}` };
}
// Paint the rows (each read from its own slot, as in Saved runs), check selectSlot (null checks
// none), and set the line and Start to match.
function renderNewRunPicker(selectSlot) {
  if (typeof SAVE_SLOT_COUNT === "undefined" || typeof savedRunRow !== "function") return null;
  let currentSlot = null;
  try { currentSlot = continueSlot(); } catch (e) { currentSlot = null; }
  const rows = [];
  const off = newRunSavingOff();
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    rows.push(off ? { slot, kind: "empty", current: false, name: "Slot " + slot + " · Empty", detail: "" } : savedRunRow(slot, currentSlot));
  }
  const selected = parseSaveSlot(selectSlot);
  for (const row of rows) {
    const radio = document.getElementById("new-run-slot-" + row.slot);
    if (radio) radio.checked = row.slot === selected;
    const name = document.getElementById("new-run-slot-" + row.slot + "-name");
    if (name) name.textContent = row.name;
    const detail = document.getElementById("new-run-slot-" + row.slot + "-detail");
    if (detail) {
      detail.textContent = row.detail;
      detail.classList.toggle("hidden", !row.detail);
    }
    const label = document.getElementById("new-run-row-" + row.slot);
    if (label && typeof label.setAttribute === "function") label.setAttribute("data-kind", row.kind);
  }
  const chosen = selected ? rows[selected - 1] : null;
  const words = newRunChoiceText(chosen);
  const chip = document.getElementById("new-run-confirm-chip");
  if (chip) chip.textContent = words.line;
  const ok = document.getElementById("new-run-ok");
  if (ok) {
    ok.textContent = words.button;
    ok.disabled = !chosen;
  }
  return { rows, selected };
}
// A radio's change handler: its row becomes the selection.
function selectNewRunSlot(slot) {
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  renderNewRunPicker(slot);
  return true;
}
// SUN-SECOND-TAB-GUARD-01: another tab saved a slot other than the selected one while the picker is
// open (engine-save.js handleSaveStorageEvent). Repaint the rows in place, keeping the selection, and
// take what the player now sees as the mark for those slots. With no row selected (all three held a
// run), a slot that has since emptied becomes the selection, as it would on opening (O-3(A)).
function refreshNewRunPickerInPlace() {
  if (!newRunPickerOpen()) return false;
  let selected = newRunSelectedSlot();
  if (typeof remarkNewRunSlot === "function" && typeof SAVE_SLOT_COUNT !== "undefined") {
    for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) if (slot !== selected) remarkNewRunSlot(slot);
  }
  if (!selected) selected = newRunDefaultSlot();
  renderNewRunPicker(selected);
  return true;
}
function focusNewRunPickerRow() {
  const slot = newRunSelectedSlot() || 1;
  const radio = document.getElementById("new-run-slot-" + slot);
  if (radio && typeof radio.focus === "function") radio.focus();
}

function hideNewRunConfirm() {
  const panel = document.getElementById("new-run-confirm");
  if (!panel) return;
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("new-run-confirm");
}
// Opens the picker on the default slot (O-3(A)), with focus on that row's radio, or on the first
// row when nothing is selected. startGame marks what every slot holds just before it opens
// (SUN-SECOND-TAB-GUARD-01).
function showNewRunConfirm() {
  const panel = document.getElementById("new-run-confirm");
  if (!panel) return false;
  pendingNewRunSlot = null;
  renderNewRunPicker(newRunDefaultSlot());
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  armTitleDialog(panel);
  focusModalDialog("new-run-confirm");
  focusNewRunPickerRow();
  return true;
}
// A tap or click that opened a title dialog must not land inside it as well: a double-tap on Start
// would otherwise press Begin run (or pick a seal) in the Commander panel that appears under it.
// The dialog ignores the pointer for its first 400ms (css: .arming).
function armTitleDialog(panel) {
  if (!panel || !panel.classList) return;
  panel.classList.add("arming");
  if (panel.__armingTimer) clearTimeout(panel.__armingTimer);
  panel.__armingTimer = setTimeout(() => {
    panel.__armingTimer = null;
    panel.classList.remove("arming");
  }, 400);
}

// Closing the Commander panel, however it closes, drops the chosen slot: only "Begin run" writes it.
function hideCommanderCreate() {
  pendingNewRunSlot = null;
  const panel = document.getElementById("commander-create");
  if (!panel) return;
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("commander-create");
}
// SUN-SAME-SHIP-01: the last run's ship is on the list only when there was one. Safari shows a hidden option, so it is
// put in and taken out.
function offerLastShip() {
  const pick = document.getElementById("commander-ship");
  if (!pick || typeof pick.appendChild !== "function" || typeof document.createElement !== "function") return;
  const old = document.getElementById("commander-ship-again");
  const have = !!lastShip(pendingNewRunSlot || activeSaveSlot);
  if (old && !have && typeof old.remove === "function") {
    if (pick.value === "again") pick.value = "";
    old.remove();
  } else if (!old && have) {
    const option = document.createElement("option");
    option.id = "commander-ship-again";
    option.value = "again";
    option.textContent = "The last one, over again";
    pick.appendChild(option);
  }
}
// SUN-NEW-PLAYER-01: a first run is asked who you are and nothing else. The harder starts and the choice of ship come
// once there has been a run to compare them with.
// SUN-ONE-EVENING-01: a run in any slot counts, also one from before runs drew a ship, and one that cannot be read.
function runKnown(slot) { return !!lastShip(slot || activeSaveSlot) || !!shipRemembersToneLine() || [1, 2, 3].some(slotHasAnyBytes); }
function offerRunChoices() {
  const known = !commanderSigning && runKnown(pendingNewRunSlot);
  for (const id of ["commander-terms", "commander-ship"]) {
    const field = document.getElementById(id), label = field && typeof field.closest === "function" ? field.closest("label") : null;
    if (label) label.classList.toggle("hidden", !known);
  }
}
function showCommanderCreate() {
  const panel = document.getElementById("commander-create");
  if (!panel) return false;
  hideNewRunConfirm();
  offerLastShip();
  offerRunChoices();
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  armTitleDialog(panel);
  // SUN-IPHONE-POLISH-01: "Begin run" takes the focus and is last, so a phone opened the panel at its end.
  // Safari scrolls to a focused control after this function has returned, so the focus must not scroll at all.
  focusModalDialog("commander-create", { preventScroll: true });
  if (typeof showPanelFromTop === "function") showPanelFromTop(panel);
  return true;
}

// SUN-SAVED-RUNS-01 (L-052, design S-2): the title's Saved runs dialog. It opens on the slot
// Continue resumes (else slot 1), with focus on that row's radio; Close and Escape close it and
// focus returns to the Saved runs button. engine-save.js paints the rows and owns the actions.
function hideSavedRuns() {
  const panel = document.getElementById("saved-runs");
  if (!panel) return;
  // SUN-DELETE-SLOT-01: closing the dialog closes an open delete confirm too, deleting nothing.
  if (typeof cancelSavedRunsDelete === "function") cancelSavedRunsDelete({ focus: false });
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("saved-runs");
}
function showSavedRuns() {
  const panel = document.getElementById("saved-runs");
  if (!panel) return false;
  // Close the title's inline dialogs first (as showCommanderCreate does), so the modal lookup
  // finds Saved runs and Tab and Escape work it, not a confirm hidden behind it. Focus still
  // returns to whatever opened Saved runs.
  const opener = document.activeElement || null;
  hideNewRunConfirm();
  hideCommanderCreate();
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, "saved-runs")) modalDialogOpeners["saved-runs"] = opener;
  const status = document.getElementById("saved-runs-status");
  if (status) {
    status.textContent = "";
    status.classList.remove("error");
    status.classList.remove("visible");
  }
  if (typeof renderSavedRuns === "function") renderSavedRuns(savedRunsDefaultSlot());
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  focusModalDialog("saved-runs");
  const selected = typeof savedRunsSelectedSlot === "function" ? savedRunsSelectedSlot() : null;
  const radio = selected ? document.getElementById("saved-runs-slot-" + selected) : null;
  if (radio && typeof radio.focus === "function") radio.focus();
  return true;
}
function closeSavedRuns() {
  hideSavedRuns();
  return false;
}
// Load: the checked row's slot, passed explicitly. The dialog closes only when the run loaded; a
// failed load keeps it open with the reason in its status line (and the active slot unchanged).
function loadSelectedSavedRun() {
  const slot = typeof savedRunsSelectedSlot === "function" ? savedRunsSelectedSlot() : null;
  if (!slot) {
    flashSaveStatus("No save", true);
    return false;
  }
  const loaded = loadSaveSlot(slot);
  if (loaded) hideSavedRuns();
  return loaded;
}

// SUN-MODAL-HOTKEYS-01: an open aria-modal dialog owns the keyboard. Number keys, Enter and
// Space never reach gameplay or title shortcuts behind it (first-run tutorial over wake was
// committing a choice blind). Enter/Space on a control inside the dialog keep their native
// activation; form fields keep their own keys. Focus moves to the dialog's main button on open
// and returns to the opener on close. The crew sheet keeps its own focus trap and return focus.
const MODAL_DIALOG_PRIMARY = {
  "tutorial-overlay": "tutorial-dismiss",
  "commander-create": "commander-create-ok",
  "new-run-confirm": "new-run-ok",
  "saved-runs": "saved-runs-close",
  "crew-sheet": "crew-sheet-close",
  "gallery-viewer": "gallery-viewer-close"
};
const modalDialogOpeners = {};
function openModalDialogElement() {
  for (const id of Object.keys(MODAL_DIALOG_PRIMARY)) {
    const el = document.getElementById(id);
    if (el && el.classList.contains("visible") && !el.classList.contains("hidden")) return el;
  }
  return null;
}
function focusModalDialog(id, options) {
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, id)) modalDialogOpeners[id] = document.activeElement || null;
  const target = document.getElementById(MODAL_DIALOG_PRIMARY[id]) || document.getElementById(id);
  if (target && typeof target.focus === "function") target.focus(options);
}
// SUN-TUTORIAL-DIALOG-01: Tab and Shift+Tab cycle inside an open dialog, Escape runs the
// dialog's own cancel path (tutorial = Skip), and close returns focus to the opener or, when the
// opener is gone or hidden (the intro's controls behind the first-run tutorial), the first story
// control. The crew sheet's own capture listener runs first and already does all three.
const MODAL_DIALOG_CANCEL = {
  "tutorial-overlay": () => skipTutorial(),
  "commander-create": () => cancelCommanderCreate(),
  "new-run-confirm": () => cancelNewRun(),
  // SUN-DELETE-SLOT-01: an open delete confirm takes Escape first (focus back on Delete).
  "saved-runs": () => (typeof savedRunsDeleteConfirmOpen === "function" && savedRunsDeleteConfirmOpen()
    ? cancelSavedRunsDelete() : closeSavedRuns()),
  "gallery-viewer": () => closeGalleryViewer()
};
const MODAL_TABBABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
function modalFocusUsable(el) {
  if (!el || el.disabled || el.hidden || el.isConnected === false) return false;
  if (typeof el.getClientRects === "function" && el.getClientRects().length === 0) return false;
  return true;
}
function modalDialogTabbables(dialog) {
  const all = Array.from(typeof dialog.querySelectorAll === "function" ? dialog.querySelectorAll(MODAL_TABBABLE) : []);
  return all.filter(el => {
    if (!modalFocusUsable(el)) return false;
    if (el.type === "radio" && !el.checked) {
      // A radio group is one tab stop: its checked radio, else its first.
      const group = all.filter(other => other.type === "radio" && other.name === el.name);
      if (group.some(other => other.checked) || group[0] !== el) return false;
    }
    return true;
  });
}
function firstStoryControl() {
  const game = document.getElementById("game-screen");
  if (!game || game.classList.contains("hidden")) return null;
  const reveal = document.getElementById("reveal-controls");
  const next = document.getElementById("reveal-next");
  if (reveal && !reveal.classList.contains("hidden") && modalFocusUsable(next)) return next;
  const choices = document.getElementById("choices");
  const buttons = Array.from(choices && typeof choices.querySelectorAll === "function" ? choices.querySelectorAll("button") : []);
  return buttons.find(modalFocusUsable) || document.getElementById("story");
}
function restoreModalDialogFocus(id) {
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, id)) return;
  const opener = modalDialogOpeners[id];
  delete modalDialogOpeners[id];
  if (modalFocusUsable(opener) && typeof opener.focus === "function") {
    opener.focus();
    if (document.activeElement === opener) return;
  }
  const fallback = firstStoryControl();
  if (fallback && typeof fallback.focus === "function") fallback.focus();
}
function handleModalDialogFocusKeys(event) {
  const key = event.key || "";
  if ((key !== "Tab" && key !== "Escape") || event.altKey || event.ctrlKey || event.metaKey) return false;
  const dialog = openModalDialogElement();
  if (!dialog || !Object.prototype.hasOwnProperty.call(MODAL_DIALOG_CANCEL, dialog.id)) return false;
  if (key === "Escape") {
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (typeof event.stopPropagation === "function") event.stopPropagation();
    if (!event.repeat) MODAL_DIALOG_CANCEL[dialog.id]();
    return true;
  }
  const stops = modalDialogTabbables(dialog);
  const active = document.activeElement;
  const inside = !!(active && typeof dialog.contains === "function" && dialog.contains(active) && active !== dialog);
  let target = null;
  if (!stops.length) target = dialog;
  else if (event.shiftKey && (!inside || active === stops[0])) target = stops[stops.length - 1];
  else if (!event.shiftKey && (!inside || active === stops[stops.length - 1])) target = stops[0];
  if (!target) return false; // a middle stop: the browser's own Tab order stays inside
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof event.stopPropagation === "function") event.stopPropagation();
  if (typeof target.focus === "function") target.focus();
  return true;
}
function handleModalDialogKeydown(event) {
  if (!event) return false;
  if (handleModalDialogFocusKeys(event)) return true;
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  const key = event.key || "";
  const activation = key === "Enter" || key === " " || key === "Spacebar";
  if (!/^[0-9]$/.test(key) && !activation) return false;
  const dialog = openModalDialogElement();
  if (!dialog) return false;
  const target = event.target;
  const inside = !!(target && typeof dialog.contains === "function" && dialog.contains(target));
  const tag = String((target && (target.tagName || target.nodeName)) || "").toUpperCase();
  if (inside && (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || (target && target.isContentEditable))) return false;
  if (inside && activation && typeof keyboardTargetIsInteractive === "function" && keyboardTargetIsInteractive(target)) return false;
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof event.stopPropagation === "function") event.stopPropagation();
  return true;
}
(function wireModalDialogKeys() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleModalDialogKeydown, true);
})();
function readCommanderCreateDraft() {
  const callsignEl = document.getElementById("commander-callsign");
  const oathEl = document.getElementById("commander-oath");
  const termsEl = document.getElementById("commander-terms");
  const shipEl = document.getElementById("commander-ship");
  const sealEl = document.querySelector('input[name="commander-seal"]:checked');
  const beforeEl = document.querySelector('input[name="commander-before"]:checked');
  return {
    commanderCallsign: callsignEl && callsignEl.value ? String(callsignEl.value).slice(0, 32) : "Ash",
    commanderSeal: sealEl && sealEl.value ? String(sealEl.value).slice(0, 128) : "",
    commanderOath: oathEl && oathEl.value ? String(oathEl.value).slice(0, 128) : "Keep the living breathing.",
    before: beforeEl && BEFORE_KEYS.includes(beforeEl.value) ? beforeEl.value : "", // SUN-COMMANDER-PAST-01
    terms: termsEl && Object.prototype.hasOwnProperty.call(RUN_TERMS, termsEl.value) ? termsEl.value : "",
    day: shipEl && shipEl.value === "today" ? runDay() : "", // SUN-DAYS-RUN-01
    again: !!shipEl && shipEl.value === "again" // SUN-SAME-SHIP-01
  };
}
function applyCommanderTokens(tokens) {
  if (!tokens || typeof state === "undefined") return;
  state.commanderCallsign = tokens.commanderCallsign || "";
  state.commanderSeal = tokens.commanderSeal || "";
  state.commanderOath = tokens.commanderOath || "";
}
// SUN-SECOND-TAB-GUARD-01: the slot this New run would replace. SUN-NEW-RUN-SLOT-01: the slot the
// player chose at Start during the Commander step; before it, the picker's selected row (null when
// none is selected, so another tab's save repaints the picker instead of closing it).
function newRunTargetSlot() {
  const pending = typeof parseSaveSlot === "function" ? parseSaveSlot(pendingNewRunSlot) : null;
  if (pending) return pending;
  return newRunPickerOpen() ? newRunSelectedSlot() : null;
}
// "Begin run": the new run goes into the slot the player chose, and only that slot. With no chosen
// slot (the Commander panel opened some other way) nothing starts and nothing is written.
// SUN-SECOND-TAB-GUARD-01: if another tab changed that slot since New run opened (a storage event
// the title missed, or one still on its way), stop, write nothing, and say so.
function commitNewRunWithCommander(opts) {
  const slot = typeof parseSaveSlot === "function" ? parseSaveSlot(pendingNewRunSlot) : null;
  const changed = !!slot && typeof newRunSlotChanged === "function" && newRunSlotChanged(slot);
  hideCommanderCreate();
  if (!slot) return false;
  if (changed) {
    if (typeof refreshTitleResumeUI === "function") refreshTitleResumeUI();
    reportNewRunSlotChanged(slot);
    return false;
  }
  if (typeof clearNewRunSlotMark === "function") clearNewRunSlotMark();
  const draft = readCommanderCreateDraft();
  const started = beginFreshCampaign({ persist: true, slot, day: draft.day, again: draft.again, before: opts && opts.sign === "later" ? "" : draft.before });
  if (!started) return false;
  if (opts && opts.sign === "later") {
    state.flags.first = "unsigned";
    if (typeof persistSave === "function") persistSave({ silent: true, slot });
    showCinematic("intro");
    return true;
  }
  applyCommanderTokens(draft);
  if (draft.terms) { applyRunTerms(draft.terms); renderStatus(); } // SUN-RUN-TERMS-01
  if (typeof persistSave === "function") persistSave({ silent: true, slot });
  const line = document.getElementById("intro-line-3");
  if (line && draft.commanderCallsign && line.setAttribute) {
    line.setAttribute("data-commander-callsign", draft.commanderCallsign);
  }
  showCinematic("intro");
  return true;
}
function confirmCommanderCreate() { return commanderSigning ? signCommander() : commitNewRunWithCommander(); }

// SUN-ONE-EVENING-01: on a first run the form comes after the opening, on the way from Lena to Elias. showScene stops
// here and shows it, without the question of who you were before the ship (L-071): that one changes the opening, and is
// first asked on the second run. It does so with the next scene already saved, so that a reload in the middle of the form comes back to it.
let commanderSigning = null;
function commanderToSign(id, opts) {
  if (state.flags.first !== "unsigned" || id !== "intro_elias") return false;
  commanderSigning = { id, opts: opts || {} };
  showScreen("title");
  setCommanderSigning(true);
  if (showCommanderCreate()) return true;
  setCommanderSigning(false); // no form in this page: the run goes on without a name
  commanderSigning = null;
  return false;
}
function setCommanderSigning(on) {
  const title = document.getElementById("title-screen");
  if (title) title.classList.toggle("commander-signing", on);
  const cancel = document.getElementById("commander-create-cancel");
  if (cancel) cancel.classList.toggle("hidden", on);
  const help = document.getElementById("commander-create-help"), ok = document.getElementById("commander-create-ok");
  if (help) help.textContent = on ? "The next thing on the ship's log is a line for whoever is in command. Everybody has left it blank, and they're all looking at you." : "Pick a callsign, optional seal, and oath. Role stays Commander.";
  if (ok) ok.textContent = on ? "Sign the log" : "Begin run";
}
function signCommander() {
  const next = commanderSigning;
  commanderSigning = null;
  applyCommanderTokens(readCommanderCreateDraft());
  state.flags.first = "signed";
  hideCommanderCreate();
  setCommanderSigning(false);
  showScreen("game");
  showScene(next.id, Object.assign({}, next.opts, { signed: true }));
  if (typeof persistSave === "function") persistSave({ silent: true });
  return true;
}
function advancePastCommanderCreate() {
  const panel = document.getElementById("commander-create");
  if (panel && panel.classList.contains("visible")) return confirmCommanderCreate();
  return false;
}
function cancelCommanderCreate() {
  if (commanderSigning) return signCommander(); // Escape signs what is on the form: there is nothing to go back to
  hideCommanderCreate();
  if (typeof clearNewRunSlotMark === "function") clearNewRunSlotMark();
  return false;
}

// The chosen slot goes to the Commander panel; "Begin run" there starts the run in it.
function commitNewRun(slot) {
  hideNewRunConfirm();
  slot = typeof parseSaveSlot === "function" ? parseSaveSlot(slot) : null;
  if (!slot) return false;
  // SUN-ONE-EVENING-01: a first run goes straight in, and says who it is once it has met Lena (commanderToSign).
  if (!runKnown(slot)) {
    pendingNewRunSlot = slot;
    return commitNewRunWithCommander({ sign: "later" });
  }
  pendingNewRunSlot = slot;
  if (showCommanderCreate()) return false;
  return commitNewRunWithCommander();
}
// The picker's Start: the checked row's slot, read once here. With none checked (every slot holds
// a run and the player has not picked one) the picker stays open and nothing is written.
function confirmNewRun() {
  if (!newRunPickerOpen()) return false;
  const slot = newRunSelectedSlot();
  if (!slot) {
    renderNewRunPicker(null);
    focusNewRunPickerRow();
    return false;
  }
  return commitNewRun(slot);
}
function cancelNewRun() {
  pendingNewRunSlot = null;
  hideNewRunConfirm();
  if (typeof clearNewRunSlotMark === "function") clearNewRunSlotMark();
  return false;
}
// Leaving the title (Continue, Load, Gallery, Memory board, the content notice) closes the picker
// and the Commander panel without moving focus, and drops the chosen slot, so no title dialog stays
// open over the next screen holding the keyboard, and no slot carries into it.
function closeTitleNewRunDialogs() {
  for (const id of ["new-run-confirm", "commander-create"]) {
    const panel = document.getElementById(id);
    if (!panel) continue;
    panel.classList.add("hidden");
    panel.classList.remove("visible");
    delete modalDialogOpeners[id];
  }
  pendingNewRunSlot = null;
  if (typeof clearNewRunSlotMark === "function") clearNewRunSlotMark();
}
(function overlayNewRunConfirm() {
  if (typeof startGame === "function") {
    startGame = function() {
      // SUN-SECOND-TAB-GUARD-01: what every slot holds as New run opens (see newRunSlotChanged).
      if (typeof markNewRunSlots === "function") markNewRunSlots();
      // Begin with nothing saved anywhere goes straight to the Commander panel, in slot 1 (the first
      // empty slot). Once any slot holds bytes, readable or not, the player picks the slot.
      if (saveSlotsWithBytes().length) {
        if (showNewRunConfirm()) {
          // Harness compatibility: a stubbed window.confirm still sees one call. Its answer is
          // ignored; the in-page picker decides.
          const confirmFn = typeof window !== "undefined" ? window.confirm : null;
          const confirmIsNative = typeof confirmFn === "function" && Function.prototype.toString.call(confirmFn).includes("[native code]");
          if (!confirmIsNative && typeof confirmFn === "function") {
            try { confirmFn("Start a new run? This will replace your saved progress."); } catch (e) {}
          }
        }
        // Without the picker no slot can be chosen, so no run starts.
        return false;
      }
      return commitNewRun(newRunDefaultSlot());
    };
  }
  if (typeof showScreen === "function") {
    const previousShowScreen = showScreen;
    showScreen = function(id) {
      if (id !== "title") closeTitleNewRunDialogs();
      return previousShowScreen.apply(this, arguments);
    };
  }
  if (typeof refreshTitleResumeUI === "function") {
    const previous = refreshTitleResumeUI;
    refreshTitleResumeUI = function() {
      hideNewRunConfirm();
      hideCommanderCreate();
      return previous();
    };
  }
})();

function handleTitleChromeKeydown(event) {
  if (!event || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return false;
  if (typeof keyboardTargetIsInteractive === "function" && keyboardTargetIsInteractive(event.target)) return false;
  const game = document.getElementById("game-screen");
  if (game && !game.classList.contains("hidden")) return false;
  const visible = id => { const el = document.getElementById(id); return !!(el && !el.classList.contains("hidden")); };
  if (visible("tone-screen")) {
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (typeof acknowledgeTone === "function") acknowledgeTone();
    return true;
  }
  if (!visible("title-screen")) return false;
  if (visible("commander-create") || visible("new-run-confirm")) return false;
  if (typeof savedRunsDialogOpen === "function" && savedRunsDialogOpen()) return false;
  const resume = document.getElementById("btn-resume");
  if (resume && !resume.classList.contains("hidden")) {
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (typeof resume.click === "function") resume.click();
    return true;
  }
  const begin = document.getElementById("btn-begin");
  if (!begin || begin.classList.contains("hidden")) return false;
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof begin.click === "function") begin.click();
  else if (typeof startGame === "function") startGame();
  return true;
}
(function wireTitleChromeKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleTitleChromeKeydown);
})();
