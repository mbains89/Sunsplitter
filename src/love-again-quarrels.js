// Sunsplitter — love-again-quarrels.js
// SUN-QUARREL-AGAIN-01: the quarrel with each of the five, and the making up, another way, for whoever has had it in an earlier run.
// How a way is written and when it comes: src/love-again.js, which takes these in. What it's about stays (the watch that you stood for her, the
// valve, the onion, not being asked, the switch), and so does what each answer leads to, because the later lines and the endings speak of it
// (QUARREL_LEFT, quarrelLateLine and quarrelRemainsLine in src/scenes-126.js, SHARED_QUARREL in src/partner-endings.js).
// The making up goes with the quarrel that you had in this run (`when`), and has its own first line for how that one was left.
// door, kept: how it's put in the corridor, and on her page afterward.
// STATE WRITES: none of its own; the buttons are the first way's.

const quarrelWas = lines => lines[state.flags.quarrel] ? `${lines[state.flags.quarrel]}\n\n` : "";

const LOVE_QUARRELS = {
  quarrel_lena: { more: [{
    head: "The watch board | A quarrel with Lena || What do you say for yourself?",
    door: "Go up for the early watch. Lena's already there, and she has the roster.", kept: "The quarrel over a letter L",
    text: () => `Last night you told Lena that the roster had been changed. The early watch was yours now, you said. You didn't say who had changed it.

At ten to six she's at the board before you, in her coat, with two cups of her terrible tea.

Lena: Good morning. I'm here to meet the person who changed the roster.

She holds it up. You'd done your best with the handwriting.

Lena: That isn't how I make an L. I've been looking at it since four o'clock. I had a lovely long evening, so that I'd sleep in. I thought that you were being nice.

She isn't laughing. ${quarrelFact("lena")}

Lena: It starts with a watch. Then somebody's cutting up your dinner. Whose name is that? Go on. Read it out.`,
    labels: [null, null, "\"We'll do this when you've slept.\" Go."],
    replies: [
      [{ who: "lena", text: `"I'll say," says Lena. "I'll say it out loud, and then I'll fall over, and you can all clap. Until then it's my name, and it's my watch." She drinks her tea. Then she drinks yours.` }],
      [{ who: "lena", text: `"You're sorry that it was a bad L," says Lena. She rubs it out, and writes her name in again, slowly, and she makes you hold the cup while she does it. "Patients lie to me," she says. "I don't mind it from patients."` }],
      [{ who: "lena", text: `"I have slept," says Lena. "That's what's wrong. Somebody arranged it." You can hear her all the way down the ladder. She's reading out the board, very clearly, one line at a time, to nobody.` }]
    ]
  }] },
  mend_lena: { when: () => loveWay("quarrel_lena"), more: [{
    image: "images/observation_bridge_alt_3.jpg", head: "The watch board | Making up with Lena || What do you do with the pencil?",
    door: "Go and find Lena. She never came back from her watch.", kept: "Under the board",
    text: () => `${quarrelWas({ said: `She has stood every watch since then, and nobody has dared to say a word.`, sorry: `Her name's back on the roster. She checks it every night, and she starts with the L.`, left: `There has been one cup at the board in the mornings, and it hasn't been yours.` })}She should have been back an hour ago. You find her on the deck, under the board, with her back against the wall and the roster on her knees. She isn't hurt. She's only cross.

Lena: I sat down for a minute. That was at four. The ship got on very well without me. I'm quite offended.

Lena: I was right, you know. It was my watch. I was right, and I slept through it. I can't work out whose side that's on.

There's a pencil behind her ear. She holds it out to you without looking.

Lena: You'd better have this. What are you going to do with it?`,
    labels: ["\"Nothing. I'll wake you, and you can tell me to go away.\"", "Write her in for every early watch there is.", null],
    replies: [
      [{ who: "lena", text: `"I will," says Lena. "I'll use words." She has you put WAKE HER FIRST along the bottom, in your own handwriting this time. "That's a dreadful W," she says. She leans on you to get up. Once she's up, she doesn't stop.` }],
      [{ who: "lena", text: `"That's seven," says Lena. "I'd be dead by Sunday." She lets you get to the end of it. Then she takes the pencil back, and crosses out six, and puts your name in. She keeps Wednesday. "I like Wednesdays," she says. "You can bring the tea."` }],
      [{ who: "lena", text: `"Of course I would," says Lena. "And I'd have done the L properly." It's nearly a joke. Neither of you finishes it. She gets up by herself, by way of the stool and the edge of the board. You stand there with your hands at your sides, and you both notice them.` }]
    ]
  }] },

  quarrel_mira: { more: [{
    door: "Ask Mira what she's holding. It looks like the handle off a valve.", kept: "The handle off a valve",
    text: () => `Something cold wakes you up. It's the handle off the aft valve, and it's on your chest. Mira is sitting on the edge of the bunk with her boots on, and a torch.

Mira: It was shut. That's the handle. I took it off, so that I'd know.

You say that you'd told her that it was shut.

Mira: You told me at one minute past midnight. You hadn't been to look. I asked you just now how you knew. You said, "Mm."

${quarrelFact("mira")}

Mira: Nobody else gets to tell me that a thing's shut. I go and look. With you, I'd stopped looking. I liked it. So I need to know. Did you know, or did you guess?`,
    labels: [null, "\"I guessed. I'm sorry.\"", "\"It's four in the morning.\" Turn over."],
    replies: [
      [{ who: "mira", text: `"There are only two answers," says Mira. "You'd get half of them right if you were a spoon." She takes the handle off your chest, and it leaves a ring. She goes to put it back on the valve, and she's so cross that she forgets the torch.` }],
      [{ who: "mira", text: `"Thank you," says Mira. "That's the first one that I don't have to check." She gets out her pencil. "What else did you guess?" You tell her about the filters, and the hatch on three. She waits. She has turned over to a clean page.` }],
      [{ who: "mira", text: `"It's ten past," says Mira. You can feel her sitting there. After a long time the bunk gets lighter, and the hatch shuts. You've got a valve handle in bed with you, and you don't sleep either.` }]
    ]
  }] },
  mend_mira: { when: () => loveWay("quarrel_mira"), more: [{
    door: "Go home to Mira. She's in your bunk, and it's covered in paper.", kept: "Ninety-five in a hundred",
    text: () => `${quarrelWas({ said: `You've told her a dozen things since then. She has gone to look at each of them, and come back, and said, "Correct."`, sorry: `Since then, every time that you've told her something, she has asked you, "Is that a guess?" You've got quite good at saying yes.`, left: `She hasn't asked you since then whether anything is shut.` })}Tonight there's paper all over your bunk, and Mira's in the middle of it. It's a list. It wouldn't fit on one sheet.

Mira: It's everything that you've ever told me. I've been round and checked. It took me nine nights.

There's a tick beside nearly all of them.

Mira: You're right ninety-five times in a hundred. I'm right ninety-six. I'd thought that it would be more.

She has cleared a space for you to sit down.

Mira: I don't want to check you. I only want to know which ones to check. How do we do that?`,
    labels: ["\"If I don't know, I'll say that I think so.\"", "\"We start with that valve. Both of us.\"", "\"Nine nights? Mira, that isn't normal.\""],
    replies: [
      [{ who: "mira", text: `"'Yes' means that I needn't look," says Mira. "'I think so' means look." She writes it at the bottom of the list, and has you read it back to her. Then she tests it. "Are you cold?" she says. You think so. She looks very pleased, and she goes and gets the blanket.` }],
      [{ who: "mira", text: `It's forty meters, in your socks. You put your hand on the valve, and she puts hers on top. "Shut," says Mira. "Shut," you say. "That's better than a tick," she says. She leaves her hand where it is. After a while it's fairly clear that nobody's looking at the valve.` }],
      [{ who: "mira", text: `"It was nine nights of not being sure," says Mira. "That's what I always used to have." She starts to pick up the paper. She does it in order, so it takes a long time. You hold the hatch open for her, because you can't think of anything else to do.` }]
    ]
  }] },

  quarrel_amara: { more: [{
    head: "The galley | A quarrel with Amara || What do you say for yourself?",
    door: "Sit down where Amara tells you. She has called you \"Commander\".", kept: "The quarrel over an onion skin",
    text: () => `Amara puts a bowl down in front of you. There's nothing in it but a bit of onion skin.

Amara: That's your supper from last night. I thought that you'd like to see it.

Last night she asked you whether you'd eaten. You said that you had, and that it was lovely.

Amara: There was an onion in it. It was the only one. I've been minding that onion since before the ring went. I asked them all how they'd liked it, and you said, "What onion?"

${quarrelFact("amara")}

Amara: I don't mind that you gave it away. I mind that you looked me in the eye, with your stomach growling, and told me that it was lovely. What did you have last night, Commander?`,
    labels: ["\"Nothing. Somebody else needed it more.\"", "\"Nothing. I'm sorry.\"", "\"They need me on the bridge.\" Go."],
    replies: [
      [{ who: "amara", text: `"I'm sure that they did," says Amara. "If you'd told me, I'd have cut something in half. It's all that I do. Did you think I'd say no?" She takes the bowl back, with the skin in it. "That's the end of the onion," she says. "I hope that it was lovely."` }],
      [{ who: "amara", text: `"Nothing," says Amara. "There. It didn't kill you to say it." She goes off, and she comes back with half of her own dinner. She puts it down in front of you, and sits across from you with her arms folded, and she doesn't call you "love" until it's gone.` }],
      [{ who: "amara", text: `"They do, Commander," says Amara, very politely. She calls you that for the rest of the day, in front of everybody. By supper people are looking at you, to see what it was that you did.` }]
    ]
  }] },
  mend_amara: { when: () => loveWay("quarrel_amara"), more: [{
    door: "Look in on Amara. There's a noise from in there, and it isn't the pump.", kept: "She said that it was lovely",
    text: () => `${quarrelWas({ said: `Every night since then she has asked you what was in your supper, and you've had to tell her, like a child at school.`, sorry: `You've finished every bowl since then, and turned it upside down to show her.`, left: `You've been "Commander" ever since.` })}It's late, and there's a noise in the growing bay. It's somebody's stomach.

Amara's sitting on an upturned tray, with one hand pressed against it. There's a full bowl on the shelf beside her, with a cloth on top.

Amara: That's yours. You were late. Don't be looking at me. I had mine hours ago, and it was lovely.

Nobody speaks. Her stomach does it again.

"Ah, no," says Amara. She puts both hands over her face. "I said 'lovely'. Did you hear me? I said it just like you."

She looks out at you between her fingers.

Amara: Well, go on, love. Say it. I would.`,
    labels: ["Get two spoons. \"One bowl. You first.\"", "Sit down on her feet until she has eaten it all.", null],
    replies: [
      [{ who: "amara", text: `She watches you, and you watch her, and nobody can cheat. "That's how we'll do it, so," says Amara. "Nobody's eaten unless somebody saw." There's one bean left at the end. You push it over to her, and she pushes it back. In the end you both leave it, out of manners.` }],
      [{ who: "amara", text: `"You're a ton weight," says Amara. You tell her that you'll move when you can see the bottom of the bowl. So she eats it, and she complains about the cook the whole way down. Then you can see the bottom of the bowl. You don't get up for a good while after that.` }],
      [{ who: "amara", text: `"It's different," says Amara. "I'm the cook." It's a poor sort of answer. She knows that, and she's too tired to look for a better one. She puts the bowl up on the high shelf. Her stomach goes again, and neither of you says a word about it.` }]
    ]
  }] },

  quarrel_sela: { more: [{
    head: "The galley | A quarrel with Sela || What do you say for yourself?",
    door: "Ask Sela what's wrong. She has told you that she isn't speaking to you.", kept: "She wasn't speaking to you",
    text: () => `Sela isn't speaking to you. You find out at breakfast, because she tells you.

Sela: I am not speaking to you. I thought that I should say so, in case you had not noticed.

You ask her how long it has been.

Sela: Since the vault. You have been very busy.

You'd thought that she was tired.

${quarrelFact("sela")}

Sela: I was on the intercom the whole time. I heard all of the others say what they wanted. I had my mouth open. Then I heard the switch.

She has both hands round her cup, and the tea's shaking.

Sela: Why did you not ask me?`,
    labels: [null, "\"I don't know. I'm sorry.\"", "\"It's done, Sela. I can't undo it.\" Go."],
    replies: [
      [{ who: "sela", text: `"I know," says Sela. "I have said that to myself every night since then. I do not need you to say it as well." She gets up, and takes her cup with her. Then she has to come back for the saucer. She's too angry to carry both.` }],
      [{ who: "sela", text: `Sela thinks about that. "I had got ready for you to have a reason," she says. "I do not know what to do with this." She drinks some of her tea. "I am going to go on not speaking to you," she says. "I will tell you when I have finished."` }],
      [{ who: "sela", text: `"No," says Sela. "But you could have sat down." You hadn't noticed that you were standing. You've got your jacket in your hand. She watches the jacket the whole time that you're putting it on.` }]
    ]
  }] },
  mend_sela: { when: () => loveWay("quarrel_sela"), more: [{
    door: "Let Sela in. She has come to tell you that she has finished.", kept: "She'd finished",
    text: () => `${quarrelWas({ said: `She has said "please" to you since then, and "thank you", and nothing in between.`, sorry: `Every morning since then she has told you that she hasn't finished yet.`, left: `You've sat down every time since then. She has seen you do it.` })}There's a knock. It's Sela, with her cup.

Sela: I have finished. It was this afternoon, at about three. I wanted to tell you something about the yellow, and I had set off to find you before I remembered.

You ask her what it was about the yellow.

Sela: It was too green. It does not matter now.

She comes in, and sits down next to you. There are two crumbs on the table, and she lines them up.

Sela: I was right to be angry. I do not want it to have been for nothing. There ought to be something left over from it. What do people do with that?`,
    labels: [null, "\"They get to ask for something.\"", "\"Nothing. I'm just glad it's over.\""],
    replies: [
      null,
      [{ who: "sela", text: `She has it ready. "When there is a switch," says Sela, "you will stop first, and you will say my name, as a question." You try it. "Sela?" you say. She considers it very carefully, for as long as she likes. "I have nothing to say," says Sela. She has never looked so pleased. "Again, please," she says.` }],
      [{ who: "sela", text: `"I said that I had finished," says Sela. "I did not say that it was over." She explains the difference to you, quite kindly. It takes her three sentences. Then she rinses out her cup, and dries it, and takes it home with her.` }]
    ]
  }] },

  quarrel_vess: { more: [{
    door: "Ask Vess about the label. She has tied one to your headset.", kept: "Found off",
    text: () => `Your headset's on its hook. There's a label tied to it, in Vess's writing. FOUND OFF, it says. 0600.

Vess is standing next to it, very straight.

Vess: I want to report a fault. I called you at six, and nobody was there. I called forty-one times. I checked the cable. I checked the relay. Then I came down here, and I checked the switch.

You'd switched it off. You'd wanted to sleep until seven, and you tell her so.

Vess: I know. It's a good switch. There's nothing the matter with it. I'd been hoping that there was.

${quarrelFact("vess")}

Vess: I'd have let you sleep. I'd have been quiet. Why didn't you just say?`,
    labels: [null, null, null],
    replies: [
      [{ who: "vess", text: `"I've got a table of when you sleep," says Vess. "That's how I knew that it wasn't like you." She tries to take the label off, and she can't undo the knot. So she goes away with the label, and the headset, and the hook.` }],
      [{ who: "vess", text: `"Don't promise me things about a switch," says Vess. "I'd believe you. Then one night you'd be tired." She hangs it back on its hook, and puts it straight. She goes three steps, and she comes back and puts it straight again.` }],
      [{ who: "vess", text: `"Noted," says Vess. She writes it on the label, under FOUND OFF, with the time. Then you can hear her going away down the corridor, at a walk. You've never known her to walk.` }]
    ]
  }] },
  mend_vess: { when: () => loveWay("quarrel_vess"), more: [{
    door: "Answer your headset. It's midnight, and Vess says that it's a test.", kept: "Going quiet",
    text: () => `${quarrelWas({ said: `The headset was back the next day, on its hook. She hadn't waited to see you find it.`, sorry: `You've left it on every night since then. In the mornings she has asked you whether it was comfortable.`, left: `The label's still on your headset. Neither of you has taken it off.` })}At midnight it clicks on by itself.

Vess: This is a test. Don't get up.

You can hear her breathing. You can hear it twice. She's outside your hatch as well.

Vess: I've been reading the Dawnbreak book. We had a thing for this. When you went off the air you said, "Going quiet." Then somebody said, "Good night." So when it was off, it wasn't nobody. It was somebody who'd gone to bed.

Half a beat.

Vess: I'd forgotten. When there was only me, there was nobody to say it to.

She leaves a gap for you. She isn't very good at waiting.

Vess: Are you still there?`,
    labels: ["\"Commander, going quiet.\"", "Open the hatch, and hand her the headset.", null],
    replies: [
      [{ who: "vess", text: `"Good night, Commander," says Vess, in your ear, and outside. You turn the switch. Nothing terrible happens. "Oh," says Vess, through the hatch. "That works." It's quiet for a bit. "It's quite cold out here," she says, and you get up and let her in.` }],
      [{ who: "vess", text: `She's sitting on the deck in a blanket. You tell her to keep it, and that if you're asleep she's to come and knock. Vess looks at the two headsets. "At six?" she says. At six. "With the pressure?" With the pressure. At six there's a knock, and then the pressure, and then two very cold feet.` }],
      [{ who: "vess", text: `"It isn't permission," says Vess. It comes through the hatch and the headset, not quite together. "It's two words." In the morning there's a drop of paint on the switch, so that you can find it in the dark. Neither of you says anything about it.` }]
    ]
  }] }
};
