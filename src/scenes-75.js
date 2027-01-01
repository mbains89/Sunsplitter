// Sunsplitter — scenes-75.js
// SUN-COURSE-STOPS-01 (L-066): two more places on the course map, a hospital lighter and a twin's cargo section.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_lighter, lighter_ward, lighter_book, stop_barge, barge_aisle, barge_lift
// SPINE: each stop is entered only from the course map, and every way out goes to course_back.
// WHY: a map is only a choice if the places on it are different from one another.
// PRECONDITIONS: none on who is aboard. Tomas, Jiro and Vess speak only when they are living and aboard.
// STATE WRITES: flags lighter ("signed" | "shared" | "emptied" | "passed"),
//   barge ("vault" | "seed" | "plate" | "boots" | "passed"); declared supplies, integrity, embryos and cohesion;
//   small trust and affinity. No memory line.
// DEATH EXPOSURE: none in the run. The lighter's patients and its nurse died, or left, before the ship came. None of
//   them is named or seen, and none is crew.
// DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive.
// CANON: the twin and its list of names sit beside the five accounts of the departure and settle none of them
//   (FABLE_CASCADE_BACKGROUND, Contested Layer Index). Nobody says why there was one list, or what the one bed sent
//   on would have found.
// IMAGE: REUSE of people-free plates only. Wanted: the lighter's side with its painted numbers; the crate of boots.
// CHRONOLOGY: wherever the course map opens; no day is given.
// ═════════════════════════════════════════════════════════════════

// What the ending says about the two stops. Text only.
function stopsEndingLine(title) {
  const f = state.flags, lines = [];
  if (f.lighter === "signed") lines.push(`There is a book on the medbay locker now. If you want something from the locker, you sign for somebody else.`);
  else if (f.lighter === "shared") lines.push(`Behind you there is a white ship with half a locker of medicine in it, and the lamp by its hatch switched on.`);
  else if (f.lighter === "emptied") lines.push(`The bottles in the medbay still have the lighter's labels on them. Nobody has signed for those.`);
  if (f.barge === "boots") {
    if (title === "Landfall") lines.push(`There are eighty-four pairs of boots along the inside of the hatch, in order of size. Nobody here is small enough for any of them. They get dusted every week.`);
    else if (title === "The Way Back") lines.push(`The crate of boots is strapped down by the hatch, facing home. Nobody has said who they might fit.`);
    else lines.push(`There is a crate of small boots in the stores. Every so often somebody goes in to count them, and comes out in a better mood.`);
  } else if (f.barge === "vault") lines.push(f.turn_stop === "vault" ? `One bank of the vault went on without you with another ship's number on it. It'll keep the cold.` : `One bank of the vault has another ship's number on it. It gets the same rounds as the rest.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: the course map | WRITES: lighter = "passed", by choice | DEATH: none
  // IMAGE: images/lighter_outside.jpg (SUN-GPT-PICTURES-11; people-free)
  stop_lighter: {
    image: "images/lighter_outside.jpg",
    text: () => {
      let t = `It is a hospital lighter, the kind that used to carry people down from the ring to have their hips done. It was white once. It isn't tumbling. Somebody took care to stop it tumbling.

There is a number painted on the side, as tall as a person. It says 22, and it has been crossed out. Under it is a 19, crossed out. Then 11. Then 4.

They are the beds. Every time the number changed, somebody put on a suit and went out with a pot of red paint, so that whoever came would know how many stretchers to bring.

The last number is a 1. That is crossed out too. Beneath it, in the same paint and the same neat hand, it says: WARD CLOSED. PLEASE KNOCK.`;
      if (isAlive("lena")) t += `\n\nLena reads down the numbers with her lips moving slightly. "That's one person doing that," she says. "Same hand all the way down. I'd like to go in, please."`;
      else t += `\n\nIt is the same hand all the way down. That is one person doing that.`;
      return t;
    },
    choices: [
      { text: "Knock.", next: "lighter_ward",
        reply: [`You knock on the hatch with a wrench, three times. You feel a bit foolish. You wait for what seems a decent interval, and then you let yourselves in.`] },
      { text: "Stay outside. Take the oxygen off the hull racks and go.", next: "course_back", effects: { supplies: 3 }, flag: { lighter: "passed" },
        reply: [`The racks are on the outside, and they come away easily. The bottles are nearly full. By the end, there can't have been many people breathing it. You are well clear before anyone says so.`] }
    ]
  },

  // PRE: stop_lighter | WRITES: none | DEATH: none
  // IMAGE: images/lighter_ward.jpg (SUN-GPT-PICTURES-11; people-free)
  lighter_ward: {
    image: "images/lighter_ward.jpg",
    text: () => {
      let t = `There are twenty-two beds, and every one has been made. The corners are square. On each pillow there is a folded paper gown and a pair of paper slippers, ready for the next person.

At the far end there is a curtain with a zip in it, and a notice: QUIET PLEASE. The ones who died are behind it, in rows, and each of them has a blanket. Somebody has turned the heating off on that side only.`;
      if (isAlive("elias")) t += `\n\n"Twenty-one patients," says Elias, when he comes back round the curtain. "Then one in a tunic, in the chair, at the end. Shoes off." He does the subtraction, and looks at the beds. "We're one short."`;
      else t += `\n\nThere are twenty-one of them, and then one more in a tunic, in the chair at the end, with their shoes off. That makes one bed you can't account for.`;
      t += `\n\nBy the door there is an empty frame where the lifeboat went. It was a small one, for the pilot. The straps have been let down as far as they'll go. Somebody has scratched the settings on the wall, to be sure of them: one push, straight sunward, toward home.

The drug locker is beside it. It's locked. The key is on a hook next to it, with a book on a string.`;
      if (isAlive("sela")) t += `\n\nSela has not come any further than the first bed. She is putting one of the slippers straight. "They were expecting more people," she says. "All that time, and they were still expecting more."`;
      return t;
    },
    choices: [
      { text: "Read the book.", next: "lighter_book" }
    ]
  },

  // PRE: lighter_ward | WRITES: lighter by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: images/lighter_book.jpg (people-free)
  lighter_book: {
    image: "images/lighter_book.jpg",
    text: () => {
      let t = `It's the signing-out book for the locker. There are four columns: what, how much, for whom, and signed.

For the first two days it's all one hand. On the third day there is a line across the page, and a note. "I have told them how much there is. They want to do it themselves."

After that, nobody signs for their own.

"Morphine, one. For bed 11, who won't ask. Signed, bed 4." "Morphine, none. Bed 4 says give it to the lad. Signed, bed 11." "Two tablets, for the nurse's back. Signed, all of us." It goes on like that for nine pages. There are a lot of nones.

The last line is in pencil. The letters are very large, and one of them is the wrong way round. It says: "1 blankit. biscits, all. for ME." It has been signed, in full, by somebody who had only recently learned to do it.

Underneath, the nurse has written: "Quite right."

The locker is more than half full.`;
      if (isAlive("lena")) t += `\n\nLena shuts the book, and opens it again to the same page. "Eleven people on that list were in pain I could have fixed with what's in there," she says. "They knew what was in there. They were leaving it for each other." She wipes her face with her wrist, the way she does when she has gloves on. She doesn't have gloves on.`;
      if (isAlive("tomas")) t += `\n\n"All the biscuits," says Tomas. He has to go and stand by the frame for a minute. "Good lad."`;
      return t;
    },
    get choices() {
      const amara = isAlive("amara") && isAlive("mira");
      return [
      { text: "Take what you're short of. Sign for it properly, and bring the book.", next: "course_back", effects: { supplies: 6, cohesion: 3 }, flag: { lighter: "signed" }, affinity: { lena: 4 }, trust: { lena: 3 }, lean: { living: 1 },
        reply: [`You each write a line, and none of you signs for your own. It takes a while, because it turns out that you have to think about it.`].concat(amara ? [{ who: "amara", text: `"For Mira's hands, that she says are fine," Amara reads out as she writes it.` }] : []) },
      { text: "Take half. Leave the rest, and switch the hatch lamp on.", next: "course_back", effects: { supplies: 4, cohesion: 5 }, flag: { lighter: "shared" }, affinity: { sela: 3, amara: 3 },
        reply: [`You leave the book on its string and the key on its hook. The lamp by the hatch still works. You can see it for longer than you'd have thought.`] },
      { text: "Take all of it. We have people who are alive.", next: "course_back", effects: { supplies: 11, cohesion: -4 }, flag: { lighter: "emptied" }, affinity: { elias: 4 }, lean: { future: 1 },
        reply: [`It fills three crates. It's good stock, and all of it is in date. On the way out somebody hangs the key back on its hook, in front of the empty locker.`] }
      ];
    }
  },

  // PRE: the course map | WRITES: barge = "passed", by choice | DEATH: none
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  stop_barge: {
    image: "images/debris_field_3.jpg",
    text: () => {
      let t = `On the scope it looks like a mistake. It has your own hull number on it.

Close up, the last digit is different. That's all that is. It's the cargo section of a ship, sheared off clean at both ends, and it has your gray paint and your yellow stripe. It has the same dent beside the loading door that yours has. That isn't a dent, then. It must be how they were made.`;
      if (isAlive("mira")) t += `\n\n"There were two cradles at the yard," Mira says. "I was told the other one was for tooling." She looks at it for some time. "It has my welds. I didn't do those."`;
      else t += `\n\nThere was a second cradle at the yard. Everyone who asked was told that it was for tooling.`;
      if (isAlive("jiro")) t += `\n\n"The arm has fuel for one lift," says Jiro. "One crate, there and back. I've checked it twice, because I know you'll ask."`;
      else t += `\n\nThe loading arm has fuel for one lift. One crate, there and back.`;
      return t;
    },
    choices: [
      { text: "Go aboard, and see what's in it.", next: "barge_aisle" },
      { text: "Don't go in. Cut the plate off the outside with the arm.", next: "course_back", effects: { integrity: 3 }, flag: { barge: "passed" },
        reply: [`It fits. There is no trimming and no filing. Every bolt hole lines up with one of yours, as if it had been waiting for you to need it.`] }
    ]
  },

  // PRE: stop_barge | WRITES: none | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  barge_aisle: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      let t = `You know your way around. That's the unpleasant part. You put your hand out for the light switch in the dark, and it's there.

It is the same corridor. The deck has no scuffs on it, because nobody has ever walked there. The handrail still has its paper on. In the place where your crew hang their jackets there is a row of hooks in a plastic bag.

There is a passenger list, clipped up inside the loading door. It is the right length and in the right order, and it takes you a moment to see what is wrong with it. It's your ship's list. It is the same two hundred and fourteen names, with the same berths.

There were two ships. There was one list.`;
      if (isAlive("amara")) t += `\n\nAmara holds it beside her own, and goes down both with a finger on each. It takes her ten minutes. "Not a comma," she says. She folds the new one up small. "I could think of a good reason for that. I could think of a bad one, too. I'm not going to do either in here."`;
      else t += `\n\nThere might be a good reason for that. You can think of a bad one, too. Nobody who could have told you is here to ask.`;
      if (isAlive("elias")) t += `\n\n"A spare," Elias says. "You always build a spare." He doesn't say which of the two it was.`;
      return t;
    },
    choices: [
      { text: "Go on to the crates.", next: "barge_lift" }
    ]
  },

  // PRE: barge_aisle | WRITES: barge by choice; declared supplies, integrity, embryos and cohesion | DEATH: none
  // IMAGE: REUSE images/vault_interior_alt.jpg (people-free)
  barge_lift: {
    image: "images/vault_interior_alt.jpg",
    text: () => {
      let t = `It has most of what you were supposed to have. It's all in rows, with the netting still tight.

There is a crate of parts for the vault: seals, pumps and a cooling bank, everything that yours has been doing without. There is seed, and dried food in tins. There is hull plate, with the bolts taped to it.

And there is a crate marked FIRST WINTER, GROUND. Somebody has already cut the band on that one, and looked in, and closed it again.

It's boots. They are children's boots, brown, with a lace and a strap. There are eighty-four pairs of them, and they begin at about the length of your thumb. `;
      if (isAlive("mira")) t += `\n\nMira has one of the smallest ones on two of her fingers. She is walking it along the top of the crate. When she sees you looking she puts it back. "The stitching is adequate," says Mira.`;
      else if (isAlive("lena")) t += `\n\nLena has one of the smallest ones standing on the palm of her hand. She is holding it quite level, as though there might be somebody in it.`;
      t += `\n\nOne crate.`;
      return t;
    },
    choices: [
      { text: "The vault parts.", next: "course_back", effects: { embryos: 10, integrity: 2 }, flag: { barge: "vault" }, lean: { future: 2 }, affinity: { elias: 3 },
        reply: [`The cooling bank slides into the empty place in the racks, and clicks. For the first time since you left, the vault stops asking for anything.`] },
      { text: "The seed and the tins.", next: "course_back", effects: { supplies: 11 }, flag: { barge: "seed" }, lean: { living: 1 }, affinity: { amara: 4 },
        get reply() { return isAlive("amara") ? [{ who: "amara", text: `"Peaches," says Amara, from inside the crate. There is a silence. "Nobody is to speak to me until I've counted them."` }]
          : [`It takes two trips. At the bottom there are tins of peaches, and the labels are still bright. One tin is put by for a bad day, and there's a vote on what counts as one.`]; } },
      { text: "The hull plate.", next: "course_back", effects: { integrity: 10 }, flag: { barge: "plate" }, affinity: { mira: 4 },
        reply: [`It goes on over the worst of the patches, and it's the wrong shade by about a year of sunlight. You can always tell, afterward, which part of your ship was meant for the other one.`] },
      { text: "The boots.", next: "course_back", effects: { cohesion: 7 }, flag: { barge: "boots" }, lean: { future: 1, living: 1 }, affinity: { mira: 3, lena: 3 },
        reply: [`Nobody argues. You had an argument ready, and there's nobody to have it with. On the way back the crate rides in the middle, with everybody's hands on it, though it's strapped down and doesn't need them.`] }
    ]
  }
});
