// Sunsplitter — scenes-112.js
// SUN-COMMANDER-PAST-01: BEFORE.yard, a strike leader. Words only; the scenes and their declaration are in src/scenes-110.js.
// CANON ADDED, true only in runs that pick it: the yard that built the ship was out for eleven weeks, over its air filters. The
//   Commander called it off alone, for the chair. Elias had the gate; Mira went in by the tunnel to finish the drive. The two
//   growers that Elias struck off had brought the picket its soup.

BEFORE.yard = {
  name: "A strike leader",
  about: "You shut the yard that built this ship. Then they offered you the ship.",
  card: "once a strike leader",
  fact: "Before the ship you led out the yard that was building it, for eleven weeks. You called it off, on your own, when they offered you the command.",
  trust: { amara: 6, tomas: 5, elias: -5, mira: -5 },
  slides: [
    { art: "images/ship_exterior_2.jpg", alt: "The Sunsplitter from outside, a wide, short hull with its front torn open.",
      text: "Four thousand people built her. For eleven weeks you kept every one of them on the wrong side of the gate, in the rain, until somebody agreed to talk about the air filters." },
    { art: "images/abandoned_sealed.jpg", alt: "A sealed hatch in an empty corridor.",
      text: "On the last night they offered you a chair. It was the one on the bridge. You called it off at six in the morning, on your own. Nobody voted. By nine they were all back at work." },
    { art: "images/onboarding_background.jpg", alt: "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side.",
      text: "Alarm lights run the length of the corridor. You know who wired them, and how tired they were. In the medical bay, a man is dying on the next table, and you open your eyes." }
  ],

  wake: {
    image: "images/medbay_dim_empty.jpg", rourke: "stayed", cause: "died with company",
    memory: "Rourke had his union card in his hand. You stayed until he was gone.",
    choice: { text: "See what the dying man has in his hand.", effects: { cohesion: 4 } },
    text: () => `It's a union card.

He has got it out of his top pocket somehow, and he's trying to give it to you. YARD AND DOCK, it says. MARCUS ROURKE. He's paid up. He has every stamp there is.

You barely knew him. There were four thousand of them. But he'd have been on that gate in week nine, in the rain, because they all were.

"He won't let go of it," says Lena Voss. "I've tried. It's where I want to put a line."

"I was on the other side of that gate," says Elias Kane, from the hatch. He looks at the man on the table. "He had a good arm."

Rourke turns the card over. It takes him some time. On the back there's a box that says NAME OF YOUR REPRESENTATIVE, and he puts his thumb on it, and looks at you.

You stay. It takes twelve minutes.`,
    choices: [
      { text: "Tell him that it was a good deal.", effects: { cohesion: 3 },
        reply: `You tell him about the filters, and the rest days, and the money for the widows. You don't tell him about the chair. At the end he squeezes the card. You'd like to think that he was voting for it.` },
      { text: "Tell him about the chair.", trust: { lena: 3 },
        reply: `You tell him all of it. You've never said it out loud before. His thumb stays where it is, on the box, and he doesn't look away. You'll never know what he thought. You suppose that this is what it's like to be on the other end of it.` }
    ]
  },

  says: {
    wake: { at: "last", line: () => `There's a pump running somewhere under the deck, and it was fitted by somebody in a hurry. You wrote a letter about that pump. They wrote back to say that it had been noted.` },
    intro_lena: { at: "end", line: () => `She looks at the racks, and then at you. "You were out for eleven weeks over the air filters," she says. "I'd have thanked you for twelve."` },
    intro_elias: { at: "last", line: () => `"I had the gate," he says. "For all eleven weeks. One of yours hit me with a flask." He puts a finger to the place, over his eye. "There was soup in it. It was quite good soup."` },
    status: { at: "last", line: () => `Nobody has sat down. It takes you a moment to see why that bothers you. They're standing shoulder to shoulder, the way you do at a gate, and they've left you on the other side of it.` },
    lead_prompt: { at: "end", line: () => `"One of them wanted to know if you'd sell them," he says. "I said that it would depend on the chair."` },
    crisis: { at: "last", line: () => `You know that bulkhead. It was on the list. It was number nineteen, and you'd let them have nineteen, because you wanted twenty.` },
    history_elias: { at: "last", line: () => `"They used to bring you soup," he says. "Thursdays. A tall one and a short one, with a trolley. Somebody had to come off that list, and I had photographs of the gate."` },
    vault_sacrifice: { at: "last", line: () => state.flags.vault_sacrifice ? "" : `"Do we get a vote?" somebody says, over the intercom. You can't tell who it was. You've been waiting for somebody to ask you that since six o'clock that morning.` },
    tug_berths: { at: "last", line: () => `There's a flask wedged behind the seat. It's got a big dent in one side, about the size of a forehead. You know it. They came to the gate every Thursday for eleven weeks, with a trolley, and nobody had asked them to. You'd never found out what they were called.` },
    act2_tether_sighting: { at: "end", line: () => `You know that annex. It was put together at night, in week two, by whoever would cross. You had stood at the gate and told them that it would never hold. You've never been so glad to be wrong.` },
    vess_boarding: { at: "end", line: () => `She stops with one boot in the air. "Is there a line?" she asks. "I don't want to cross anything." You look down. You really do have to look.` },
    faction_split: { at: "last", line: () => `There's one flask, and it goes ${closeSupper() || visibleLivingCrewCount() <= 4 ? "round the table" : "from table to table"}. It doesn't come to you. You know what it means when a crew does that. You used to be so pleased when you saw it.` },
    file_spent: { at: "last", line: () => `"The soup," somebody says. "That was the two with the soup." You hadn't known until now. You find that you can still taste it.` },
    final_choice: { at: "last", line: () => `You ought to ask them. There isn't time for a vote. There wasn't the last time, either, and that time you had until nine o'clock.` }
  },

  event: {
    head: "Main corridor | The crew want five things, in writing || What do you tell them?",
    image: "images/corridor_pressure_3.jpg",
    text: () => `There's a sheet of paper under your door. WE THE CREW, it says at the top. Then it has numbers.

ONE. One day off in eight.
TWO. Hot water, and not only for tea.
THREE. Nobody goes into a duct alone.
FOUR. When you have decided something, you come and tell us yourself.

Five has been crossed out, and then somebody has written it in again, harder. FIVE. PUDDING.

You know this form. You ought to. You wrote it, for four thousand people. Somebody has kept a copy, and changed the names.

They're outside in the corridor, and they've brought a flask.${beforeCrew({
      elias: `Elias is standing with them. "I've never been on this side of one," he says. "It's a lot colder."`,
      amara: `"Five's mine," says Amara. "Don't you laugh, love. Five's the only one I'd go to the wall for."`,
      mira: `Mira isn't with them. She has put her head out of engineering. "I don't do these," she says. "I've got work." She doesn't go back in.`
    })}`,
    choices: [
      { did: "signed", text: "Sign it. All five.", effects: { cohesion: 8, supplies: -5 }, lean: { living: 1 }, affinity: { amara: 3 },
        reply: `You sign it against the wall. They'd been ready for a week of this, and they've still got most of a flask. "What do we do now?" somebody says. You tell them that they've got a day off. Nobody knows how you do that. By the afternoon they're mending things.` },
      { did: "bargain", text: "Bargain. You know how it goes.", effects: { integrity: 5, cohesion: 2 },
        reply: `It takes all night. You refuse to talk about Five. You give them Two, and you let them see that it hurts. At four in the morning you give them Four, with your head in your hands, and you'd have given them Four for nothing. "You're horrible to be on the other side of," somebody says. It's the nicest thing that anybody has said to you since the launch.` },
      { did: "refused", text: "Send them back to work.", effects: { integrity: 7, cohesion: -5 }, lean: { future: 1 },
        reply: `They go. One of them leaves the flask outside your door, on its own, in the middle of the corridor. You know that one. You invented that one. It means that they'll be back.` }
    ]
  },

  leak: {
    text: () => `Elias is waiting for you in the corridor, with his back against the wall and one boot up behind him. It's how he used to stand at the gate.

"Six in the morning," he says. "You came out on your own, and you told them that it was over. There were four thousand of them. I was counting how many of them you asked." He holds up one hand, and shuts it. There's nothing in it.

"By nine they'd all gone back in. By ten you had a berth." He has a folder. He taps it against his leg. "They wrote down what you were worth. It's only the one page. Somebody has put 'cheap' in the margin, and it isn't my writing."${beforeLeakEnd()}`,
    choices: [
      { text: "\"I took the chair. I never told them.\"", effects: { cohesion: -4 }, flag: { past: "owned" },
        reply: [{ who: "elias", text: `"No," says Elias. "I kept thinking that you would. I used to look out for it." He puts his boot down. "I'd have let you up on the van, to say it. I'd have held the ladder."` }] },
      { text: "\"They got their filters. You're breathing through one.\"", effects: { cohesion: -6 }, flag: { past: "denied" },
        reply: [{ who: "elias", text: `Elias breathes in. He makes a point of it. "So I am," he says. "So's everybody here. I could count them for you. It wouldn't take as long as four thousand."` }] },
      { text: "Ask him what he wants for it.", effects: { cohesion: -2 }, flag: { past: "deal" },
        reply: [{ who: "elias", text: `"Listen to you," says Elias. "It took them eleven weeks to get you to ask that." He shakes his head. "Nothing yet. I'll put it in writing."` }] },
      { text: "Go past him.",
        reply: [{ who: "elias", text: `He lets you. He even says "mind how you go," the way he used to say it to the ones who crossed.` }] }
    ]
  },

  breath: {
    answer: "sitdown", image: "images/corridor_variant_2.jpg",
    line: () => isAlive("mira") ? `Mira: It lives on what we breathe out when we work. If nobody worked, it would starve.\n\nThen they all turn round, and look at you.`
      : `It lives on what people breathe out when they work. If nobody worked, it would starve. They've all seen that at the same moment, and they've all turned round to look at you.`,
    choice: { text: "Down tools. Everybody, and everything, for three days.", effects: { integrity: -5, cohesion: 3 }, lean: { living: 1 } },
    text: () => `You've never called one against a mold before.

The pumps go off, and then the lights. Everybody sits down along the spine with their backs against the wall. Nobody climbs anything. Nobody lifts anything. There's a rota for who's allowed to talk.

You'd forgotten how heavy it is, when it's four thousand. You'd forgotten how heavy it is at all.${beforeCrew({
      mira: `Mira hasn't sat down since the launch, and she doesn't know what to do with her hands. Somebody gives her a cup to hold. It's empty. She holds it for three days.`,
      elias: `Elias has made a brazier out of a bucket and a lamp. He has got it exactly right, down to the holes. He sat across from one for eleven weeks.`,
      sela: `"What do you do, while you are not doing anything?" says Sela. Somebody tells her that you sing, usually, but that this one is a quiet one.`
    })}

On the second night something in the trunks starts to smell of vinegar. By the third morning it has stopped.

Nobody crossed. You keep looking along the line, to make sure. They're all still there.`,
    choices: [
      { text: "Ask for a show of hands before anybody gets up.", trust: { tomas: 4, amara: 4 },
        reply: `It's everybody. One of the hands is yours. You leave it up for longer than you need to, and nobody says a word about it.` },
      { text: "Go down the line and thank them, one at a time.", trust: { elias: 4, mira: 4 },
        reply: `You never did that, either. You'd gone out of the side door. It takes ten minutes. They're all stiff from sitting, and they're embarrassed, and one or two of them say that they'd do it again.` }
    ],
    get after() { return isAlive("elias") ? `The pumps are back on. There's a round black mark on the deck in the spine, where the bucket was. People walk round it.` : `The pumps are back on, and nobody has gone back to bed yet.`; }
  },

  custody: {
    answer: "tearun", image: "images/corridor_variant_3.jpg",
    line: () => `You know this hatch. You know the panel beside it, too, the one that says SPARE. What's behind it isn't on the drawing. The night shift left it there, so that they could get to the kettle.`,
    choice: { text: "Open the tea run. It goes all the way out to the skin.", effects: { integrity: -4, supplies: -1 }, lean: { living: 1 } },
    text: () => `There are two screws, and the second one is only for show.

Behind the panel there's a crawlway. It runs for forty meters, from the vault to the outside of the ship, and it doesn't pass anybody's bunk. It isn't on a drawing anywhere. The people who made it weren't supposed to be stopping for tea.

They've signed it. There are names in paint pen, both sides, all the way along, with the dates. WEEK ONE. WEEK FIVE, STILL OUT. There's a shelf, with a ring on it where the kettle stood. And there's a picture of you. You're sitting in a very big chair, and you've got a crown on. It's quite a good likeness. It has got the hands right.

It's dated the day after.${beforeCrew({
      mira: `Mira has put her head in, and she doesn't say anything for some time. "This is four hundred kilograms," she says, in the end. "I've been trimming the ship against it since we left. I thought that it was me."`,
      elias: `"I searched this ship," says Elias. "Twice. I had dogs."`,
      amara: `"They'd a kettle in here," says Amara, "and I've been drinking that out of a tap." She sounds as if she's going to take it up with somebody.`
    })}

You open it at both ends. The heat goes down it like people going home.`,
    choices: [
      { text: "Read out the names, all forty meters of them.", trust: { mira: 4, tomas: 4 },
        reply: `There are a hundred and sixty-two. You do it on your hands and knees, with a lamp in your teeth, and you have to come back out to say each one. The paint's soft from the heat, by the end. The names don't run.` },
      { text: "Leave the picture where it is.", trust: { elias: 5, amara: 3 },
        reply: `Somebody has got a cloth out already. You tell them to leave it. "It's the only portrait of me that there is," you say. After a while one of them starts to laugh, and has to go and stand in the corridor.` }
    ],
    after: `There's a panel off beside the vault, and it's going to stay off. Somebody has put a kettle on the shelf in there, on the ring where the other one was. It never needs plugging in.`
  },

  late: {
    image: "images/corridor_variant_3.jpg",
    who: {
      mira: {
        text: () => `"I want to tell you something, and then I would like you to shout," says Mira. She has shut the door behind her.

"There was a tunnel. It came up under the drive hall. I used it from week four to week eleven. I had a torch, and I took my shoes off, so that nobody would hear me on the grating." She's looking at a place on the wall just next to your head. "I could hear all of you singing. I was fitting the injectors. If I had stayed out, she wouldn't have been finished in time, and there would be nobody here at all. I've done that sum, and it's right."

She waits.

"I used to put my shoes back on, and cry," says Mira. "Go on, please."`,
        choices: [
          { end: "told", text: "\"I crossed it as well. I only did it later, and they gave me a chair.\"", trust: { mira: 5 },
            reply: [{ who: "mira", text: `Mira looks at you, properly, for once. "Then we're both scabs," she says. She tries the word out, as if it were a part that somebody had sent her. "It's better with two."` }] },
          { end: "vote", text: "\"This crew votes from now on. I'll need you there, to count.\"", affinity: { mira: 5 },
            reply: [{ who: "mira", text: `"I don't do these," says Mira. Then she says, "What is a quorum?" By the evening there's a steel box with a slot in the top. She has taken the burrs off the slot, so that nobody will cut themselves.` }] }
        ]
      },
      elias: {
        text: () => `Elias has brought two cups. He gives you one of them, and stands beside you, facing the same way that you are.

"They gave me sixty men and a Friday," he says. "Week ten. I was to have that gate clear by breakfast. I had it in writing." He drinks some. "I told them that the trucks wouldn't start."

You wait for the rest of it.

"There wasn't anything wrong with the trucks," says Elias. "I've never worked it out. I don't know if I did it for the four thousand, or if it was the soup."`,
        choices: [
          { end: "told", text: "Tell him what they'd offered you, that same Friday.", trust: { elias: 5 },
            reply: [{ who: "elias", text: `"Friday," says Elias. He works it out. "So I needn't have bothered." Then he starts to laugh. You've never heard it before. It sounds like something heavy being dragged across a yard.` }] },
          { end: "vote", text: "\"There'll be a proper vote again, one day. I want you to guard the box.\"", affinity: { elias: 5 },
            reply: [{ who: "elias", text: `"Who from?" says Elias. "Me," you tell him. He looks into his cup for a while. "That's the first sensible order I've had out of you," he says.` }] }
        ]
      },
      tomas: {
        text: () => `"I had one of yours in," says Tomas. "In week seven. He'd been sleeping at the gate, and it had got into his chest. He was a riveter. He had hands like two shovels."

He turns his own hands over, and looks at them.

"He asked me if you'd won. And I said yes." He leaves that there for a moment. "It was only week seven. I thought that you probably would, you see. I've been meaning to ask you if it was a lie."`,
        choices: [
          { end: "told", text: "\"It was. I sold it, in week eleven.\"", trust: { tomas: 5 },
            reply: [{ who: "tomas", text: `Tomas nods for quite a long time. "He went very easy," he says. "I won't be taking it back off him." He pats your knee as he gets up, twice, like somebody testing a loaf.` }] },
          { end: "vote", text: "\"We'll vote on it. This crew votes from now on.\"", affinity: { tomas: 5 },
            reply: [{ who: "tomas", get text() { return `"On whether I lied to a dying man?" says Tomas. ${state.flags.room_cinema === "fridays" ? "It's the first thing that the ship has voted on since Friday." : "It's the first thing that the ship ever votes on."} He's let off, and he's the only one who votes against it.`; } }] }
        ]
      }
    }
  },

  quiet: `Somebody has the flask. It's been empty for days. It goes all the way round anyway, and this time it stops at you.`,
  ends: {
    told: () => `Everybody aboard knows what they paid you to open the gate. It took a week to go round. They still pass you the flask. They just wipe the top first, and look you in the eye.`,
    vote: () => `There's a vote on everything now. It takes forever. Last week it was pudding, and you spoke against it, and you lost. You've never been so happy to lose anything.`,
    none: () => `The flask still goes round the table without stopping at you. Nobody has ever said why. You suppose that one of them can count to nine o'clock.`
  }
};
