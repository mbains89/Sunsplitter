// Sunsplitter — love-again-almost.js
// SUN-ALMOST-AGAIN-01: the slow beginning (src/scenes-124.js), another way, for whoever has had it with her in an earlier run: the hour that
// nearly gets somewhere, and the first evening after it. How a way is written and when it comes: src/love-again.js, which takes these in.
// What the endings and What Remains speak of stays: the whiskey, the jar of washers, the note that the ship sings, the strawberry, the handprint,
// the circle that only two people can see, and the walk. The evening goes with the hour that you had in this run (`when`).
// STATE WRITES: none of its own; the buttons are the first way's.

const almostWay = () => almostWith() ? loveWay(`almost_${almostWith()}`) : 1;

const ALMOST_DATES_AGAIN = {
  lena: {
    text: () => `There's a crate by the observation window, with a clean surgical drape over it, and a card in a clip. RESERVED, it says. There's nobody else up here.

Lena: There's the soup, or there's the soup. I've had the soup.

There's a specimen jar in the middle, for washers. Anything medical costs you one.

Lena: Your color's better. Damn.

That's five, and you've only just sat down.

${state.dying && state.dying.lena ? `Lena: I've got months, and we both know it, so I'll skip a bit. I like this. I was going to work up to saying so.` : `Lena: Somebody always comes and gets me, round about now. I keep listening for them.`}

Nobody comes. There's only the window, and the soup going cold.

Lena: Nobody's bleeding. I don't know what comes after the soup. Do you?`,
    kiss: [`Kiss her. That's what comes after the soup.`, `Your elbow goes in the soup. Neither of you looks down to see.`, `Lena: My temperature's gone up.\n\nShe hears what she has said. She feels about for a washer, without letting go of your collar, and drops it in the jar.`],
    wait: [`"We come back tomorrow. I'm told there's soup."`, `Lena: I'll have to see whether they can fit you in.\n\nShe gets out the ward diary, and it's empty all the way down. She writes you in for tomorrow. Then she writes you in for the rest of the month, in case there's a rush.`],
    friend: [`"Friends do the washing up."`, `She looks at you for a second or two. Then she nods, and hands you the cloth.\n\nLena: You wash, then, friend. I've got doctor's hands.\n\nShe thinks about that, and she puts a washer in the jar.`]
  },
  mira: {
    text: () => `It's five to three in the morning. Mira is at your hatch in her coat, with yours over her arm.

Mira: It isn't an emergency. I thought that I'd better say that first. People run.

She takes you down behind the drive bay, where one of the big ribs of the hull comes in through the wall. She has put a cushion there, and a blanket. You sit with your backs against the metal.

Mira: Ten past three. The sun side cools, and it shortens by two millimeters. She makes a noise about it.

It comes up through your back. It's one low note, and it lasts for eleven seconds. You feel it in your ribs before you can hear it.

Mira: I always came by myself. I never knew if it was as good as I thought it was.

She has turned right round, so that she can see your face.

Mira: Is it?`,
    kiss: [`"It's better." Kiss her.`, `Her watch goes off. Neither of you does anything about it.`, `Mira: I hadn't planned that until next week.\n\nShe turns off the watch, and she thinks.\n\nMira: I'd like to change the plan.`],
    again: `Mira: I'd expected that to be the same as before.\n\nShe turns off the watch.\n\nMira: It wasn't. I'll need to do some more of them.`,
    wait: [`"I'd have to hear it again, to be sure."`, `Mira: That's what I'd say. You can't go by one reading.\n\nShe gets out her pencil, and rules two columns, one for her and one for you. She puts in tonight.`],
    friend: [`"It is. Thank you for showing a friend."`, `Mira: A friend.\n\nShe tries it, to see if it fits, and it seems to.\n\nMira: Then I was right about the note, and I've got a friend. That's a good night. You can keep the cushion.`]
  },
  amara: {
    text: () => `"Pick a hand," says Amara. She has them both behind her back.

You pick the left one, and there's nothing in it. You pick the right one. There's nothing in that, either.

Then she turns her head. It's tucked in over her ear, on its own bit of stalk. It's the first strawberry off the plant.

Amara: I've had it hid for nine days. I told them all that it was a bulb.

You have to stand very close to get it out of her hair. You bite it in two. You've got the bigger half, and she won't have it back.

Amara: A fella brought me to a hotel once. There was a harp. All that I could think was, who waters the palm trees?

There's juice on your chin, and she's looking at it.

Amara: Well, love? Are you only going to stand there?`,
    kiss: [`"No." Kiss her.`, `After a while you can't tell which of you is the strawberry.`, `Amara: There, now.\n\nShe gives you a clap on the back, with a hand that has been in the soil all day. She has a look at what it did to your shirt, and she has to hold on to the bench.`],
    wait: [`"I'm waiting for the next one."`, `Amara: You'll be a while. It's the size of a pea.\n\nShe gets a pencil, and she puts your initials on the pot.\n\nAmara: That's yours, so. You've to talk to it every day, or it'll sulk. So will I.`],
    friend: [`"I'm standing here being your friend."`, `She lets out a long breath. Then she wipes your chin with her sleeve, hard, the way you'd do a child's.\n\nAmara: Then I've a friend with a dirty face. That'll do me, love. I was only dreading that you'd be polite.`]
  },
  sela: {
    text: () => `Sela has come to take you for a walk. She has made a plan of it, and she gives you a copy.

It says: 1. KNOCK. 2. SAY SOMETHING NICE. 3. WALK. 4. SEE.

Sela: You have very clean ears.

That was number two. So you walk. She tells you what each of the pipes is for. There's one that isn't for anything. Somebody drew it by mistake, and somebody else built it. She pats it on the way past.

At the far end there isn't any more ship. You both look at the wall.

Sela: This is where the plan stops. I wrote "see". I did not know what I would see.

She looks at you, and at the paper, and she turns it over, in case there's something on the back.

Sela: Is it going well? I cannot tell from in here.`,
    kiss: [`"It is. Come here." Kiss her.`, `The plan gets squashed between you. She doesn't let go of it.`, `Sela: Oh. That is what the number was for.\n\nShe finds her pencil, and writes it in, next to the four. Her hand isn't quite steady.`],
    again: `Sela: I knew about that. I had not thought of it as part of a walk.\n\nShe finds her pencil, and writes it in, next to the four.`,
    wait: [`"Very well. Leave number four blank."`, `Sela: Then we will have to do one to three again.\n\nShe's delighted. She takes your arm, and starts you back the way that you came, a good deal slower. She does all of the pipes again, from the other side.`],
    friend: [`"It's going well. It's a walk with a friend."`, `She writes FRIEND next to the four, and blows on it.\n\nSela: That is a good thing to find at the end. I had thought that it was only going to be a wall.\n\nShe has a biscuit that she was saving for afterward. She gives you half.`]
  }
};

const LOVE_ALMOST = {
  almost_lena: { more: [{
    text: () => `Lena has drawn the curtain round the second cot. There's nobody else in medbay. "It's for the atmosphere," she says. "It's the only thing I've got that's anything like a restaurant."

She pours the whiskey into two medicine cups, up to the first line.

Lena: I don't drink with patients. So you aren't one. For the next hour I don't know a thing about your knees.

You: What would you like to know instead?

She hasn't got that far. She looks at you over the top of the cup, and it goes on for some time.

"That," says Lena. She picks up your hand. There's an old scar across the back of it. "I've wondered since the day that I washed the blood off you. It isn't in your notes."

You tell her. It isn't much of a story. She runs her thumb along it, from one end to the other, and then she goes back to the beginning.

"It healed badly," she says, not very loudly. You're sharing a pillow to lean on, and neither of you is leaning on it.

The curtain goes back with a rattle. It's somebody with a nosebleed.`,
    labels: [`Pull the curtain shut again.`, `"Show me one of yours."`, `"I've got more. They'll need an hour each."`],
    replies: [
      [{ who: "lena", text: `"Pinch it, and lean forward!" Lena shouts, through the curtain. She hasn't moved, and she hasn't let go of your hand. You get about ten more seconds. "I really will have to look at that," she says. She finishes your whiskey on the way out.` }],
      [{ who: "lena", text: `Lena rolls up her sleeve. There's a row of small round ones. "Chip pan," she says. "I was fourteen, and I was helping." She has never told anybody. People like a doctor to have a better one. Then she goes and holds somebody's nose.` }],
      [{ who: "lena", text: `"How many?" says Lena. You tell her that you've never counted. She gets out the prescription pad, and writes REPEAT on it, and underlines it twice. "I'm very thorough," she says. She goes out through the curtain with her chin up.` }]
    ]
  }] },
  almost_mira: { more: [{
    head: "Engineering | An hour with Mira || What do you do about the hiss?", kept: "With your eyes shut",
    text: () => `Mira has her boots off. You've never seen her without them. She's wearing odd socks.

"It's 26 degrees," she says. "People take things off." She hears that. "Boots," says Mira. "I meant boots."

She has thought of a game. You have to shut your eyes. She gives you something, and you tell her what it is.

The first one's cold, and it has a thread on it. It's a bolt. The second one's a spring. You get the washer as well, and you get the fuse.

"Now a hard one," says Mira.

It's warm. It has five ends to it. It's her hand, and neither of you says so.

"Take your time," says Mira. Her voice has gone very low.

You take your time. You do each of the fingers. There's a small burn on the side of the thumb. There's a pulse, and it's going like a pump.

When you open your eyes, she's a good deal nearer than the game needs. Over her shoulder a needle drops by one, and something begins to hiss.`,
    labels: [`Shut your eyes again. "I haven't finished."`, `Pick up the wrench. "What's this one called?"`, `"It's a hand. I'd know it anywhere now."`],
    replies: [
      [{ who: "mira", text: `"It's hissing," says Mira. She doesn't take her hand away. You get as far as the wrist. "It's hissing louder," she says, and she sounds heartbroken. Then she's gone, in her socks, and you hear her hit something.` }],
      [{ who: "mira", text: `"A nineteen," says Mira. You pass her things, and she does the whole pipe with her eyes shut, to show you that she can. "You could ask me what any of it's called," she says, from underneath. "I'd like it if you did."` }],
      [{ who: "mira", text: `Mira looks at it, as if it had only just been delivered. "That's correct," she says. She goes and shuts the valve. When she comes back she puts the hand in her pocket, carefully, and she keeps it there for the rest of the watch.` }]
    ]
  }] },
  almost_amara: { more: [{
    kept: "One pair of gloves",
    text: () => `There's one pair of gloves in the growing bay, so you get the left one, and Amara has the right. You make the holes, and she drops in the beans. She says a name over each of them.

You: Who's that one?

"Father Doyle," says Amara. "He'll be late up."

You go along the row on your knees, side by side. She says that your end of it has drink taken. Her hair's coming down, and she blows it out of her eyes, because she hasn't a clean hand.

At the far end of the row your two bare hands are in the same hole. There's one bean in it.

"That one's yours, love," says Amara. "What'll you call it?"

You can't think of a single name. She has stopped laughing. She has taken hold of one of your fingers, down there in the soil, where nobody would ever see.

"There's no hurry," says Amara.

Then it's nine o'clock, and all of the lamps go out.`,
    labels: [`Don't let go.`, `"Tell me who the rest of them are."`, `"I'll tell you its name when it comes up."`],
    replies: [
      [{ who: "amara", text: `It's pitch dark. You can hear the drip, and you can hear her breathing. "Well, this is shocking," says Amara, right up against your ear. Then the night lamp comes on, and there's a voice at the hatch, asking who's in there. "Nobody," says Amara.` }],
      [{ who: "amara", text: `She tells you in the dark, all the way back down the row. There's an aunt, and a bus driver, and a girl who once gave her a coat. "I never said who they were before," says Amara. "People would think I was odd." You tell her that she is. She sounds very pleased about it.` }],
      [{ who: "amara", text: `"That's nine days," says Amara. "You'd have to come and look. Every day, in case." You can't see her face, but you can hear what it's doing. She pats down the soil on top of both your hands. She leaves them there for a minute, as if you might take.` }]
    ]
  }] },
  almost_sela: { more: [{
    kept: "An inch of yellow",
    text: () => `Sela takes you down a flight of steps, and round behind them. There's a lamp on the deck, and a tin of yellow, and two brushes.

"You have to lie down," she says.

Up on the underside of the steps, where nobody would ever look, there's a yellow circle. It isn't finished. There's a gap in it, about as wide as your hand.

"The others are for everybody," says Sela. "This one is for two people. I have done my half. I did not like to do yours."

So you lie on your backs, with your heads together, and you've got the brush. She takes hold of your wrist, to show you how. She doesn't let go of it when she has shown you.

A drop comes down, and lands on her cheek. She turns her head to tell you about it. Then she doesn't tell you about it.

"It is still open," says Sela, very quietly. "The circle. There is about an inch." She isn't looking at the circle.

Somebody comes down the steps, in boots, and so does a good deal of dust.`,
    labels: [`Lie still until the boots have gone.`, `"Why didn't you finish it without me?"`, `"Leave the gap. We'll do it next time."`],
    replies: [
      [{ who: "sela", text: `The boots stop, right over your heads. Somebody does up a lace. Sela has one hand over your mouth, and the other one over her own. When they've gone, she puts a finger in the wet paint, and puts it on the end of your nose. "That was the first part," she says. "I have to think about the rest."` }],
      [{ who: "sela", text: `"I finish everything," says Sela. "I wanted one that I could not finish." She thinks about that, with dust in her eyelashes. "It is uncomfortable," she says. "I recommend it." You close up the last inch together. It isn't very round.` }],
      [{ who: "sela", text: `"Then there is a next time," says Sela. She looks up at the gap, as if it had turned into the best part. "I will not let anybody paint it," she says. Nobody else knows that it's there. You don't mention that.` }]
    ]
  }] },

  almost_late: { when: almostWay, more: [{
    text: plain => almostWith() ? ALMOST_DATES_AGAIN[almostWith()].text() : plain,
    choices: () => almostWith() ? almostLateChoices(almostWith(), ALMOST_DATES_AGAIN[almostWith()]) : [{ text: "Go on.", next: "lives_back" }]
  }] },
  // She died before the evening: what there was of the hour.
  almost_left: { when: almostWay, more: [{
    text: plain => {
      const parts = plain.split("\n\n");
      if (!almostWith() || parts.length !== 4) return plain;
      parts[2] = {
        lena: `You had the hour. There was a nosebleed, and Lena had to go and see to it.`,
        mira: `You had the hour, with your eyes shut. Then you opened them, and something hissed.`,
        amara: `You had the hour. There was one bean still to name, and then the lamps went out.`,
        sela: `You had the hour. There was about an inch of the circle left to do, and somebody came down the steps.`
      }[almostWith()];
      return parts.join("\n\n");
    }
  }] }
};
