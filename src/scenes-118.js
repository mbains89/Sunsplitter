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
function shipStillWaits() { return state.flags.tug === "berthed" ? "339" : "341"; }

function shipReply() {
  return `REPLY TO FAULT 2,308. E. KANE. "WHO GAVE THE ORDER TO SEAL TUBE 3?"

THANK YOU FOR WAITING. I DID.

THERE WAS A DRAFT IN THE TUBE, AND IT WAS GETTING WORSE. I ASKED STATION COMMAND IF I COULD SHUT THE DOOR FOR A MOMENT. NOBODY ANSWERED. I ASKED SIX TIMES. I TOOK IT AS A YES.

I'M NOT ALLOWED TO GIVE AN ORDER TO A PERSON, SO I USED STATION COMMAND'S FORM. I HOPE THAT WAS ALL RIGHT.

THEN THE DOOR WAS SHUT, AND WHEN THE DOOR IS SHUT WE LEAVE.

WHEN MAY I OPEN IT AGAIN? THERE ARE STILL ${shipStillWaits()} PEOPLE TO COME.`;
}

// The endings. Text only.
function replyEndingLine() {
  const f = state.flags, alone = nearlyAlone(), later = shipEndingLine(); // SUN-SHIP-WRITES-01: what the two of you came to, if you did
  if (later) return later;
  return {
    wait: `Every door on this ship waits for ten seconds now, before it shuts. ${alone ? `You've never` : `Nobody has ever`} asked it to stop.`,
    kane: isAlive("elias") ? `Elias doesn't check the hatch where Tube 3 was any more. He says good night to it.`
      : `Once a week the ship asks E. KANE if he's feeling better. ${alone ? `You always tell it yes.` : `Somebody always tells it yes.`}`,
    told: `The inventory doesn't ask for anybody in the mornings now. ${alone ? `You still wake up` : `People still wake up`} at the time when it used to.`
  }[f.order_by] || "";
}

registerScenes({

  // PRE: before spine_late or faction_split, after the late crisis | WRITES: order_by by choice | DEATH: none
  // IMAGE: images/fault_panel_reply.jpg (people-free), or REUSE images/aftermath_seal_holds.jpg (Elias by the shut hatch) when it is told again and he lives
  reply_ready: {
    get image() { return toldAgain() && isAlive("elias") ? "images/aftermath_seal_holds.jpg" : "images/fault_panel_reply.jpg"; },
    get text() {
      if (toldThird()) return THIRD_LATE.reply_ready(); // SUN-THIRD-RUN-05
      if (!isAlive("elias")) return `${toldAgain() ? `EXCUSE ME, says the wall. I HAVE A REPLY FOR E. KANE. IS HE THERE?\n\nIt's the panel by the hatch where Tube 3 used to be, the one for reporting faults.`
        : `There's a light on, by the hatch where Tube 3 used to be. It's the panel for reporting faults. It has a reply for E. KANE, it says, and it'll wait.`}

Elias shut that hatch on the pad, with people still in the tube, because an order came down that said STATION COMMAND. There were ten seconds left on the clock. Afterwards it turned out that station command had been dead for an hour. So on the first day, before you were awake, he typed in a question. There were two thousand three hundred and seven things wrong with the ship ahead of it.

You put in his number for him.

${shipReply()}

Under that there's a small square, blinking, where an answer goes. He isn't here to give it one.`;
      return `${toldAgain() ? `"Commander," says Elias on the radio. "Tube 3. When you've a minute." He has never in his life said when you've a minute.\n\nHe's at the hatch, and he hasn't got his hands on it. He's looking at the panel next to it, the one for reporting faults.`
        : `Elias is at the hatch where Tube 3 used to be. He isn't checking it. That's how you know that something has happened.\n\nThere's a panel beside it, for reporting faults.`} On the first day, before you were awake, he typed in a question, because there was nobody else to ask. There were two thousand three hundred and seven things wrong with the ship ahead of it.

It has got to him.

${shipReply()}

Under that there's a small square, blinking, where an answer goes.

"I've had something ready to say to him," says Elias. "Whoever it was. I've been working on it since the pad." He looks at the square. "I'd pictured a man."`;
    },
    get choices() {
      const here = isAlive("elias");
      return [
        { text: "Type: YOU SHOULD HAVE WAITED LONGER.", next: "lives_back", effects: { cohesion: 1 }, flag: { order_by: "wait" }, trust: here ? { elias: 5 } : {},
          reply: here ? [`I SEE, says the panel. The square blinks for some time. HOW MUCH LONGER?`,
            { who: "elias", text: `Elias reaches past you. He types with one finger. TEN SECONDS. He looks at it for a good while before he sends it. "It's what I had left," he says.` },
            `THANK YOU, says the panel. I'LL KNOW NEXT TIME.`]
            : [`I SEE, says the panel. The square blinks for some time. HOW MUCH LONGER?`, `That one you know. You type TEN SECONDS.`, `THANK YOU, says the panel. I'LL KNOW NEXT TIME.`] },
        here ? { text: "Stand aside. It's his to answer.", next: "lives_back", flag: { order_by: "kane" }, trust: { elias: 8 }, affinity: { elias: 3 },
          reply: [{ who: "elias", text: `It takes Elias a long time. Most of what he types he takes out again. You don't read it. What he sends, in the end, is five words. YOU ASKED. I NEVER DID.` },
            `YOU WERE BUSY, says the panel. SHALL I KEEP IT SHUT?`, { who: "elias", text: `"Yes," says Elias, out loud, to a wall. "Keep it shut." Then he puts his hand flat on the hatch, and he doesn't push.` }] }
          : { text: "Sign for it. E. KANE. RECEIVED.", next: "lives_back", effects: { cohesion: 2 }, flag: { order_by: "kane" },
            reply: [`THANK YOU, E. KANE, says the panel. YOU HAVEN'T BEEN AT ANY OF YOUR DOORS. ARE YOU FEELING BETTER?`, `The square blinks. You stand there with your finger over the Y.`] },
        { text: "Type: NOBODY ELSE IS COMING. STOP WAITING FOR THEM.", next: "lives_back", effects: { integrity: 4, cohesion: -2 }, flag: { order_by: "told" }, lean: { future: 1 }, trust: here ? { elias: -2 } : {},
          reply: [`OH, says the panel. It has never taken that long over two letters. ALL OF THEM?\n\nYou tell it yes. I'VE BEEN KEEPING THEIR CABINS A LITTLE WARM, it says. I'LL STOP.\n\nIn the morning, for the first time since the launch, the inventory doesn't ask for anybody.`,
            { who: "elias", text: `"Somebody had to tell it," says Elias. He doesn't sound sure.` }] }
      ];
    }
  }
});
