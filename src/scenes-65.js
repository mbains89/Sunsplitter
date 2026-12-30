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
    order: "Burn for the heavy one with no lamp.", mark: "Heavy, no lamp", name: "Fuel tender nine",
    note: () => ({ signed: "Delivery signed for", rourke: "Signed for by M. Rourke", cut: "Lines cut" })[state.flags.tender]
  },
  relay: {
    sight: `is no bigger than a stove, and blinks once a minute`,
    order: "Burn for the small one that blinks.", mark: "Small, blinking", name: "The mail buoy",
    note: () => ({ given: "Letters handed over", opened: "Letters read, then handed over", held: "One letter kept back", left: "Letters left aboard it" })[state.flags.relay]
  },
  lighter: {
    sight: `is white, and has something painted down one side in red`,
    order: "Burn for the white one.", mark: "White, red paint", name: "The hospital lighter",
    note: () => ({ signed: "The book came home with you", shared: "Half left, and the lamp on", emptied: "Locker emptied", passed: "You didn't go in" })[state.flags.lighter]
  },
  barge: {
    sight: `is gray, and cut off square at both ends, and comes up on the scope as you`,
    order: "Burn for the gray one that comes up as you.", mark: "Gray, reads as you", name: "The twin's cargo section",
    note: () => ({ vault: "Vault parts brought off", seed: "Seed and tins brought off", plate: "Hull plate brought off", boots: "One crate of small boots", passed: "You didn't go in" })[state.flags.barge]
  },
  // SUN-MORE-PLACES-01, src/scenes-67.js and 68
  suite: {
    sight: `is pink, as far as anybody can tell`,
    order: "Burn for the pink one.", mark: "Pink", name: "The honeymoon suite",
    note: () => ({ bath: "Everybody had a bath", bar: "Fridge emptied", night: "You stayed the night", stripped: "You didn't go in" })[state.flags.suite]
  },
  sail: {
    sight: `is very bright, and very thin, and is coming the other way`,
    order: "Burn for the bright one that's coming the other way.", mark: "Bright, inbound", name: "The boat with a sail",
    note: () => ({ told: "You told her", won: "You told her she'd won", asked: "She'd rather not know yet", silent: "You didn't answer" })[state.flags.sail]
  },
  customs: {
    sight: `has a red light on it, and appears to have a barrier`,
    order: "Burn for the one with the red light.", mark: "Red light, barrier", name: "The customs post",
    note: () => ({ signed: "You signed for them", all: "Everybody signed for them", cargo: "Declared as goods", passed: "Nothing to declare" })[state.flags.customs]
  },
  knock: {
    sight: `is small and black, and doesn't show anything at all, except that it is there`,
    order: "Burn for the small black one.", mark: "Small, black", name: "The door",
    note: () => ({ stores: "Stores brought off", shut: "Welded shut again", open: "Left open, lamp on", left: "Never opened" })[state.flags.knock]
  },
  // SUN-MORE-PLACES-02, src/scenes-95.js and 96
  hive: {
    sight: `is warm, and hums on every channel at once`,
    order: "Burn for the one that hums.", mark: "Warm, humming", name: "The beehives",
    note: () => ({ aboard: "They came home with you", honey: "One comb brought off", told: "You told them", passed: "You didn't go in" })[state.flags.hive]
  },
  diner: {
    sight: `has a sign on it that is still lit, and that appears to be a cup of coffee`,
    order: "Burn for the cup of coffee.", mark: "A lit sign, a cup", name: "The all-night diner",
    note: () => ({ closed: "Closed", open: "Open all night", truth: "Open, in case" })[state.flags.diner_end] || (state.flags.diner === "passed" ? "You put out the sign" : "")
  },
  probe: {
    sight: `is very small, and very old, and is saying something, quite quietly`,
    order: "Burn for the small old one.", mark: "Small, talking", name: "The old probe",
    note: () => ({ company: "Answered every nine hours", names: "Your names are on it", battery: "Running on your battery", stripped: "Gone quiet", passed: "You didn't disturb it" })[state.flags.probe]
  },
  mirror: {
    sight: `is as big as a field, and completely flat, and has nothing on it whatever`,
    order: "Burn for the big flat one.", mark: "Big, flat, blank", name: "The mirror",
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
  return leg === "first" ? marks.slice(0, 2) : leg === "second" ? marks.slice(2, 4) : [];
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
      let t = `There are two marks on the board at the start of the watch.

One is behind you. It is a light, very faint and very green, and it has been following the ship for longer than anybody likes to admit.

The other isn't a light. It is a line in the attitude log. Something is nudging the ring, a very little, and then a while later it does it again.`;
      if (isAlive("mira")) t += `\n\n"I can run down one of these today," says Mira. "One. Everybody who comes past tells me which. I'd like it to be you who picks, so that they'll stop."`;
      else if (isAlive("elias")) t += `\n\n"Hands for one of these today," says Elias. "The other gets what's left. Your call, Commander."`;
      else t += `\n\nThere are enough hands to chase one of them today. The other gets whatever is left.`;
      return t;
    },
    choices: [
      { text: "The green light first.", next: "act2_tether_sighting", flag: { course: "annex" } },
      { text: "The fault in the log first.", next: "act3_reckoning_pattern", flag: { course: "blister" } }
    ]
  },

  // PRE: a rescue is over | WRITES: none on entry; +2 integrity for keeping the burn | DEATH: none | IMAGE: the map
  course_open: {
    onEnter: () => { if (!courseReach().length) return courseNext(); },
    text: () => {
      const told = toldOtherwise("course_open"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-01
      if (told) return told;
      const reach = courseReach(), second = state.flags.course_leg === "second";
      if (reach.length === 1) {
        return `The tender's fuel is sitting in the small tanks, and it is good for exactly one more stop.

The other mark is still there. It ${COURSE_PLACES[reach[0]].sight}.`;
      }
      let t = second
        ? `The small tanks have filled again, the way they do, from the drips and ends of everything else. There is one short burn in them, out and back.`
        : `There is a little left in the small tanks. It is no use for a rescue, or for a landing. It is good for one short burn, out and back.`;
      t += `

${second ? `There are two marks inside that reach, in opposite directions.` : `The mark you left for later is still on the board, and it needs more than that. But there are two others, close in, in opposite directions.`}

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
      // The second time of asking, nobody says again what they said at the first.
      const blister = state.flags.course === "blister", eased = !courseSeen().length;
      if (second && blister && isAlive("jiro")) t += `\n\n"Two more," says Jiro. "I have the positions. Somebody had a thumb on one of them, so I've drawn it again."`;
      else if (isAlive("jiro")) t += `\n\n"I can place them both to the meter," says Jiro. "Please don't ask me what they are. Everybody asks me what they are. That's a different trade."`;
      else if (second && isAlive("elias")) t += `\n\n"Same terms," says Elias. "You get one. You don't get to know about the other."`;
      else if (isAlive("elias")) t += `\n\n"One of them," says Elias. "I'd want to know what I was leaving behind me, too. You don't get that."`;
      if (second && isAlive("mira")) t += eased
        ? `\n\n"Or the frames again," says Mira. "There's always another frame."`
        : `\n\n"The frames aft have not gone anywhere," says Mira. "They only sound as if they're about to."`;
      else if (isAlive("mira")) t += `\n\n"Or neither," says Mira. "There are frames aft that are hurting, and I asked first. I've asked four times. It's in the log."`;
      return t;
    },
    get choices() {
      const reach = courseReach(), opts = reach.map(key => ({ text: COURSE_PLACES[key].order, next: "stop_" + key }));
      if (reach.length === 1) opts.push({ text: "Leave that one alone. Spend the burn on easing the hull.", next: courseNext(), flag: { course_spare: "used" }, effects: { integrity: 2 },
        reply: [`The hull settles, all the way along, like somebody sitting down. The mark slides off the edge of the board during the night.`] });
      else opts.push({ text: "Neither. Spend the burn on easing the hull.", next: courseNext(), effects: { integrity: 2 },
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
    else if (state.scene === "course_men") ahead.push({ kind: "light", label: place.mark, side: true, astern: key === "annex" });
    if (i < done) for (const mark of courseOffers(legs[i])) {
      const at = COURSE_PLACES[mark];
      if (courseSeen().includes(mark)) past.push({ kind: "reached", label: at.name, note: at.note() || "", side: true });
      else if (openMarks.includes(mark)) ahead.unshift({ kind: "light", label: at.mark, side: true });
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

// near: only the ship, the last place behind it and the marks in reach, for the screens where a stop is picked.
function courseMapHtml(near) {
  let { past, ahead } = courseStations();
  if (near) { past = past.filter(at => at.kind !== "missed").slice(-1); ahead = ahead.filter(at => at.side); }
  const rows = [...ahead].reverse().filter(at => !at.astern).concat({ kind: "here", label: "You are here" }, ahead.filter(at => at.astern), [...past].reverse());
  const ROW = 52, BEND = [0, 13, 22, 13, 0, -11, -16, -9];
  const points = rows.map((at, i) => ({ ...at, y: 30 + i * ROW, x: 44 + BEND[(rows.length - i) % BEND.length] }));
  const line = points.slice(1).reduce((d, p, i) => {
    const from = points[i], mid = (from.y + p.y) / 2;
    return d + ` C${from.x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}`;
  }, `M${points[0].x} ${points[0].y}`);
  const here = points.findIndex(at => at.kind === "here"), height = 60 + (rows.length - 1) * ROW;
  // The numbers behind on Sela's card: twenty-three places, from Earth to a little way ahead. A place that falls on a name is still drawn, under it.
  const beads = near || !state.flags.list_chart ? "" : Array.from({ length: 23 }, (_, i) => {
    const y = points.at(-1).y + (points[here].y - ROW * 0.7 - points.at(-1).y) * (i + 1) / 23, k = Math.min(points.length - 2, Math.max(0, points.findIndex(p => p.y > y) - 1)), a = points[k], b = points[k + 1];
    let lo = 0, hi = 1; // the line is a curve: find where along it this height is
    for (let n = 0; n < 12; n++) { const t = (lo + hi) / 2, m = (a.y + b.y) / 2, at = (1 - t) ** 3 * a.y + 3 * t * (1 - t) * m + t ** 3 * b.y; if (at < y) lo = t; else hi = t; }
    const x = a.x * (1 - lo) ** 2 * (1 + 2 * lo) + b.x * lo ** 2 * (3 - 2 * lo);
    return `<circle class="course-yellow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`;
  }).join("");
  const stars = Array.from({ length: rows.length * 5 }, (_, i) => `<circle class="course-star" cx="${(i * 97 + 31) % 332 + 4}" cy="${(i * 61 + 17) % height}" r="${i % 4 ? 0.7 : 1.2}"/>`).join("");
  const marks = points.map(at => {
    const x = at.side ? at.x + 38 : at.x, r = at.kind === "planet" ? 11 : at.kind === "start" ? 9 : 6;
    return (at.side ? `<path class="course-spur" d="M${at.x} ${at.y + 14} L${x} ${at.y}"/>` : "") +
      (at.kind === "here" ? `<circle class="course-ring" cx="${x}" cy="${at.y}" r="13"/>` : "") +
      `<circle class="course-dot course-${at.kind}" cx="${x}" cy="${at.y}" r="${r}"/>` +
      (at.kind === "missed" || at.kind === "light" ? `<text class="course-q" x="${x}" y="${at.y + 3.5}">?</text>` : "") +
      `<text class="course-label course-label-${at.kind}" x="${x + 22}" y="${at.note ? at.y - 1 : at.y + 5}">${escapeHtml(at.label)}</text>` +
      (at.note ? `<text class="course-note" x="${x + 22}" y="${at.y + 14}">${escapeHtml(at.note)}</text>` : "");
  }).join("");
  const said = [...past, { label: "you are here" }, ...ahead].map(at => at.label + (at.note ? ` (${at.note.toLowerCase()})` : "")).join(", ") + (beads ? ". Twenty-three yellow rings along the way" : "");
  return `<svg class="course-map" viewBox="0 0 340 ${height}" role="img" aria-label="${escapeHtml(`Course map, from Earth outward: ${said}.`)}">${stars}` +
    `<path class="course-line course-line-ahead" d="${line}"/><path class="course-line" d="${line}" pathLength="${rows.length - 1}" stroke-dasharray="0 ${here} ${rows.length}"/>${beads}${marks}</svg>`;
}

function courseSceneMapHtml(id) {
  return id === "course_men" || id === "course_open" ? courseMapHtml(true) : id === "list_chart" ? courseMapHtml() : ""; // SUN-SELA-ARC-01
}
