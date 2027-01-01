// Sunsplitter — hangouts-women.js
// SUN-FREE-TIME-AGAIN-01: things to do with Lena, Mira, Amara, Sela and Vess as a friend, picked on their own pages (HANGOUTS, src/free-time.js).
// Elias, Tomas and Jiro have theirs in src/hangouts-men.js. Two each, for all eight.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: darts_lena, trolley_lena, kettle_mira, drop_mira, song_amara, lies_amara, race_sela, swear_sela, run_vess, tins_vess
// SPINE: none. The player picks one on somebody's page. Each is one screen, once a run, and leaves by lives_back.
// PRECONDITIONS: she's living and aboard (HANGOUTS checks it), and you haven't broken a promise to her. The beans have to be alive to be sung to.
// STATE WRITES: trust and affinity for her, cohesion, one memory each, by what you did. HANGOUTS keeps which have been done; hang_now is hangSay's.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the one who's asked is in it. HANG_NOW names whoever died last, and nobody else.
// CANON: friendship, and nobody is flirting, so these are the same for a partner. Lena hates being handled gently. Mira is literal. Amara grew up by
//   a field that ran down to water; a swan bit her there. Sela never shortens a word, and was never taught to swear. Dawnbreak had no long corridor.
// SHAPE: conversations (SUN-CONVERSATION-SCENES-01). An order that's said aloud is a button in quotation marks.
// IMAGE: REUSE lena.jpg, mira.jpg, mira_arms_folded.jpg, hydroponics_amara.jpg, amara.jpg, sela.jpg, vess.jpg (each of them alone).
// ═════════════════════════════════════════════════════════════════

const herDoorOpen = who => () => !ownShut(who) && !closeCold(who);
Object.assign(HANGOUTS, {
  darts_lena: { who: "lena", friend: true, title: "Throw darts", text: "Throw darts with Lena. She's using old needles.", open: herDoorOpen("lena") },
  kettle_mira: { who: "mira", friend: true, title: "Take a kettle apart", text: "Take a kettle apart with Mira. It isn't broken.", open: herDoorOpen("mira") },
  song_amara: { who: "amara", friend: true, title: "Sing to the beans", text: "Sing to the beans with Amara. She says that it works.", open: () => herDoorOpen("amara")() && !bayBare() && state.flags.hydro !== "minimal" } /* she has one row then, and this has three */,
  race_sela: { who: "sela", friend: true, title: "Race up the ladder", text: "Race Sela up the long ladder. She has been practicing.", open: herDoorOpen("sela") },
  run_vess: { who: "vess", friend: true, title: "Time her run", text: "See how fast Vess can run. She has never had the room.", open: herDoorOpen("vess") },
  trolley_lena: { who: "lena", friend: true, title: "Race her trolleys", text: "Race Lena on the medbay trolleys. She says that it's a test.", open: herDoorOpen("lena") },
  drop_mira: { who: "mira", friend: true, title: "Drop things", text: "Drop things down the shaft with Mira. She has a target.", open: herDoorOpen("mira") },
  lies_amara: { who: "amara", friend: true, title: "Two lies and a truth", text: "Play two lies and a truth with Amara. She's very good.", open: herDoorOpen("amara") },
  swear_sela: { who: "sela", friend: true, title: "Teach her to swear", text: "Teach Sela to swear. She has asked you, and she has a list.", open: herDoorOpen("sela") },
  tins_vess: { who: "vess", friend: true, title: "Open a mystery tin", text: "Open a tin with Vess. The label has come off.", open: herDoorOpen("vess") }
});

registerScenes({
  darts_lena: hangoutScene("darts_lena", "lena", "images/lena.jpg", `There's a poster on the medbay door. HEALTHY SLEEP, it says, and there's a man on it, smiling.

Lena: These needles are blunt. I can't use them on people.

She throws one. It goes in just under his left eye.

Lena: The nose is ten. Teeth are five. Your go.`, [
    ["Aim for the nose.", `You get him in the ear.\n\nLena: He'll live.\n\nThen she gets the nose three times running, and she doesn't even look pleased. That's how you can tell.`, 6, 3, "You threw old needles at a poster with Lena. She never missed."],
    ["Throw the whole handful.", `Eleven go into the door, and one goes into the light.\n\nLena: That's how my interns did it.\n\nShe's quiet for a second. Then she goes and gets you another handful.`, 7, 3, "You threw a whole handful of needles at once, the way that Lena's interns did."],
    ["\"Who is he?\"", `Lena: Nobody. He came with the ship. He sleeps for eight hours, every night.\n\nShe throws another one.\n\nLena: I hate him.`, 5, 5, "Lena told you about the man on the poster, who sleeps for eight hours every night."]
  ]),
  trolley_lena: hangoutScene("trolley_lena", "lena", "images/lena.jpg", `Lena has wheeled both of the trolleys out of medbay, and lined them up in the corridor.

Lena: I'm testing the wheels. It's medical.

She lies down on hers, on her front, with one foot against the wall.

Lena: Last one to the galley empties the bedpans.`, [
    ["Push off, hard.", `You're ahead until the corner. You don't know how to do corners. Lena goes past you with one hand out, like somebody on a tram.\n\nLena: Bedpans!`, 7, 2, "You raced Lena on the medbay trolleys, and you did the bedpans."],
    ["Grab hold of her trolley.", `You both go into the wall, quite slowly. She laughs until it turns into coughing, and you have to wait for it to finish.\n\nLena: Don't look at me like that. Again.`, 7, 4, "You and Lena drove both of the trolleys into a wall, and she wanted to do it again."],
    ["\"Should you be doing this?\"", `Lena: No.\n\nShe looks at you until you lie down on yours.`, 4, 6, "You asked Lena whether she should be racing trolleys. She said no, and she raced you."]
  ]),
  kettle_mira: hangoutScene("kettle_mira", "mira", "images/mira_arms_folded.jpg", `Mira has the kettle on the bench, in nineteen pieces. It wasn't broken.

Mira: It's the only thing aboard that has never gone wrong. I'd like to know why.

She gives you a screw to hold, and she tells you which finger to hold it with.

Mira: I can't see what's different about it. Can you?`, [
    ["\"It only has one job.\"", `She thinks about that for so long that you nearly say something else.\n\nMira: Nobody has ever asked it to do two.\n\nShe writes that down. Then she puts the kettle back together, in four minutes.`, 5, 6, "You told Mira why the kettle never breaks, and she wrote it down."],
    ["Hold the screw. Say nothing.", `It takes an hour and ten minutes. When it's finished, there's one piece over. It's the screw. You've still got it.\n\nMira: You held it correctly, though.`, 7, 3, "You held a screw for Mira for an hour and ten minutes, and it was the one left over."],
    ["\"Let's have a cup of tea.\"", `Mira: We can't. That's the kettle.\n\nYou both look at it for a while.\n\nMira: Oh.`, 7, 3, "You asked Mira for a cup of tea while the kettle was in nineteen pieces."]
  ]),
  drop_mira: hangoutScene("drop_mira", "mira", "images/mira.jpg", `Mira is lying on her front at the top of the ladder shaft, with a box of bent nuts. There's a ring chalked on the deck, a long way down.

Mira: They don't fall straight. The ship turns while they're falling.

She drops one. It misses by a meter and a half.

Mira: Nobody has hit the middle yet. Nobody is me. Where would you let go?`, [
    ["Right over the ring.", `It lands a long way to the left.\n\nMira: Everybody does that first.\n\nEverybody is her as well. She gives you another nut.`, 6, 3, "You dropped nuts down the ladder shaft with Mira, and you missed."],
    ["A long way to the right.", `There's a very small clank.\n\nMira: That's the middle.\n\nShe climbs all the way down to look at it, and all the way up again. She shakes your hand.`, 7, 4, "You hit the middle of Mira's ring from the top of the ladder shaft, and she shook your hand."],
    ["\"You've done the sum, haven't you?\"", `Mira: Yes. Four times.\n\nShe turns her arm over. It's written all the way up the inside, from the wrist to the elbow.\n\nMira: It's more fun if I don't look.`, 5, 6, "Mira had the answer written on her arm. She said that it was more fun not to look."]
  ]),
  song_amara: hangoutScene("song_amara", "amara", "images/hydroponics_amara.jpg", `Amara is singing to the third row of beans. She isn't good at it, and she isn't quiet.

Amara: They come up better for it. I sing to this row, and I don't sing to that one. Would you look at the state of that one.

She makes room for you on the edge of the tray.

Amara: You take the sad ones, love. What'll you give them?`, [
    ["Sing the one song you know.", `You only know half of the words, so they get that half twice. Amara puts a low bit in underneath.\n\nAmara: Don't stop. Number six moved.`, 7, 3, "You sang half a song to the beans with Amara, twice. Number six moved."],
    ["Hum. You're no singer.", `Amara: That's all right, love. They're beans. They don't know what good is.\n\nYou hum for a quarter of an hour. She has stopped singing, so that she can hear it.`, 6, 5, "You hummed to the beans, and Amara stopped singing to listen."],
    ["Read them the maintenance log.", `You do it with feeling. You do the part about the valve twice.\n\nAmara: Stop, stop. They'll never sleep.\n\nShe has to sit down on the floor.`, 8, 2, "You read the maintenance log aloud to the beans, and Amara had to sit down."]
  ]),
  lies_amara: hangoutScene("lies_amara", "amara", "images/amara.jpg", `Amara turns her chair round to face yours.

Amara: I'll tell you three things, love. Two of them are lies. You've to pick the true one.

She counts them on her fingers.

Amara: I was thrown out of a choir. I was engaged to a priest. I was bitten by a swan. So which is it?`, [
    ["\"The choir.\"", `Amara: I was not. They begged me to leave. It's a different thing.\n\nIt was the swan. She shows you the mark on her elbow. You'd have said that it was a freckle.`, 7, 3, "Amara was never thrown out of a choir. They begged her to leave."],
    ["\"The priest.\"", `She looks at you for a long time.\n\nAmara: It was the swan, love. But thank you for thinking it of me.`, 7, 3, "You thought that Amara had been engaged to a priest. She was delighted."],
    ["\"The swan.\"", `Amara: How did you know?\n\nShe pulls up her sleeve, and there it is, on her elbow.\n\nAmara: I tell people that it was a shark.`, 5, 6, "You guessed about the swan. Amara tells everybody else that it was a shark."]
  ]),
  race_sela: hangoutScene("race_sela", "sela", "images/sela.jpg", `Sela is at the bottom of the long ladder, with chalk on her hands.

Sela: There are forty-four rungs. You become lighter the whole way up. At the top you weigh about as much as a cat.

She moves over, so that there's room for two.

Sela: I have practiced. I think that you should know that before you say yes.`, [
    ["Race her. Don't hold back.", `You're level at thirty. At forty you both let go, and you float the rest of the way in a heap.\n\nSela: I touched it first.\n\nShe did. She touched it with her foot.`, 7, 3, "You raced Sela up the long ladder, and she won by a foot."],
    ["Let her win.", `She stops at the top, and she looks down at you.\n\nSela: That was not a race. That was a person being kind.\n\nShe climbs all the way down again, and she waits for you at the bottom.`, 4, 5, "You let Sela win on the long ladder. She climbed down, and made you do it again."],
    ["\"The loser carries your paint.\"", `She beats you by one rung. You carry her paint for two days. She's very fair about it. She only paints at the top of the ladder.`, 8, 3, "You lost to Sela by one rung, and you carried her paint for two days."]
  ]),
  swear_sela: hangoutScene("swear_sela", "sela", "images/sela.jpg", `Sela looks over her shoulder. Then she unfolds a piece of paper, under the edge of the table.

Sela: I never learned to swear. It was not allowed. I have written down what people say here. I do not know which ones are strong.

There are fourteen of them, in her best writing. Three of them are makes of pump.

Sela: Which one should I have?`, [
    ["\"Try 'bloody hell.'\"", `Sela: Bloody hell.\n\nShe says it the way that you'd say good evening. She tries it again, a little faster.\n\nSela: That is very good. I feel as if I had put something down.`, 7, 3, "You taught Sela to say \"bloody hell.\" She says it like \"good evening.\""],
    ["Whisper the worst one you know.", `She goes red to the ears. She writes it down, and she crosses it out, and she writes it down again.\n\nSela: I will save that one.`, 6, 4, "You told Sela the worst word that you know. She's saving it."],
    ["\"Make up one of your own.\"", `It takes her until the next evening. She comes and finds you on purpose.\n\nSela: Custard.\n\nShe means it. You can hear that she means it.`, 7, 4, "Sela made up a swear word of her own. It's \"custard.\""]
  ]),
  run_vess: hangoutScene("run_vess", "vess", "images/vess.jpg", `Vess has taken her boots off. She's looking down the long straight of the corridor, with one eye shut.

Vess: Ninety meters. Dawnbreak's longest was eleven. You had to go round the table.

She's bouncing on her toes.

Vess: I don't know how fast I am. I've never had the room to find out. Will you help?`, [
    ["Time her.", `She comes back with her hair all over her face, and you tell her the number. She writes it down. She puts your name next to it, as the witness.\n\nVess: Again. I smiled for some of that. It slows you down.`, 6, 5, "You timed Vess over ninety meters. She put you down as the witness."],
    ["Run it with her.", `You've lost by the second hatch. She gets to the end, and she doesn't stop. She turns round and goes past you again, the other way.\n\nVess: Nobody said that it was like this!`, 8, 3, "You ran the long corridor with Vess, and she went past you twice."],
    ["\"You won't do it in twelve.\"", `She does it in eleven point nine. She lies on the floor for some time.\n\nVess: 1904. I'm fast.\n\nThat's the whole entry.`, 7, 3, "You bet Vess that she couldn't run ninety meters in twelve seconds. She could."]
  ]),
  tins_vess: hangoutScene("tins_vess", "vess", "images/vess.jpg", `There's a tin on the galley table, with no label. Vess has had it for two days, and she hasn't opened it.

Vess: It could be anything. It's the best thing I've got.

She shakes it next to your ear. Something goes round in it, slowly.

Vess: You say what it is, and I'll say what it is, and then we look. What is it?`, [
    ["\"Peaches.\"", `It's peaches. Vess has written down "buttons." She eats her half with her eyes shut.\n\nVess: 1930. The Commander can see through tin.`, 7, 3, "You told Vess that it was peaches, and it was. She thinks that you can see through tin."],
    ["\"Dog food.\"", `It's peaches. You both look at them for a while, to be sure.\n\nVess: What's a dog like?\n\nYou tell her. It takes until midnight.`, 7, 5, "You told Vess what a dog is like. It took until midnight."],
    ["\"Don't open it. Keep it.\"", `She thinks about that. Then she puts it back on the shelf, with the front facing out, though it hasn't got a front.\n\nVess: So it's still anything.`, 5, 6, "You and Vess never opened the tin. It's still anything."]
  ])
});
