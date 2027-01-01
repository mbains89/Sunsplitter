// Sunsplitter — validate.js
// Version 0.29 — + Cascade Allusive flag domains
// Scene validation. Runs when ?validate=1 or localStorage.sunsplitter_validate=1.
// Strict scene shape: only text | choices | onEnter | image
// Choice shape: ALLOWED_CHOICE_KEYS (text/next/effects/affinity/flag/lean/requires/trust/alive/aliveAll/aliveAny/mark/remember/tag/reply)
// Also: next-target graph, flag read/write, romance gate consistency, image map hygiene.

(function () {
  const ALLOWED_KEYS = new Set(["text", "choices", "onEnter", "image", "asks"]);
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
  const STAT_KEYS = ["survivors", "integrity", "cohesion", "supplies", "embryos"]; // what updateStats (src/state.js) moves; any other name does nothing, or locks the button for good
  const NO_BUTTONS = ["ending_check", "act3_crisis_router"]; // the ending has its own screen, and the router always goes on
  // The names inside a choice: meters in effects, crew in the rest.
  function unknownNames(c) {
    const names = value => value && typeof value === "object" ? (Array.isArray(value) ? value : Object.keys(value)) : value ? [value] : [];
    const isStat = name => STAT_KEYS.includes(name), isCrew = name => Object.hasOwn(crew, name);
    return Object.entries({ effects: isStat, affinity: isCrew, trust: isCrew, alive: isCrew, aliveAll: isCrew, aliveAny: isCrew })
      .flatMap(([key, known]) => names(c[key]).filter(name => !known(name)).map(name => `${key} "${name}"`));
  }
  function shouldRun() {
    try {
      if (typeof location !== "undefined" && /[?&]validate=1\b/.test(location.search)) return true;
      if (typeof localStorage !== "undefined" && localStorage.getItem("sunsplitter_validate") === "1") return true;
    } catch (_) {}
    return false;
  }
  function collectChoiceLists(sc, id, errors, warnings) {
    let choiceList = [];
    try {
      const raw = sc.choices;
      if (typeof raw === "function") choiceList = raw.call(sc) || [];
      else if (Array.isArray(raw)) choiceList = raw;
      else if (raw != null) warnings.push(`${id}: choices is not array/function`);
    } catch (e) {
      errors.push(`${id}: choices threw (${e.message})`);
      return [];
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
    const runtimeIds = [...ROMANCEABLE].sort();
    const validatorIds = [...ROMANCE_IDS].sort();
    if (JSON.stringify(runtimeIds) !== JSON.stringify(validatorIds)) {
      errors.push(`romance validator IDs ${validatorIds.join(",")} != runtime IDs ${runtimeIds.join(",")}`);
    }
    if (typeof scenes === "undefined" || !scenes || typeof scenes !== "object") {
      console.error("[Sunsplitter validate] scenes object missing");
      return { errors: ["scenes missing"], warnings: [], count: 0 };
    }
    const ids = Object.keys(scenes);
    if (ids.length === 0) errors.push("no scenes registered");
    const nextGraph = {};
    const allNexts = new Set();
    for (const id of ids) {
      const sc = scenes[id];
      if (!sc || typeof sc !== "object") { errors.push(`${id}: not an object`); continue; }
      const desc = Object.getOwnPropertyDescriptor(sc, "text");
      if (!desc && sc.text === undefined) errors.push(`${id}: missing text`);
      for (const k of Object.keys(sc)) {
        if (!ALLOWED_KEYS.has(k)) errors.push(`${id}: illegal key "${k}" (allowed: text, choices, onEnter, image, asks)`);
      }
      // SUN-CONVERSATION-01: what can be asked before anything is decided. A function that returns { who, say, answer }, two at most.
      if (sc.asks !== undefined) {
        let asks = null;
        try { asks = typeof sc.asks === "function" ? sc.asks() : null; } catch (e) { errors.push(`${id}: asks threw: ${e.message}`); }
        if (!Array.isArray(asks) || asks.length > 2 || asks.some(a => !a || !a.say || !a.answer || Object.keys(a).some(k => !["who", "say", "answer"].includes(k)))) errors.push(`${id}: asks must be a function that returns up to two of { who, say, answer }`);
      }
      const choiceList = collectChoiceLists(sc, id, errors, warnings);
      nextGraph[id] = new Set();
      if (!choiceList.length && !NO_BUTTONS.includes(id)) errors.push(`${id}: no choices`);
      choiceList.forEach((c, i) => {
        if (!c || typeof c !== "object") { errors.push(`${id}: choice[${i}] not an object`); return; }
        for (const ck of Object.keys(c)) {
          if (!ALLOWED_CHOICE_KEYS.has(ck)) errors.push(`${id}: choice[${i}] illegal key "${ck}" (allowed: ${[...ALLOWED_CHOICE_KEYS].join(", ")})`);
        }
        for (const name of unknownNames(c)) errors.push(`${id}: choice[${i}] unknown name in ${name}`);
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
            const domain = LOCKED_FLAG_VALUES[fk];
            if (domain && !domain.has(c.flag[fk])) errors.push(`${id}: choice[${i}] invalid ${fk} value ${JSON.stringify(c.flag[fk])}`);
          });
        }
      });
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
