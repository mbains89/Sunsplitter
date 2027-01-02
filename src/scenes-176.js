// Sunsplitter — scenes-176.js
// SUN-PLANET-YEAR-05: part five of the year on the ground, somebody new. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: born_glass, born_home, born_eve
// SPINE: chair_race (src/scenes-175.js) → born_glass → born_home → born_eve → born_day → born_supper (src/scenes-177.js) → ending_check.
//   In a run where nobody has begun the first child: born_glass → born_supper.
// PRECONDITIONS: as in src/scenes-174.js. bornBegun(): she was begun on day forty (winter_cradle), and it takes nine months.
// STATE WRITES: flags.born_told (log | song | names), flags.born_begun (now | asked | later), flags.born_with (a crew key | all), flags.born_home (one | turns | middle), flags.born_eve (sit | say | list).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker is one of the living. Somebody who died may have had their name in the book, and that's said.
// IMAGE: REUSE images/vault.jpg, images/vault_interior_alt.jpg and images/corridor_growing_light.jpg (people-free). Wanted: a cot made out of a ship.
// CHRONOLOGY: days two hundred and sixty-two, seventy-six and three hundred and ten.
// CANON: what she'll be one day stays unsaid (Manraj, board q216, 2027-01-02). Her name is FIRST_CHILD, src/state.js.
// ═════════════════════════════════════════════════════════════════

const bornBegun = () => ["noor", "asked"].includes(state.flags.winter_cradle);
// Whose she is: whoever has been written in since, or the name from day fifty-three, or "all". "" for a line that's still empty.
function bornWho() {
  const f = state.flags, was = f.born_with || f.year_raise;
  return was === "all" ? "all" : was && crew[was] && isAlive(was) ? was : "";
}
// Who offers, when the name in the book is gone, or there never was one.
const bornOffers = () => ["sela", "elias", "amara", "tomas", "vess", "mira"].filter(who => isAlive(who) && who !== childWho()).slice(0, 2);

const GLASS_SAYS = {
  lena: `She's the length of my hand, and then some. She's got ears. I'd mind my language, if I was anybody else.`, sela: `It says that she can hear. I have been reading to her since the day that she was begun. I am glad that I did not know. I would have been nervous.`,
  amara: `She can hear? Oh God. I've been in here every night for a week, telling her what I think of the lot of you.`, elias: `She kicked. I was on my round. I said stand down, and she stopped. I've told nobody. I'm telling you.`,
  tomas: `I'd like it to be something cheerful. I've been thinking about what I'd want to hear first, and it's plates. Somebody putting out plates.`, mira: `Her heart's at 142. I can hear it through the glass, if I put my teeth on the frame. Don't tell anybody that I put my teeth on the frame.`,
  vess: `Somebody's on the channel, and she can't answer. I know how to talk to somebody like that. I had six years of practice. You just leave gaps.`, jiro: `She'll have heard the pump, mostly. It's in B flat. I thought that we could do better than that.`
};
const GLASS_AFTER = {
  log: { lena: `You left out the part where you were sick in the sink. I was there. Put it in.`, elias: `You read her the bad weeks. Good. She'll find out. Better from us.`, mira: `You got the date of the leak wrong. I didn't say so. She was listening.`, tomas: `I thought you'd skip the part about the seed stock. Thank you for reading it kindly.`, amara: `I'd forgotten half of it. Did I really say that to you, love? I'd say it again.`,
    jiro: `I've never heard the log read aloud. It's rather good. I do come across as fussy.`, sela: `You stopped for a long time at one page. Then you read it. I think that she will have heard you turn it.`, vess: `I liked it where I come in! I know how it goes, and I was still worried!` },
  song: { lena: `That's the worst noise that I've ever heard, and her heart rate went down by ten. I can't argue with it. Do it again.`, elias: `I know four now. You were flat on the second one. So am I.`, mira: `You change key in the third line. So does everybody. I think that it's the song.`, tomas: `She likes the one about the boat. She goes quite still for it. So do I, if I'm honest.`, amara: `I've had to teach you all the words, and I've had to change them. She's not to sing that in front of a priest.`,
    jiro: `I did the low part. I didn't know that I was going to. I'd come in to check the pump.`, sela: `I sang it with you. I have a loud voice, when nobody is asleep. She moved her hand.`, vess: `There's a song with my ship's name in it! I made it up! It's only got the one line, and I've sung it forty times!` },
  names: { lena: `That's a grim sort of bedtime story. I approved of all of it.`, elias: `She ought to know who got her here. That's all of them. You didn't leave anyone out.`, mira: `I've corrected two of the spellings. She can't see them. I still have.`, tomas: `I told her what each of them liked to eat. I think that's how I'd want to be handed down.`, amara: `I cried the whole way through, and she kicked the glass. I think it was get on with it.`,
    jiro: `It took six minutes. I'd thought that it would be longer. I'd thought that it would be shorter, as well.`, sela: `I have said those names every night in the dark. It was good to say them to somebody who is only beginning.`, vess: `I never knew half of them. She'll never know any of them. So we're the same, and I'm going to tell her that.` }
};
// Nobody has begun her. Somebody asks again.
const BEGIN_ASKS = {
  sela: `I have sat in that chair for more than two hundred nights. I do not want to push you. I want to say that I would not be alone in it.`, elias: `The roof held. The air holds. We've had the worst that it does. I'm ready. I thought you should know that somebody is.`,
  amara: `It snowed for three weeks, love, and here we are, racing sleds. If that isn't something to wake up to, I don't know what you're waiting for.`, tomas: `I've noticed that we've begun to leave a place at the table. Nobody has said who for.`,
  vess: `I was the only child on my ship. It was all right. But there ought to be a first one, so that there can be a second one.`, mira: `I've run the rack empty for thirty days. It didn't drop once. I've got nothing left to check.`, lena: `If it's now, I might even see the good bit. I'm not saying that to hurry you. Yes, I am.`, jiro: `It'd be nine months. I've looked at the calendar. There's nothing else down for then.`
};
const COT_OFFER = {
  sela: `I would have her. I am twenty-one now. I have held a baby since we last spoke about it, and I did not drop it.`, elias: `I'd do it. I said so before. I've learned five songs. I said that I'd learn four.`,
  amara: `Give her to me. I'm loud, and I'm always up, and I've a lap. What else is there to it?`, tomas: `I'd like to. I haven't stopped wanting to, if you remember. I've been keeping some of the small spoons back.`,
  vess: `Me! Please! I know that I was a strange child. I'd know what to do with another one.`, mira: `I've sanded the corners. All of them. In both houses. I didn't say anything, in case it was somebody else.`
};
const COT_OFFER_NEW = { sela: `I would have her. I am twenty-one now. I have never held a baby. I have been practicing with a loaf.` }; // no child has been born here yet
const COT_YES = {
  sela: `Thank you. I am going to go outside now and shout. I will come back when I have finished.`, elias: `Right. Good. I'd better oil that door.`, amara: `Me? You're sure? Oh, love. Oh, I've nothing washed.`, tomas: `I'll need to tell the stove. I talk to the stove. I'm so very glad.`, vess: `Received! I received it! I don't know what I do now!`, mira: `Yes. All right. Yes. I've got a list. I've had it since day fifty-three.`
};
const COT_SAYS = {
  sela: `I have made the cot. It was going to be yellow. Then I thought that she might like to choose, so it is not painted.`, elias: `I built a cot. It's got a door. I know that cots don't. It can be opened from the inside.`, amara: `I've the cot made out of a seed crate, and it says THIS WAY UP on it, and I'm leaving that, for it's good advice.`,
  tomas: `It's a bread trough, really. It's just the right size, and it rocks, and it has always been the warmest thing in the house.`, vess: `I made it out of my old bunk! From Dawnbreak! So she'll be the second person who's ever slept in it.`, mira: `I've tested it with forty kilos. I know that she won't be forty kilos. I jumped on it as well.`
};
// The night before the last night.
const EVE = {
  sela: [`What if I love her, and something happens? I used to think that God would see to it. I still think so. I would like it if you would also see to it.`, `That helps. I do not know why it helps that you are frightened too. I think it is because you are still sitting there.`],
  elias: [`I've kept a door my whole life. I've never had anybody on the inside of it who was mine. I keep getting up to check that she's there.`, `Right. Then there's two of us. I can do frightened, if there's two.`],
  amara: [`I'm grand. I'm not grand. My own mother was no good at it, love. What if it's in the blood, like the knees?`, `God, you too? And you the Commander. Well, that's the blind leading the blind. Shove over.`],
  tomas: [`I had a brother who was small for so long that I thought he'd always be. I can't think what one says to them. I've forgotten all of it. I've written down "hello".`, `You know, I think that's the kindest thing you've ever told me. I'll put it on the list, under "hello".`],
  vess: [`I was the baby on my ship. Everybody was so careful with me, and then there wasn't anybody. I don't want to be somebody that she loses. How do you not do that?`, `Oh. Nobody knows? Nobody at all? That's, actually, I like that much better.`],
  mira: [`I can't test it. That's what's wrong. Everything that I've ever built, I've been able to break one first. There's only the one of her.`, `You don't know either. Good. I thought that there was a manual, and that everybody had been too polite to tell me.`],
  lena: [`I said that I wouldn't be here for this. I'd made my peace with it, and I'd got quite fond of my peace. Now I've got to be frightened along with everybody else.`, `You're a great comfort. You look worse than I do. Sit there, and hold that bowl, in case either of us needs it.`],
  jiro: [`I worked out the landing in four days. I've had nine months for this, and I still don't know which way up you hold them. I've looked at drawings.`, `I see. I'd assumed that you knew. It's rather a relief. We could look at the drawings together.`]
};

registerScenes({

  // PRE: chair_race | WRITES: born_told, or born_begun where nobody has begun her | DEATH: none | IMAGE: REUSE images/vault.jpg (people-free)
  born_glass: {
    image: "images/vault.jpg",
    text: () => {
      const order = ["elias", "sela", "amara", "mira", "tomas", "vess", "jiro", "lena"].filter(isAlive), r = bornWho(), a = r && r !== "all" ? r : order[sharedPick(Math.min(3, order.length))], b = isAlive("lena") && a !== "lena" ? "lena" : order.find(who => who !== a);
      if (bornBegun()) return [
        `Day two hundred and sixty-two. ${FIRST_CHILD}'s light has been a different color for seven months. This week the glass has cleared, all by itself, and there she is. She's upside down, and she has got her thumb in her mouth.`,
        `There's a new page in the vault's book. SHE CAN HEAR YOU NOW, it says. TALK TO HER EVERY DAY. IT DOESN'T MATTER WHAT ABOUT.`,
        `${crewFirstName(a)}: ${GLASS_SAYS[a]}`, `${crewFirstName(b)}: ${GLASS_SAYS[b]}`,
        `They've left you the first evening. There's a stool. What does ${FIRST_CHILD} hear from you?`
      ].join("\n\n");
      return [
        `Day two hundred and sixty-two. You go down to the vault to change a filter. All of the lights are the same color, as they have been since the ship was built. The book's still open at the list.`,
        `A ROOF. WATER. AIR THAT STAYS IN. SOMEWHERE WARM TO PUT THEM DOWN. They were ticked on day forty, in pencil. Somebody has been over them since, in ink. SOMEBODY WHO WANTS TO, it says at the bottom, and there are ${LAMPS_NUMBER[yearHere().length] || "eight"} ticks next to it, all in different hands.`,
        `${crewFirstName(a)}: ${BEGIN_ASKS[a]}`, `${crewFirstName(b)}: ${BEGIN_ASKS[b]}`,
        `You said not yet, on day forty. You said to let her sleep until there was something to wake up to. What do you say now?`
      ].join("\n\n");
    },
    get choices() {
      const r = bornWho(), order = yearHere(), a = r && r !== "all" ? r : order[0];
      if (bornBegun()) { const b = order.find(who => who !== a) || a, go = (key, text, line) => ({ text, next: "born_home", flag: { born_told: key }, reply: [line, ...lampsSay(key === "names" ? b : a, GLASS_AFTER[key][key === "names" ? b : a])] });
        return [
          go("log", "The ship's log. From the first page.", `You begin with 04:19:07. You read it as it's written, and you don't leave out the orders. It takes nineteen evenings. By the third there are people sitting on the floor behind you.`),
          go("song", "A song. You only know the one.", `You sing it very quietly, with your back to the door. When you get to the end there's somebody standing in the door, and they know a different second verse. After that there's singing in the vault every night.`),
          go("names", "The names of everybody who isn't here.", `${stonesLost().length < 2 ? `There's only Rourke. You say who he was, and one thing about him, and then you find that there are more.` : `You say who they were, and one thing about each of them.`} ${stonesLost().length < 2 ? `You leave him asleep in his chair, in the story, and you say good night.` : longLost() ? `You leave ${crewFirstName(longLost())} until last, and you take your time.` : `You begin with Rourke.`} She's got her hand flat against the glass the whole way through. They do that. It doesn't mean anything.`)
        ]; }
      const go = (key, text, reply) => ({ text, next: "born_supper", flag: { born_begun: key }, reply });
      return [
        go("now", `Begin with ${FIRST_CHILD}. Tonight, with everybody here.`, [`You have to fetch them all. They stand round the rack in their socks. There's a switch, and it's very small, and you ask who'd like to do it, and in the end there are ${LAMPS_NUMBER[Math.min(9, order.length + 1)]} thumbs on it.`, `One light goes out. For a moment nobody breathes. Then it comes on again, and it's a different color from all of the others.`]),
        go("asked", "It isn't yours to say. Leave them the switch.", [`You put your own tick at the bottom, with the rest, and you go and change the filter. It takes you twenty minutes, and nobody comes near you.`, `When you walk back past the rack there's one light that's a different color from the others. Everybody's looking at the ceiling. Nobody will tell you who it was.`]),
        go("later", "Not this year. Let her have a bed first.", [`There's a silence. "All right," somebody says. "But we're building the bed." They start on it that night. There's a good deal of hammering for somebody who isn't coming yet.`, `It stands in the galley, with a blanket in it. People keep putting their hats in there, and then saying sorry, and taking them out.`])
      ];
    }
  },

  // PRE: born_glass, bornBegun() | WRITES: born_with where the book has no living name in it, or else born_home | DEATH: none | IMAGE: REUSE images/corridor_growing_light.jpg (people-free)
  born_home: {
    image: "images/corridor_growing_light.jpg",
    text: () => {
      const f = state.flags, who = bornWho(), was = f.year_raise, two = f.long_go !== "all" && lampsTheirs().length;
      const open = `Day two hundred and seventy-six. Five weeks to go. There's a new page in the book. WHO IS TAKING HER HOME? it says, and there's a box to write in.`;
      if (!who) return [open,
        was && crew[was] && !isAlive(was) ? `You turn back to the other page, for the name. It says ${crewFirstName(was).toUpperCase()}, in ink. Nobody had wanted to be the one to look. There's a small stack of things on the shelf that ${crewFirstName(was)} had been making for her, and the top one isn't finished.` : `You turn back to the other page. The line on it is still empty. You'd left it, on day fifty-three, because there wasn't any hurry.`,
        ...bornOffers().map(key => `${crewFirstName(key)}: ${!f.long_child && COT_OFFER_NEW[key] || COT_OFFER[key]}`),
        `There's the pencil, on its string. Whose name goes in?`].join("\n\n");
      return [open, who === "all" ? `All of your names are in it already, from day fifty-three, all round the edge of the page. It looks like a card for somebody who's in hospital.` : `${crewFirstName(who)}'s name is in it already. ${crewFirstName(who)} has been ready since about the day after it was written.`,
        who === "all" ? `There are four cots. Nobody had told anybody. One of them has wheels.` : `${crewFirstName(who)}: ${COT_SAYS[who]}`,
        two ? `But there are two houses, and both of them have been tidied. Nobody has said anything about it. There's been a good deal of not saying it, over the radio, every night.` : `But it's the one house, and it's loud, and there isn't a corner in it that hasn't got somebody's feet in it. Everybody has an idea about that, and no two of them are the same.`,
        `Where does she sleep?`].join("\n\n");
    },
    get choices() {
      const f = state.flags, who = bornWho(), two = f.long_go !== "all" && lampsTheirs().length, offers = bornOffers();
      if (!who) { const go = (key, text, reply) => ({ text, next: "born_eve", flag: { born_with: key }, ...(crew[key] ? { affinity: { [key]: 4 } } : {}), reply });
        return [...offers.map(key => go(key, `${crewFirstName(key)}. Write it in ink.`, [...lampsSay(key, COT_YES[key]), offers.length > 1 ? `${crewFirstName(offers.find(o => o !== key))} looks at the page for a while, and then draws a line under it with a ruler. "And I'm next door," it says under the line. "With spare blankets."` : `Somebody fetches a blanket, and somebody fetches another one. There's a heap by the evening.`])),
          go("all", "Everybody. All the way round the edge.", [`It takes a while, because there's only the one pencil. When it's done there isn't any room left on the page. It looks like a card for somebody who's in hospital.`, `"She'll be spoiled," somebody says. Everybody thinks about that, and you can see them looking forward to it.`])]; }
      const name = who === "all" ? "" : crewFirstName(who), go = (key, text, reply) => ({ text, next: "born_eve", flag: { born_home: key }, ...(name ? { affinity: { [who]: 2 } } : {}), reply });
      return [
        go("one", name ? `With ${name}, wherever ${name} is. That's home.` : "Wherever it's warmest. Whoever's up gets her.", [name ? `${name} nods, and doesn't say anything, and goes and moves the bed eleven centimeters to the left. By the evening it has been moved back.` : `There's a list of who's up when. It turns out that somebody has always been up, at every hour of the night, since the landing. Nobody had known that about the others.`]),
        go("turns", two ? "A week in each house. Two beds, two blankets." : "A night with each of you. She'll go round.", [two ? `Both of the houses cheer. You hold the radio away from your ear. So there'll be two of everything, and she'll be the first person on this world who's from both ends of it.` : `There's a list by supper. Somebody has put themselves down twice, in two different hands. It's let go.`, `"She'll learn to sleep anywhere," somebody says. "I wish that I had."`]),
        go("middle", "A room of her own, with four doors.", [`It takes three weeks, and nearly all the plate that's left. There are four doors in it, and not one of them has a lock. ${f.long_half === "hut" ? `They make you go out and measure the hut, to see how you got a bed into that.` : `It isn't any bigger than a cupboard.`}`, `When it's finished you all go and stand in it. Then somebody comes in through each of the doors, to see what that's like, and you can't get out.`])
      ];
    }
  },

  // PRE: born_home | WRITES: born_eve, by choice | DEATH: none | IMAGE: REUSE images/vault_interior_alt.jpg (people-free)
  born_eve: {
    image: "images/vault_interior_alt.jpg",
    text: () => {
      const who = bornEve(), love = doorPeople().includes(who), her = state.flags.long_child ? childWho() : "", home = state.flags.long_go === "all" && lampsOnShip();
      return [
        `Day three hundred and ten. It's the middle of the night. The book says two days, and there's only one page after that. ${home ? `You go down to the vault to have a look at her` : `Everybody has been sleeping on the floor outside the vault since the weekend, in heaps, and nobody has said why. You step over them to have a look at her`}, and ${crewFirstName(who)} is there, on the stool, in the dark.`,
        `${crewFirstName(who)}: ${(EVE[who] || [])[0]}`,
        her && her !== who ? `Somewhere behind you ${crewFirstName(her)}'s has started up, for the third time tonight. You both listen to it. It doesn't help.` : love ? `You've known for a week that something was the matter. ${home ? `There's been a cold place in the bed every night, from about two o'clock.` : `${yearHe(who) === "he" ? "He" : "She"}'d told everybody that it was the floor.`}` : `You'd come down for the same reason. You don't say so yet.`,
        `She turns over, behind the glass. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = bornEve(), name = crewFirstName(who), love = doorPeople().includes(who), go = (key, text, reply) => ({ text, next: "born_day", flag: { born_eve: key }, affinity: { [who]: 3 }, reply });
      return [
        go("sit", "Sit down on the floor. Stay there.", [`You don't say anything wise. You haven't got anything wise. You sit with your back against the stool, and after a while there's a hand on your head, as if you were a dog.`, love ? `You wake up in the morning on the floor of the vault, in a heap, with a crick in your neck. Somebody has put a blanket over the pair of you, and gone away again.` : `You wake up in the morning with a crick in your neck. Somebody has put a blanket over the pair of you, and gone away again.`]),
        go("say", "Tell the truth. You're frightened as well.", [`You say what of. It's quite a long list, and some of it's stupid.`, ...lampsSay(who, (EVE[who] || [])[1])]),
        go("list", "Get the pencil. Write down what could go wrong.", [`You get to forty-one. Number nine is BITES. Number thirty is SHE DOESN'T LIKE US. You look at that one for some time.`, `Then ${name} takes the pencil, and turns the page over, and writes down what could go right. It's shorter. It only says HER.`])
      ];
    }
  }
});
// Who's down there in the night: whoever is taking her home, or else whoever's closest to you.
function bornEve() { const who = bornWho(); return who && who !== "all" ? who : yearHere().find(key => key !== childWho()) || yearHere()[0]; }
