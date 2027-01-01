// Sunsplitter — nico.js
// SUN-NICO-TRIAL-01: a stowaway, as a guest in some runs. A TRIAL, NOT APPROVED: a new person is Manraj's decision (ROADMAP §2 says nine named people and no more),
// so this stays in a draft PR until there's a yes and a lock for it.
// Strict scene shape only: text | choices | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: nico_found, nico_table, nico_heard, nico_fans, nico_last, nico_gone
// SPINE: a long side story (SIDE_LONG.nico, src/shorter-run.js), so it takes the place of another one and no run has both. Three parts are owed scenes of
//   laterHandoff (src/scenes-77.js): in front of transmission, in the quiet between the vault and the lower ring, and in front of the late crisis. The first and
//   the last go on to a second screen, and then later_back sends the run to where it was going.
// PRECONDITIONS: flags.side_long is "nico". Never in an older save.
// STATE WRITES: nico_one ("bought" | "breakfast" | "ducts"), nico_seat ("full" | "half" | "elias"), nico_who (who was asking round the bunks), nico_two ("named" |
//   "kept" | "told"), nico_three ("in" | "line" | "cut"), nico_end ("chair" | "works" | "wall" | "lost"); small trust. The ship's numbers move at the fan only (GUEST_NUMBERS), like any other order.
// DEATH EXPOSURE: none of the crew. Nico himself can die of one order, in nico_fans, and only if he has never worked in the ducts; the button says so. He isn't in
//   the crew list, so kill() doesn't know him: nico_end "lost" is his death, and every later line reads it.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and Nico says nothing once nico_end is "lost".
// CANON ADDED, true only in a run that has him: Elias carried him aboard in a laundry basket, and the ship knew. No other run says there was nobody in the wall.
// IMAGE: REUSE of people-free plates only. He has no portrait. Wanted, after a yes: his portrait, the man in the wall, and the supper.
// CHRONOLOGY: VC-04, VC-07, and before the late crisis.
// ═════════════════════════════════════════════════════════════════

const NICO_PLACES = { found: ["transmission"], heard: ["act3_reckoning_pattern", "observation_nightshift", "act2_spine_next"], fans: ["act3_crisis_declare", "faction_split"] };
const NICO_ANSWERS = {
  nico_one: ["bought", "breakfast", "ducts"], nico_seat: ["full", "half", "elias"], nico_who: LIVING_CREW_KEYS,
  nico_two: ["named", "kept", "told"], nico_three: ["in", "line", "cut"], nico_end: ["chair", "works", "wall", "lost"]
};
// What the one big order of each guest does to hull, cohesion and supplies (BIG_NUMBERS, src/big-orders.js). Everything else with them is talk.
const GUEST_NUMBERS = {
  nico_fans: { by: c => (c.flag || {}).nico_end || (c.flag || {}).nico_three, in: [6, -3, 0], lost: [6, -12, 0], line: [-3, 6, -4], cut: [-10, 4, 0] }
};
const nicoHere = () => state.flags.side_long === "nico";
// He is found in the same way when Gabriel is aboard too; the rest of that run is in src/two-men.js.
LATER_SCENES.nico_found = { due: id => (nicoHere() || state.flags.side_long === "two_men") && NICO_PLACES.found.includes(id) && !state.flags.nico_one };
LATER_SCENES.nico_heard = { due: id => nicoHere() && NICO_PLACES.heard.includes(id) && !!state.flags.nico_seat && !state.flags.nico_two && !!nicoAsker() };
LATER_SCENES.nico_fans = { due: id => nicoHere() && NICO_PLACES.fans.includes(id) && !!state.flags.nico_two && !state.flags.nico_three };

// What he has heard through the wall, and what comes of knowing it. Only ever about somebody alive.
const NICO_SECRETS = {
  elias: [`Nico: It's Elias. He puts half his dinner back, every night. He thinks that you've counted wrong, and he doesn't like to say.`,
    `That night you sit across from Elias until his plate is empty. He knows that somebody told you. He looks up at the vent.`],
  mira: [`Nico: It's Mira. She doesn't go to bed. She sleeps on the floor by the pump, with one hand on it.`,
    `You have a mattress carried down to her. Mira says thank you. Then she asks who told you, and looks up at the vent.`],
  sela: [`Nico: It's Sela. She doesn't sleep. She lies there and says names, very quietly. There are a lot of them.`,
    `That night you go and sit with Sela while she says them. She doesn't ask how you knew. She looks up at the vent.`],
  amara: [`Nico: It's Amara. She counts the tins twice, and then she gives you the nicer number.`,
    `You ask Amara for the other number. She calls you Commander when she gives it to you, and she looks up at the vent.`]
};
const nicoSecret = () => Object.keys(NICO_SECRETS).find(isAlive);

// Whoever trusts you least has been asking the question.
function nicoAsker() { return LIVING_CREW_KEYS.filter(isAlive).sort((a, b) => state.trust[a] - state.trust[b])[0]; }
const NICO_OWNS_UP = {
  lena: `Lena: It was me. You're tired, and tired people lose patients. I'd ask it again.`,
  elias: `Elias: It was me. Somebody had to ask. I was going to tell you on Friday.`,
  mira: `Mira: It was me. I wanted a number. I've got one, and you're still in charge.`,
  tomas: `Tomas: It was me, and I'm ashamed that you heard it from somebody else. I was worried about you, and I asked everybody except you.`,
  amara: `Amara: It was me, Commander. And I'd a right to.`,
  jiro: `Jiro: It was me. I asked all of them. Nobody wanted the job.`,
  sela: `Sela: It was I. Nobody else had asked it. I do not think that it is a wrong thing to ask.`,
  vess: `Vess: It was me. 2140, by the bunks, it's in the log. I don't want to do it. I'd be awful.`
};
const nicoKnowsDucts = () => state.flags.nico_one === "ducts" || state.flags.nico_seat === "half";

// What was under his blanket: one thing from everybody who is still here to get it back.
const NICO_TOOK = { lena: "Lena's good pen", elias: "Elias's thimble", mira: "a ten-millimeter socket", tomas: "one of Tomas's seed packets", amara: "Amara's second-best spoon", jiro: "the jack of clubs", sela: "a stub of yellow chalk", vess: "a page of Vess's log" };

// SUN-NICO-TRIAL-02: outside his own scenes. On everybody's sheet, while he's aboard and after he's dead: "What do you make of Nico?" (src/crew-word.js)
const NICO_WORDS = {
  lena: [`"He'd a splinter the size of a pencil," said Lena. "He told me jokes while I got it out. One of them was good. I'm not telling you which."`,
    `"I'd have liked one minute with him," said Lena. "That's all. People always think that I need an hour."`],
  elias: [`"I carried him aboard," said Elias. "I've gone over it. That basket was sixty kilos too heavy. I put it down to wet towels."`,
    `"I didn't count him in," said Elias. "So nobody would have asked me to count him out. I did it anyway."`],
  mira: [`"He put my socket back," said Mira. "He put it in the wrong slot, but he put it back. I haven't decided what to do about that."`,
    `"I said four minutes, and I held it for four minutes and two seconds," said Mira. "I've got it written down. It wasn't my hand that slipped."`],
  tomas: [`"He asks me for a story every night, and he's asleep before the end," said Brother Tomas. "I don't believe that anybody ever told him one before. I've started making them longer."`,
    `"I never got to the end of a single story," said Brother Tomas. "He was always asleep. I finished one last night, out loud, next to the vent."`],
  amara: [`"He ate my peaches, love, and then he'd the neck to tell me that they were a bit sweet," said Amara. "I like him. Don't tell him. He'll want seconds."`,
    `"I still put the good tins at the front," said Amara. "I know, love. I know there's nobody to take them."`],
  jiro: [`"He cheats at cards," said Jiro. "He won eleven hands out of fourteen. I've asked him to teach me."`,
    `"I know how he did it, with the cards," said Jiro. "It was the jack. I'd have gone on losing to him."`],
  sela: [`"He took a place that was somebody's," said Sela. "He knows it. He asked me for the names, and he has learned forty of them."`,
    `"I have put him on the list," said Sela. "I wrote Nico. I did not know the rest of his name. Nobody did."`],
  vess: [`"He talks to me through the vent," said Vess. "At 0300, mostly. It's very irregular. I've moved my bunk closer to it."`,
    `"0300, nothing on the vent," said Vess. "0301, nothing. I know. I log it all the same."`]
};
const nicoMet = () => !!state.flags.nico_seat;
function nicoWord(who) { return nicoMet() && NICO_WORDS[who] ? NICO_WORDS[who][state.flags.nico_end === "lost" ? 1 : 0] : ""; }
// One line of his in four of the big decisions, while he's aboard (guestText, src/two-men.js).
const NICO_LINES = {
  vault_sacrifice: () => `Nico: My old wall's in the ring. I'm only saying. I don't get a vote.`,
  act3_reckoning_heading: () => `Nico: I did longer than that in a wall. But I'd peaches, and I could hear people.`,
  act3_crisis_declare: () => `Nico: I could go up through the ducts, and look at the vault for you. Nobody ever asks what it's like in there. It's horrible.`,
  faction_split: () => `Nico has a hand up too. Nobody has told him whether he gets a vote.`,
  landfall_threshold: () => isAlive("elias") ? `Nico: Elias carried me in. I don't suppose that he'd carry me out.` : ""
};
const nicoLost = () => state.flags.nico_end === "lost";
function nicoLine(id) {
  if (!nicoMet() || !NICO_LINES[id]) return "";
  return !nicoLost() ? NICO_LINES[id]() : id === "faction_split" ? `Nobody has sat down by the door. That was where Nico used to stand, and wait to be asked.` : "";
}

// What the endings say about him. Text only.
function nicoEndingLine() {
  return {
    chair: `Nico has the chair by the door. He's on the roll now, and he answers to it in a different voice every morning.`,
    works: `Nico has had a job for longer than he ever has before. He tells everybody exactly how long.`,
    wall: `One tin at a time, food still goes missing from the stores. Somebody always leaves the peaches at the front.`,
    lost: `There's a tin of peaches in the main duct, just past the bend. Nobody will let it be cleaned away.`
  }[state.flags.nico_end] || "";
}

registerScenes({

  // PRE: side_long "nico", in front of transmission | WRITES: nico_one | DEATH: none | IMAGE: REUSE images/hidden_rations.jpg
  nico_found: {
    image: "images/hidden_rations.jpg",
    text: () => [
      `Tins of peaches keep going missing. At night, if you stand in the stores and hold your breath, you can hear a spoon.`,
      `You pull a panel off the back wall. There's a warm gap behind it, between two pipes. In it there's a blanket, eleven empty tins, and a scrawny man with curly hair, and his mouth full.`,
      `Nico: Ah. Commander. I'm Nico. I came aboard with the washing. I've been meaning to mention it.`,
      `Nico: It's a good wall, this. One vent goes to the galley, and one goes to the bunks. You'd be amazed what people say to a ceiling.`,
      ...(nicoSecret() ? [`Nico: I know something about one of them that you'd want to know. It'd cost you a week of dinners.`] : []),
      `Nico: Or you can shout for ${isAlive("elias") ? "Elias" : "the others"}. What's it going to be?`
    ].join("\n\n"),
    get choices() {
      const who = nicoSecret(), next = "nico_table";
      return [
        ...(who ? [{ text: "Buy what he knows. He gets your dinners for a week.", next, trust: { [who]: 4 }, flag: { nico_one: "bought" }, reply: NICO_SECRETS[who] }] : []),
        { text: "Take him to breakfast. They should all meet him.", next, flag: { nico_one: "breakfast" },
          reply: [`Nico: Now? I've got peach on my shirt.`] },
        { text: "Put him to work first. He fits in the ducts.", next, flag: { nico_one: "ducts" },
          reply: [`Nico: In there? With the fans on?`, `He's in there for two days. He clears three filters that nobody else could reach, and he sings. So everybody has heard him before you've told them that he exists.`] }
      ];
    }
  },

  // PRE: nico_one | WRITES: nico_seat | DEATH: none | IMAGE: REUSE images/galley.jpg
  nico_table: {
    image: "images/galley.jpg",
    text: () => [
      { bought: `He comes out for the first of his dinners. You've told the others who he is, and nobody has sat down yet.`, ducts: `He climbs out of the vent over the galley table, black to the elbows. Everybody looks up at him.` }[state.flags.nico_one]
        || `You bring him in at breakfast. Everybody stops eating.`,
      ...(isAlive("elias") ? [`Elias: I counted everybody who came through that tube. Nobody got past me.`, `Nico: You carried me, Elias. You told somebody that the washing was heavy.`] : []),
      ...(isAlive("amara") ? [`Amara: Eleven tins! I thought I was losing my mind, and it was you, in there, with a spoon.`] : []),
      ...(isAlive("sela") ? [`Sela: There was not room for everybody. You took a place, and you did not ask whose it was.`, `Nobody says anything for a moment. He puts the spoon down.`] : []),
      `Nico: No. I didn't ask. Do I get a plate, or do I go back in the wall?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back";
      return [
        { text: "Give him a full plate. He's hungry.", next, flag: { nico_seat: "full" },
          reply: [isAlive("lena") ? { who: "lena", text: `Lena: Slowly. You've lived on syrup since the launch. And then I want to see those teeth.` } : `He eats it standing up, very fast, with one hand round the plate.`] },
        { text: "Half a plate. He works for the rest.", next, flag: { nico_seat: "half" },
          reply: [isAlive("mira") ? { who: "mira", text: `Mira: Stand still. Forty-one centimeters across the shoulders. He fits in the main duct. I want him at six.` } : `You measure him across the shoulders. He fits in the main duct. He starts at six.`, `Nico: Six in the morning? There's one of those?`] },
        ...(isAlive("elias") ? [{ text: "Let Elias decide. He carried him in.", next, trust: { elias: 5 }, flag: { nico_seat: "elias" },
          reply: [{ who: "elias", text: `Elias: He eats what I eat. He sleeps where I can see him.` }, `Nico gets the bunk next to his. Elias doesn't close his eyes for two nights, and he's slow on his rounds all week.`] }] : [])
      ];
    }
  },

  // PRE: nico_seat, somebody of the crew alive | WRITES: nico_who, nico_two | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg
  nico_heard: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { state.flags.nico_who = nicoAsker(); },
    text: () => [
      `People have got used to Nico.`,
      ...(isAlive("jiro") ? [`Jiro: He cheats at cards. I've worked out how. I haven't told him, because he's the only one who'll still play me.`]
        : isAlive("tomas") ? [`Tomas: He asked me whether I still hear confessions. I said no, and he told me about the washing basket anyway.`] : []),
      `Tonight he's at your door, and for once he isn't smiling.`,
      `Nico: Somebody's been going round the bunks, and asking everybody the same thing. Should somebody else be giving the orders?`,
      `Nico: I know who. I like them, so it isn't for sale. But I eat your food, so I thought I'd say.`,
      `Nico: Do you want the name?`
    ].join("\n\n"),
    get choices() {
      const who = state.flags.nico_who, name = crewFirstName(who), next = "later_back";
      return !who ? [{ text: "\"No. Go to bed.\"", next, flag: { nico_two: "kept" } }] : [
        { text: "\"Yes. Who is it?\"", next, trust: { [who]: -6 }, flag: { nico_two: "named" },
          reply: [`Nico: It's ${name}. I wish you hadn't asked me.`, `You move the key to the stores into your own pocket. Nothing goes missing after that. ${name} sees you do it, and knows who talked.`] },
        { text: "\"No. Keep it to yourself.\"", next, flag: { nico_two: "kept" },
          reply: [`Nico: You're better at this than they think.`, `You lie awake, and go through them one by one. In the morning you can't look at any of them, and every one of them asks you what's wrong.`] },
        { text: "Ask them yourself, at supper.", next, trust: { [who]: 4 }, flag: { nico_two: "told" },
          reply: [`You say it over the beans. Should somebody else be giving the orders? You can hear the pump.`, { who, text: NICO_OWNS_UP[who] }, `Then everybody works out who told you, and they look at Nico. That night he moves back into the wall. The peaches start to go again.`] }
      ];
    }
  },

  // PRE: nico_two | WRITES: nico_three, and nico_end "lost" by one answer | DEATH: Nico, by the order that says so | IMAGE: REUSE images/valves_line.jpg
  nico_fans: {
    image: "images/valves_line.jpg",
    text: () => [
      `The air has stopped moving. A filter drum has come loose in the main duct, and it has jammed the big fan.`,
      isAlive("mira") ? `Mira: I can hold the fan still for four minutes. Then it starts by itself, whoever's in there.` : `The fan can be held still for four minutes. Then it starts by itself, whoever's in there.`,
      `The duct is narrower than anybody's shoulders but one. Nico is already taking off his boots.`,
      ...(state.flags.nico_two === "told" ? [`He hasn't said a word to you since that supper.`] : []),
      nicoKnowsDucts() ? `Nico: I know this one. I've been up and down it for weeks. It's tight at the bend, and then it's all right.` : `Nico: I've never been past the bend. It can't be that far. Can it?`,
      `Nico: Four minutes. Do I go, Commander?`
    ].join("\n\n"),
    get choices() {
      return [
        nicoKnowsDucts()
          ? { text: "Send him in. He knows the way.", next: "nico_last", flag: { nico_three: "in" },
            reply: [`It takes him three minutes and fifty seconds. The drum comes out first, and then Nico, holding his hand under his arm. The fan has had the end of one finger.`, `Nico: If anybody asks, it was a shark.`] }
          : { text: "Send him in. He may not come back.", next: "nico_gone", flag: { nico_three: "in", nico_end: "lost" },
            reply: [`You hear him go round the bend, talking. Then you hear the drum come loose.`, `Nico: Got it! I've got it. How long have I`, `The fan starts.`] },
        { text: "Go in behind him. Hold his foot.", next: "nico_last", flag: { nico_three: "line" },
          reply: [`You only get as far as the bend. He goes on from there, and you lie in the dark with his ankle in your hand, counting. At four minutes you pull.`, `He comes out without the drum. The fan chews it up, and it's never the same again. You're both in medbay for three days, breathing dust.`] },
        { text: "Nobody goes. Cut the duct open.", next: "nico_last", flag: { nico_three: "cut" },
          reply: [`It takes nine hours, and everybody has a headache by the end. There's a hole in the main duct that you could drive a cart through.`, `Nico: I'd have gone, you know.`] }
      ];
    }
  },

  // PRE: nico_three, and he's alive | WRITES: nico_end | DEATH: none | IMAGE: REUSE images/galley.jpg
  nico_last: {
    image: "images/galley.jpg",
    text: () => [
      `That evening there's a message on the screen in the galley.`,
      `Ship: THERE IS ONE MORE ABOARD THAN I WAS TOLD. I DIDN'T LIKE TO SAY. WHAT SHALL I PUT HIM DOWN AS?`,
      ...(isAlive("vess") ? [`Vess: I've started him a page in the log. I've left the top line blank. It looks awful.`] : []),
      ...(isAlive("tomas") ? [`Tomas: There's a hook free by the door. I've written his name under it, in pencil, in case you say yes.`] : []),
      `Nico is by the door, with his blanket rolled up under his arm.`,
      state.flags.nico_two === "told" ? `Nico: I can stay in the wall. Nobody has to look at me in there.` : `Nico: I've never been on a list. Not one that I'd want to be on.`,
      `Nico: So what am I, Commander?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back";
      return [
        { text: "\"You're crew. Sit down.\"", next, flag: { nico_end: "chair" }, remember: "Found Nico in the wall, and gave him a chair.",
          reply: [`Ship: WELCOME ABOARD. YOU ARE LATE.`, `He takes the chair by the door, and he sits on the very edge of it. It's another full share, every day from now on.`, ...(isAlive("elias") ? [{ who: "elias", text: `Elias: He's still not getting a key.` }] : [])] },
        { text: "\"You're a passenger. You work.\"", next, flag: { nico_end: "works" }, remember: "Found Nico in the wall, and gave him a job.",
          reply: [`He gets a bunk, a broom, and a list. He reads the list twice.`, `Nico: I've never had a job. When does it stop?`] },
        { text: "\"Nobody. We never saw you.\"", next, flag: { nico_end: "wall" }, remember: "Found Nico in the wall, and let him keep it.",
          reply: [`Ship: I SEE. THEN I SHALL GO ON NOT LIKING TO SAY.`, `He grins at you. In the morning his bunk is empty, and so is a tin of peaches.`] }
      ];
    }
  },

  // PRE: nico_end "lost" | WRITES: nothing but a memory | DEATH: none; he died in the scene before | IMAGE: REUSE images/hidden_rations.jpg
  nico_gone: {
    image: "images/hidden_rations.jpg",
    text: () => {
      const took = LIVING_CREW_KEYS.filter(isAlive).map(who => NICO_TOOK[who]);
      return [
        `Nico is dead. The air is moving again.`,
        `You go and clear out his wall, because somebody has to. There's the blanket, and the spoon.`,
        ...(took.length > 1 ? [`Under the blanket there's ${took.slice(0, -1).join(", ")} and ${took[took.length - 1]}. He had one thing of everybody's. He'd written on each of them whose it was.`] : []),
        `There's one full tin of peaches. That one has your name on it. What do you do with it all?`
      ].join("\n\n");
    },
    get choices() {
      const next = "later_back";
      return [
        { text: "Give everything back to them.", next, remember: "Sent Nico into the duct, and gave back what he'd taken.",
          reply: [`Nobody had missed any of it. They all say that they had. You put the peaches in the duct, just past the bend.`] },
        { text: "Leave it there. Put the panel back.", next, remember: "Sent Nico into the duct, and shut up his wall.",
          reply: [`You put in all four screws. You leave the peaches in the duct, just past the bend.`] }
      ];
    }
  }
});
