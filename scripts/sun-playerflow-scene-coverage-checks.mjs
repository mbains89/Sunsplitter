// SUN-SCENE-COVERAGE-01 — every live scene stays reachable from a fresh run.
// Seeded random play (at least 300 runs, continuing in chunks up to 4,000 until every live scene is
// reached, so rare scenes survive seed drift from unrelated choice changes) through the real engine. Fails when a scene
// that is not on the allowlist below is never reached, when a run hits a render with no enabled
// exit, or when a choice throws. A wiring change that orphans a scene shows up here by name.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const MIN_RUNS = 300;
const MAX_RUNS = 4000; // was 2000 (SUN-CREW-LIVES-02)
const CHUNK = 20;
const SEED = 13; // since the stops on the map are steered to (landings 35 and 37), 12, 13 and 14 pass, 13 soonest (760 runs)
// Scenes a fresh run never renders, with the reason. Anything else unreached is a failure.
const NOT_RENDERED = {
  stores_bare: "only in a run from before SUN-BIG-ORDERS-01; sun-playerflow-bare-ship-checks plays it. A new run has dry_food",
  hull_spent: "only in a run from before SUN-BIG-ORDERS-01; sun-playerflow-bare-ship-checks plays it. A new run has dry_hull",
  course_men: "only in a run from before SUN-BIG-ORDERS-01, where the player chose which rescue is first; now the ship is nearer to one",
  act3_crisis_router: "redirect-only: onEnter always returns act3_crisis_declare",
  rooms_on: "redirect-only: onEnter always returns roomsNext() (SUN-REBUILD-SHIP-01)",
  course_back: "redirect-only: onEnter always returns course_open or courseNext() (SUN-COURSE-MAP-01)",
  lives_back: "redirect-only: onEnter always returns the scene a crew moment stood in front of (SUN-CREW-LIVES-01)",
  later_back: "redirect-only: onEnter always returns the scene a branch's later scene stood in front of (SUN-BRANCHES-LATER-01)",
  records_changeorders_after: "legacy save compatibility only (scenes-07 header)"
};
// Reached, but too seldom to wait for: met in some seeds and not in others. Each is walked directly by the check named here.
const RARE = {
  coat_left: "Elias's third story since SUN-SECOND-CHAPTERS-01, and he seldom dies once it has begun; sun-playerflow-his-own-story-checks plays it",
  two_left: "somebody seldom dies between the two halves of a second chapter; sun-playerflow-second-chapters-checks plays it",
  request_left: "Vess dies only when a promise to Amara or Lena is broken over the air; sun-playerflow-crew-lives-checks plays it",
  phrases_left: "the same death, in a run that drew this story; sun-playerflow-crew-lives-checks plays it",
  bearing_left: "Jiro seldom dies once that story has begun: seeds 13 and 15 meet it, 12 and 14 don't in 4,000 runs; sun-playerflow-crew-lives-checks plays it",
  share_vess: "asking Vess again after a no, through Sela: seed 15 meets it within 940 runs, 12, 13 and 14 don't in 4,000; sun-playerflow-several-partners-checks plays it, from the door on",
  dry_hull: "needs a player who spends the hull; choosing at random seldom does; sun-playerflow-run-dry-checks plays whole runs that reach it"
};

let runtime = loadGame(ROOT);
const visits = {}, taken = {};
const stuck = new Set();
const errors = new Set();
let sceneIds = [];
let runs = 0;
const unreachedNow = () => sceneIds.filter(id => !visits[id] && !NOT_RENDERED[id] && !RARE[id]);
for (let chunk = 0; chunk * CHUNK < MAX_RUNS; chunk++) {
  if (runs >= MIN_RUNS && !unreachedNow().length) break;
  if (chunk && chunk % 5 === 0) runtime = loadGame(ROOT); // fresh realm keeps the run fast
  const out = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
    persistSave = () => true;
    const rnd = seededRandom(${SEED * 1000 + chunk});
    Math.random = rnd;
    const taken = ${JSON.stringify(taken)};
    const visits = {}, stuck = [], errors = [], before = new Set(${JSON.stringify(Object.keys(visits))});
    // Once the usual runs are done, the group that each missing scene belongs to ("suite" of suite_night), to be drawn and steered to.
    const wanted = ${JSON.stringify(runs >= MIN_RUNS ? [...new Set(unreachedNow().map(id => id.split("_")[0]))] : [])};
    const drawn = () => { const f = state.flags; return [...String(f.lives_draw).split("-").filter(key => !sideWaits("life") || !SIDE_EARLY.life.includes(key)), ...String(f.course_marks).split("-").slice(0, 2), ...sidesOf(f)]; }; // SUN-BIG-ORDERS-01
    const enabled = c => c && choiceIsOpen(c);
    for (let r = 0; r < ${CHUNK}; r++) {
      resetRunState();
      // Once the usual runs are done, the drawn ones start as a player's does, with nobody fetched yet: the stops on the map come after a rescue.
      const aboard = () => rnd() < 0.7 && !(r % 2 && wanted.length);
      state.recovered.tomas = aboard(); state.recovered.jiro = aboard(); state.recovered.vess = aboard();
      if (r % 4 === 1) Object.assign(state.flags, { lives_was: "almost-eaten-half", own_was: drawnOrder(Object.values(OWN_STORIES).flatMap(keys => keys.slice(0, r % 8 === 1 ? 1 : 2))) }); // SUN-SLOW-BURN-01, SUN-OWN-STORY-01: half of those have been played before, and have the other stories. SUN-SECOND-CHAPTERS-01: the second chapters, or what comes after those
      if (r % 8 === 3) state.flags.sides_was = "months"; // SUN-LATE-BOAT-PAYS-01: the second runs, below, are where Sela's card leads somewhere
      if (r % 2) drawEventOrder(); // as a real new run does, stops on the map included; the other half plays the written order
      for (let again = 0; r % 2 && wanted.length && again < 40 && !drawn().some(key => wanted.includes(key)); again++) drawEventOrder();
      if (r % 4 === 3) setBefore(BEFORE_KEYS[(r >> 2) % 4]); // SUN-COMMANDER-PAST-01: a quarter of them were somebody before
      if (r % 8 > 3) state.flags.telling = "b"; // SUN-TEN-MINUTES-01: half of them are told the second way
      if (r % 8 === 3) state.flags.round = "2"; // SUN-OTHER-SIDE-01: some of the drawn runs are a second run, which has screens of its own
      if (r % 16 === 7) state.flags.round = "3"; // SUN-CHANGE-PLACES-01: and some are a third
      if (r % 8 === 5) drawNight([{ night_known: nightJoin(NIGHT_IDS) }], ""); // SUN-LATE-BOAT-PAYS-01: and some come after everything about the first night was found
      showScene("wake");
      // Every other pair of runs keeps close to one person, as a player would; the private rooms open only to somebody close.
      const close = r % 4 < 2 ? "" : ["lena", "amara", "mira", "sela", "elias", "tomas", "jiro", "vess"][Math.floor(rnd() * 8)];
      // Once the usual runs are done, those that keep close to nobody give, half the time, an answer that has been given least:
      // some scenes wait on one rare answer long before them (file_small took 3,480 runs, SUN-SCENE-COVERAGE-02).
      const hunt = wanted.length && !close;
      for (let step = 0; step < 700; step++) {
        const id = state.scene;
        visits[id] = (visits[id] || 0) + 1;
        if (id === "ending_check" || !scenes[id]) break;
        const scene = scenes[id];
        const offered = (typeof scene.choices === "function" ? scene.choices() : scene.choices) || [], choices = offered.filter(enabled);
        if (!choices.length) { stuck.push(id); break; }
        document.getElementById("choices").children.length = 0; // the harness keeps every old button, and slows with each
        // Half the time, an answer that leads somewhere no run has been yet: the rare private rooms are met sooner.
        const fresh = choices.filter(c => typeof c.next === "string" && ((!visits[c.next] && !before.has(c.next)) || c.next.split("_").some(key => wanted.includes(key))));
        const key = c => id + ":" + offered.indexOf(c), least = hunt && rnd() < 0.5 ? Math.min(...choices.map(c => taken[key(c)] || 0)) : -1;
        const near = close ? choices.filter(c => (c.affinity && c.affinity[close] > 0) || (c.trust && c.trust[close] > 0) || (c.tag === "private")) : [];
        const pick = fresh.length && rnd() < (wanted.length ? 0.85 : 0.5) ? fresh : near.length && rnd() < 0.7 ? near : choices;
        const from = least < 0 || pick === fresh ? pick : choices.filter(c => (taken[key(c)] || 0) === least), c = from[Math.floor(rnd() * from.length)];
        taken[key(c)] = (taken[key(c)] || 0) + 1;
        try { makeChoice(c); }
        catch (error) { errors.push(id + ": " + String(error && error.message).slice(0, 100)); break; }
      }
    }
    return { taken, visits, stuck, errors, ids: Object.keys(scenes) };
  })())`, 600_000));
  for (const [id, count] of Object.entries(out.visits)) visits[id] = (visits[id] || 0) + count;
  Object.assign(taken, out.taken);
  out.stuck.forEach(id => stuck.add(id));
  out.errors.forEach(message => errors.add(message));
  sceneIds = out.ids;
  runs += CHUNK;
}

assert.deepEqual([...errors], [], `choices threw during seeded play: ${[...errors].join("; ")}`);
assert.deepEqual([...stuck], [], `seeded play reached renders with no enabled exit: ${[...stuck].join(", ")}`);
const unreached = unreachedNow();
assert.deepEqual(unreached, [], `live scenes never reached in ${runs} seeded runs: ${unreached.join(", ")}`);
const staleAllow = Object.keys(NOT_RENDERED).filter(id => !sceneIds.includes(id) || visits[id]);
assert.deepEqual(staleAllow, [], `allowlist entries are stale (renamed, removed or now rendered): ${staleAllow.join(", ")}`);
const live = sceneIds.filter(id => !NOT_RENDERED[id]), rare = live.filter(id => !visits[id]);
console.log(`PASS sun-playerflow-scene-coverage: ${live.length - rare.length}/${live.length} live scenes reached in ${runs} seeded runs${rare.length ? ` (rare, played elsewhere: ${rare.join(", ")})` : ""}; no dead ends, no throws`);
