// Sunsplitter — scenes-67.js
// SUN-MORE-PLACES-01 (L-068): two more places on the course map, a honeymoon suite and a small boat with a sail.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_suite, suite_rooms, suite_night; stop_sail, sail_talk, sail_tin
// SPINE: each stop is entered only from the course map, and every way out goes to course_back.
// WHY: with eight places and four of them on a run's map, two runs in a row never offer the same place.
// PRECONDITIONS: none on who is aboard. Tomas and Jiro speak only when they are living and aboard.
// STATE WRITES: flags suite ("bath" | "bar" | "night" | "stripped"), suite_with (the partner who stayed),
//   sail ("told" | "won" | "asked" | "silent"); declared supplies, integrity and cohesion; small trust and affinity;
//   one private memory for the night.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive, and the night by landfallPartners().
// CANON ADDED, true only in runs that stop there: the suite was built and never let. A woman has been sailing alone
//   round a course for four years, is on her way home, and has a receiver that doesn't work. She is never named, is
//   not crew, and does not come aboard. What she will find is never said (L-066).
// IMAGE: REUSE of people-free plates, and each partner's own afterglow plate for the night. The suite has none.
//   Wanted: the suite from outside; the bath; the little boat and its sail.
// CHRONOLOGY: VC-05, wherever the course map opens.
// ═════════════════════════════════════════════════════════════════

// The Commander's night in the suite. One per partner, and only for a living one whose promise isn't broken.
const SUITE_NIGHTS = {
  lena: `Lena runs the bath as hot as it goes, and then she stands beside it in her underwear reading the safety card.

"Maximum twenty minutes," she says. "Not recommended with alcohol. Not recommended with a heart condition." She puts the card down. She puts two fingers on your neck, and looks at the ceiling while she counts. "You'll do," she says, and she pulls you in after her with your shirt still on.

She has washed other people with cold water and a cloth every day since the breach. She lets you wash her. It takes her some time to stop helping. Then she leans back against you with her head on your shoulder and her knees apart, and takes your hand from where it is being polite, and puts it where it isn't. She talks you through it, for about a minute, in her ward voice. After that she only has the one word, and it's your name.

You use the bed as well. It turns round, very slowly, if you lean on the wrong part of the headboard. You find that out at a bad moment, and she laughs until she has to hold on to you.

"Nobody has needed me for six hours," she says, in the dark. "Do you know I kept listening for it?" She has her leg across you, and her hair is wet. "Then I didn't."`,
  mira: `Mira looks for the pump first. She finds it behind a panel with a cupid on it, and lies on the floor with a flashlight between her teeth, and says that it is honestly not a bad pump.

Then she comes out and sees that you have filled the bath, and that there's a towel over the chair, and that you have stopped pretending to look at the binoculars.

"I have never been in one," she says. "I've had showers." She takes everything off and folds it, and gets in by stages, and when the water reaches her ribs she makes a sound that she plainly had no plans to make. "Oh," says Mira. "It's load-bearing."

She wants you behind her, and then she wants to be able to see you. There is a good deal of water on the floor. She has oil in the creases of her knuckles that hasn't come out since the pad, and you do them one at a time, and by the seventh she has stopped watching what you're doing and is watching you. She gets hold of the rail with both hands. It comes off the wall. Neither of you stops.

Later she lies on her front across the big round bed with a pencil, drawing you the fault in the rail.

"It was only glued," she says. "Somebody built a place like this, for that, and only glued it." She puts the pencil down. "Come here. I would like to test the other one."`,
  amara: `Amara stands in the middle of the carpet and turns all the way round with her mouth open. Then she takes a run at the bed.

"It's round," she says, from the far side of it. "Where do you put your head? Who sat down and thought of that?" She has seen the mirror on the ceiling. She lies there and has a good look at herself, and then at you, upside down. "Well, come on, then," she says. "I'm not going to waste that."

She undoes her own buttons, and watches you watching in the glass. She's warm and freckled all over, and there's earth under her nails, and she is not a bit quiet, because there is nobody for a very long way. She tells you what she likes and she tells you when you've found it. At the end she has a fistful of pink satin in each hand and she says a word that you'd only ever heard her use to aphids.

You have the bath after that. She fills it to the very top and gets in with you, and the whole lot goes over the side.

"I've been carrying water about in a cup," Amara says. "I've been giving it to beans. I've been saying sorry to them that it wasn't more." She lies back against you with the tap still running over her foot. She turns it off, in the end. She has to do it with her toes, and she does it very gently.`,
  sela: `Sela walks round the edge of the room first, touching things. There are hearts on the taps. There's a heart on the bin. "It is a chapel," she says. "They have only got one word, but they do mean it."

She lights the candle that came with the room. It's the shape of a rose, and it's the first real flame that you have seen since the ground. She sets it on the side of the bath, and takes off her shift, and stands where it can reach her.

She wants to go slowly. She has you sit on the edge with your feet in the water while she kneels between them, and she takes her time, and looks up, and when you say her name she stops and waits until you have stopped saying it. Then she starts again. When it is her turn she lies back in the water with her hair spread out all round her, and she is loud, and the flame leans over every time she breathes.

It burns down about the width of a finger. She pinches it out, and wraps it in one of the paper mats, and gives it to you to carry.

"I have painted the sun many times," she says, against your chest. "I had forgotten that it moved."`,
  amara_tomas: `There are two robes behind the door, and three of you. Tomas says that he'll be all right in a towel.

"You'll not be in anything," says Amara. She has seen the mirror on the ceiling, and she makes him look at it. He goes red from the collarbones up.

The bath was built for two people who had just met. You fit three into it by having no manners at all. Amara sits in the middle and gets her back washed by one of you and her front washed by the other, and says that this is what she always thought heaven would be, only with better towels. After that nobody does much washing. Tomas has his eyes shut and his head back on the tiles, saying something under his breath, and Amara puts her wet hand over his mouth and tells him that God can see perfectly well, thank you, there's a mirror.

You end up on the round bed in a heap, with the heating on. The bed has started going round, and no one can find what makes it stop.

"I married a lot of people," Tomas says, after some time, to the three of you on the ceiling. "I used to tell them it would be hard. I don't believe I ever once told them about this."

"They'd worked it out, love," says Amara.`
};
const SUITE_PLATES = { lena: "images/afterglow_lena.jpg", mira: "images/afterglow_mira.jpg", amara: "images/afterglow_amara.jpg", sela: "images/afterglow_sela.jpg", amara_tomas: "images/romance_amara_tomas.jpg" };
const suiteName = who => who === "amara_tomas" ? "Amara and Tomas" : crewFirstName(who);
const suitePartners = () => landfallPartners().filter(who => SUITE_NIGHTS[who]);

registerScenes({

  // PRE: the course map | WRITES: suite = "stripped", by choice | DEATH: none | IMAGE: none
  stop_suite: {
    text: () => {
      let t = `It really is pink.

It's about the size of a house, and it's in the shape of a heart, with a docking collar at the pointed end. Somebody has painted JUST MARRIED along one side of it, and a phone number.

It is a honeymoon suite. You were meant to be flown out to it, two of you at a time, and left there for a week with the door shut. It has a solar panel in the shape of a bow. All the lights are on.`;
      if (isAlive("lena")) t += `\n\nLena has her head on one side. "That isn't a heart," she says. "From this angle, that's a kidney."`;
      if (isAlive("elias")) t += `\n\n"Clear," says Elias, who has been round it twice with a lamp. He seems to want to say something else about it. He doesn't.`;
      if (isAlive("mira")) t += `\n\n"It has a power cell in it that's better than any of ours," Mira says. "I could take that off from out here in twenty minutes. I'm only mentioning it."`;
      else t += `\n\nIt has a better power cell than anything you've got. It would come off from the outside.`;
      return t;
    },
    choices: [
      { text: "Go in and see.", next: "suite_rooms" },
      { text: "Don't go in. Take the power cell off it.", next: "course_back", effects: { integrity: 5 }, flag: { suite: "stripped" },
        reply: [`It comes away cleanly, with four bolts and a ribbon. Behind you the lights go off, the big ones first and then the little ones around the edge.`] }
    ]
  },

  // PRE: stop_suite | WRITES: suite, suite_with by choice; declared supplies and cohesion | DEATH: none | IMAGE: none
  suite_rooms: {
    text: () => {
      let t = `It smells of carpet. Nobody has ever stayed here. The paper strip is still across the seat of the toilet.

There is a round bed with a satin cover, and a mirror over it on the ceiling. There is a fridge full of very small bottles, with a price list. There are two white robes behind the door with a heart on the pocket.

And there is a bath. It's big enough to lie down in, and the tank above it is full. You put your hand on the pipe. The pipe is hot.

Nobody says anything for a while. Since the day you left, hot water has come four minutes at a time, standing up, and somebody has logged it.

A card is propped up on the pillow, in somebody's own writing. "Hello! I'm Jo and I did your room. The bath takes nine minutes. The bed goes round if you lean on it, sorry. Nobody ever uses the binoculars but there's a lovely view of home. Be nice to each other. J."`;
      if (isAlive("elias")) t += `\n\nElias has found the mirror. He looks at himself in it for a moment, in his boots, with his hand on his sidearm. "Who would want to watch that?" he says.`;
      if (isAlive("elias") && isAlive("amara")) t += `\n\n"I would," says Amara.`;
      if (isAlive("sela")) t += `\n\nSela is holding the card by its edges. "She made the bed for people she would never meet," she says. "And she told them to be nice."`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Everybody gets ten minutes in the bath. Draw lots for the order.", next: "course_back", effects: { cohesion: 7 }, flag: { suite: "bath" }, affinity: { mira: 2, amara: 2, lena: 2 },
          reply: [`By the end the water is gray, and nobody minds. People come out pink and quiet, and sit in a row along the edge of the bed with towels on their heads. It goes round with them. Nobody gets off.`] },
        { text: "Empty the fridge, and take the linen, the lamps and the tank.", next: "course_back", effects: { supplies: 9 }, flag: { suite: "bar" }, affinity: { elias: 3 },
          reply: [`It's all useful. You leave the bed, because it won't go through the door, and the card, because it seems to belong to the bed.`] }
      ];
      for (const who of suitePartners()) opts.push({ text: `Send the others back with the robes. Stay the night with ${suiteName(who)}.`, next: "suite_night", tag: "private", effects: { cohesion: 1 }, flag: { suite: "night", suite_with: who } });
      return opts;
    }
  },

  // PRE: suite_rooms with a living partner whose promise is not broken | WRITES: one private memory | DEATH: none
  // DEAD SPEECH/APPEARANCE: entry redirects unless the partner is living and aboard
  // IMAGE: REUSE the partner's own afterglow plate
  suite_night: {
    get image() { return suitePartners().includes(state.flags.suite_with) ? SUITE_PLATES[state.flags.suite_with] : null; },
    onEnter: () => {
      const who = state.flags.suite_with;
      if (!suitePartners().includes(who)) return "course_back";
      remember(`Spent an ordinary night with ${suiteName(who)}, in a pink room with hot water.`);
    },
    text: () => suitePartners().includes(state.flags.suite_with) ? SUITE_NIGHTS[state.flags.suite_with] : `The room is empty. The lights have been left on.`,
    get choices() { return [
      { text: "Make the bed before you go.", next: "course_back",
        reply: [`It takes a long time to make a round bed. You put the card back on the pillow. There's a pencil on a string, so you write under it: "It was lovely. Thank you, Jo."`] },
      { text: "Leave it as it is.", next: "course_back",
        reply: [`You leave it as it is, with the pillows on the floor. It was built for exactly that, and it had waited long enough.`] },
      ...leadOffer("suite_night")
    ]; }
  },

  // PRE: the course map | WRITES: sail = "silent", by choice | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  stop_sail: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `It's a sail. It is as thin as the skin on milk and half a mile across, and it's so clean that you can see your own lamps coming in it. Under it, on four threads, there's a boat about as big as a wardrobe. It has a number on it: 7.

It is going the other way. It is going home.

You won't be able to stop beside it. There'll be about five minutes when the two of you are close enough to talk.

"Hello?" says your radio. It's a woman's voice, not young, and a little hoarse, like someone who hasn't used it lately. "Is that a ship? Oh, good. I say, you're enormous. You're the first people I've seen in four years. You couldn't tell me if I've won?"`;
      if (isAlive("jiro")) t += `\n\n"There was a race," says Jiro. "Single-handed, sail only, out around the marker and back. Nine boats." He has closed his eyes to remember it. "It was in the newspaper for one day."`;
      else if (isAlive("mira")) t += `\n\n"There was a race," says Mira. "One person to a boat, and no engines. There were nine of them. I remember thinking that the seams would go."`;
      else t += `\n\nThere was a race. You remember something about it. One person to a boat, and no engines. It was in the news for a day.`;
      return t;
    },
    choices: [
      { text: "Answer her.", next: "sail_talk" },
      { text: "Don't answer. There's nothing that you could tell her.", next: "course_back", flag: { sail: "silent" }, effects: { integrity: 2 },
        reply: [`You use the five minutes to lean on the frames instead. She says "Hello?" twice more. Then she says, quite cheerfully, to herself, "It'll be my set."`] }
    ]
  },

  // PRE: stop_sail | WRITES: sail by choice; declared cohesion | DEATH: none | IMAGE: as above
  sail_talk: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `The woman in the boat is delighted. She doesn't stop for some time. She has read all her books twice, and she's read one of them aloud to the kettle. She had a spider for the first year. She's sixty-eight now, unless she's sixty-nine. She has seventeen weeks to go, and there'll be nobody to meet her, because she told them all not to fuss, and she rather hopes that they haven't listened.

"My receiver's no good," she says. "It went very quiet all at once, a while ago. I thought, well, that's the end of that. I can only hear you because you're on top of me." There's a clink, like a cup being put down. "So go on. What have I missed?"

Everyone on the bridge has turned round to look at you.`;
      if (isAlive("lena")) t += `\n\n"I'd tell her," Lena says quietly, with her hand over the microphone. "You don't let people walk into that room without telling them what's in it."`;
      if (isAlive("tomas")) t += `\n\n"${isAlive("lena") ? "I'd not" : "I'd not tell her"}," says Tomas. "She's seventeen weeks by herself with it, and nobody's hand to hold. I'd ask her what she wants to know. People can generally tell you."`;
      else if (isAlive("amara")) t += `\n\n"Seventeen weeks on her own with that${isAlive("lena") ? ", though" : ""}," says Amara. "You can't even hand her a cup of tea."`;
      if (isAlive("elias")) t += `\n\n"Three minutes," says Elias.`;
      return t;
    },
    choices: [
      { text: "Tell her. All of it.", next: "sail_tin", flag: { sail: "told" }, effects: { cohesion: -2 }, trust: { lena: 5, elias: 3 }, lean: { future: 1 } },
      { text: "\"You've won.\"", next: "sail_tin", flag: { sail: "won" }, effects: { cohesion: 4 }, affinity: { amara: 3 }, lean: { living: 1 } },
      { text: "\"There's something. Do you want to know it now, or when you're in?\"", next: "sail_tin", flag: { sail: "asked" }, effects: { cohesion: 1 }, affinity: { tomas: 4, sela: 4 }, trust: { sela: 3 } }
    ]
  },

  // PRE: sail_talk | WRITES: declared supplies or cohesion | DEATH: none
  // IMAGE: REUSE images/observation_reckon_3.jpg (people-free)
  sail_tin: {
    image: "images/observation_reckon_3.jpg",
    text: () => {
      let t = {
        told: `You tell her. You use short words, and you don't leave any of it out. It takes a minute and a half.

She doesn't interrupt. When you've finished there is only the hiss, and you think that the five minutes must be up.

"Right," she says. "Thank you. That can't have been any fun." There is a long breath. "No, I shan't turn round. I couldn't, dear, it's a sail. But I don't think I would. Somebody ought to finish. And then somebody ought to go and see, and I'll be right there."`,
        won: `There is no sound at all for a second. Then there is a whoop that makes the speaker buzz.

"I haven't," she says. "Have I? Oh, I haven't. I was last at the marker! What happened to the others?"

"They all retired," you say.

"Well, I never," she says. "Well, I never did." She's crying a bit, and laughing at herself for it. "I shall be absolutely unbearable. I'm going to be unbearable to every single one of them."

Nobody on the bridge can look at anybody else.`,
        asked: `She thinks about that. You can hear her think. The cup goes round on its saucer.

"Is it a long story?" she says.

"Yes."

"Is it the sort that you'd want to have somebody with you for?"

"Yes," you say.

"Then I'll keep it till I'm in," she says. "I've been looking forward to it for four years, you see. I should like to have the whole of that." After a moment she says, not quite as brightly, "Don't tell me how it comes out."`
      }[state.flags.sail] || `The sail has nearly gone by.`;
      t += `

She is already getting fainter. Something has come across from her on a bit of thread, and it bumps against your lock. It's a round tin with a picture of a castle on it.

"${state.flags.sail === "won" ? "I was going to eat it when I got in, but they'll have a proper one" : "It was for when I got in. I think you'd better have it"}," she says. "It's fruit cake. It's four years old, it'll be just right. Goodbye! Goodbye! Mind how you g"`;
      if (isAlive("sela")) t += `\n\nSela keeps her hand up at the glass until the sail is the size of a coin, and then a pin. "She cannot see that," she says. She doesn't put it down.`;
      return t;
    },
    choices: [
      { text: "Cut it now. Everybody gets a slice.", next: "course_back", effects: { cohesion: 3 },
        reply: [`It weighs about as much as a brick, and it's extremely good. Somebody finds a ring in theirs, and a paper flag. You stand about on the bridge with crumbs on you, not saying very much.`] },
      { text: "Put the tin in stores. It'll keep.", next: "course_back", effects: { supplies: 4 },
        reply: [`It goes on the shelf between the salt and the sealant. Nobody has written on the label what it's for. People have started calling it "the prize".`] }
    ]
  }
});
