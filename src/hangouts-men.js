// Sunsplitter — hangouts-men.js
// SUN-HANG-OUT-01: things to do with Elias, Tomas and Jiro, picked on their own pages (HANGOUTS, src/free-time.js).
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: wrestle_elias, rounds_elias, drink_tomas, ball_tomas, cards_jiro, noodles_jiro
// SPINE: none. The player picks one on somebody's page. Each is one screen, once a run, and leaves by lives_back.
// PRECONDITIONS: he's living and aboard (HANGOUTS checks it), and Elias is on terms with you (hisShut).
// STATE WRITES: trust and affinity for him, cohesion, one memory each, by what you did. HANGOUTS keeps which have been done.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the one who's asked is in it; Rourke is spoken of as dead.
// CANON: friendship, and nobody is flirting. Elias does his rounds at four. Tomas was a chaplain. Jiro is a bad loser at cards.
// SHAPE: conversations. A spoken paragraph is `Name: words`, with no quotation marks, and narration has a paragraph of its own (the format of
//   SUN-CONVERSATION-SCENES-01). An order that's said aloud is a button in quotation marks.
// IMAGE: REUSE bond_elias.jpg, elias_waiting_hatch.jpg, bond_tomas.jpg, tomas.jpg, jiro.jpg.
// ═════════════════════════════════════════════════════════════════

Object.assign(HANGOUTS, {
  wrestle_elias: { who: "elias", title: "Arm wrestle", text: "Arm wrestle Elias. He says that he's never lost.", open: () => !hisShut("elias") },
  rounds_elias: { who: "elias", title: "Walk his rounds", text: "Walk Elias's rounds with him. He starts at four in the morning.", open: () => !hisShut("elias") },
  drink_tomas: { who: "tomas", title: "Have a drink", text: "Have a drink with Tomas. He made it himself.", open: () => true },
  ball_tomas: { who: "tomas", title: "Kick a ball", text: "Kick a ball about with Tomas. He'll go in goal.", open: () => true },
  cards_jiro: { who: "jiro", title: "Play cards", text: "Play cards with Jiro. He's a bad loser.", open: () => true },
  noodles_jiro: { who: "jiro", title: "Make noodles", text: "Make noodles with Jiro. He has a ruler.", open: () => true }
});

registerScenes((() => {
  const pick = (who, text, reply, affinity, trust, remember) => ({ text, next: "lives_back", effects: { cohesion: 1 }, affinity: { [who]: affinity }, trust: { [who]: trust }, remember, reply: [{ who, text: reply }] });
  const hangout = (who, image, text, answers) => ({ image, text, onEnter: () => { if (!isAlive(who)) return "lives_back"; }, choices: answers.map(([button, reply, a, t, remember]) => pick(who, button, reply, a, t, remember)) });
  return {
    wrestle_elias: hangout("elias", "images/bond_elias.jpg", `Elias moves his cup and puts his elbow on the table.

Elias: Rourke tried it every Friday. He never beat me.

He holds up his hand, and you take it. He isn't pushing yet.

Elias: Say when.`, [
      ["\"Now!\" Give it all you've got.", `It takes four minutes, and nobody breathes. Then your hand hits the table.\n\nElias: That's longer than Rourke.\n\nHe's rubbing his wrist, where he thinks that you can't see.`, 6, 3, "You arm wrestled Elias, and you lasted longer than Rourke."],
      ["Cheat. Use both hands.", `Elias: That's two hands.\n\nHe puts them both flat on the table, one after the other.\n\nElias: He did that as well.\n\nHe's nearly smiling.`, 7, 2, "You arm wrestled Elias with both hands, and you still lost."],
      ["Let him win.", `He stops halfway down.\n\nElias: No.\n\nHe puts your arm back up where it started, and he looks you in the eye.\n\nElias: Again.`, 4, 5, "You tried to let Elias win at arm wrestling. He wouldn't have it."]
    ]),
    rounds_elias: hangout("elias", "images/elias_waiting_hatch.jpg", `It's four in the morning, and Elias is trying every door on the ship.

Elias: You take the left side. Turn the handle once, and wait for the click.

At the last one he says good night, very quietly, to the door. Then he remembers that you're there.

Elias: You didn't hear that.`, [
      ["Say good night to your doors.", `You go back and do all of them. He waits for you at the end.\n\nElias: You missed one.\n\nIt's true. You go back and do that one too.`, 7, 3, "You and Elias said good night to every door on the ship."],
      ["\"Race you to the bow.\"", `Elias: We don't run on rounds.\n\nThen he runs. He's very fast, and he doesn't make a sound. He's leaning on the last hatch when you get there, trying to breathe through his nose.`, 7, 2, "You raced Elias to the bow at four in the morning. He won."],
      ["\"Which door worries you?\"", `Elias: Yours. You leave it open.\n\nHe walks you back to it. He waits outside until he hears the click.`, 4, 6, "Elias walked you back to your cabin, and waited for the click."]
    ]),
    drink_tomas: hangout("tomas", "images/bond_tomas.jpg", `Tomas has a bottle with no label.

Tomas: I made it myself, out of beans. I've blessed it. I thought that it might need it.

He pours one for you and one for him. The spoon that he stirred it with has gone black at the end.

Tomas: That'll be the iron in it.`, [
      ["Drink it in one.", `You can't see for a moment. When you can, Tomas is holding on to the table, with tears running into his beard.\n\nTomas: It wants another week.`, 7, 3, "You drank what Tomas had made out of beans, in one."],
      ["\"You first.\"", `He drinks it. He puts the cup down very carefully. He opens his mouth, and nothing comes out.\n\nTomas: Lovely. Your turn.`, 6, 3, "You made Tomas go first with his own drink. Neither of you could speak."],
      ["\"What are we drinking to?\"", `Tomas: To whoever has to wash these cups.\n\nThen he thinks about it properly.\n\nTomas: To not having to drink it on my own.\n\nHe touches his cup to yours.`, 5, 6, "You and Tomas drank to not having to drink on your own."]
    ]),
    ball_tomas: hangout("tomas", "images/tomas.jpg", `Tomas has made a ball out of six socks. He's standing between two buckets, at the end of the corridor.

Tomas: I was in goal for the hospital chaplains. We lost every match, and we had a lovely time.

He bends his knees.

Tomas: Go on, then. I'm ready. I'm never ready.`, [
      ["Shoot at the left bucket.", `He goes the right way, and he goes too late. The ball goes in the bucket, and so does Tomas, up to the shoulder.\n\nTomas: One nil.`, 7, 2, "You put a ball of six socks past Tomas, and Tomas went into the bucket."],
      ["\"Swap. I'll go in goal.\"", `He takes a very long run at it. He misses the ball, and his boot comes off, and you save that.\n\nTomas: I'll take it!`, 7, 3, "You were in goal, and you saved Tomas's boot."],
      ["Shoot gently. Let him save it.", `He goes over sideways, and he comes up with the ball in both arms.\n\nTomas: Did you see that?\n\nHe knows what you did. You can see him decide not to mind.`, 5, 5, "You let Tomas save one, and he knew."]
    ]),
    cards_jiro: hangout("jiro", "images/jiro.jpg", `Jiro has lost to you four times tonight.

Jiro: I'd like it noted that the cards are damp. Once more.

He squares up the pack, and he deals. He looks at his cards as if they'd let him down. Yours are very good.

Jiro: You're smiling. Please don't.`, [
      ["Beat him again.", `Jiro looks at your cards for some time. Then he gets out his ruler, and he measures the pack.\n\nJiro: Once more.`, 5, 5, "You beat Jiro at cards, and he measured the pack."],
      ["Let him win.", `Jiro: You had the ace.\n\nHe turns it over, and there it is. He puts all the cards back in the pack.\n\nJiro: Properly, please.`, 4, 6, "You tried to let Jiro win at cards. He wanted it done properly."],
      ["\"Swap hands with me.\"", `He plays your cards, and he loses with those as well.\n\nThere's a long silence. Then he makes a noise like a kettle, and it's Jiro laughing.\n\nJiro: It wasn't the damp.`, 8, 2, "You swapped hands with Jiro, and he lost with yours as well."]
    ]),
    noodles_jiro: hangout("jiro", "images/jiro.jpg", `Jiro is making noodles. There's flour on both his arms, and on his ruler, and on one of his ears.

Jiro: They have to be two millimeters.

He cuts one, and he measures it. He pushes a second knife across to you, with the handle first, and he moves up to make room.

Jiro: It's a lot of noodles for one person.`, [
      ["Cut them to two millimeters.", `It takes three hours to make enough for a bowl each. He holds one of yours up to the light.\n\nJiro: Two point one.\n\nHe eats it anyway.`, 5, 6, "You and Jiro cut noodles to two millimeters. It took three hours."],
      ["Cut them any old way.", `He watches you do it. You can see that it hurts. Later he goes through the pot and picks out all of yours, and he eats those first.\n\nJiro: They hold more soup.`, 7, 3, "You cut Jiro's noodles any old way, and he ate yours first."],
      ["\"Who taught you this?\"", `Jiro: The packet.\n\nHe has it in his pocket, folded up small. It's from before. He lets you read it, and he watches your hands, in case you get flour on it.`, 5, 5, "Jiro let you read the packet that taught him to make noodles."]
    ])
  };
})());
