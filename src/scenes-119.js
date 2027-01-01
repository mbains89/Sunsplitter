// Sunsplitter — scenes-119.js
// SUN-BOTH-RIGHT-01: two people ask for opposite things, and they're both right. Being kind to one takes it off the other.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: both_right
// SPINE: no fixed place. livesHandoff (src/scenes-80.js) plays it in front of spine_late or faction_split, once, after the
//   late crisis, and lives_back sends the run on.
// WHY: a player who always picked the kindest answer ended with a crew in near-perfect harmony, and it had cost nothing.
// PRECONDITIONS: a run with a drawn event order; four people or more; cohesion of BOTH_WARM or more; a pair (bothPair):
//   Vess, who has asked for berth fourteen, and Elias; Lena and Tomas; or Amara and Jiro, once there's a date to count to, and a dinner to leave.
//   Neither of the two is with the Commander.
// STATE WRITES: flag both ("door_open" | "door_shut" | "door_half" | "door_talk" | "sit_let" | "sit_stop" | "sit_half" | "count_on" | "count_off" |
//   "count_in"); declared cohesion; trust and affinity of the two.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: only the two of the pair speak, and bothPair asks isAlive for both of them.
// IMAGE: REUSE images/corridor_variant_2.jpg (people-free) and images/medbay_dim_empty.jpg (one far figure, no face). Wanted: a row of berth doors
//   at night, all shut but one, with light coming out of it; an empty chair outside the medbay hatch with a book on it.
// ═════════════════════════════════════════════════════════════════

const BOTH_WARM = 50;
const BOTH_PAIRS = {
  door: { who: ["vess", "elias"], when: () => !!state.flags.vess_bunk },
  sit: { who: ["lena", "tomas"], when: () => true },
  count: { who: ["amara", "jiro"], when: () => supperBriefed() && state.supplies >= 8 } // there has to be a dinner to leave
};
// Which two it is. Each telling looks at them in another order, so that runs in a row differ when they can.
function bothPair() {
  const keys = inTelling(["door", "sit", "count"], ["count", "sit", "door"], ["sit", "count", "door"]);
  return keys.find(key => BOTH_PAIRS[key].when() && BOTH_PAIRS[key].who.every(who => isAlive(who) && !state.romance[who])) || null;
}
Object.assign(LIVES_BEATS, {
  both_right: { cast: [], due: id => ["spine_late", "faction_split"].includes(id) && state.crisisPath != null && !state.flags.both &&
    state.cohesion >= BOTH_WARM && visibleLivingCrewCount() >= 4 && !!bothPair() }
});

// SUN-VOTES-FINALE-01: each says it to you once, and the second of them asks.
const BOTH_LOOK = `You look for the one who's wrong. You go on looking for quite a while.`;
const BOTH_TEXT = {
  door: () => `${toldAgain() ? `Vess has come to see you with a form. It's for a repair. Under FAULT she has written DOOR, and under NATURE OF FAULT she has written SHUTS.`
    : `Vess comes in and shuts your hatch behind her. She looks at it. Then she opens it again, about as wide as a hand.`}

Vess: Request, personal. I'd like to leave the door of berth fourteen open at night. When it's shut I can't hear anybody, and I've done two thousand one hundred and ninety-one nights of that. You all snore. I've checked.

She has been gone for ten minutes when Elias comes.

Elias: Somebody's leaving fourteen open. If that row loses air with the doors shut, I lose one person. With one open, I lose the row. So I shut it, and an hour later it's open.

Elias: I know why she does it. I've shut enough doors on people.

${BOTH_LOOK}

Elias: So what do I do about her door, Commander?`,
  sit: () => `${toldAgain() ? `There's a chair outside medbay that didn't use to be there. Lena is standing next to it with her arms folded, as though it had come in with something.`
    : `Lena stops you outside medbay. "Tomas," she says. That's the diagnosis. The rest comes after it.`}

Lena: He sits out here all night with a book, in case I need anybody. He thinks I don't know. I can hear him not turning the pages.

Lena: I do my charts at night. ${livesLove() && isAlive("elias") ? `It's two hours, while Elias is on his rounds, when` : `It's two hours when`} nobody's being careful of me, and they're the only two I get. Send him to bed.

You find Tomas in the galley, with the book. It's the manual for a pump.

Tomas: I know she wants to be left alone. But I had that annex to myself, and I know what it's like to call out, and find that it's a long way to anybody. She doesn't have to talk to me.

${BOTH_LOOK}

Tomas: I'd only like it not to be a long way. May I go on sitting there?`,
  count: () => `${toldAgain() ? `There's a wet cloth on the galley table, folded in four, and Amara has her hand on it.` : `Amara catches you by the galley door. She has a wet cloth in her hand, and she hasn't used it.`} Every morning Jiro chalks a number on that door, the days until the window.

Amara: They read it on the way in, love, and then they sit and look at their dinner. There's more of it coming back every day.

Amara: I'm not asking him to lie. I'm asking for one door that they can walk through without being told.

Jiro's inside, on the bench. He has sat down where he can see it.

Jiro: I did nineteen days in the blister, and I wasn't certain of one of them. That was worse than any figure would have been. I've got one that's certain now, and I can give it to people.

${BOTH_LOOK}

Jiro: I'd rather not take it off them again. Does it stay on the door?`
};
const BOTH_ASKS = {
  door: [{ who: "vess", say: "What if the row does lose air?", answer: "Vess: Then I'd hear it go. With the door shut I'd find out at breakfast." },
    { who: "elias", say: "Have you told her that?", answer: "Elias: No. I've shut it quietly." }],
  sit: [{ who: "lena", say: "Does he do any harm?", answer: "Lena: No. That's what makes it so hard to be rude to him." },
    { who: "tomas", say: "What if she never calls you?", answer: "Tomas: Then I'll have learned a great deal about pumps." }],
  count: [{ who: "amara", say: "What do they say about it?", answer: "Amara: Nothing, love. They used to say things at dinner." },
    { who: "jiro", say: "Did anybody ask you for it?", answer: "Jiro: No. I'd have given a good deal for somebody to tell me, so I thought that I'd be the somebody." }]
};

// SUN-DAYS-LEFT-01 (src/scenes-116.js): what the late screens say when the number isn't on the door.
function daysLeftMoved(id, line) {
  if (!line || !String(state.flags.both || "").startsWith("count")) return line;
  if (id === "offshift_open") return ""; // they've just been talking about it
  if (state.flags.both === "count_on") return line;
  const n = { faction_split: 16, final_choice: 5 }[id], lit = `If this ship is going to be there for the window, the drive has to be lit by tomorrow.`;
  if (state.flags.both === "count_in") return id === "faction_split" ? `The number on the inside of the cupboard is 16. They've all been to look.` : `The number on the inside of the cupboard is ${n}. ${lit}`;
  if (id === "faction_split") return `Nobody has written 16 on anything. You can see them all not saying it.`;
  return isAlive("jiro") && !isWary("jiro") ? `Jiro tells you the number himself, quietly, because it isn't on the door. It's 5. ${lit}` : `It isn't on the door, but you know the number. It's 5. ${lit}`;
}

// What it left behind. Nothing here if one of the two has died since.
function bothEndingLine() {
  const end = String(state.flags.both || ""), pair = BOTH_PAIRS[end.split("_")[0]];
  if (!pair || !pair.who.every(isAlive)) return "";
  return {
    door_open: `Elias still sits outside berth fourteen from ten until six. He brings something to mend. He has stopped threading the needle.`,
    door_shut: `Vess goes to sleep at breakfast most days, with her head on the table and everybody talking. People pass the salt over her.`,
    door_half: `Berth fourteen is open on the odd hours and shut on the even ones. Elias and Vess are both up anyway. They've got very good at cards.`,
    door_talk: `There's a handset over berth fourteen, and another up in the row. Last thing at night Elias says "Clear" into one of them, and Vess says "Clear" out of the other.`,
    sit_let: `The chair is still outside medbay, and it has a cushion now. Lena does her charts with the hatch shut.`,
    sit_stop: `Lena hums at night, when she thinks that there's nobody there. Tomas's lamp is on until she stops.`,
    sit_half: `Every other night there's nobody outside medbay. Lena has been heard to say good night to the chair.`,
    count_on: `Jiro still eats in the galley, where he can see the door. Most of the others eat standing up, in among the beans, with Amara.`,
    count_off: `There's a clean patch on the galley door, about the size of a hand. Jiro still stops there every morning.`,
    count_in: `There's a number on the inside of the cupboard where the cups are. People who only want a cup shut their eyes.`
  }[end] || "";
}

registerScenes({

  // PRE: before spine_late or faction_split, after the late crisis, a warm crew | WRITES: both by choice | DEATH: none
  // IMAGE: images/berth_door_ajar.jpg for the door, or REUSE images/medbay_dim_empty.jpg, images/corridor_variant_2.jpg
  both_right: {
    get image() { return bothPair() === "sit" ? "images/medbay_dim_empty.jpg" : bothPair() === "count" ? "images/corridor_variant_2.jpg" : "images/berth_door_ajar.jpg"; },
    onEnter: () => { if (!bothPair()) return "lives_back"; },
    get text() { return BOTH_TEXT[bothPair() || "door"](); },
    asks: () => (BOTH_ASKS[bothPair()] || []).filter(ask => isAlive(ask.who)),
    get choices() {
      if (bothPair() === "sit") return [
        { text: "\"Every other night, Tomas.\"", next: "lives_back", effects: { cohesion: -7 }, flag: { both: "sit_half" }, affinity: { lena: -2, tomas: -2 },
          reply: [`They both say yes, so politely that you know what it has cost them.`,
            { who: "lena", text: `Lena: It's been a week. When he's there, I can hear him not turning the pages. When he isn't, I can hear that as well.` },
            `Tomas goes to sleep in his soup.`] },
        { text: "\"Let him sit there, Lena.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "sit_let" }, trust: { tomas: 5, lena: -6 }, affinity: { tomas: 4, lena: -6 },
          reply: [{ who: "lena", text: `Lena: Fine.\n\nIt isn't. She does her charts with the hatch shut now. She sits up straight to do them, in case.` },
            { who: "tomas", text: `Tomas has brought a cushion. He's on page forty of the pump.\n\nTomas: She coughed at three. I didn't go in. I only stood up.` }] },
        { text: "\"Go to bed, Tomas.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "sit_stop" }, trust: { lena: 5, tomas: -6 }, affinity: { lena: 4, tomas: -6 },
          reply: [{ who: "tomas", text: `Tomas: You're probably right.\n\nHe goes. He leaves the chair where it is, with the book on it, face down, to keep his place.` },
            `You go past medbay at two in the morning, and somebody's humming in there. You didn't know that Lena hummed.\n\nYou go past the berths. Tomas's lamp is on. He's lying on top of the blankets with his boots on.`] },
        ...talkOffer("sit")
      ];
      if (bothPair() === "count") return [
        { text: "\"Wipe it off, Amara.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "count_off" }, trust: { amara: 5, jiro: -6 }, affinity: { amara: 4, jiro: -6 },
          reply: [`Amara does it herself, slowly, as if it were somebody's face. That night the plates come back clean.`,
            { who: "jiro", text: `Jiro: Good morning, Commander.\n\nThat's the next day. He waits, as though there had been something after that. He used to have something after that.` }] },
        { text: "\"Put it on the inside of the cupboard. Whoever wants it can look.\"", next: "lives_back", effects: { cohesion: -7 }, flag: { both: "count_in" }, affinity: { amara: -2, jiro: -2 },
          reply: [`They all want to. By breakfast there's a queue for the cupboard, and nobody can get at the cups.`,
            { who: "jiro", text: `Jiro: They only used to see it once a day.` }, { who: "amara", text: `Amara: I know, love. I've been counting them.` }] },
        { text: "\"It stays on the door.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "count_on" }, trust: { jiro: 5, amara: -6 }, affinity: { jiro: 4, amara: -6 },
          reply: [{ who: "amara", text: `Amara: Right so.\n\nShe folds up the cloth, and then she takes her plate and goes and has her dinner with the beans.` },
            `By the end of the week there are more people in with the beans than there are in the galley. Jiro has the bench to himself. He can see the number very well from there.`] },
        ...talkOffer("count")
      ];
      return [
        { text: "\"She can have her door open.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "door_open" }, trust: { vess: 5, elias: -6 }, affinity: { vess: 4, elias: -6 },
          reply: [`Vess sleeps for twelve hours. You can hear her from the ladder. She's worse than any of you.`,
            { who: "elias", text: `Elias has put a chair outside fourteen. He's in it from ten until six, with one hand on the door.\n\nElias: It's only until I've thought of something.\n\nHis eyes are red. He hasn't thought of anything.` }] },
        { text: "\"An hour open, an hour shut. All night.\"", next: "lives_back", effects: { cohesion: -7 }, flag: { both: "door_half" }, affinity: { vess: -2, elias: -2 },
          reply: [`It's fair. They both tell you that it's fair.`,
            `Elias gets up every hour to shut it. Vess gets up every hour to open it. By the end of the week neither of them can hold a spoon.`] },
        { text: "\"It gets shut at ten, like all the others.\"", next: "lives_back", effects: { cohesion: -4 }, flag: { both: "door_shut" }, trust: { elias: 5, vess: -6 }, affinity: { elias: 4, vess: -6 },
          reply: [{ who: "vess", text: `Vess: Acknowledged.\n\nShe doesn't argue. You'd have liked her to argue.` },
            { who: "elias", text: `Elias sleeps through his alarm. It's never happened before, and two people go to see if he's dead.` },
            `At breakfast Vess puts her head down on the table, in the middle of all the noise. She's asleep before anybody can move her cup.`] },
        ...talkOffer("door")
      ];
    }
  }
});
