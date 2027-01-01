// Sunsplitter — scenes-65.js
// SUN-COURSE-MAP-01 (L-068): the course map, and the points in a run where the Commander picks the next stop.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: course_men, course_open, course_back
// SPINE: courseHandoff() reads where a scene is sending the player, as eventHandoff() does. The first hand-off to
//   the annex opens course_men (which light first). The end of each rescue opens course_open (two marks, fuel for
//   one). course_back sends the player on. A run with no course_marks (a save from before) plays the written route.
// STATE WRITES: flags course, course_leg, course_seen, course_spare; +2 integrity for keeping the burn.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every named line is gated on isAlive, which also covers a man not
//   yet aboard. The marks are described by what a scope can see, and never by what is there.
// IMAGE: none. The map is drawn in the picture's place.
// CHRONOLOGY: VC-05, from the private hours to the vault face.
// ═════════════════════════════════════════════════════════════════

// sight: what the scope shows, after "One" or "The other". order: the choice. mark: the map before it is reached. name, note: the map after.
// Add a place here, its key to COURSE_MARKS (src/state.js), and its scenes from stop_<key> to course_back.
const COURSE_PLACES = {
  tender: {
    sight: `is heavy and cold, and shows no lamp at all`,
    order: "Go to the heavy one with no lamp.", mark: "Heavy, no lamp", name: "Fuel tender nine",
    note: () => ({ signed: "Delivery signed for", rourke: "Signed for by M. Rourke", cut: "Lines cut" })[state.flags.tender]
  },
  relay: {
    sight: `is no bigger than a stove, and blinks once a minute`,
    order: "Go to the small one that blinks.", mark: "Small, blinking", name: "The mail buoy",
    note: () => ({ given: "Letters handed over", opened: "Letters read, then handed over", held: "One letter kept back", left: "Letters left aboard it" })[state.flags.relay]
  },
  lighter: {
    sight: `is white, and has something painted down one side in red`,
    order: "Go to the white one.", mark: "White, red paint", name: "The hospital lighter",
    note: () => ({ signed: "The book came home with you", shared: "Half left, and the lamp on", emptied: "Locker emptied", passed: "You didn't go in" })[state.flags.lighter]
  },
  barge: {
    sight: `is gray, and cut off square at both ends, and comes up on the scope as you`,
    order: "Go to the gray one that comes up as you.", mark: "Gray, reads as you", name: "The twin's cargo section",
    note: () => ({ vault: "Vault parts brought off", seed: "Seed and tins brought off", plate: "Hull plate brought off", boots: "One crate of small boots", passed: "You didn't go in" })[state.flags.barge]
  },
  // SUN-MORE-PLACES-01, src/scenes-67.js and 68
  suite: {
    sight: `is pink, as far as anybody can tell`,
    order: "Go to the pink one.", mark: "Pink", name: "The honeymoon suite",
    note: () => ({ bath: "Everybody had a bath", bar: "Fridge emptied", night: "You stayed the night", stripped: "You didn't go in" })[state.flags.suite]
  },
  sail: {
    sight: `is very bright, and very thin, and is coming the other way`,
    order: "Go to the bright one that's coming the other way.", mark: "Bright, inbound", name: "The boat with a sail",
    note: () => ({ told: "You told her", won: "You told her she'd won", asked: "She'd rather not know yet", silent: "You didn't answer" })[state.flags.sail]
  },
  customs: {
    sight: `has a red light on it, and appears to have a barrier`,
    order: "Go to the one with the red light.", mark: "Red light, barrier", name: "The customs post",
    note: () => ({ signed: "You signed for them", all: "Everybody signed for them", cargo: "Declared as goods", passed: "Nothing to declare" })[state.flags.customs]
  },
  knock: {
    sight: `is small and black, and doesn't show anything at all, except that it is there`,
    order: "Go to the small black one.", mark: "Small, black", name: "The door",
    note: () => ({ stores: "Stores brought off", shut: "Welded shut again", open: "Left open, lamp on", left: "Never opened" })[state.flags.knock]
  },
  // SUN-MORE-PLACES-02, src/scenes-95.js and 96
  hive: {
    sight: `is warm, and hums on every channel at once`,
    order: "Go to the one that hums.", mark: "Warm, humming", name: "The beehives",
    note: () => ({ aboard: "They came home with you", honey: "One comb brought off", told: "You told them", passed: "You didn't go in" })[state.flags.hive]
  },
  diner: {
    sight: `has a long window in it that is still lit, with what appears to be a cup of coffee on the sill`,
    order: "Go to the cup of coffee.", mark: "A lit window, a cup", name: "The all-night diner",
    note: () => ({ closed: "Closed", open: "Open all night", truth: "Open, in case" })[state.flags.diner_end] || (state.flags.diner === "passed" ? "You put out the light" : "")
  },
  probe: {
    sight: `is very small, and very old, and is saying something, quite quietly`,
    order: "Go to the small old one.", mark: "Small, talking", name: "The old probe",
    note: () => ({ company: "Answered every nine hours", names: "Your names are on it", battery: "Running on your battery", stripped: "Gone quiet", passed: "You didn't disturb it" })[state.flags.probe]
  },
  mirror: {
    sight: `is as big as a field, and completely flat, and has nothing on it whatever`,
    order: "Go to the big flat one.", mark: "Big, flat, blank", name: "The mirror",
    note: () => ({ lit: "You saw yourselves", hull: "Every mark drawn", home: "Turned toward home", cut: "Foil brought off" })[state.flags.mirror]
  }
};

const COURSE_RESCUES = {
  annex: { who: "tomas", from: "act2_tether_sighting", name: "The agri-annex", mark: "A green light, astern" },
  blister: { who: "jiro", from: "act3_reckoning_pattern", name: "The severed blister", mark: "A fault in the log" }
};
const COURSE_PICK = { annex: "blister", blister: "annex" };
const COURSE_AFTER = "act3_vault_face";

// Where the route goes on from here: the other rescue, then the vault.
function courseNext() {
  const f = state.flags;
  if (!COURSE_RESCUES[f.course]) return "act3_spine_next";
  return f.course_leg === "first" ? COURSE_RESCUES[COURSE_PICK[f.course]].from : COURSE_AFTER;
}
// The marks offered after a rescue, and the ones already reached.
function courseOffers(leg) {
  const marks = String(state.flags.course_marks || "").split("-").filter(key => COURSE_PLACES[key]);
  return leg === "first" ? marks.slice(0, 2) : leg === "second" && !bigRun() ? marks.slice(2, 4) : []; // SUN-BIG-ORDERS-01: one trip to a run
}
function courseSeen() {
  return String(state.flags.course_seen || "").split("-").filter(Boolean);
}
// The marks there is still fuel for: one stop after each rescue, and one more on the tender's fuel.
function courseReach() {
  const offers = courseOffers(state.flags.course_leg), seen = courseSeen();
  const left = offers.filter(key => !seen.includes(key));
  return left.length === offers.length || state.flags.course_spare === "yes" ? left : [];
}

// Called by showScene for every scene that is walked into, never on a resume.
function courseHandoff(id) {
  const f = state.flags;
  if (!f.course_marks) return id;
  if (!f.course) return id === "act2_tether_sighting" && !rescueSettled("jiro") ? "course_men" : id;
  if (id.startsWith("stop_")) {
    const key = id.slice(5), seen = courseSeen();
    if (!seen.includes(key)) {
      if (courseOffers(f.course_leg).some(other => seen.includes(other))) f.course_spare = "used";
      f.course_seen = [...seen, key].join("-");
    }
    return id;
  }
  // A rescue is over when the story moves on to what follows it, whether or not the man came aboard.
  const other = COURSE_RESCUES[COURSE_PICK[f.course]].from;
  const over = !f.course_leg ? (f.course === "annex" ? other : COURSE_AFTER)
    : f.course_leg === "first" ? (f.course === "annex" ? COURSE_AFTER : COURSE_RESCUES[f.course].from) : null;
  if (id !== over) return id;
  f.course_leg = f.course_leg ? "second" : "first";
  return "course_open";
}

registerScenes({

  // PRE: private hours over, neither man aboard | WRITES: course, by choice | DEATH: none | IMAGE: the map
  course_men: {
    text: () => {
      const told = toldOtherwise("course_men"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
      // SUN-ONE-VOICE-01: a conversation. Which of them speaks goes by who's living.
      const mira = isAlive("mira"), elias = isAlive("elias");
      let t = `Two things in the night log need looking into, and nobody can explain either of them.

${mira ? "Mira: One's a light. It's a long way behind us, and it's green, and it has been keeping up with us for days." : "One is a light. It's a long way behind the ship, and it's green, and it has been keeping up with you for days."}

${elias ? "Elias: The other's in the ring. Something nudges it, a very little. A while later it does it again." : "The other is in the ring. Something nudges it, a very little, and a while later it does it again."}`;
      if (mira) t += `\n\nMira: I've got people enough to go after one of them today. The other has to wait. Which one first?`;
      else if (elias) t += `\n\nElias: I've got hands for one of them today. The other has to wait. Which one first, Commander?`;
      else t += `\n\nThere are people enough to go after one of them today. Which one first?`;
      return t;
    },
    choices: [
      { text: "The green light first.", next: "act2_tether_sighting", flag: { course: "annex" } },
      { text: "The fault in the log first.", next: "act3_reckoning_pattern", flag: { course: "blister" } }
    ]
  },

  // PRE: a rescue is over | WRITES: none on entry; +2 integrity for keeping the burn | DEATH: none | IMAGE: the map
  course_open: {
    onEnter: () => { if (!courseReach().length || (bigRun() && state.flags.course_leg === "second")) return courseNext(); }, // SUN-BIG-ORDERS-01: one trip to a run
    text: () => {
      const told = toldOtherwise("course_open"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-01
      if (told) return told;
      const reach = courseReach(), second = state.flags.course_leg === "second";
      const mira = isAlive("mira");
      if (reach.length === 1) {
        return `The tender's fuel is sitting in the small tanks, and it is good for exactly one more stop.

The other mark is still there. It ${COURSE_PLACES[reach[0]].sight}. Do you go and see?`;
      }
      let t = `${second ? `The small tanks have filled again. There is one more short burn in them, out and back.` : `There is a little fuel in the small tanks. It is good for one short trip, out and back.`} Two strange things are close enough to go and look at, and there is only enough for one.

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
      // The second time of asking, nobody says again what they said at the first.
      const blister = state.flags.course === "blister", eased = !courseSeen().length;
      if (second && blister && isAlive("jiro")) t += `\n\nJiro: Two more. Somebody had a thumb on one of them, so I've drawn it again.`;
      else if (isAlive("jiro")) t += `\n\nJiro: I can place them both to the meter. Please don't ask me what they are.`;
      else if (second && isAlive("elias")) t += `\n\nElias: Same terms. You get one. You don't get to know about the other.`;
      else if (isAlive("elias")) t += `\n\nElias: One of them. I'd want to know what I was leaving behind me, too. You don't get that.`;
      if (second && mira) t += eased
        ? `\n\nMira: Or give the fuel to the hull again. There's always another frame.`
        : `\n\nMira: Or give the fuel to the hull. The frames aft sound as if they're about to go.`;
      else if (mira) t += `\n\nMira: Or give the fuel to the hull. I've asked four times. It's in the log.`;
      t += `\n\n${mira ? `Mira: What's it for, this time?` : `What do you want it for?`}`;
      return t;
    },
    get choices() {
      const reach = courseReach(), opts = reach.map(key => ({ text: COURSE_PLACES[key].order, next: "stop_" + key }));
      if (reach.length === 1) opts.push({ text: "Leave it alone. Give the fuel to the hull.", next: courseNext(), flag: { course_spare: "used" }, effects: { integrity: 2 },
        reply: [`The hull settles, all the way along, like somebody sitting down. The mark slides off the edge of the board during the night.`] });
      else opts.push({ text: "Neither. Give the fuel to the hull.", next: courseNext(), effects: { integrity: 2 },
        reply: [state.flags.course_leg === "second" ? `You give this one to the hull. Aft, a long low note that everybody had taken for a pump stops, and people come out of their berths to ask what the matter is. The two marks go by in the night, one on each side.`
          : `The burn is so gentle that nobody spills anything. Somewhere aft, a frame that has been complaining since the breach stops. Both marks slide off the edge of the board during the night.`] });
      return opts;
    }
  },

  // PRE: any stop's exit | Always a redirect; the text is only for a save that lands here | IMAGE: none
  course_back: {
    onEnter: () => (courseReach().length && state.flags.course_spare === "yes" ? "course_open" : courseNext()),
    text: `The ship comes back to its heading.`,
    get choices() { return [{ text: "Go on.", next: courseNext() }]; }
  }

});

// ─── The map ─────────────────────────────────────────────────────
// Drawn from the run's own flags each time it is opened, and kept nowhere. It names only what the player has
// seen. A mark that was never reached stays "Unknown contact" for the rest of the run.

// Two lists, each from Earth outward: behind the ship, and ahead of it.
function courseStations() {
  const f = state.flags, past = [{ kind: "start", label: "Earth", note: "Behind you" }], ahead = [];
  if (f.signal === "chase") past.push(f.tug ? { kind: "reached", label: "The pad tug", note: f.tug === "shut" ? "Hatch left shut" : "You went aboard" } : { kind: "reached", label: "The looping signal" });
  else if (f.signal) past.push({ kind: "missed", label: "The looping signal", note: "Never followed" });

  // SUN-REVIEW-GPT-SCREENS-01: with the tender's fuel aboard, the marks that are left stay in reach until the choice comes round again.
  const openMarks = state.scene === "course_open" || (f.course_spare === "yes" && state.scene.split("_")[0] === "tender") ? courseReach() : [];
  const legs = ["first", "second"], done = f.course_leg ? legs.indexOf(f.course_leg) + 1 : 0;
  (f.course === "blister" ? ["blister", "annex"] : ["annex", "blister"]).forEach((key, i) => {
    const place = COURSE_RESCUES[key], name = crew[place.who].first;
    if (isRecovered(place.who)) past.push({ kind: "reached", label: place.name, note: `${name} came aboard` });
    else if (state.dead.includes(place.who)) past.push({ kind: "missed", label: place.name, note: `${name} was left behind` });
    else if (f.course) ahead.push({ kind: "light", label: i === done && !["course", "stop", ...COURSE_MARKS].includes(state.scene.split("_")[0]) ? place.name : place.mark, astern: key === "annex" });
    else if (state.scene === "course_men") ahead.push({ kind: "light", label: place.mark, side: true, astern: key === "annex", go: ["annex", "blister"].indexOf(key) });
    if (i < done) for (const mark of courseOffers(legs[i])) {
      const at = COURSE_PLACES[mark];
      if (courseSeen().includes(mark)) past.push({ kind: "reached", label: at.name, note: at.note() || "", side: true });
      else if (openMarks.includes(mark)) ahead.unshift({ kind: "light", label: at.mark, side: true, go: openMarks.indexOf(mark) });
      else past.push({ kind: "missed", label: "Unknown contact", note: "Never reached", side: true });
    }
  });
  if (isRecovered("vess")) past.push({ kind: "reached", label: "Dawnbreak", note: "Vess came aboard" });
  else if (state.dead.includes("vess")) past.push({ kind: "missed", label: "Dawnbreak", note: "Vess was left behind" });
  // SUN-SELA-ARC-01, src/scenes-137.js: the boat that keeps up with the ship.
  const boat = { kind: "boat", label: f.list_boat && f.list_boat !== "passed" || state.scene === "list_boat" ? "The boat with one seat" : "A yellow lamp" };
  if (f.list_chart && !f.list_boat) ahead.unshift({ ...boat, note: "Keeping up with you", side: true });
  else if (f.list_boat) past.push({ ...boat, side: true, note: ({ hers: "Sela told it no", no: "You told it no", lied: "Gone home happy", stripped: "Lamp put out", passed: "It fell behind" })[f.list_boat] });
  if (f.planet || f.position_certain) ahead.push({ kind: "planet", label: "The rogue planet", note: f.planet === "committed" ? "Course set" : f.planet === "deferred" ? "Told to wait" : "No order given" });
  else ahead.push({ kind: "none", label: "No course set" });
  return { past, ahead };
}

// SUN-MAP-LOOK-01: the little ships and stations, each by the name it has on the map, with how wide and how tall it is drawn. The
// pictures are images/map_<name>.webp, made with GPT Image 2.6 (picked by Manraj). One is asked for only once its place has a name.
const COURSE_SHAPES = {
  "Earth": ["earth", 212, 212], "The rogue planet": ["planet", 92, 92], "The pad tug": ["tug", 74, 58], "The looping signal": ["signal", 60, 60], "Dawnbreak": ["dawnbreak", 88, 53],
  "The agri-annex": ["annex", 80, 62], "The severed blister": ["blister", 66, 58], "Fuel tender nine": ["tender", 72, 56], "The mail buoy": ["relay", 62, 48],
  "The hospital lighter": ["lighter", 74, 58], "The twin's cargo section": ["barge", 70, 54], "The honeymoon suite": ["suite", 60, 53], "The boat with a sail": ["sail", 62, 62],
  "The customs post": ["customs", 74, 58], "The door": ["knock", 70, 54], "The beehives": ["hive", 62, 55], "The all-night diner": ["diner", 64, 56], "The old probe": ["probe", 60, 53], "The mirror": ["mirror", 70, 54]
};
function courseShapeHtml(at, x) {
  const shape = COURSE_SHAPES[at.label];
  if (!shape) return "";
  const [name, w, h] = shape;
  if (name !== "earth") x = Math.min(x, 146 - w / 2); // clear of the names, which begin at 152
  return `<image class="course-shape${at.kind === "missed" ? " course-lost" : ""}" href="images/map_${name}.webp" x="${x - w / 2}" y="${name === "earth" ? at.y - 66 : at.y - h / 2}" width="${w}" height="${h}"/>`;
}

// near: only the ship, the last place behind it and the marks in reach, for the screens where a stop is picked.
function courseMapHtml(near) {
  let { past, ahead } = courseStations();
  if (near) { past = past.filter(at => at.kind !== "missed").slice(-1); ahead = ahead.filter(at => at.side); }
  const rows = [...ahead].reverse().filter(at => !at.astern).concat({ kind: "here", label: "You are here" }, ahead.filter(at => at.astern), [...past].reverse());
  const ROW = near ? 60 : 56, TOP = near ? 40 : 52, LABEL = 152, BEND = [0, 16, 27, 16, 0, -14, -20, -11];
  const points = rows.map((at, i) => ({ ...at, y: TOP + i * ROW, x: 62 + BEND[(rows.length - i) % BEND.length] }));
  const line = points.slice(1).reduce((d, p, i) => {
    const from = points[i], mid = (from.y + p.y) / 2;
    return d + ` C${from.x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}`;
  }, `M${points[0].x} ${points[0].y}`);
  const here = points.findIndex(at => at.kind === "here"), height = points.at(-1).y + (near ? 40 : 56);
  // The numbers behind on Sela's card: twenty-three places, from Earth to a little way ahead. A place that falls on a ship is still drawn, under it.
  const beads = near || !state.flags.list_chart ? "" : Array.from({ length: 23 }, (_, i) => {
    const y = points.at(-1).y + (points[here].y - ROW * 0.7 - points.at(-1).y) * (i + 1) / 23, k = Math.min(points.length - 2, Math.max(0, points.findIndex(p => p.y > y) - 1)), a = points[k], b = points[k + 1];
    let lo = 0, hi = 1; // the line is a curve: find where along it this height is
    for (let n = 0; n < 12; n++) { const t = (lo + hi) / 2, m = (a.y + b.y) / 2, at = (1 - t) ** 3 * a.y + 3 * t * (1 - t) * m + t ** 3 * b.y; if (at < y) lo = t; else hi = t; }
    const x = a.x * (1 - lo) ** 2 * (1 + 2 * lo) + b.x * lo ** 2 * (3 - 2 * lo);
    return `<circle class="course-yellow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`;
  }).join("");
  const asking = near && ["course_men", "course_open"].includes(state.scene);
  const worlds = points.filter(at => at.kind === "planet" || at.kind === "start").map(at => courseShapeHtml(at, at.x)).join("");
  const marks = points.map(at => {
    const x = at.side ? at.x + 36 : at.x, y = at.y, tap = asking && at.kind === "light";
    const glow = { light: ["blue", 27], boat: ["yellow", 22], here: ["amber", 48] }[at.kind];
    const drawn = (at.side ? `<path class="course-spur" d="M${at.x} ${y + 16} Q${at.x + 8} ${y + 2} ${x} ${y}"/>` : "") +
      (glow ? `<circle cx="${x}" cy="${y}" r="${glow[1]}" fill="url(#map-glow-${glow[0]})"/>` : "") +
      (at.kind === "here" ? `<image class="course-shape" href="images/map_ship.webp" x="${x - 50}" y="${y - 36}" width="100" height="73"/><path class="course-ring" transform="translate(${x - 54} ${y - 54}) scale(4.5)" d="M12.6 2.9C6.8 2.7 2.9 6.9 3 12.2c.1 5.3 4.3 8.9 9.3 8.8 5.2-.1 8.8-4.1 8.7-9.2C20.9 6.9 17.3 3.3 11.5 3.3"/>` : "") +
      (at.kind === "reached" || at.kind === "missed" ? courseShapeHtml(at, x) : "") +
      (at.kind === "light" || at.kind === "boat" ? `<circle class="course-dot course-${at.kind}" cx="${x}" cy="${y}" r="4"/>` : "") +
      (at.kind === "light" ? `<path class="course-sight" d="M${x} ${y - 19} v9 m0 20 v9 M${x - 19} ${y} h9 m20 0 h9 M${x - 12} ${y} a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0"/>` : "") +
      (at.kind === "missed" ? `<path class="course-cross" d="M${x - 4} ${y - 4} l8 8 m0 -8 l-8 8 M${x - 10} ${y} a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0"/>` : "") +
      (at.kind === "none" ? `<circle class="course-cross course-ahead" cx="${x}" cy="${y}" r="16"/>` : "") +
      (tap ? `<rect class="course-button" x="${LABEL - 11}" y="${y - 22}" width="${340 - LABEL + 1}" height="44" rx="3"/><path class="course-go" d="M318 ${y - 5} l5 5 l-5 5"/>` : "") +
      `<text class="course-label course-label-${at.kind}" x="${LABEL}" y="${at.note ? y - 1 : y + 5}">${escapeHtml(at.label)}</text>` +
      (at.note ? `<text class="course-note" x="${LABEL}" y="${y + 15}">${escapeHtml(at.note)}</text>` : "");
    return tap ? `<g class="course-tap" data-go="${at.go}">${drawn}</g>` : drawn;
  }).join("");
  const said = [...past, { label: "you are here" }, ...ahead].map(at => at.label + (at.note ? ` (${at.note.toLowerCase()})` : "")).join(", ") + (beads ? ". Twenty-three yellow rings along the way" : "");
  const light = (name, color, strength) => `<radialGradient id="map-glow-${name}"><stop offset="0" stop-color="${color}" stop-opacity="${strength}"/><stop offset=".45" stop-color="${color}" stop-opacity="${strength * 0.28}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  return `<svg class="course-map" viewBox="0 0 340 ${height}" role="img" aria-label="${escapeHtml(`Course map, from Earth outward: ${said}.`)}">` +
    `<defs>${light("blue", "#7fe0f5", 0.85)}${light("yellow", "#ffc93a", 0.95)}${light("amber", "#f2a13e", 0.42)}</defs><image href="images/map_sky.webp" width="340" height="${height}" preserveAspectRatio="xMidYMid slice"/>` +
    `<path class="course-line course-line-ahead" d="${line}"/>${worlds}<path class="course-line course-line-glow" d="${line}" pathLength="${rows.length - 1}" stroke-dasharray="0 ${here} ${rows.length}"/><path class="course-line" d="${line}" pathLength="${rows.length - 1}" stroke-dasharray="0 ${here} ${rows.length}"/>${beads}${marks}</svg>`;
}

// SUN-MAP-LOOK-01: a tap on a mark, or on a shut room (src/scenes-120.js), finds its button: data-go is its place in the scene's own list, before
// orderedChoices. The buttons are the order; the drawing only points.
function drawingTap(event) {
  const spot = event.target && event.target.closest ? event.target.closest("#story [data-go]") : null, list = document.getElementById("choices");
  if (!spot || !list) return;
  const choices = scenes[state.scene].choices, order = (typeof choices === "function" ? choices() : choices)[spot.dataset.go];
  const button = order && [...list.querySelectorAll("button")].find(b => b.textContent.includes(order.text));
  if (!button) return;
  // SUN-THE-TURN-01: the buttons come with the last page, so a tap on a place goes on to it. "Read back" has the rest.
  for (let n = 0; n < 40 && sceneReveal && turnPages; n++) readOnFromControl({ detail: 1 });
  if (!button.offsetParent) return;
  for (const other of document.querySelectorAll(".drawing-picked, .drawing-pointed")) other.classList.remove("drawing-picked", "drawing-pointed");
  spot.classList.add("drawing-pointed");
  button.classList.add("drawing-picked");
  button.scrollIntoView({ block: "center", behavior: "auto" });
}
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", drawingTap);

function courseSceneMapHtml(id) {
  return id === "course_men" || id === "course_open" ? courseMapHtml(true) : id === "list_chart" ? courseMapHtml() : ""; // SUN-SELA-ARC-01
}
