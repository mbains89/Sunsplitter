// Sunsplitter — first-run.js
// SUN-FEWER-EMERGENCIES-01 (Manraj 2027-01-01, "Fewer, and each one costs"): somebody's first run has fewer emergencies, with more quiet between them, and
// saving somebody takes a thing that everybody will miss. Later runs, today's ship and older saves are as they were.
//
// - A first run has two late calls and not three: one of Tomas, Elias and Mira, and one of the other four. Nobody has an alarm of their own besides.
// - Between the two the corridor is a door longer, and two doors longer if somebody died in the first (corridorCallDue, src/state.js).
// - Where somebody can die (SAVE_SCENES), every answer that keeps them alive takes one thing for good, and the button says which.
// STATE WRITES: calm ("on"), drawn with the run; given (what has gone, in the order of GIVEN, joined with "-"), by choice.
// DEATH EXPOSURE: none new. DEAD SPEECH/APPEARANCE: nobody is named in any of these lines.

function calmRun() { return state.flags.calm === "on"; }
const SAVE_SCENES = ["act3_lethal_lena_clock", "act3_lethal_tomas_cost", "act3_lethal_elias_order", "act3_lethal_mira_board"];
function hasGiven(key) { return flagList("given").includes(key); }
function lemonTree() { return !hasGiven("tree") && state.flags.tug_tree; }

// What there is to lose, the dearest first. The last two are on every ship.
const GIVEN = {
  baths: { has: () => roomFixed("baths"), label: "Takes the baths", told: `The pumps come out of the baths for it. By evening the painted sea has a dry floor in front of it. Somebody has hung the towels up anyway.`,
    end: `Nobody ever filled the baths again. Now and then somebody takes a chair down there, and sits in front of the painted sea.` },
  tree: { has: () => !!state.flags.tug_tree && state.flags.tug_end !== "planted", label: "Takes the lemon tree", told: `The last spare heater goes for it, and that was the lemon tree's. By morning the leaves are black. Somebody has put the helmet back on it.`,
    end: `There's a boot by the growing racks with a dead stick in it. Nobody has thrown it out, and nobody has asked who waters it.` },
  water: { has: () => true, label: "Takes the hot water", told: `The boiler goes for it. From now on it's one hot cup each a day. You can wash in it, or you can make tea.`,
    end: `It's still one hot cup each a day. You've all stopped washing in it. You drink it together, at six.` },
  sunrise: { has: () => state.flags.power !== "cut", label: "Takes the sunrise", told: `The panels that make the ship's sunrise go for it, for the wire in them. At six the next morning people still come, and stand there in the dark.`,
    end: `There hasn't been a sunrise aboard since the panels went. People still wake up at six.` }
};
function nextGiven() { return Object.keys(GIVEN).find(key => !hasGiven(key) && GIVEN[key].has()) || null; }
// An answer's price, if it keeps somebody alive. Every answer but the one that loses them does.
function savingPrice(id, list) {
  const key = calmRun() && SAVE_SCENES.includes(id) ? nextGiven() : null;
  if (!key || !list.some(c => whoDiesOf(c).length)) return list;
  const given = Object.keys(GIVEN).filter(one => one === key || hasGiven(one)).join("-");
  return list.map(c => whoDiesOf(c).length ? c : Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(c),
    flag: { value: { ...c.flag, given }, enumerable: true }, takes: { value: key, enumerable: true }, reply: { value: [...[c.reply || []].flat(), GIVEN[key].told], enumerable: true } }));
}
function givenEndingLine() { const [first] = flagList("given"); return GIVEN[first] ? GIVEN[first].end : ""; }
