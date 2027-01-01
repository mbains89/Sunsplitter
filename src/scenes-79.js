// Sunsplitter — scenes-79.js
// SUN-LONG-FALL-01 (L-066): what happens on the way back to Earth.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: turn_cost, turn_pass, turn_again, turn_who
// SPINE: turn_over goes to turn_cost, then turn_pass, then turn_again for one place the run has been to, then
//   turn_watch. turn_watch and its hour go to turn_who, then turn_light. A run that stopped nowhere skips turn_pass.
// PRECONDITIONS: the turn order, already past wayBackAhead() at turn_count. As in src/scenes-74.js, no order here can
//   leave The Way Back: hull is spent only where the order needs 24, and nothing writes survivors, embryos or a
//   cohesion loss.
// RULING KEPT: nothing here says what is left on Earth. Nobody answers from there, and nothing is seen but a blue dot.
// STATE WRITES: flags turn_cost ("room" | "stores" | "plate" | "ate" | "back" | "weighed" | "who" | "sorry" |
//   "beans"), turn_place (a key of TURN_AGAIN), turn_did ("first" | "second"), turn_first ("walk" | "sleep" | "knock");
//   declared hull, supplies and cohesion; small trust and affinity. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The two on the tug are not named.
// IMAGE: REUSE of people-free plates only. Wanted: a tender flying ahead of the ship toward a small blue dot.
// CHRONOLOGY: VC-11, after the stop. No number is given for the length of the way back.
// ═════════════════════════════════════════════════════════════════

// The places a run can meet again. `when` is what was done there; `sight` is one line on the board; each of the two
// answers has a reply and a line for the ending.
const TURN_AGAIN = {
  tug: {
    when: () => ["stripped", "answered"].includes(state.flags.tug),
    sight: () => state.flags.tug === "stripped" ? `the pad tug, dark` : `the pad tug, with its one lamp`, order: "Go by the tug.",
    image: "images/debris_field_2.jpg",
    text: () => `The tug has drifted, though not far. ${state.flags.tug === "stripped" ? `It's quite dark. You had the lamp's battery out of it, along with the rest. You find it on the plot, and then with a hand lamp.` : `The lamp on its nose is still going. It's slower than it was.`}

They're in their seats, side by side, with the blanket round them. They had been facing the way that you were going. Now that you've come at it from the other side, they're facing you.

Nobody has to say it. The first time, you were on your way somewhere. You had a reason.`,
    choices: [
      { text: "Bring them. They can come home with us.", effects: { cohesion: 4 }, trust: { elias: 4, amara: 6 },
        reply: `It takes a shift to do it properly. In the end you leave the blanket on, and bring them across together, because nobody can find where one of them stops. They go in thirty-one and thirty-two, in row C, on deck two. It's what they'd asked for.`,
        line: `The two from the tug are aboard, in thirty-one and thirty-two. The ship has stopped asking for them.` },
      { text: "Turn the seats, so that they're facing home.", effects: { cohesion: 3 }, trust: { sela: 6 },
        reply: `There are four bolts under each seat, and they've frozen. It takes three of you. When it's done they are both looking at a very small light, a little to the left of the window frame. You tuck the blanket in again.`,
        line: `Behind you, two people in a tug are looking at the same light that you are.` }
    ]
  },
  tender: {
    when: () => ["signed", "rourke"].includes(state.flags.tender),
    sight: `the fuel tender, a long way in front, going the same way`, order: "Catch up with the tender.",
    image: "images/debris_field_3.jpg",
    text: () => `"Good morning," says the tender.

You've come up on it from behind. It has been flying home ever since you emptied it, with its nose pointing at Earth, keeping to the speed limit.

"Returning to depot," it tells you. You ask it whether it has heard from the depot. It thinks about it. "The depot is expecting me," says the tender. "I have not been told that it isn't."

There isn't anything to say to that. You fly along beside it for a while. It dips its lamps, to let you past, and when you don't pass, it dips them again.`,
    choices: [
      { text: "Tuck in behind it. It knows the way.", effects: { integrity: 3 }, trust: { jiro: 4, mira: 3 },
        reply: `For nine days you have somebody to follow. The helm hardly has to be touched. At every change of watch the tender says good morning, and whoever is on says good morning back, whatever time it is.`,
        line: `You followed a fuel tender for part of the way home. It indicated before every turn.` },
      { text: "Ask it to take a delivery for us.", effects: { supplies: 3, cohesion: 2 },
        reply: `"What is the item?" says the tender. You tell it: one ship, used. It prints a docket. RECIPIENT, it says, and leaves a space, and it waits. In the end you put "To whom it may concern". It gives you a crate of dock rations for the journey, since you're now its responsibility.`,
        line: `On paper, the ship is a parcel. It's addressed to whom it may concern, and somebody has signed for it.` }
    ]
  },
  relay: {
    when: () => !!state.flags.relay,
    sight: `the mail buoy, not blinking`, order: "Go by the mail buoy.",
    image: "images/observation_bridge_alt_3.jpg",
    text: () => `The mail buoy has gone dark. Somebody puts a battery on it, and the lamp comes on. It still has the sorting slots, and the little printer.

${state.flags.relay === "left" && relayReaders().length ? `There are letters in the slots. Some of them have names on them that you know. You'd said that it was empty.

Nobody says a thing. They each take their own, and put it away, and somebody pats you on the arm on the way past, a good deal harder than they need to.

` : ``}It isn't only for receiving. You had all forgotten that. There's a slot on the other side that says OUTGOING. Whatever you put in that, it'll send ahead of you, down the beam, all in one second. It'll be there long before you are.

Hardly anyone has written a letter to Earth since the day you left. There's no way of telling if there's anyone to read one. The buoy says it can't confirm delivery. It says so on a small brass plate, and it has always said so.`,
    choices: [
      { text: "Everybody writes one. Send them all.", effects: { cohesion: 5 }, affinity: { sela: 3, amara: 3 },
        reply: `It takes two days. People ask each other how to spell things. Some of the letters are very long, and one just says "I'm on my way, don't lock the door." You hold the slot open, and feel each of them go past your fingers.`,
        line: `There are letters from this ship that got there before you did. The buoy couldn't confirm delivery.` },
      { text: "One letter, from the ship. When we'll be there, and how many for supper.", effects: { cohesion: 4 }, trust: { tomas: 4, elias: 3 },
        reply: () => `You write it standing up. It has the hour in it, as near as anybody can say, and it says ${knockAboard()} for supper. Somebody reads it over your shoulder and adds: "Please don't go to any trouble."`,
        line: `There's a letter ahead of you. It says how many you'll be for supper.` }
    ]
  },
  lighter: {
    when: () => ["signed", "shared", "emptied"].includes(state.flags.lighter),
    sight: `the white hospital ship`, order: "Go by the hospital lighter.",
    image: "images/lighter_outside.jpg",
    text: () => `WARD CLOSED, it says on the side, with all the crossed-out numbers above it. PLEASE KNOCK.

You knock. You let yourselves in. The beds are still made.

By the empty frame, where the lifeboat was, somebody had scratched the settings into the wall. One push, straight sunward, toward home. It was for one person, who was small, and who had all the biscuits.

You hold your own heading up against it. It's the same road. You've been on it since you turned round. You had never once thought of it as following anybody.`,
    choices: [
      { text: "Scratch it in underneath: \"We are right behind you.\"", effects: { cohesion: 5 }, trust: { tomas: 5, lena: 4 },
        reply: `You use the point of a screwdriver. You do the letters large, and quite far apart, for somebody who had only recently learned to read them. Then you each look at it, and nobody finds anything to change.`,
        line: `There was a small lifeboat on this road, a long time before you. You've kept an eye out for it all the way.` },
      { text: "Pack a kit out of what's left here. Slippers, blanket, the smallest gown.", effects: { supplies: 3, cohesion: 3 }, affinity: { lena: 5 },
        reply: `You put it by the hatch, where you could get at it quickly. Somebody asks what it's in aid of. "You never know," says somebody else. It's the first time in months that anyone has said that about something nice.`,
        line: `There's a bag packed beside the outer hatch, with a pair of very small slippers in it, in case you overtake somebody.` }
    ]
  },
  barge: {
    when: () => ["vault", "seed", "plate", "boots"].includes(state.flags.barge),
    sight: `the twin, coming up on the scope as you`, order: "Go by the twin's cargo section.",
    image: "images/debris_field_3.jpg",
    text: () => `The scope says that you are coming the other way, and about to run into yourself.

It's the twin, or what there is of it. It's got your paint and your stripe and your dent. It never went anywhere. Whatever happened to the front half, this half stayed exactly on the course that it was given.

You've done two things since then that it never did. You arrived nowhere, and you turned round.

The loading arm has filled its tanks again. It has enough for one more lift.`,
    choices: [
      { text: "One more crate. We're owed it.", effects: { supplies: 6 }, trust: { mira: 3, elias: 2 },
        reply: `It's dried fruit, and tea, and a case of proper soap. There were always going to be two ships' worth. You leave the netting tight behind you, out of respect.`,
        line: `The soap aboard comes from the ship that you would have been.` },
      { text: "Leave our passenger list there, as it is now.", effects: { cohesion: 5 }, trust: { sela: 4, amara: 4 },
        reply: () => `It's a much shorter list, and it has been written on. There are lines through names.${["sela", "vess"].some(isAlive) ? ` There's at least one at the bottom, in pencil, that was never on it.` : ``} You clip it up inside the loading door. It looks like the list of a ship that somebody has been living in.`,
        line: `The other ship has your passenger list now. It's the one with the crossings-out.` }
    ]
  },
  suite: {
    when: () => ["bath", "bar", "night"].includes(state.flags.suite),
    sight: `something pink`, order: "Go by the pink one.",
    image: "images/observation_bridge_alt_2.jpg",
    text: () => `JUST MARRIED, it says down the side. ${state.flags.suite === "bar" ? `There's one light on. You'd had the rest, and the linen, and the tank. The bed's still there, because it wouldn't go through the door.` : `All the lights are on. It has been out here the whole time, being ready for somebody.`}

The card is still on the pillow. You read it again. "Nobody ever uses the binoculars but there's a lovely view of home."

They're by the round window, on a stand, with a slot for a coin. Nobody noticed, the first time. You weren't looking that way.

There are quite a few people in the room, and all at once nobody is saying anything.`,
    choices: [
      { text: "Put a coin in. Look.", effects: { cohesion: 3 }, trust: { jiro: 3, elias: 3 },
        reply: `It's a dot. It's blue. It was always going to be blue, from here. You look until the coin runs out, and then you step back and hold the strap for whoever is next. Everybody has a turn. Nobody says that they saw anything more, and nobody asks.`,
        line: `Everybody aboard has had one coin's worth of looking. It was blue.` },
      { text: "Leave the cover on. We'll see it when we get there.", effects: { cohesion: 4 }, affinity: { sela: 3, lena: 3 },
        reply: `Somebody lets out a breath. You put the coin down on the window sill, for the next person. Then, since you're here, everybody sits down on the edge of the bed, and it goes round.`,
        line: `There's a pair of binoculars a long way behind you with a coin beside it. You decided to wait.` }
    ]
  },
  sail: {
    when: () => !!state.flags.sail,
    sight: `a sail with a 7 on it, half a mile across`, order: "Call the woman with the sail.",
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      const s = state.flags.sail;
      return `You come up on her from behind, over most of a week. Her set hasn't got any better. She can only hear you when you're on top of her, so you bring the ship in until you nearly are.

${s === "silent" ? `"Hello?" says your radio. "I had somebody on this channel a while ago. They didn't answer. It'll have been my set."

Everybody on the bridge looks at you.` : `"Is that you?" says the radio. "It is, isn't it? You were going the other way." There's a pause, and some rustling. "Did you forget something?"`}

She has been by herself for four years. She has a tin of something open, and you can hear the spoon.`;
    },
    choices: [
      { get text() { return state.flags.sail === "silent" ? "\"It wasn't your set. We're right behind you.\"" : "\"No. We're right behind you.\""; }, effects: { cohesion: 4 }, trust: { lena: 4, tomas: 3 },
        reply: `"Oh," she says. The spoon stops. "Well, I'll leave a light on, then." You keep alongside for nine days, and somebody talks to her in every one of them. It's about the weather, mostly, which she makes up. Then you drop back, and let her go on in front. It's still a race.`,
        line: `The woman with the sail knows that you're behind her. She said that she would leave a light on.` },
      { text: "\"How's the view?\"", effects: { cohesion: 3 }, affinity: { jiro: 4 },
        reply: `"I've got the sail in the way," she says. "It's the whole trouble with it. I can see everywhere that I've been." She eats something. "You could tell me," she says, "when you've got it." You say that you will. Then you drop back, and let her go on in front. It's still a race.`,
        line: `You promised the woman with the sail that you'd tell her what it looked like. She has the sail in the way.` }
    ]
  },
  customs: {
    when: () => ["signed", "all", "cargo", "passed"].includes(state.flags.customs),
    sight: () => state.flags.customs === "passed" ? `a red light, and two posts` : `a red light, and a barrier`, order: "Stop at the customs post.",
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const f = state.flags, sent = f.turn_stop === "vault";
      let t = `You come at it from the other side this time. There are two doors on this side as well.

W LCOME HOME, says the sign. PLE SE H VE YOUR B GS READY.${isAlive("amara") && f.customs !== "passed" ? `

SOIL, ELEVEN KILOS, it says, when Amara comes through. RETURNED. THANK YOU. "I'm not giving it back," says Amara. "I'm only bringing it."` : ``}`;
      if (["signed", "all"].includes(f.customs)) t += sent
        ? `\n\nIt has your form on file. It takes a long time over it.

YOU WERE GOING TO MEET THEM, says the sign.`
        : `\n\nIt has your form on file. 140,006 MINORS, says the sign. ACCOMPANIED. Then, because it is that kind of machine: DID THEY HAVE A NICE TIME?`;
      else t += `\n\nIt goes through the manifest. It has got to the end before you've put your bag down. PURPOSE OF VISIT? says the sign.`;
      if (f.customs === "passed") t += `\n\nThere are two posts, with nothing between them. You all know where the barrier is. It's holding up a shelf in the stores.`;
      return t;
    },
    choices: [
      { text: "Tell it the truth. It's only a sign.", effects: { cohesion: 4 }, trust: { elias: 4, mira: 3 },
        reply: () => ["signed", "all"].includes(state.flags.customs) && state.flags.turn_stop === "vault" ? `You say that they've gone on without you. You say that you unbolted them, and why. The sign thinks about it, with a third of its bulbs out. THEN SOMEBODY SHOULD WRITE TO THEM, it says. It gives you a stamp.`
          : `You tell it all of it, with your hands flat on the table. It takes a quarter of an hour. It isn't a very clever sign. NOTHING TO PAY, it says in the end${state.flags.customs === "passed" ? `. Somebody has gone back for the barrier. You put it where it was, so that it can be raised` : `, and the barrier goes up`}.`,
        line: `You have been back through customs. There was nothing to pay.` },
      { text: "\"Residents.\"", effects: { cohesion: 5 }, affinity: { amara: 3, tomas: 3 },
        reply: `The light goes from red to green. It takes you all a moment to see that it's for you. RESIDENTS THIS WAY, says the sign. NO NEED TO QUEUE. You queue anyway. Nobody wants to be the first one through.`,
        line: `You came back through the lane for residents. The light was green.` }
    ]
  },
  knock: {
    when: () => !!state.flags.knock,
    sight: `a small black box with one door in it`, order: "Go by the door.",
    image: "images/abandoned_sealed.jpg",
    text: () => `${state.flags.knock === "open" ? `The door's still open. The lamp's still on in there.

There's another lamp next to it.

It's an old one, of a kind that nobody aboard has ever seen, with a glass chimney. It's lit too. Somebody has set it down very neatly beside the first, so that the two of them are touching.`
      : state.flags.knock === "stores" ? `You had cut the weld, and left the door swinging. It isn't swinging now. It has been pulled to, and there's a strip of new weld all the way round it.

It's on the inside.` : `The weld is still good. The writing is still on the door: NO. WE ASKED IT TWICE. Underneath that there's another line, in a different hand, that wasn't there before.

It says: SORRY FOR THE NOISE.`}

Everybody has a look at it. Then everybody has a look at how far away it is from the ship, and how many of you there are.`,
    choices: [
      { text: "Knock. Three, and then one.", effects: { cohesion: 3 },
        reply: () => `You wait. You can hear yourself breathing. Then it comes, through the glove. It knocks ${knockAboard()} times, and stops. ${state.flags.knock === "left" ? `That's one for each of you.` : `It doesn't add one for itself.`} You don't know why that should make you feel as though it had shut the gate behind you and waved.`,
        line: () => state.flags.knock === "left" ? `The door knocked back. It had the number right.` : `The door knocked back, the second time. It had the number right. It didn't count itself.` },
      { text: "Leave it something, and go.", effects: { cohesion: 3 }, trust: { sela: 4 },
        reply: `Nobody can think what. In the end you leave a tin of peaches and a spoon. It seems only polite. When you look back there's nothing there but the box, and as you say so to each other you all find that you aren't sure about the tin.`,
        line: `You left a tin of peaches and a spoon outside that door. When you looked back, you couldn't see the tin.` }
    ]
  },
  hive: {
    when: () => ["honey", "told", "passed"].includes(state.flags.hive),
    sight: `the shed with a roof on it, still warm`, order: "Go by the beehives.",
    image: "images/hydroponics.jpg",
    text: () => state.flags.hive === "passed" ? `You'd only ever seen it from outside. You had the panels off its roof, and you were quiet about it. This time you go in.

There's a wall of hives with glass sides. In the last one there's a ball of bees about as big as an orange. It's thirty-four degrees. The ones at the edge are shivering, to keep the rest of them warm, and every so often one lets go, and pushes in, and another takes its place.

They have kept themselves alive on next to nothing, for all this time, in a shed, for no reason that anybody could have given them.`
      : `It's thirty-four degrees inside. They're still at it.

There are fewer of them. The ball is about the size of an orange. The ones at the edge are shivering, and one lets go, and pushes in, and another takes its place. They haven't lost any of the drill.

${state.flags.hive === "told" ? `You had told them that there wasn't anyone in the house anymore, and that they weren't to wait. They don't seem to have thought much of that.` : `They have kept themselves alive on next to nothing, for all this time, in a shed, for no reason that anybody could have given them.`}`,
    choices: [
      { text: "Take them with us. They know what gardens are.", effects: { cohesion: 5 }, affinity: { amara: 6 }, trust: { tomas: 4 },
        reply: `Somebody carries them across inside their own coat, against the skin, and doesn't get stung. You knock on the frame when it's up. You tell them that you're going back. You could swear that they'd been expecting it.`,
        line: `There are bees aboard, about an orange's worth. They've been told where you're going.` },
      { text: "Feed them. All the sugar we've got.", requires: { supplies: { min: 3 } }, effects: { supplies: -3, cohesion: 5 }, trust: { sela: 4, amara: 4 },
        reply: `You stand there in a row, with teaspoons. They come out a few at a time, and drink, and go back in to tell the others. By the time you leave, the hum is loud enough to hear from the door. PLEASE DO NOT SLAM, it says. You don't.`,
        line: `Nobody aboard has sugar in their tea. You all know where it went.` }
    ]
  },
  diner: {
    when: () => ["open", "truth"].includes(state.flags.diner_end),
    sight: `a yellow window, still lit`, order: "Stop at the diner.",
    image: "images/diner_counter.jpg",
    text: () => `The lamp over the hatch is on, and so is the one over the counter.

"There you are, hon," it says. It has the cups out on the counter already. It fills them without being asked, and it remembers who had sugar.

The little book is by the till. It has forty-one names in it, with the time that they went out, and a space after each. Under those it has put you. It has written down every one of you, from the last time, with the hour that you left.

"I'll sign you in," says the arm. It has the pencil ready. It's trying not to make anything of it. "That's how it works. If you've signed out, then I leave the light on, and you sign in again. It's never come up."`,
    choices: [
      { text: "Sign in. All of you, one at a time.", effects: { cohesion: 6 }, trust: { elias: 4 },
        reply: () => `It reads each name back as it fills in the space. "In," it says. "In. In." It gets to ${knockAboard()}, and turns the pencil over, and looks at the book for a long time. "Well," says the arm. "That's how you do it." It has to wipe the counter twice.`,
        line: `There's a diner with a light on that has you down in its book as in.` },
      { text: "Ask if it wants to come.", effects: { cohesion: 5 }, affinity: { mira: 4, vess: 3 },
        reply: `The cloth stops. "I'd have to close," it says. You can see it think about that. "No, hon. But you ask me again on your way back." It fills a flask for you, and screws the lid down hard. The label on it says "Return to counter".`,
        line: `There's a flask on the bridge that has to go back to a diner. You've been told to ask again.` }
    ]
  },
  probe: {
    when: () => ["company", "names", "battery"].includes(state.flags.probe),
    sight: `the old probe, still talking`, order: "Go by the old probe.",
    image: "images/observation_reckon_3.jpg",
    text: () => `PAGE 126,488, says the probe. ALL SYSTEMS WORKING. PLEASE ACKNOWLEDGE.

You're going the other way this time. For a hundred and thirty years everything it sent went back along this road, and now so are you. In a few hours you'll be farther along it than its voice is good for.

Whoever has the headphones has taken them off and is holding them in their lap.

"Somebody ought to tell it," they say. "It'll think that it's something it said."`,
    choices: [
      { text: "\"We're going back in, to take your calls from there.\"", effects: { cohesion: 5 }, trust: { jiro: 5 },
        reply: `It's quiet for three seconds, which is as long as it has ever needed. THANK YOU, it says. There's nothing in the codebook for that. Someone had to have put it in, a hundred and thirty years ago, on their last day, in case. PAGE 126,489.`,
        line: `If there's still a room with a chair in it and a dish on the roof, you've promised to sit there every nine hours.` },
      { text: "Send it on with a message. Whoever finds it can have that, too.", effects: { cohesion: 4 }, affinity: { sela: 3, vess: 3 },
        reply: `Everybody has an opinion about what it should be, for most of a day. In the end it's: "We went a long way out and we came back to see. If you're reading this, come in. It's open." The probe stores it under TEMPERATURE.`,
        line: `The first thing that people ever sent out this far is carrying a note from you. It says that it's open.` }
    ]
  },
  mirror: {
    when: () => ["lit", "hull", "home"].includes(state.flags.mirror),
    sight: `the mirror, turned a little away`, order: "Go by the mirror.",
    image: "images/ship_exterior_2.jpg",
    text: () => `${state.flags.mirror === "home" ? `You have to go past it first. It's still facing home, as you left it. ` : ``}There she is again, four seconds late.

She looks worse. She's shorter than she was. ${{ frame: `There's a door missing that you all remember losing.`, vault: `There's a gap in the middle of her, where the vault was.` }[state.flags.turn_stop] || `There are patches on her that you can't remember putting there.`} She's got a lamp in every window that has a person behind it, and there aren't as many as there might be.

But she's facing the other way. You hadn't thought about how that would look. The last time, you saw something that had got away. Now it's a ship with her sleeves rolled up.

"She's got her nose down," somebody says. "Like a dog."`,
    choices: [
      { text: "Tilt it as we go by. Let it light the road in front of us.", effects: { integrity: 2, cohesion: 3 }, trust: { mira: 4, jiro: 3 },
        reply: `One corner, one push. It swings after you, slowly, like somebody holding a lamp up at a gate. It isn't much use to anybody. For eleven days there's a pale round light on the dark ahead of you, about the size of a field.`,
        line: `For the first eleven days somebody had left a light on behind you. It was you.` },
      { text: "Everybody to a window. We'll wave ourselves off.", effects: { cohesion: 5 },
        reply: `You wave. Four seconds go by. Then there they all are, small and dark, with their arms up, not quite together. You keep it going for much too long, because you have to wait to see yourselves stop.`,
        line: `The last people that you saw out there were yourselves. You were waving.` }
    ]
  }
};
// A place met again has its own line, so what the endings say about having left it behind stays out.
const turnMet = key => !!state.flags.turn_did && state.flags.turn_place === key;
const turnPlaces = () => Object.keys(TURN_AGAIN).filter(key => TURN_AGAIN[key].when());

// The Way Back. Text only.
function longFallLines() {
  const f = state.flags, lines = [];
  const cost = { room: `Everybody still sleeps in the common room. There are plenty of cabins that hold air.`, stores: `There's nothing in the cold store but the cold. You gave it the air's place and came through on tins.`, plate: `The galley table is a patch on the aft bulkhead now. You can still read the rings from the cups.`,
    ate: `Somebody aboard went short for a month so that you wouldn't. You ate it. You've never found out who it was.`, back: `There was a bowl that went up and down the corridor for a month, and nobody would admit to it.`, weighed: `Your portion was weighed in front of everyone for a month. It had been your idea.`,
    who: `The vault has a recording aboard. It tells them who you all were, and it's mostly right.`, sorry: `The vault has a recording aboard. It says that you're sorry, and that it wasn't anything they did.`, beans: `The vault has a recording aboard. It tells them how to plant beans, and it goes on for some time.` }[f.turn_cost];
  if (cost) lines.push(cost);
  const place = TURN_AGAIN[f.turn_place], did = place && place.choices[f.turn_did === "second" ? 1 : 0], said = value => typeof value === "function" ? value() : value;
  if (did && f.turn_did) lines.push(said(did.line));
  const first = { walk: `You've told them that you'll walk until somebody stops you. There are several offers to come along.`, sleep: `You've told them that you'll sleep with a window open. People have started to describe windows to you.`, knock: `You've told them that you'll knock on the first door you see. You've been thinking about what to say.` }[f.turn_first];
  if (first) lines.push(first);
  return lines.join(" ");
}

const TURN_FIRST = {
  lena: `"Sit in a waiting room," says Lena at once. "With a bad magazine. And have somebody come out and call my name."`,
  elias: `"Lock a door," says Elias. "From the outside. Then walk off."`,
  mira: `"Put something down," says Mira. "And have it stay there, for a reason that I didn't build."`,
  tomas: `"Hang my coat up," says Tomas. "On a hook. In a hall."`,
  amara: `"My own front door," says Amara. "It's green. You've to lift it, and lean."`,
  jiro: `"Return a library book," says Jiro. "And ask them, politely, about the fine."`,
  sela: `"Be wrong about the color," says Sela.`,
  vess: `"Get rained on," says Vess. "I've read about it. Is there anything you have to do, or do you just stand there?"`
};

registerScenes({

  // PRE: turn_over, answered | WRITES: turn_cost by choice; declared hull, supplies and cohesion | DEATH: none
  // Three versions, by what the stop was paid for with. IMAGE: REUSE of people-free plates
  turn_cost: {
    get image() { return { frame: "images/corridor_variant_2.jpg", stores: "images/corridor_variant_3.jpg" }[state.flags.turn_stop] || "images/observation_bridge_alt_2.jpg"; },
    text: () => {
      const f = state.flags;
      if (f.turn_stop === "frame") {
        let t = `The frame paid for the stop, and it hasn't finished paying.

It starts with a draft. Somebody notices that a sock on the line in row B is leaning. By the evening you've found the place. The aft bulkhead has a crack in it as long as your arm, and it's getting to be as long as your leg, and everything behind it is where people sleep.`;
        t += isAlive("mira") ? `\n\n"I can hold one side of that wall," Mira says. "The side with the beds on, or the side with the food on. I can't do both, and I can't do it with nothing." She looks around the galley. "That's quite a good table," she says slowly.` : `\n\nThere's enough patch to hold one side of that wall. It can be the side with the beds on, or the side with the food on. Or you could find something else to patch it with. Everybody looks at the galley table.`;
        return t;
      }
      if (f.turn_stop === "stores") return `The stores paid for the stop. It means that there's one good meal a day, and it's small.

In the second week you find a bowl outside your cabin door. It has a lid on it. It's about a quarter of somebody's supper.

It's there again the next night. You ask, and nobody knows anything about it. ${isAlive("elias") ? `Elias says that he hasn't seen anyone. He says it too quickly, and he's supposed to be on watch.` : `They're all very bad at not knowing.`} You start to look at people's wrists.

It isn't the same person every night. You work that out from the way the lid's been put on.`;
      return `You cut the vault loose, and it's been gone for weeks, and it still calls in.

Nobody had thought about that. It has a small transmitter of its own. On the hour, every hour, it says ALL WELL, and gives the temperature. It says it to you, because you're who it was told to say it to. You're getting farther apart all the time. It's very faint now.

${isAlive("sela") ? `Sela has stopped sleeping at the hour. She waits for it, and then she says "Good," and lies down again.` : `People have got into the way of stopping on the hour, wherever they are, with whatever is in their hands.`}

${isAlive("vess") ? `"Two more days," says Vess, "and it'll be under the noise. After that it'll still be saying it. We just won't get it." She has turned the chair round for you. "It can hear us a bit longer than we can hear it. You could put something on it. For when they wake up."` : `In two days it will be under the noise. It will go on saying it. You just won't hear. It can hear you for a little longer than you can hear it. You could put something on it, for when they wake up.`}`;
    },
    get choices() {
      const f = state.flags;
      if (f.turn_stop === "frame") return [
        { text: "Hold the food. Everybody can sleep in the common room.", next: "turn_pass", effects: { cohesion: 4 }, flag: { turn_cost: "room" },
          reply: `You drag the mattresses in before the hatch is closed for good. The first night, nobody can sleep for listening to other people not sleeping. By the end of the week there's a place that everybody goes to, and it has a dent in it.` },
        { text: "Hold the beds. Let the cold store go.", next: "turn_pass", requires: { supplies: { min: 5 } }, effects: { supplies: -5 }, flag: { turn_cost: "stores" }, trust: { lena: 3, tomas: -2 },
          reply: `You get out what you can carry in the time. The rest goes with a sort of sigh. For a while there's a line of frozen peas alongside, keeping pace with you, very green in the running lights.` },
        { text: "Unbolt the galley table. Weld it over the crack.", next: "turn_pass", requires: { integrity: { min: 24 } }, effects: { integrity: -2, cohesion: 2 }, flag: { turn_cost: "plate" }, trust: { mira: 5 },
          reply: `It fits, near enough. It has rings on it from every cup that anybody has put down since the pad. After that you all eat standing up, or on the floor, or walking about with a spoon, and it's surprising who turns out to talk when there isn't a table.` }
      ];
      if (f.turn_stop === "stores") return [
        { text: "Eat it. Wash the bowl. Put it back outside the door.", next: "turn_pass", effects: { cohesion: 3 }, flag: { turn_cost: "ate" },
          reply: `You sit on your bunk and eat it all, because somebody meant you to. In the morning the bowl is gone. You never say thank you to anyone in particular. You say it to all of them, about other things, rather more than you need to.` },
        { text: "Put it outside somebody else's.", next: "turn_pass", effects: { cohesion: 5 }, flag: { turn_cost: "back" }, lean: { living: 1 },
          reply: `You pick a door. The next night the same bowl's outside your own again, and it has something else in it as well. It goes on for a month. By the end of it nobody knows whose bowl it was, or who has eaten what, and it's always full.` },
        { text: "Bring the scales to the table. Weigh mine in front of everybody.", next: "turn_pass", effects: { cohesion: 3 }, flag: { turn_cost: "weighed" }, trust: { elias: 5, mira: 4 },
          reply: `You put the bowl on the scale beside the others, and it's the same, to the gram. "That's what I get," you say, "and it's what I've had." Nobody leaves any more bowls. The next day, somebody has added a spoonful to the pot for all of you, out of a tin that they'd been saving.` }
      ];
      return [
        { text: "Tell them who we were.", next: "turn_pass", effects: { cohesion: 4 }, flag: { turn_cost: "who" }, trust: { sela: 4 },
          reply: `It's supposed to be ten minutes. It takes all night. Everybody wants to put somebody in. You do the dead first, and then the living, and people argue with what's said about them. Right at the end a voice says that somebody should mention the beans.` },
        { text: "Tell them that we're sorry. It wasn't anything they did.", next: "turn_pass", effects: { cohesion: 3 }, flag: { turn_cost: "sorry" }, trust: { elias: 4, lena: 4 },
          reply: `You say it by yourself, with the hatch shut. It isn't long. You find that you've used the voice that you'd use to somebody small. On the hour the vault answers. ALL WELL, it says.` },
        { text: "Tell them how to plant beans.", next: "turn_pass", effects: { cohesion: 5 }, flag: { turn_cost: "beans" }, affinity: { amara: 5, tomas: 5 }, lean: { future: 1 },
          reply: `An inch down, and a hand apart. Don't drown them. Talk to them if you feel like it, because it does no harm. ${isAlive("amara") || isAlive("tomas") ? `It gets quite technical. There's a disagreement on the recording about canes, and nobody has cut it out.` : `You read it out of the manual, and then you put the manual down, and say what you've actually seen.`} On the hour the vault says ALL WELL, and you all choose to take it as an answer.` }
      ];
    }
  },

  // PRE: turn_cost | WRITES: turn_place by choice | DEATH: none | IMAGE: REUSE images/observation_reckon_3.jpg (people-free)
  turn_pass: {
    image: "images/observation_reckon_3.jpg",
    onEnter: () => { if (!turnPlaces().length) return "turn_watch"; },
    text: () => {
      const seen = turnPlaces().map(key => TURN_AGAIN[key].sight).map(sight => typeof sight === "function" ? sight() : sight);
      let t = `You're on the same road. You hadn't thought about what that would mean.

The things that you met on the way out are still where you left them, more or less, or they're wandering along at their own speed. One evening the first of them comes up on the board. Then people start to come to the bridge after supper to see what's next, as you would on a train, near home.

There's ${seen.length > 1 ? `${seen.slice(0, -1).join("; ")}; and ${seen[seen.length - 1]}` : seen[0]}.`;
      t += isAlive("jiro") ? `\n\n${seen.length > 1 ? `"I can bring us close to one," says Jiro. "The rest you'll have to wave at."` : `"I can bring us close," says Jiro. "Or you can wave."`}` : `\n\n${seen.length > 1 ? `You can bring the ship close to one of them. The rest you'll have to wave at.` : `You can bring the ship close, or you can wave.`}`;
      return t;
    },
    get choices() {
      const opts = turnPlaces().map(key => ({ text: TURN_AGAIN[key].order, next: "turn_again", flag: { turn_place: key } }));
      opts.push({ text: opts.length > 1 ? "Don't stop. Wave at all of them." : "Don't stop. Wave as we go by.", next: "turn_watch", effects: { integrity: 1 },
        reply: opts.length < 2 ? `Every light aboard goes on and off, twice, as it goes by. Nobody can remember who began it.` : `Every light aboard goes on and off, twice, each time that something goes by. Nobody can remember who began it.` });
      return opts;
    }
  },

  // PRE: turn_pass, a place chosen | WRITES: turn_did by choice; declared supplies, hull and cohesion | DEATH: none
  // IMAGE: REUSE of people-free plates, by place
  turn_again: {
    get image() { return (TURN_AGAIN[state.flags.turn_place] || {}).image || "images/observation_reckon_3.jpg"; },
    onEnter: () => { if (!turnPlaces().includes(state.flags.turn_place)) return "turn_watch"; },
    text: () => TURN_AGAIN[state.flags.turn_place] ? TURN_AGAIN[state.flags.turn_place].text() : `It goes by, a long way off.`,
    get choices() {
      const place = TURN_AGAIN[state.flags.turn_place];
      if (!place) return [{ text: "Go on.", next: "turn_watch" }];
      return place.choices.map(({ line, reply, ...c }, i) => ({ ...c, next: "turn_watch", flag: { turn_did: i ? "second" : "first" }, reply: typeof reply === "function" ? reply() : reply }));
    }
  },

  // PRE: turn_watch or its hour | WRITES: turn_first by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/time_pass.jpg (people-free)
  turn_who: {
    image: "images/time_pass.jpg",
    text: () => {
      const lines = Object.keys(TURN_FIRST).filter(isAlive).map(who => TURN_FIRST[who]);
      return `Somebody starts it, late one evening, when the dishes are done. What will you do first?

There are rules. Nobody made them, and everybody knows them by the second night. You aren't allowed to say "if". You aren't allowed to say "supposing". You have to say it as though it were a Tuesday, and you had your coat on.

${lines.join("\n\n")}

It goes round the room. When it comes to you, it stops.

"Come on," somebody says. "First thing."`;
    },
    choices: [
      { text: "\"Walk. In a straight line, until somebody stops me.\"", next: "turn_light", effects: { cohesion: 2 }, flag: { turn_first: "walk" },
        reply: `There's a silence, while everybody thinks about a straight line that's longer than the ship. "How far would you get, do you think?" says somebody. Nobody aboard has a guess. It's a wonderful thing not to know.` },
      { text: "\"Sleep. With the window open.\"", next: "turn_light", effects: { cohesion: 2 }, flag: { turn_first: "sleep" },
        reply: `People groan out loud. A window. Somebody asks what you'd hear, and you say a car, a long way off, and then a dog. They make you do the dog again.` },
      { text: "\"Knock on the first door I come to.\"", next: "turn_light", effects: { cohesion: 2 }, flag: { turn_first: "knock" },
        reply: `"And say what?" You hadn't thought that far. They all help. It goes on until two in the morning, and in the end there's a vote, and what you're going to say is: "Sorry. Is it a bad time?"` }
    ]
  }
});
