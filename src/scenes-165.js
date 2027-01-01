// Sunsplitter — scenes-165.js
// SUN-SECOND-CHAPTERS-01: Jiro's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_jiro, two_jiro_end
// PRECONDITIONS: Jiro and Mira alive at two_jiro (twoStart); Jiro alive at two_jiro_end (livesCast), Mira perhaps not.
// STATE WRITES: flags two_jiro ("told" | "silent" | "screw"), two_jiro_end ("supper" | "ink" | "left"); cohesion, affinity, trust; one memory each.
// DEATH EXPOSURE: none.
// DEAD SPEECH: Mira speaks and acts in two_jiro_end only behind isAlive("mira"); without her, her written figures are found. Nobody else is named.
// CANON (new): Mira built a star sight of her own; Jiro bet her every second four o'clock fix against her calipers; he once wrote a one for a seven, harmlessly.
// IMAGE: REUSE images/jiro_star_window.jpg (Jiro alone, with a page of figures).
// CHRONOLOGY: two_jiro once he's aboard; two_jiro_end some weeks later, before the last supper.

registerScenes({
  two_jiro: {
    image: "images/jiro_star_window.jpg",
    onEnter: () => twoStart("jiro"),
    get text() {
      return `You're in observation with Jiro. He has a bet on with Mira, and he wants to lose it.

"Tomorrow we each work out where the ship is, by hand," says Jiro. "If she's closer, she does my four o'clock position every second night, and checks mine. If I am, I get her good calipers."

You ask why he'd want to lose.

"Everybody steers by my number, and nobody does their own," says Jiro. "I want to be told that I'm wrong, to my face."

Mira has built her own star sight to measure with. He's seen that one of its screws is loose.

"She'll be a whole degree out, and I'll win," says Jiro. "But she hates anybody going near her tools. What do I do about the screw?"`;
    },
    choices: [
      { text: "\"Tell her.\" It's her sight, and it should be a fair bet.", next: "lives_back", flag: { two_jiro: "told" }, affinity: { jiro: 2, mira: -2 }, trust: { jiro: 4, mira: 4 }, remember: "Jiro wanted to lose a bet to Mira. You had him tell her that her star sight had a loose screw.",
        reply: [{ who: "mira", text: `"You've been at my sight," says Mira. "I only looked," says Jiro. She tightens the screw, and she calls off the bet. "I'll do my own," she says. "You'll hear if you're wrong."` }] },
      { text: "\"Say nothing.\" It's a bet, and checking her own sight is part of it.", next: "lives_back", effects: { cohesion: -1 }, flag: { two_jiro: "silent" }, affinity: { jiro: 1, mira: -4 }, trust: { jiro: 3 }, remember: "Jiro knew why Mira would lose their bet. You had him keep quiet, and she lost.",
        reply: [{ who: "mira", text: `She's a degree out. She puts the calipers in his hand. Ten minutes later she's back, with the screw. "Did you know?" says Mira. "Yes," says Jiro. She goes out without the calipers.` }] },
      { text: "Tighten it yourself, tonight. She'll win, but you'll have touched her sight and told nobody.", next: "lives_back", effects: { cohesion: 1 }, flag: { two_jiro: "screw" }, affinity: { jiro: 5, mira: 3 }, trust: { jiro: -2 }, remember: "You tightened a screw in Mira's star sight at night, so that she could beat Jiro. She doesn't know.",
        reply: [{ who: "mira", text: `Mira wins by a tenth of a degree. "You were wrong," she tells him. "Yes," says Jiro, and he can't stop smiling. Then he looks at the screw, and at you, and he stops.` }] }
    ]
  },

  two_jiro_end: {
    image: "images/jiro_star_window.jpg",
    onEnter: () => { if (!livesCast("two_jiro_end")) return "lives_back"; },
    get text() {
      const mira = isAlive("mira");
      const open = mira ? {
        told: `You had Jiro tell Mira about the loose screw in her star sight, and she called off the bet. She's worked out a position of her own every day since, to catch him out.`,
        silent: `You had Jiro keep quiet, and Mira lost the bet. She's worked out a position of her own every day since, to win back her calipers.`,
        screw: `You tightened the screw, and Mira won the bet. She's done the four o'clock position every second night since, and she checks his.`
      }[state.flags.two_jiro] : {
        told: `You had Jiro tell Mira about the loose screw in her star sight, and she called off the bet. She worked out a position of her own every day after that, until she died.`,
        silent: `You had Jiro keep quiet, and Mira lost the bet. She worked out a position of her own every day after that, until she died.`,
        screw: `You tightened the screw, and Mira won the bet. She did the four o'clock position every second night, until she died.`
      }[state.flags.two_jiro];
      return `${mira ? `Jiro and Mira are in observation, with his book open. They want you to settle something.` : `Jiro is in observation, with his book open and Mira's figures next to it. He wants you to settle something.`}

${open}

${mira ? `"He wrote a one in Tuesday's position," says Mira. "It was a seven."` : `"I wrote a one in an old position," says Jiro. "She has a seven. She's right. She can't have got round to telling me."`}

It did no harm. Jiro has his hand flat over the page, and his ears are red.

"I asked for this," says Jiro. "I don't like it as much as I'd expected. Do I read it out, correct it, or leave it?"`;
    },
    choices: [
      { text: "\"Read it out at supper.\" Everybody steers by him, so everybody should know.", next: "lives_back", effects: { cohesion: 1 }, flag: { two_jiro_end: "supper" }, affinity: { jiro: -3 }, trust: { jiro: 6 }, remember: "Jiro wrote a one for a seven. You had him read it out at supper.",
        get reply() {
          return [isAlive("mira") ? { who: "mira", text: `He reads it out, standing up. "It was a seven," says Mira, in case anybody missed it. He can't finish his soup. She eats it for him, and she asks what time he starts tomorrow.` }
            : { who: "jiro", text: `He reads it out, standing up. "Mira found it," says Jiro. He can't finish his soup. He leaves her figures on the table, open, for anybody who wants to see how it's done.` }];
        } },
      { text: "\"Put her number over yours.\" In ink. The book will be right, and nobody else will hear about it.", next: "lives_back", flag: { two_jiro_end: "ink" }, get affinity() { return isAlive("mira") ? { jiro: -1, mira: 5 } : { jiro: 2 }; }, trust: { jiro: 4 }, remember: "Jiro wrote a one for a seven. Mira's number went over his, in ink.",
        get reply() {
          return [isAlive("mira") ? { who: "mira", text: `Mira does it herself, and she leaves a thumbprint. Jiro looks at the thumbprint for a long time. "You've smudged it," he says. "You were wrong," says Mira. He doesn't sleep much.` }
            : { who: "jiro", text: `He rules a line through his own number, and he copies in hers. He makes the seven the way that she did, with a bar across it. It takes him three tries on scrap paper first.` }];
        } },
      { text: "\"Leave it as it is.\" It did no harm, and he's had enough.", next: "lives_back", flag: { two_jiro_end: "left" }, get affinity() { return isAlive("mira") ? { jiro: 6, mira: -4 } : { jiro: 4 }; }, trust: { jiro: 1 }, remember: "Jiro wrote a one for a seven. You let the page stand.",
        get reply() {
          return [isAlive("mira") ? { who: "mira", text: `"It's wrong," says Mira. "Yes," says Jiro, and he shuts the book. She picks up her sight. "Then I don't know what I'm checking it for," she says. She doesn't come the next day.` }
            : { who: "jiro", text: `He shuts the book, and he thanks you. He puts Mira's figures in the drawer under it. An hour later he has them out again, and he's checking the day after.` }];
        } }
    ]
  }
});

secondChapter("jiro", {
  other: "mira",
  open: ["Hear about Jiro's bet.", "He's hoping to lose.", "Look in on Jiro."],
  short: ["Hear about Jiro's bet", "Look in on Jiro"],
  heads: {
    two_jiro: "Observation | Jiro has a bet with Mira || What should he do about the screw?",
    two_jiro_end: "Observation | A page in Jiro's book || What should he do about the mistake?"
  },
  titles: { two_jiro: "The bet with Mira", two_jiro_end: "A one and a seven" },
  places: { two_jiro: "bridge", two_jiro_end: "bridge" },
  mood: {
    supper: `Gets asked about his sevens. Answers every time.`,
    ink: `Has a crossed-out number in his book. Keeps looking at it.`,
    left: `Checks his own pages twice, and tells nobody what he finds.`
  },
  supper: {
    supper: `Jiro gives the day's position, and then he asks if anybody makes it different. He waits for an answer.`,
    ink: `Jiro has brought his book to the table. It's open at the page with the number crossed out, and he lets people touch it.`,
    left: `Somebody asks Jiro if he's ever wrong. "Once," he says, and he looks at you, and he asks for the salt.`
  },
  ending: {
    supper: `Jiro teaches anybody who asks to work out where they are. He's happiest with the ones who argue.`,
    ink: `Jiro has filled another book. The old one stays on his desk, open at the page with the number crossed out.`,
    left: `Jiro still has the book with the wrong number in it. Every year or so he takes it down, and finds the page, and puts it back.`
  }
});
