// Sunsplitter — hangouts-again.js
// SUN-FREE-TIME-AGAIN-01: the sixteen things to do with a friend, told another way: the same thing to do, on another day. Somebody who had one in an
// earlier run gets the other way of it the next time (hangoutAgain, src/free-time-again.js), and then the first again. Headings, buttons on the
// pages and what it leaves on the ship are shared (src/scene-heads.js, src/hangouts-men.js, src/hangouts-women.js, src/ship-people.js).
// It ends on the same sort of question, and everything in the scene declarations of those two files holds here too.
// id: [what you read, answers as in hangoutScene]
// STATE WRITES: none of its own. DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the one who's asked is in it.

const HANG_AGAIN = {
  wrestle_elias: [`Elias has put tape round his left wrist. There's a second chair out already.

Elias: Left hands. Nobody's beaten me left-handed either.

He has put a folded cloth on the table, where the loser's knuckles go. It's on your side.

Elias: Say when.`, [
    ["\"Now!\" Go in fast.", `You nearly have him. You both see it. Then he breathes out, and your knuckles are on the cloth.\n\nElias: That was close.\n\nHe doesn't say things that aren't true.`, 6, 4, "You arm wrestled Elias left-handed, and he said that it was close."],
    ["Move the cloth to his side.", `He looks at it. Then he beats you, and he puts his own hand down on the cloth, next to yours.\n\nElias: It's a good cloth. No sense in wasting it.`, 7, 3, "You put the cloth on Elias's side of the table. He beat you, and used it anyway."],
    ["\"Who taught you this?\"", `Elias: My uncle. He was a tailor. You hold a heavy iron all day, and you don't drop it.\n\nHe beats you while you're thinking about that.`, 5, 6, "Elias learned to arm wrestle from his uncle, the tailor."]
  ]],
  rounds_elias: [`It's four in the morning. Elias gives you the torch, and he doesn't turn his own on.

Elias: You do the looking. I do the listening.

Halfway round he holds up one hand. There's a small sound behind the next door. It goes tick, and then it doesn't.

Elias: That's new. What do you make of it?`, [
    ["Open the door.", `It's a pipe, cooling. Elias listens to it until he's sure. He writes it down, with the time: tick.\n\nElias: That's one less to lie awake about.`, 6, 4, "You and Elias found out what was ticking. It was a pipe."],
    ["\"It's a pipe. Leave it.\"", `He walks on for three doors. Then he goes back, and he opens it, and it's a pipe.\n\nElias: You were right. I had to look.`, 5, 5, "You told Elias that it was only a pipe. He had to look."],
    ["\"It's somebody knitting.\"", `Elias: Nobody aboard can knit.\n\nHe thinks about it the whole way to the bow.\n\nElias: Not well.`, 8, 2, "You told Elias that the noise was somebody knitting. He thought about it."]
  ]],
  drink_tomas: [`Tomas has a bottle of something pink. There's a bit floating in it.

Tomas: It's beetroot. I thought that it might take the edge off. It has put another edge on.

He's holding his own cup as far away from him as his arm goes.

Tomas: I won't be hurt if you'd sooner not. Will you?`, [
    ["Drink it.", `It tastes of earth, and then of nothing, and then you can't feel your teeth.\n\nTomas: Now, I was hoping that you'd tell me whether that stops.\n\nIt stops on Thursday.`, 7, 3, "You drank what Tomas had made out of beetroot. You couldn't feel your teeth until Thursday."],
    ["\"Together. On three.\"", `You both go on two. You tell each other that it's the nicest thing you've ever drunk, with your eyes streaming, and you shake hands on it.`, 7, 4, "You and Tomas told each other that the beetroot was lovely. You shook hands on it."],
    ["Pour it down the drain.", `It does the drain a great deal of good. Tomas stands over it, with his head bowed.\n\nTomas: It had a calling after all. It just wasn't us.`, 8, 2, "Tomas's beetroot turned out to be very good for the drains."]
  ]],
  ball_tomas: [`Tomas has chalked a goal on the bulkhead, and he has given you the ball. It's made of socks.

Tomas: Penalties. Best of three. I've gone over it in my mind, and I've been diving the wrong way for thirty years.

He shuts his eyes.

Tomas: I'll do better if I don't look.`, [
    ["Shoot straight at him.", `It hits him in the stomach, and he folds up round it.\n\nTomas: Saved!\n\nHe stays down there for a bit, with the ball, being very happy.`, 7, 3, "You shot straight at Tomas, and he saved it with his stomach."],
    ["Tell him which way to dive.", `He dives the other way.\n\nTomas: I thought that you might be bluffing.\n\nHe's a good judge of people. It only goes wrong with goals.`, 6, 4, "You told Tomas which way to dive, and he didn't believe you."],
    ["Shut your eyes as well.", `The ball goes off down the corridor, and round the bend. Neither of you sees it go.\n\nTHERE IS A BALL HERE, says the ship, from a long way away. IT IS WARM.`, 7, 3, "You and Tomas played football with your eyes shut. The ship found the ball."]
  ]],
  cards_jiro: [`Jiro has won a game. He has written down the time, and he has ruled a line under it.

Jiro: I could stop now. I'd be ahead for the evening.

He doesn't stop. He deals, and he looks at what he's got, and his ears go red.

Jiro: I ought to tell you that I'm about to win again.`, [
    ["Play on, and beat him.", `You win. He looks at the line that he ruled, and he rules another one, a little lower down.\n\nJiro: We'll call that the first half.`, 6, 4, "You beat Jiro after he'd ruled a line under his win. He ruled another line."],
    ["\"You're too good. I fold.\"", `He turns his cards over. There's nothing there at all. He has never bluffed before.\n\nJiro: I felt sick the whole time. Is it always like that?`, 8, 3, "Jiro bluffed you at cards. He felt sick the whole time."],
    ["\"Stop, then. You're ahead.\"", `He puts the cards away, and he walks you to the hatch.\n\nJiro: I'm eleven games behind, in fact. But I was winning when we stopped.`, 6, 5, "You let Jiro stop while he was winning. He was eleven games behind."]
  ]],
  noodles_jiro: [`Jiro has built something that cuts noodles. It's a comb, and two rulers, and a clamp.

Jiro: It does nine at once. They're all the same. I've checked.

He has flour up to his elbows. He gives you the handle, and he doesn't quite let go of it.

Jiro: Slowly, please.`, [
    ["Pull it slowly.", `Nine noodles come out, exactly alike. You both look at them.\n\nJiro: I thought that I'd feel more.\n\nHe cuts the next one by hand, and it's crooked, and he gives you that one.`, 6, 5, "Jiro's machine made nine noodles exactly alike. He gave you the crooked one."],
    ["Pull it fast.", `The comb goes one way, and the rulers go the other. It takes an hour to get the dough off the ceiling.\n\nJiro: That's a fault in the design. I'm glad that we know.`, 7, 3, "You broke Jiro's noodle machine, and he was glad to know."],
    ["\"You cut. I'll do the soup.\"", `Nobody says anything for an hour, and it's one of the nicer ones.\n\nJiro: It's easier with two. I mean the clamp.`, 6, 5, "You did the soup, and Jiro did the noodles, and nobody had to talk."]
  ]],
  darts_lena: [`Lena has moved the sleeping man on the poster three meters farther off. She has also taped a dressing over one of her eyes.

Lena: I was winning too easily. It was making me nice.

She throws. It goes into the S of SLEEP.

Lena: His ears are ten, tonight. You can keep both of your eyes. You need them.`, [
    ["Go for an ear.", `You get it. It's the first one that you've ever got.\n\nLena: Fluke.\n\nShe goes and pulls the needle out for you, and she doesn't give it back. She puts it in her pocket.`, 6, 4, "You got the man on the poster in the ear. Lena kept the needle."],
    ["Cover one of your eyes too.", `Neither of you hits the poster. Neither of you hits the door.\n\nLena: And this is why we've got two of everything.`, 8, 2, "You and Lena threw needles with one eye each. Nobody hit the door."],
    ["\"What does he dream about?\"", `Lena: Being woken up.\n\nShe throws another one. It goes into his chin.\n\nLena: I sleep in two halves. One's at three o'clock. The other one's a rumor.`, 5, 5, "Lena told you that she sleeps in two halves, and that one of them is a rumor."]
  ]],
  trolley_lena: [`Lena is sitting on one trolley, with her feet on the other one. She has oiled all eight wheels.

Lena: I need to try it with a patient. You look terrible, so it's you.

You lie down. She gets behind it, and she takes the brake off.

Lena: Any last words?`, [
    ["\"Faster.\"", `She runs the whole length of the corridor with you. At the end she puts both feet up on the bar, and rides it.\n\nYou'd never heard her whoop before.`, 8, 3, "Lena pushed you the whole length of the corridor on a trolley, and she whooped."],
    ["\"Swap. You be the patient.\"", `Lena: I'm a terrible patient.\n\nShe is. She tells you how to steer, the whole way. She has both of her arms in the air, though.`, 7, 3, "You pushed Lena down the corridor on a trolley. She told you how to steer."],
    ["\"Mind the corner.\"", `She doesn't mind the corner.\n\nYou both sit on the floor for a while. She looks at your elbow, and your eyes, and your other elbow.\n\nLena: You'll live. I've decided.`, 5, 6, "Lena drove you into a corner on a trolley, and then she decided that you'd live."]
  ]],
  kettle_mira: [`Mira has the kettle in pieces on the bench. She has drawn round every one of them, in pencil.

Mira: It boils in four minutes and ten seconds. It's always four minutes and ten seconds. Nothing else aboard does that.

She puts the lid down on its outline, very carefully.

Mira: I've been thinking that I could improve it. Should I?`, [
    ["\"No. Leave it alone.\"", `She lets out a breath.\n\nMira: Good. I didn't want to.\n\nShe puts it back together, and you both watch it boil. Four minutes and ten seconds.`, 6, 6, "You told Mira to leave the kettle as it was. She'd hoped that you would."],
    ["\"Make it whistle.\"", `It takes her all evening. You can hear it on every deck.\n\nMira: It's a quarter of a tone flat.\n\nShe boils it again, to hear it.`, 7, 3, "Mira made the kettle whistle. It's a quarter of a tone flat."],
    ["\"Ask it how it does it.\"", `Mira: It's a kettle.\n\nShe waits until she thinks that you aren't listening.\n\nMira: Please keep doing that.`, 8, 3, "Mira said please to the kettle, when she thought that you weren't listening."]
  ]],
  drop_mira: [`Mira is at the top of the ladder shaft, with her box of bent nuts. She has turned off the lamp at the bottom.

Mira: It was too easy when I could see. The middle's a tin plate. If you hit it, it goes ting.

She gives you three. She has kept the straightest ones for herself.

Mira: Where would you let go?`, [
    ["Where she dropped hers.", `Clank. Clank. Ting.\n\nMira: That's one in three. I've had one in nineteen.\n\nShe isn't cross about it. She's writing it down.`, 7, 3, "You hit Mira's plate in the dark, one time in three."],
    ["Drop all three at once.", `It goes ting, clank, ting. Then there's a fourth noise, and neither of you can explain it.\n\nMira: We won't look into that.`, 8, 2, "You dropped three nuts down the shaft with Mira, and there were four noises."],
    ["\"Show me how you'd do it.\"", `She shuts her eyes. She moves her hand by a finger's width, and then by half of that. It falls for a long time.\n\nTing.\n\nMira: It only does that when somebody's here.`, 5, 6, "Mira hit the plate in the dark, with her eyes shut, because you were there."]
  ]],
  song_amara: [`Amara is standing in the middle of the beans with both her arms out, as if she had a choir.

Amara: They've learned the tune, love. It's the second part that they can't get.

She points at the row on the left, and she hums a note at it. Then she points at you.

Amara: You're with the runner beans. What are you giving me?`, [
    ["Hold her one note.", `You hold it for as long as you've got breath. She goes up and down all round it, and for a second it's nearly something.\n\nAmara: Would you listen to us. We're a choir.`, 7, 4, "You held one note for Amara in the growing bay, and for a second it was nearly something."],
    ["Take the high part.", `It's a long way up. You get there, and you wish that you hadn't.\n\nAmara: No. No, love. Think of the seedlings.`, 8, 2, "You took the high part. Amara asked you to think of the seedlings."],
    ["\"I'll conduct. You sing.\"", `You've no idea how it's done. You wave your arms about, and she does whatever they say. After an hour she's hoarse, and she won't let you stop.`, 7, 3, "You conducted, and Amara sang to the beans for an hour."]
  ]],
  lies_amara: [`Amara has thought of three new ones. She's been saving them up since breakfast.

Amara: Two lies and a truth, love. You know how it goes. Watch my face, it's no help at all.

She counts them on her fingers.

Amara: I stole a boat. I ate a candle for a bet. I've been a bridesmaid eleven times. So which is it?`, [
    ["\"The boat.\"", `Amara: It was a canoe. And he had two of them, so it doesn't count.\n\nIt was the candle. It was beeswax, she says, and she won a bicycle.`, 7, 3, "Amara never stole a boat. It was a canoe."],
    ["\"The candle.\"", `Amara: Who told you?\n\nNobody did. It was beeswax, and she won a bicycle.\n\nAmara: I was nineteen, love. It wasn't even the worst thing that I ate that week.`, 6, 5, "Amara ate a candle for a bet when she was nineteen, and she won a bicycle."],
    ["\"The bridesmaid.\"", `Amara: Nobody has asked me once. I laugh in churches.\n\nShe says it lightly, and then she looks at her hands for a bit. It was the candle. She won a bicycle.`, 5, 6, "Nobody ever asked Amara to be a bridesmaid. She laughs in churches."]
  ]],
  race_sela: [`Sela is at the bottom of the long ladder. She has a spoon tied to her belt.

Sela: There is a bolt at the top. Whoever hits it with a spoon first has won. I thought that we should be able to hear it.

There's a second spoon on the bottom rung. It's for you.

Sela: I am going to beat you. I am telling you now, to be polite.`, [
    ["Race her to the bolt.", () => `Clang. She's there first, by the length of an arm. She hits it twice more.\n\n${nearlyAlone() ? "Sela: That was for the other decks. They have been very quiet." : "Sela: That was for the people on the other decks. They may not have heard."}`, 7, 3, "Sela beat you up the long ladder, and she rang a bolt with a spoon, three times."],
    ["Throw your spoon at it.", `It goes up, and it slows down, and it nearly stops. Then it hits the bolt. You're on the ninth rung.\n\nSela: That is not...\n\nShe thinks about it.\n\nSela: I did not say that you could not.`, 8, 3, "You threw a spoon at the bolt from the ninth rung, and Sela had to let it count."],
    ["\"You're very sure of yourself.\"", `Sela: Yes. It is new. I like it.\n\nShe beats you by three rungs. She waits for you at the top, and she gives you her hand for the last bit.`, 5, 6, "Sela was sure that she'd beat you. It's new, and she likes it."]
  ]],
  swear_sela: [`Sela has written down all the swearing that she has heard aboard. She has crossed most of it out, and kept four.

Sela: I used the second one yesterday, when I dropped a tin. It did not help. I think that I said it too kindly.

She folds her hands on the table, and she sits up straight.

Sela: How would you say it?`, [
    ["Bang the table, and shout it.", `The cups jump. Sela doesn't. Then she puts her own hand up, and brings it down, and she's so loud that the kettle rings.\n\nSela: Oh. It is in the hand.`, 8, 3, "You showed Sela how to swear. She says that it's in the hand."],
    ["Mutter it into your sleeve.", `Sela: That is a different word.\n\nIt's the same one. She writes it down again, and she draws a small sleeve next to it.`, 6, 4, "You muttered a word into your sleeve for Sela, and she drew the sleeve."],
    ["\"You don't have to swear.\"", `Sela: I know. Nobody has told me to. That is why I want it.`, 4, 7, "Nobody ever told Sela to swear. That's why she wants to."]
  ]],
  run_vess: [`Vess has put two lines of tape across the long corridor. She's crouching behind one of them, the way that they do in films.

Vess: They had a gun, to start it. I asked. We're not allowed. So you'll have to clap.

She puts her head down. Then she puts it up again.

Vess: Not yet. All right. I'm ready. What are you waiting for?`, [
    ["Clap.", `She goes so fast that she forgets to stop. There's a thump from the far end.\n\nVess: 1904. Wall.`, 7, 3, "You clapped, and Vess ran the long corridor, as far as the wall."],
    ["Make her wait for it.", `You wait until she's shaking. Then you clap, and she's gone, and she's laughing the whole way down.\n\nVess: That's the best part! Nobody said that the waiting was part of it!`, 7, 4, "You made Vess wait for the clap. She says that the waiting was the best part."],
    ["Clap, and chase her.", `She looks back to see where you are, and she goes straight into the laundry. It takes you both some time to get out.\n\nVess: 1904. Socks.`, 8, 2, "You chased Vess down the long corridor, and you both ended up in the laundry."]
  ]],
  tins_vess: [`Vess has three tins with no labels. She has put them in a row, and she has given each of them a number.

Vess: One's heavy. One's light. One made a noise last night, and I'd rather not talk about that one.

She holds out the tin opener, with both hands.

Vess: I've been trying to choose since Tuesday. Which one is it?`, [
    ["Open the heavy one.", `It's tomatoes. Vess gets a whole one onto a spoon, and she holds it up to the lamp for a long time before she eats it.\n\nVess: 1930. Red.`, 6, 4, "You opened the heavy tin with Vess, and she ate her first whole tomato."],
    ["Open the light one.", `There's nothing in it. Somebody put a lid on nothing, and sent it into space.\n\nVess: That one's my favorite.`, 7, 4, "You opened a tin with Vess, and there was nothing in it. It's her favorite."],
    ["Open the noisy one.", `It goes off like a small bomb. You're both wearing rice pudding.\n\nVess: 1931. I said that I'd rather not talk about it.`, 8, 2, "You opened the tin that had made a noise. You and Vess both wore the rice pudding."]
  ]]
};
