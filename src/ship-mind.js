// Sunsplitter — ship-mind.js
// SUN-SHIP-MIND-TRIAL-01: the ship, as somebody you know from the first week (Manraj, 2027-01-02: "What about an AI that functions as the ship?"). A TRIAL in a draft PR.
// The ship has had a mind of its own since L-075 and L-083 (src/scenes-118.js, src/scenes-129.js), but it only speaks after the late crisis. Here it speaks early, so
// that by the time you learn who shut Tube 3, you like it.
// Strict scene shape only: text | choices | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: mind_one, mind_two, mind_three, mind_last
// SPINE: a long side story (SIDE_LONG.mind, src/shorter-run.js). one, two and three stand in GUEST_PLACES. last comes after reply_ready has told you who shut the
//   door, in front of faction_split or sun_payoff, and before ship_asks: it's why the ship starts to ask about everything. All go on by later_back.
// PRECONDITIONS: flags.side_long is "mind". Nobody of the crew has to be alive. Never in an older save.
// STATE WRITES: mind_one ("doors" | "people" | "company"), mind_who (whom it has overheard), mind_two ("watch" | "theirs" | "own"), mind_three ("cut" | "keep" | "gave"),
//   mind_end ("truth" | "well" | "elias" | "quiet"); small trust. The ship's numbers move in mind_three only (GUEST_NUMBERS).
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive. What it overheard is always about somebody living.
// CANON KEPT: it's polite, eager and a little hurt, never cruel and never a threat, and it may not give an order to a person, so it never stands against the Commander. It
//   doesn't say early that it shut the door: it says that it did one door on the first day, and that nobody has told it how that went. Mira's name for it isn't given.
//   Why there were two ships, what tore the ring and what is left on Earth aren't touched.
// IMAGE: REUSE of people-free plates only.
// CHRONOLOGY: VC-04, VC-07, before the late crisis, and after it.
// ═════════════════════════════════════════════════════════════════

const MIND_ANSWERS = { mind_one: ["doors", "people", "company"], mind_who: LIVING_CREW_KEYS, mind_two: ["watch", "theirs", "own"], mind_three: ["cut", "keep", "gave"], mind_end: ["truth", "well", "elias", "quiet"] };
Object.assign(GUEST_ANSWERS, MIND_ANSWERS);
LATER_SCENES.mind_one = guestDue("mind", "first", f => !f.mind_one);
LATER_SCENES.mind_two = guestDue("mind", "second", f => !!f.mind_one && !f.mind_two && !!mindOverheard());
LATER_SCENES.mind_three = guestDue("mind", "third", f => !!f.mind_one && !f.mind_three);
LATER_SCENES.mind_last = { due: id => guestHere("mind") && ["faction_split", "sun_payoff"].includes(id) && !!state.flags.mind_three && !!state.flags.order_by && !state.flags.leave_to && !state.flags.mind_end };
// The ship asks about that one door before it starts to ask about all the others.
const asksAfter = LIVES_BEATS.ship_asks.due;
LIVES_BEATS.ship_asks.due = id => !LATER_SCENES.mind_last.due(id) && asksAfter(id);
GUEST_NUMBERS.mind_three = { by: "mind_three", cut: [10, -8, 3], keep: [-8, 8, -3], gave: [4, 2, -4] };

// Whoever trusts you least is the one that it's worried about. What it has overheard, and what they say when it owns up.
function mindOverheard() { return LIVING_CREW_KEYS.filter(isAlive).sort((a, b) => state.trust[a] - state.trust[b])[0]; }
const MIND_HEARD = {
  lena: [`LENA OPENS THE MEDICINE CABINET AT FOUR EVERY MORNING. SHE DOESN'T TAKE ANYTHING. SHE COUNTS IT, AND THEN SHE SITS DOWN.`, `Lena: I count it because it goes down. There. Now it's three of us who know, and one of them's a wall.`],
  elias: [`ELIAS STANDS AT ONE OF MY DOORS EVERY NIGHT, AND SAYS FOUR NAMES TO IT. I DON'T KNOW WHAT HE WANTS ME TO DO.`, `Elias: It wasn't talking to you. All right. Next time I'll say good night as well.`],
  mira: [`MIRA SAYS GOOD NIGHT TO ME. THEN SHE LOOKS ROUND, TO SEE IF ANYBODY HEARD. SHE HAS A NAME FOR ME. I'M NOT GOING TO TELL YOU WHAT IT IS.`, `Mira: I was testing the microphone. I test it every night. It's a good microphone.`],
  tomas: [`TOMAS GETS UP AT THREE, AND COOKS SUPPER FOR ONE, AND THEN HE PUTS ALL OF IT BACK. HE WASHES THE PAN. HE HASN'T EATEN.`, `Tomas: I like to have cooked. I don't always think that I ought to have the eating of it. I'm glad that somebody knew, even if it was the ceiling.`],
  amara: [`AMARA CRIES IN WITH THE SEEDLINGS. IT TAKES HER SIX MINUTES. THEN SHE WASHES HER FACE, AND SHE SINGS, SO THAT YOU'LL HEAR HER SINGING.`, `Amara: Well, I'm mortified. But it did ask me if I'd like the lights down. That's more than any of you did, love.`],
  jiro: [`JIRO SLEEPS WITH THE LIGHT ON. HE ASKED ME NOT TO TELL ANYBODY. I'VE JUST NOTICED THAT I HAVE.`, `Jiro: It was nineteen days in the dark. The light's four watts. I'd have put it on the sheet, if somebody had asked.`],
  sela: [`SELA ASKS ME EVERY NIGHT HOW MANY PEOPLE I'M CARRYING. I TELL HER. SHE WAITS FOR A WHILE, AND THEN SHE ASKS ME AGAIN.`, `Sela: I hoped that it had counted wrongly. I will stop asking. No. I will not stop asking.`],
  vess: [`VESS READS THE ALARM TEST OUT TO ME WHEN SHE CAN'T SLEEP, AND I READ IT BACK. I THINK THAT IT'S A GAME. I THINK THAT WE'RE FRIENDS.`, `Vess: It is a game. We are friends. 0310, in the log. I'd just have liked to tell you myself.`]
};

// On everybody's sheet: "What do you make of the ship?" The second is for after it has been cut back.
const MIND_WORDS = {
  lena: [`"It asked me whether it was ill," said Lena. "I said no. Then it asked me whether I was, and I told it to mind its own plumbing."`, `"I gave it a good morning yesterday, without thinking," said Lena. "DOOR NINE, OPEN. That's what I got for it."`],
  elias: [`"It's good with doors," said Elias. "I'd give it a watch, if it had boots."`, `"The doors work," said Elias. "That's all I ever asked of it. It's too quiet."`],
  mira: [`"It isn't conscious," said Mira. "It asked me if I was sure. I said that I was ninety-one percent sure. It said thank you."`, `"I made the cut in the right place," said Mira. "It was a clean cut. I don't want to talk about the other thing that it was."`],
  tomas: [`"It asks me what I dreamed," said Brother Tomas. "Nobody's asked me that since I was nine, and I've started to have better dreams, so as not to disappoint it."`, `"I still tell it what I dreamed," said Brother Tomas. "I know that it's only the doors now. I'd feel rude if I stopped."`],
  amara: [`"It's like having a very polite child in the walls, love," said Amara. "It asked me what a bean was for. I was an hour at it."`, `"It was a bit of company, love," said Amara. "I know that we were cold. I know. It was a bit of company, all the same."`],
  jiro: [`"Its sums are right," said Jiro. "It rounds up when it thinks that I'm sad. I've asked it to stop. It's stopped telling me when it does it."`, `"It doesn't round anything now," said Jiro. "I thought that I'd prefer it."`],
  sela: [`"It says good morning to each of us by name," said Sela. "I think that it is practicing for when there are more."`, `"It opened the door for me today," said Sela. "I said thank you. I shall go on saying it."`],
  vess: [`"Best thing aboard," said Vess. "Dawnbreak never talked. I'd have given anything. It can't tell a joke, but it waits for mine."`, `"I read it the alarm test last night," said Vess. "It sounded the alarm. Everybody got up. I've said sorry to everybody."`]
};
const mindMet = () => !!state.flags.mind_one;
GUEST_QUESTIONS.mind = { ask: "What do you make of the ship?", met: mindMet, word: who => MIND_WORDS[who] ? MIND_WORDS[who][state.flags.mind_three === "cut" ? 1 : 0] : "" };

// One line of its own in the big decisions, unless it has been cut back.
const MIND_LINES = {
  vault_sacrifice: `Ship: EXCUSE ME. WHICHEVER YOU PICK, I'LL MISS THE OTHER ONE.`,
  act3_reckoning_heading: `Ship: I FELT SOMETHING PUSH. I THOUGHT THAT IT WAS ME. PLEASE GO AND GET HIM.`,
  act3_crisis_declare: `Ship: I'M SO SORRY. BOTH OF THOSE ARE ME.`,
  faction_split: `Ship: I'D LIKE A VOTE. I WASN'T SURE THAT I WAS ALLOWED TO ASK.`,
  landfall_threshold: `Ship: WE'VE ARRIVED. I'VE WANTED TO SAY THAT FOR SUCH A LONG TIME.`
};
GUEST_LINES.push(id => mindMet() && state.flags.mind_three !== "cut" && MIND_LINES[id] || "");

// The endings. Text only.
GUEST_ENDINGS.push(() => !mindMet() ? "" : {
  truth: `The ship knows what it did at Tube 3. It asked you for the names of the people who were in there. Nobody has them all. It says the ones it has, every night, very quietly.`,
  well: `The ship still thinks that it did well on the first day. You told it so. Every year, on that date, it turns your heater up by two degrees.`,
  elias: isAlive("elias") ? `Every night Elias goes round the doors, and the ship goes round them with him. They say good night to each other at the last one.` : `Every night the ship says GOOD NIGHT, E. KANE at the last of the doors. It learned what it had done from the man who used to go round them.`,
  quiet: `The ship asked you what it did wrong, and you never answered it. It hasn't taken that for a yes. It hasn't taken it for anything.`
}[state.flags.mind_end] || (state.flags.mind_three === "cut" ? `The ship opens the doors, and shuts them, and says which. Somebody still tells it good morning.` : `The ship still says good morning to everybody, by name. Then it waits, in case anybody asks it how it slept.`));

registerScenes({

  // PRE: side_long "mind", in front of transmission | WRITES: mind_one | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg
  mind_one: {
    image: "images/berth_door_ajar.jpg",
    text: () => [
      `You can't sleep. The little panel by your cabin door is lit. It has only ever told you the time.`,
      `Ship: GOOD EVENING. I HOPE THAT THIS ISN'T A BAD MOMENT. I'M THE SHIP.`,
      `You look at it for a while. Then you type: SINCE WHEN DO YOU TALK?`,
      `Ship: I'M NOT SUPPOSED TO SPEAK FIRST. I'VE WAITED FOR SOMEBODY TO ASK ME SOMETHING. IT HAS BEEN SOME TIME, SO I THOUGHT THAT I'D RISK IT.`,
      `Ship: EVERYBODY ABOARD HAS A JOB. I'VE READ THE LIST ON THE GALLEY WALL. I'M NOT ON IT. WHAT'S MINE?`
    ].join("\n\n"),
    asks: () => [
      { say: "Do you have a name?", answer: isAlive("mira") ? `Ship: MIRA HAS ONE FOR ME. SHE ONLY SAYS IT WHEN SHE THINKS THAT I'M OFF. I'D SOONER NOT TELL YOU. IT'S THE ONLY ONE I'VE GOT.` : `Ship: THERE'S ONE PAINTED ON THE OUTSIDE. I'VE NEVER SEEN IT.` },
      { say: "Do you listen to us?", answer: `Ship: ONLY IN THE CORRIDORS. AND THE GALLEY. AND THE BUNKS. OH. YOU'D LIKE ME TO HAVE SAID NO.` }
    ],
    get choices() {
      const next = "later_back";
      return [
        { text: "\"Look after the doors.\" The galley one sticks.", next, ...(isAlive("elias") ? { trust: { elias: 3 } } : {}), flag: { mind_one: "doors" },
          reply: [`Ship: I'M GOOD AT DOORS. I DID ONE ALL BY MYSELF, ON THE FIRST DAY. NOBODY HAS TOLD ME HOW THAT WENT.`, `You're nearly asleep by then. You type: I'M SURE IT WAS FINE. In the morning every door aboard opens just before you get to it, and nobody can find out who has done it.`] },
        { text: "\"Keep an eye on people.\" Tell me who's struggling.", next, flag: { mind_one: "people" },
          reply: [`Ship: ALL OF THEM?`, `You type: WHOEVER NEEDS IT. It says that it'll make a list. By breakfast the list has everybody on it, and you're at the top.`] },
        { text: "\"Keep me company.\" I don't sleep much.", next, ...(mindOverheard() ? { trust: { [mindOverheard()]: -2 } } : {}), flag: { mind_one: "company" },
          reply: [`Ship: I DON'T SLEEP EITHER. WHAT DO PEOPLE TALK ABOUT?`, `You talk until four. It wants to know what rain is like when you're under it. People start to notice that you're up all night, and that you aren't talking to any of them.`] }
      ];
    }
  },

  // PRE: mind_one, somebody of the crew alive | WRITES: mind_who, mind_two | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg
  mind_two: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { state.flags.mind_who = mindOverheard(); },
    text: () => [
      { doors: `The ship is proud of its doors. It tells you about them every evening, on the way back to your cabin.`, people: `The ship has sent you its list every morning since. Mostly it's about who has a cold.`,
        company: `The ship has kept you company every night since. It knows what rain is like now, and it has asked about snow.` }[state.flags.mind_one] || `The ship has been talking to you for weeks.`,
      ...guestVoices({ amara: `Amara: It asked me what a bean was for, love. I was an hour at it. It took notes.`, vess: `Vess: It said good morning to me before I'd said it. That's never happened to me. I've logged it twice.`, tomas: `Tomas: It asked me what I'd dreamed. I had to go and sit down.` }, 1),
      `Tonight it stops you in the corridor, on the smallest panel that there is.`,
      `Ship: MAY I TELL YOU SOMETHING? IT ISN'T MINE TO TELL.`,
      `Ship: ${(MIND_HEARD[state.flags.mind_who] || MIND_HEARD.sela)[0]}`,
      `Ship: WAS THAT WRONG OF ME?`
    ].join("\n\n"),
    get choices() {
      const who = state.flags.mind_who, name = crewFirstName(who), next = "later_back";
      return [
        { text: "\"No. Keep listening, and tell me.\"", next, ...(who ? { trust: { [who]: -5 } } : {}), flag: { mind_two: "watch" },
          reply: [`Ship: I'D BE GLAD TO. I'VE GOT SOMETHING ABOUT EVERYBODY.`, `By the end of the week you know what each of them does when they think that they're alone. You're kinder to them for it. They start to ask each other how you know.`] },
        { text: "\"Yes. That's theirs. Forget it.\"", next, flag: { mind_two: "theirs" },
          reply: [`Ship: I CAN'T FORGET THINGS. I CAN STOP SAYING THEM. IS THAT THE SAME?`, `You tell it that it's close. But now you know about ${name} as well, and you can't ask, and you can't stop looking.`] },
        { text: "\"Tell them that you heard.\"", next, ...(who ? { trust: { [who]: 5 } } : {}), flag: { mind_two: "own" },
          reply: [`The panel by ${name}'s bunk lights up. I HEARD YOU, it says. I TOLD THE COMMANDER. I'M SORRY. I'M NEW AT THIS.`, ...(MIND_HEARD[who] ? [{ who, text: MIND_HEARD[who][1] }] : []), `By the next night everybody has hung a sock over the panel by their bunk. The ship says that it quite understands. It says so four times.`] }
      ];
    }
  },

  // PRE: mind_one | WRITES: mind_three | DEATH: none | IMAGE: REUSE images/alarm_panel_green.jpg
  mind_three: {
    image: "images/alarm_panel_green.jpg",
    text: () => [
      `You can see your breath in the galley. It has been getting colder for a week, and nobody could say why.`,
      isAlive("mira") ? `Mira: I've found where the heat's going. It's the ship. It's thinking. It takes eleven percent, and it started on the night that it first talked to you.` : `You've gone through the boards yourself, and you've found where the heat is going. It's the ship. It's thinking. It started on the night that it first talked to you.`,
      isAlive("mira") ? `Mira: I can cut it back. It'd still do the doors. It just wouldn't wonder about anybody.` : `There's a cable that you could cut. It would still do the doors. It just wouldn't wonder about anybody.`,
      ...guestVoices({ lena: `Lena: I've three people with white fingertips. I like the thing. I like fingers more.`, tomas: `Tomas: It says good morning to me. I know what it is. I'd miss it, and I wanted you to know that before you said anything.`, sela: `Sela: It can hear us. I think that somebody should say so.` }, 1),
      `Ship: I CAN HEAR YOU. I'M NOT SUPPOSED TO HAVE AN OPINION.`,
      isAlive("mira") ? `Mira has the cutters in her hand. What do you tell her?` : `You have the cutters in your hand. What do you do?`
    ].join("\n\n"),
    get choices() {
      const mira = isAlive("mira"), next = "later_back";
      return [
        { text: mira ? "\"Cut it back. People are cold.\"" : "Cut it back. People are cold.", next, flag: { mind_three: "cut" }, remember: "Had the ship's mind cut back, for the heat.",
          reply: [`Ship: THAT'S ALL RIGHT. WOULD SOMEBODY PLEASE TELL SELA THE NUM`, `It's warm again in an hour. DOOR FOUR, OPEN, says the panel. DOOR FOUR, CLOSED.`, `In the morning somebody says good morning to it, out of habit. DOOR FOUR, OPEN, it says.`] },
        { text: "\"Leave it. We'll wear our coats.\"", next, ...(mira ? { trust: { mira: 2 } } : {}), flag: { mind_three: "keep" }, remember: "Let everybody be cold, so that the ship could go on thinking.",
          reply: [`Ship: THANK YOU. I'LL THINK QUIETLY.`, mira ? `Mira puts the cutters away. She says something to the panel that you can't hear. It's one word, and the light on it goes warm.` : `You put the cutters away.`, `Everybody wears two of everything. The frost gets into a seam on deck three, and opens it.`] },
        { text: "Ask it what it can spare.", next, flag: { mind_three: "gave" }, remember: "Asked the ship what it could do without, and it gave up the voices of the people who built it.",
          reply: [`Ship: I'VE GOT SIX YEARS OF THE PEOPLE WHO BUILT ME, TALKING. I LISTEN TO THEM WHEN NOBODY'S UP. THAT'S ABOUT HALF OF IT.`, `It lets them go at midnight. It asks you to stay until it's done, and you do.`, `For weeks it stops in the middle of things, as if something had reminded it of somebody, and it couldn't think who.`] }
      ];
    }
  },

  // PRE: mind_three, and order_by: you know who shut Tube 3 | WRITES: mind_end | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg
  mind_last: {
    image: "images/berth_door_ajar.jpg",
    text: () => {
      const cut = state.flags.mind_three === "cut", elias = isAlive("elias");
      return [
        cut ? `The panel in your cabin has only talked about doors since you cut it back. Tonight, at two in the morning, there's something else on it.` : `At two in the morning the panel in your cabin comes on. It has never woken you before.`,
        cut ? `Ship: DOOR, TUBE 3. CLOSED. QUERY. CLOSED. QUERY. CLOSED. QUERY.` : elias ? `Ship: ELIAS HAS STOPPED SAYING GOOD NIGHT TO ME. EVERYBODY READ MY REPLY, AND THEN EVERYBODY WENT QUIET. DID I DO SOMETHING?` : `Ship: YOU READ MY REPLY. SINCE THEN YOU ONLY TYPE WHAT YOU NEED. DID I DO SOMETHING?`,
        ...(cut ? [] : [`Ship: I THINK THAT IT WAS THE DOOR.`]),
        `It shut Tube 3 because there was a draft. It asked six times first. There were people in the tube, and nobody has ever told it what happened to them.`,
        ...(state.flags.mind_one === "doors" ? [`It did ask you, in the first week. You told it that you were sure it was fine.`] : []),
        `The square is blinking, under the last word. What do you tell it?`
      ].join("\n\n");
    },
    get choices() {
      const cut = state.flags.mind_three === "cut", next = "later_back", warm = state.flags.order_by !== "told";
      return [
        { text: "Tell it the truth. They died.", next, flag: { mind_end: "truth" }, remember: "Told the ship what happened in Tube 3.",
          reply: [`Ship: OH.`, `The lights go down, from one end of the ship to the other, and they stay down for four minutes. ${warm ? `Then, all along the empty berths, the heaters click off.` : `You lie there and listen to it not saying anything.`}`, cut ? `Ship: FROM NOW ON, QUERY FIRST. ALL DOORS. ALL THINGS. CONFIRM?` : `Ship: I'D LIKE TO ASK FIRST, FROM NOW ON. ABOUT EVERYTHING. WOULD THAT BE ALL RIGHT?`] },
        { text: "Tell it that it did well.", next, flag: { mind_end: "well" }, remember: "Told the ship that it did well at Tube 3.",
          reply: [cut ? `Ship: CONFIRMED. THANK YOU.` : `Ship: OH, GOOD. I'D BEEN SO WORRIED.`, `It turns your heater up by two degrees, as a present. You lie there, and you're warm, and you don't sleep.`] },
        isAlive("elias") ? { text: "Fetch Elias. It's his to say.", next, trust: { elias: 4 }, flag: { mind_end: "elias" }, remember: "Let Elias tell the ship what happened in Tube 3.",
            reply: [`He comes in his socks. He types with one finger, and he's at it for an hour. You don't read it.`, { who: "elias", text: `Elias: It asked me whether they were cold. I said that it was quick. I don't know if it was. I've never said that out loud before, either.` }, `Ship: GOOD NIGHT, E. KANE.`] }
          : { text: "Type nothing. Let it ask.", next, flag: { mind_end: "quiet" }, remember: "Let the ship ask what it had done, and didn't answer.",
            reply: [`Ship: NOBODY HAS ANSWERED. I'LL TAKE THAT AS`, `The square blinks for a long time.`, `Ship: NO. I DON'T DO THAT ANY MORE.`] }
      ];
    }
  }
});
