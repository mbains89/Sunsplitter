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
  mira: () => `Mira has the ship's drawings out on the galley table, held down with four mugs. She has put the yellow circles on them in pencil, all but the one on the bottom of her own console.

"I was using them to count doors," says Mira. "Then I saw this." She puts a finger on one circle, and runs it along to the next, and the next. There's a line under all of them. "That's the power to the vault. It's inside the wall. It isn't marked anywhere, on purpose. I've been looking at it for an hour, and I'd like it to be a coincidence."`,
  jiro: () => `Jiro has the ship's drawings out on the galley table, held down with four mugs. He has put the yellow circles on them in pencil.

"I'd been using them to find my way to breakfast," says Jiro. "Then I plotted them. Things that people paint aren't in a line, as a rule." He puts a finger on one circle, and runs it along to the next, and the next. "It's the power to the vault. It's inside the wall, and it isn't on any sign. I came to find you before I had an opinion."`,
  elias: () => `Elias has the ship's drawings out on the galley table, held down with four mugs. He has put the yellow circles on them in pencil.

"I was making a list of what wanted painting out," says Elias. He puts a finger on one circle, and runs it along to the next, and the next. "Power to the vault. It's in the wall. It's off every sign, on purpose. All twenty-three."`,
  "": () => `You've got the ship's drawings out on the galley table, held down with four mugs. You were only looking for the draft.

You put the yellow circles on in pencil, because they're easier to count than doors. Then you run a finger from one to the next, and the next. There's a line under all of them. It's the power to the vault. It's inside the wall, and it isn't on any sign, on purpose.`
};
// The second run: the wall is warm. The third: Elias had two of them down for that crate.
const LIST_WARM = {
  mira: `Mira takes the panel off number seven. Behind it there's a cable as thick as your arm. "That's the power to the vault," she says. "It's all of it. They left it off the signs, so that nobody would know where to cut."`,
  jiro: `Jiro takes the panel off number seven. Behind it there's a cable as thick as your arm. He looks along the wall, the way that it goes. "That only goes to one place," he says. "It isn't on the signs. I expect that they'd thought about somebody like us."`,
  elias: `Elias takes the panel off number seven. Behind it there's a cable as thick as your arm. "Vault," says Elias. "That's the lot. It's off the signs, so that nobody knows where to cut."`,
  "": `You take the panel off number seven. Behind it there's a cable as thick as your arm, and it only goes to one place. It's the power to the vault. It isn't on any sign, so that nobody would know where to cut.`
};
function listCloth() {
  return `"It was on a cloth at home, over the table," says Sela. "Nobody should be born who has not been asked. I had always thought that it was about manners."`;
}
function listBench() {
  return state.flags.before === "bench" ? `\n\n"They had me ask you for the berth as well," she says to you. "I was two hundred and twelve. You were kind to me. I would like you not to be sorry for it."` : ``;
}
// Everything that she says about the card before anybody has read it properly.
function listCardSays() {
  return `"It came with the crate," says Sela. "${state.flags.list_held ? `You held the string for me. ` : ``}I was to paint one at each place, and a man would come aboard after me and say the words." She turns the card round, so that it's the right way up for you. "I know it by heart now. I say it in the evenings."

There are twenty-three lines, and she has ticked them all. Whoever wrote it went over the big letters twice.`;
}
function listLinesText() {
  const finder = listFinder(["mira", "jiro", "elias"]);
  if (!isAlive("sela")) return `Somebody needed a coat, and nobody was wearing Sela's. There was a card in the pocket.

It isn't in her writing. It's a blessing, and it has a number at each end of every line. The ones in front are paces from the hatch. She'd ticked them off as she went, very small, with a yellow pencil. You know some of the words. She used to say them while she painted.

${nearlyAlone() ? `You put it next to the ship's drawings.` : `Somebody fetches the ship's drawings, and you put it next to them.`} Every one of her circles is on the same line. It's the power to the vault. It runs inside the wall, and it isn't on any sign, so that nobody would know where to cut.

${{ mira: `"She asked me what was behind the panels," says Mira. "I said cable. She said that she'd be careful not to drip on it." She pushes the card across to you. "What is that? What does it say?"`,
    jiro: `Jiro turns the card over, to see if there's anything on the back. There isn't. "I'd like to know what I'm looking at," he says.`,
    elias: `Elias reads the card twice. He hands it to you. "What's it say?" says Elias. "Not the words. What's it say?"` }[finder] || `So you read it again, slowly. Whoever wrote it went over the big letters twice.`}`;
  const asks = { mira: `"So what is it?" says Mira. She's asking you.`, jiro: `Jiro looks at you over the top of it. "What would you call that?" he says.`, elias: `Elias looks at the card, and then at you. "What's it say?" says Elias.` };
  if (toldThird() && isAlive("elias")) return `Elias wants a word, and he wants it with the door shut.

"I had the hatch, on the pad side," he says. "There were two down for Sela's crate. A girl with a box, and a man with a bag. He'd got a cutter in the bag, so I sent him back for a form. He went off to complain about me." He thinks about that. "He'd have been about eleven minutes."

He has got the ship's drawings under his arm. When he spreads them out there are twenty-three crosses on them, in pencil, all on one line. "I wondered what a blessing wanted with a cutter," says Elias. "So I had a panel off. It's the power to the vault. She's all the way along it."

The door was shut. It wasn't locked. Sela has a cup in each hand, because she'd thought that you might like some tea.

"He was going to say the words," she says. "They are on my card. You may both look."

${listCardSays()}

${asks.elias}`;
  if (toldAgain()) return `Sela is standing in the corridor with her hand flat on number six.

"Would you put your hand here?" she says. You do. The wall's warm. It isn't warm a foot to the left. "And here," says Sela, at number seven. "They are all like that. It is in the blessing. I thought that it was only a thing to say."

${LIST_WARM[finder]}

Sela has taken a card out of her pocket, to show you the place. ${listCardSays()}

${asks[finder] || `She's waiting for you to say something about it.`}`;
  return `${LIST_FINDS[finder]()}

Sela has come in for her tea. She looks at the pencil line for a long time.

"They are all in the right places," she says. She's pleased. She gets the card out, so that you can check.

${listCardSays()}

${asks[finder] || `She drinks her tea, and waits for you to say something about it.`}`;
}

// What it says, down the side.
const LIST_WHY = {
  mira: `"You'd need all of them," says Mira. "The ship goes round one cut by itself. It's good at that. But you could do one a week, and I'd have put it down to wear." She isn't looking at anybody. "I'd have signed for it. Every week."`,
  jiro: `"One wouldn't do it," says Jiro. "The ship goes round one by itself. You'd want all twenty-three, and you'd do one a week, so that it looked like an old ship. I'd have logged them." He counts something on his fingers. "I think I'd have seen it by about the nineteenth."`,
  elias: `"One's no use," says Elias. "Ship goes round it. You'd do the lot. One a week, and it's wear." He thinks about it. "I'd have been looking for somebody in a hurry."`,
  "": `One cut wouldn't do it. The ship goes round a thing like that by itself. You'd need all twenty-three, and if you did one a week it would only look like wear. You'd have signed for every one of them.`
};
function listWordsText() {
  const sela = isAlive("sela"), finder = listFinder(toldThird() && sela ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]), name = finder && crewFirstName(finder), read = state.flags.list_read;
  const found = read === "order" ? `You put your hand flat on the card, so that there's only the edge of it showing. Then there's only the first letter of every line, and you run your finger down them.`
    : read === "lullaby" && sela ? `She gets as far as the lambs. She keeps her place with one finger, on the big letters, down the side. The finger has stopped.

"Oh," says Sela. She goes back up to the top. This time she doesn't say the lines. She only says the letters.`
    : finder ? `Then ${name} puts a hand flat on the card, so that there's only the edge of it showing. "Read me that," says ${name}. It's the first letter of every line.`
    : `You read it once more before you put it away. This time your thumb's over the lines, and there's only the first letter of each of them showing.`;
  const t = `${found}

CUT THE LINE TO THE CHILDREN.

`;
  if (!sela) return `${t}${LIST_WHY[finder]}

${{ mira: `"She didn't know," says Mira. "She'd have told me. She told me when she'd used my cup."`,
    jiro: `"She didn't know," says Jiro. "You don't measure twice for a thing like that. She's measured twice."`,
    elias: `"There were two down for that crate," says Elias. "The other one had a cutter in his bag. I sent him back for a form." He looks at the ticks. "Nobody told her. You'd not tick them off like that."` }[finder] || `You look at the ticks for a long time. She didn't know. Nobody takes that much care over a thing like that.`}`;
  return `${t}${nearlyAlone() ? `You don't say anything.` : `Nobody says anything.`}

"I have been saying it to them," says Sela. "In the evenings, at the vault door. It has children in it. I thought that it was theirs."

${LIST_WHY[finder]}

${toldThird() && isAlive("elias") ? `` : `"He had a cutter in his bag," says Sela. "I had thought that it was for the crate."

`}${listCloth()} She turns the card over, and there's nothing on the back. "I have been so careful with the edges."${listBench()}`;
}

// ─── The numbers behind ───

const LIST_READS = {
  jiro: () => `It's the other numbers that have kept Jiro up, the ones down the right-hand side.

"${isAlive("sela") ? `She` : `Sela`} had them down as hymns," he says. "I know some hymns. There isn't one that's three thousand and eleven. And they go up by a hundred and thirty-one, every line." He has the card in one hand, and the chart in the other. "They're positions. There's one for every week, for twenty-three weeks. That's where a thing would be, if it was keeping up with us."

He has marked them in yellow. They run along the course like beads on a string.

"So I looked where it ought to be today," says Jiro. "There's something there. I've had it in the log since I came aboard as our own lamp, coming back at us off the drive."`,
  vess: () => `Vess has asked if she can borrow the card. She has had it for an hour, and she has got the headset on.

"${isAlive("sela") ? `She` : `Sela`} thought that the other numbers were hymns," says Vess. Half a beat. "A hundred and thirty-one apart, all the way down. They'd be terrible hymns. They're pickups. You stand at the place, on the day, and you get collected. There's one for every week, for twenty-three weeks."

She has marked them on the chart in yellow. They run along the course like beads on a string.

"I called this week's," says Vess. "Something said good evening."`,
  mira: () => `Mira has the card propped against the chart table, and she's glaring at the numbers down the right-hand side.

"${isAlive("sela") ? `She` : `Sela`} had these down as hymns," says Mira. "They go up by a hundred and thirty-one every time. Hymns don't. I tried them as pressures, and I tried them as part numbers. Then I tried them as places."

She has marked them on the chart in yellow. There's one for every week, for twenty-three weeks, and they run along the course like beads on a string.

"That's something keeping up with us," says Mira. "I looked where it should be today. There's a lamp."`,
  "": () => `Nobody has thought about the other numbers on the card. Sela had them down as hymns. You're reading it for the fourth time, late one night, when you see that they go up by a hundred and thirty-one every line.

So you try them on the chart. They're places. There's one for every week, for twenty-three weeks, and when you've marked them in yellow they run along the course like beads on a string. It's where a thing would be, if it was keeping up with you.

You look where it ought to be today, and there's a lamp there.`
};
// SUN-WHOLE-RUN-01: "Nobody hears about this." Sela said that she'd be no use at it, and somebody has the card now.
function listLeakLine(reader) {
  if (state.flags.list_told !== "kept" || !reader || nearlyAlone()) return "";
  const sela = isAlive("sela"), name = crewFirstName(reader), knew = listFinder(!sela ? ["elias", "mira", "jiro"] : toldThird() ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]);
  if (reader === knew) return `You'd said that nobody was to hear about it. So ${name} has waited until everybody else is asleep.\n\n`;
  return sela ? `You'd said that nobody was to hear about it. Then ${name} asked Sela what was on her card, and Sela told ${{ jiro: "him" }[reader] || "her"}. She'd said that she would.\n\n`
    : `You'd said that nobody was to hear about it. Then ${name} wanted the drawings, and got them down off the locker, and the card was rolled up inside.\n\n`;
}
function listChartText() {
  const reader = listFinder(inTelling(["jiro", "vess", "mira"], ["vess", "jiro", "mira"], ["mira", "vess", "jiro"]));
  return `${listLeakLine(reader)}${LIST_READS[reader]()}

One cut a week, and somewhere to be fetched from every week, in case he had to stop early. Somebody had thought about him a great deal.

What's out there is very small, and it's yellow, and it isn't far away.${isAlive("sela") ? `

"That is how I was to walk back," says Sela. She has stood up. "They did tell me that I would be able to walk back."` : `

She'd told everybody that she was only going to hand over a box, and walk back.`}`;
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
  const hers = isAlive("sela") && f.list_read && f.circle_log !== "count" ? ` She has written the blessing a new beginning, and now it says NOT THE LINE TO THE CHILDREN, down the side.` : ``;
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

"I need somebody to hold the end," she says. "Everybody else is doing something."`,
      `Somebody has knocked twice, very exactly. It's Sela. She's got a ball of string, and she has already unrolled a bit of it for you.

"Would you hold this?" she says. "It is not important. I mean that it is not dangerous."`,
      `There's a piece of string lying along the corridor. You follow it round two corners. Sela's at the other end, with her foot on it.

"It will not stay where I put it," she says. "I would be glad of a person."`)}

${toldThird() ? THIRD_LATE.list_string() : `So you stand by the main hatch and hold the end of a piece of string. She walks off down the corridor, very straight, and you can hear her counting. She stops. She looks at a card, and she kneels down, and she paints a yellow circle on the wall, about as big as a plate. It takes her a long time. She does the edge twice.

"That is three," says Sela, when she gets back. She ticks it, and she gives you the card to hold while she winds up the string. "There are twenty-three. They gave me that when they gave me the crate. It is a blessing, for the ship. The numbers in front are how far to walk. I think that the ones behind are hymns. Nobody said.

"I was to do them all in an afternoon, and be back for supper," she says. "Then the ship left. It is the only thing that I have been given to do, so I am doing one a day." She winds. "When somebody gives you a job, do you like it? I do not mean what it was. I mean being given it."`}`,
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
    get image() { return !isAlive("sela") ? "images/sela_card.jpg" : inTelling("images/sela_card.jpg", "images/corridor_half_dark.jpg", isAlive("elias") ? "images/berth_door_ajar.jpg" : "images/sela_card.jpg"); },
    text: () => listLinesText(),
    get choices() {
      const sela = isAlive("sela"), finder = listFinder(toldThird() && sela ? ["elias", "mira", "jiro"] : ["mira", "jiro", "elias"]);
      return [
        { text: "\"It's a lullaby.\"", next: "list_words", flag: { list_read: "lullaby" }, ...(sela ? { affinity: { sela: 2 } } : {}),
          reply: [sela ? { who: "sela", text: `"Yes," says Sela. "That is what I thought." She says it for you, to show you how it goes. She has a nice voice for it, because she isn't trying to have one.` }
            : `It is, too. You say it out loud, down to the bottom, and it's very pretty.`] },
        { text: "\"It's directions. It goes from the main hatch to the vault.\"", next: "list_words", flag: { list_read: "way" },
          reply: [{ mira: `"Yes," says Mira. "Under your hand the wall is warm. In the bend. Near the washing. You could do it in the dark." She still isn't happy with it. "So why write it as a poem?"`,
            jiro: `"They're good ones," says Jiro. "A turn, a landmark, how far you've got. I'd be proud of those." He goes on looking at it. "I don't know why you'd dress them up as a hymn."`,
            elias: `"It is," says Elias. "Warm wall. Bend. Laundry. Last door." He doesn't give you the card back. "You'd give a man a drawing for that. You'd not write him a poem."` }[finder] || `It is. There's the bend, and there's the laundry, and there's the last door. You could do it in the dark. But you'd draw somebody a plan for that. You wouldn't write them a poem.`] },
        { text: "\"It's an order. Look at it again.\"", next: "list_words", flag: { list_read: "order" }, ...(finder ? { trust: { [finder]: 3 } } : {}) }
      ];
    }
  },

  // PRE: list_lines | WRITES: list_told by choice; lives_more | DEATH: none | IMAGE: as list_lines; the card with its first letters ringed
  list_words: {
    get image() { return scenes.list_lines.image; },
    onEnter: () => { state.flags.lives_more = true; },
    text: () => listWordsText(),
    get choices() {
      const sela = isAlive("sela");
      if (nearlyAlone()) return [
        { text: "Put the card somewhere safe.", next: "lives_back", flag: { list_told: "kept" }, effects: { cohesion: 1 },
          reply: [sela ? { who: "sela", text: `"There is nobody to tell," says Sela. "I had been getting ready to tell them." She sits down. "I did not know that I would be sorry not to."` } : `You put it in the drawer with the bread knife, and then you think about that, and you take it out again and keep it on you.`] },
        { text: "Walk the line, and look at every one of them.", next: "lives_back", flag: { list_told: "all" },
          reply: [`It takes you an hour. They're good circles. At every one of them the wall's warm, and you'd never once noticed.`] }
      ];
      const salt = livesOthers("sela")[0], opts = [
        { text: "Tell everybody, tonight, before somebody else works it out.", next: "lives_back", flag: { list_told: "all" }, ...(sela ? { trust: { sela: 3 } } : {}),
          reply: [`You say it at supper, with the card propped up against the pot. You can see them finding it, one after another, going down the side. Then somebody asks how long it'd take a person to get through the wall, and nobody looks round to see who asked.`,
            sela ? { who: "sela", text: `"About ten minutes," says Sela. She has gone quite white. "Twenty-three times. I have seen the cutter. I would sooner that you heard it from me."` } : `Somebody works it out, on the back of a ration slip. It's about ten minutes, twenty-three times.`] },
        { text: "\"Nobody hears about this.\"", next: "lives_back", flag: { list_told: "kept" }, effects: { cohesion: 1 },
          reply: [sela && toldAgain() && !toldThird() ? `You put the panel back yourself, and you do up all four screws. One of them won't go flush. You'll notice it every time that you walk past.` : `You roll up the drawings yourself, and you put them on top of a locker, where nobody ever looks. You can see the end of them from the table.`,
            sela ? { who: "sela", text: `"I will not bring it up," says Sela. "But I am no use at it. If somebody asks me, I will tell them."` } : `All through supper you can hear yourself not mentioning it.`] }
      ];
      if (sela) opts.splice(1, 0, { text: "\"It's hers to tell. When she wants to.\"", next: "lives_back", flag: { list_told: "hers" }, trust: { sela: 8 }, affinity: { sela: 4 },
        reply: [`She wants to that night. She stands up at supper with the card, and she reads out all twenty-three lines. Then she reads out the letters.`,
          { who: "sela", text: `"I am the one who drew them," says Sela. "I thought that I should say so, before anybody had to work it out." She sits down. It's very quiet. Then ${crewFirstName(salt)} passes her the salt. She has finished eating, but she takes it.` }] });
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
            ...(isAlive("sela") ? [{ who: "sela", text: `Sela goes to look at it in the evenings, until she can't tell it from the others. "It was a kind thing to send," she says. "I would have liked to know who it was for."` }] : [])] }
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
        reply: [{ who: "sela", text: `"No," says Sela.\n\nOH DEAR, says the boat. IS THERE A DIFFICULTY?\n\n"There are one hundred and forty thousand and six," says Sela. "I have read some of their names to them. I was sent to help you put them out, and nobody told me. I am telling you that it will not be done." She's holding on to the edge of the hatch with both hands.` },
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
