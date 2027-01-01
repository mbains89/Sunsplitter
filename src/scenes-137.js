// Sunsplitter — scenes-137.js
// SUN-SELA-ARC-01 (L-098): what Sela's twenty-three circles are for. She was given a card with the crate, and told that it was a blessing.
// SUN-SELA-CARD-01 (L-098): the card can be read on the screen, and what it really says is on it from the first time you see it.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: list_string, list_lines, list_words, list_chart, list_boat, frame_twice
// SPINE: moments in LIVES_BEATS (src/scenes-80.js), played by livesHandoff and left by lives_back. After the first three, lives_back
//   looks again for whatever they stood in front of (flag lives_more), so that nobody else's moment is lost.
//   list_string  before crew_walk or lead_prompt: you hold the end of the string for her. Sela living.
//   list_lines   before act3_vault_face: the paces are along the vault's power line. What does the card say? Every run, whether she's living or not.
//   list_words   after list_lines: the first letters of the twenty-three lines, and who gets told.
//   list_chart   before act3_spine_next, two hours into the corridor, or before act3_crisis_declare: the numbers down the other side are places on
//                the course map. It leads to list_boat, by choice.
//   frame_twice  after the crisis: she asks about something of yours. Sela living.
//   What the crew do about it is prom_price (src/scenes-47.js) and sun_payoff (src/scenes-28.js), and how it ends is src/scenes-57.js.
// STATE WRITES: flags list_held ("morning" | "asked" | "string"), list_read ("order" | "way" | "lullaby"), list_told ("all" | "hers" | "kept"), list_chart ("read"), list_boat ("hers" |
//   "no" | "lied" | "stripped" | "passed"), frame ("mine" | "ship" | "someone"), lives_more; cohesion, supplies; trust and affinity.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every name is read from isAlive. A dead Sela is only in her coat pocket and her ticks.
// CANON: the man with the cutter never got aboard and is never named. The boat is a machine: polite, and out of date. Nobody says who
//   the Commander was, or why they tap the frame.
// IMAGE: REUSE quiet_sela.jpg (Sela, living, in the scene); sela_card.jpg (Manraj's, with the real words set on it: the drawings and
//   the card, SUN-SELA-CARD-02), corridor_half_dark.jpg, berth_door_ajar.jpg
//   and corridor_growing_light.jpg (people-free); tether_ride.jpg (one suited figure). list_chart shows the map, and
//   list_string, list_lines and list_words show the card (listCardHtml). Wanted: a hand
//   on a warm yellow circle; a very small round boat with one seat and a folded coat.
// ═════════════════════════════════════════════════════════════════

// Has this run found out? A save from before this file hasn't, and its scenes say it in a line.
function listKnown() { return !!state.flags.list_told; }
// Whoever has the drawings out: the first of these who is aboard and living.
function listFinder(order) { return order.find(isAlive) || ""; }

// list_lines and list_chart are at the top of LIVES_BEATS itself: they come first, and lives_back then looks again for the rest.
Object.assign(LIVES_BEATS, {
  list_string: { cast: ["sela"], due: id => ["crew_walk", "lead_prompt"].includes(id) && !state.flags.list_held && !state.flags.leadership },
  frame_twice: { cast: ["sela"], due: id => ["spine_late", "aftermath_seal", "offshift_open", "faction_split"].includes(id) && listKnown() && !state.flags.frame && state.crisisPath != null }
});

// ─── The card ───

// Twenty-three lines. The number in front is paces from the main hatch, and the number behind is where the boat is that week: it starts at 3011 and
// goes up by 131. The first letters say CUT THE LINE TO THE CHILDREN, and the check holds it to that. Line nine is by the laundry (scenes-28, 57),
// line eleven is nearly halfway, and from line thirteen on it is the last straight of the spine.
const BLESSING = [
  [3, "Come in by the great door."],
  [8, "Under your hand the wall is warm."],
  [13, "Touch it, and say good morning."],
  [17, "Tread softly now, for they are asleep."],
  [22, "Here there is always a lamp."],
  [26, "Every one of them is loved."],
  [31, "Look for the place where it turns."],
  [35, "In the bend you may sit down."],
  [40, "Near here they do the washing."],
  [46, "Eat something. You are doing well."],
  [51, "Take heart. You are nearly halfway."],
  [57, "One more, and then one more."],
  [68, "The long straight is the quiet part."],
  [79, "Hold your breath, and you will hear them."],
  [90, "Even the ship keeps its voice down."],
  [101, "Count them, as you would count lambs."],
  [112, "How many there are, and not one asked."],
  [123, "It is a cold house to be born in."],
  [134, "Let nobody tell you that it is late."],
  [145, "Do this one as gently as the first."],
  [156, "Rest your hand on the last door."],
  [167, "End here. A brother is behind you."],
  [172, "Now nobody need wake them."]
];
// The card, under the words of the scene. She ticks a line when its circle is painted. In list_words the first letters are ringed.
function listCardHtml(id) {
  if (!["list_string", "list_lines", "list_words"].includes(id)) return "";
  const ticked = id === "list_string" ? 3 : BLESSING.length;
  return `<div class="blessing${id === "list_words" ? " blessing-read" : ""}" role="group" aria-label="Sela's card"><p class="blessing-title">The Blessing</p><ol>` +
    BLESSING.map(([paces, line], i) => `<li${i < ticked ? ` class="blessing-done"` : ""}><span class="blessing-paces">${paces}</span> <span class="blessing-line"><b>${line[0]}</b>${line.slice(1)}</span> <span class="blessing-hymn">${3011 + 131 * i}</span></li>`).join("") + `</ol></div>`;
}

// ─── The numbers in front ───

const LIST_FINDS = {
  mira: () => `Mira has the ship's drawings out on the galley table. She has put Sela's yellow circles on them, in pencil.

Mira: I was using them to count doors. Then I saw this. They're all in one line, and so is the power to the vault. It's inside the wall. I'd like that to be a coincidence.`,
  jiro: () => `Jiro has the ship's drawings out on the galley table. He has put Sela's yellow circles on them, in pencil.

Jiro: I'd been finding my way to breakfast by them. Then I plotted them. It's one line, and it's the power to the vault, inside the wall. I came to get you before I had an opinion.`,
  elias: () => `Elias has the ship's drawings out on the galley table. He has put Sela's yellow circles on them, in pencil.

Elias: I was making a list of what wanted painting out. Twenty-three circles. One line. It's the power to the vault. It's in the wall, and it's off every sign, on purpose.`,
  "": () => `You've got the ship's drawings out on the galley table. You were only looking for the draft. You've put Sela's yellow circles on them, in pencil.

They're all in one line. It's the power to the vault. It's inside the wall, and it isn't on any sign, on purpose.`
};
// The second run: the wall is warm. The third: Elias had two of them down for that crate.
const LIST_WARM = {
  mira: `Mira takes the panel off. Behind it there's a cable as thick as your arm.

Mira: That's the power to the vault. They left it off the signs, so that nobody would know where to cut.`,
  jiro: `Jiro takes the panel off. Behind it there's a cable as thick as your arm.

Jiro: That only goes to one place. It's the power to the vault, and it isn't on the signs. I expect that they'd thought about somebody like us.`,
  elias: `Elias takes the panel off. Behind it there's a cable as thick as your arm.

Elias: Vault. That's the lot. It's off the signs, so that nobody knows where to cut.`,
  "": `You take the panel off. Behind it there's a cable as thick as your arm, and it only goes to one place. It's the power to the vault. It isn't on any sign, so that nobody would know where to cut.`
};
function listCloth() {
  return `Sela: It was on a cloth at home, over the table. Nobody should be born who has not been asked. I had always thought that it was about manners.`;
}
function listBench() {
  return state.flags.before === "bench" ? `\n\nSela: They had me ask you for the berth as well. They said that it was only to get me through the gate. I was two hundred and twelve. You were kind to me. I would like you not to be sorry for it.` : ``;
}
// Everything that she says about the card before anybody has read it properly.
function listCardSays() {
  const held = state.flags.list_held;
  return inTelling(`Sela: The card came with the crate. I was to paint one at each place, and a man would come aboard after me and say the words.${held ? ` You held the string for me.` : ``}

There are twenty-three lines, and she has ticked them all. Whoever wrote them went over the big letters twice.`,
    `Sela: They gave me this card with the crate. There is a circle for every line. A man was to come after me, and read them the blessing.${held ? ` You had the other end of my string.` : ``}

It has twenty-three lines, all ticked, and each one starts with a number of paces. The first letters are thicker than the rest.`,
    `Sela: He was going to say the words. They are on my card, one line for each circle.${held ? ` You know how I measured them.` : ``} You may both look.

Twenty-three lines, and twenty-three ticks. The big letters have been inked in more than once.`);
}
function listLinesText() {
  const finder = listFinder(["mira", "jiro", "elias"]);
  if (!isAlive("sela")) return `Somebody needed a coat, and nobody was wearing Sela's. There was a card in the pocket.

It's a blessing, in twenty-three lines. The number in front of each is paces from the hatch. She had ticked them off as she painted, very small, in yellow pencil. The last dozen ticks are in somebody else's hand. Nobody had liked to leave it half done. Whoever wrote it went over the big letters twice.

${nearlyAlone() ? `You put it next to the ship's drawings.` : `Somebody fetches the ship's drawings.`} Her circles are all on one line. It's the power to the vault. It's inside the wall, and it isn't on any sign, so that nobody would know where to cut.

${{ mira: `Mira: She asked me what was behind the panels. I said cable. She said that she'd be careful not to drip on it.

Mira: You read it. What is it?`,
    jiro: `Jiro: There's nothing on the back. I looked. I'd like to know what I'm holding. What would you call it?`,
    elias: `Elias: I've read it twice. Never mind the words. What is it?` }[finder] || `So you read it again, slowly. What is it?`}`;
  if (toldThird() && isAlive("elias")) return `Elias wants a word, with the door shut. He has the ship's drawings under his arm.

Elias: I had the hatch, on the pad side. Two were down for Sela's crate: a girl with a box, and a man with a bag. There was a cutter in the bag, so I sent him back for a form.

Elias: He never got aboard. I wondered what a blessing wanted with a cutter. So I had a panel off. It's the power to the vault. Her circles are all the way along it.

The door wasn't locked. Sela has a cup in each hand, because she'd thought that you might like some tea.

${listCardSays()}

Elias: I don't like it. What does that say to you?`;
  if (toldAgain()) return `Sela is standing in the corridor with her hand flat on one of her yellow circles.

Sela: Would you put your hand here? It is warm. They are all like that. It is in the blessing, and I thought that it was only a thing to say.

${LIST_WARM[finder]}

Sela has taken a card out of her pocket.

${listCardSays()}

${{ mira: `Mira: That isn't only a blessing. What is it?`, jiro: `Jiro: What would you call that, Commander?`, elias: `Elias: What's it say? Not the words. What's it say?` }[finder] || `Sela: You are frowning at it. What do you think that it is?`}`;
  return `${LIST_FINDS[finder]()}

Sela has come in for her tea. She sees the pencil line, and she's pleased.

Sela: They are all in the right places. You may check.

${listCardSays()}

${{ mira: `Mira: Somebody chose those places. So what is it?`, jiro: `Jiro: I still haven't got an opinion. Have you? What is it?`, elias: `Elias: That's no way to bless a ship. What is it?` }[finder] || `Sela: You have read it three times now. Is something wrong with it?`}`;
}

// What it says, down the side.
const LIST_WHY = {
  mira: `Mira: That's a cut at every circle. After one cut, the power finds another way round. But do one a week, and I'd have put it down to wear. I'd have signed for it. Every week.`,
  jiro: `Jiro: One cut wouldn't do it. The power finds another way round. You'd cut at every circle, one a week, so that it looked like an old ship. I think I'd have seen it by about the nineteenth.`,
  elias: `Elias: One cut's no use. The power goes round it. You'd cut at every circle, one a week, and it's wear. I'd have been looking for somebody in a hurry.`,
  "": `One cut wouldn't do it. The power would find another way round. You'd need all twenty-three, and if you did one a week it would only look like wear. You'd have signed for every one of them.`
};
function listWordsText() {
  const sela = isAlive("sela"), finder = listFinder(toldThird() && sela ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]), name = finder && crewFirstName(finder), read = state.flags.list_read, alone = nearlyAlone();
  const found = read === "order" ? `You cover the card with your hand, all but the first letter of each line, and you read down them.`
    : read === "lullaby" && sela ? `Sela says it out loud, with one finger on the big letters. At the lambs, the finger stops.

Sela: Oh.

She goes back up to the top. This time she only says the letters.`
    : finder ? `${name} covers the card with one hand, all but the first letter of each line.

${name}: Read me that.`
    : `You read it once more before you put it away. This time your thumb's over the lines, and only the first letter of each of them shows.`;
  const t = `${found}

CUT THE LINE TO THE CHILDREN.

`;
  if (!sela) return `${t}${LIST_WHY[finder]}

${{ mira: `Mira: She didn't know. She'd have told me. She told me when she'd used my cup. ${alone ? `What do we do with it?` : `Who are we going to tell?`}`,
    jiro: `Jiro: She didn't know. You don't measure twice for a thing like that, and she's measured twice. ${alone ? `Where do we put it?` : `Who else should hear this?`}`,
    elias: `Elias: There were two down for that crate. The other one had a cutter in his bag. I sent him back for a form.

Elias: Nobody told her. You'd not tick them off like that. ${alone ? `What do we do with it?` : `Who hears about this?`}` }[finder] || `You look at the ticks for a long time. She didn't know. Nobody takes that much care over a thing like that. What do you do with the card?`}`;
  return `${t}Sela: I have been saying it to them, in the evenings, at the vault door. It has children in it. I thought that it was theirs.

${LIST_WHY[finder]}

${toldThird() && isAlive("elias") ? `` : `Sela: He had a cutter in his bag. I had thought that it was for the crate.

`}${listCloth()}${listBench()}

Sela: I have been so careful with the edges. ${alone ? `What is to be done with it now?` : `Must the others know?`}`;
}

// ─── The numbers behind ───

const LIST_READS = {
  jiro: () => `The other numbers on Sela's card have kept Jiro up, the ones at the end of each line.

Jiro: ${isAlive("sela") ? `She` : `Sela`} had them down as hymns. They go up by a hundred and thirty-one, every line. They're positions. One for every week, for twenty-three weeks. It's where a thing would be, if it was keeping up with us.

He has marked them on the chart in yellow, like beads on a string.

Jiro: So I looked where it ought to be today. There's something there. I've had it in the log all this time as our own lamp.`,
  vess: () => `Vess has borrowed Sela's card for an hour, and she has got the headset on.

Vess: ${isAlive("sela") ? `She` : `Sela`} thought that the other numbers were hymns. A hundred and thirty-one apart, all the way down. They'd be terrible hymns.

Vess: They're pickups. You stand at the place, on the day, and you get collected. There's one for every week, for twenty-three weeks.

She has marked them in yellow, all along your course.

Vess: I called this week's. Something said good evening.`,
  mira: () => `Mira has Sela's card propped against the chart table, and she's glaring at the numbers down the right-hand side.

Mira: ${isAlive("sela") ? `She` : `Sela`} had these down as hymns. They go up by a hundred and thirty-one every time. Hymns don't. I tried them as pressures. I tried them as part numbers. Then I tried them as places.

There are twenty-three places, a week apart. She has put them on the chart in yellow.

Mira: Something is keeping up with us. I looked where it should be today, and there's a lamp.`,
  "": () => `Sela had the other numbers on the card down as hymns. Late one night you see that they go up by a hundred and thirty-one every line. So you try them on the chart.

They're places, one for every week, for twenty-three weeks. When you've marked them in yellow they run along your course like beads on a string. It's where a thing would be, if it was keeping up with you.

You look where it ought to be today, and there's a lamp there.`
};
// SUN-WHOLE-RUN-01: "Nobody hears about this." Sela said that she'd be no use at it, and somebody has the card now.
function listLeakLine(reader) {
  if (state.flags.list_told !== "kept" || !reader || nearlyAlone()) return "";
  const sela = isAlive("sela"), name = crewFirstName(reader), knew = listFinder(toldThird() && sela ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]);
  if (reader === knew) return `You'd said that nobody was to hear about it. So ${name} has waited until everybody else is asleep.\n\n`;
  return sela ? `You'd said that nobody was to hear about it. Then ${name} asked Sela what was on her card, and Sela told ${{ jiro: "him" }[reader] || "her"}. She'd said that she would.\n\n`
    : `You'd said that nobody was to hear about it. Then ${name} got the drawings down off the locker, and the card was rolled up inside.\n\n`;
}
function listChartText() {
  const reader = listFinder(inTelling(["jiro", "vess", "mira"], ["vess", "jiro", "mira"], ["mira", "vess", "jiro"]));
  return `${listLeakLine(reader)}${LIST_READS[reader]()}

One cut a week, and a boat every week to fetch the man home. It's out there now. It's very small, and it's yellow, and it isn't far away.

${isAlive("sela") ? `Sela: That is how I was to walk back. They did tell me that I would be able to walk back.` : `Sela had told everybody that she was only going to hand over a box, and walk back.`}

${{ jiro: `Jiro: It's close enough to see a lamp. Do we show it one?`, vess: `Vess: It's holding for an answer. Does it get one?`, mira: `Mira: It would come if we signaled. Do we want it to?` }[reader] || `Do you call it in, or do you leave it alone?`}`;
}

// The boat: one seat, and a voice that takes you for him.
function listBoatText() {
  const sela = isAlive("sela");
  const seat = inTelling(
    `There's one seat in it. There's a coat on the seat, a big one, very neatly folded, and there's a flask on the coat. Somebody has tied a label to the flask. WELL DONE, BROTHER, it says.`,
    `There's one seat in it, and one flask, and one cup. There's a passenger list by the hatch, printed, with a line on it for a name. There's one line. Somebody has left him a coat, and a pair of slippers.`,
    `There's one seat in it, and a big coat laid over the back, with a flask in the pocket. It has been kept warm for you. There's music on, very low.`);
  let t = `You blink a lamp at it, and it comes. It's very clean, and about as big as a bath with a lid on, and there's a light in the window. ${sela ? `Sela crosses over with you on the line. ` : ``}The hatch opens before you've touched it.

${seat}`;
  if (sela) t += `

Sela looks for the other seat. You watch her do it. She looks behind the first one, and she lifts up the coat.

"They said that I would be back for supper," says Sela.`;
  t += `

GOOD EVENING, BROTHER, says a voice. It's a kind voice, and it's about ten years out of date. IS IT DONE? THERE'S NO HURRY.`;
  if (sela) t += inTelling(``, ``, `

There's a hum, as it has another look at you both.

OH, says the boat. YOU'VE BROUGHT THE GIRL. SHE CAN STAY WHERE SHE IS. SHE WON'T HAVE BEEN TOLD.`);
  return `${t}

${sela ? `Neither of you says anything.` : `You don't say anything.`} It waits for about a minute.

IS IT DONE? says the boat.`;
}
function listLoveReply() {
  if (!state.romance.sela) return [];
  return [{ who: "sela", text: `On the way back she keeps hold of your sleeve. Halfway along the line she puts her helmet against yours, so that nobody else will hear it.\n\n"When you came to me, did anybody ask you to?" says Sela. No, you tell her. Nobody did. "Good," says Sela. "I would like there to be one."` }];
}

// ─── What it leaves behind. Text only. ───

// The endings: what became of the boat.
function listEndingLine() {
  const sela = isAlive("sela");
  return {
    hers: sela ? `Somewhere behind you there's a very small boat on its way home. It has one line in its log, under REASON. It says that they weren't asked, and nor was she.` : ``,
    no: `Somewhere behind you there's a very small boat on its way home, and it's going to have to tell them no.`,
    lied: `Somewhere behind you there's a very small boat on its way home with good news. None of it's true.`,
    stripped: sela ? `Sela wears a man's coat now. It comes down to her ankles. She says that he can have it back when he asks for it.` : `There's a big coat on the hook by the galley door. Whoever's cold has it.`,
    passed: ``
  }[state.flags.list_boat] || "";
}
// What Remains, on Sela.
function listRemainsLine() {
  const f = state.flags;
  if (!listKnown()) return "";
  // SUN-SELA-CARD-01: two lines of it are hers now. The Yellow Circle says so by itself, when she has the card back (yellowCircleRouteLines).
  const hers = isAlive("sela") && f.list_read && !["count", "nothing"].includes(f.circle_log) ? ` She has written the blessing a new beginning, and now it says NOT THE LINE TO THE CHILDREN, down the side.` : ``;
  return ` She was given twenty-three circles to paint, and nobody told her what they were for.${hers}${isAlive("sela") ? { mine: ` She touches the top of every door now, because she's allowed to.`, ship: ` She taps three times before she goes through a door, so that the ship will know her.`,
    someone: ` She taps the frame twice, for somebody that she never met.` }[f.frame] || `` : ` She was very careful with the edges.`}`;
}

registerScenes({

  // PRE: LIVES_BEATS.list_string | WRITES: list_held by choice; lives_more | DEATH: none | IMAGE: REUSE images/quiet_sela.jpg (Sela beside a painted circle; she is living)
  list_string: {
    image: "images/quiet_sela.jpg",
    onEnter: () => { if (!isAlive("sela")) return "lives_back"; state.flags.lives_more = true; },
    text: () => toldAgain() && !toldThird() ? `Somebody knocks at your hatch, twice, very exactly. It's Sela, with a ball of string.

Sela: Would you hold this? It is not important. I mean that it is not dangerous.

You hold the end. She walks off, counting, and paints a yellow circle on the wall, as big as a plate.

Sela: That is three. There are twenty-three on my card. It is a blessing, for the ship.

Sela: I was to do them all in an afternoon, and be back for supper. Then the ship left. So I do one a day.

Sela: When somebody gives you a job, do you like it?`
      : `${inTelling(`Sela is outside your hatch with a ball of string.

Sela: I need somebody to hold the end. Everybody else is doing something.`, ``,
      `There's a piece of string lying along the corridor. You follow it round two corners. Sela's at the other end, with her foot on it.

Sela: It will not stay where I put it. I would be glad of a person.`)}

${toldThird() ? THIRD_LATE.list_string() : `So you stand by the main hatch and hold the end. She walks off down the corridor, very straight, and you can hear her counting. She stops, and she paints a yellow circle on the wall. She does the edge twice.

Sela: That is three. There are twenty-three on the card. They gave me that when they gave me the crate, so that the ship would be blessed.

Sela: It is the only thing that I have been given to do, so I am making it one a day.

Sela: Do you like to be given a job? I do not mean what it was. I mean being given it.`}`,
    asks: () => [
      { who: "sela", say: "What are the numbers for?", answer: "Sela: The ones in front are how far to walk. I think that the ones behind are hymns. Nobody said." },
      { who: "sela", say: "Who gave you the card?", answer: "Sela: The people who gave me the crate. They were all so pleased with me." }
    ],
    choices: [
      { text: "\"I do. I like knowing what to do in the morning.\"", next: "lives_back", flag: { list_held: "morning" }, affinity: { sela: 5 }, effects: { cohesion: 1 },
        reply: [{ who: "sela", text: `Sela: Yes. That is it exactly. I have twenty more mornings.` }, `She's so pleased that she drops the string, and has to go after it down the corridor.`] },
      { text: "\"Not until I know what it's for.\"", next: "lives_back", flag: { list_held: "asked" }, trust: { sela: 5 },
        reply: [{ who: "sela", text: `Sela: I did not ask. It seemed rude. I had a new coat on.` }, `She looks at the card for a moment. Then she puts it away in her pocket, and does up the button.`] },
      { text: "\"Give me the other end. I'll walk, and you count.\"", next: "lives_back", flag: { list_held: "string" }, affinity: { sela: 3 }, trust: { sela: 2 },
        reply: [`You do number four together. Your paces are longer than hers, so you have to do it again. By the end of it you're walking like Sela, with your hands behind you, and somebody has seen.`] }
    ]
  },

  // PRE: LIVES_BEATS.list_lines | WRITES: list_read by choice | DEATH: none | IMAGE: images/sela_card.jpg (people-free), or REUSE the corridor or the door; the card (listCardHtml)
  // None of the three is wrong, and only one of them is what the card says.
  list_lines: {
    get image() { return !isAlive("sela") ? "images/sela_card.jpg" : inTelling("images/sela_card.jpg", "images/corridor_half_dark.jpg", isAlive("elias") ? "images/berth_door_ajar.jpg" : toldAgain() ? "images/corridor_half_dark.jpg" : "images/sela_card.jpg"); },
    text: () => listLinesText(),
    asks: () => isAlive("sela") ? [
      { who: "sela", say: "What do you think they're for?", answer: "Sela: So that the ship would be blessed. I still think that they look very well." },
      ...(toldThird() && isAlive("elias") ? [] : [{ who: "sela", say: "Did the man ever come?", answer: "Sela: No. The ship left. I have wondered if he is cross with me." }])
    ] : [],
    get choices() {
      const sela = isAlive("sela"), finder = listFinder(toldThird() && sela ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]);
      return [
        { text: "\"It's a lullaby.\"", next: "list_words", flag: { list_read: "lullaby" }, ...(sela ? { affinity: { sela: 2 } } : {}),
          reply: [sela ? { who: "sela", text: `Sela: Yes. That is what I thought. I will show you how it goes.\n\nShe has a nice voice for it, because she isn't trying to have one.` }
            : `It is, too. You say it out loud, down to the bottom, and it's very pretty.`] },
        { text: "\"It's directions. It goes from the main hatch to the vault.\"", next: "list_words", flag: { list_read: "way" },
          reply: [{ mira: `Mira: Yes. The warm wall. The bend. The washing. You could do it in the dark. So why write it as a poem?`,
            jiro: `Jiro: They're good ones. A turn, a landmark, how far you've got. I'd be proud of those. I don't know why you'd dress them up as a hymn.`,
            elias: `Elias: It is. Warm wall. Bend. Laundry. Last door. You'd give a man a drawing for that. You'd not write him a poem.` }[finder] || `It is. There's the bend, and there's the laundry, and there's the last door. You could do it in the dark. But you'd draw somebody a plan for that. You wouldn't write them a poem.`] },
        { text: "\"It's an order. Look at it again.\"", next: "list_words", flag: { list_read: "order" }, ...(finder ? { trust: { [finder]: 3 } } : {}) }
      ];
    }
  },

  // PRE: list_lines | WRITES: list_told by choice; lives_more | DEATH: none | IMAGE: as list_lines; the card with its first letters ringed
  list_words: {
    get image() { return scenes.list_lines.image; },
    onEnter: () => { state.flags.lives_more = true; },
    text: () => listWordsText(),
    asks: () => isAlive("sela") ? [{ who: "sela", say: "Did you know?", answer: "Sela: No. I would have asked them why. I think that is the reason they did not tell me." }] : [],
    get choices() {
      const sela = isAlive("sela");
      if (nearlyAlone()) return [
        { text: "Put the card somewhere safe.", next: "lives_back", flag: { list_told: "kept" }, effects: { cohesion: 1 },
          reply: [sela ? { who: "sela", text: `Sela: There is nobody to tell. I had been getting ready to tell them. I did not know that I would be sorry not to.` } : `You put it in the drawer with the bread knife, and then you think about that, and you take it out again and keep it on you.`] },
        { text: "Walk the line, and look at every one of them.", next: "lives_back", flag: { list_told: "all" },
          reply: [`It takes you an hour. They're good circles. At every one of them the wall's warm, and you'd never once noticed.`] }
      ];
      const salt = livesOthers("sela")[0], opts = [
        { text: "Tell everybody tonight. Somebody else will work it out.", next: "lives_back", flag: { list_told: "all" }, ...(sela ? { trust: { sela: 3 } } : {}),
          reply: [`You say it at supper, with the card propped up against the pot. They find it one after another, going down the side. Then somebody asks how long it'd take a person to get through the wall.`,
            sela ? { who: "sela", text: `Sela: About ten minutes. Twenty-three times. I have seen the cutter. I would sooner that you heard it from me.` } : `Somebody works it out, on the back of a ration slip. It's about ten minutes, twenty-three times.`] },
        { text: "\"Nobody hears about this.\"", next: "lives_back", flag: { list_told: "kept" }, effects: { cohesion: 1 },
          reply: [sela && toldAgain() && !(toldThird() && isAlive("elias")) ? `You put the panel back yourself. One of the screws won't go flush. You'll notice it every time that you walk past.` : `You roll up the drawings, and you put them on top of a locker, where nobody ever looks. You can see the end of them from the table.`,
            sela ? { who: "sela", text: `Sela: I will not bring it up. But I am no use at it. If somebody asks me, I will tell them.` } : `All through supper you can hear yourself not mentioning it.`] }
      ];
      if (sela) opts.splice(1, 0, { text: "\"It's yours to tell, Sela. When you want to.\"", next: "lives_back", flag: { list_told: "hers" }, trust: { sela: 8 }, affinity: { sela: 4 },
        reply: [`She wants to that night. She stands up at supper, and she reads out all twenty-three lines. Then she reads out the letters.`,
          { who: "sela", text: `Sela: I am the one who painted the circles. The Commander let me choose when to tell you. I wanted everybody to be here.\n\nIt's very quiet. Then ${crewFirstName(salt)} passes her the salt. She has finished eating, but she takes it.` }] });
      return opts;
    }
  },

  // PRE: LIVES_BEATS.list_chart | WRITES: list_chart on entry; list_boat "passed" by choice; lives_more | DEATH: none | IMAGE: the map (courseSceneMapHtml, src/scenes-65.js)
  list_chart: {
    onEnter: () => { state.flags.list_chart = "read"; state.flags.lives_more = true; },
    text: () => listChartText(),
    get choices() {
      return [
        { text: "Blink a lamp at it. See if it comes.", next: "list_boat" },
        { text: "Leave it alone. Nobody aboard is waiting for a lift.", next: "lives_back", flag: { list_boat: "passed" }, effects: { cohesion: 1 },
          reply: [`It keeps up with you for two more weeks, with its lamp on. Then it's a little farther back every night, as if it didn't like to go.`,
            ...(isAlive("sela") ? [{ who: "sela", text: `Sela: It was a kind thing to send. I would have liked to know who it was for.` }] : [])] }
      ];
    }
  },

  // PRE: list_chart | WRITES: list_boat by choice | DEATH: none | IMAGE: REUSE images/tether_ride.jpg (a suited figure on a line, and a small lit pod)
  list_boat: {
    image: "images/tether_ride.jpg",
    text: () => listBoatText(),
    get choices() {
      const sela = isAlive("sela"), opts = [];
      if (sela) opts.push({ text: "Say nothing. It's hers to answer.", next: "lives_back", flag: { list_boat: "hers" }, trust: { sela: 8 }, effects: { cohesion: 2 },
        reply: [{ who: "sela", text: `"No," says Sela.\n\nOH DEAR, says the boat. IS THERE A DIFFICULTY?\n\n"There are one hundred and forty thousand and six," says Sela. "I have read some of their names to them. I was sent to help you put them out, and nobody told me. It will not be done." She's holding on to the edge of the hatch with both hands.` },
          { who: "sela", text: `There's a pause. THERE'S A BOX FOR THE REASON, says the boat.\n\n"They were not asked," says Sela. "And nor was I."\n\nIt writes that down. You can hear it doing it. Then it wishes you both a pleasant evening, and she takes the flask.` }, ...listLoveReply()] });
      else opts.push({ text: "Tell it no. It isn't going to be done.", next: "lives_back", flag: { list_boat: "no" }, effects: { cohesion: 2 },
        reply: [`OH DEAR, says the boat. IS THERE A DIFFICULTY?\n\nYou tell it that there were two of them sent, and one of them's dead, and she never knew what she was doing. You tell it that she did it very well.\n\nTHERE'S A BOX FOR THAT, says the boat. It's quite a while before it goes.`] });
      opts.push(
        { text: "\"Yes. It's done. Go home and tell them.\"", next: "lives_back", flag: { list_boat: "lied" }, effects: { integrity: 1 }, ...(sela ? { affinity: { sela: 4 } } : {}),
          reply: [`ALL TWENTY-THREE? says the boat. You tell it that you did all twenty-three. THANK YOU, BROTHER, it says. THEY'LL BE SO GLAD. It asks if you're sure that you won't come. It shuts its hatch very gently, and turns round, and goes.`,
            sela ? { who: "sela", text: `"Then nobody will be sent after him," says Sela. She thinks about it for most of the way back. "That was a lie, and I would like to have thought of it."` } : `So nobody will be sent after him. You hang on the line and watch the lamp until it's too small to see.`, ...listLoveReply()] },
        { text: "Take the coat, the flask and the heater. Put the lamp out.", next: "lives_back", flag: { list_boat: "stripped" }, effects: { supplies: 5 },
          reply: [`It lets you. It thinks that you're moving in. There's a month of food under the seat, for one, and all of it's good. When you've got the last of it out the boat asks if you're comfortable, and you put out the lamp.`,
            sela ? { who: "sela", text: `Sela comes back across in the coat. It's down to her ankles. "It is a very good coat," she says. "It is not mine. I will wear it until he asks for it."` } : `The coat would fit two of you.`, ...listLoveReply()] }
      );
      return opts;
    }
  },

  // PRE: LIVES_BEATS.frame_twice | WRITES: frame by choice | DEATH: none | IMAGE: REUSE images/corridor_growing_light.jpg (people-free)
  frame_twice: {
    image: "images/corridor_growing_light.jpg",
    onEnter: () => { if (!isAlive("sela")) return "lives_back"; },
    text: () => `${inTelling(`You tap the frame twice, and you go through the hatch. Behind you, somebody else taps it twice.

It's Sela. She has stopped with one foot over the sill, and she's gone red.`,
      `Sela has walked the whole length of the spine with you, and she hasn't said anything. At every hatch you've tapped the frame twice. At the last four you've heard it twice more, behind you, quite quietly.

You turn round. She takes her hand down.`,
      `"I have a question," says Sela. She has written it on a card, so as to get it right. "It is about the doors."

She taps the frame of the nearest one, twice, and goes through it, and comes back. She does it just the way that you do. You hadn't known that you leaned.`)}

"I have been doing it for a week," she says. "You do it, and so I did it. Last night I was lying down, and I thought, I have done this before. Somebody I liked showed me a thing to do, and I did it very carefully, and I never asked."

She puts both hands behind her back.

"So I am asking," says Sela. "What is it for?"`,
    choices: [
      { text: "\"I don't know. I've always done it.\"", next: "lives_back", flag: { frame: "mine" }, trust: { sela: 4 }, affinity: { sela: 3 },
        reply: [{ who: "sela", text: `"Then nobody gave it to you," says Sela. "It is only yours." She thinks that's wonderful. "I will get one of my own." She tries a few, there and then. In the end she jumps, and touches the top of the frame with one finger. "That is for nothing at all," says Sela, and she does it again.` }] },
      { text: "\"So that the ship knows it's me.\"", next: "lives_back", flag: { frame: "ship" }, affinity: { sela: 6 }, effects: { cohesion: 1 },
        reply: [{ who: "sela", text: `"Then I have been telling it a lie for a week," says Sela. She puts her hand on the wall. "I am sorry," she says to it. "That was me." She thinks for a moment, and then she taps three times. "Now it will know," she says. From then on you can always tell which of you is coming.` }] },
      { text: "\"Somebody I knew used to do it.\"", next: "lives_back", flag: { frame: "someone" }, trust: { sela: 6 },
        reply: [{ who: "sela", text: `She doesn't ask who. She looks at the frame, where the paint has gone. "Then there have been three of us," says Sela. She taps it twice, and waits, as if somebody might want to go first. "I would like to keep it, if they would not mind," she says. "This time I know what it is for."` }] }
    ]
  }
});
