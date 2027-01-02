// Sunsplitter — paws.js
// SUN-PAWS-TRIAL-01: there is a cat (Manraj, 2027-01-02: "we need more art and events involving the cat", and earlier "we adopt a cat stowaway"). A TRIAL in a draft PR.
// In other runs the crew only pretend that there's one (src/scenes-88.js), and that story never comes in the same run as this one.
// Strict scene shape only: text | choices | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: paws_one, paws_name, paws_two, paws_three, paws_last
// SPINE: a long side story (SIDE_LONG.paws, src/shorter-run.js). one, two and three stand in GUEST_PLACES, and one goes on to name; last is in front of sun_payoff.
//   All go on by later_back.
// PRECONDITIONS: flags.side_long is "paws". Nobody of the crew has to be alive. Never in an older save.
// STATE WRITES: paws_one ("share" | "works" | "wild"), paws_name ("cable" | "crumb" | "berth"), paws_two ("open" | "cleared" | "yours"), paws_three ("cut" | "tin" |
//   "seal"), paws_end ("shared" | "berth" | "free"); small trust. The ship's numbers move in paws_three only (GUEST_NUMBERS).
// DEATH EXPOSURE: none. The cat can't die of any order, and no button says that it could.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive.
// CANON ADDED, true only in a run that has it: a gray cat with the tag of berth 212, one of the berths that nobody came for. Whose it was isn't told: Sela knows the
//   name, and keeps it. There were two cats all along. The berth is warm because the ship keeps them all warm, which reply_ready (src/scenes-118.js) explains.
// IMAGE: REUSE, images/cat.jpg and people-free plates. Wanted, after a yes: five pictures, /mnt/project-files/notes/new-characters/ship-and-cat/cat-pictures.md
// CHRONOLOGY: VC-04, VC-07, before the late crisis, and after it.
// ═════════════════════════════════════════════════════════════════

const PAWS_ANSWERS = { paws_one: ["share", "works", "wild"], paws_name: ["cable", "crumb", "berth"], paws_two: ["open", "cleared", "yours"], paws_three: ["cut", "tin", "seal"], paws_end: ["shared", "berth", "free"] };
Object.assign(GUEST_ANSWERS, PAWS_ANSWERS);
LATER_SCENES.paws_one = guestDue("paws", "first", f => !f.paws_one);
LATER_SCENES.paws_two = guestDue("paws", "second", f => !!f.paws_name && !f.paws_two);
LATER_SCENES.paws_three = guestDue("paws", "third", f => !!f.paws_name && !f.paws_three);
LATER_SCENES.paws_last = { due: id => guestHere("paws") && id === "sun_payoff" && !!state.flags.paws_three && !state.flags.paws_end };
GUEST_NUMBERS.paws_three = { by: "paws_three", cut: [-9, 8, 0], tin: [-4, 4, -6], seal: [5, -12, 0] };

const pawsMet = () => !!state.flags.paws_name;
const pawsCalled = () => ({ cable: "Cable", crumb: "Crumb", berth: "Two-Twelve" }[state.flags.paws_name] || "The cat");
// The ship counts whoever is warm: the living, and you.
function pawsCount() { const n = LIVING_CREW_KEYS.filter(isAlive).length; return ["ONE PERSON", "TWO PEOPLE", "THREE PEOPLE", "FOUR PEOPLE", "FIVE PEOPLE", "SIX PEOPLE", "SEVEN PEOPLE", "EIGHT PEOPLE", "NINE PEOPLE"][n]; }

// On everybody's sheet: "What do you make of the cat?"
const PAWS_WORDS = {
  lena: `"It has better teeth than any of you," said Lena. "It also bit me. I respected that."`,
  elias: `"It doesn't salute," said Elias. "It's on my bunk, mostly. I didn't put it there."`,
  mira: `"It sits on the key that I need," said Mira. "Whichever key that is. I've started to plan around it."`,
  tomas: `"I tell it about my day," said Brother Tomas. "It listens to all of it, and then it washes, and I find that I've nothing to add."`,
  amara: `"It's had the tops off all my seedlings, love," said Amara. "I shouted at it for ten minutes. Then I gave it my supper."`,
  jiro: `"It weighs four kilos," said Jiro. "It weighed three. I've got a graph. It's the only one aboard that goes up."`,
  sela: `"It waits for somebody," said Sela. "So do I. We do it together in the evenings."`,
  vess: `"It walked across the log," said Vess. "There's a page that just says GGGGGG. I've signed it, and I've left it in."`
};
GUEST_QUESTIONS.paws = { ask: "What do you make of the cat?", met: pawsMet, word: who => PAWS_WORDS[who] || "" };

// It walks through the big decisions.
const PAWS_LINES = {
  vault_sacrifice: name => `${name} has come in, and has sat down in the middle of it all. Nobody moves the cat.`,
  act3_reckoning_heading: name => `${name} is asleep on the chart, on top of the only number that you need.`,
  act3_crisis_declare: name => `${name} has gone under the galley stove, and won't come out. It knew before the alarm did.`,
  faction_split: name => `${name} goes round everybody's legs, on both sides of the room, and then round again.`,
  landfall_threshold: name => `There's something gray in the locker with the life jackets. ${name} isn't going to be left behind.`
};
GUEST_LINES.push(id => pawsMet() && PAWS_LINES[id] ? PAWS_LINES[id](pawsCalled()) : "");

GUEST_ENDINGS.push(() => !pawsMet() ? "" : {
  shared: `There are six cats, and every one of them belongs to somebody. ${pawsCalled()} belongs to nobody, and sleeps on all of you in turn.`,
  berth: `Berth 212 is full. There are six names on the card by the curtain, and the last four are in pencil, because people are still arguing.`,
  free: `There are six cats. Nobody looks after them. Everybody will tell you so, with a tin in one hand.`
}[state.flags.paws_end] || (state.flags.paws_three === "seal" ? `${pawsCalled()} still has some yellow foam in its tail. It sits with its back to you, but it sits next to you.` : `${pawsCalled()} has the warm place by the galley stove. There's a list of whose turn it is to be sat on.`));

registerScenes({

  // PRE: side_long "paws", in front of transmission | WRITES: paws_one | DEATH: none | IMAGE: images/cat.jpg (people-free)
  paws_one: {
    image: "images/cat.jpg",
    text: () => [
      `The air panel in the galley counts who's aboard, by how warm they are. This morning it has counted one too many.`,
      `Ship: ${pawsCount()}, AND ONE OTHER. THE OTHER IS FOUR KILOS. I THOUGHT THAT YOU KNEW.`,
      ...guestVoices({ mira: `Mira: I've seen that. It's a cable. It's been a cable every time.`, amara: `Amara: Something's been at the milk powder, love. I thought that it was you.` }, 1),
      `You take a lamp down to the stores that night, and you wait. A little after three, two eyes come out from behind the drums.`,
      `It's a cat. It's gray, and very thin, and it isn't afraid of you. The tag on its collar says BERTH 212. Nobody ever came for that berth.`,
      ...guestVoices({ elias: `Elias: I searched this ship. Twice. It must have watched me do it.`, lena: `Lena: It's half starved, and it's purring. I've had patients like that.`, tomas: `Tomas: It's been alone all this time, and we were only upstairs. I wish that it had said something.` }, 1),
      `It sits down on your boot. What do you tell the others?`
    ].join("\n\n"),
    get choices() {
      const trust = list => { const own = Object.fromEntries(Object.entries(list).filter(([who]) => isAlive(who))); return Object.keys(own).length ? { trust: own } : {}; };
      return [
        { text: "\"It's one of us.\" It eats when we eat.", next: "paws_name", ...trust({ amara: 3, elias: -2 }), flag: { paws_one: "share" }, remember: "Gave a stowaway cat a place at the table.",
          reply: [`You put down what's left on your own plate. It eats all of it, and then it eats the edge of the plate.`, `By breakfast it has a bowl, a blanket and a stool. ${isAlive("elias") ? `The stool was Elias's.` : `The stool was yours.`}`] },
        { text: "\"It can work.\" Something's been at the beans.", next: "paws_name", ...trust({ elias: 3, amara: -1 }), flag: { paws_one: "works" }, remember: "Put a stowaway cat on the night watch.",
          reply: [`${isAlive("elias") ? `Elias writes it into` : `You write it into`} the watch list: CAT, MIDNIGHT TO SIX.`, `Nothing touches the beans after that. You know how well it's doing, because every morning it leaves the proof on your pillow.`] },
        { text: "\"Leave it be.\" It's managed without us.", next: "paws_name", ...trust({ mira: 2, amara: -2 }), flag: { paws_one: "wild" }, remember: "Told everybody to leave a stowaway cat alone.",
          reply: [`It goes back behind the drums. You tell everybody that nobody's to feed it.`, `Nobody feeds it. You know that, because they've each told you so, without being asked. It puts on a kilo by the end of the month.`] }
      ];
    }
  },

  // PRE: paws_one | WRITES: paws_name | DEATH: none | IMAGE: images/cat.jpg
  paws_name: {
    image: "images/cat.jpg",
    text: () => [
      `By the evening nobody's doing any work. They're arguing about what it's called.`,
      ...guestVoices({ mira: `Mira: Cable. I've been calling it that for weeks. I was wrong about what it was. I wasn't wrong about the name.`, amara: `Amara: Crumb. Look at the size of it, love. That isn't a cat. That's what fell off one.`,
        sela: `Sela: It has Two-Twelve on its collar. Somebody gave it a place to sleep, and wrote it down. I would keep that.`, tomas: `Tomas: I expect it has a name already. I've tried eleven. It looked up at "Gerald," but I think that it had heard a noise.`, elias: `Elias: Cat.` }, 4),
      `The cat's asleep in the bread pan. What do you write on the list on the galley wall?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", liked = who => isAlive(who) ? { trust: { [who]: 2 } } : {};
      return [
        { text: "\"Cable.\" It gets behind everything.", next, ...liked("mira"), flag: { paws_name: "cable" },
          reply: [`You write CABLE on the list, between two people.`, `A week later somebody shouts that there's a loose cable in the engine room, and nobody gets up. That one was a cable.`] },
        { text: "\"Crumb.\" It'll come when it's called.", next, ...liked("amara"), flag: { paws_name: "crumb" },
          reply: [`You write CRUMB on the list, between two people.`, `It does come when it's called. It also comes when anybody opens a tin, so nobody can say for sure.`] },
        { text: "\"Two-Twelve.\" That's who it came with.", next, ...liked("sela"), flag: { paws_name: "berth" },
          reply: [`You write TWO-TWELVE on the list, between two people.`, isAlive("sela") ? `Sela reads the list for some time. Then she takes out a list of her own, and looks for the same number.` : `It goes quiet in the galley. It's the first time that anybody has put one of those numbers on the wall.`] }
      ];
    }
  },

  // PRE: paws_name | WRITES: paws_two | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg
  paws_two: {
    image: "images/berth_door_ajar.jpg",
    text: () => [
      `${pawsCalled()} goes somewhere at ten every night. ${{ share: `It finishes what's on its plate, and what's on yours, and then it leaves.`, works: `It's supposed to be on watch. It walks straight past the beans.`, wild: `It eats what nobody has put down for it, and then it leaves.` }[state.flags.paws_one] || `It eats, and then it leaves.`}`,
      `Tonight you follow it. It goes down the long row of berths, past all the curtains, to 212.`,
      `The bed's made. There's a hollow in the blanket, just the size of a cat. It's been coming here every night since the launch.`,
      `It's warmer in here than it is in the corridor. You can't think why. There's a card on the shelf: FEED AT SIX. NOT THE FISH ONE.`,
      isAlive("sela") ? `Sela: I know whose it is. I have told the name to the cat. I would sooner not tell it to you tonight.` : `There's no name on the card. Whoever wrote it thought that they'd be here to sign it.`,
      `It lies down in the hollow, with its face to the door. What do you do?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", last = LIVING_CREW_KEYS.filter(isAlive).sort((a, b) => state.trust[a] - state.trust[b])[0];
      return [
        { text: "Leave it there. Let it wait.", next, ...(isAlive("sela") ? { trust: { sela: 3 } } : {}), flag: { paws_two: "open" },
          reply: [`You leave the curtain open by the width of a cat.`, `Every night at ten it goes down the row, and you have to watch it go. Somebody always finds something to do near the stairs, until it comes back up.`] },
        { text: "Carry it up, with its blanket.", next, ...(isAlive("sela") ? { trust: { sela: -3 } } : {}), flag: { paws_two: "cleared" },
          reply: [`You put the blanket down behind the galley stove. After two nights it stays there. It gets fat, and it sits on everybody in turn.`, `The bed in 212 is bare now. ${isAlive("sela") ? `Sela goes down and makes it again, with a clean sheet, and doesn't say a word about it to you.` : `You pull the curtain across, and you don't go down that row again.`}`] },
        { text: "Lie down there with it.", next, ...(last ? { trust: { [last]: -2 } } : {}), flag: { paws_two: "yours" },
          reply: [`You lie down in your clothes, on somebody else's bed. It thinks about it for an hour. Then it gets up onto your chest.`, `You haven't slept like that since the launch. You sleep through two calls and the start of your own watch.${last ? ` ${crewFirstName(last)} took it for you, and would like you to know that.` : ``}`] }
      ];
    }
  },

  // PRE: paws_name | WRITES: paws_three | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg
  paws_three: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      const mira = isAlive("mira"), name = pawsCalled();
      return [
        `There's a leak on deck three, in the gap between the inside wall and the hull. ${mira ? `Mira's standing at the hole with the foam gun.` : `You're standing at the hole with the foam gun.`} Once the foam's in, it sets as hard as the deck.`,
        `Then something in the wall says something.`,
        mira ? `Mira: That's ${name}. It must have followed the draft in. I need to foam this now, or I'm going to lose the seam.` : `It's ${name}. It must have followed the draft in. If you don't foam this now, you're going to lose the seam.`,
        ...guestVoices({ elias: `Elias: I can have that wall open in two minutes. I can't have it shut again in two minutes.`, amara: `Amara: It'll come out for food. It always does. You'd only have to wait, love.`, jiro: `Jiro: It went in by itself. So there's another way out. I think so. I haven't measured it.` }, 2),
        `It says it again, further in. What do you do?`
      ].join("\n\n");
    },
    get choices() {
      const next = "later_back", name = pawsCalled(), mira = isAlive("mira");
      return [
        { text: "Cut the wall open. Get it out.", next, flag: { paws_three: "cut" }, remember: "Cut a wall of the ship open, to get the cat out.",
          reply: [`It takes two minutes to open, and most of the night to shut. ${name} walks out over your hands, and goes to see if there's any supper.`, `The seam gives before the foam's in, and deck three is never quite warm again. Everybody was there, in their socks, holding a lamp.`] },
        { text: "Open a tin, and wait.", next, flag: { paws_three: "tin" }, remember: "Held a leak open with a hand, and waited for the cat to come out.",
          reply: [`You hold the fish up to the hole. The air goes past it, and out. Nothing comes.`, `NOT THE FISH ONE, the card said. So you open the ham. You were keeping the ham.`, `${name} comes out backward, covered in dust, and eats all of it. Then the foam goes in.`] },
        { text: "Foam it. It found a way in.", next, flag: { paws_three: "seal" }, remember: "Sealed a leak with the cat still inside the wall.",
          reply: [`${mira ? `Mira looks at you, and then she does it.` : `You do it.`} The leak stops. So does the noise. Nobody comes to supper.`, `Four days later ${name} walks into the galley, with yellow foam all down its tail. It sits down with its back to you.`, `They all get up to feed it. Nobody says anything to you about it, and they go on not saying it for weeks.`] }
      ];
    }
  },

  // PRE: paws_three, in front of sun_payoff | WRITES: paws_end | DEATH: none | IMAGE: REUSE images/cat.jpg
  paws_last: {
    image: "images/cat.jpg",
    text: () => {
      const name = pawsCalled(), jiro = isAlive("jiro"), moved = state.flags.paws_two === "cleared";
      return [
        jiro ? `Jiro has kept a log of the cat, because something about it worried him. On Tuesday, at ten past two, ${name} was asleep in the galley. At ten past two it was also in the engine room.` : `The log doesn't add up. On Tuesday, at ten past two, ${name} was asleep in the galley. At ten past two it was also in the engine room.`,
        jiro ? `Jiro: I checked the clock. Then I checked the other clock. It was never in two places. There are two cats.` : `You check the clock. Then you check the other clock. It was never in two places. There are two cats.`,
        `Ship: ${pawsCount()}, AND SIX OTHERS. I TOOK THE SECOND ONE FOR THE BOILER. I HAVEN'T GOT A FORM FOR THE REST.`,
        moved ? `You all look behind the galley stove. ${name} is lying on the old blanket, and there's another one beside it, just as gray.` : `You all go down to berth 212. ${name} is lying in the hollow in the blanket, and there's another one beside it, just as gray.`,
        `And there are four more, with their eyes shut. You could hold all of them in two hands.`,
        ...guestVoices({ lena: `Lena: Six heartbeats. All of them fine. I counted three times, and not because I needed to.`, elias: `Elias: Nobody move. Nobody step back. I mean it.`, amara: `Amara: Oh, don't look at me. I'm not crying. I'm Irish.`, sela: `Sela: They were born here. They have never been anywhere else. To them this is not a ship.` }, 1),
        `One of them opens its mouth, and hardly anything comes out. Who looks after them?`
      ].join("\n\n");
    },
    get choices() {
      const next = "later_back", sela = isAlive("sela"), elias = isAlive("elias");
      return [
        { text: "\"One each.\" Whoever sleeps worst goes first.", next, flag: { paws_end: "shared" }, remember: "Gave the kittens to the ones who slept worst.",
          reply: [`You wait until they're old enough. Then you put the first one down outside ${elias ? `Elias's door, and knock, and go away. He opens it, and looks left, and looks right, and looks down.` : `the cabin with the light always on, and knock, and go away.`}`, `There are only four. For a week the ones who didn't get one are very polite to the ones who did.`] },
        { text: "\"They stay together.\" Berth 212 is theirs.", next, ...(sela ? { trust: { sela: 4 } } : {}), flag: { paws_end: "berth" }, remember: "Gave berth 212 to the cats.",
          reply: [sela ? `Sela takes out her list, and finds 212, and draws a line beside it. Not through it.` : `You take down the card that says NOT OCCUPIED.`, ...(sela ? [{ who: "sela", text: `Sela: That is one that somebody came for.` }] : []), `Nobody can sleep in that row any more, for the noise. It's the first noise that there has ever been in it.`] },
        { text: "\"Nobody does.\" They'll look after us.", next, flag: { paws_end: "free" }, remember: "Let the kittens have the run of the ship.",
          reply: [`Within a month they've been in the vents, the flour and the log. One of them has been in the soup.`, `There isn't a whole blanket left aboard. People walk about in the dark with one hand out, and don't shut doors without looking down.`] }
      ];
    }
  }
});
