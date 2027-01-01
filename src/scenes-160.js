// Sunsplitter — scenes-160.js
// SUN-SECOND-CHAPTERS-01: Lena's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_lena, two_lena_end
// PRECONDITIONS: Lena and Mira alive at two_lena; Lena alive at two_lena_end (livesCast), Mira alive or dead there.
// STATE WRITES: flags two_lena (ordered, excused, built), two_lena_end (cut, waited, pills); small cohesion, affinity, trust; memories.
// DEATH EXPOSURE: none. Nobody dies here on any choice.
// DEAD SPEECH: Mira speaks at two_lena_end only behind isAlive("mira"); without her the Commander asks, and holds the knife.
// CANON (new): Lena still has her appendix; it was booked to come out the week after the ship left. Medbay can numb a small patch by now.
// IMAGE: REUSE images/lena.jpg (Lena alone).
// CHRONOLOGY: two_lena in the free time of the long run; two_lena_end some weeks later.

registerScenes({
  two_lena: {
    image: "images/lena.jpg",
    onEnter: () => twoStart("lena"),
    get text() {
      return `You're in medbay with Lena and Mira. Lena wants Mira to learn how to take out an appendix, and Mira has put the knife down.

"Whose appendix?" you ask.

"Mine," says Lena. "I was booked to have it out the week after we left. If it goes bad, it'll kill me, and I can do everybody's but my own."${state.dying && state.dying.lena ? ` "I know what my scans say. I don't want my appendix to get there first."` : ``}

"I mend pumps," says Mira. "If I cut a pump wrong, I can make another one."

"You stop when you aren't sure," says Lena. "Everybody else would guess." She turns to you. "Does she have to learn it or not?"`;
    },
    choices: [
      { text: "Order Mira to learn it. Somebody has to be able to save Lena, even if Mira hates you for it.", next: "lives_back", flag: { two_lena: "ordered" }, affinity: { lena: 5, mira: -4 }, trust: { lena: 4, mira: -2 }, remember: "You ordered Mira to learn how to take out Lena's appendix.",
        reply: [{ who: "mira", text: `Mira picks the knife up again. "How deep?" she says. "Four millimeters," says Lena. Mira asks her to show that on a ruler. She doesn't look at you when you go.` }] },
      { text: "Let Mira say no. Nobody should be ordered to cut up a friend, but then Lena has nobody.", next: "lives_back", flag: { two_lena: "excused" }, affinity: { mira: 5, lena: -3 }, trust: { mira: 4, lena: -3 }, remember: "Lena asked for somebody who could operate on her, and you let Mira say no.",
        reply: [{ who: "lena", text: `Mira is out of the door before you've finished. "Of course," says Lena, very politely. She puts the knife away. Then she gets out a hand mirror, and she looks at her own stomach in it.` }] },
      { text: "Have Mira build a practice stomach. She can decide after that, but it takes the last good rubber for the pumps.", next: "lives_back", flag: { two_lena: "built" }, affinity: { lena: 2, mira: 2 }, trust: { lena: -1, mira: 1 }, remember: "You had Mira build a rubber stomach for Lena's lessons, out of the good pump rubber.",
        reply: [{ who: "mira", text: `"That's the last good sheet," says Mira. She's measuring Lena with a steel rule already. "Stand up straight." Lena says that it's cold. "It's nineteen degrees," says Mira.` }] }
    ]
  },

  two_lena_end: {
    image: "images/lena.jpg",
    onEnter: () => { if (!livesCast("two_lena_end")) return "lives_back"; },
    get text() {
      const mira = isAlive("mira");
      const open = (mira ? {
        ordered: `Lena is lying on the table in medbay with a pain in her side, and Mira is scrubbing her hands. Mira has had nine lessons, because you ordered it. She was sick before every one.`,
        excused: `Lena is lying on the table in medbay with a pain in her side, under a mirror on a pole. You let Mira say no, so Lena has been practicing on herself, with a pen. Now it hurts too much to sit up and reach, so Mira has picked up the knife after all.`,
        built: `Lena is lying on the table in medbay with a pain in her side, and Mira is beside her. Mira has cut open her rubber stomach thirty-one times, and mended it after each one. Then she said yes. She's never done a person.`
      } : {
        ordered: `Lena is lying on the table in medbay with a pain in her side. You ordered Mira to learn this, and she did, and now Mira is dead. You've got the notes that she made.`,
        excused: `Lena is lying on the table in medbay with a pain in her side, under a mirror on a pole. You let Mira say no, so Lena has been practicing on herself, with a pen. Now it hurts too much to sit up and reach, so you've got the knife.`,
        built: `Lena is lying on the table in medbay with a pain in her side. Mira is dead, but her rubber stomach is still here, and Lena has had you cutting it open and mending it.`
      })[state.flags.two_lena];
      return `${open}

"It's been hurting since lunch, low down on the right," says Lena. "It's gas, or it's my appendix. If that bursts, it'll kill me."

"Which do you think it is?" ${mira ? "says Mira" : "you ask"}.

"I can't tell," says Lena. "${mira ? "Mira" : "You"} can cut, and I'll say where. I can only numb the skin. Or I take the strong antibiotics, and that's the last course that we've got for anybody."

She looks at you. "Doctors shouldn't treat themselves, so you pick," says Lena. "What are we doing?"`;
    },
    choices: [
      { text: "Operate now. It's the only way to be certain, and it's a first try on a person who's awake.", next: "lives_back", flag: { two_lena_end: "cut" }, affinity: { lena: 4 }, trust: { lena: 6 }, remember: "Lena had her appendix out, awake, and gave the orders herself. There was nothing wrong with it.",
        get reply() {
          return isAlive("mira")
            ? [{ who: "mira", text: `It takes Mira fifty-one minutes. Lena gives the orders with her teeth shut. Mira holds the thing up to the lamp. "There's nothing wrong with it," she says.` }, { who: "lena", text: `"Well, it's out," says Lena. She's gray, and she's sweating. She looks at the stitches in the mirror. "Eleven. All the same. Show-off."` }]
            : [{ who: "lena", text: `It takes you over an hour. Lena gives the orders with her teeth shut. There's nothing wrong with it. "Well, it's out," says Lena. She looks at your stitches in the mirror. "God," she says.` }];
        } },
      { text: "Wait until morning. It may be nothing, but if it's her appendix, it could burst in the night.", next: "lives_back", flag: { two_lena_end: "waited" }, affinity: { lena: 2 }, trust: { lena: -3 }, remember: "Lena had a pain that could have been her appendix. You made her wait until morning, and it was gas.",
        get reply() {
          return isAlive("mira")
            ? [{ who: "mira", text: `Nobody goes to bed. At five the pain moves over to the left, and then it goes, loudly. "Gas," says Lena. Mira has held the knife for nine hours. She puts it down and walks out without a word.` }]
            : [{ who: "lena", text: `Neither of you goes to bed. At five the pain moves over to the left, and then it goes, loudly. "Gas," says Lena. She's holding on to the table. "Don't ever make me wait like that again."` }];
        } },
      { text: "Give her the last antibiotics. Nobody gets cut, and there'll be none for the next person.", next: "lives_back", effects: { cohesion: -1 }, flag: { two_lena_end: "pills" }, affinity: { lena: 3 }, trust: { lena: 1 }, remember: "You gave Lena the last strong antibiotics aboard, for a pain that could have been her appendix.",
        get reply() {
          return [{ who: "lena", text: `By the morning the pain has gone. "So was it your appendix?" ${isAlive("mira") ? "says Mira" : "you ask"}. "No idea," says Lena. "And I've still got it." She writes NONE on the empty box, and she puts it back on the shelf.` }];
        } }
    ]
  }
});

secondChapter("lena", {
  other: "mira",
  open: ["Ask Lena why Mira's holding a knife.", "Neither of them looks happy.", "Look in on Lena."],
  short: ["Why has Mira a knife?", "Look in on Lena"],
  heads: { two_lena: "Medbay | Lena wants Mira to learn an operation || Does Mira have to learn it?", two_lena_end: "Medbay | Lena has a pain in her side || What do you do for Lena?" },
  titles: { two_lena: "A lesson for Mira", two_lena_end: "The pain in her side" },
  places: { two_lena: "medbay", two_lena_end: "medbay" },
  mood: {
    cut: `Walking bent over. She shows people her scar at meals.`,
    waited: `Presses on her right side when she thinks nobody's looking.`,
    pills: `Counting what's left in the medicine cupboard, and then counting it again.`
  },
  supper: {
    cut: `Lena has two helpings. She says that there's room now, and she offers to show everybody the scar.`,
    waited: `Lena eats half of hers, and she waits ten minutes with a hand on her side. Then she eats the rest.`,
    pills: `Lena looks at everybody's hands before she'll let them eat. She has nothing left to give them for a bad cut.`
  },
  ending: {
    cut: `Lena has a scar as long as a finger, low down on the right. She says that it's the best work in the whole medbay, and that she only gave the orders.`,
    waited: `Lena still has her appendix. Whenever her stomach hurts she looks at the clock, and she gives it until morning.`,
    pills: `Lena still has her appendix, and an empty box with NONE on it. She has told everybody what the last course was spent on, and on whom.`
  }
});
