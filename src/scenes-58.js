// Sunsplitter — scenes-58.js
// SUN-CARD-NIGHT-01 (L-064): Tomas's card table, played for honest answers.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: cards_table, cards_hand, cards_show, cards_private
// SPINE: off-spine, one evening per run, offered at act3_spine_next once Tomas's own low-stakes game is
//   settled (bonded or bond_skipped). Every exit returns to act3_spine_next.
// HOW IT PLAYS: up to three hands. Whoever sits across says one thing about their cards. When it is
//   true they say it in their own voice; when it is a lie they break one of their own speech habits
//   (artifacts/VOICE_CARDS.md, the "never" lines). The winner asks one question. Nothing on the
//   screen marks the lie, and nothing labels the evening a success or a failure.
// PRECONDITIONS: Tomas living and recovered, and at least two more living crew; checked on entry.
// STATE WRITES: flags cards_night (true on entry), cards_vs ("<crew>_real" | "<crew>_bluff"),
//   cards_tell (true once the one repeat of the night is used), cards_one / cards_two / cards_three
//   ("<crew>_won" | "<crew>_lost" | "<crew>_fold"), cards_private (a partner's key);
//   small declared trust, affinity and cohesion; one private memory for the private hand.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only living crew can be sat across from, and every
//   scene redirects when its person is gone. Answers name nobody but the speaker, the Commander and Tomas.
// IMAGE: REUSE images/bond_tomas.jpg for the table, the official portrait of whoever is across from
//   you, and images/art_r2_empty_berths.jpg (people-free) for the private hand. Vess's has her own picture,
//   images/vess_window_night.jpg, made and approved by Manraj (SUN-VESS-WINDOW-01, L-095).
// CHRONOLOGY: VC-09, one more quiet interval in the post-vault corridor.
// ═════════════════════════════════════════════════════════════════

const CARD_ROUNDS = ["cards_one", "cards_two", "cards_three"];

function cardsPlayed() {
  return CARD_ROUNDS.map(round => state.flags[round]).filter(Boolean);
}

function cardsWon() {
  return cardsPlayed().filter(result => result.endsWith("_won")).length;
}

// What the player holds, one for each hand of the night: a pair that beats a bluff and nothing else.
const CARD_HANDS = [
  `nothing much: a pair of eights.`,
  `a pair of sixes, and three cards that have come along to watch.`,
  `a pair of nines. It is the best hand you have had all night, which tells you about the night.`
];

function cardsOpponents() {
  const sat = cardsPlayed().map(result => result.split("_")[0]);
  // Amara keeps away once a promise to her is broken (prom_vent_break).
  return LIVING_CREW_KEYS.filter(who => isAlive(who) && !sat.includes(who) && !(who === "amara" && state.promises.amara === "broken"));
}

function cardsOver() {
  return cardsPlayed().length >= CARD_ROUNDS.length || !cardsOpponents().length;
}

function cardNightOpen() {
  return isAlive("tomas") && LIVING_CREW_KEYS.filter(who => isAlive(who) && !(who === "amara" && state.promises.amara === "broken")).length >= 3;
}

// Who is across the table, or "" when the saved hand is no longer playable.
function cardsAcross() {
  const who = String(state.flags.cards_vs || "").split("_")[0];
  return CARD_TALK[who] && isAlive(who) && cardNightOpen() ? who : "";
}

function cardsBluffing() {
  return String(state.flags.cards_vs || "").endsWith("_bluff");
}

// The private hand: a partner the routes would also open the door to. Vess only after the hour itself, not
// the offer alone (scenes-51 still calls that attempt pending).
function cardsPrivateWith(who) {
  return !!CARD_PRIVATE[who] && landfallPartners().includes(who) && (who !== "vess" || vessNight());
}

// The deal is read from the run, so a hand is the same hand after Continue, and two runs differ.
function cardsDeal(who) {
  const seed = [who, state.survivors, state.integrity, state.supplies, state.embryos, state.trust[who], state.affinity[who], cardsPlayed().join()].join("|");
  let hash = 7;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 65521;
  return hash % 100 < 50 ? `${who}_bluff` : `${who}_real`;
}

function cardsResult(outcome) {
  return { [CARD_ROUNDS[cardsPlayed().length]]: `${cardsAcross()}_${outcome}` };
}

const CARD_TALK = {
  lena: {
    real: `Lena reads her cards the way she reads a scan, once and fast. "It's terminal," she says. "Your hand, not mine. Eighty-five percent, give or take four. I'd tell the family to come now."`,
    realAgain: `Lena: You want a second opinion? Same doctor, same chart. Eighty-five. You should have come in sooner.`,
    bluff: `Lena looks at her cards, and then at you. "Don't worry about a thing," she says. "Everything will be fine."`,
    bluffAgain: `"Really," Lena says, and pats the table near your hand. "It's nothing. You'll be fine."`,
    won: `Lena turns them over. There is nothing there, in four suits.\n\n"I told you it would be fine," Lena says. "When have I ever told anybody that?"`,
    lost: `She turns over three queens.\n\n"I gave you the prognosis," Lena says. "Nobody ever listens to the number."`,
    fold: `Lena slides her cards back into the deck face down. "Patient declined treatment," she says. "No, I won't tell you what it was. That's confidential."`,
    ask: [
      { text: "Ask what she does after a shift when nobody died.", reply: `"I don't trust it," Lena says. "I recount the scalpels. Then I lie down in the scanner with it switched off, because it's the only bed aboard that's the right temperature. Forty minutes, once. Best sleep I've had since the breach."` },
      { text: "Ask who her worst patient ever was.", reply: `"Me. Non-compliant, lies about symptoms, discharges herself against advice." Lena gathers the cards. "You're second. It's closer than you'd like."` }
    ],
    question: `"My question," Lena says. "When I give you a number, do you hear the number? Or do you hear me being difficult?"`,
    answers: [
      { text: "\"The number. Then I hear what it costs you to say it.\"", trust: 2, reply: `Lena shuffles for longer than the deck needs. "That's an accurate history," she says. "Nobody takes those anymore."` },
      { text: "\"Difficult. Then the number.\"", affinity: 3, reply: `"In that order. Honest." She says it as if she were entering it on a chart. "Patient is trainable."` }
    ]
  },
  elias: {
    real: `Elias looks at his cards once. He puts them down.\n\n"Good hand," he says.`,
    realAgain: `Elias looks at you. He has already said it.`,
    bluff: `"It's a good hand," Elias says. "I was lucky with the draw. I wasn't expecting it, so I thought I should mention it. In the interest of a fair game."`,
    bluffAgain: `"As I was explaining," Elias says, and he explains it. It takes eleven seconds. There is an apology in it.`,
    won: `He turns them over. The best of them is a seven.\n\n"Well," Elias says. It is the shortest thing he has said all hand.`,
    lost: `Three tens.\n\n"I said," says Elias.`,
    fold: `Elias puts his cards back in the deck. He does not say which way it would have gone. You understand that he never will.`,
    ask: [
      { text: "Ask how many exits this room has.", reply: `"Three. Hatch, service panel, vent." Elias squares the cards. "Four, if somebody stays behind to hold the hatch. I don't usually mention the fourth one."` },
      { text: "Ask what he wanted to be, before all this.", reply: `"Tailor," Elias says. Somebody laughs. He doesn't. "My uncle had a shop. The door had a bell on it."` }
    ],
    question: `"You, me, one suit, Commander," Elias says. "Who goes out the hatch?"`,
    answers: [
      { text: "\"You do. You'd come back for me.\"", trust: 2, reply: `"Correct," Elias says. He goes on looking at his hand for a while. There are no cards in it.` },
      { text: "\"I do. It's my ship.\"", affinity: 3, reply: `"Wrong," Elias says. The cards are back in the deck before he adds to it. "Noted, though."` }
    ]
  },
  mira: {
    real: `"Eighty-one percent," Mira says. "It would be eighty-four, but you're holding one of the cards I need. You looked at it twice."`,
    realAgain: `"Eighty-one," Mira says. "It hasn't changed. You're the part that's changing."`,
    bluff: `Mira arranges her cards, and then arranges them back.\n\n"This is probably a strong hand," she says.`,
    bluffAgain: `"Probably," Mira says again. She is looking at the wall.`,
    won: `She turns over a straight with a hole in the middle of it.\n\n"There's a fault in this hand," Mira says. "It's in the middle. It was there when I spoke."`,
    lost: `She lays down the hand, and then she lays down the arithmetic, which is worse.\n\nMira: I gave you the figure. You called against the figure. I'd like to understand the mechanism.`,
    fold: `Mira returns the cards to the deck. "You have withdrawn from the experiment," she says. "I'm allowed to be disappointed about the data."`,
    ask: [
      { text: "Ask about the best thing she ever fixed.", reply: `"A music box," Mira says. "I was nine. The root cause was a hair. It played for four seconds, and then I took it apart again, to find out why it had made my mother cry." She squares her cards. "I didn't isolate that fault."` },
      { text: "Ask if she has a name for the ship, when nobody is listening.", reply: `"No," Mira says. She looks at Tomas, who waits. "Yes. I say it when a pump won't start." She has gone pink. "It works. I've kept a count. I'm not telling you what it is."` }
    ],
    question: `"You tap the frame twice before you go through a hatch," Mira says. "Every hatch. I've logged forty-one. What's the function?"`,
    answers: [
      { text: "\"Luck.\"", affinity: 3, reply: `"Luck isn't a function." Mira thinks about it. "It does have a complete record of success. Don't stop."` },
      { text: "\"I'm asking the ship if I can come in.\"", trust: 2, reply: `Mira puts her cards down. "It says yes," she tells you. "I have the telemetry."` }
    ]
  },
  tomas: {
    real: `"I'll tell you about this hand," Tomas says. "It came up slow and I didn't think much of it, and then the last card went in like rain, and now I could feed a family on it. Fold, and go to bed with your pride."`,
    realAgain: `Tomas: Same as I said. It's a good bed and it's come up all at once, and I'd be ashamed to take your answer off you without telling you twice.`,
    bluff: `Tomas studies his cards.\n\n"Strong," he says. "Very strong."`,
    bluffAgain: `"Yes," says Tomas. "Strong."`,
    won: `He turns over five cards with nothing to say to each other.\n\n"I never could keep it short and honest both," Tomas says.`,
    lost: `A full house.\n\n"I told you it would feed a family," Tomas says. "There they all are."`,
    fold: `Tomas tucks the hand away without showing it. "A person's entitled to leave a thing in the ground," he says. "You'll wonder, though. I would."`,
    ask: [
      { text: "Ask if he ever won anything worth having at this.", reply: `"A window," Tomas says. "For the hospital chapel. The surgeon who lost it paid for the glass himself and told everyone it was charity. He was a good man and he couldn't bluff to save his life. It was other people's lives he was good at."` },
      { text: "Ask what he wants to eat first, if there is ever ground.", reply: `"An onion," Tomas says, with no pause at all. "Raw. Standing up. With the dirt still on it. The rest of you may stand upwind."` }
    ],
    question: `"Here's mine," Tomas says. "When you walk the corridor at night, what are you checking on? The ship, or us?"`,
    answers: [
      { text: "\"You. The ship's an excuse.\"", trust: 2, reply: `"I thought so. You slow down at the doors." Tomas squares the deck. "People sleep better for it. I was asked to tell you, and I was asked not to say by whom."` },
      { text: "\"The ship. If it stops, so do you.\"", affinity: 3, reply: `"That's us as well, then," Tomas says. "You might have just said so. I'd have been very pleased."` }
    ]
  },
  amara: {
    real: `"Ah, you poor thing," Amara says, looking from her cards to you with real tenderness. "You've the face on you from the day you tried to repot the basil. Fold, love. I'd not be able to watch."`,
    realAgain: `"I'm telling you as a friend," says Amara. "It's the basil all over again."`,
    bluff: `"You're playing beautifully tonight," Amara says. "I mean it. I've never seen anybody read a table so well."`,
    bluffAgain: `"And that jacket," Amara says. "It's very becoming on you."`,
    won: `"Damn," Amara says, and shows you a pair of threes. "One nice thing. I said one nice thing to you, and you called it."`,
    lost: `Five hearts, laid down one after another like somebody setting a table.\n\n"I did say," Amara tells you. "I said it kindly and everything."`,
    fold: `Amara puts the cards back and pats the deck. "Ah, now, was that wise?" she says. "I'd tell you, love, only I'm going to enjoy this all week."`,
    ask: [
      { text: "Ask about the door her key fits.", reply: `"Green," Amara says. "It sticks in the rains. You've to lift it and lean. I still do it in my sleep. I've woken with my shoulder against the bulkhead and it not budging."` },
      { text: "Ask who owes the most in that ledger of hers.", reply: `"You do," Amara says. "By a mile, love, and you've the neck to ask me. The dead I've closed."` }
    ],
    question: `"What's one thing you've had from somebody on this ship," Amara says, "that you never said thank you for?"`,
    answers: [
      { text: "\"The good greens. They ended up on my tray and nobody ever said how.\"", trust: 2, reply: `"So you did notice." Amara writes something in a small book and shuts it before you can read it. "That's you paid up. Don't let it go to your head."` },
      { text: "\"Being told no.\"", affinity: 3, reply: `She laughs, the big one, the one that carries down the corridor. "You're very welcome, love. I've another one here for you, and you haven't even asked me yet."` }
    ]
  },
  jiro: {
    real: `"I win this nineteen times in twenty," Jiro says. "Plus or minus one. If this is the twentieth, we play again."`,
    realAgain: `"Nineteen in twenty," Jiro says. "Nothing has moved."`,
    bluff: `Jiro lines up the edges of his cards.\n\n"I would guess about half," he says. "Roughly. It might go well for you."`,
    bluffAgain: `"Half or so," says Jiro. "Who can say?"`,
    won: `He shows you five cards that have never met.\n\n"It wasn't half," says Jiro. "It was nearer to nought."`,
    lost: `Jiro lays down five cards in sequence, evenly spaced.\n\n"As stated," Jiro says.`,
    fold: `Jiro returns the hand to the deck. "The outcome is now unobservable," he says. He seems to be enjoying that more than he would have enjoyed winning.`,
    ask: [
      { text: "Ask if he has ever been lost.", reply: `"Once. In a department store. I was five," Jiro says. "I gave the guard my height, my last known position and my rate of travel. They located my father. He was the one who had moved."` },
      { text: "Ask what heading he would set for home, if there were one.", reply: `"Two rooms over a tram depot," Jiro says. "First one out at four-fifty." He waits, as if for the tram. "There's no heading. I computed one anyway. It's some of my best work."` }
    ],
    question: `"When you ask me for a fix," Jiro says, "do you want to know where we are? Or do you want to hear somebody sound certain?"`,
    answers: [
      { text: "\"Where we are. Even when it's bad.\"", trust: 2, reply: `Jiro nods, once. "Then there are two of us," he says. "I'd been working from a count of one."` },
      { text: "\"Certain. I'm sorry.\"", affinity: 3, reply: `"Understood. I'll go on sounding it," Jiro says. "The fix is right as well. I do check."` }
    ]
  },
  sela: {
    real: `"My hand is better than yours," Sela says. "I have looked at it twice. I am sorry for you, but I am not sorry enough to be quiet about it."`,
    realAgain: `"It is still better," Sela says. "I will not say so a third time. That would be unkind."`,
    bluff: `"I'm good," Sela says. "It's great, actually. It's a really great hand."`,
    bluffAgain: `"It's great," Sela tells the cards.`,
    won: `She turns them over one at a time, as though they might still improve.\n\n"I used a contraction," Sela says. "I heard it. I believe that everyone heard it."`,
    lost: `A straight, in order, squared to the edge of the table.\n\n"I did tell you," Sela says. "I have noticed that people do not expect that."`,
    fold: `Sela puts her cards back exactly where they came from. "You were careful," she says. "I will not tell you whether you were right to be. You would stop."`,
    ask: [
      { text: "Ask if there is anything she does badly.", reply: `"Whistling," Sela says. "I practice in the vault, where nobody has to be polite about it. The vault has made no complaint. I do not take that as encouragement."` },
      { text: "Ask what she would do with a whole day off.", reply: `She gives the question all the silence it needs. "I would be late for something," Sela says. "On purpose. I would like to know what it is to come in after everyone has waited, and be let in anyway."` }
    ],
    question: `"I have had this question for some time," Sela says. "When you pass one of the circles, you do not look at it. You look back at it afterward. Why?"`,
    answers: [
      { text: "\"I don't want to be caught needing it.\"", trust: 2, reply: `"I have caught most people," Sela says. "I will put the next one where you can look at it alone."` },
      { text: "\"I'm checking that it's still there.\"", affinity: 3, reply: `"It is still there," Sela says. "I check also. We could take turns."` }
    ]
  },
  vess: {
    real: `"Hand's good. Twenty-one fourteen, confirmed," Vess says, almost before she has looked at it. "Say again: good."`,
    realAgain: `"Twenty-one fifteen," Vess says. "No change."`,
    bluff: `Vess looks at her cards. She tries a smile.\n\n"I feel lucky," she says.`,
    bluffAgain: `"So lucky," says Vess. The smile has not moved at all.`,
    won: `She drops the cards and the smile together.\n\n"That was banter," Vess says. "It was meant to be banter. I'm logging your call as a hostile act."`,
    lost: `She has them face up before you finish calling.\n\n"Confirmed," Vess says. Then she remembers to grin. "I played four thousand hands against myself out there. One of us got very good."`,
    fold: `Vess has the cards back in the deck before you can lean. "Contact lost," she says. "No second window on that one."`,
    ask: [
      { text: "Ask what she took first, when she came aboard.", reply: `"A spoon," Vess says instantly. "I'd had one spoon for six years. I wanted to know what it was like to choose." A beat. "It's stressful. I've got nine now." Tomas turns and looks at the cutlery tin.` },
      { text: "Ask if she still keeps her own ship's time.", reply: `This one she answers slowly. "Yes," Vess says. "It's on my left wrist, and yours is on the right. They're eleven minutes apart. I can't make myself change it."` }
    ],
    question: `"Query," Vess says. "When somebody on this ship says 'see you tomorrow,' is that a forecast or an order?"`,
    answers: [
      { text: "\"An order.\"", affinity: 3, reply: `"Copy," says Vess. "I'll comply." At the end of the night she says it to you, and then she waits until you have said it back.` },
      { text: "\"A wish.\"", trust: 2, reply: `Her voice cracks on the first try, so she takes a second one. "We didn't have a word for those on Dawnbreak," Vess says. "We said 'tomorrow' and looked at the clock."` }
    ]
  }
};

const CARD_PRIVATE = {
  lena: `Lena deals on the treatment couch, because it is the only flat surface she trusts, and reads you the terms like a consent form. "Loser removes an item. Loser answers no questions. I take histories. I don't give them."

You take the first hand, and the second. On the third she looks at her cards, and then at you over the top of them, and says very sweetly, "Everything is going to be fine."

You: That's a bluff.

Lena: That's a symptom.

By then she is down to her watch. She takes it off last and lays it on its face, where neither of you can read it. Then she clears the couch of cards with one foot and pulls you down onto it by the collar.

She is thorough. She has opinions about pace, and she gives them against your ear until she loses the thread, and then she has to put her own hand over her own mouth, because the ward is quiet and sound carries.

Afterward there is a card stuck to your shoulder blade. Lena peels it off and holds it to the light. "Queen," she says. "I knew I'd dealt short."`,
  mira: `Mira plays two hands properly. Then she puts her cards down.

"The rules reward losing," she says. "I have run it several ways. I do not know why anyone would try to win."

So she loses, with rigor. Boots. Coverall. Each piece is folded on the bench in the order a technician strips a housing, and she watches you watch, and she reports it: "Your pulse is up. That was only the left sleeve."

When there is nothing left on her to wager, she picks up one more hand and looks at it. "It is probably good," says Mira, on purpose, with no figure attached, and you have never in your life heard her say anything so indecent.

She tells you what she wants, once, with tolerances, and she holds you to them, with her back against the cold panel and her heels locked behind you, and for a while the only measurement anybody takes is how quiet she fails to be.

"Repeatable," she says a good while later, into your neck. "I would want to confirm that."`,
  amara: `Amara cheats. She makes no secret of it. She has spread a sack on the floor behind the pump housing and turned the lamps low, and she deals herself six cards and dares you to count them.

"There's one in my boot as well," she says. "You'd have to come and find it."

You find it. You find another under the strap at her shoulder, and one at her hip, and by then the game has lost most of its structure and Amara has lost most of her clothes, and she is laughing so hard that she drops the rest of the deck. "That's the lot," she says. "I swear it on the basil. You may check."

You check. She stops laughing by degrees. She pulls you in by the hips and tells you exactly how, and when you have it right she tells you that too. She has never seen the use in keeping quiet about a thing that's going well.

After, she picks an ace off the damp skin of her stomach and tucks it behind your ear. "Keep that," says Amara. "You'll need all the help you can get, the way you play."`,
  sela: `Sela has never played for clothes. She asks you to state the rules once, and she listens to all of them.

"I see," she says. "Then I should like to be clear about something. I am going to tell you a lie tonight. You will know it when you hear it."

She plays well, and she wins twice, and she makes you fold your own shirt. Then she looks down at her cards for some time.

"I'm cold," Sela says.

It is the contraction that does it. It is not cold in here at all. "I call," you tell her, and she lays the cards down and stands, and takes everything off in order without hurrying, and leaves the lamp lit, so that you will see that she decided to.

She is warm all the way down. She keeps her eyes on yours and moves your hands where she wants them, and when her sentences stop being complete she lets them go, one after another, and does not go back for any of them.

"That was a good game," she says at last, with her head on your chest. "I do not believe that I lost it."`,
  vess: `Vess has brought the cards up to the observation deck, and a gray blanket, and somebody's lamp. She sits down on the floor with her back to the stars. She wants the rules, so you explain them.

"That's inefficient," she says. "I could just take them off."

"That isn't the game."

"Copy." And she plays it exactly as briefed, which means that she wins six hands in a row, and you are sitting there in nothing at all while she is still laced to the throat. She looks you over with frank interest. "I like this game," Vess says.

On the seventh she checks her cards, and then she checks you. She does not hurry the answer. "I feel lucky," she says.

You: Is that a report?

"Yes." It comes slowly, at human speed, and a flush climbs her neck with it. "It isn't about the cards."

She gets out of the rest without any procedure whatever. She wants to be on top, where she can see, and she wants you to talk to her, and when you run out of things to say she tells you to start again from the top. Later she lies across you and deals solitaire on your chest, one-handed, very seriously. "Seven of hearts," she says. "Hold still. You're the table."

It doesn't come out. She sits up against you instead, with the blanket over her hips and all of the stars behind her, and for once she doesn't count any of them.`
};

registerScenes({

  // PRE: Tomas and at least two more living crew | WRITES: cards_night on entry | DEATH: none
  // IMAGE: images/cards_table.jpg, or REUSE images/bond_tomas.jpg when Amara or Elias isn't there (Tomas with the deck; he is required)
  cards_table: {
    get image() { return ["amara", "elias"].every(isAlive) && state.promises.amara !== "broken" ? "images/cards_table.jpg" : "images/bond_tomas.jpg"; },
    onEnter: () => {
      if (!cardNightOpen()) return "act3_spine_next";
      state.flags.cards_night = true;
    },
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.cards_table(); // SUN-SECOND-TELLING-04
      const played = cardsPlayed(), won = cardsWon();
      if (!played.length) {
        let t = `The galley table has been cleared down to the metal. Tomas has the deck, the thin one, the one that has been through the wash. There are bowls stacked by the sink and more people on crates than there are off shift.\n\n`;
        if (isAlive("amara") && state.promises.amara !== "broken") t += `Amara has the only chair with a back. She got here first and is not sorry.\n\n`;
        if (isAlive("elias")) t += `Elias has taken the seat that faces the hatch.\n\n`;
        if (isAlive("vess")) t += `Vess sits very straight, like somebody waiting for a briefing on fun.\n\n`;
        t += `"House rules," Tomas says. "You sit across from one person. They look at their cards and tell you one thing about them, out loud, and it's allowed to be a lie. Then you call it or you fold. Whoever wins the hand asks one question, and the other one answers it straight. Three hands, because people have shifts."\n\n`;
        t += `He cuts the deck.\n\nTomas: I'll give you this for nothing. I've sat up nights with a great many people, and not one of them could lie in their own voice. They have to borrow somebody else's. So listen for the stranger.`;
        return t;
      }
      if (!cardsOver()) {
        let t = played.length === 1 ? `Tomas shuffles. The cards are so soft that they hardly make a sound.\n\n` : `The bowls have been pushed back and Tomas has turned the overhead off. He always takes longer to start the last hand.\n\n`;
        const outcomes = played.map(result => result.split("_")[1]), last = outcomes[outcomes.length - 1];
        const twice = outcomes.length > 1 && outcomes[0] === last;
        t += last === "won" ? (twice ? `"That's two," he says. "Now they'll be careful. It won't help them. Who's next?"` : `"Beginner's luck," he says. "I've seen it kill people. Who's next?"`)
          : last === "lost" ? (twice ? `"Twice," he says. "I admire a person who won't be taught. Who's next?"` : `"Oh, bad luck," he says. "I'd have told you, if it was allowed. Who's next?"`)
          : (twice ? `"Twice," he says. "You are allowed to call, you know. Who's next?"` : `"Nothing wrong with a fold," he says. "I've known it to add years. Who's next?"`);
        return t;
      }
      let t = `That is the last hand. Nobody gets up.\n\n`;
      if (won >= 3) t += `Tomas goes through the deck until he finds the queen with the missing corner. He looks at it, and then he puts it in your shirt pocket and buttons the flap.\n\n"Nobody's ever taken three off this table," he says. "I can't have you holding that over us and no proof of it. Bring it back when you're ready to lose."`;
      else if (won === 0) t += `"I don't think I've ever seen anybody go through a whole night of it like that," Tomas says. He can't get over it. "I don't mean it unkindly. We should do it every week."`;
      else t += `Tomas squares the deck and wraps it in its cloth. "You listen better than you used to," he says. "You don't listen well, mind. Come again next week."`;
      t += `\n\nFor a while there is only the sound of people who could go to bed and have decided not to.`;
      return t;
    },
    get choices() {
      if (!cardsOver()) {
        const opts = cardsOpponents().map(who => ({
          text: `Sit across from ${crewFirstName(who)}.`, next: "cards_hand", alive: who, flag: { cards_vs: cardsDeal(who) }
        }));
        if (cardsPlayed().length) opts.push({ text: "Leave the table while you still have some dignity.", next: "act3_spine_next", effects: { cohesion: 1 },
          reply: [{ who: "tomas", text: `"The crate's yours," Tomas says, not looking up from the shuffle. "I'll put your name on it."` }] });
        return opts;
      }
      const opts = landfallPartners().filter(cardsPrivateWith).map(who => ({
        text: `Play one more hand with ${crewFirstName(who)}. She has kept the deck. Just the two of you, for clothes.`, next: "cards_private", alive: who, tag: "private", flag: { cards_private: who }
      }));
      opts.push({ text: "Stay until the lamps go down. Then say goodnight.", next: "act3_spine_next", effects: { cohesion: 3 },
        reply: [`You stay until somebody turns the heater off to make a point. Somebody washes the bowls. Somebody else dries, and does it wrong, and is told so all the way down the corridor.`] });
      return opts;
    }
  },

  // PRE: cards_table with a living opponent | WRITES: cards_tell by choice | DEATH: none
  // IMAGE: REUSE the opponent's official portrait
  cards_hand: {
    get image() { const who = cardsAcross(); return who ? `images/${who}.jpg` : "images/galley.jpg"; },
    onEnter: () => { if (!cardsAcross() || cardsOver()) return "cards_table"; },
    text: () => {
      const who = cardsAcross();
      if (!who) return `The crate across from you is empty.`;
      const talk = CARD_TALK[who], lie = cardsBluffing();
      // SUN-ONE-STORY-01: the second and third hands are dealt in their own words.
      const hand = state.flags.cards_two ? 2 : state.flags.cards_one ? 1 : 0;
      const own = who === "tomas"
        ? [`Tomas deals to you and then to himself, and pulls his crate round to face you.`, `Tomas pulls his crate round to your side of the table and deals himself in.`, `"My turn to be looked at, then," Tomas says, and deals himself the last hand.`][hand]
        : [`Tomas deals five and five. ${crewFirstName(who)} picks them up.`, `Tomas deals again, slower. ${crewFirstName(who)} waits for all five before touching them.`, `"Last one," Tomas says, and deals. ${crewFirstName(who)} has the cards up before they have stopped sliding.`][hand];
      const repeated = state.flags.cards_tell === state.flags.cards_vs;
      // Asked again, the table keeps the claim to compare against, and skips the deal.
      if (repeated) return `${lie ? talk.bluff : talk.real}\n\nYou ask to hear that again.\n\n${lie ? talk.bluffAgain : talk.realAgain}\n\nYours are still ${CARD_HANDS[cardsPlayed().length % CARD_HANDS.length]}`;
      return `${own} Yours are ${CARD_HANDS[cardsPlayed().length % CARD_HANDS.length]}\n\n${lie ? talk.bluff : talk.real}`
        + `\n\n${["The table waits for you.", "Somebody shifts on a crate. Everybody else is looking at you.", "Nobody is pretending to be off to bed anymore. Call it, or fold."][hand]}`;
    },
    get choices() {
      const who = cardsAcross();
      if (!who) return [{ text: "Turn back to the table.", next: "cards_table" }];
      const opts = [
        { text: "Call it. You think it's a lie.", next: "cards_show", flag: cardsResult(cardsBluffing() ? "won" : "lost") },
        { text: "Fold. You think it's true.", next: "cards_table", flag: cardsResult("fold"), reply: [{ who, text: CARD_TALK[who].fold }] }
      ];
      if (!state.flags.cards_tell) opts.push({ text: "\"Say that again.\" The table allows it once a night.", next: "cards_hand", flag: { cards_tell: state.flags.cards_vs } });
      return opts;
    }
  },

  // PRE: a called hand | WRITES: none on entry; small trust or affinity by choice | DEATH: none
  // IMAGE: REUSE the opponent's official portrait
  cards_show: {
    get image() { const who = cardsAcross(); return who ? `images/${who}.jpg` : "images/galley.jpg"; },
    onEnter: () => { if (!cardsAcross()) return "cards_table"; },
    text: () => {
      const who = cardsAcross();
      if (!who) return `The crate across from you is empty.`;
      return cardsBluffing() ? `${CARD_TALK[who].won}\n\nThe question is yours.` : `${CARD_TALK[who].lost}\n\n${CARD_TALK[who].question}`;
    },
    get choices() {
      const who = cardsAcross();
      if (!who) return [{ text: "Turn back to the table.", next: "cards_table" }];
      const talk = CARD_TALK[who];
      if (cardsBluffing()) return talk.ask.map(q => ({ text: q.text, next: "cards_table", trust: { [who]: 1 }, affinity: { [who]: 2 }, reply: [{ who, text: q.reply }] }));
      const opts = talk.answers.map(a => ({ text: a.text, next: "cards_table", ...(a.trust ? { trust: { [who]: a.trust } } : { affinity: { [who]: a.affinity } }), reply: [{ who, text: a.reply }] }));
      opts.push({ text: "Pass. Pay the forfeit.", next: "cards_table", reply: [`The forfeit is the washing-up. You do it with your back to the table, and you can hear all of them not talking about you.`] });
      return opts;
    }
  },

  // PRE: cards_table, the night over, with a living partner whose promise is not broken
  // WRITES: one private memory | DEATH: none | IMAGE: images/vess_window_night.jpg with Vess, else REUSE images/art_r2_empty_berths.jpg (people-free)
  cards_private: {
    get image() { return state.flags.cards_private === "vess" && cardsPrivateWith("vess") ? "images/vess_window_night.jpg" : "images/art_r2_empty_berths.jpg"; },
    onEnter: () => {
      const who = state.flags.cards_private;
      if (!cardsPrivateWith(who)) return "act3_spine_next";
      remember(`Played one more hand with ${crewFirstName(who)}, for clothes.`);
    },
    text: () => cardsPrivateWith(state.flags.cards_private)
      ? CARD_PRIVATE[state.flags.cards_private] : `The berth is empty. The deck is on the blanket.`,
    get choices() {
      const who = state.flags.cards_private;
      const warm = CARD_PRIVATE[who] ? { affinity: { [who]: 4 } } : {};
      return [
        { text: "Deal again.", next: "act3_spine_next", ...warm, reply: [`Nobody wins the second game either. You bring the deck back to the galley at the start of the shift, a little out of order, and Tomas counts it, and says nothing, and washes his hands.`] },
        { text: "Find your clothes. Most of them.", next: "act3_spine_next", ...warm, reply: [`You make it back down the corridor with one sock. It turns up two days later in the ship's laundry, folded, on top.`] },
        ...leadOffer("cards_private")
      ];
    }
  }
});
