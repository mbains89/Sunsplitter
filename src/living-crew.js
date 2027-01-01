// Sunsplitter — living-crew.js
// SUN-LIVING-CREW-01 (Manraj 2027-01-01, board q212: "Yes, but small"). NOT FOR LANDING until three outside players have played (q250).
// The crew's own small stories in free time: two at once, and the first one causes the turn in the second.
//
// - Every step says who did what, and why. The why is about whoever acts. No step is told twice in a run.
// - Nothing is kept: the step is worked out from shipTurn, as the ship's people are, so Continue shows the same one.
// - A pair of stories is only used when everybody in it is alive and aboard. Otherwise another pair is, or none.
// - Still to do: stepping in (it needs a flag and its row in src/engine-save.js), and couples' stories giving way to the player's partner.
// STATE WRITES: none.

// [who, room, what they did, why]. In order; steps of the two stories take turns, and the last one ends both.
const LIVING_PAIRS = {
  cards_and_rounds: [ // Jiro and Vess fall out; Elias's night off depends on Jiro
    [["jiro", "vess"], "galley", "Jiro won't deal Vess in at cards.", "She has beaten him four nights running, and he says that she counts them. She does."],
    [["elias", "jiro"], "berths", "Elias is teaching Jiro his night rounds. There are thirty-one doors.", "Elias wants one whole night off, and Jiro's the only one who'd get the count right."],
    [["vess", "elias"], "berths", "Vess has locked six of the doors before Jiro could get to them.", "She's still sore about the cards, and she wants him to see that she can count doors too."],
    [["jiro", "vess"], "galley", "Jiro has asked Vess to do the rounds with him, and dealt her in.", "He was six doors short last night, and she knew which six."],
    [["elias", "jiro", "vess"], "berths", "Elias has slept for nine hours.", "Jiro and Vess did all thirty-one doors together, and then sat outside his with the cards."]
  ],
  mug_and_pump: [ // Mira and Tomas fall out; Amara's beans need the pump
    [["mira", "tomas"], "engine", "Mira has sent Tomas out of the engine room with his tea.", "He stood the mug on a warm panel, and she'd told him twice that it isn't a shelf."],
    [["amara", "mira"], "garden", "Amara has asked Mira to look at the garden pump.", "The back trays are dry, and Amara has been carrying water to them in a pot."],
    [["tomas", "amara"], "garden", "Tomas is carrying the water for Amara.", "Mira hasn't come. She's been missing her breaks since she sent him and his tea away."],
    [["mira", "tomas"], "engine", "Mira has bolted a small shelf to the wall, at the height of Tomas's hand.", "Amara told her who's been carrying the water."],
    [["mira", "tomas", "amara"], "garden", "The garden pump is running.", "Mira mended it, Tomas held the lamp, and his tea stood on its shelf until they'd finished."]
  ],
  iodine_and_stitches: [ // Sela takes Lena's iodine; Lena is teaching Elias to stitch
    [["sela"], "vault", "Sela has painted a new circle, in a yellow that smells of medbay.", "Her own yellow has run out, and she took Lena's iodine without asking."],
    [["lena", "elias"], "medbay", "Lena is teaching Elias to stitch a wound. He's practicing on a boot.", "She wants somebody else who can do it, in case she's the one who's bleeding."],
    [["lena", "elias"], "medbay", "Lena has stopped the lessons, and she's counting every bottle.", "Her iodine is gone, and she won't let anybody near a needle without it."],
    [["sela", "lena"], "medbay", "Sela has given Lena back what was left of the iodine.", "Elias told her that the lessons had stopped, and she knew why."],
    [["lena", "elias", "sela"], "medbay", "Elias has closed a real cut, on Lena's own hand.", "There was just enough iodine. Sela held the bottle, and Lena said that it would do."]
  ]
};

// The pair this run has: the first that can be told, starting from the run's own place in the list.
function livingPair() {
  const names = Object.keys(LIVING_PAIRS), from = [...String(shipRunKey())].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % names.length;
  return [...names.slice(from), ...names.slice(0, from)].find(name => LIVING_PAIRS[name].every(([who]) => who.every(isAlive))) || "";
}
// What has happened so far, oldest first. Nothing once the last step has been seen for a visit.
function livingSteps() {
  const pair = livingPair(), turn = shipTurn();
  return !pair || turn >= LIVING_PAIRS[pair].length ? [] : LIVING_PAIRS[pair].slice(0, turn + 1);
}
function livingCrewHtml() {
  const steps = livingSteps(), now = steps[steps.length - 1];
  if (!now) return "";
  return `<div class="living-crew"><p><b>${escapeHtml(now[2])}</b> ${escapeHtml(now[3])}</p></div>`;
}
