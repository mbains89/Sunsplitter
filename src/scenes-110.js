// Sunsplitter — scenes-110.js
// SUN-COMMANDER-PAST-01 (L-071): who the Commander was before the ship.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: before_wake, event_before, before_breath, before_custody, before_late
// WHY: every run began as the same person. A past picked in the Commander panel (flags.before) changes the first screen,
//   what the crew say to you, one early event, Elias's file, one way through each crisis, one late scene and the ending.
// THE PASTS: BEFORE[key], one file each: src/scenes-111.js (bench, a judge), 112 (yard, a strike leader), 113 (boat, a
//   captain who lost a ship) and 114 (coat, nobody). The five scenes here read their words from there.
// SPINE, all of it only when flags.before is set. A run without it is the game exactly as it was:
//   before_wake     one more choice in wake, in place of the three written ways to meet Rourke; on to intro_lena
//   event_before    takes the place of one of the three early events the run drew (never the Deck 4 seal)
//   past_leak       the written scene, with this past's words and answers
//   before_breath   one more answer in breath_hub, offered first; on to breath_after
//   before_custody  one more answer in custody_hub, offered first; on to custody_after
//   before_late     a LATER_SCENES entry after the crisis, in the place that place_back has in other runs
// PRECONDITIONS: Lena, Elias and Rourke are aboard at wake. Every other name is read from isAlive.
// STATE WRITES: flags before (setBefore, at a new run), before_did (event_before), before_told ("elias": the bus driver told
//   him), before_end and before_with (before_late), past, rourke, breath_answer, custody_answer with custody_roll; declared
//   resources; small trust and affinity.
// DEATH EXPOSURE: before_wake only: Rourke, who dies on every route, by a cause the game already has.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive or by a reply's who. The two that Elias struck off are never named.
// CANON ADDED, true only in runs that pick it: BEFORE[key]. The Commander is never given a face, a gender or a name. The two
//   struck names and the slot that they made room for stay as Elias tells them.
// IMAGE: REUSE of people-free plates only. Wanted: a bell on a folding table; a gate with a brazier; a row of nine doors; a bus
//   at night with its lights on.
// CHRONOLOGY: VC-00 to VC-11.
// ═════════════════════════════════════════════════════════════════

const BEFORE = {};
const BEFORE_KEYS = ["bench", "yard", "boat", "coat"];
function before() { return BEFORE[state.flags.before] || null; }

// Called by beginFreshCampaign after the run has drawn everything else, so that today's ship is the same ship for everybody.
function setBefore(key) {
  if (!BEFORE_KEYS.includes(key)) return;
  state.flags.before = key;
  for (const [who, amount] of Object.entries(BEFORE[key].trust)) addTrust(who, amount);
  // The first of the drawn early events, other than the seal, gives its place to event_before.
  // SUN-BIG-ORDERS-01: a shorter run has one alarm besides the seal, and keeps it. A side story gives its place, or else nothing does.
  const left = eventsLeft(EVENT_GROUPS.act1), first = left.find(event => bigRun() ? Object.values(SIDE_EVENTS).includes(event) : !EVENT_GROUPS.act1.always.includes(event));
  if (bigRun() && !first) state.flags.act1_left = ["before", ...left].join("-");
  if (first) state.flags.act1_left = left.map(event => event === first ? "before" : event).join("-");
}

// A sentence for each of them who is living, one to a paragraph.
function beforeCrew(lines) { return Object.entries(lines).filter(([who]) => isAlive(who)).map(([, line]) => `\n\n${line}`).join(""); }
// The same, run together in one paragraph.
function beforeRoll(lines) {
  const said = Object.entries(lines).filter(([who]) => isAlive(who)).map(([, line]) => line);
  return said.length ? `\n\n${said.join(" ")}` : "";
}

// ─── Lines in other people's scenes. Text only, and called by showScene for every screen. ───
// BEFORE[key].says[scene] is { at, line, fix }. at: "end", or "last" for in front of the last paragraph. fix rewrites the
// scene's own words where this past would contradict them.
function beforeText(id, raw) {
  const said = (before() || { says: {} }).says[id];
  if (!said || raw === ABSENT_CAST_TEXT || (id === "faction_split" && nearlyAlone())) return raw;
  const text = said.fix ? said.fix(String(raw)) : String(raw), line = said.line ? said.line() : "";
  if (!line) return text;
  const paragraphs = text.trimEnd().split("\n\n");
  let at = said.at === "last" ? paragraphs.length - 1 : paragraphs.length;
  while (at > 1 && /:$/.test(paragraphs[at - 1])) at--; // a colon keeps the paragraph that it leads to
  if (at === paragraphs.length && /\?$/.test(paragraphs[at - 1])) at--; // a scene that ends on what you're asked keeps it last
  // SUN-OTHER-OPENING-01, SUN-OTHER-MIDDLE-01: a scene that ends on a question keeps it last, so the line stands before this paragraph.
  const lead = { intro_lena: "The cabinet takes two keys" }[id];
  const early = lead ? paragraphs.findIndex(p => p.startsWith(lead)) : -1;
  paragraphs.splice(early > 0 ? early : at, 0, line);
  return paragraphs.join("\n\n");
}

// wake: the way to meet Rourke that only this past has, in front of the three written ones.
let wakeWritten = scenes.wake.choices;
Object.defineProperty(scenes.wake, "choices", {
  configurable: true, enumerable: true,
  get() {
    const past = before();
    return past ? [{ ...past.wake.choice, aliveAll: ["lena", "elias", "rourke"], next: "before_wake" }, ...wakeWritten] : wakeWritten;
  },
  set(choices) { wakeWritten = choices; }
});

// past_leak: what Elias says after his own account, in every past. The first half follows the lower ring.
function beforeLeakEnd() {
  const ring = {
    vent: `"When the lower ring went, you gave the order, and you didn't look round for anybody to share it," he says. "I put that on the other side of the page. It doesn't come out even."`,
    cut: `"On the lower ring you spent the hull on two people," he says. "I put that on the other side of the page. It doesn't come out even."`,
    lent: `"On the lower ring you spent our air on two people," he says. "I put that on the other side of the page. It doesn't come out even."`,
    self: `"On the lower ring you went in yourself," he says. "I put that on the other side of the page. It doesn't come out even."`
  }[state.flags.crisis];
  return `${ring ? `\n\n${ring}` : ""}\n\nHe puts the folder back under his arm. "While they hold together, it stays shut. If they stop, I'll open it. They'd pull together against you. That's still together."`;
}

// The crises: one more entry for CRISIS_WAYS in src/scenes-101.js, which offers it first.
const BEFORE_WAY = {
  due: () => !!before(),
  get breath() { return beforeWay("breath"); },
  get custody() { return beforeWay("custody"); }
};
function beforeWay(path) {
  const way = before()[path];
  return { line: way.line, choice: { ...way.choice, next: `before_${path}` } };
}

// before_late: one of this past's three people, of those who are living. The answer given in event_before says who is asked
// first, so that it isn't always the same one.
function beforeHolder() {
  const past = before();
  if (!past) return "";
  const who = Object.keys(past.late.who), first = Math.max(0, past.event.choices.findIndex(c => c.did === state.flags.before_did));
  return [...who.slice(first), ...who.slice(0, first)].find(isAlive) || "";
}
LATER_SCENES.before_late = { due: id => quietAfterCrisis(id) && !state.flags.before_end && !!beforeHolder() };

// One line in the ending, and one fact in What Remains. Text only.
function beforeEndingLine(title) {
  const past = before();
  if (!past) return "";
  const { before_end: end, before_with: who } = state.flags;
  return (past.ends[end] || past.ends.none)(!!who && isAlive(who), title === "Fracture"); // SUN-SECOND-READING-01: a split crew
}
// The Quiet Ship has none of the other lines, and it still ought to know who you were.
function beforeQuietLine() { return before() && crisisOthers().length ? before().quiet : ""; }
function whatRemainsBeforeFact() { return before() ? before().fact : ""; }

const beforeGoOn = next => [{ text: "Go on.", next }];

registerScenes({

  // PRE: wake, by choice, with a past | WRITES: rourke, one memory; small trust | DEATH: Rourke, authored cause per past
  // IMAGE: REUSE of people-free plates, by past
  before_wake: {
    get image() { return before() ? before().wake.image : "images/medbay_dim_empty.jpg"; },
    onEnter: () => {
      const past = before();
      if (!past || state.dead.includes("rourke")) return;
      state.flags.rourke = past.wake.rourke;
      kill("rourke", past.wake.cause);
      remember(past.wake.memory);
    },
    text: () => before() ? before().wake.text() : `The watch goes on.`,
    get choices() { return before() ? before().wake.choices.map(c => ({ ...c, next: "intro_lena" })) : beforeGoOn("intro_lena"); }
  },

  // PRE: act1 draw, with a past | WRITES: before_did; declared resources | DEATH: none | IMAGE: people-free, by past
  event_before: {
    get image() { return before() ? before().event.image : "images/corridor_pressure_4.jpg"; },
    text: () => before() ? before().event.text() : `The watch goes on.`,
    get choices() { return before() ? before().event.choices.map(({ did, ...c }) => ({ ...c, next: "seal_or_food", flag: { before_did: did } })) : beforeGoOn("seal_or_food"); }
  },

  // PRE: breath_hub, with a past and two others living | WRITES: breath_answer; small trust | DEATH: none | IMAGE: people-free, by past
  before_breath: {
    get image() { return before() ? before().breath.image : "images/corridor_pressure_3.jpg"; },
    onEnter: () => { if (before()) state.flags.breath_answer = before().breath.answer; },
    text: () => before() ? before().breath.text() : `The watch goes on.`,
    get choices() { return before() ? before().breath.choices.map(c => ({ ...c, next: "breath_after" })) : beforeGoOn("breath_after"); }
  },

  // PRE: custody_hub, with a past and two others living | WRITES: custody_answer, custody_roll; small trust | DEATH: none
  // IMAGE: people-free, by past
  before_custody: {
    get image() { return before() ? before().custody.image : "images/vault_interior_alt.jpg"; },
    onEnter: () => { if (before()) { state.flags.custody_answer = before().custody.answer; state.flags.custody_roll = true; } },
    text: () => before() ? before().custody.text() : `The watch goes on.`,
    get choices() { return before() ? before().custody.choices.map(c => ({ ...c, next: "custody_after" })) : beforeGoOn("custody_after"); }
  },

  // PRE: LATER_SCENES.before_late | WRITES: before_end, before_with; small trust | DEATH: none | IMAGE: people-free, by past
  before_late: {
    get image() { return before() ? before().late.image : "images/observation_reckon_2.jpg"; },
    text: () => beforeHolder() ? before().late.who[beforeHolder()].text() : `The watch goes on.`,
    get choices() {
      const who = beforeHolder();
      if (!who) return beforeGoOn("later_back");
      return before().late.who[who].choices.map(({ end, ...c }) => ({ ...c, next: "later_back", flag: { before_end: end, before_with: who } }));
    }
  }
});
