// Sunsplitter — away-note.js
// SUN-AWAY-NOTE-01: "Where you left off" (src/menu-sheet.js) opens with a few lines from whoever aboard you're closest to.
// AWAY_NOTES[who] is a list of [when, words], like CREW_WORDS (src/crew-word.js): the first row whose `when` is true is the
//   note, and the last has none. {away} is how long the player has been gone.
// STATE WRITES: none. The same save gives the same note, nothing waits on it, and it says nothing that the game needs.
// DEAD SPEECH: wordsOpen(who), and a row that names somebody asks alive(). Sela never shortens a word.

const AWAY_NOTE_BED = /^(romance|pursuit)_|_(shower|rear|sex|intimate)$/;

function awayNoteWho() {
  const here = AWAY_NOTE_BED.test(state.scene) && PRIVATE_HOURS[state.scene] ? PRIVATE_HOURS[state.scene][0].split("_")[0] : null;
  const near = who => (who === here ? 2000 : 0) + (state.romance[who] ? 1000 : 0) + state.trust[who] + (state.affinity[who] || 0) / 2;
  return Object.keys(AWAY_NOTES).filter(who => wordsOpen(who) && state.promises[who] !== "broken").sort((a, b) => near(b) - near(a))[0] || null;
}

function awayNote(away) {
  const who = awayNoteWho();
  if (!who) return null;
  const word = wordNow(who), answered = !!(word.f.breath_answer || word.f.custody_answer);
  const now = { ...word, answered, crisis: word.late && !answered, here: AWAY_NOTE_BED.test(state.scene) && CLOSE_PARTNERS.includes(who) && !!state.romance[who],
    loss: state.dead.some(name => name !== "rourke") && (WORD_DEATHS.test(state.scene) || wordJust(WORD_DEATHS, 4)) };
  // With one person left, nothing is said about the others.
  const rows = AWAY_NOTES[who].filter(([when]) => !when || when(now)), fits = nearlyAlone() && rows.find(([, words]) => !/\b(everybody|others|they|them)\b/i.test(words));
  return { who, text: (fits || rows[0])[1].replace("{away}", away) };
}

const AWAY_NOTES = {
  lena: [
    [c => c.crisis, "You've been out for {away}. I'd have woken you if I'd thought it would help. Everybody's pulse is too fast, and nobody has moved. They're waiting for you, and so am I."],
    [c => c.loss, "Let them sleep, I told everybody. You've had {away}. Nothing got worse, I looked. Drink the water before you stand up."],
    [c => c.here, "You stopped in the middle, and you've been out for {away}. Your pulse is fine. Mine isn't. I haven't gone anywhere."],
    [c => c.answered, "You've been out for {away}. That isn't idleness, it's treatment. I've told the others that it's catching."],
    [c => c.love, "You've been out for {away}. I took your pulse. Then I took it again, for no medical reason. Eat something, and come and find me."],
    [null, "You've been out for {away}, and you needed it. Nobody has bothered you, because I stood in the door. Eat something before you decide anything."]
  ],
  elias: [
    [c => c.crisis, "You were gone for {away}. I held the door. Nothing came through it. It's still your order."],
    [c => c.loss, "You were gone for {away}. I did the doors. I told them to leave you be."],
    [c => c.answered, "You were gone for {away}. It was quiet. I walked the ship twice. I sat down once."],
    [c => c.ring, "You were gone for {away}. Nothing moved. I don't like it when nothing moves. Your boots are by the hatch."],
    [null, "You were gone for {away}. Nobody came in. I was by the door."]
  ],
  mira: [
    [c => c.crisis, "You were out for {away}. I've read every gauge twice, and they've all stayed where you left them. I don't understand it. I've decided not to touch anything."],
    [c => c.loss, "You were out for {away}. I turned off the loud pump, so that you could sleep. We don't need it until tonight. I checked."],
    [c => c.here, "You stopped, and it's been {away}. I've kept everything at temperature. That isn't a figure of speech. I turned the heater up."],
    [c => c.answered, "You were out for {away}, and nothing broke. I've written that down. It's a record."],
    [c => c.love, "You were out for {away}. You said my name once, and 'coolant' twice. I've decided that the two are related."],
    [c => c.ring, "You were out for {away}. I mended your chair. You were in it. Two screws, and you didn't wake up."],
    [null, "You were out for {away}. I came to ask you about a valve, and I've worked it out since. It was a good question, though."]
  ],
  tomas: [
    [c => c.crisis, "You've been asleep for {away}, and nobody has said a word against you for it. We're all where you left us, and I'd be very glad if you'd come and tell us what we're to do."],
    [c => c.loss, "You've been asleep for {away}. I sat with you for some of it, because I thought that you oughtn't to wake up by yourself today. There's tea, and it was hot when I wrote this."],
    [c => c.answered, "You've been asleep for {away}. I put a blanket on you and took your boots off, and it's the most useful thing that I've done all week. I do hope that you don't mind about the boots."],
    [null, "You've been asleep for {away}. I've kept your supper under a plate, and once or twice I had to stand in front of it. It's cold by now, but it's all there."]
  ],
  amara: [
    [c => c.crisis, "You've been out for {away}, love. Nobody's shouted. They're all standing exactly where you left them, and it's a terrible thing to look at. Come on, now."],
    [c => c.loss, "You've been out for {away}, love. I cried for some of it, and I did the watering for the rest. There's nothing that you've to do this minute. Come when you can."],
    [c => c.here, "You stopped, love, and that's {away} ago, and me in such a good mood. I've kept it warm for you. Come here to me, and we'll say no more about it."],
    [c => c.answered, "You've been out for {away}, love, and nobody needed you. I know. I was surprised myself. There's a pepper on the shelf for you, and don't be sharing it."],
    [c => c.love, "You've been out for {away}, love. You'd a hold of my sleeve, and I'd to stay a good while longer than I meant to. I ate your toast for that."],
    [c => c.alive("elias"), "You've been out for {away}, love. I ate your toast. Everybody's still standing where you left them, and Elias has started to sit down."],
    [null, "You've been out for {away}, love. I ate your toast. Nobody saw me do it, so it's your word against mine."]
  ],
  jiro: [
    [c => c.crisis, "Elapsed: {away}. Everybody has held position. I didn't know that people could. There's a chair for you by the chart."],
    [c => c.loss, "Elapsed: {away}. I didn't know what to write to you, so I've written the time. The rest will keep."],
    [c => c.answered, "Elapsed: {away}. Drift: none. I checked it by the stars, and then I checked it by you. You hadn't moved either."],
    [null, "Elapsed: {away}. We're where we were. I left the hatch open, so that you'd hear people."]
  ],
  sela: [
    [c => c.crisis, "You have been gone for {away}. I was not brave for all of it, but nobody looked. We are still waiting for you to say."],
    [c => c.loss, "You have been asleep for {away}. I said what there was to say, for both of us. I will say it again with you, if you would like that."],
    [c => c.here, "You stopped, and that was {away} ago. I have not moved. I thought about being polite about it, and I would rather that you came back."],
    [c => c.answered, "You have been asleep for {away}. I whistled for some of it. Nobody threw anything."],
    [c => c.love, "You have been asleep for {away}. There is some paint on your ear. I would like to be able to say that it was an accident."],
    [null, "You have been asleep for {away}. I put your cup where you would see it. Then I moved it, because you would have knocked it over. It is by your left hand."]
  ],
  vess: [
    [c => c.crisis, "Log. No orders for {away}. All hands holding. Nobody has mutinied. I did ask."],
    [c => c.loss, "Log. Commander asleep, {away}. Nothing to report. I've got the next watch as well. Stay where you are."],
    [c => c.here, "Log. Commander stopped mid-maneuver, {away} ago. I'm holding position. I'd like it noted that I'm very good at holding position."],
    [c => c.answered, "Log. Commander asleep, {away}. No alarms. No callers. Some snoring. I've entered it as engine noise."],
    [c => c.love, "Log. Commander asleep on my good arm, {away}. I can't feel it. The arm, I mean."],
    [null, "Log. Commander asleep, {away}. All quiet. I had your chair for a bit. It's better than mine. You can have it back."]
  ]
};
