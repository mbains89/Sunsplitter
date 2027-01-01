// Sunsplitter — hangouts-pairs.js
// SUN-PAIR-HANGOUTS-01: eight things to do with two of the crew at once, each of them in two. In one short screen they want something settled,
// and both answer you and each other.
//
// - PAIR_SCENES[id]: who (the two), title and text (the page and the button), doing (what each is at, before you go in: src/ship-people.js), scene,
//   answers [button, reply, what you'll remember], and back: a line for each answer, in the same order, said once later in the run by one of the two.
// - It's offered (pairDoors) from the second visit of a run on, on both pages, two at most at a time, and one a run for each person. It takes one
//   of the corridor's hours, so a run is no longer than it was. The ones from earlier runs wait (visitAge, src/free-time-again.js).
// - Both have to be living and aboard, on terms with you, and not hurt where it takes hands or knees.
// STATE WRITES: said_<the first word of the id> by the choices; hangouts, visits and lives_next by the door; said_back when the line is said.
// DEATH: none. DEAD SPEECH: only the two, and the screen leaves if one of them has died. Nobody else aboard is named.

const PAIR_SCENES = {
  pulse_lena_tomas: {
    who: ["lena", "tomas"], title: "Lend them your wrists", text: "Lena is teaching Tomas to take a pulse. They want to practice on you.",
    doing: [`Lena is holding out two fingers, to show Tomas how it's done.`, `Tomas is counting under his breath, with a hand round his own wrist.`],
    scene: `You're sitting on the medbay bed with both arms out. Lena has your left wrist, and Tomas has your right. She's teaching him to take a pulse.

Tomas: I held people's hands on the ward for years, and the nurses did the counting. I'd like to be able to do both.

Lena: Then count. Stop patting. Thirty seconds, and double it.

They both watch the clock. Lena gets seventy-two. Tomas gets ninety-six.

Tomas: But there's only one of you in the middle. Which of us do you believe, Commander?`,
    answers: [
      ["\"Lena. Sorry, Tomas.\"", `Lena: Correct. He used his thumb. It has a pulse of its own. That's you, Tomas. Ninety-six, sitting down.

Tomas: I didn't want to get it wrong in front of you.

She moves you off the bed, and puts him on it.

Lena: Boots off. You're only nervous. Lie back.`, "Tomas used his thumb, and counted his own pulse. It was fast, because he didn't want to get it wrong in front of Lena."],
      ["\"Tomas. I like his number.\"", `Lena: It's his own. He used his thumb, and a thumb has a pulse. I did it my whole first week. Eleven patients, all with my heart.

She looks cross that she's told you.

Tomas: That's a lot of people for one heart, Lena.

Lena: Two fingers. Again.`, "Lena used her thumb too, in her first week, and gave eleven patients her own pulse."],
      ["\"Swap sides. Try again.\"", `They change places. It's still seventy-two and ninety-six.

Lena: It's your thumb. You're counting yourself. Hold still.

She keeps it out of the way for him, and he counts with two fingers.

Tomas: Seventy-two! Oh, well done, Commander.`, "Lena held Tomas's thumb out of the way until he got your pulse right, and he congratulated you."]
    ],
    back: {
      lena: `Tomas: I take my own pulse at bedtime now, with two fingers. It was sixty-eight last night. Lena made me write it down, and she gave me a tick.`,
      tomas: `Lena: Tomas asks me every morning how my eleven patients are. You had to go and say that you liked his number.`,
      swap: `Tomas: I can take a pulse by myself now. I still hold my thumb out of the way with the other hand, and Lena pretends that she hasn't seen.`
    }
  },
  chair_elias_amara: {
    who: ["elias", "amara"], title: "Settle the chair", text: "Settle where Elias's chair goes. Amara keeps moving it, and they've found a tape measure.",
    doing: [`Elias is on his knees in the galley, measuring from the wall to a chair.`, `Amara is holding the other end of the tape, not quite straight.`],
    scene: `Elias is on the galley floor with a tape measure. Amara has the other end of it, and one foot against his chair.

Elias: Nine inches from the wall. I can see the hatch from there. She moves it to eleven. Every day. I move it back.

Amara: It's two inches nearer the table. Give me a month, and you'd be sitting down to your supper with me.

Elias: I eat standing up.

Amara: That's why it's taking a month. You settle it, love. Where does it go?`,
    answers: [
      ["\"By the wall. It's his chair.\"", `Elias puts it at nine inches. He sits down, and he looks at the hatch.

Amara picks up her own chair, and she sets it down next to his.

Amara: Nobody's measured mine, love. Shove over.

Elias moves two inches.`, "You let Elias keep his chair by the wall, and Amara brought hers over next to it."],
      ["\"At the table, with Amara.\"", `Elias does it in one go. Then he sits there very straight, with his back to the hatch.

Amara goes round to the other side, and she sits facing it.

Amara: I'll watch it for you, love. What does trouble look like?

Elias: Somebody running.`, "You put Elias's chair at the table, and Amara watched the hatch for him while he ate."],
      ["\"Leave it. Carry on as you were.\"", `Elias: Good. I check it at four every morning. If it's moved, she's well. Once it hadn't, and I knocked.

Amara: I'd a cold! You told me that it was a fire drill.

She looks at him for a bit. Then she pushes the chair two inches, with her foot.`, "Elias looks at his chair at four every morning. If it has moved, he knows that Amara is well."]
    ],
    back: {
      wall: `Amara: You gave him his nine inches from the wall, love, so I have my supper over there now. I've a crick in my neck from looking at that hatch.`,
      table: `Elias: I've had supper at the table four times since you moved my chair. Amara watches the hatch. She's spotted you twice.`,
      carry: `Elias: My chair had moved four inches this morning. I asked Amara. She said that she was feeling very well.`
    }
  },
  bell_mira_vess: {
    who: ["mira", "vess"], title: "Vess's doorbell", text: "Mira is fitting a doorbell to Vess's bunk. They can't agree on the sound.",
    doing: [`Mira is on her back under the bunk, with a wire in her teeth.`, `Vess is holding the button in both hands, and she isn't pressing it.`],
    scene: `Mira is on her back under Vess's bunk, wiring in a doorbell. There's no door.

Vess: Entry: people with front doors have a bell. On Dawnbreak you stood outside and coughed. You never knew who was ill. I'd like birds, please.

Mira: The speaker's four centimeters wide. It won't do birds. Ours at home buzzed. You could hear it on the roof.

Vess: I haven't got a roof.

Mira: You haven't got a door. Commander, she's had forty minutes to decide. What does it do when somebody presses it?`,
    answers: [
      ["\"Birds. It's her front door.\"", `It takes Mira two hours. It has two notes, and the second one is flat.

Vess: Is that a bird? I've never met one.

Mira: No. It's a hinge. I got it wrong.

Vess: Too late. Logged as a bird.`, "Mira tried to make Vess's doorbell sing like a bird. It sounds like a hinge, and Vess kept it."],
      ["\"Make it buzz.\"", `It buzzes. Vess sits up so fast that she hits her head, and she asks who it is.

Mira: It's me. You can see me. I'm sixty centimeters away.

Vess: Come in, then!

Mira looks for the door. Then she wipes her boots, and steps over where it would be.`, "Mira rang Vess's new doorbell, and wiped her boots before she came in by a door that isn't there."],
      ["\"Use your own voice, Mira.\"", `Vess presses the button. 'There is a person outside,' says the bell, crossly.

Mira: There isn't. It's you, and you're inside. I've built a bell that's wrong.

Vess: It sounds so sure, though. Can I press it again?`, "You had Mira put her own voice in Vess's doorbell. It says that there is a person outside."]
    ],
    back: {
      bird: `Vess: Entry: the doorbell went at six. I said good morning to it. I know it's a hinge. I think it was pleased.`,
      buzz: `Mira: I rang that bell at Vess's bunk, and waited four minutes. She was out. I could see that she was out. I still waited.`,
      voice: `Mira: Vess's doorbell told me that there was a person outside. I said thank you. It's my own voice. I'd like that kept quiet.`
    }
  },
  lids_jiro_sela: {
    who: ["jiro", "sela"], title: "The last lid", text: "Jiro and Sela are sliding paint tin lids down the corridor. Neither of them will go to bed until somebody has won.",
    doing: [`Jiro is on his knees with a ruler, measuring from a lid to the chalk cross.`, `Sela is standing over Jiro, to see that he measures it fairly.`],
    scene: `Jiro and Sela are sliding paint tin lids down the long corridor, at a chalk cross. They've been at it for two hours. It's nineteen all, and there's one lid left.

Jiro: It can't be hers. She blew on one, and it moved two millimeters.

Sela: I breathed. I will not stop breathing so that you can win.

Sela holds out the last lid to you. She doesn't quite let go of it.

Sela: You will slide it. Which of us is it for?`,
    answers: [
      ["\"It's for Sela.\"", `It stops right on the cross. Jiro measures it twice, and shakes her hand.

Sela: I have won. We had one game at home, and nobody was permitted to win it. What does the winner do?

Jiro: Most people are unbearable until breakfast.

Sela: I will be unbearable until Thursday.`, "You slid the last lid for Sela, and she asked Jiro what the winner is supposed to do."],
      ["\"It's for Jiro.\"", `It's the nearest, by four millimeters. Sela lies down on the deck to check.

Sela: It is four. I hate it.

Jiro: I came second at marbles for six years, to the same cousin. I've thought about what I'd say.

He looks at her face.

Jiro: Best of ninety?`, "Jiro won by four millimeters with your lid, and the first thing he did was offer Sela another game."],
      ["Roll it on its edge.", `It goes past the cross, and round the bend, and it doesn't stop. You can all hear it.

Jiro: Then the mark is wherever it lands. First one there.

Sela: I am already running.

She is. So is he. They come back with one lid, both holding it.`, "You rolled the last lid right out of sight, and Jiro and Sela raced each other for it and came back holding it together."]
    ],
    back: {
      sela: `Sela: It is Thursday. I have stopped being unbearable about the lids. Jiro said that he had not noticed any difference.`,
      jiro: `Jiro: I lost the second match, with the lids. Forty-six to forty-four. I was four millimeters ahead when you left us. I should've gone to bed.`,
      roll: `Sela: I have the lid that you rolled. I touched it first. Jiro wrote down that he did. We have both signed the lid.`
    }
  },
  ill_lena_vess: {
    who: ["lena", "vess"], title: "A second opinion", text: "Vess is in bed in medbay, and Lena says that she isn't ill. They'd like you to settle it.",
    doing: [`Lena is filling in a chart for a patient with nothing wrong with her.`, `Vess is in the medbay bed, practicing a cough.`],
    scene: `Vess is in the medbay bed, with the blanket up to her chin. Lena has hung a chart on the end of it.

Lena: There's nothing wrong with her. She coughed twice, and she asked me if that was enough.

Vess: Item. The last time I was ill, there was only me. I told myself to lie down. I didn't listen. I'd like to see how it's done.

Lena has tucked her in so hard that she can't move her arms.

Lena: I want a second opinion, and so does she. What's wrong with my patient?`,
    answers: [
      ["\"She's never had a day off.\"", `Lena writes that on the chart.

Vess: What do I do on it?

Lena: Nothing. You'll be bad at it.

Vess lasts twenty minutes. Then she's sitting up, rolling bandages. Lena had left the box where she could reach it.`, "You told Lena that Vess had never had a day off, and Vess spent it rolling bandages."],
      ["\"It's serious. Keep her in.\"", `Lena: Overnight, then. Soup every two hours, and no talking.

Vess: Will I live?

Lena: That's talking.

At four in the morning Lena is still in the chair by the bed. Vess is awake, and she's writing down how it's done.`, "Lena sat up all night with Vess, who wasn't ill, because you said that it was serious."],
      ["\"She's fine. You look worse, Lena.\"", `Vess is out of the bed before you've finished. She tucks Lena in, just as hard.

Lena: I faked it when I was ten. For a week. My father brought me soup, and he told the school that it was measles.

She doesn't get up.`, "Vess put Lena to bed, and Lena owned up to a week of measles that she never had."]
    ],
    back: {
      bandages: `Lena: Vess had another day off. Forty minutes, this time. She's rolled every bandage that I own, and I can't find the ends.`,
      soup: `Vess: Item. I kept Lena in overnight, the way that she kept me. Soup every two hours. She told me to get out, and she ate it all.`,
      measles: `Lena: Vess still comes to tuck me in, since you put me in that bed. It's too tight. I've told her so. I've told her what time, as well.`
    }
  },
  password_elias_sela: {
    who: ["elias", "sela"], title: "Guard the galley", text: "Sela is guarding the galley. Elias taught her how, and now she won't let him in.",
    doing: [`Elias is outside the galley, trying to remember a word.`, `Sela is guarding the galley door with a broom.`],
    scene: `Sela is in the galley doorway, with a broom held across it. Elias is outside. His supper is on the table behind her.

Elias: I taught her this. Nobody gets in without the password.

Sela: He chose the word himself, this morning. He has forgotten it.

Elias: I picked one that nobody aboard would ever say. Nobody has.

Sela: He has had three guesses. One of them was 'soup.' What shall I do with him?`,
    answers: [
      ["\"Let him in. I know him.\"", `Sela: I know him too. What is the password?

You don't have it either. Now there are two of you outside.

Elias: She's right. I told her to ask her friends as well.

She passes his bowl out to you, under the broom, with two spoons.`, "You told Sela that you knew Elias. She kept you both outside the galley, and you shared his soup."],
      ["\"Give him a clue.\"", `Sela: It is sweet. It goes on a cake. I have never had any.

Elias: Marzipan. My uncle gave me a pig made of it, every New Year.

Sela: Yes. What does a pig taste of?

She lifts the broom. His soup goes cold while he tells her.`, "The password was marzipan. Elias let his soup go cold, telling Sela what it tastes of."],
      ["Duck under the broom.", `Sela comes after you, round the table. Elias walks in through the empty doorway and picks up his bowl.

Elias: Lesson two. Never leave the door.

Sela: You did not tell me that there was a lesson two.

She sends you both out again. He takes the bowl with him.`, "You ducked under Sela's broom, and Elias walked in behind her and got his supper."]
    ],
    back: {
      vouch: `Elias: I've remembered the password for the galley. She's changed it. Bring a spoon.`,
      clue: `Sela: I have asked Elias for a pig made of marzipan. He says that he will need almonds. I have put it on the list.`,
      duck: `Sela: I guarded the galley again last night. Elias dropped a pan in the corridor, to make me look. I did not leave the door.`
    }
  },
  bread_mira_tomas: {
    who: ["mira", "tomas"], title: "Is the bread done", text: "See about the smell in the galley. Tomas is baking, and Mira is timing him.",
    doing: [`Mira has a thermometer in one hand and a stopwatch in the other.`, `Tomas is bent down at the oven, looking in through the glass.`],
    scene: `There's a loaf in the galley oven. Tomas is looking at it through the glass. Mira is beside him, with a thermometer and a stopwatch.

Mira: His recipe says to bake it until it looks right. I asked for a number. He said, 'browner than that.'

Tomas: The night baker by my hospital taught me, and she never owned a clock. It wants a bit longer.

Mira: It's ninety-four degrees in the middle. That's done.

Tomas: Mira has opened the door six times to find that out. What do you say, is it done?`,
    answers: [
      ["\"It's done. Mira has measured it.\"", `Tomas gets it out. It's rather pale, and it's cooked all the way through. Mira cuts it into slices, twelve millimeters each.

Tomas: I'd have left it in, and I'd have been wrong. It's lovely, Mira.

Mira: It's correct.

She's on her third slice.`, "You took Mira's word that the bread was done, and it came out pale, and she had three slices."],
      ["\"Not yet. Tomas will know.\"", `Mira starts the stopwatch. After a while Tomas stands up, for no reason that you can see, and takes it out. The crust is perfect.

Mira: Six minutes and ten seconds. What did you see?

Tomas: It looked right, Mira.

She writes that down. The pencil breaks.`, "You let Tomas say when the bread was done, and Mira never found out what he saw."],
      ["Knock on the loaf.", `You take it out in a cloth, and you knock on the bottom. It sounds hollow.

Tomas: That's what the baker did! I'd forgotten the knocking altogether.

Mira: Do it again. I can measure that.

She has her ear right down on the crust. Tomas holds it still.`, "You knocked on the bottom of Tomas's loaf, and Mira put her ear on it to listen."]
    ],
    back: {
      measured: `Mira: I've written out Tomas's bread for him. Ninety-four degrees, forty-one minutes. He has put 'or so' after both of them.`,
      waited: `Tomas: I made that bread again, and Mira told me when to take it out. She did it by looking, and she was right. She's very cross about it.`,
      knocked: `Mira: I knock on pumps now, the way that you knocked on Tomas's loaf. One sounded wrong, and it was. I wasn't going to tell him. I've told him.`
    }
  },
  dance_amara_jiro: {
    who: ["amara", "jiro"], title: "Make up the three", text: "Amara is teaching Jiro to dance. They're one short.",
    doing: [`Amara is walking backward with both of Jiro's hands in hers, telling him to look up.`, `Jiro is looking at his feet, and counting them out loud.`],
    scene: `Amara is teaching Jiro a dance in the growing bay. He has chalked footprints on the deck, with numbers, and he's counting them out loud.

Amara: You're dancing with the floor, love. Stop counting, and look at me.

Jiro: When I looked at you, I stood on you. Twice.

Amara: It's a dance for three, that's why. I learned it with a kitchen chair for the third, and the chair was better than you.

Jiro: Commander, would you be the chair? And may I please go on counting?`,
    answers: [
      ["\"Count. I'll need it too.\"", `You take a hand each, and Jiro counts for three. By the fourth time round, Amara's lips are moving.

Jiro: You said 'seven.'

Amara: I did not.

Jiro: It was the right place for it. I was very pleased.`, "You let Jiro count the dance out loud, and by the end Amara was counting too."],
      ["\"No counting. Amara can sing.\"", `Amara sings. Jiro shuts his mouth tight, and goes left when you both go right. He stands on you, and then on her. The tune comes round again, and he's where he should be.

Jiro: I don't know what number that was.

Amara: Nor do I, love. Keep going.`, "Jiro danced without counting, while Amara sang, and he didn't know what number he was on."],
      ["\"Jiro goes in the middle.\"", `You have one of his hands, and Amara has the other. You go too fast for him. He gets to eleven, and after that he just shouts 'eleven.'

Jiro: At weddings I count the lamps, to look busy. I'd always hoped to be asked.

Amara: I'm asking, love. Again.`, "You and Amara swung Jiro round between you, until the only number that he had left was eleven."]
    ],
    back: {
      count: `Amara: I came down the ladder this morning counting out loud, love. That's Jiro's dancing, that is. You told him that he could, so I'm blaming you.`,
      sing: `Jiro: I've had Amara's tune in my head for four days, since the dancing. I don't know how many bars it has. I haven't checked.`,
      middle: `Jiro: I've rubbed out my chalk footprints. There wasn't one for the middle. Amara says that I'm to be in the middle again, if you're free.`
    }
  }
};
const PAIR_IDS = Object.keys(PAIR_SCENES), pairWord = id => id.split("_")[0];
const PAIR_HANDS = ["pulse_lena_tomas", "lids_jiro_sela", "dance_amara_jiro", "bread_mira_tomas"]; // it takes both hands, or knees
const pairOnTerms = id => PAIR_SCENES[id].who.every(who => isAlive(who) && state.promises[who] !== "broken" && !isWary(who));
// The rows of SMALL_ANSWERS (src/small-answers.js), behind all the others.
const PAIR_ROWS = Object.fromEntries(PAIR_IDS.map(id => [pairWord(id), {
  who: PAIR_SCENES[id].who, at: ["corridor", "act2_spine_next", "course_open", "warmth_meal", "lull", "offshift_open", "reply_ready", "faction_split", "sun_payoff", "final_choice"],
  place: at => ["lull", "warmth_meal", "offshift_open", "faction_split", "final_choice"].includes(at) ? "last" : "", when: () => pairOnTerms(id),
  lines: Object.defineProperties({}, Object.fromEntries(Object.entries(PAIR_SCENES[id].back).map(([value, line]) => [value, { enumerable: true, get: () => state.scene === "faction_split" ? line : hangQuoted(line) }])))
}]));
function pairHurts(id) {
  const f = state.flags;
  return PAIR_HANDS.includes(id) && (pressHandsYou() || PAIR_SCENES[id].who.some(who => pressHands(who) || f.press === "sent" && f.press_who === who || f.press === "spared" && f.press_for === who || postsHurt().some(at => at.who === who)));
}
// The doors, for hangoutDoors (src/free-time.js). Whoever has had one this run doesn't get another.
function pairDoors() {
  const done = hangoutsDone(), had = done.filter(id => PAIR_SCENES[id]), taken = new Set(had.flatMap(id => PAIR_SCENES[id].who)), doors = [];
  if (!visitsDone().length) return doors;
  const rows = state.flags.round === "2" ? [...PAIR_IDS].reverse() : PAIR_IDS;
  for (const id of [...rows].sort(byVisitAge)) {
    const { who, text } = PAIR_SCENES[id];
    if (doors.length === 2 || who.some(one => taken.has(one)) || !pairOnTerms(id) || who.some(hisShut) || pairHurts(id)) continue;
    who.forEach(one => taken.add(one));
    doors.push({ text, next: id, aliveAll: who, tag: "bond", flag: { hangouts: [...done, id].join("-"), lives_next: state.scene, ...visitFlag(id) } });
  }
  return doors;
}
registerScenes(Object.fromEntries(PAIR_IDS.map(id => {
  const { who, scene, answers, back } = PAIR_SCENES[id];
  return [id, {
    image: `images/${who[0]}.jpg`, text: () => scene,
    onEnter: () => { if (!who.every(isAlive)) return "lives_back"; },
    get choices() {
      return answers.map(([text, reply, remember], at) => ({ text, next: "lives_back", flag: { [`said_${pairWord(id)}`]: Object.keys(back)[at] }, remember,
        affinity: Object.fromEntries(who.map(one => [one, 4])), trust: Object.fromEntries(who.map(one => [one, 2])), effects: { cohesion: 1 }, reply: [{ who: who[0], text: reply }] }));
    }
  }];
})));
