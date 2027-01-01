// Sunsplitter — scenes-94.js
// SUN-CHESS-01 (L-067): a chess set in the empty bunks, and somebody who moves the black pieces at night and won't say so.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: chess_board, chess_night, chess_table, chess_right, chess_wrong
// SPINE: asideHandoff(id), called by showScene in front of eventHandoff, puts this after the first of the run's early
//   events. Every way out goes to asideExit(), and eventHandoff sends the run on to its next event.
// PRECONDITIONS: chess_who is alive (asideHandoff checks it). Everybody named is gated by isAlive.
// THE PUZZLE: four ways to find out something about the other player, and three nights. CHESS_PLAYERS says how each of the
//   five would answer each one. Any three answers fit one of the five only; any two leave one or two. At breakfast each of
//   them shows all four habits (the chair, the food, the hours, the mistake), and the Commander may name one.
// STATE WRITES: flags chess_who (drawn at a new run), chess_was, chess ("in", then CHESS_ENDS), chess_notes, chess_asked;
//   declared integrity, supplies and cohesion; small affinity.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated.
// IMAGE: REUSE of a people-free plate only. Wanted: a small traveling chess set on a blanket, on an empty bunk, at night.
// CHRONOLOGY: VC-02, between the first two events after the first orders.
// ═════════════════════════════════════════════════════════════════

const CHESS_ENDS = ["finished", "galley", "helped", "quiet", "resigned", "left"];
// Does this player take the queen, eat the cracker, come after midnight, and put a mistake right?
const CHESS_PLAYERS = {
  elias: { queen: false, cracker: false, hair: true, knight: true },
  mira: { queen: true, cracker: false, hair: false, knight: true },
  lena: { queen: true, cracker: true, hair: true, knight: true },
  amara: { queen: false, cracker: true, hair: true, knight: false },
  sela: { queen: true, cracker: true, hair: false, knight: false }
};
const CHESS_TESTS = {
  queen: { ask: "Leave your queen where anybody could take her.",
    yes: `In the morning she's gone. There's a black pawn standing where she stood, as if nothing had happened.`,
    no: `In the morning she's still there. They've moved something small on the other side of the board, as if they hadn't noticed.`,
    notes: ["You offered them your queen, and they took her.", "You offered them your queen, and they wouldn't take her."] },
  cracker: { ask: "Make your move, and leave a cracker beside the board.",
    yes: `In the morning there's a ring of crumbs, with a black knight in the middle of it.`,
    no: `In the morning the cracker's just where it was. So is everything else, except for one black pawn.`,
    notes: ["They ate the cracker.", "They didn't touch the cracker."] },
  hair: { ask: "Make your move, and stick a hair across the hatch at midnight.",
    yes: `At midnight nobody's been. In the morning the hair's in two pieces, and a black bishop has gone all the way across the board.`,
    no: `At midnight, when you get there with your hair, a black bishop has already gone all the way across the board. In the morning the hair's still whole.`,
    notes: ["They came after midnight.", "They'd come and gone by midnight."] },
  knight: { ask: "Move a knight in a way that knights don't move.",
    yes: `In the morning your knight's back where it started. There's a small arrow beside it, in pencil, to show you where it's allowed to go.`,
    no: `In the morning it's still there. Now one of the black ones has gone somewhere it can't go, too.`,
    notes: ["You made a mistake, and they put it right.", "You made a mistake, and they didn't mind."] }
};
const CHESS_NIGHTS = 3;

// chess_who is always drawn before this is reached; the first of them stands in for a scene that is opened by itself.
function chessPlayer() { return CHESS_PLAYERS[state.flags.chess_who] ? state.flags.chess_who : "elias"; }
function chessTried() { return String(state.flags.chess_notes || "").split("-").filter(key => CHESS_TESTS[key]); }
function chessNotes() { return chessTried().map(key => CHESS_TESTS[key].notes[CHESS_PLAYERS[chessPlayer()][key] ? 0 : 1]).join("\n"); }
function chessMoves() {
  const tried = chessTried();
  return Object.keys(CHESS_TESTS).filter(key => !tried.includes(key)).map(key => {
    const now = [...tried, key];
    return { text: CHESS_TESTS[key].ask, next: now.length < CHESS_NIGHTS ? "chess_night" : "chess_table", flag: { chess_notes: now.join("-") },
      reply: [CHESS_PLAYERS[chessPlayer()][key] ? CHESS_TESTS[key].yes : CHESS_TESTS[key].no] };
  });
}

// Drawn at a new run that has the chess set (drawAside). chess_was is who it was the last time, and is passed over.
function drawChess() {
  const open = Object.keys(CHESS_PLAYERS).filter(who => who !== state.flags.chess_was);
  state.flags.chess_who = open[Math.floor(chance() * open.length)];
}

// One line in the ending. Text only.
function chessEndingLine() {
  const there = isAlive(chessPlayer());
  return {
    finished: `There's a chess set in the empty bunks, set up and ready. So far it's been a draw eleven times.`,
    galley: `There's a chess set in the galley, and a list of who has beaten whom. One of the pawns is a bolt.`,
    helped: `The seam behind the empty bunks has stopped ticking. The chess set's still in there, in the middle of a game.`,
    quiet: there ? `The game in the empty bunks is still going, at one move a night. Nobody has ever said who.` : `The game in the empty bunks has stopped. It's been black's move for a long time.`,
    resigned: there ? `There's a white king in the empty bunks who won't stay lying down. Every night somebody stands him up again.` : `There's a white king lying down in the empty bunks. Nobody stands him up again any more.`,
    left: `There's a chess set in the empty bunks, with a game half played. It has been white's move for as long as anyone can remember.`
  }[state.flags.chess] || "";
}

registerScenes({

  // PRE: asideHandoff | WRITES: chess_notes, or chess = "left", by choice | DEATH: none | IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  chess_board: {
    image: "images/art_r2_empty_berths.jpg",
    text: () => `There's a chess set in the empty bunks on Deck 3. It's a small one, for traveling, with magnets in the pieces. Somebody left it on a blanket with the game half played.

The first night, going by on your rounds, you moved a white pawn. It was only to see what it felt like.

In the morning one of the black ones had moved, too.

It's happened again since. You've asked about it, in a roundabout way, and everybody says the same thing. "What chess set?"

One of them is lying to you, very politely, once a night. You'd like to know which.`,
    get choices() {
      return [...chessMoves(), { text: "Put the pieces back in the box. There's work to do.", next: asideExit(), effects: { cohesion: -1 }, flag: { chess: "left" },
        reply: [`In the morning they're out of the box again, and just where they were. It's your move. You don't make it.`] }];
    }
  },

  // PRE: chess_board, or itself | WRITES: chess_notes, by choice | DEATH: none | IMAGE: as above
  chess_night: {
    image: "images/art_r2_empty_berths.jpg",
    text: () => `${chessTried().length < 2 ? `The bunks still have their covers on, folded down at one corner, for people who never came. You sit on somebody's. It's your move.`
      : `You've begun to look forward to this. You haven't said so to anyone. You've got a fair idea, too, and one more night to be sure of it.`}\n\n${chessNotes()}`,
    get choices() { return chessMoves(); }
  },

  // PRE: three nights | WRITES: chess_asked, or chess = "quiet", by choice | DEATH: none | IMAGE: as above
  chess_table: {
    image: "images/galley.jpg",
    text: () => {
      let t = `At breakfast you keep your eyes open. There's one chair too few, so you offer them yours.`;
      if (isAlive("elias")) t += `\n\nElias looks at the chair, and then at you, and says that he's fine standing up. He had the late watch, and his eyes are red. He hasn't touched his food. One of the cans on the shelf has its label facing the wall, and he turns it round.`;
      if (isAlive("mira")) t += `\n\nMira takes the chair without looking up, and tips it over to see how it was made. She was asleep by ten, as she always is. Her beans have gone cold. There's a screw loose in the table, and she can't leave it alone.`;
      if (isAlive("lena")) t += `\n\nLena says thanks, and sits down in it. She eats all of hers, and then she eats somebody else's. She hasn't been to bed yet. You've put the wrong day on the duty sheet, and she tells you so.`;
      if (isAlive("amara")) t += `\n\nAmara won't hear of it. No, no, you have it. She's on her second bowl. She was up half the night with her seedlings. Somebody calls her by the wrong name, and she answers to it, and doesn't say a word.`;
      if (isAlive("sela")) t += `\n\nSela sits down in it sideways. She finishes her beans, and then she finishes yours. She goes to sleep when the lights go down. Her sweater's on inside out. She knows, she says. It likes it better.`;
      return `${t}\n\nYou go over what you've got.\n\n${chessNotes()}`;
    },
    get choices() {
      const who = chessPlayer();
      return [...Object.keys(CHESS_PLAYERS).filter(isAlive).map(name => ({ text: `It's ${crewFirstName(name)}.`, alive: name, next: name === who ? "chess_right" : "chess_wrong",
        effects: name === who ? { cohesion: 1 } : undefined, flag: { chess_asked: name } })),
      { text: "Don't ask. Finish your coffee, and go and make your move.", next: asideExit(), effects: { cohesion: 3 }, flag: { chess: "quiet" },
        reply: [`You've got a game, and somebody to play it with. It doesn't seem to need a name on it.`] }];
    }
  },

  // PRE: the right name | WRITES: chess, by choice; declared supplies, integrity and cohesion; affinity | DEATH: none | IMAGE: as above
  chess_right: {
    image: "images/galley.jpg",
    text: () => {
      const who = chessPlayer(), name = crewFirstName(who);
      return `You don't say anything. You push the salt across the table, two squares, toward ${name}.

${name} looks at it for a time. Then ${name} moves the pepper.

${{
    elias: `"I wanted to see how you think," he says, "when you don't know that it's me looking." He's gone red to the ears. "It's a habit. You look after your pawns. I hadn't expected that."`,
    mira: `"I can't look at a person and think," she says. "There's too much going on in a face. It was nice to talk to you without one." She thinks about it. "That came out wrong."`,
    lena: `"It's the only thing I've done since we left where it's all right to lose somebody," she says. She rolls the pepper between her hands. "And you're terrible at it. That helped."`,
    amara: `"I don't know how to play," she says. "I've no idea what any of them do. I just like the horses. But you'd moved one, and it looked so lonely in there, with nobody answering."`,
    sela: `"I thought it was a garden," she says. "You moved a tree. So I moved a tree." She takes something out of her pocket and stands it next to the salt. It's a small black rook. "He wanted to see the kitchen."`
  }[who]}`;
    },
    get choices() {
      const next = asideExit(), who = chessPlayer();
      return [
        { text: "Play it out tonight, just the two of you.", next, effects: { cohesion: 3 }, affinity: { [who]: 6 }, flag: { chess: "finished" },
          reply: [`It takes until two in the morning. Neither of you says very much. It's a draw. You both look at it for a while, and then you set them all up again.`] },
        { text: "Bring the board down to the galley, so that everyone can have a turn.", next, effects: { cohesion: 6, supplies: -2 }, affinity: { [who]: 2 }, flag: { chess: "galley" }, lean: { living: 1 },
          reply: [`By the evening there's a list on the wall, and an argument about whether you can take a move back. You can, it's decided. Once.`] },
        { text: "Ask what else goes on in there at night.", next, effects: { integrity: 7, supplies: -1 }, affinity: { [who]: 3 }, flag: { chess: "helped" }, lean: { future: 1 },
          reply: [`There's a seam behind the bunks, and it ticks. You'd never have heard it in the daytime. It takes the two of you an hour to close it. Then you have your move.`] }
      ];
    }
  },

  // PRE: the wrong name | WRITES: chess, by choice; declared cohesion | DEATH: none | IMAGE: as above
  chess_wrong: {
    image: "images/galley.jpg",
    text: () => {
      const asked = Object.keys(CHESS_PLAYERS).includes(state.flags.chess_asked) ? state.flags.chess_asked : "mira", name = crewFirstName(asked);
      return `You don't say anything. You push the salt across the table, two squares, toward ${name}.

${{
    elias: `Elias looks at it, and then behind him. "What is it?" he says. "Is it a signal? Who's it for?"`,
    mira: `Mira picks it up and looks underneath it. "There's nothing wrong with it," she says, and gives it back.`,
    lena: `"No," says Lena. "I've seen your blood pressure."`,
    amara: `"Oh, thank you," says Amara. She puts some on her beans.`,
    sela: `Sela moves it back. "That is where it lives," she says.`
  }[asked]}

Somebody else at the table has stopped chewing, and is looking very hard at a spoon. By the time you turn round, nobody is.

That night there's a slip of paper under your king. NO, it says, in capitals. YOUR MOVE.`;
    },
    get choices() {
      const next = asideExit();
      return [
        { text: "Make your move.", next, effects: { cohesion: 3 }, flag: { chess: "quiet" },
          reply: [`You move the pawn next to the first one. It seems only right.`] },
        { text: "Lay your king down. They've won.", next, effects: { cohesion: 2 }, flag: { chess: "resigned" },
          reply: [`In the morning somebody has stood him up again, and dusted him.`] }
      ];
    }
  }
});
