// Sunsplitter — ship-people.js
// SUN-ALIVE-SHIP-01 (Manraj 2027-01-01): who is where on the ship in free time, what they're doing, and what can be heard from the spine.
// src/ship-alive.js draws it.
//
// - Nothing is kept. It is worked out from the run each time (shipTurn goes up with every visit), so Continue shows the same ship.
// - Somebody who has something for you is in the room where that happens (shipDoorPlace). Everybody else moves on with each evening.
// - A line names nobody who isn't aboard. `with` and the two in SHIP_TOGETHER and SHIP_TALK say who has to be.
// - A picture here shows nobody but the people that it's listed for, and never the Commander.
// STATE WRITES: none.

const shipGreen = () => !bayBare();

// who: [room, picture, what they're doing, more]. more.idle: only when they've nothing for you; more.if: a condition.
// A room that was shut is used once it has been opened. Each has a line in every room that a door of theirs is in (sun-playerflow-alive-ship-checks.mjs).
const SHIP_SPOTS = {
  lena: [
    ["medbay", "lena", `She's counting pills into a tray. She doesn't look up until she has finished.`],
    ["medbay", "offshift_lena", `She has put her feet up on the other chair. She says that it's for her back.`],
    ["galley", "lena", `She's eating standing up, and looking into everybody else's bowl.`],
    ["berths", "lena", `She's going along the bunks, feeling foreheads. Nobody has dared to say no.`],
    ["bridge", "offshift_lena", `She has come up here so that nobody can ask her anything.`, { idle: true }],
    ["garden", "lena", `She's looking at the beans as if they'd come in with a cough.`, { idle: true, if: shipGreen }],
    ["surgery", "lena", `She's washing down the table in here. It was clean.`, { idle: true }],
    ["baths", "lena", `She's sitting on the edge with her trousers rolled up. She's off duty from the knees down, she says.`],
    ["cinema", "offshift_lena", `She has gone to sleep in the third row. She'll say that she was resting her eyes.`, { idle: true }]
  ],
  elias: [
    ["bridge", "elias", `He's standing where he can see both doors.`],
    ["bridge", "quiet_elias", `He has the watch list in front of him. He's put himself down for the bad ones.`],
    ["galley", "bond_elias", `He has poured himself half a cup. He's sitting down, for once.`],
    ["berths", "quiet_elias", `He's sewing on a button. It's the straightest button on the ship.`],
    ["berths", "elias_waiting_hatch", `He's trying the door handles, one after the other.`],
    ["vault", "elias", `He's checking the seal on the big door. He checked it an hour ago.`],
    ["engine", "work_elias", `He's doing the small jobs on the list, so that they won't be there tomorrow.`],
    ["medbay", "elias", `He's here about his shoulder. He says that he isn't.`],
    ["suits", "elias", `He's reading the dial on every suit. All of them say an hour.`, { idle: true }],
    ["cinema", "quiet_elias", `He has picked the seat by the way out.`, { idle: true }]
  ],
  mira: [
    ["engine", "mira_arms_folded", `She's cross with a pump.`],
    ["engine", "mira", `She has forty jobs on her list. She's on the ninth.`],
    ["bridge", "mira", `She's checking the ship's figures against her own. Hers are better.`],
    ["berths", "mira", `She has been sent to bed. She has taken a gauge with her.`],
    ["galley", "mira_arms_folded", `She's waiting for the kettle, and she's timing it.`, { idle: true }],
    ["vault", "mira", `She has the back off something, and the screws are laid out in order of size.`],
    ["lathe", "mira", `She's making a part. She won't say what it's for until it works.`, { idle: true }],
    ["archive", "mira", `She's putting a drawing right. She has initialed every line.`, { idle: true }],
    ["baths", "mira", `She's reading the thermometer. She hasn't got in yet.`]
  ],
  tomas: [
    ["galley", "bond_tomas", `He's shuffling the cards. He does that when he's thinking.`],
    ["galley", "offshift_tomas", `He's washing up. He has done the clean ones as well.`],
    ["garden", "tomas", `He's going along the trays with a can of water, and telling them about his day.`, { if: shipGreen }],
    ["garden", "tomas", `He's sweeping out the empty trays. He's nearly at the end.`, { if: () => !shipGreen() }],
    ["berths", "quiet_tomas_2", `He's sitting on the end of a bunk, with his hands in his lap.`],
    ["vault", "tomas_vault_bolts", `He's tightening the deck bolts. Nobody asked him to.`],
    ["bridge", "tomas", `He has brought somebody's supper up here. Whoever it was for has gone.`, { idle: true }],
    ["kitchen", "tomas", `He's laying the long table. He does one end, and then he goes back and does it again.`, { idle: true }],
    ["baths", "tomas", `He's mopping. There are footprints, and they keep coming.`, { idle: true }]
  ],
  amara: [
    ["garden", "quiet_amara", `She's talking to the beans. She stops when she sees you.`, { if: shipGreen }],
    ["garden", "hydroponics_amara", `She has picked one leaf, and she's asking it what's the matter.`, { if: shipGreen }],
    ["garden", "amara", `She's scrubbing out the trays. She won't be helped.`, { if: () => !shipGreen() }],
    ["berths", "amara_berths_list", `She's going round with the blanket list. It doesn't add up.`],
    ["galley", "amara", `She's cutting up one carrot for a lot of people.`, { idle: true }],
    ["galley", "amara", `She has turned a chair round to face hers. Whoever comes in next will be sat in it.`],
    ["engine", "amara", `She has come down to get warm. She says that she's here to help.`, { idle: true }],
    ["kitchen", "amara", `She's feeding the jar on the shelf. It's sulking.`, { idle: true }],
    ["baths", "amara", `She's got a towel round her neck, and she's singing at the wall. It sings back.`]
  ],
  jiro: [
    ["bridge", "jiro_star_window", `He's checking his fix by hand. He has put out a second chair.`],
    ["bridge", "bond_jiro", `He's waiting for the tracker to agree with him.`],
    ["bridge", "observation_nightshift", `He's on the night fix. He holds his breath for it.`],
    ["galley", "jiro", `He's measuring the soup. He says that it's practice.`],
    ["vault", "jiro_vault_count", `He's counting the racks. He's on his second time round.`],
    ["berths", "jiro", `He has dropped a pencil. He knows which bunk it's under, to the nearest meter.`, { idle: true }],
    ["engine", "jiro", `He's reading a gauge to three places. It's only got two.`],
    ["medbay", "jiro", `He has a splinter. He's explaining how deep it is.`, { idle: true }],
    ["lathe", "jiro", `He's setting his watch by the clock in here. He has done it four times.`, { idle: true }]
  ],
  sela: [
    ["vault", "sela_reads_names", `She's reading the list aloud, one entry at a time.`],
    ["vault", "sela_ritual", `She's painting on the bulkhead. This one has rays on it.`],
    ["berths", "bond_sela", `She's mixing yellow.`],
    ["berths", "quiet_sela", `She's sitting by herself. She looks as though she's listening to something.`],
    ["galley", "sela", `She's eating her bread in eight pieces. She counts them first.`, { idle: true }],
    ["galley", "sela", `She's writing something, and she has her arm round it, so that nobody can see.`],
    ["garden", "sela", `She's watching a bean. She says that it has moved.`, { idle: true, if: shipGreen }],
    ["bridge", "sela", `She's looking for the planet. It's the wrong window.`],
    ["cinema", "sela", `She's watching the screen. There's nothing on it. She'd like to see how it ends.`, { idle: true }],
    ["baths", "sela", `She's looking at the painted sea, to see how they did the light.`]
  ],
  vess: [
    ["bridge", "vess_transmission", `She has her headset on. There's nothing out there, and she's writing that down.`],
    ["bridge", "offshift_vess", `She's looking at a purple bit of the sky. She has questions about it.`],
    ["berths", "corridor", `She has found some music. She's pretending that she hasn't.`],
    ["berths", "vess", `She's making her bunk. She has made it twice.`],
    ["galley", "vess", `She's trying something that she's never eaten before. It's salt.`],
    ["garden", "vess", `She's smelling a leaf. It'll be in the log.`, { idle: true, if: shipGreen }],
    ["engine", "vess", `She's telling the engine what time it is.`, { idle: true }],
    ["cinema", "vess", `She's asking which of them is the bad one. The film hasn't started.`, { idle: true }],
    ["baths", "vess", `She's put one foot in. She's reporting on it.`]
  ]
};
// Two of them in one room. At most one pair at a time, when neither has anything for you.
const SHIP_TOGETHER = [
  ["lena", "elias", "medbay", "lena_elias_medbay_lamp", `Elias has gone to sleep on the other cot. Lena's turning her pages very quietly.`],
  ["mira", "amara", "engine", "priority_repairs", `Mira asks for things, and Amara hands her something else.`],
  ["sela", "vess", "vault", "sela_vess_circles", `Sela's painting. Vess is holding the tin, and asking questions.`],
  ["lena", "jiro", "medbay", "medbay_dim", `Lena's looking at Jiro's hand. He's telling her how to do it.`],
  ["elias", "amara", "galley", "", `Amara has moved Elias's chair again. He's moving it back.`],
  ["tomas", "jiro", "galley", "", `Tomas and Jiro are playing cards. Jiro's losing, and he's keeping count.`],
  ["mira", "jiro", "bridge", "", `They're arguing about a number. It's the third one after the point.`],
  ["tomas", "sela", "garden", "", `Tomas is showing Sela how deep a seed goes. She's using a ruler.`]
];
// Which room a door leads to, where the sound of its scene (soundBedOf) doesn't say, or says another than its words do.
const SHIP_DOOR_AT = {
  bond_tomas: "galley", share_mira: "bridge", pair_grudge_settle: "vault", pair_seal_ledger: "vault", pursuit_mira: "engine", tune: "vault", cold_water: "engine", quiet_sela: "vault", red_light_after: "vault", filters_stencil: "vault",
  words: "bridge", offshift_mira: "engine", warmth_meal: "garden", warmth_music: "berths", warmth_laughter: "medbay", outside_lock: "suits", drift_bell: "vault", jar: "berths", jar_open: "berths", confession: "galley", pot: "garden", pot_up: "garden",
  quarrel_vess: "berths", mend_mira: "berths", close_mira_late: "berths", mend_sela: "galley", close_sela_late: "galley"
};
// What somebody is doing, where the door itself says something else than their line for the room would.
const SHIP_DOOR_LINE = {
  quiet_mira: `She's been at her console since yesterday. Her eyes keep shutting.`,
  trolley_lena: `She's in the corridor, with two trolleys and no patients.`, drop_mira: `She's lying at the top of the ladder shaft, and looking down it.`, race_sela: `She's looking up the long ladder, and counting.`,
  run_vess: `She's in the corridor in her socks. She's measuring it in steps.`, tins_vess: `She's holding a tin up to the light. You can't see through a tin.`, kettle_mira: `She has the kettle on the bench, and a screwdriver in her teeth.`,
  // src/hangouts-two.js
  plaster_lena: `She's stirring a bucket, and looking round for somebody to use it on.`, boots_elias: `He has two pairs of boots on the table. One pair's yours.`, juggle_mira: `Something's going up and down over her head. She isn't looking at it.`,
  hide_tomas: `He's in the corridor, with his hands over his eyes. He's counting.`, leaves_amara: `She has a teapot, and she's looking for somebody to drink it.`, blind_jiro: `He's in the corridor, with a tea towel over his eyes. He's walking into a wall, politely.`,
  shirt_sela: `She's sitting in front of an open trunk. She hasn't touched anything.`, tea_vess: `She's putting a cloth on a tray. She's measuring how far it hangs down.`,
  // Over a button that says where she is, or what she's holding, and where the same scene has a second button, over either.
  date_amara: `She isn't working. She has somewhere to show you.`, date_vess: `She's up to something, and she's very bad at hiding it.`, date_sela: `She has put out two chairs, and she's waiting.`,
  quarrel_vess: `She's sitting on the floor, by your hatch.`, quarrel_mira: `She's in her boots, and she has her arms folded.`, quarrel_amara: `She has a pin in her mouth, and your jacket over her arm.`,
  mend_mira: `She's outside your hatch, with a list. It has forty-one lines on it.`, mend_vess: `She's at your hatch, with your headset in her hand.`, mend_sela: `She's at the table, on your side of it.`,
  close_mira_late: `She has a graph rolled up under her arm.`, close_sela_late: `She's still at the table, with her bowl in front of her.`, offshift_elias: `He's at your hatch. He has knocked twice.`,
  ladle: `She has something behind her back.`, mugs: `She has a mug in her hand, and she's looking at you.`
};
const SHIP_BED_AT = { relay: "bridge", corridor: "berths" };

// What can be heard from the spine: [who, what, who has to be aboard for it]. After a death the first lines are SHIP_MISSED's.
const SHIP_HEARD = [
  ["lena", `That's not a rash. That's jam.`], ["tomas", `I've dealt four hands. There's only me. I'm losing.`], ["mira", `It said four point one. It's four point two.`], ["sela", `Six thousand, one hundred and nine. No name.`],
  ["jiro", `I had forty-one pencils. I have forty.`], ["vess", `2140. Music. Source: me.`], ["elias", `Door four was open. Again.`], ["amara", `Who sleeps with four blankets? Who has four of anything?`],
  ["lena", `Whoever's coughing, I can hear you.`], ["mira", `Who did this one up? It's been done up with a spoon.`], ["tomas", `I asked it nicely, and then I hit it. It's working.`], ["vess", `Somebody's whistling on Deck 3. Do the next bit.`],
  ["elias", `That's my chair.`], ["sela", `Who has moved my yellow? It was next to the other yellow.`], ["jiro", `You've put your thumb on it. You've put your thumb on the ink.`], ["amara", `I'm not singing, love. That's the pipes.`],
  ["mira", `Nineteen hours, four minutes. It's never gone that long.`], ["lena", `Sit down before you fall down. I'm not carrying you.`], ["vess", `Is it always soup?`], ["jiro", `It's out by a third of a degree. I'll say so in the log.`],
  ["tomas", `There's a bowl left, if anybody's only pretending to be full.`], ["sela", `I have eight. I had nine.`], ["elias", `All quiet. I don't like it.`], ["amara", `Somebody's had my good scissors, and I know who.`]
];
const SHIP_TALK = [
  [["jiro", `That's eleven grams over.`], ["elias", `It's soup.`]], [["vess", `Lena. Lena. What's the purple bit?`], ["lena", `Ask me in ten minutes. Ask me in an hour.`]],
  [["tomas", `Bed, Mira. It'll still be broken in the morning.`], ["mira", `That's what I'm afraid of.`]], [["vess", `Is it always yellow? What if it's Tuesday?`], ["sela", `It is always yellow.`]],
  [["amara", `Elias, love, I only moved it an inch.`], ["elias", `It was four.`]], [["mira", `Higher. Amara, that's a spoon.`], ["amara", `It's a grand spoon.`]],
  [["jiro", `I had three aces.`], ["tomas", `You did. You told me so with your eyebrows.`]], [["lena", `Boots off, Mira.`], ["mira", `They're off. That's the floor.`]]
];
const SHIP_MISSED = {
  lena: `Eat something. I don't care what.`, elias: `I'll take their watch. Leave it on the list.`, mira: `I've counted us wrong again.`, tomas: `I've laid one too many. I'll leave it.`,
  amara: `I put the kettle on for the wrong number, love.`, jiro: `I've put the chair back. It looked empty.`, sela: `I have put the name with the others. I wrote it slowly.`, vess: `I haven't closed their log. I don't want to.`
};
// What the ship has to say for itself: [who, what, when].
const SHIP_WORN = [
  ["mira", `The hull's ticking. It does that when one side's cold.`, () => state.integrity <= 45], ["elias", `I've shut two doors aft. Leave them shut.`, () => state.integrity <= 45],
  ["amara", `It's half a tin each. Don't make that face, love. I've seen the tin.`, () => state.supplies <= 25], ["tomas", `It's thin tonight. It's hot, though.`, () => state.supplies <= 25]
];

// What stays in a room after somebody who was aboard has died.
const SHIP_LEFT = {
  lena: ["medbay", `Lena's coat is still on its hook.`], elias: ["bridge", `Elias's jacket is on the back of his chair. Nobody has moved it.`], mira: ["engine", `Mira's list is still on its nail. Somebody has been ticking things off it.`],
  tomas: ["galley", `Tomas's cards are on the shelf, with a band round them. Nobody has dealt them since.`], amara: ["garden", `Amara's gloves are on the edge of a tray, one inside the other.`], jiro: ["bridge", `Jiro's pencils are in a row under the tracker, in order of size.`],
  sela: ["vault", `The last circle that Sela painted is on the wall in here. Somebody keeps a lamp on it.`], vess: ["bridge", `Vess's headset is on its hook. Somebody has wound up the lead the way that she did.`]
};
// What you did with somebody, and what it left behind: a thing you did together in free time (HANGOUTS), or a flag of the run. The last one that is true shows.
const SHIP_TRACES = [
  // SUN-PAIR-HANGOUTS-01
  ["medbay", "pulse_lena_tomas", `Two numbers in pencil on the sheet by the medbay bed. One of them is crossed out, hard.`],
  ["galley", "chair_elias_amara", `There's a tape measure on the galley table, locked at two inches.`],
  ["berths", "bell_mira_vess", `There's a red button on the end of Vess's bunk, and a card: RING. THEN WAIT.`],
  ["berths", "lids_jiro_sela", `There's a chalk cross at the far end of the corridor, with yellow scrapes all the way up to it.`],
  ["medbay", "ill_lena_vess", `There's a chart on the end of the medbay bed. Under COMPLAINT, Lena has written: none, she's enjoying it.`],
  ["galley", "password_elias_sela", `A broom is standing by the galley door, where a guard can reach it.`],
  ["galley", "bread_mira_tomas", `There's half a loaf on the galley table, under a cloth, with a thermometer still stuck in it.`],
  ["garden", "dance_amara_jiro", `Chalk footprints on the deck, numbered one to thirty-two. From nine on, they're smeared.`],
  ["berths", () => state.flags.warmth_music && state.flags.said_track !== "off", `There's a little speaker on a post in here. Somebody has turned it down, and nobody has turned it off.`],
  ["garden", () => state.flags.warmth_meal, `There's an empty bowl at the end of the trays. Nobody takes it away. It's owed.`],
  ["galley", "wrestle_elias", `There's a dent in the galley table, about the size of an elbow.`],
  ["berths", "rounds_elias", `Every door handle along here has been tried. They all point the same way.`],
  ["galley", "drink_tomas", `There's a bottle on the top shelf with no label on it. There's less in it than there was.`],
  ["berths", "ball_tomas", `There's a ball made of six socks on top of the lockers. Somebody wants one of them back.`],
  ["galley", "cards_jiro", `There's a score on the galley wall, in Jiro's writing. He's losing, by his own count.`],
  ["galley", "noodles_jiro", `There's a noodle drying on the back of a chair. It has been measured.`],
  ["medbay", "darts_lena", `There's a poster on the door with nine needles in it. All nine of them are in his nose.`],
  ["medbay", "trolley_lena", `One of the trolleys has a dent in the front. So has the other one.`],
  ["engine", "kettle_mira", `There's a drawing of a kettle over the bench, in nineteen pieces. Somebody has written WHY under it.`],
  ["berths", "drop_mira", `There's a chalk ring on the deck at the bottom of the ladder, and a bent nut in the middle of it.`],
  ["garden", "song_amara", `There's a page pinned up over the trays, with half the words of a song on it. The other half says LA LA LA.`],
  ["galley", "lies_amara", `There's a swan drawn on the galley wall. It has been given teeth.`],
  ["berths", "race_sela", `There are two chalk handprints at the top of the ladder, one a little over the other.`],
  ["galley", "swear_sela", `There's a word written on the bottom of the galley table, in very good handwriting.`],
  ["berths", "run_vess", `There's a line of tape across the corridor, and a time next to it.`],
  ["galley", "tins_vess", `There's a card on the galley shelf. PLEASE LABEL YOUR TINS, it says. Somebody has written under it: PLEASE DON'T.`],
  ["medbay", "plaster_lena", `There's a plaster leaf stuck on the medbay wall, over the light switch. There are more of them every week.`],
  ["galley", "boots_elias", `There's a pair of boots by the galley hatch. You can see your face in them.`],
  ["engine", "juggle_mira", `There's a mark on the ceiling in here, at two meters thirty. It's the shape of a nut.`],
  ["berths", "hide_tomas", `There's a mop standing outside a locker. Somebody needed the room.`],
  ["galley", "leaves_amara", `There's a cup on the shelf that hasn't been washed. A card in it says DO NOT. IT'S TELLING ME SOMETHING.`],
  ["berths", "blind_jiro", `There's a bit of string tied to the corridor rail, and a number of steps, in very small writing.`],
  ["berths", "shirt_sela", `There's an open trunk at the end of the row. The clothes in it have been folded again, loudest on top.`],
  ["galley", "tea_vess", `There's a list on the galley wall of how you take your tea. It's been dated, and signed.`],
  ["baths", () => hangoutsDone().some(id => id.startsWith("bath_")), `There are two towels over the rail. They've been hung up very straight.`],
  ["engine", () => ["torn", "severed"].includes(state.flags.hull_end), `There's a hatch at the back that nobody opens now. The hold behind it has gone.`], // SUN-RUN-DRY-01
  ["engine", () => state.crisisPath != null, `The wall's still warm. Somebody has written the time on it in chalk, and stopped.`]
];
const SHIP_NOBODY = {
  bridge: `There's nobody at the board. The lamps on it go round by themselves.`, medbay: `Nobody's in. The lamp's on over the desk.`, galley: `Nobody's in. The chairs are pushed back, as if they'd all left in the middle of a story.`,
  berths: `The bunks are made. One of them has been made twice.`, garden: `Nobody's in. Somebody has left a lamp on over the trays.`, vault: `It's four below in here, and very tidy.`, engine: `It's hot, and nobody's swearing at it. That's rare.`
};

// ─── Working it out ───

// One more with every visit.
function shipTurn() { return spineWalks() + (Number(state.flags.evenings) || 0) + ({ act3_spine_next: 1, intimacy_window: 2, spine_late: 4, offshift_open: 6 }[state.scene] || 0); }
function shipDoorPlace(c) {
  const bed = soundBedOf(c.next), place = SHIP_DOOR_AT[c.next] || SHIP_BED_AT[bed] || bed;
  return shipPlaceOpen(place) ? place : place === "suits" ? "engine" : "berths";
}
const shipDoorLine = (id, who) => PAIR_SCENES[id]?.doing[PAIR_SCENES[id].who.indexOf(who)] || SHIP_DOOR_LINE[id];
// Everybody aboard: { who: { place, pic, line, with } }.
function shipWhere(doors = who => freeTimeButtons(who).map(btn => btn.__ssChoice)) {
  const turn = shipTurn(), people = LIVING_CREW_KEYS.filter(isAlive), out = {}, busy = {};
  const put = (who, [place, pic, line], other) => { out[who] = { place, pic: pic || who, line, ...(other ? { with: other } : {}) }; busy[place] = (busy[place] || 0) + 1; };
  const theirs = Object.fromEntries(people.map(who => [who, doors(who)]));
  const shared = Object.fromEntries(people.map(who => [who, theirs[who].find(c => freeDoWho(c).length > 1)]));
  for (const who of people) {
    const all = theirs[who], own = shared[who], apart = PAIR_SCENES[own?.next]?.who.some(one => shared[one]?.next !== own.next), c = !apart && own || all.find(one => one !== own) || own; // the other one is busy with somebody else
    if (!c) continue;
    const place = shipDoorPlace(c), here = SHIP_SPOTS[who].filter(([room, , , more]) => room === place && !more?.idle && (!more?.if || more.if()));
    put(who, here.length ? shipDoorLine(c.next, who) ? [place, here[0][1], shipDoorLine(c.next, who)] : here[turn % here.length] : [place, who, `${crew[who].first} is waiting for somebody. It may be you.`]);
  }
  const free = people.filter(who => !out[who]), pairs = SHIP_TOGETHER.filter(([a, b, place]) => free.includes(a) && free.includes(b) && !busy[place] && !shipNarrow(place) && (place !== "garden" || shipGreen()));
  if (pairs.length && turn % 3 !== 2) { const [a, b, ...spot] = pairs[turn % pairs.length]; put(a, spot, b); put(b, spot, a); }
  for (const who of free) {
    if (out[who]) continue;
    const list = SHIP_SPOTS[who].filter(([place, , , more]) => shipPlaceOpen(place) && (!more?.if || more.if())), at = (turn * 2 + LIVING_CREW_KEYS.indexOf(who) * 3) % list.length, round = [...list.slice(at), ...list.slice(0, at)];
    put(who, round.find(([place]) => (busy[place] || 0) < (shipNarrow(place) ? 1 : 2)) || round[0]);
  }
  return out;
}
// The lines for this evening, in the order that they're heard. Each is one line, or two that answer each other.
function shipHeard() {
  const turn = shipTurn(), here = list => list.every(([who]) => isAlive(who)), from = (list, at) => list.length ? [...list.slice(at % list.length), ...list.slice(0, at % list.length)] : [];
  const worn = SHIP_WORN.filter(([who, , when]) => isAlive(who) && when()).map(line => [line]), missed = shipLost().length ? LIVING_CREW_KEYS.filter(isAlive).map(who => [[who, SHIP_MISSED[who]]]) : [];
  const ones = from(SHIP_HEARD, turn * 5).filter(([who]) => isAlive(who)).map(line => [line]), talks = from(SHIP_TALK, turn * 3).filter(here);
  if (missed.length) return [...from(missed, turn).slice(0, 2), ...worn.slice(turn % 2, turn % 2 + 1), ones[0], talks[0], ones[1]].filter(Boolean);
  return [ones[0], talks[0], ...worn.slice(turn % 2, turn % 2 + 1), ones[1], talks[1], ones[2]].filter(Boolean);
}
// Who was aboard, and has died.
function shipLost() { return LIVING_CREW_KEYS.filter(who => state.dead.includes(who) && visibleCrewKeys().includes(who)); }
// What the run has left in a room, newest last.
function shipTraces(place) {
  const done = visitsDone(), lines = SHIP_TRACES.filter(([room, when]) => room === place && (typeof when === "string" ? done.includes(when) : when())).map(([, , line]) => line);
  return [...lines, ...shipLost().filter(who => SHIP_LEFT[who][0] === place).map(who => SHIP_LEFT[who][1])];
}
// The room where you were last, while there's something of it to see.
function shipFresh() { const last = SHIP_TRACES.find(([, id]) => id === visitsDone().slice(-1)[0]); return last ? last[0] : ""; }
