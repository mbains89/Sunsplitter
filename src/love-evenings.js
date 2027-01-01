// Sunsplitter — love-evenings.js
// SUN-LOVE-EVENINGS-01: one more evening out with each of the five, for a second run and later. It's the third way of date_<name>
// (src/love-again.js, which takes these in), and it comes before the one that was the second. Nothing is added to a run: it's the same hour.
// Each of them wants something of her own, which isn't you. The three answers are three ways of loving somebody: let her, join in, or look after her.
// PRE, STATE WRITES and the rest as for the first ones (src/scenes-128.js): date_<name> by choice, one of three new values.
// note: what she writes, when the run asks you first (date_ask). late and shared go by the answer that you gave.
// IMAGE: REUSE lena_star_window.jpg, mira_bunk_lamp.jpg, amara.jpg, quiet_sela.jpg, vess.jpg. The ones to make: artifacts/ART_REQUESTS.md.

const LOVE_EVENINGS = {
  // She wants to have done one stupid thing, on purpose.
  lena: {
    image: "images/lena_star_window.jpg", head: "The bridge, three in the morning | An hour out with Lena || Do you stop her?",
    door: "Meet Lena on the bridge, at three in the morning. She says to wear socks.", page: "Break a rule with her", kept: "A hundredth of a degree",
    note: `Lena: The bridge, at three in the morning. Wear socks. We aren't supposed to be there.`,
    text: `It's three in the morning, and you're both in your socks. Lena has the chair on the bridge. You've never seen her sit in it.

Lena: I've never driven anything. There was always a driver. I sat in the back, and I shouted at him.

There's a small wheel by the arm of the chair. It's the trim. It moves the whole ship by a hundredth of a degree, and then it moves it back.

Lena: I've read up on it. It won't hurt anybody. It'll only look like a wobble in the log, and somebody will be cross about it for a month.

You ask her why it has to be tonight.

Lena: Because I've been sensible all my life, and look what it got me. I'd like to have done one stupid thing, on purpose. Are you going to stop me?`,
    answers: [
      ["\"It's all yours. Go on.\"", "drove", { trust: 6 }, `You sit on your hands. Lena turns the wheel. Nothing happens, and then every star in the window moves over, by about the width of a hair. She makes a noise that you've never heard out of her. She turns it back. "That was me," says Lena. "A whole ship. Did you see that? I parked it."`],
      ["Put your hands over hers, and do it together.", "both", { affinity: 6 }, `Her hands are cold, and yours aren't. You turn it, and the stars go over, and there they stay. You can feel her laughing, all down your arm. "We've got to put them back," says Lena. Neither of you does anything about it. "In a minute," she says.`],
      ["\"Do it. I'll say that it was me.\"", "blame", { trust: 3, affinity: 3 }, `"You'd lie to the ship's log for me?" says Lena. She turns the wheel, there and back, and she's looking at you the whole time, so she misses it. She has to do it again. Then she hands you the pencil. "Put that you sneezed," says Lena. So you put that you sneezed.`]
    ],
    late: {
      drove: `Lena has started calling the ship "she". "She pulls to the left," says Lena. She won't say how she knows.`,
      both: `There's a wobble in the course log, at three in the morning, and it's two minutes long. Whenever it comes up, Lena looks at your hands.`,
      blame: `It's in the course log for good. "0304. A hundredth of a degree. Commander sneezed." Lena can't go past the bridge without saying "Bless you".`
    },
    ends: {
      drove: ` She drove the ship once, at three in the morning, in her socks. It was a hundredth of a degree, and she told everybody.`,
      both: ` The two of you moved the stars over once, by the width of a hair, and you put them back late.`,
      blame: ` She steered the ship once, and you signed for it. The log still says that you sneezed.`
    },
    shared: {
      drove: `Lena still tells people that she has driven this ship. She tells them that you were there, too, and that you sat on your hands.`,
      both: `Now and then Lena puts her hands over yours, for no reason, and turns them by the width of a hair. She's always late putting them back.`,
      blame: `When you sneeze, Lena says, "A hundredth of a degree." Nobody else has ever found out why that's funny.`
    }
  },

  // She wants to be able to do it back.
  mira: {
    image: "images/mira_bunk_lamp.jpg", head: "Mira's cabin | An hour out with Mira || What do you tell Mira?",
    door: "Go and see Mira. She has a list of things that you've said to her.", page: "Answer her questions", kept: "The third column",
    note: `Mira: There's no fault. I've got eleven questions, and they're all about you. Please bring a pencil.`,
    behind: `Nobody sleeps in the old cabins now. Mira has hung a heater on the door of hers, for the evening. She says that it's good for one hour and fifty minutes.`, // the ring is frozen (vault_sacrifice: behind)
    text: `Mira is on her bunk with a sheet of paper on her knees. There's a space next to her, and it's the width of one person. "I measured it," she says.

Mira: These are things that you've said to me this month. I've got a column for orders, and a column for jokes. I can't sort the rest.

She reads them out. She doesn't put any expression into it.

Mira: "You've got oil on your nose. Leave it." "I came about the pump." There wasn't anything wrong with the pump. "Is this seat taken?" It was a crate.

There's a third column, and it hasn't got a name on it. She has gone pink, right up to the ears.

Mira: I think that it might be flirting. If it is, I've missed eleven of them, and I'd like to have been there. Is it? I'd want to do it back.`,
    answers: [
      ["\"It's all flirting. Even the pump.\"", "all", { trust: 3, affinity: 3 }, `Mira writes FLIRTING at the top, in capitals, and moves eleven lines across. Then she moves one more. "'Report to me at eight,'" she reads out. You'd meant that one. You'd only wanted a report. "Leave it there," says Mira. "I came at ten to."`],
      ["\"Then do one back. I'm ready.\"", "back", { trust: 6 }, `She thinks for eleven seconds. "Your valves are in very good order," says Mira. Then she watches your face, to see what it does. It does something. "That worked," she says. She writes it down, with the time. "I've got another one. It's about bearings. You'd better sit nearer."`],
      ["Sit down, and move up until there's no space.", "space", { affinity: 6 }, `"That isn't on the list," says Mira. You move up a bit more. She has stopped writing. The pencil has rolled off somewhere, and she hasn't gone after it. "I measured that for one person," she says. You say that it seems about right. She thinks it over, with her head on your shoulder. "Third column," says Mira.`]
    ],
    late: {
      all: `Mira's list is on both sides of the paper now. You say good morning to her. "Third column," says Mira, and she goes on with her work.`,
      back: `"Your valves are in very good order," Mira tells you, when she goes past. She says it out loud, in the corridor. She has been told that it's only about valves if you say it right.`,
      space: `When Mira sits down on a bench now, she leaves a space beside her, and it's a bit too small for you. She measures it first.`
    },
    ends: {
      all: ` She kept a list of every time that you'd flirted with her. It ran to both sides of the paper.`,
      back: ` She taught herself to flirt, with a pencil and a watch. It was always about valves.`,
      space: ` She always left you a space beside her, and it was always a bit too small.`
    },
    shared: {
      all: `Mira still keeps the list. She reads you the new ones on Sundays, with no expression at all, and asks you which column.`,
      back: `"Your valves are in very good order," Mira tells you, most mornings. Nobody else has ever worked out why you go red.`,
      space: `Mira still leaves you a space on the bench that's too small for you, and you still sit in it.`
    }
  },

  // She wants somebody else to do the feeding.
  amara: {
    image: "images/amara.jpg", head: "The galley, late | An hour out with Amara || What do you make for Amara?",
    door: "Go to the galley. Amara says that she's on strike.", page: "Cook her supper", kept: "Amara on strike",
    note: `Amara: I'm on strike tonight, love. Come to the galley after the washing up. Bring clean hands.`,
    text: `Amara is in the galley, and she's sitting down. You've never seen that before. She's on the wrong side of the stove, with both hands flat on the table.

Amara: I'm on strike, love. I've fed the whole lot of you, morning and night, since the ring went. Tonight somebody's feeding me.

There's a pan, and her own ration, and a pinch of something green that nobody's to ask about.

Amara: I won't say a word. I won't get up. If I get up, you're to put me back.

It takes you three tries to light the stove. Behind you, you can hear somebody not saying a word.

Amara: That's too high. I never spoke. That was the pan.

When you look round, she's sitting on her hands.

Amara: Go on, so. What are you making me?`,
    answers: [
      ["\"Beans, my way. Stay on those hands.\"", "mine", { trust: 3, affinity: 3 }, `They're burned on one side and raw on the other. You don't know how you did that, and neither does she. Amara eats every one. There are tears running down her face, and she has to put down the fork twice. "That's the worst thing I ever had in my mouth," she says. "Oh, love. Is there any more?"`],
      ["\"What you used to get at home. Tell me how.\"", "home", { trust: 6 }, `She shuts her eyes to do it. It's her mother's, and it wants nine things, and you've got two. She tells you when to stir, and who'd be at the table, and who'd be late for it. You put it down in front of her. "It's nothing like it," says Amara. She wipes her face with her wrist. "Nobody ever asks me that, love. They ask me what's for dinner."`],
      ["\"Shut your eyes, and open your mouth.\"", "bite", { affinity: 6 }, `"I'm a grown woman," says Amara. She shuts them. She waits there with her mouth open, and one eye not quite closed. You blow on the spoon first. She takes a long time over it. "Salt," says Amara. You reach for the salt, and she's got you by the wrist. "In a minute," she says. "I didn't say stop."`]
    ],
    late: {
      mine: `There's a new line on the galley board, under the rations. STRIKE, it says, EVERY SUNDAY. Under that, in the same writing, it says GOD HELP ME.`,
      home: `Amara has written out her mother's dinner for you, on the back of a ration sheet. Seven of the nine things are crossed out. At the top she has put your name, and COOK.`,
      bite: `Amara won't taste the pot herself any more. She stands there with her eyes shut and her mouth open until you notice.`
    },
    ends: {
      mine: ` You cooked for her once, when she was on strike. It was the worst thing that she'd ever eaten, and she asked for more.`,
      home: ` You made her mother's dinner for her once, with two of the nine things that it wanted.`,
      bite: ` She went on strike once, for a night, and you fed her with a spoon. It took a good while.`
    },
    shared: {
      mine: `Amara goes on strike every Sunday, and you cook. You haven't got any better at it. She'd be sorry if you did.`,
      home: `You've nearly got her mother's dinner right by now. "It's nothing like it," says Amara, every time, and she has a second plate.`,
      bite: `Amara won't say what's for supper until she has tasted it, and she won't taste it unless you've got the spoon.`
    }
  },

  // She wants to do something badly, and to be told so.
  sela: {
    image: "images/quiet_sela.jpg", head: "An empty cabin | An hour out with Sela || What do you do about your foot?",
    door: "Go to the empty cabin next to Sela's. She would like to be bad at something.", page: "Dance with her, badly", kept: "Dancing, badly",
    note: `Sela: I would like to be bad at something. Please come to the empty cabin next to mine, and shut the door behind you.`,
    behind: `Nobody sleeps in the old cabins now. Sela has carried a heater up here in both arms, and there's still frost on the inside of the lamp.`,
    text: `It's the empty cabin next to Sela's. She shuts the door behind you, and tries it. "Nobody is to see this," she says.

There's a handset on the floor, turned up as far as it goes. The ship is playing something on it, with a crackle.

Sela: When I carry the lamp, people tell me that I am graceful. I am careful. It is not the same thing. I would like to do something badly, and not be forgiven for it.

Sela: I have chosen dancing. I have never done it. I expect to be very bad.

She puts one hand on your shoulder, and the other one in yours. She looks down at her feet. They don't do anything.

Then they both do, and one of them comes down hard on yours. She looks up, and she waits.

Sela: Well? Was that bad?`,
    answers: [
      ["\"That was terrible. Do it again.\"", "terrible", { trust: 6 }, `Her whole face lights up. "Was it?" says Sela. She does it again, and it's worse. She goes left when the music goes right. She walks you into the bunk. "And that?" she says. You tell her that it was a disgrace. Nobody has ever said that to her. She's laughing so hard that she has to hang on to your jacket.`],
      ["Step on her foot.", "even", { trust: 3, affinity: 3 }, `Sela looks down at it. "That was on purpose," she says. You say that you'd never. She considers that, and then she stamps. After that it isn't dancing, by anybody's rules. The handset gets kicked under the bunk, and goes on playing there. "I have won," says Sela, out of breath. She hasn't.`],
      ["Stop dancing, and just hold her.", "still", { affinity: 6 }, `The music goes on, and you stand there together in the middle of it. Her head fits under your chin. "We are not doing anything," says Sela, after a while. No, you say. "We are very good at it," says Sela. She sounds a little put out. The music has been over for some time before she lets go.`]
    ],
    late: {
      terrible: `Sela has stepped on your foot every morning this week. She does it on her way past, and then she waits. "Terrible," you say, and she goes off to her work, delighted.`,
      even: `There's a score on the inside of Sela's door, in chalk. It's for stamping. She keeps it herself, and she's a long way ahead.`,
      still: `Sometimes there's music on the handset, and Sela comes and stands in front of you with her arms out. Neither of you moves. She says that she has been practicing.`
    },
    ends: {
      terrible: ` She danced with you once, with the door shut, and you told her that it was terrible. She never forgot how kind that was.`,
      even: ` The two of you danced once, for about a minute. After that it was stamping, and she says that she won.`,
      still: ` You took her dancing once, and neither of you moved.`
    },
    shared: {
      terrible: `Sela dances with you in the evenings, with the door shut. She hasn't got any better. She asks you, and you tell her so.`,
      even: `When there's music, Sela comes over and stamps on your foot. She's eleven ahead, and she'll tell you so.`,
      still: `When there's music, you and Sela stand quite still in the middle of it. She calls it dancing.`
    }
  },

  // She wants to be ordinary.
  vess: {
    image: "images/vess.jpg", head: "Your cabin | An hour out with Vess || What do you say when you come in?",
    door: "Go back to your cabin. Vess is in there, being ordinary.", page: "Have an ordinary evening", kept: "An ordinary evening",
    behind: `Nobody sleeps in the old cabins now. There's a heater on in yours tonight, all the same, and the door is open.`,
    text: `Vess is on the end of your bunk, with her hands on her knees. She has hung your other jacket on the back of the chair. She has made you a cup of something, and it has gone cold.

Vess: I'd like an ordinary evening, please. I listened to other people's for six years, on the old recordings. They come in. They're tired. They don't even look at each other. It sounded wonderful.

She has a list. You can read it from here. YOU'RE LATE. HOW WAS YOUR DAY. YOU NEVER LISTEN. GOOD NIGHT.

She sends you out, and you come in again. She's standing with her back to you, doing something to the cup.

"You're late," says Vess.

She says it very well. Then she turns round to see how it went, and she's beaming.

Vess: Now it's you. What do you say?`,
    answers: [
      ["\"It was your turn to take the bins out.\"", "bins", { trust: 3, affinity: 3 }, `"It was not!" says Vess. "I did them on Tuesday!" There aren't any bins. You say that she always says that. She says that you never listen. She says that she's going to go and sleep in the relay bay, and she gets as far as the hatch. Half a beat. "I don't want to go," says Vess. "Can we do the part where they make it up?"`],
      ["\"Long day. Move up.\"", "tired", { trust: 6 }, `You take off your boots, and you sit down, and you shut your eyes. Nobody says anything. After a while she leans on you, carefully, as if you might ring. "Are we being bored?" says Vess. You tell her that you think so. "It's marvelous," she whispers. She lasts nine minutes, and then she has to get up and log it.`],
      ["Kiss her on your way past, and don't stop.", "hello", { affinity: 6 }, `You do it on the way to the shelf, and then you drink what's in the cup. When you turn round, she hasn't moved. She has one hand on the place. "You didn't even look," says Vess. "You did it as if there'd be more." She sits down on the bunk. "Could you go out again," she says, "and come in?"`]
    ],
    late: {
      bins: `"It was your turn to take the bins out," says Vess, on the open channel, whenever you're late. Nobody has ever seen a bin.`,
      tired: `Most evenings there's the same line in Vess's log. "Sat. Nothing happened." She has underlined it every time.`,
      hello: `You kiss Vess on your way past now, and you don't stop. She has logged it nineteen times. Beside each of them she has put ORDINARY.`
    },
    ends: {
      bins: ` The two of you had a long quarrel once, about whose turn it was to take the bins out. There were never any bins.`,
      tired: ` She asked you for an ordinary evening, and she got one. Nobody was ever so happy to be bored.`,
      hello: ` You kissed her once on your way past, without looking. She made you go out and come in again.`
    },
    shared: {
      bins: `You and Vess still quarrel about whose turn it is to take the bins out. She has drawn up a rota. There still aren't any bins.`,
      tired: `Most evenings nothing at all happens to you and Vess. She puts it in the log, and underlines it.`,
      hello: `You come in, and you kiss Vess on your way past, and you don't stop. Some days she still sends you out to do it again.`
    }
  }
};
