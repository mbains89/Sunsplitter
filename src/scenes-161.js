// Sunsplitter — scenes-161.js
// SUN-SECOND-CHAPTERS-01: Elias's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_elias, two_elias_end
// PRECONDITIONS: Elias and Sela living and aboard for two_elias. Elias living for two_elias_end; Sela may be dead by then.
// STATE WRITES: two_elias (on | knee | rest), two_elias_end (order | free | all), by choice; affinity, trust, cohesion, memories
// DEATH EXPOSURE: none
// DEAD SPEECH: Sela speaks in two_elias_end only while isAlive("sela"); without her Elias is alone, and the replies are his
// CANON: new: Elias has a bad left knee that isn't in his medical file. Sela was never allowed to hit anything. She learns to put him on the floor.
// IMAGE: REUSE quiet_elias.jpg, work_elias.jpg (Elias alone in both)
// CHRONOLOGY: two_elias_end is some weeks after two_elias

registerScenes({
  two_elias: {
    image: "images/quiet_elias.jpg",
    onEnter: () => twoStart("elias"),
    get text() {
      return `Elias and Sela come to you on the bridge at six in the morning. They've been fighting each other every night, for practice, and they want you to say if it goes on. He has a bruise under one eye. Her left wrist has swollen to twice its size.

"I asked her to learn to put me on the floor," says Elias. "I'm the strongest aboard. If I ever get an order wrong, nobody could stop me. I want somebody who can."

"We have practiced for nine nights, and I have not put him on the floor once," says Sela. "I like it very much. I was never allowed to hit anything before."

"That wrist's sprained, and she won't rest it," says Elias. "Do we go on?"`;
    },
    choices: [
      { text: "Let them go on. She might need it before the wrist heals.", next: "lives_back", flag: { two_elias: "on" }, affinity: { sela: 5, elias: 2 }, trust: { sela: 3, elias: 2 }, remember: "Elias asked Sela to learn to put him on the floor. You let her go on with a sprained wrist.",
        reply: [{ who: "sela", text: `"Tonight, then," says Sela. She ties up the wrist with a strip of rag, and she pulls the knot tight with her teeth.` }, { who: "elias", text: `"I won't fall over to be kind," Elias tells her. He's looking at the wrist.` }] },
      { text: "Go on, but he tells her where he's weak. She'll never win on strength.", next: "lives_back", flag: { two_elias: "knee" }, affinity: { sela: 3, elias: -2 }, trust: { sela: 2, elias: 3 }, remember: "You made Elias tell Sela where he's weak. It's his left knee.",
        reply: [{ who: "elias", text: `"Left knee," says Elias, after a long time. "It goes sideways. It isn't in my medical file."` }, { who: "sela", text: `Sela looks at the knee. "Thank you," she says. "I will use it." He goes out ahead of her, and then he stops, and lets her go first.` }] },
      { text: "Stop it until she's healed. You need her with two hands.", next: "lives_back", flag: { two_elias: "rest" }, affinity: { sela: -4, elias: 1 }, trust: { sela: -1, elias: 3 }, remember: "Elias asked Sela to learn to put him on the floor. You stopped it, because of her wrist.",
        reply: [{ who: "sela", text: `"No," says Sela. Elias holds the door open for her. She goes, in the end, and she doesn't look at either of you.` }, { who: "elias", text: `"Then nobody can stop me yet," says Elias. "I'll strap the wrist."` }] }
    ]
  },

  two_elias_end: {
    image: "images/work_elias.jpg",
    onEnter: () => { if (!livesCast("two_elias_end")) return "lives_back"; },
    get text() {
      const was = state.flags.two_elias;
      if (!isAlive("sela")) {
        const how = {
          on: `"It took her weeks, and she never got the full use of that hand back."`,
          knee: `"She kicked the bad knee, every time. I still limp."`,
          rest: `"You told her to rest. She practiced by herself, and she got me from behind, in the dark."`
        }[was];
        return `Elias is alone in the suit bay, next to the mattress, and he wants a ruling from you. "Sela could put me on the floor before she died," he says. ${how}

"I have to teach somebody else," says Elias. "If I ever shut a door on people who should come through it, I want somebody to put me on the floor. There might not be time to find you."

"Do they have to wait for your order?" says Elias.`;
      }
      const open = {
        on: `Sela has Elias face down on a mattress in the suit bay, and they want a ruling from you. It has taken her weeks. She still can't close her left hand.`,
        knee: `Sela has Elias on his back on a mattress in the suit bay, and they want a ruling from you. She kicks the bad knee, and it works every time. He has limped for a week.`,
        rest: `Elias is on the floor of the suit bay with a bloody nose, Sela is standing over him, and they want a ruling from you. She has practiced alone for weeks. Tonight she came up behind him in the dark.`
      }[was];
      return `${open}

"I didn't let her," says Elias. He sounds pleased. "If I ever shut a door on people who should come through it, I want her to do that. There might not be time to find you."

"I would do it," says Sela. "I would not enjoy it that time."

"Does she have to wait for your order?" says Elias.`;
    },
    choices: [
      { text: "Say yes, wait for my order. He might be right to shut that door.", next: "lives_back", flag: { two_elias_end: "order" }, affinity: { elias: 2 }, trust: { elias: 5 }, remember: "You ruled that nobody puts Elias on the floor without your order.",
        get reply() {
          return [isAlive("sela") ? { who: "sela", text: `"Then I hope that you are never both wrong on the same day," says Sela.` } : { who: "elias", text: `"And if we're both wrong on the same day?" says Elias.` },
            `Elias writes the rule on the back of his roster, and you sign it. He reads your name twice. He had hoped for the other answer.`];
        } },
      { text: "Say no, don't wait. A door shuts in seconds.", next: "lives_back", effects: { cohesion: -1 }, flag: { two_elias_end: "free" }, affinity: { elias: 5 }, trust: { elias: 3 }, remember: "You ruled that Elias can be put on the floor without your order.",
        get reply() {
          return isAlive("sela") ? [{ who: "sela", text: `"I will not ask you first, then," says Sela. She helps him up.` }, `After that Elias won't climb a ladder with her behind him. She sees it the first time, and she starts going up ahead of him.`]
            : [{ who: "elias", text: `"Good," says Elias. "I'll tell whoever I teach, the first night." He looks behind him on his way out. He never used to.` }];
        } },
      { text: "Say no, and have him teach everybody. One person could be asleep.", next: "lives_back", effects: { cohesion: 1 }, flag: { two_elias_end: "all" }, affinity: { elias: -1 }, trust: { elias: 4 }, remember: "You had Elias teach everybody aboard how to put him on the floor.",
        get reply() {
          return isAlive("sela") ? [{ who: "sela", text: `"It was mine," says Sela. "I was the only person here who could do it." She rolls up the mattress without any help.` }, { who: "elias", text: `"Seven o'clock, then. In the galley," says Elias. He's holding his ribs.` }]
            : [{ who: "elias", text: `"Seven o'clock, then. In the galley," says Elias. He drags the mattress there himself. By the end of the week he can't lift his right arm over his head.` }];
        } }
    ]
  }
});

secondChapter("elias", {
  other: "sela",
  open: ["Ask Elias about the bruise.", "He says that he asked for it.", "Look in on Elias."],
  short: ["Who hit him?", "Look in on him"],
  heads: { two_elias: "Bridge | Elias, Sela and a sprained wrist || Do they go on?", two_elias_end: "Suit bay | How to stop Elias || Does it wait for your order?" },
  titles: { two_elias: "The bruise under his eye", two_elias_end: "Elias on the floor" },
  places: { two_elias: "bridge", two_elias_end: "suits" },
  mood: {
    order: `Carries a rule with your name on it in his pocket.`,
    free: `Looks behind him now. He says that he asked for it.`,
    all: `Bruised all over. He's teaching again at seven.`
  },
  supper: {
    order: `Elias puts his old roster next to your plate, with the rule on the back. "You never had to use it," he says.`,
    free: `Elias sits with his back to the whole room. "Anybody could," he says, and he goes on eating.`,
    all: `Elias has a bruise on his chin, and he won't say whose it is. He tells you that it was done properly.`
  },
  ending: {
    order: `Elias kept the rule that you'd signed. Nobody ever had to ask you for the order.`,
    free: `Elias never did have to be stopped. He went on checking that he could be.`,
    all: `Elias taught the throw to anybody who asked him. He started every lesson on the floor himself.`
  }
});
