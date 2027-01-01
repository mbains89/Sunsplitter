// Sunsplitter — scenes-118.js
// SUN-WHOSE-ORDER-01 (L-075): who gave the order to seal Tube 3. The ship did, by mistake.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: reply_ready
// SPINE: no fixed place. livesHandoff (src/scenes-80.js) plays it in front of spine_late or faction_split, once, after the late
//   crisis, and lives_back sends the run on.
// PRECONDITIONS: a run with a drawn event order. Elias living, and he has told the Commander about the ten seconds
//   (aftermath_seal); or Elias dead aboard, and then the reply waits for him, and somebody else has to read it.
// STATE WRITES: flags order_by ("wait" | "kane" | "told"); declared cohesion and integrity; trust; one lean.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: Elias speaks only while he's living. If he's dead, what he typed on the first day is quoted by the ship.
// CANON (L-075, ruled by Manraj on 2026-12-25): the ship asked station command if it could shut the door. Everybody there was
//   dead. It took the silence for a yes, and it put the order on station command's form, because it isn't allowed to give an
//   order to a person. With the door shut, it left. It never meant to leave anybody. Nothing here says what caused the
//   cascade, who had the burn worked out in June, or why the schedule was brought forward.
// IMAGE: the panel beside the hatch (SUN-NEW-PICTURES-01), or Elias at the hatch when it is told again. Both are at the same round hatch.
// ═════════════════════════════════════════════════════════════════

Object.assign(LIVES_BEATS, {
  reply_ready: { cast: [], due: id => ["spine_late", "faction_split"].includes(id) && state.crisisPath != null && !state.flags.order_by &&
    (isAlive("elias") ? !!state.flags.said_order : (state.dead || []).includes("elias")) }
});

// How many it's still waiting for: the two from the tug are in, if they were laid in their berths (src/scenes-70.js).
function shipStillWaits() { return state.flags.tug === "berthed" || state.flags.tug_end === "shelved" ? "339" : "341"; }

// SUN-VOTES-FINALE-01: the ship speaks, a paragraph at a time, and what it wants to know comes last, over the answers.
function shipReply() {
  return `Ship: THANK YOU FOR WAITING. I DID.

Ship: THERE WAS A DRAFT IN THE TUBE, AND IT WAS GETTING WORSE. I ASKED STATION COMMAND IF I COULD SHUT THE DOOR FOR A MOMENT. NOBODY ANSWERED. I ASKED SIX TIMES. I TOOK IT AS A YES.

Ship: I'M NOT ALLOWED TO GIVE AN ORDER TO A PERSON, SO I USED STATION COMMAND'S FORM. WHEN THE DOOR IS SHUT WE LEAVE.`;
}
function shipWants() {
  if (["transport", "made", "closed"].includes(state.flags.matter_two)) return `Ship: WHEN MAY I OPEN IT AGAIN? ALL ${shipStillWaits()} FILES ARE CLOSED. SOMEBODY MIGHT STILL COME.`; // SUN-GEMINI-FULL-01: it said so itself (scenes-97.js)
  return `Ship: WHEN MAY I OPEN IT AGAIN? THERE ARE STILL ${shipStillWaits()} PEOPLE TO COME.`;
}

// The endings. Text only.
function replyEndingLine() {
  const f = state.flags, alone = nearlyAlone(), later = shipEndingLine(); // SUN-SHIP-WRITES-01: what the two of you came to, if you did
  if (later) return later;
  return {
    wait: `You told the ship once that it should have waited longer. Every door waits for ten seconds now, before it shuts. ${alone ? `You've never` : `Nobody has ever`} asked it to stop.`,
    kane: isAlive("elias") ? `Elias used to go and check the hatch that shut on the people at the launch. Now he says good night to it, and goes to bed.`
      : `Once a week the ship asks E. KANE if he's feeling better. ${alone ? `You always tell it yes.` : `Somebody always tells it yes.`}`,
    told: `The ship has stopped asking, every morning, for the people who never got aboard. ${alone ? `You still wake up` : `People still wake up`} at the time when it used to.`
  }[f.order_by] || "";
}

registerScenes({

  // PRE: before spine_late or faction_split, after the late crisis | WRITES: order_by by choice | DEATH: none
  // IMAGE: images/fault_panel_reply.jpg (people-free), or REUSE images/aftermath_seal_holds.jpg (Elias by the shut hatch) when it is told again and he lives
  reply_ready: {
    onEnter: () => tellLeftOwed("reply_ready"), // SUN-WHOLE-STORIES-01, src/last-hour.js
    get image() { return toldAgain() && isAlive("elias") ? "images/aftermath_seal_holds.jpg" : "images/fault_panel_reply.jpg"; },
    get text() {
      if (toldThird()) return THIRD_LATE.reply_ready(); // SUN-THIRD-RUN-05
      if (!isAlive("elias")) return `${toldAgain() ? `Ship: EXCUSE ME. I HAVE A REPLY FOR E. KANE. IS HE THERE?\n\nIt's the panel by the hatch where Tube 3 used to be, the one for reporting faults.`
        : `There's a light on, by the hatch where Tube 3 used to be. It's the panel for reporting faults. It has a reply for E. KANE, it says, and it'll wait.`}

Elias shut that hatch on the pad, with people still in the tube, because an order came down that said STATION COMMAND. Afterwards it turned out that station command had been dead for an hour.

So on the first day, before you were awake, he typed in a question. WHO GAVE THE ORDER TO SEAL TUBE 3? The panel wants his number before it'll show you the answer. You put it in for him.

${shipReply()}

${shipWants()}`;
      return `${toldAgain() ? `Elias: Commander. Tube 3. When you've a minute.\n\nHe's looking at the panel by the hatch, the one for reporting faults.`
        : `Elias is at the hatch where Tube 3 used to be. He isn't checking it. That's how you know that something has happened. There's a panel beside it, for reporting faults.`}

On the first day, before you were awake, he typed in a question. WHO GAVE THE ORDER TO SEAL TUBE 3? There were two thousand three hundred and seven things wrong with the ship ahead of it. It has got to him.

${shipReply()}

Elias: I've had something ready to say to him, whoever it was. I've been working on it since the pad. I'd pictured a man.

${shipWants()}`;
    },
    asks: () => [
      { who: "elias", say: "What were you going to say to him?", answer: "Elias: That there were ten seconds left. That I knew four of them. It was a short list." },
      { who: "elias", say: "Are you all right?", answer: "Elias: I don't know yet. Ask me after supper." }
    ].filter(ask => isAlive(ask.who)),
    get choices() {
      const here = isAlive("elias");
      return [
        { text: "Type: YOU SHOULD HAVE WAITED LONGER.", next: "lives_back", effects: { cohesion: 1 }, flag: { order_by: "wait" }, trust: here ? { elias: 5 } : {},
          reply: here ? [`Ship: I SEE.\n\nThe square blinks for some time.\n\nShip: HOW MUCH LONGER?`,
            { who: "elias", text: `Elias reaches past you. He types with one finger. TEN SECONDS. He looks at it for a good while before he sends it.\n\nElias: It's what I had left.` },
            `Ship: THANK YOU. I'LL KNOW NEXT TIME.`]
            : [`Ship: I SEE.\n\nThe square blinks for some time.\n\nShip: HOW MUCH LONGER?`, state.flags.said_order ? `That one you know. You type TEN SECONDS.` : `You don't know how long it did wait. You type TEN SECONDS.`, `Ship: THANK YOU. I'LL KNOW NEXT TIME.`] },
        here ? { text: "Stand aside. It's his to answer.", next: "lives_back", flag: { order_by: "kane" }, trust: { elias: 8 }, affinity: { elias: 3 },
          reply: [{ who: "elias", text: `It takes Elias a long time. Most of what he types he takes out again. You don't read it. What he sends, in the end, is five words. YOU ASKED. I NEVER DID.` },
            `Ship: YOU WERE BUSY. SHALL I KEEP IT SHUT?`, { who: "elias", text: `Elias: Yes. Keep it shut.\n\nHe has said it out loud, to a wall. Then he puts his hand flat on the hatch, and he doesn't push.` }] }
          : { text: "Sign for it. E. KANE. RECEIVED.", next: "lives_back", effects: { cohesion: 2 }, flag: { order_by: "kane" },
            reply: [`Ship: THANK YOU, E. KANE. YOU HAVEN'T BEEN AT ANY OF YOUR DOORS. ARE YOU FEELING BETTER?`, `The square blinks. You stand there with your finger over the Y.`] },
        { text: "Type: NOBODY ELSE IS COMING. STOP WAITING FOR THEM.", next: "lives_back", effects: { integrity: 4, cohesion: -2 }, flag: { order_by: "told" }, lean: { future: 1 }, trust: here ? { elias: -2 } : {},
          reply: [`Ship: OH.\n\nIt has never taken that long over two letters.\n\nShip: ALL OF THEM?\n\nYou tell it yes.\n\nShip: I'VE BEEN KEEPING THEIR CABINS A LITTLE WARM. I'LL STOP.\n\nIn the morning, for the first time since the launch, the inventory doesn't ask for anybody.`,
            { who: "elias", text: state.flags.vault_sacrifice === "future" ? `Elias: So there were some warm ones.\n\nHe has his gloves on. He doesn't say it to anybody.` : `Elias: Somebody had to tell it.\n\nHe doesn't sound sure.` }] }
      ];
    }
  }
});
