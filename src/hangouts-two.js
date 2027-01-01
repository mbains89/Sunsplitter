// Sunsplitter — hangouts-two.js
// SUN-NEW-HANGOUTS-01: a third thing to do with each of the eight as a friend, in two short screens: you do something together, and then they tell you
// something about who they were before, and ask you about it. Told two ways, with something else to learn in each.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: plaster_lena, boots_elias, juggle_mira, hide_tomas, leaves_amara, blind_jiro, shirt_sela, tea_vess, and each of them with _then
// SPINE: none. The player picks one on somebody's page. It takes one hour of the corridor, once a run, and leaves by lives_back.
// WHEN: behind the two that were there before, so it stands where a visit that you'd had would have come back (friendRows, src/free-time-again.js).
// PRECONDITIONS: as in src/hangouts-men.js and src/hangouts-women.js: living and aboard, on terms with you, no broken promise.
// STATE WRITES: trust and affinity for whoever it is, cohesion, one memory each; said_<first word>, by the second answer, which comes back later
//   (HANG_BACK, src/hang-back.js). visits and hang_now as for the others.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the one who's asked is in it, and nobody else aboard is named.
// CANON: friendship, and nobody is flirting. Lena's father did plaster ceilings. Elias was a hotel doorman for two winters, before security. Mira juggles,
//   and failed her first big exam. Tomas did the hiding on the children's ward, and hid from his own service. Amara read tea leaves at a market, and drove
//   a hearse one summer. Jiro has no sense of direction, and drew a map that one boy followed. Sela's home had no mirror, and numbers in the collars.
//   Vess did Dawnbreak's tea round from when she was nine, and put salt in the first officer's.
// IMAGE: REUSE lena.jpg, elias.jpg, mira.jpg, tomas.jpg, amara.jpg, jiro.jpg, sela.jpg, vess.jpg (each of them alone).
// ═════════════════════════════════════════════════════════════════

Object.assign(HANGOUTS, {
  plaster_lena: { who: "lena", friend: true, title: "Try her plaster", text: "Let Lena put you in plaster. She has some to use up.", open: herDoorOpen("lena") },
  boots_elias: { who: "elias", friend: true, title: "Polish boots", text: "Polish boots with Elias. He has started on yours.", open: () => !hisShut("elias") },
  juggle_mira: { who: "mira", friend: true, title: "Watch her juggle", text: "See what Mira does with steel nuts. She throws them.", open: herDoorOpen("mira") },
  hide_tomas: { who: "tomas", friend: true, title: "Play hide and seek", text: "Play hide and seek with Tomas. It was his idea.", open: () => true },
  leaves_amara: { who: "amara", friend: true, title: "Have your cup read", text: "Have Amara read your tea leaves. She used to charge for it.", open: herDoorOpen("amara") },
  blind_jiro: { who: "jiro", friend: true, title: "Be his eyes", text: "Walk with Jiro. He has a tea towel over his eyes.", open: () => true },
  shirt_sela: { who: "sela", friend: true, title: "Pick a shirt", text: "Help Sela pick a shirt. She has found a trunk.", open: herDoorOpen("sela") },
  tea_vess: { who: "vess", friend: true, title: "Have tea", text: "Have tea with Vess. She's doing it properly.", open: herDoorOpen("vess") }
});

registerScenes({
  // ─── Lena ───
  plaster_lena: hangoutStart("plaster_lena", "lena", "images/lena.jpg", `Lena has her sleeves rolled up, and a bucket of wet plaster.

Lena: It expires on Friday. I've nobody with a broken arm, so I want a volunteer. It sets in four minutes.

She's looking at you as if you were a wall.

Lena: Which bit of you am I doing?`, [
    ["\"My arm. Make it neat.\"", `It's very neat. It's as smooth as a plate. Then you see that there's a leaf on it, by the elbow, with all its veins.\n\nLena: Ignore that. My hand does it by itself.`, 2, 2],
    ["\"My thumb.\"", `It takes her a minute. Then she puts a small leaf on the end of it, where the nail would be, and she looks annoyed.\n\nLena: Ignore that. My hand does it by itself.`, 3, 1],
    ["Put your whole hand in.", `Lena: That's not what it's for.\n\nShe gets you out with a spoon. It leaves a good hole, with all five fingers, and she pushes a row of small leaves in round the edge.\n\nLena: Ignore those. My hand does it by itself.`, 4, 1]
  ]),
  plaster_lena_then: hangoutThen("plaster_lena", "lena", "images/lena.jpg", `Lena: My father did ceilings, in big houses. He did the grapes in the corners, and I did the leaves. I was eight. I was up on the boards with him every summer.

She scrapes round the bucket.

Lena: He said that I had the hands for it. He was furious when I used them on people. There's enough left for one more. What shall I make?`, [
    ["\"Grapes. Over the bed.\"", `She stands on the table, and it takes her an hour. They're a bit lopsided. She lies down under them, to see what a patient would see.\n\nLena: He'd have made me do it again.\n\nShe stays there for a while.`, 5, 4, "Lena did plaster grapes over the medbay bed, the way that her father used to."],
    ["\"A leaf. You're good at those.\"", `She doesn't have to think about it at all.\n\nLena: Forty to a corner. I did them in my sleep.\n\nShe puts it in your hand before it's dry, so that it has your thumb on the back.`, 6, 4, "Lena made you a plaster leaf, like the ones that she did when she was eight."],
    ["\"Did he ever forgive you?\"", `Lena: He had his hip done where I trained. He lay there looking up, and he told the whole ward that the ceiling was a disgrace.\n\nShe puts the lid on the bucket.\n\nLena: So, yes.`, 5, 6, "Lena's father made ceilings. He forgave her for being a surgeon, and he didn't forgive the hospital's ceiling."]
  ]),

  // ─── Elias ───
  boots_elias: hangoutStart("boots_elias", "elias", "images/elias.jpg", `Elias has your boots on the table, and a tin of black. He has done one of them.

Elias: You stop at every hatch. Both of the toes are worn, from standing still.

He puts the other one in front of you, with a brush.

Elias: Small circles. Don't drown it.`, [
    ["Do it his way.", `He watches your first ten circles. Then he stops watching. From him, that's a medal.\n\nElias: I did mine every night, once. I was the first thing that they saw.`, 2, 3],
    ["Spit on it.", `Elias: Who taught you that?\n\nHe takes the boot off you. It's a better shine than his. He spits on the other one.\n\nElias: I wasn't allowed to. I was the first thing that they saw.`, 4, 1],
    ["Look at the bottom of his.", `You tell him that the heels have gone and the toes are like new. He stands still for a living.\n\nElias: I always have.\n\nHe puts his feet under the chair.\n\nElias: I was the first thing that they saw.`, 3, 2]
  ]),
  boots_elias_then: hangoutThen("boots_elias", "elias", "images/elias.jpg", `Elias: I was a doorman, at a hotel. Two winters, before security. I had a long coat with brass on it. I opened the door for people. That was the whole job.

He shuts the tin, and he opens it again.

Elias: Four hundred times a night. I never had to ask who they were. I was good at it. Should I have stayed?`, [
    ["\"Yes. You'd have been happy.\"", `He does a whole boot before he says anything else.\n\nElias: I'd have been on that door, on the last night. With no list. I'd have held it open.\n\nHe puts the brush down.\n\nElias: I think about that.`, 4, 6, "Elias was a hotel doorman for two winters. You told him that he'd have been happy, if he'd stayed."],
    ["\"No. I need you here.\"", `Elias: It's a different job. I shut this one.\n\nHe holds your boot up to the light, and he finds nothing wrong with it.\n\nElias: All right.`, 5, 5, "Elias was a hotel doorman for two winters. You told him that you need him here."],
    ["\"Show me. I'm a guest.\"", `You go out, and you come back. The hatch opens before you've touched it. He's standing very straight.\n\nElias: Good evening. Mind the step.\n\nHe's smiling. You'd never seen the whole of it before.`, 8, 3, "Elias opened a hatch for you, the way that he used to at the hotel, and he smiled."]
  ]),

  // ─── Mira ───
  juggle_mira: hangoutStart("juggle_mira", "mira", "images/mira.jpg", `Mira has three big steel nuts in the air. She isn't looking at them.

Mira: They go eleven centimeters to the left, because the ship turns. I put my hand where they'll be.

She moves her head, so that she can see you past them. She doesn't stop.

Mira: Come in. You won't put me off. People have tried.`, [
    ["Throw her a fourth one.", `She takes it out of the air without a look, and now there are four.\n\nMira: Four's easier. It's even.\n\nIt isn't easier. You can see her counting. She hasn't looked this well all week.`, 4, 1],
    ["\"Teach me.\"", `You drop all of them, for forty minutes. She picks them up every time, and she gives them back to you in the same order.\n\nMira: You're throwing them forward. Everybody does. Don't.`, 3, 2],
    ["Try to put her off.", `You ask for the square root of seven hundred. You ask if something's burning.\n\nMira: Twenty-six point four six. No.\n\nThe nuts go on going round.`, 3, 2]
  ]),
  juggle_mira_then: hangoutThen("juggle_mira", "mira", "images/mira.jpg", `Mira: I failed my first big exam. You had to sit on a chair and say the answers out loud. I knew all of them. None of them came out.

The nuts go round.

Mira: The next year there was an old man there. He gave me three oranges, and he said, don't sit down. I talked for two hours. I didn't drop one. Why did that work?`, [
    ["\"It kept your head quiet.\"", `Mira: That's what I think. I can't prove it.\n\nShe catches all three in one hand.\n\nMira: It's quiet now, for instance. You can stay until it stops.`, 5, 6, "Mira passed her big exam because somebody let her juggle. You told her that it kept her head quiet."],
    ["\"He was being kind.\"", `She drops one. It's the first time.\n\nMira: I'd put him down as odd.\n\nShe looks at it, on the floor.\n\nMira: He did peel one for me, afterward.`, 6, 4, "Mira passed her big exam because an old man gave her three oranges. She hadn't noticed that he was being kind."],
    ["\"Tell me something now, then.\"", `She watches the top of the throw, and she doesn't stop.\n\nMira: I save up things to tell you. I've got nine. Two of them are about pumps.\n\nShe goes red. She doesn't drop one.`, 7, 4, "Mira can say things when she's juggling. She has nine things saved up to tell you."]
  ]),

  // ─── Tomas ───
  hide_tomas: hangoutStart("hide_tomas", "tomas", "images/tomas.jpg", `Tomas has his face to the wall of the corridor, and his hands over his eyes.

Tomas: I'm going to count to forty. I ought to warn you that I'm very good at this, and that I breathe loudly.

He starts. He counts the way that he says grace, slowly, and as if he meant it.

Tomas: Nine. Ten. I can hear you standing there.`, [
    ["Get into a locker.", `It's full of mops. He goes past it three times, and he wonders out loud where you can be. Then he opens it, and gives you a mop to hold.\n\nTomas: You had your coat shut in the door.`, 4, 1],
    ["Stand right behind him.", `He goes all the way to the bow, and all the way back, calling for you. You're two steps behind him. Then he turns round to scratch his ear.\n\nYou can hear the shout on four decks.`, 4, 1],
    ["Sit down where you are.", `He comes straight up to you, and he looks over your head.\n\nTomas: Well, nobody here.\n\nHe goes on like that for a quarter of an hour. You have to bite your sleeve.`, 3, 2]
  ]),
  hide_tomas_then: hangoutThen("hide_tomas", "tomas", "images/tomas.jpg", `Tomas: I did this every Thursday, on the children's ward. Most of them couldn't run, so I did the hiding. I was always behind the same curtain, with my boots showing.

He sits down next to you, to get his breath.

Tomas: There was one girl who'd look right at my boots. Then she'd say 'not here,' and go on looking. What was she up to, do you think?`, [
    ["\"She was making it last.\"", `Tomas: Forty minutes, some weeks. I used to get a cramp.\n\nHe wipes his eyes with the back of his hand.\n\nTomas: She went home in the spring. Most of them did, you know. Nobody ever asks a chaplain about those.`, 5, 6, "Tomas hid behind a curtain every Thursday, for the children on the ward. One girl never found him, to make it last."],
    ["\"She couldn't see your boots.\"", `Tomas: They're size forty-eight.\n\nHe puts one of them next to yours, and you see what he means.\n\nTomas: She was letting me win. I was a grown man, and it made my week.`, 7, 3, "A girl on Tomas's ward used to let him win at hide and seek. His boots are size forty-eight."],
    ["\"You hide. I'll count.\"", `He's behind the first door that you come to, with both of his boots sticking out. You look right at them.\n\nYou say that he isn't here, and you go on. You can hear him trying not to laugh.`, 8, 4, "You looked right at Tomas's boots, and you said that he wasn't there."]
  ]),

  // ─── Amara ───
  leaves_amara: hangoutStart("leaves_amara", "amara", "images/amara.jpg", `Amara has a pot of something green, and one cup.

Amara: Drink it down to the bits, love. Turn it three times, and give it here. I was known for this at home.

It tastes of lawn. She tips the cup to the light, and she draws in her breath.

Amara: Go on. What do you want to know?`, [
    ["\"Am I going on a journey?\"", `Amara: You are, love. A long one.\n\nYou both look at the wall of the ship for a while.\n\nAmara: I never said that it was hard.`, 4, 1],
    ["\"Who's talking about me?\"", `Amara: Somebody with an A. She thinks that you don't sleep enough, love, and that you've a button loose.\n\nShe isn't looking at the cup at all. She's looking at your shirt.`, 3, 2],
    ["\"Nothing. Just tell me.\"", `She looks for a long time.\n\nAmara: It says you're carrying something, love, and you're tired, and you'd like somebody to take the other end of it.\n\nYou hadn't told that to anybody.`, 2, 3]
  ]),
  leaves_amara_then: hangoutThen("leaves_amara", "amara", "images/amara.jpg", `Amara: I make it all up, love. I did it at the market when I was seventeen, with a scarf on my head. A euro a cup. You never look at the cup. You look at the person.

She rinses it out.

Amara: There was a man who came every Saturday, and asked me was his wife coming home. What would you have told him?`, [
    ["\"Yes. Soon.\"", `Amara: So did I, love. Four Saturdays. You should have seen him go off down the road.\n\nShe dries the cup for longer than it needs.\n\nAmara: I couldn't do it the fifth time.`, 5, 5, "Amara read tea leaves at a market, and told a man that his wife was coming home. You'd have told him the same."],
    ["\"No. He should go home.\"", `Amara: It took me five Saturdays to say that, love. He thanked me. He paid me for it, even.\n\nShe puts the cup back on its hook.\n\nAmara: I had that euro for years. I never could spend it.`, 5, 6, "Amara read tea leaves at a market, and told a man the truth about his wife, the fifth time that he asked."],
    ["Read her cup instead.", `She turns it three times for you, and she goes quiet. Nobody has ever done hers.\n\nYou tell her that there's a woman in it who asks after people, and would like to be asked.\n\nAmara: Ah, stop, love. Is that a goat, beside her?`, 7, 5, "You read Amara's tea leaves. Nobody had ever done hers."]
  ]),

  // ─── Jiro ───
  blind_jiro: hangoutStart("blind_jiro", "jiro", "images/jiro.jpg", `Jiro has tied a tea towel over his eyes. He has one hand out in front of him.

Jiro: It's two hundred and six steps to the galley, with one left turn. I'd like to know if I can do it without looking.

He takes the first step. He's facing the wrong way.

Jiro: You may speak if I'm about to hit something.`, [
    ["\"Turn round. Now straight on.\"", `You talk him all the way there. He puts out his hand, and the galley door is where you said that it would be.\n\nJiro: Two hundred and forty. I'd have been in a cupboard.`, 2, 3],
    ["Say nothing. Follow him.", `He turns left, with great confidence, into a cupboard. He stands in there for a moment.\n\nJiro: This isn't the galley.\n\nHe comes out with a broom, and he writes down the number of steps.`, 4, 1],
    ["Cover your own eyes too.", `You hold on to his sleeve, and you both count out loud. When you take off the tea towels you're in a cupboard.\n\nJiro: We agreed the whole way.`, 4, 2]
  ]),
  blind_jiro_then: hangoutThen("blind_jiro", "jiro", "images/jiro.jpg", `Jiro: I've no sense of direction. I've got arithmetic. People think that it's the same.

He folds the tea towel into four.

Jiro: I missed the exam for navigators. It was the right train, at the right time, from the wrong platform. It went to the sea. I'd never seen it. I told them that I'd been ill. Was it a mistake?`, [
    ["\"No. You saw the sea.\"", `Jiro: I stayed until it got dark. I timed the waves.\n\nHe puts the tea towel in his pocket.\n\nJiro: No two of them were the same. I was very happy.`, 6, 5, "Jiro missed his exam because he got on the wrong train. It went to the sea, and he was very happy."],
    ["\"Yes. It cost you a year.\"", `Jiro: A year and eleven days. I came first, the second time.\n\nHe goes over that again, to be fair to it.\n\nJiro: You're right. I'd still get on it.`, 4, 6, "Jiro missed his exam because he got on the wrong train. You said that it was a mistake, and he'd still get on it."],
    ["\"You could own up now.\"", `He does it at once, in the log, with the date. He puts down where the train went, and how long he stayed.\n\nJiro: I've written that I wasn't ill. I feel quite ill now.`, 7, 4, "Jiro told the log that he hadn't been ill on the day of his exam. He'd been at the sea."]
  ]),

  // ─── Sela ───
  shirt_sela: hangoutStart("shirt_sela", "sela", "images/sela.jpg", `Sela has found a trunk with no name on it. She has laid the clothes out in a row, and the loudest is at the end.

Sela: I have had four shirts in my life. They were all gray. I never had to choose one.

She has her hands behind her back, so as not to touch them.

Sela: Which is mine?`, [
    ["\"The one with the parrots.\"", `It's orange, and it has nineteen parrots on it, and it comes down to her knees.\n\nSela: They are all looking at me.\n\nShe does up every button, right to the top.`, 4, 1],
    ["\"The black one, with the collar.\"", `She looks like somebody who's about to play the cello. She walks up and down in it.\n\nSela: It makes a noise when I move. The gray ones did not.`, 3, 2],
    ["\"You choose. Take your time.\"", `She takes an hour. She goes along the row four times. Then she picks up the first one that she looked at, which has parrots on it, and she puts it on fast, before she can think.`, 2, 3]
  ]),
  shirt_sela_then: hangoutThen("shirt_sela", "sela", "images/sela.jpg", `The door of the locker is steel, and you can see yourself in it. Sela stands a long way off.

Sela: We had no mirror at home. They said that if there was something wrong with me, I would be told. I was told every day.

She comes one step nearer.

Sela: I do not know what to look for. What do you see?`, [
    ["\"Somebody with good taste.\"", `Sela: I have only had it for an hour.\n\nShe looks again, for longer. She turns round, to see if the back has it too.`, 7, 3, "There was no mirror where Sela grew up. You told her that she has good taste, and she looked for it."],
    ["\"There's nothing wrong with you.\"", `She doesn't say anything. She goes right up to the steel, until her nose is on it.\n\nSela: I have a freckle.\n\nNobody had told her.`, 5, 6, "There was no mirror where Sela grew up. She has found a freckle that nobody had told her about."],
    ["\"You tell me. Who's there?\"", `Sela: She has a long nose. One ear is higher than the other.\n\nShe goes on like that, all the way down to the hem.\n\nSela: I think that I like her. I did not ask if that was allowed.`, 6, 5, "There was no mirror where Sela grew up. She had a long look at herself, and she thinks that she likes her."]
  ]),

  // ─── Vess ───
  tea_vess: hangoutStart("tea_vess", "vess", "images/vess.jpg", `Vess has a tray with a cloth on it, and two cups, and a form.

Vess: Good afternoon. I'm doing the tea. I did it on Dawnbreak from when I was nine. I had a trolley, with a wheel that stuck.

She has her pencil ready.

Vess: How do you take it? I'll remember it forever, so be sure.`, [
    ["\"Strong. Nothing in it.\"", `Vess: Same as our second engineer.\n\nShe writes you down. She gives it to you with the handle turned to the hand that you use. You'd never told her which that was.`, 2, 3],
    ["\"Milky, with four sugars.\"", `Vess: That's a pudding.\n\nIt's exactly right, though. She writes you down, and she puts a star.\n\nVess: Only the cook ever went to four.`, 4, 1],
    ["\"Surprise me.\"", `She looks you up and down, like somebody who's fitting a suit. She makes it without a word, and it's just how you like it.\n\nVess: It's in the chin.`, 3, 2]
  ]),
  tea_vess_then: hangoutThen("tea_vess", "vess", "images/vess.jpg", `Vess: I still know them all. Who had it weak. Who said no sugar, and then had sugar. I could do the whole round now.

She has poured hers, and she's looking at it.

Vess: Item. I don't know how I take mine. I had whatever was left in the pot. How do I find out?`, [
    ["\"Make seven. Try them all.\"", `She tries them with her eyes shut, and you write it down.\n\nNumber five is half milk, with far too much sugar. She opens her eyes.\n\nVess: It's five. That's me. I'm five!`, 7, 4, "Vess did the tea round on Dawnbreak, and never knew how she took her own. She's number five."],
    ["\"How do you take your tea?\"", `She goes bright pink, and she sits up straight.\n\nVess: Thank you for asking. Milk, please, and one sugar.\n\nHalf a beat.\n\nVess: I made that up. Write it down, though.`, 6, 5, "Nobody had ever asked Vess how she takes her tea. You did. She made something up."],
    ["\"You needn't pick tonight.\"", `Vess: I can have it different tomorrow?\n\nShe hadn't thought of that. She gets out another form, and she writes TOMORROW at the top of it.`, 5, 5, "Vess doesn't know how she takes her tea. You told her that she can have it different tomorrow."]
  ])
});

// ─── The same things to do, on another day, with something else to learn ───
// id: [what you read, answers, what you read then, answers then], as above. HANG_AGAIN: src/hangouts-again.js.
Object.assign(HANG_AGAIN, {
  plaster_lena: [`There's a plaster hand on Lena's desk, holding a pen. It's a cast of her own.

Lena: The bucket expired. I've opened it anyway. It's only a bit lumpy.

She pats the edge of the table, so you sit down.

Lena: You're having something in plaster. I don't mind what. What'll it be?`, [
    ["\"My knee. It creaks.\"", `It doesn't creak now. It doesn't bend, either.\n\nLena: Cured.\n\nShe straps it to a wooden stick while it dries, and she ties it off with a small quick knot.`, 4, 1],
    ["\"My ear.\"", `Nobody has ever asked her for an ear. She's very interested. She holds it up with a wooden stick while it dries, and she ties that off with a small quick knot.\n\nYou can hear the sea all evening.`, 4, 1],
    ["\"Your finger, for a change.\"", `She gives you the roll, and she holds out one finger, and she tells you everything that you're doing wrong.\n\nLena: Now a wooden stick, to keep it straight. Now tie it off. Not like that.`, 2, 3]
  ], `Lena: That's how my father did mine. I fell off his scaffold when I was eleven, and I broke this one. He used the stick that he stirred paint with, and the string off his lunch.

She bends the finger for you. It goes very slightly to the left.

Lena: The hospital said that whoever did it ought to think about medicine. What would you have told him?`, [
    ["\"That he'd make a good doctor.\"", `Lena: He fainted at blood. He did that finger with his eyes half shut.\n\nShe looks at it.\n\nLena: I've done thousands since. I've never done a neater one.`, 5, 4, "Lena's father splinted her finger with a paint stick. She says that she has never done a neater one."],
    ["\"That he was scared, too.\"", `Lena: His hands were shaking. Then he started, and they stopped.\n\nShe turns her own hands over, and she looks at them.\n\nLena: I got that from him. I never told him so.`, 5, 6, "Lena's hands stop shaking when she starts to work. She got that from her father."],
    ["Feel the bend in it.", `There's a small step in the bone, under your thumb.\n\nLena: It used to hurt when it was going to rain. So that's one thing that's got better.`, 6, 4, "Lena let you feel where she broke her finger. It used to tell her when it was going to rain."]
  ]],

  boots_elias: [`Elias has spread a cloth on the table, and there are four boots on it. Two of them are yours.

Elias: The left one's fine. The right one's a disgrace. You drag it.

He gives you the right one, and a brush that has hardly any hair left.

Elias: Take your time. I've got until four.`, [
    ["Do it until it shines.", `It takes an hour. He turns it round twice, and he puts it down next to his, so that the toes are level.\n\nElias: That brush has done worse than yours. It did a dog once.`, 2, 3],
    ["Do his boots instead.", `He isn't used to that. He sits there in his socks, with his hands on his knees.\n\nElias: You've missed a bit. Mind that brush. I've had it for years. It did a dog once.`, 4, 2],
    ["\"I don't drag it.\"", `He goes out to the corridor with you, and you walk up and down for him. You drag it.\n\nElias: I knew a dog that walked like that. I did his coat with that brush.`, 4, 1]
  ], `Elias: I was a doorman, at a hotel. A man asked me to hold his dog while he paid for his cab. That was a Sunday. He came back on the Thursday.

He picks a hair out of the brush.

Elias: The dog stood when I stood, and he slept on my feet. Then the man gave me ten for my trouble, and took him. What would you have done?`, [
    ["\"Kept the dog.\"", `Elias: I shut the door on the man. I did do that. Then I opened it again. That was the job.\n\nHe goes on brushing. The boot doesn't need it.`, 5, 5, "Elias had somebody else's dog for four days. He shut the door on the man, and then he opened it again."],
    ["\"Given him back his ten.\"", `Elias: I put it under the dog's collar, when he wasn't looking.\n\nHe thinks that over.\n\nElias: So I suppose that he got it back in the end.`, 5, 4, "Elias had somebody else's dog for four days. He put the man's money under the dog's collar."],
    ["\"What was the dog called?\"", `Elias: Sergeant. I didn't pick it. He came with it.\n\nHe puts your boots down next to your chair, with the toes together.\n\nElias: I called him sir.`, 7, 5, "Elias had a dog for four days, called Sergeant. He called him sir."]
  ]],

  juggle_mira: [`Mira has seven steel nuts in a row on the bench. She's looking up at the ceiling.

Mira: I've never done seven. They have to go up two meters ten, and I've got two meters thirty.

She picks up four in one hand, and three in the other.

Mira: Stand there, please. Shout if one's going to hit me.`, [
    ["\"Left!\"", `She moves her head, and it goes past her into a bucket of bolts. It sounds like a cash drawer.\n\nMira: That's what it used to sound like. They threw coins.`, 3, 2],
    ["Catch the one that gets away.", `You put your hand up, and there it is. It stings for an hour.\n\nMira: Nobody ever caught one before. They threw coins.`, 4, 2],
    ["\"Do six. Six is plenty.\"", `Mira: I can do six.\n\nShe does six. She does it for so long that you have to sit down. At the end you clap, and she looks round to see who it's for.\n\nMira: They used to throw coins.`, 3, 2]
  ], `Mira: I did this outside a railway station, when I was a student. It was for my lunch. I never dropped one. I made about four a day.

She puts the nuts back in their row.

Mira: Then a small boy told me that it was boring. So I dropped one, on purpose. I made forty. What does that tell you?`, [
    ["\"They want to see you try.\"", `Mira: I was trying the whole time.\n\nShe turns one of the nuts over.\n\nMira: They couldn't see it. I ought to have said.`, 5, 5, "Mira juggled outside a station for her lunch. Nobody could see that it was hard, because she never dropped one."],
    ["\"Drop one now.\"", `She throws one up, and she puts both hands behind her back. It hits the deck with a clang.\n\nShe looks at you, to see how it was.\n\nMira: It's still horrible.`, 7, 3, "Mira dropped one on purpose, because you asked her to. She says that it's still horrible."],
    ["\"That you cheated.\"", `Mira: Yes.\n\nShe has been waiting for years for somebody to say so.\n\nMira: I went back the next day, and I did it properly. I made three eighty.`, 5, 6, "Mira once dropped one on purpose, for the money. You told her that it was cheating, and she was glad."]
  ]],

  hide_tomas: [`There's nobody in the corridor. There's a note on the deck, in Tomas's big round writing. I HAVE HIDDEN. COME AND FIND ME. T.

Somewhere over your head, somebody sneezes.

Tomas: That wasn't me.`, [
    ["Look up.", `He's lying along the top of the pipes. He can't get down.\n\nTomas: It was very easy getting up. I've noticed that before.\n\nIt takes twenty minutes, and a ladder.`, 3, 2],
    ["\"Well, he isn't here.\"", `You walk off, with loud feet.\n\nTomas: You could look for a bit longer than that.\n\nHe's on top of the pipes, and he can't get down. It takes twenty minutes, and a ladder.`, 4, 1],
    ["Go and hide as well.", `It's a quarter of an hour before you hear him.\n\nTomas: Is anybody looking?\n\nHe's on top of the pipes, and he can't get down. It takes twenty minutes, and a ladder.`, 4, 1]
  ], `Tomas: I hid on the day that they made me a chaplain. There were two hundred people in the church, and I was up in the tower, behind the biggest bell. I'd decided that they had the wrong man.

He picks some dust out of his beard.

Tomas: The fellow who rang it came up and found me. What do you think he did?`, [
    ["\"He sat down with you.\"", `Tomas: He did. He gave me half of his pork pie. Then he told me that he was due to ring that bell in one minute.\n\nHe shakes his head.\n\nTomas: So I went down. I've never been so quick.`, 6, 5, "Tomas hid in the bell tower on the day that he was made a chaplain. The bell ringer gave him half a pork pie."],
    ["\"He rang the bell.\"", `Tomas: He gave me one minute, and half a pork pie. Then he rang it. I was only as far as the stairs.\n\nHe says that he couldn't hear a word of the service, so he said 'I will' twice, to be safe.`, 8, 3, "Tomas hid in the bell tower on the day that he was made a chaplain. He said 'I will' twice, to be safe."],
    ["\"Did they have the wrong man?\"", `Tomas: I've gone back and forth on it.\n\nHe looks at the pipes, and the ladder, and you at the bottom of it with your sleeves rolled up.\n\nTomas: Not today, I don't think.`, 5, 7, "Tomas once thought that they'd made the wrong man a chaplain. He doesn't think so today."]
  ]],

  leaves_amara: [`Amara has the teapot out, and a tea towel tied round her head.

Amara: You've crossed the water to find me, love. That's only a thing that I used to say. Drink up.

She looks into your cup, and she shuts one eye.

Amara: I see a long black car. What'll we do about it?`, [
    ["\"Who's in it?\"", `Amara: You're driving, love. You've no idea where you are, and there's a man in the back who isn't saying a thing.\n\nShe puts the cup down.\n\nAmara: No. That's not yours at all. That's mine.`, 3, 2],
    ["\"I'll get in. Where's it going?\"", `Amara: That's just it, love. Nobody knows. There's a girl at the wheel, with the map upside down.\n\nShe puts the cup down.\n\nAmara: That's not you at all. That's me.`, 4, 1],
    ["\"That's a tea leaf.\"", `Amara: It's a hearse, love. Have some respect.\n\nShe looks again, and her hand goes up to her mouth.\n\nAmara: It is, you know. It's the very one.`, 4, 1]
  ], `Amara: The man next door did funerals. His driver was sick one summer, so I had the hearse. I was twenty, and I got lost, love, with a man in the back. He was forty minutes late for his own funeral.

She takes the tea towel off.

Amara: And there's his widow at the gate, looking at her watch. What would you have said to her?`, [
    ["\"That I was sorry.\"", `Amara: I did, love. She said, don't be, he was never on time in his life. Then she laughed until she had to hold on to the car.\n\nShe's laughing too, and then she isn't.\n\nAmara: She sent me a card every Christmas.`, 6, 5, "Amara drove a hearse one summer, and made a man late for his own funeral. His widow sent her a card every Christmas."],
    ["\"That he wanted a drive.\"", `Amara: Oh, I wish that I'd had you in the car, love. I only stood there and cried. It was the widow who put her arm round me.\n\nShe wipes the table, and there's nothing on it.\n\nAmara: She sent me a card every Christmas.`, 7, 4, "Amara drove a hearse one summer, and got lost. She wishes that she'd had you in the car."],
    ["\"How do you lose a funeral?\"", `Amara: You take the second left, love, and you're in a quarry.\n\nShe draws it for you on the table, in tea. She needs the whole table.\n\nAmara: He'd a grand view.`, 8, 3, "Amara drove a hearse one summer, and lost a funeral in a quarry. She drew you the way, in tea."]
  ]],

  blind_jiro: [`Jiro has a tea towel over his eyes again. This time he has a ball of string as well. One end is tied to the galley door.

Jiro: I'm going to your cabin. I've never got there in under three tries. So I'm leaving myself a way back.

He holds the ball out, a little to one side of you.

Jiro: Would you let it out behind me, please?`, [
    ["Let it out slowly.", `He gets there on his first try. He feels your door all over, to be sure that it's yours.\n\nJiro: I had help. I'll write that down.`, 2, 3],
    ["Tie it to his belt.", `By the laundry he's wound round a post, twice, like a parcel.\n\nJiro: Please don't cut it. It's good string.\n\nYou walk him round it the other way, and then to your door.`, 4, 1],
    ["Take him the wrong way.", `You lead him past the same pump three times.\n\nJiro: I knew the first time. It ticks. I wanted to see how long you'd go on.\n\nYou take him to your door.`, 4, 1]
  ], `Jiro: We had to draw a map, when I was at school. It was from there to where you lived. I put in every lamp post, and the number on our door. It went up on the wall.

He winds the string up again.

Jiro: One boy came. He'd walked four kilometers, in the rain. I hadn't planned for that. What would you have done?`, [
    ["\"Let him in.\"", `Jiro: I thanked him, and I shut the door. Then I opened it again.\n\nHe puts the string in his pocket.\n\nJiro: He came every Thursday after that. It was nine years.`, 5, 6, "A boy once followed Jiro's map to his door. Jiro let him in, the second time, and he came every Thursday for nine years."],
    ["\"Asked what he thought of it.\"", `Jiro: There was a lamp post missing. He'd counted. We went out and looked at it, with an umbrella.\n\nHe's nearly smiling.\n\nJiro: Nobody had ever checked my work for fun.`, 6, 5, "A boy once followed Jiro's map to his door, and told him that there was a lamp post missing."],
    ["\"Draw me one to your bunk.\"", `It's under your door in the morning. It has the number of steps, and which hatch sticks, and a very small chair at the end.\n\nHe doesn't bring it up. You don't either, until you've been.`, 7, 6, "Jiro drew you a map to his bunk. There's a very small chair at the end of it."]
  ]],

  shirt_sela: [`Sela has the trunk open again. She has put two shirts on the lid.

Sela: I have worn the same shirt for six days. It is time to wash it. So I need a second one. I had not known that it goes on.

She holds one up, and then the other.

Sela: This one is very loud. This one is very soft. Which?`, [
    ["\"The loud one.\"", `It's green, and the pattern looks like an argument. She puts it on over the one that she's wearing.\n\nThen she stops, and turns the collar inside out, and she looks for something.`, 4, 1],
    ["\"The soft one.\"", `It was somebody's best one. The elbows have gone thin. She holds the sleeve against her cheek.\n\nThen she turns the collar inside out, and she looks for something.`, 3, 2],
    ["\"Both.\"", `Sela: Both.\n\nShe says it as if you'd told her that she could keep the ship. Then she turns the collars inside out, one after the other, and she looks for something.`, 4, 2]
  ], `Sela: We had numbers in our collars. I was eleven. Once I found a bit of thread under the number, where there had been a name. Somebody had picked it out. I could still feel the first letter.

She runs her thumb along the cloth.

Sela: There is nothing in this one. I have a needle. What should I put?`, [
    ["\"Your name.\"", `It takes her until supper. The S is backward. She wears the collar turned up, so that it shows.\n\nSela: Nobody will pick that out. I have tied eleven knots.`, 6, 5, "Sela used to have a number in her collar. She has sewn her name in this one, with eleven knots."],
    ["\"What was the first letter?\"", `Sela: It was an R.\n\nShe thinks about it. Then she sews an R and an S, side by side.\n\nSela: She had the number before I did. I do not think that she would mind.`, 5, 6, "Somebody had Sela's number before her, and her name began with an R. Sela has sewn both letters in her collar."],
    ["\"Nothing. It's only a shirt.\"", `Sela: Only a shirt.\n\nShe tries saying it again. Then she throws it on the floor, and she watches it lie there.\n\nSela: That was wonderful.\n\nShe picks it up, and she folds it.`, 7, 3, "You told Sela that it was only a shirt. She threw it on the floor, and she said that it was wonderful."]
  ]],

  tea_vess: [`Vess has the tray out. There's a flower on it, made out of a label.

Vess: Tea's up! That's what you shout. I wasn't allowed to on nights.

She gives you a cup, and she doesn't sit down. She's watching your face.

Vess: Is there anything wrong with it?`, [
    ["\"No. It's lovely.\"", `Vess: Good.\n\nShe goes on watching until you've got to the bottom.\n\nVess: That's what he always said, too. His was horrible.`, 3, 2],
    ["\"It's a bit salty.\"", `She goes white. She takes it off you, and she tastes it.\n\nVess: No, it isn't. Don't do that.\n\nShe sits down.\n\nVess: His was, though.`, 4, 1],
    ["Fall off your chair.", `She screams. Then she kicks your boot.\n\nVess: 1530. The Commander isn't dead.\n\nShe sits down on the floor next to you.\n\nVess: His really did have something in it.`, 4, 1]
  ], `Vess: When I was nine I put salt in the first officer's tea. Four spoons. I wanted to see his face.

She's looking into the pot.

Vess: He drank it all. He said, thank you, Vess, just how I like it. So I had to make it like that every day, for years. I've never closed that case. Did he know?`, [
    ["\"He knew. He liked you.\"", `She doesn't move for a moment.\n\nVess: Every day.\n\nShe gets out her log, and she finds the page. CASE OPEN, it says at the bottom. She looks at that for a while, and she closes it.`, 5, 6, "Vess put salt in the first officer's tea, and he drank it every day for years. You told her that he knew."],
    ["\"No. He really liked it.\"", `She starts to laugh, and it goes on for some time. She has to hold the teapot with both hands.\n\nVess: Four spoons. Every day. I'd have to log him as a walrus.`, 7, 3, "Vess put salt in the first officer's tea, and he drank it every day for years. You told her that he really liked it."],
    ["\"Make me one like his.\"", `She measures it out, four spoons, flat. You drink it all. You say thank you, Vess, just how you like it.\n\nShe looks at your face the whole time, and she finds what she was looking for.`, 8, 5, "You drank a cup of tea with four spoons of salt in it, and you told Vess that it was just how you like it."]
  ]]
});
