// Sunsplitter — scenes-83.js
// SUN-CREW-LIVES-03 (L-069): two more early stories, so that a run rarely opens on one the player knows.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: plate, plate_left, plate_late, dose, dose_late, dose_left (this file);
//   noise, noise_late, noise_left, bearing, bearing_late, bearing_left, request, request_late, request_left (scenes-84.js)
// SPINE: moments in LIVES_BEATS, drawn and played as in scenes-81.js. In a run where Sela is dead, a drawn story that
//   needs her gives its place to one that doesn't (livesHas).
//   plate     Elias and Amara  before time_pass; then what she heard him say on the intercom, or his page in her ledger
//   dose      Lena and Mira    before time_pass; then Mira's turn; then, late, what Lena left for her
//   noise     Mira and Vess    before one of the three calls; then late
//   bearing   Jiro and Sela    before act3_vault_face; then late
//   request   Sela and Vess    before one of the three calls, if neither is with the Commander; then late
// STATE WRITES: one flag when each story opens and one when it is answered; declared integrity, cohesion and supplies;
//   trust and affinity.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: as in scenes-81.js.
// CANON: Elias asks for the lower ring to be vented in every run, with the intercom open (crisis). Vess has kept
//   Dawnbreak's recordings (scenes-61). Dawnbreak's dead are never counted.
// IMAGE: REUSE hydroponics.jpg, elias.jpg, mira.jpg, lena.jpg, medbay_dim_empty.jpg.
//   Wanted: Elias alone at the mess table with two plates; Mira asleep upright at her console with a cold mug.
// ═════════════════════════════════════════════════════════════════

Object.assign(LIVES_BEATS, {
  plate: { cast: ["elias", "amara"], due: id => id === "time_pass" && livesHas("plate") && !state.flags.plate },
  plate_left: { cast: ["elias"], due: id => id === "vault_sacrifice" && !!state.flags.plate && !state.flags.plate_end && !isAlive("amara") },
  plate_late: { cast: ["elias", "amara"], due: id => id === "course_open" && !!state.flags.plate && !state.flags.plate_end },
  dose: { cast: ["lena", "mira"], due: id => id === "time_pass" && livesHas("dose") && !state.flags.dose },
  dose_late: { cast: ["lena", "mira"], due: id => id === "course_open" && !!state.flags.dose && !state.flags.dose_end },
  dose_left: { cast: ["mira"], due: id => LATE_WATCH.includes(id) && !!state.flags.dose && !state.flags.dose_left && !isAlive("lena") }
});

// ─── The endings. Text only. ───

function livesPlateEnding() {
  const f = state.flags, elias = isAlive("elias"), amara = isAlive("amara");
  if (!f.plate_end) return "";
  if (elias && amara) return {
    eaten: `Elias eats at the table now, at the end, next to Amara. She watches the plate. He lets her.`,
    said: `Amara has a page in her ledger for Elias. It says that he would do it again, and that he told her so. She feeds him anyway.`,
    standing: `Elias still eats standing up. The plate that Amara leaves out for him is always empty in the morning, and always washed.`
  }[f.plate_end] || "";
  if (elias) return {
    paid: `Elias still puts a third of his supper back in the pot. He writes it down in Amara's ledger, and he signs for it.`,
    kept: `Elias keeps Amara's ledger in his locker. He has never read anybody's page but his own.`,
    closed: `Somebody has drawn a line under Elias's page in Amara's ledger. He knows who it was. He has never said that he minds.`
  }[f.plate_end] || "";
  if (amara) return `Amara still puts out a plate for Elias. She says it's the habit of her hands.`;
  return "";
}

function livesDoseEnding() {
  const f = state.flags, lena = isAlive("lena"), mira = isAlive("mira");
  if (!f.dose) return "";
  if (lena && mira) return {
    bed: `Lena and Mira each keep a record of how much the other one sleeps. They compare them on Sundays, and they both lie.`,
    worked: `The light in medbay goes off by itself at eleven every night. Lena turns it on again. Mira has logged how long it takes her. It is getting longer.`,
    chair: `There is a rota on the medbay door for who sits up. Lena's name isn't on it. She has complained, in writing, to herself.`
  }[f.dose_end] || "";
  if (mira) return {
    took: `There are six envelopes left in the drawer with Mira's name on them. She knows how many there are. She doesn't need to look.`,
    sat: `There are seven envelopes in the drawer with Mira's name on them. Nobody has opened one.`,
    kept: `Mira carries one small envelope in her top pocket. She says that it's for emergencies. She sleeps better than she used to.`
  }[f.dose_left] || "";
  return "";
}

// What Remains: one sentence on the person it belongs to. Text only.
function livesMoreRemains(who) {
  const f = state.flags;
  if (who === "elias" && f.plate) return ` He put a third of his supper back in the pot every night, and thought that nobody weighed it.`;
  if (who === "amara" && f.plate) return ` She weighed the pot morning and night, and hid Elias's supper in his own cup.`;
  if (who === "lena" && f.dose) return ` She put Mira to sleep without asking, once, and was told what asking is for.`;
  if (who === "mira" && f.noise) return ` She cut every knock out of Vess's spool, and she kept the knocks.`;
  if (who === "mira" && f.dose) return ` She slept for seven hours, once, and went to look for a doctor.`;
  if (who === "vess" && f.request) return ` She filed a form to ask if she could hold Sela's hand.`;
  if (who === "vess" && f.noise) return ` She could find her mother in an hour of engine noise, by the tapping of a pencil.`;
  if (who === "sela" && f.request) return ` She considered it for nine days, and told Vess that she would like it very much.`;
  if (who === "sela" && f.bearing) return ` She said the names with her face to the sun, once she knew where it was.`;
  if (who === "jiro" && f.bearing) return ` He worked out where the sun was, and it was for somebody else.`;
  return livesPoolRemains(who); // SUN-CREW-LIVES-04
}

registerScenes({

  // ═══ Elias and Amara ══════════════════════════════════════════════

  // PRE: before time_pass, both living | WRITES: plate by choice | DEATH: none | IMAGE: REUSE images/elias.jpg
  plate: {
    image: "images/elias.jpg",
    onEnter: () => { if (!livesCast("plate")) return "lives_back"; },
    text: `There are five plates on the table and Elias is standing up. He always eats standing up. Today Amara has stood up as well.

"Show the Commander your plate," she says.

"No," says Elias.

"He puts a third of it back," Amara tells you. "In the pot, when he thinks we've gone. He's done it for nine days. I weigh that pot, love, I weigh it morning and night. I thought I was going mad. I had it down as a miracle."

Elias looks at the hatch. For once it isn't to see who is coming in.

"I don't need it," he says.

"You've lost two holes in your belt."

"I made the holes."

"So I put it back on his plate," says Amara. "Under the beans. And he found it, and he put it back in the pot, so I put it in his cup. We have been at this for a week, the two of us, like a pair of raccoons, and neither one of us has said a word."

"It was a good place," says Elias. "The cup."

He is still holding the plate. You can see from here that there's too much on it.`,
    choices: [
      { text: "\"Eat what you're given, Elias. All of it. That's an order.\"", next: "lives_back", effects: { integrity: 1, supplies: -1 }, flag: { plate: "ordered" }, trust: { elias: -2, amara: 4 },
        reply: [{ who: "elias", text: `"Commander," says Elias. He eats it standing up, looking straight in front of him, like a man taking down a statement. Amara counts the beans.` }] },
      { text: "\"Whose plate was it going to, Elias?\"", next: "lives_back", effects: { cohesion: 2 }, flag: { plate: "asked" }, affinity: { elias: 4 },
        reply: [{ who: "elias", text: `"Nobody's," says Elias. "It goes in the pot. Everybody gets a bit." He thinks. "You can't see it, if everybody gets a bit."` }, { who: "amara", text: `"I can see it," says Amara.` }] },
      { text: "\"It's his to give away. Let him.\"", next: "lives_back", effects: { supplies: 2, cohesion: -1 }, flag: { plate: "let" }, trust: { elias: 4, amara: -3 },
        reply: [{ who: "amara", text: `"It is," says Amara. "I'll put it in the ledger, so." She does. She has a ledger for who owes what to whom, and until now Elias hasn't had a page. She rules the lines for it while he's watching.` }] }
    ]
  },

  // PRE: Amara dead, Elias living | WRITES: plate_end by choice | DEATH: none | IMAGE: REUSE images/elias.jpg
  plate_left: {
    image: "images/elias.jpg",
    onEnter: () => { if (!livesCast("plate_left") || isAlive("amara")) return "lives_back"; },
    text: () => `Elias has brought you a book. He puts it down on the desk, square with the edge, and he keeps two fingers on it.

"Hers," he says. "The ledger. It was in the growing bay. I was clearing the bay."

He has found his page. ${state.flags.plate === "let" ? `You remember her ruling the lines for it. She has gone back since then and filled in the days before.` : `You didn't know that he had one.`}

It isn't a list of what he owes. It has the date down one side, every day since he started. Next to each date is a weight, to the gram, and it's what he put back in the pot. Under it is what she hid on his plate the same night. The second number is always a little bigger than the first.

The last line has only the first number.

"I said to vent it," says Elias. "I said it before you did. She was on the intercom. She'd have heard me say it." He lines the book up with the edge of the desk again, although it hasn't moved. "I'd say it again. It was the right call. I'm not asking about the call."

You wait.

"She'd added it up," he says. "At the bottom. I don't know what to do with it. It says I'm owed."`,
    choices: [
      { text: "\"Then pay it back in. Keep the book going.\"", next: "lives_back", effects: { supplies: 1, cohesion: 2 }, flag: { plate_end: "paid" }, trust: { elias: 4 },
        reply: [{ who: "elias", text: `That night you hear the lid of the pot. In the morning there is a new line in the ledger, in square capitals. There's only the one number on it. He has left room for the other.` }] },
      { text: "\"It's yours. She'd want you to have it.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { plate_end: "kept" }, affinity: { elias: 4 },
        reply: [{ who: "elias", text: `"I don't keep things," says Elias. He takes it with him. He holds it against his chest with one arm, the way you would carry something that might spill.` }] },
      { text: "Take the pen and draw a line under it. \"Settled.\"", next: "lives_back", effects: { integrity: 2 }, flag: { plate_end: "closed" }, trust: { elias: -3 },
        reply: [{ who: "elias", text: `He watches you do it. "Understood," says Elias. He turns the book round and looks at the line. "It isn't," he says, "but understood."` }] }
    ]
  },

  // PRE: both living, after the first rescue | WRITES: plate_end by choice | DEATH: none | IMAGE: REUSE images/elias.jpg
  plate_late: {
    image: "images/elias.jpg",
    onEnter: () => { if (!livesCast("plate_late")) return "lives_back"; },
    text: () => `Elias hasn't eaten with the others since the lower ring. He takes his plate away and brings it back clean. ${state.flags.plate === "ordered" ? `You ordered him to eat, and he eats. You didn't say where.` : `Nobody has seen him use it.`}

Tonight Amara has followed him. You find them in the corridor outside stores. He has his back against a door, because it's the only way he'll stand, and she's in front of him with a second plate.

"You think I don't know why," says Amara. "The intercom was open, Elias. It was open the whole time. I was behind that wall with Sela's head in my lap, and I heard you. 'Vent it.' You've a very clear voice."

"Yes," says Elias.

"I've been waiting for you to say something about it."

"It was the right call," says Elias. "On the numbers I had. I'd make it again."

"I know you would."

"Then I don't know what you want me to say."

"I want you to eat your dinner!" says Amara. It goes all the way down the corridor and comes back. She looks as surprised as he does. "I've put it under the beans every night," she says. "The night you said it, I'd put it there already, and I went and did it again the night after. I'm not a saint. I'm raging with you. It's that I can't stop."`,
    choices: [
      { text: "\"There are two seats at the end of the table. Go and sit in them.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { plate_end: "eaten" }, affinity: { elias: 2, amara: 2 },
        reply: [{ who: "elias", text: `Elias sits down. He sits the way other people stand on a ledge. He eats all of it, and then he says, "It was very clear thinking, with the cup."` }, { who: "amara", text: `"I was proud of the cup," says Amara. She doesn't look at him. She passes him the salt.` }] },
      { text: "\"Tell her to her face, Elias. All of it.\"", next: "lives_back", effects: { cohesion: 2, integrity: -1 }, flag: { plate_end: "said" }, trust: { amara: 4 },
        reply: [{ who: "elias", text: `"I counted two of you and four of us," says Elias. "I'd have closed it myself. I'd have stood there after, until somebody moved me. I'd have thought about the beans." It's the longest speech you've ever heard from him.` }, { who: "amara", text: `"Right," says Amara, after a time. "Well. Now it's written down."` }] },
      { text: "\"Leave the plate with him, Amara. Let him be.\"", next: "lives_back", effects: { integrity: 1 }, flag: { plate_end: "standing" }, trust: { elias: 3 },
        reply: [{ who: "amara", text: `She puts it on the deck by his boots, and goes. In the morning the plate is outside the growing bay. It has been washed and dried, and he has mended the chip in it.` }] }
    ]
  },

  // ═══ Lena and Mira ════════════════════════════════════════════════

  // PRE: before time_pass, both living | WRITES: dose by choice | DEATH: none | IMAGE: REUSE images/mira.jpg
  dose: {
    image: "images/mira.jpg",
    onEnter: () => { if (!livesCast("dose")) return "lives_back"; },
    text: `"I have lost seven hours," says Mira.

She has a page of notes. She reads it to you standing up.

"I sat down at my console at 23:10. I drank some tea. I stood up at 06:20. I have never slept for seven hours. So I tested the chair, and there's nothing wrong with the chair. I tested the air. Then I tested what was left in the mug." She turns the page round so that you can see the figure. She has underlined it. "Then I went to look for a doctor."

Lena is behind her, with her hands in her coat pockets. The pocket on the left has come away at the corner.

"Nineteen hours' sleep in eleven days," says Lena. "She was seeing things at the edges. On Tuesday I heard her apologize to a pump."

"I'd been short with it," says Mira.

"She was going to put her hand in something. I had a choice between a cup of tea and an amputation, and I've no anesthetic for the amputation."

"You put something in me," says Mira. "You didn't ask."

"You would have said no."

"Yes," says Mira. "That's what asking is for."

Lena opens her mouth and shuts it again. You don't often get to see that.`,
    choices: [
      { text: "\"You ask from now on, Lena. Everybody. Every time.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { dose: "asked" }, trust: { mira: 5, lena: -3 },
        reply: [{ who: "lena", text: `"Fine," says Lena. She takes a pen out of the good pocket. "Mira. Would you like to go to sleep tonight?" "No," says Mira. Lena writes it down, with the time, and shows it to you.` }] },
      { text: "\"How did you sleep, Mira?\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { dose: "slept" }, affinity: { mira: 2, lena: 2 },
        reply: [{ who: "mira", text: `"Very well," says Mira. She is furious about it. "I found two faults before breakfast that I'd walked past for a week." She folds up the page of notes. "That isn't permission," she tells Lena.` }] },
      { text: "\"Do it twice a week. Tell her which nights.\"", next: "lives_back", effects: { integrity: 3, cohesion: -1 }, flag: { dose: "nights" }, trust: { mira: -5 },
        reply: [{ who: "mira", text: `"It's a schedule," says Mira. She thinks about it. "I don't agree to it. But I can work with a schedule." From then on she drinks the tea in front of Lena, all in one go, and then she looks at the clock.` }] }
    ]
  },

  // PRE: both living, after the first rescue | WRITES: dose_end by choice | DEATH: none | IMAGE: REUSE images/lena.jpg
  dose_late: {
    image: "images/lena.jpg",
    onEnter: () => { if (!livesCast("dose_late")) return "lives_back"; },
    text: () => {
      let t = `The lights are out in medbay. All of them. Lena is standing in the middle of it with a pen torch between her teeth, and she takes it out to talk to you.

"She has switched off my hospital," says Lena.

"Three days," says Mira. She is sitting on the deck with her back against the breaker panel, so that nobody can get at it. "She's been awake for three days. I've got it from the door log. This morning she took the same pulse twice. It was her own."\n\n`;
      t += {
        asked: `"I asked her," says Mira. "You said that people have to ask. I asked at 22:40, and at 22:50, and at 23:00. She said no each time, and I wrote it down each time. Then I thought about what she'd have done."`,
        slept: `"I brought her some tea first," says Mira. "I told her that there was something in it. I said, there is something in this, it's what you gave me, drink it. She poured it into a plant."`,
        nights: `"Tuesdays and Fridays are mine," says Mira. "So I've put her down for Mondays and Thursdays. I sent her the schedule. She sent it back with the spelling corrected."`
      }[state.flags.dose] || `"I did ask," says Mira.`;
      t += `

"I haven't got the time to sleep," says Lena. She says it lightly, and then she hears it. Nobody says anything. "That's a figure of speech," she says. "It's also a prognosis."

"I know what it is," says Mira. "I've worked it out. You've got a certain number of hours, and you're spending all of them on us, and I don't think that you've checked the total." The torch is shining on her. She puts her hand up against it. "I'd like you to have some that aren't for anything. I don't know how to say it better than that. I turned off the lights."`;
      return t;
    },
    choices: [
      { text: "\"Lena. Go to bed.\"", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { dose_end: "bed" }, trust: { mira: 3 },
        reply: [{ who: "lena", text: `"You're all impossible," says Lena. She lies down on the nearest cot to prove a point, with her shoes on. She is asleep before she has finished proving it.` }, { who: "mira", text: `Mira gets up and takes the torch out of her hand, and writes down the time.` }] },
      { text: "\"They're her hours, Mira. Give her the lights back.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { dose_end: "worked" }, trust: { lena: 5, mira: -2 },
        reply: [{ who: "mira", text: `Mira gives her the lights back. She stays where she is on the deck. "Then I'll sit here," she says. "I'm not doing anything. I'm just going to be here while you spend them."` }] },
      { text: "Take the pen torch. \"I've got the watch. Both of you, out.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { dose_end: "chair" }, affinity: { lena: 3, mira: 3 },
        reply: [`You take three temperatures and a phone call from a pump. Nobody dies.`, { who: "lena", text: `At six Lena comes in and reads your notes. "This is dreadful," she says. She has a crease down one side of her face from the pillow. "Do it again on Thursday."` }] }
    ]
  },

  // PRE: Lena dead, Mira living, late | WRITES: dose_left by choice | DEATH: none
  // IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  dose_left: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => { if (!livesCast("dose_left") || isAlive("lena")) return "lives_back"; },
    text: () => `Mira is in medbay, in the dark, with the drug cabinet open. She has a drawer out on her knees.

"I came to test the lock," she says. "It's four days since I slept. I thought that I'd better say so to somebody, and there's nobody to say it to." She tilts the drawer so that you can see.

There are seven small envelopes in it, in a row. Each one has the same thing written on it, in Lena's bad handwriting.

M. SOLIS. ASK HER FIRST.

"She made them up," says Mira. "She made them up beforehand. She'd have done it when she had a minute." She doesn't touch them. "${{
      asked: `You told her that she had to ask. I didn't think she'd listened. She wrote it on every one.`,
      slept: `I told her that it wasn't permission. I said it to be difficult. She wrote it down.`,
      nights: `It was meant to be on a schedule. She was never going to keep to the schedule. She was going to ask me.`
    }[state.flags.dose] || `I didn't know that she'd listened.`}"

She looks at the envelopes for a while longer.

"I don't know who's supposed to ask," says Mira.`,
    choices: [
      { text: "\"Mira. Would you like to go to sleep tonight?\"", next: "lives_back", effects: { cohesion: 2, integrity: 2 }, flag: { dose_left: "took" }, trust: { mira: 6 },
        reply: [{ who: "mira", text: `Mira thinks about it properly, the way she would about any question. "Yes," she says. "Please." She takes the first envelope from the left. She sleeps for seven hours and ten minutes, and in the morning she tells you the figure.` }] },
      { text: "Shut the drawer, and sit with her until she drops off by herself.", next: "lives_back", effects: { cohesion: 3 }, flag: { dose_left: "sat" }, affinity: { mira: 4 },
        reply: [`It takes until four.`, { who: "mira", text: `She tells you how a contactor works, and then how it fails. Somewhere in the middle of how it fails she stops, and her head comes down on your arm. She's heavier than you would think.` }] },
      { text: "\"Keep one with you. You don't have to take it.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { dose_left: "kept" }, trust: { mira: 3 },
        reply: [{ who: "mira", text: `She puts one in her top pocket and does up the button. She puts the drawer back, and tests the lock. "It works," says Mira. She means the lock.` }] }
    ]
  }

});
