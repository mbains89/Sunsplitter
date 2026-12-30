// Sunsplitter — hangouts-men.js
// SUN-HANG-OUT-01: things to do with Elias, Tomas and Jiro, picked on their own pages (HANGOUTS, src/free-time.js).
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: wrestle_elias, rounds_elias, drink_tomas, ball_tomas, cards_jiro, noodles_jiro
// SPINE: none. The player picks one on somebody's page. Each is one screen, once a run, and leaves by lives_back.
// PRECONDITIONS: he's living and aboard (HANGOUTS checks it), and Elias is on terms with you (hisShut).
// STATE WRITES: trust and affinity for him, cohesion, one memory each. HANGOUTS keeps which have been done.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the one who's asked is in it; Rourke is spoken of as dead.
// CANON: friendship, and nobody is flirting. Elias does his rounds at four. Tomas was a chaplain. Jiro is a bad loser at cards.
// IMAGE: REUSE bond_elias.jpg, elias_waiting_hatch.jpg, bond_tomas.jpg, tomas.jpg, jiro.jpg.
// ═════════════════════════════════════════════════════════════════

Object.assign(HANGOUTS, {
  wrestle_elias: { who: "elias", title: "Arm wrestle", text: "Arm wrestle him. He says that he's never lost.", open: () => !hisShut("elias") },
  rounds_elias: { who: "elias", title: "Walk his rounds", text: "Walk his rounds with him. He starts at four in the morning.", open: () => !hisShut("elias") },
  drink_tomas: { who: "tomas", title: "Have a drink", text: "Have a drink with him. He made it himself.", open: () => true },
  ball_tomas: { who: "tomas", title: "Kick a ball", text: "Kick a ball about. He'll go in goal.", open: () => true },
  cards_jiro: { who: "jiro", title: "Play cards", text: "Play cards with him. He's a bad loser.", open: () => true },
  noodles_jiro: { who: "jiro", title: "Make noodles", text: "Make noodles with him. He has a ruler.", open: () => true }
});

registerScenes((() => {
  const pick = (who, text, reply, affinity, trust, remember) => ({ text, next: "lives_back", effects: { cohesion: 1 }, affinity: { [who]: affinity }, trust: { [who]: trust }, remember, reply: [{ who, text: reply }] });
  const hangout = (who, image, text, remember, answers) => ({ image, text, onEnter: () => { if (!isAlive(who)) return "lives_back"; }, choices: answers.map(([button, reply, a, t]) => pick(who, button, reply, a, t, remember)) });
  return {
    wrestle_elias: hangout("elias", "images/bond_elias.jpg", `Elias rolls up his sleeve and puts his elbow on the table.

"Rourke tried it every Friday," he says. "He never beat me." He holds up his hand, and you take it. He isn't pushing yet. He's waiting for you to say go.`, "You arm wrestled Elias.", [
      ["Give it all you've got.", `It takes four minutes, and nobody breathes. Then your hand hits the table.\n\n"That's longer than Rourke," says Elias. He's rubbing his wrist under the table, where he thinks that you can't see.`, 6, 3],
      ["Cheat. Use both hands.", `"That's two hands," says Elias. He puts them both flat on the table, one after the other.\n\n"He did that as well," he says. He's nearly smiling.`, 7, 2],
      ["Let him win.", `He stops halfway down.\n\n"No," says Elias. He puts your arm back up where it started, and he looks you in the eye. "Again."`, 4, 5]
    ]),
    rounds_elias: hangout("elias", "images/elias_waiting_hatch.jpg", `It's four in the morning. Elias gives you the doors on the left, and he takes the ones on the right. He tries every handle once, and he waits for the click.

At the last one he says good night, very quietly, to the door. Then he remembers that you're there.`, "You walked Elias's rounds with him at four in the morning.", [
      ["Say good night to your side.", `You go back and do all of them. He waits for you at the end.\n\n"You missed one," says Elias. It's true. You go back and do that one too.`, 7, 3],
      ["Race him to the bow.", `"We don't run on rounds," says Elias.\n\nThen he runs. He's very fast, and he doesn't make a sound. He's leaning on the last hatch when you get there, trying to breathe through his nose.`, 7, 2],
      ["Ask which door worries him.", `"Yours," says Elias. "You leave it open."\n\nHe walks you back to it. He waits outside until he hears the click.`, 4, 6]
    ]),
    drink_tomas: hangout("tomas", "images/bond_tomas.jpg", `Tomas has a bottle with no label. He made what's in it himself, out of beans.

"I've blessed it," he says. "I thought that it might need it." He pours one for you and one for him. The spoon that he stirred it with has gone black at the end.`, "You drank what Tomas had made out of beans.", [
      ["Drink it in one.", `You can't see for a moment. When you can, Tomas is holding on to the table, and there are tears running into his beard.\n\n"It wants another week," he says, when he has a voice.`, 7, 3],
      ["Make him go first.", `He drinks it. He puts the cup down very carefully. He opens his mouth, and nothing comes out.\n\n"Lovely," says Tomas, after a minute. "Your turn."`, 6, 3],
      ["Ask what he'd drink to.", `"To whoever washes this cup," says Tomas. Then he thinks about it properly. "To not having to drink it on my own," he says. He touches his cup to yours.`, 5, 6]
    ]),
    ball_tomas: hangout("tomas", "images/tomas.jpg", `Tomas has made a ball out of six socks. There are two buckets at the end of the corridor, and he's standing between them.

"I was in goal for the hospital chaplains," he says. "We lost every match. We had a lovely time." He bends his knees.`, "You and Tomas played football in the corridor, with six socks.", [
      ["Shoot. Aim low, at the left bucket.", `He goes the right way, and he goes too late. The ball goes in, and so does Tomas, up to the shoulder. "One nil," says the bucket.`, 7, 2],
      ["Swap. Go in goal yourself.", `He takes a very long run at it. He misses the ball, and his boot comes off, and you save that.\n\n"I'll take it," says Tomas, hopping.`, 7, 3],
      ["Shoot wide. Let him save it.", `He goes over like a tree, and he comes up with the ball in both arms. He knows what you did. You can see him decide not to mind.\n\n"Did you see that?" says Tomas.`, 5, 5]
    ]),
    cards_jiro: hangout("jiro", "images/jiro.jpg", `Jiro has lost four times tonight. He'd like it noted that the cards are damp.

"Once more," he says. That's the third time that he's said so. He squares up the pack, and he deals, and he looks at his cards as if they'd let him down. Yours are very good.`, "You played cards with Jiro. He'd like it noted that they were damp.", [
      ["Beat him again.", `Jiro looks at your cards for some time. Then he gets out his ruler, and he measures the pack.\n\n"Once more," says Jiro.`, 5, 5],
      ["Let him win.", `"You had the ace," says Jiro. He turns it over, and there it is. He puts all the cards back in the pack. "Properly, please," he says, and he deals.`, 4, 6],
      ["Swap hands with him.", `He looks at yours, and he looks at his. He plays yours, and he loses.\n\nThere's a long silence. Then he makes a noise like a kettle, and it's Jiro laughing.`, 8, 2]
    ]),
    noodles_jiro: hangout("jiro", "images/jiro.jpg", `Jiro is making noodles. There's flour on his sleeves, and on his ruler, and on one of his ears.

"They have to be two millimeters," he says. He cuts one, and he measures it. He pushes a second knife across to you, with the handle first, and he moves up to make room.`, "You made noodles with Jiro. They had to be two millimeters.", [
      ["Cut them to two millimeters.", `It takes three hours to make enough for a bowl each. You eat them sitting on the counter, without saying anything.\n\n"Two point one," says Jiro, holding one of yours up to the light. He eats it anyway.`, 5, 6],
      ["Cut them any old way.", `He watches you do it. You can see that it hurts.\n\nLater he goes through the pot, and he picks out all of yours. He eats those first. "They hold more soup," says Jiro.`, 7, 3],
      ["Ask who taught him.", `"The packet," says Jiro.\n\nHe has it in his top pocket, folded up small. It's from before. He lets you read it, and he watches your hands the whole time, in case you get flour on it.`, 5, 5]
    ])
  };
})());
