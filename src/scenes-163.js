// Sunsplitter — scenes-163.js
// SUN-SECOND-CHAPTERS-01: Tomas's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_tomas, two_tomas_end
// PRECONDITIONS: two_tomas wants Tomas and Lena alive; two_tomas_end wants Tomas alive and flag two_tomas, and has a version without Lena.
// STATE WRITES: two_tomas, two_tomas_end by choice; small cohesion, affinity and trust; remember.
// DEATH EXPOSURE: none.
// DEAD SPEECH: Lena speaks and appears in two_tomas_end, the supper and the ending only behind isAlive("lena").
// CANON: for the last month Lena hasn't been able to read small print, and Tomas has read her the bottles. Tomas couldn't eat with people on the wards once he knew their secrets.
// IMAGE: REUSE images/tomas.jpg (him alone).
// CHRONOLOGY: two_tomas_end is some weeks after two_tomas.

registerScenes({
  two_tomas: {
    image: "images/tomas.jpg",
    onEnter: () => twoStart("tomas"),
    text: `Tomas stops you outside the medbay and pulls the hatch shut, with Lena, the doctor, on the other side of it. He wants to get rid of a secret.

"Lena can't read the small print any more," whispers Tomas. "It's been a month. I come down every night and read her the bottles. The spare glasses don't help. She made me promise not to tell."

"When I worked on the hospital wards, people told me their secrets, and after that I couldn't sit and eat with them. I'd like to eat my supper with Lena, but I sit there thinking about the bottles. Last week she picked up the wrong one, and I only just caught it. If the others hear that, they'll stop going to her."

"I've told you now," says Tomas. "What do I do about the others?"`,
    choices: [
      { text: "Tell everybody at supper. They take the pills that she gives them.", next: "lives_back", flag: { two_tomas: "told" }, effects: { cohesion: 1 }, affinity: { tomas: 2, lena: -4 }, trust: { tomas: 4, lena: -3 }, remember: "Tomas told the crew, on your order, that Lena can't read her own bottles.",
        reply: [{ who: "tomas", text: `He tells them before the plates are out. Lena puts down her fork. "Thank you, Brother Tomas," she says, very politely. She takes her supper back to the medbay.` }] },
      { text: "Give Lena until Sunday. She should say it herself.", next: "lives_back", flag: { two_tomas: "sunday" }, affinity: { tomas: -2, lena: 3 }, trust: { tomas: 2, lena: 2 }, remember: "You gave Lena until Sunday to tell the crew that she can't read small print.",
        reply: [{ who: "tomas", text: `"So I go in there and say that I told you," says Tomas. He goes in. You hear Lena through the hatch. "A month!" she shouts. "You couldn't manage a MONTH?"` }] },
      { text: "Keep it quiet. Read every bottle to her twice.", next: "lives_back", flag: { two_tomas: "twice" }, effects: { cohesion: -1 }, affinity: { tomas: -3, lena: 5 }, trust: { tomas: -2, lena: 4 }, remember: "Lena can't read small print. You, she and Tomas are the only ones who know.",
        reply: [{ who: "tomas", text: `"Twice," says Tomas. "Yes, Commander." He opens the hatch. Lena looks at him, and then at you, and she knows. "Well, come in, then," she says. "Both of you. Start with the top shelf."` }] }
    ]
  },

  two_tomas_end: {
    image: "images/tomas.jpg",
    onEnter: () => { if (!livesCast("two_tomas_end")) return "lives_back"; },
    get text() {
      const lena = isAlive("lena");
      const open = {
        told: lena ? `Lena makes everybody read their own bottle out to her now. She hasn't asked Tomas to read one since he told the crew.` : `After Tomas told the crew, they all read their own bottles out to Lena. She never asked him to read another one.`,
        sunday: lena ? `Lena told the crew on the Sunday, with her mouth full, and asked for the salt. Tomas eats next to her most nights.` : `Lena told the crew on the Sunday, with her mouth full, and asked for the salt. Tomas ate next to her after that.`,
        twice: lena ? `Tomas still reads Lena every bottle, twice. Nobody else knows. He takes his supper away and eats it standing up.` : `Tomas read Lena every bottle, twice, for as long as she lived. He still hasn't told anybody but you.`
      }[state.flags.two_tomas];
      return `Tomas is at your bunk, some weeks later, in his socks. He's holding a card that says SHUT, and he wants to hang it on his own hatch.

${open}

"I've been woken four nights out of five," says Tomas. "Somebody sits down on my feet and tells me something, and says that I mustn't repeat it. One of them hadn't eaten for three days, and nobody else knew. ${lena ? `Even Lena says that I look dreadful.` : `I lie there afterward and I can't sleep.`} I'd like to sleep the night through, and get up and water the beans."

"I won't hang it up if you say no," says Tomas. "May I?"`;
    },
    choices: [
      { text: "Let him hang it. He needs his sleep.", next: "lives_back", flag: { two_tomas_end: "shut" }, effects: { cohesion: -1 }, affinity: { tomas: 7 }, trust: { tomas: 4 }, remember: "Tomas hung a card on his hatch that says SHUT, and you let him.",
        get reply() { return [{ who: "tomas", text: isAlive("lena") ? `He sleeps for eleven hours. Lena comes by at midnight, reads the card from very close up, and stands there. Then she goes back to the medbay, and she doesn't tell anybody what she came to say.` : `He sleeps for eleven hours. In the morning there are marks on the deck outside, where somebody sat against his hatch for a long time.` }]; } },
      { text: "Say no. People have nobody else to tell.", next: "lives_back", flag: { two_tomas_end: "open" }, effects: { cohesion: 1 }, affinity: { tomas: -4 }, trust: { tomas: -2 }, remember: "Tomas asked to stop hearing everybody's secrets. You told him no.",
        get reply() { return [{ who: "tomas", text: `"No, Commander," says Tomas. "I see." He puts the card in his pocket. ${isAlive("lena") ? `Lena sends him a second pillow the next day, with no note. It's for his feet.` : `That night he moves his pillow, so that there's room at the end for somebody to sit.`}` }]; } },
      { text: "Change what the card says. It should say that he repeats whatever he's told.", next: "lives_back", flag: { two_tomas_end: "repeat" }, affinity: { tomas: 4 }, trust: { tomas: 1 }, remember: "The card on Tomas's hatch says that he'll repeat whatever he's told.",
        get reply() { return [{ who: "tomas", text: isAlive("lena") ? `Lena is the first to try it. She sits on his feet and tells him that the soup was bad. By breakfast he has told everybody. "Good," says Lena. But she doesn't tell him anything else.` : `He hangs it up. People still come, for a few nights, and they talk about the soup. Then they stop coming. "I didn't think that they'd all stop," says Tomas.` }]; } }
    ]
  }
});

secondChapter("tomas", {
  other: "lena",
  open: ["Ask Tomas why he's whispering.", "He's waiting outside the medbay.", "See what Tomas is holding."],
  short: ["Why is he whispering?", "What's he holding?"],
  heads: { two_tomas: "Outside the medbay | Tomas has a secret to get rid of || What should Tomas do?", two_tomas_end: "Your bunk, at night | Tomas has made a card for his hatch || Does he hang it up?" },
  titles: { two_tomas: "The small print", two_tomas_end: "The card on his hatch" },
  places: { two_tomas: "medbay", two_tomas_end: "berths" },
  mood: {
    shut: `Sleeping through. There's a card on his hatch that says SHUT.`,
    open: `Tired. Somebody sat on his feet again last night.`,
    repeat: `Rested, and a bit lonely. Nobody tells him secrets now.`
  },
  supper: {
    shut: `Tomas has slept, and it shows. He asks for the bread, and nobody leans over to whisper to him.`,
    open: `Tomas has dark rings under his eyes. He knows something about everybody at the table, and he passes them the bread.`,
    repeat: `Tomas tells the whole table what he heard today, which is that the soup was bad. It's all that anybody tells him now.`
  },
  ending: {
    shut: `Tomas kept the card on his hatch. Then one night he took it down himself, and he left the hatch open a hand's width.`,
    open: `People went on waking Tomas up to tell him things. He never repeated one of them, and he slept in the afternoons.`,
    repeat: `Tomas never took the card down. People talked to him about beans and supper, and he was glad of it, on most days.`
  }
});
