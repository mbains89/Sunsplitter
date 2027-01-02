// Sunsplitter — gabriel.js
// SUN-GABRIEL-TRIAL-01: a prisoner, as a guest in some runs. A TRIAL, NOT APPROVED: a new person is Manraj's decision (ROADMAP §2 says nine named people and no more),
// so this stays in a draft PR until there's a yes and a lock for it.
// Strict scene shape only: text | choices | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: gabriel_found, gabriel_table, gabriel_clue, gabriel_torch, gabriel_last, gabriel_gone
// SPINE: a long side story (SIDE_LONG.gabriel, src/shorter-run.js), in the same three places as Nico's (GUEST_PLACES): found goes straight on to table; clue comes in
//   the quiet before the lower ring; torch comes in front of the late crisis, and goes straight on to last or gone. later_back sends the run to where it was going.
// PRECONDITIONS: flags.side_long is "gabriel". Elias alive for gabriel_found. Somebody of the crew alive for gabriel_torch. Never in an older save.
// STATE WRITES: gabriel_truth ("knew" | "didnt", drawn with the run), gabriel_one ("out" | "fed" | "asked"), gabriel_seat ("you" | "elias" | "alone"), gabriel_two ("asked" |
//   "elias" | "quiet"), gabriel_who (who doesn't answer the roll call), gabriel_three ("trust" | "look" | "count"), gabriel_letter ("read" | "sealed"), gabriel_end
//   ("stays" | "told" | "lockup" | "dead"); small trust. The ship's numbers move at the fire only (GUEST_NUMBERS).
// DEATH EXPOSURE: none of the crew. Gabriel can die of one order, in gabriel_torch: sent into the smoke to look, in a room that he has never worked in. The button says so.
//   He isn't in the crew list, so kill() doesn't know him: gabriel_end "dead" is his death, and every later line reads it.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and Gabriel says nothing once gabriel_end is "dead".
// CANON ADDED, true only in a run that has him: a lockup on the ship, with a man in it at launch; a shed at the yard that burned three weeks before, with three dead.
//   He never came through the hatch, so nine through the hatch stays true. The three have no names here, and nobody asks why they slept in a shed.
// THE TRUTH: knew = he knocked, listened, heard a cough, and lit it; then he went back, and the handle was red.
//   didnt = he kicked the door, didn't wait, lit it and walked off; somebody shouted that people slept there, he ran back, and the handle was red. He never heard anybody.
// THE CLUES (each can be read the other way): "three" or "how many what?" (found); how he knocked, and a cough or "two men" (table); what a witness saw (clue).
//   The truth is only said in gabriel_last (if you ask), in gabriel_gone (if you read the letter), or in gabrielEndingLine(), and never if he died and the letter stayed shut.
// IMAGE: REUSE of people-free plates only. He has no portrait.
// CHRONOLOGY: VC-04, VC-07, and before the late crisis.
// ═════════════════════════════════════════════════════════════════

const GABRIEL_ANSWERS = {
  gabriel_truth: ["knew", "didnt"], gabriel_one: ["out", "fed", "asked"], gabriel_seat: ["you", "elias", "alone"], gabriel_two: ["asked", "elias", "quiet"], gabriel_who: LIVING_CREW_KEYS,
  gabriel_three: ["trust", "look", "count"], gabriel_letter: ["read", "sealed"], gabriel_end: ["stays", "told", "lockup", "dead"]
};
const gabrielHere = () => state.flags.side_long === "gabriel";
LATER_SCENES.gabriel_found = { due: id => gabrielHere() && GUEST_PLACES.first.includes(id) && !state.flags.gabriel_one && isAlive("elias") };
LATER_SCENES.gabriel_clue = { due: id => gabrielHere() && GUEST_PLACES.second.includes(id) && !!state.flags.gabriel_seat && !state.flags.gabriel_two };
LATER_SCENES.gabriel_torch = { due: id => gabrielHere() && GUEST_PLACES.third.includes(id) && !!state.flags.gabriel_two && !state.flags.gabriel_three && !!gabrielMissing() };
Object.assign(GUEST_NUMBERS, {
  gabriel_torch: { by: c => (c.flag || {}).gabriel_end || (c.flag || {}).gabriel_three, trust: [5, -5, 0], look: [3, 2, -6], dead: [5, -12, 0], count: [-10, 5, -3] }
});

Object.assign(GUEST_ANSWERS, GABRIEL_ANSWERS);
GUEST_QUESTIONS.gabriel = { ask: "What do you make of Gabriel?", met: () => gabrielMet(), word: who => gabrielWord(who) };

const gabrielKnew = () => state.flags.gabriel_truth === "knew";
// Whether he knew is drawn with the run (src/shorter-run.js).
function gabrielDraw() { state.flags.gabriel_truth = chance() < 0.5 ? "knew" : "didnt"; }

// Who doesn't answer the roll call in gabriel_torch: whoever trusts you least. Elias and Mira only if there's nobody else.
function gabrielMissing() {
  const all = ["amara", "sela", "vess", "tomas", "jiro", "lena"].filter(isAlive).sort((a, b) => state.trust[a] - state.trust[b]);
  return all[0] || ["mira", "elias"].find(isAlive);
}
const gabrielShe = who => ["tomas", "jiro", "elias"].includes(who) ? { she: "he", her: "him", hers: "his" } : { she: "she", her: "her", hers: "her" };
// He forgives you, or he doesn't: you let him work, or you sat by him, or you asked him to his face.
const gabrielEasy = () => [state.flags.gabriel_one === "out", state.flags.gabriel_seat === "you", state.flags.gabriel_two === "asked"].filter(Boolean).length >= 2;

// On everybody's sheet, while he's aboard and after he's dead: "What do you make of Gabriel?" (src/crew-word.js)
const GABRIEL_WORDS = {
  lena: [`"Elias dressed those hands, with a sewing kit," said Lena. "It's good work. I haven't told him so, and I'm not going to."`,
    `"It was the smoke, not the fire," said Lena. "I could have told you that before he went in. Nobody asked me."`],
  elias: [`"I'd count the spoons," said Elias. "He'd count them back to me, and there'd be one more."`,
    `"I still cut my supper in half," said Elias. "I don't know what to do with the other half."`],
  mira: [`"His welds are straight," said Mira. "I checked nine of them. I wanted to find a bad one."`,
    `"Eleven of the welds aboard are his," said Mira. "I've marked them on the plan, so that nobody grinds one off."`],
  tomas: [`"I asked him about the shed, and he asked me about carrots," said Brother Tomas. "So I told him about carrots, and then I asked him again."`,
    `"I never did get a straight answer out of him," said Brother Tomas. "I'd have gone on asking. I think that he knew that, and I think he didn't mind."`],
  amara: [`"He made me laugh, love, and then I remembered the three of them, and I was raging with him for it," said Amara.`,
    `"Nobody's told me a dirty joke in weeks," said Amara. "I miss him, love, and I don't know whether I'm allowed."`],
  jiro: [`"Elias lost four kilos in the first weeks," said Jiro. "I'd put it down to grief. It was half a supper a day, and it was going to the lockup."`,
    `"The lamp hook that he welded for me hasn't moved," said Jiro. "I've measured it every day since. It's still at zero."`],
  sela: [`"I asked him whether he was sorry," said Sela. "He did not make a joke. I had expected a joke."`,
    `"There were three in the shed, and nobody aboard knows their names," said Sela. "I have written three lines, and then his."`],
  vess: [`"He says that he's the lodger," said Vess. "I looked up lodger. He doesn't pay anything. I've let it stand."`,
    `"He used to knock on the radio room, and wait," said Vess. "A full minute. I'd shout for him to come in, and he'd still wait. I keep listening for it."`]
};
// He has been met once he has sat at the table, or once Nico has shown him to you (src/two-men.js).
const gabrielMet = () => !!(state.flags.gabriel_seat || state.flags.two_one);
function gabrielWord(who) { return gabrielMet() && GABRIEL_WORDS[who] ? GABRIEL_WORDS[who][state.flags.gabriel_end === "dead" ? 1 : 0] : ""; }

// One line of his in the same big decisions as Nico (guestText, src/two-men.js).
const GABRIEL_LINES = {
  vault_sacrifice: () => `Gabriel: Whichever it is, somebody has to weld the other one shut. I'll get my torch. I won't enjoy it.`,
  act3_reckoning_heading: () => `Gabriel: You know that there's somebody in there. I'd only say that.`,
  act3_crisis_declare: () => `Gabriel: I can hold the other one together by hand, for a bit. My hands have been burned already.`,
  faction_split: () => `Gabriel hasn't put his hand up. He says that he's had his say about people in rooms.`,
  landfall_threshold: () => `Gabriel: Should I knock first?`
};
const gabrielDead = () => state.flags.gabriel_end === "dead";
function gabrielLine(id) {
  if (!gabrielMet() || !GABRIEL_LINES[id]) return "";
  return !gabrielDead() ? GABRIEL_LINES[id]() : id === "faction_split" ? `There's a clean bowl at the end of the table. Nobody has said whose it was, and nobody has moved it.` : "";
}

// What the endings say about him. Text only.
function gabrielEndingLine() {
  const knew = gabrielKnew(), elias = isAlive("elias");
  return {
    stays: knew ? `Gabriel welds, and makes them laugh. On the back of his bunk he has scratched what he never told you: I HEARD A COUGH. I LIT IT.`
      : `Gabriel welds, and makes them laugh. He knocks on every door aboard, and waits a full minute. At the shed he didn't wait. He never knew that they were there.`,
    told: knew ? `Gabriel heard a cough, and he lit it. Everybody knows, and he gets his dinner with the rest. Some nights nobody sits by him.`
      : `Gabriel never knew that they were in there. Everybody has been told.${elias ? " Elias said sorry to him, standing up, in four words." : ""}`,
    lockup: knew ? `Gabriel sleeps in the lockup, with the door open. He told ${elias ? "Elias" : "you"} in the end: he heard a cough, and he'd been paid, and he lit it.`
      : `Gabriel sleeps in the lockup, with the door open. He told ${elias ? "Elias" : "you"} in the end: he never heard anybody, because he never waited to.`,
    dead: state.flags.gabriel_letter !== "read" ? `Nobody knows whether Gabriel heard the three in the shed. His letter is still sealed. The wheel that he cut free still turns with one finger.`
      : knew ? `Gabriel heard a cough in the shed, and he lit it. It's in his letter. The wheel that he cut free still turns with one finger.`
      : `Gabriel never knew about the three in the shed. ${elias ? "Elias has" : "You have"} written that across the arrest sheet, and signed it.`
  }[state.flags.gabriel_end] || "";
}

registerScenes({

  // PRE: Elias alive, gabriel_truth drawn | WRITES: gabriel_one | DEATH: none | IMAGE: REUSE images/spine_late_night.jpg
  gabriel_found: {
    image: "images/spine_late_night.jpg",
    onEnter: () => { if (!state.flags.gabriel_truth) gabrielDraw(); }, // a ship that somebody sent you doesn't say
    text: () => [
      `It's four in the morning. Elias keeps back half his supper, and carries it off somewhere. Tonight you go after him.`,
      `He stops at a door that he has never put in his log, and slides the bowl through a slot at the bottom.`,
      `Gabriel: Beans again. I've stayed in worse hotels. They had a pool, mind you. Who's that breathing behind you?`,
      `Elias: Gabriel Stroud, a welder. The yard paid him to burn down a shed. Three people were asleep in it. I locked him in here, and then we left early. I couldn't let him starve.`,
      `Gabriel: They told me that it was empty. I knocked, and nobody answered. I didn't know.`,
      gabrielKnew() ? `Elias: He told me there were three. Nobody had looked yet.` : `Elias: I asked him how many. He said, how many what? He's quick.`,
      `Did he know? Elias holds out the key. What do you do with him?`
    ].join("\n\n"),
    get choices() {
      const next = "gabriel_table";
      return [
        { text: "Let him out. The ship needs welders.", next, trust: { elias: -2 }, flag: { gabriel_one: "out" },
          reply: [`He comes out sideways, and stretches until both hands touch the ceiling. They're burned, and somebody has bandaged them very neatly.`,
            ...(isAlive("mira") ? [{ who: "mira", text: `Mira: Show me a weld. Then I'll say hello.` }] : []),
            `He does two days' work in one. Nobody was asked about him, and all of them have noticed.`] },
        { text: "Keep him in. Feed him properly.", next, trust: { elias: 4 }, flag: { gabriel_one: "fed" },
          reply: [{ who: "elias", text: `Elias: A bowl of his own.` }, `Gabriel: Two bowls! Is it somebody's birthday?`, `It's one more share every day, for a man who does nothing but sit. You make sure that everybody knows where it goes.`] },
        { text: "Let them all question him. Through the door.", next, trust: { elias: -3 }, flag: { gabriel_one: "asked" },
          reply: [`Gabriel: Would I do it again, for money? No. For something that isn't beans, I'd have to think.`,
            { who: "elias", text: `Elias: I shut a door on people the day we left. I couldn't do it twice. That's why he's fed.` },
            `They argue for days about whether that was funny. He still gets one bowl, and it still comes out of Elias's.`] }
      ];
    }
  },

  // PRE: gabriel_one | WRITES: gabriel_seat | DEATH: none | IMAGE: REUSE images/galley.jpg
  gabriel_table: {
    image: "images/galley.jpg",
    text: () => [
      { out: `On the third evening he comes to supper, with rust in his hair. Nobody has kept a place for him.`, fed: `After a week of bowls, you have him brought up for one supper. He has to be shown where the galley is.`,
        asked: `They've all talked to him through a slot. Now you have him up to supper, and they see how tall he is.` }[state.flags.gabriel_one] || `You have him up to supper.`,
      `Gabriel: Don't get up. I see that nobody was going to.`,
      ...(isAlive("vess") ? [`Vess: That was a joke. I've logged it as one.`] : []),
      isAlive("sela") ? `Sela: How did you knock, at the shed?` : isAlive("amara") ? `Amara: How did you knock, at the shed? Show me.` : `Somebody has to ask him how he knocked at the shed. It's you.`,
      ...(gabrielKnew()
        ? [`Gabriel: With my fist. Three times, and then I listened. One of them was only a lad, with a cough. Somebody must have told me that.`]
        : [`Gabriel: With my boot. I had a can in each hand, and it was raining. It was two men, wasn't it?`, isAlive("elias") ? `Elias: Three. One was a woman.` : `It was three, and one was a woman. You have to tell him.`]),
      `He has stopped smiling, and he's still holding his plate. Where does he sit?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back";
      return [
        { text: "Next to you. Move up.", next, ...(isAlive("lena") ? { trust: { lena: -2 } } : {}), flag: { gabriel_seat: "you" },
          reply: [`Gabriel: The top table. And me in my prison shirt.`, `He mends your chair leg while he talks, without looking at it. Two people take their plates and eat in the corridor, and they go on doing it all week.`] },
        ...(isAlive("elias") ? [{ text: "Next to Elias. He brought him.", next, trust: { elias: -3 }, flag: { gabriel_seat: "elias" },
          reply: [{ who: "elias", text: `Elias: I eat standing up.` }, `Gabriel: Then I'll have his chair as well. We're nearly married.`, `So Elias sits down. Everybody feels better for seeing it, except Elias, who leaves half his plate.`] }] : []),
        { text: "By himself, at the small table.", next, flag: { gabriel_seat: "alone" },
          reply: [`Gabriel: A table by the window. There isn't a window, but I can see what you were going for.`, `The others eat in peace. He has seen a bad seam over the cooker, and he waits for two days before he tells you, because nobody has spoken to him.`] }
      ];
    }
  },

  // PRE: gabriel_seat | WRITES: gabriel_two | DEATH: none | IMAGE: REUSE images/corridor_growing_light.jpg
  gabriel_clue: {
    image: "images/corridor_growing_light.jpg",
    text: () => [
      { you: `Gabriel has the seat next to yours now. He has told you the one about the bishop and the ladder four times.`, elias: isAlive("elias") ? `Gabriel eats beside Elias every night. They don't talk, and they pass the salt.` : `Gabriel still eats next to the place where Elias sat down for him.`,
        alone: `Gabriel still eats at the small table. He has put a sign on it: RESERVED.` }[state.flags.gabriel_seat] || `Gabriel has been with you for weeks.`,
      ...(isAlive("lena") ? [`Lena: He's straightened my clamps. All nine. I'd been telling people that they were meant to look like that.`] : []),
      ...(isAlive("jiro") ? [`Jiro: The lamp in the blister used to swing four degrees. He's welded the hook. I'd never mentioned it to anybody.`] : []),
      `${isAlive("amara") ? "Amara folds her seed packets out of old forms, and she brings you one of them without a word." : "There's a box of old forms by the seed trays, for folding into packets."} It's the arrest sheet, in Elias's square letters.`,
      gabrielKnew()
        ? `BOTH PALMS BURNED, FROM THE DOOR HANDLE. And lower down: A WITNESS SAYS THAT HE STOOD AT THE DOOR FOR FIVE MINUTES, WITH THE TORCH IN HIS HAND. THEN HE LIT IT.`
        : `BOTH PALMS BURNED, FROM THE DOOR HANDLE. And lower down: A WITNESS SAYS THAT HE WAS WALKING OFF, WHISTLING. SOMEBODY SHOUTED THAT PEOPLE SLEPT THERE. HE RAN BACK.`,
      gabrielKnew() ? `So he was making up his mind about something. Or he was being careful, and making sure that it was empty.` : `So it was news to him. Or he ran back because somebody had seen him.`,
      `What do you do with the sheet?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", knew = gabrielKnew(), easy = state.flags.gabriel_seat === "you" || state.flags.gabriel_one === "out";
      return [
        { text: "Ask Gabriel to his face.", next, flag: { gabriel_two: "asked" },
          reply: [knew ? `Gabriel: Five minutes? I was making sure. That's all I'm going to say about it.` : `Gabriel: I was whistling? I don't remember that. I remember the handle.`,
            easy ? `Gabriel: At least you asked me. The others ask each other.` : `Gabriel: You've had me for weeks, and you believe a piece of paper. Good for you.`,
            `He does no work for four days. It's the first time that he hasn't made a joke at supper, and people find that they miss it.`] },
        ...(isAlive("elias") ? [{ text: "Show it to Elias. He wrote it.", next, trust: { elias: -5 }, flag: { gabriel_two: "elias" },
          reply: [knew ? { who: "elias", text: `Elias: I never told him about a cough. I never told anybody. But he'd worked in that yard for years. He could have met the lad.` }
              : { who: "elias", text: `Elias: I thought that he ran back because he'd been seen. I told the yard so. I never asked him.` },
            { who: "elias", text: `Elias: If I'm wrong, I've locked up a man who ran back for them.` },
            `He goes through every form he has ever signed, and finds some stores that were never counted. He stops taking Gabriel the salt.`] }] : []),
        { text: "Say nothing. Fold it up again.", next, ...(isAlive("amara") ? { trust: { amara: -4 } } : {}), flag: { gabriel_two: "quiet" },
          reply: [isAlive("amara") ? { who: "amara", text: `Amara: So we'll just go on laughing at his jokes, Commander. Grand.` } : `It makes a good packet. You put carrot seed in it.`,
            `Gabriel finishes the seam over the cooker that week. You catch yourself watching his hands, and he catches you too.`] }
      ];
    }
  },

  // PRE: gabriel_two, somebody of the crew alive | WRITES: gabriel_who, gabriel_three, and gabriel_end "dead" by one answer | DEATH: Gabriel, by the order that says so | IMAGE: REUSE images/corridor_half_dark.jpg
  gabriel_torch: {
    image: "images/corridor_half_dark.jpg",
    onEnter: () => { state.flags.gabriel_who = gabrielMissing(); },
    text: () => {
      const who = state.flags.gabriel_who, name = crewFirstName(who);
      return [
        `At two in the morning the low store is on fire. The only way to put it out is to turn a wheel in the passage, and let all the air out of the room.`,
        `The heat has stuck the wheel fast. Gabriel got there first, and he has cut it free. He calls up to you.`,
        `Gabriel: It's ready. The room's empty. I knocked.`,
        ...(isAlive("mira") && who !== "mira" ? [`Mira: The hull behind that store is going soft. Every minute costs us.`] : []),
        `You've called the roll. Everybody has answered except ${name}. Anybody who's in there when he turns the wheel will die.`,
        state.flags.gabriel_one === "out" ? `Gabriel: I put up the shelves in there. I could find my way round it with my eyes shut. Do I turn it?` : `Gabriel: I've never set foot in there, and the smoke's down to my knees. Do I turn it?`,
        `It's the shed again, and you've only got his word. What do you tell him?`
      ].join("\n\n");
    },
    get choices() {
      const who = state.flags.gabriel_who, name = crewFirstName(who), p = gabrielShe(who), knew = gabrielKnew(), easy = gabrielEasy(), fit = state.flags.gabriel_one === "out";
      const asleep = `${name} walks in from the laundry, half asleep, and asks what the smell is.`;
      const believed = knew
        ? easy ? [`The wheel doesn't turn. He has gone in. He comes out with ${name} over his shoulder, and then he turns it, and the fire goes out.`, `Gabriel: I thought that I'd heard something. I thought I'd better look, this time.`, `Everybody heard what you told him to do. Nobody says it to you.`]
          : [`You hear the wheel start to turn. Then it stops.`, `Gabriel: There's somebody in there. I heard them when I knocked. I told you that it was empty, and I'd heard them.`, `He gets the door open, and drags ${name} out by the collar. Then he turns the wheel. Everybody heard what he said, and what you'd told him to do.`]
        : easy ? [`He turns it, and the fire goes out in ten seconds. Then you wait. ${asleep}`, `Gabriel: I gave it a full minute, with my ear on the door. I counted out loud. I can count, you know.`, `${name} works out what would have happened, if he'd been wrong, and doesn't say good night to you for a week.`]
          : [`He turns it, and the fire goes out. Then you wait. ${asleep}`, `Gabriel: I gave it a full minute. I was right. And you were all standing up there, hoping that I wasn't.`, `Nobody can tell him that it isn't true. He eats in the passage for a week.`];
      const counted = knew
        ? [`You send people to every bunk, and ${name} isn't in any of them.`, easy ? `Gabriel has gone in before you can tell him to. He has taken his shirt off, to put over somebody.` : `Gabriel: Stop counting. I heard somebody, when I knocked. I'm going in.`, `He gets ${name} out alive. The fire has had eleven minutes, and it has eaten a hole in the hull as big as a table.`]
        : [`It takes eleven minutes. ${asleep}`, `The room was empty, as he said. By then the fire has gone through the wall, and into the hull.`, easy ? `Gabriel: I'd have counted too. I still don't like it.` : `Gabriel: I said that it was empty. I said that I'd knocked. What would I have to do?`];
      return [
        { text: "\"I believe you. Turn it now.\"", next: "gabriel_last", flag: { gabriel_three: "trust" }, reply: believed },
        fit ? { text: "\"Go in and look first.\" He knows the room.", next: "gabriel_last", flag: { gabriel_three: "look" },
            reply: knew ? [`He's gone for two minutes. He comes out on his knees, pulling ${name} by the belt, and then he turns the wheel.`, `Gabriel: Behind the second shelf. I built that shelf.`, `He coughs for a week, and ${name} does too. Everybody has worked out what would have happened if you hadn't told him to look.`]
              : [`He's gone for two minutes. He comes out on his knees with nobody, and then he turns the wheel. ${asleep}`, `Gabriel: Empty. I'd have bet my eyebrows on it, and I've just lost them.`, `He coughs for a week. Everybody knows that you didn't take his word.`] }
          : { text: "\"Go in and look first.\" It may kill him.", next: "gabriel_gone", flag: { gabriel_three: "look", gabriel_end: "dead" },
            reply: [`He doesn't argue. He wraps his shirt round his face, and he goes in.`,
              knew ? `It's five minutes before he finds the door again. He pushes ${name} out in front of him, on hands and knees. ${name} was wearing his shirt.` : `It's five minutes before he finds the door again. He has felt along every shelf and under every one, in the smoke, and there's nobody there.`,
              `Then he turns the wheel, and the fire goes out. He sits down against the wall. He has breathed too much of it, and he's dead before anybody can get down the ladder.`] },
        { text: "\"Wait. We're still counting.\"", next: "gabriel_last", flag: { gabriel_three: "count" }, reply: counted }
      ];
    }
  },

  // PRE: gabriel_three, and he's alive | WRITES: gabriel_end | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg
  gabriel_last: {
    image: "images/berth_door_ajar.jpg",
    text: () => {
      const name = crewFirstName(state.flags.gabriel_who);
      return [
        `The next night the lockup door is open, and Gabriel is sitting on the bunk in there.${isAlive("elias") ? " Elias is in the corridor with one bowl and two spoons. He hasn't decided whether to knock." : ""}`,
        ...(isAlive("tomas") ? [`Tomas: He's mended my watering can. I asked him what I owed him. I asked him twice, and he said a carrot.`] : []),
        ...(isAlive("vess") ? [`Vess: He's raised the shower eleven centimeters. I can stand up straight in it. I'd like that taken into account.`] : []),
        { trust: !gabrielEasy() ? `Gabriel: You took my word, in the end. I could hear how long it took you.` : `Gabriel: You took my word. Nobody's done that since the shed. I didn't know where to put my face.`, look: `Gabriel: You sent me in to look. I'd have sent me in too. I'm only saying that I noticed.`,
          count: `Gabriel: I could hear you all counting, over the line. I've never heard ${name}'s name said so many times.` }[state.flags.gabriel_three] || `He hasn't come out all evening.`,
        `Gabriel: I sleep better in here. I could keep it. Or I could have a bunk, with the rest of you. And if you ask me about the shed now, I'll tell you.`,
        `What do you tell him?`
      ].join("\n\n");
    },
    get choices() {
      const next = "later_back", knew = gabrielKnew(), elias = isAlive("elias");
      return [
        { text: "\"Tell me about the shed.\"", next, ...(elias ? { trust: { elias: knew ? 4 : -4 } } : {}), flag: { gabriel_end: "told" }, remember: "Asked Gabriel about the shed, and was told.",
          reply: [...(knew ? [`Gabriel: I knocked, and I listened, and somebody coughed. I told myself that it was a dog. Then I lit it. I went back, and the handle was red by then.`]
              : [`Gabriel: I kicked the door, and I didn't wait. I lit it, and I walked off. Then somebody shouted that people slept in there. I ran back, and the handle was red. I never heard any of them.`]),
            ...(elias ? [knew ? { who: "elias", text: `Elias: Then I had it right. I thought that I'd feel better.` } : { who: "elias", text: `Elias: I wrote that he was quick. I'll have to tell him that I did.` }] : []),
            knew ? `He says it again at supper, to all of them, without one joke in it. He gets a bunk. Somebody moves out of the one beside it.` : `He gets a bunk. He doesn't go near a torch for a month, now that he has said it out loud, and the work piles up.`] },
        { text: "\"Take a bunk. I won't ask.\"", next, flag: { gabriel_end: "stays" }, remember: "Gave Gabriel a bunk, and never asked about the shed.",
          reply: [`Gabriel: You won't ask? That's either very kind, or you're afraid of what I'd say.`, `He takes the bunk by the door. In the morning there are three people outside yours who would like to know what he told you, and they don't believe you.`] },
        { text: "\"Keep the lockup. Leave it open.\"", next, flag: { gabriel_end: "lockup" }, remember: "Let Gabriel go back to the lockup, with the door open.",
          reply: [`Gabriel: A room of my own, and no rent. I'll take it.`, ...(elias ? [`Elias knocks. They eat out of the one bowl, and neither of them says anything about it.`] : []), `The others are easier with him down there. But no alarm can be heard in the lockup. Nine nights later a pipe splits, and he sleeps through it, and the patch that you put on it yourself doesn't hold.`] }
      ];
    }
  },

  // PRE: gabriel_end "dead" | WRITES: gabriel_letter | DEATH: none; he died in the scene before | IMAGE: REUSE images/sealed_door.jpg
  gabriel_gone: {
    image: "images/sealed_door.jpg",
    text: () => {
      const who = state.flags.gabriel_who, name = crewFirstName(who);
      return [
        `Gabriel is dead. The fire is out. The wheel turns with one finger now.`,
        `You clear out the lockup, because you're the one who sent him in. There's a blanket, a clean bowl, and a tally on the wall. It isn't days. It's how many times Elias came.`,
        ...(name ? [gabrielKnew() ? `${name} stands outside with his shirt, washed and folded, and doesn't know who to give it to.` : `${name}, who was asleep in the laundry the whole time, stands outside and can't come in.`] : []),
        ...(isAlive("elias") ? [`Elias: There's a letter. It has my name on it. He gave it to me last week, for afterward. I haven't opened it.`] : [`Under the bowl there's a letter, folded small. It says WHOEVER DOES THE WASHING UP.`]),
        `It may say what he did at the shed. What do you do with it?`
      ].join("\n\n");
    },
    get choices() {
      const next = "later_back", knew = gabrielKnew(), elias = isAlive("elias");
      return [
        { text: "Open it, and read it out.", next, ...(elias ? { trust: { elias: knew ? 3 : -3 } } : {}), flag: { gabriel_letter: "read" }, remember: "Sent Gabriel into the fire, and read out his letter.",
          reply: [knew ? `It's four lines. He knocked, and he heard a cough, and he stood there, and he lit it. He went back, and it was too late. He doesn't ask for anything.`
              : `It's four lines. He kicked the door, and he didn't wait. He never heard anybody. He ran back when somebody shouted, and it was too late. He doesn't ask for anything.`,
            ...(elias ? [knew ? { who: "elias", text: `Elias: He could have told me. I was there every night.` } : { who: "elias", text: `Elias: He told me that the first day. I wrote down something else.` }] : []),
            knew ? `Nobody knows how to be sorry about him after that. They are, and it makes them angry.` : `Nobody does much work for a week.`] },
        { text: "Leave it shut. Put it with him.", next, ...(elias ? { trust: { elias: 2 } } : {}), flag: { gabriel_letter: "sealed" }, remember: "Sent Gabriel into the fire, and never read his letter.",
          reply: [`It goes into his shirt pocket. Some of them think that you've read it, and that it was bad.`, ...(elias ? [`At four in the morning Elias still takes half his supper down there. He eats it himself, sitting on the floor.`] : [])] }
      ];
    }
  }
});
