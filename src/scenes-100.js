// Sunsplitter — scenes-100.js
// SUN-PLACES-BACK-01 (L-068): a place that you stopped at isn't done with you. Late in the run, one of them comes back.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: place_back
// SPINE: an owed scene of laterHandoff (src/scenes-77.js), in the quiet after the crises, so every answer goes to
//   later_back. It takes the slot of the other owed scenes and never adds to them: a run that has already had one from a
//   branch (the tug, Dawnbreak, somebody left behind) does not get this one too.
// PRECONDITIONS: a stop on the course map, with what was done there in PLACES_BACK[key].when.
// STATE WRITES: flags place_back (a key of PLACES_BACK) and place_did ("first" | "second"); declared supplies, integrity
//   and cohesion; small trust and affinity. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The woman with the sail is heard, and
//   lives. Nobody else is out there: the rest are machines, recordings and things.
// CANON: nothing here says what is on Earth, who made the twin ship's last entries, or what knocks.
// IMAGE: REUSE of people-free plates only. Wanted: one teaspoon on the sill of an outer hatch.
// CHRONOLOGY: VC-10, after the last crisis.
// ═════════════════════════════════════════════════════════════════

const PLACES_BACK = {
  tender: {
    when: () => ["signed", "rourke", "cut"].includes(state.flags.tender), image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      const cut = state.flags.tender === "cut";
      return `There's a message on the dock channel. It's marked URGENT, and it has been trying to reach you for eleven days.

"Good morning," it says. "You recently received a delivery. How did we do?"

You're to press a number from one to five. ${cut ? `There's a pause, where somebody once recorded a smile. "Our records show that the driver has not returned," it goes on. "If anything went wrong with your delivery, we would like to put it right."` : `"The driver's name was TENDER NINE," it goes on. "It has been with us for sixteen years, and this will be its first review."`}

It'll wait for as long as you like. It plays you a tune.${isAlive("elias") ? `\n\n"Somebody answer it," says Elias. "I've had that tune since Tuesday."` : ``}`;
    },
    choices: [
      { text: "Five.", effects: { supplies: 4, cohesion: 2 },
        reply: () => state.flags.tender === "cut" ? `"Thank you," it says. "The driver will be so pleased." You put the handset down very quietly. There's a voucher. It's for a drum of water, and it says where they left it, and it's there.`
          : `"Thank you," it says. "The driver will be so pleased." You find that you're smiling at a wall. There's a voucher. It's for a drum of water, and it says where they left it, and it's there.` },
      { text: "Stay on the line. Tell it everything.", effects: { cohesion: 5 },
        reply: `"I'm sorry to hear that," says the voice, at every place where you stop for breath. It says it at the right moment each time. Other people start to come in, and wait for a turn. By the end of the shift there's a queue, and everyone aboard has made a complaint.` }
    ]
  },
  relay: {
    when: () => !!state.flags.relay, image: "images/observation_bridge_alt_3.jpg",
    text: () => `The mail buoy has sent something on. It must have been the last thing it did before the lamp went. It says REDIRECTED on it, four times, in four different kinds of stamp.

It was posted on the day after you left. It isn't to anybody by name. It's to THE SHIP.

"You went off in such a hurry," it says. "I'm on the pad crew, you won't know me. You left the kettle on in the ready room. I've turned it off. There were some jackets. I've hung them up. Somebody had half a sandwich. I'm sorry, I ate it, it was a long day. I've swept up a bit.

"I expect it seems silly, but I didn't like to think of you worrying about the kettle."

There isn't a name on it.${isAlive("mira") ? `\n\n"I was," says Mira, after a while. "I was worrying about the kettle."` : `\n\nThere turns out to be somebody aboard who had been worrying about the kettle.`}`,
    choices: [
      { text: "Read it out at supper.", effects: { cohesion: 6 },
        reply: `Nobody owns up to the sandwich until the plates are being cleared. Then somebody tells their plate. "It was egg. I hope it was all right." After that it's a rule aboard that whoever is last out of a room turns off the kettle, and says so.` },
      { text: "Write back. \"Thank you. It wasn't silly.\"", effects: { cohesion: 4 }, affinity: { sela: 3 }, trust: { elias: 3 },
        reply: `You send it by the same road that it came by. It'll be stamped four times, and it'll be very late. You can't put a name on it, so you put THE PAD CREW, and then, because it looks a bit bare, you put TURN LEFT AT THE JACKETS.` }
    ]
  },
  lighter: {
    when: () => ["signed", "shared", "emptied"].includes(state.flags.lighter), image: "images/medbay_dim_empty.jpg",
    text: () => `Somebody has gone to the medbay for something for a headache, and they've come back with the bottle and a strange look on their face.

It's one from the hospital lighter. There's a second label under the first one. You'd have to peel it to see. It's in the nurse's hand, the same as the red numbers.

DON'T SAVE IT, it says. THEY ALL TRY TO SAVE IT.

They've looked at the others. It's on every one.${isAlive("lena") ? `\n\nLena turns the bottle over a few times. "I've been doing exactly that," she says. "I've eleven people's worth of being brave written down in that book." It isn't eleven people. She has counted some of you twice.` : `\n\nThere's a list on the locker of who has asked for something, and been told to see how it goes. Everyone aboard is on it.`}`,
    choices: [
      { text: "Open the locker. Everybody, tonight, whatever it is.", effects: { cohesion: 6 }, trust: { lena: 5 },
        reply: `It's a bad back, and a shoulder, and a burn that somebody had been calling a scratch. It's a knee from before the pad. It takes less than you'd think. In the night you go down the row, and nobody is lying carefully. They're just lying there.` },
      { text: "Half. We don't know what's coming.", effects: { supplies: 3, cohesion: 3 }, trust: { mira: 3 },
        reply: `You stick the label back down on the ones that you keep. Within the week someone has peeled it off again, on every bottle. It isn't the same person each time. You leave it, in the end. It's perfectly good advice.` }
    ]
  },
  barge: {
    when: () => ["vault", "seed", "plate", "boots"].includes(state.flags.barge), image: "images/art_r2_vault_racks.jpg",
    text: () => `There was a false bottom in the crate from the twin. It's where the shippers put the paperwork.

It's a cargo log. It was meant to copy itself from the bridge, every hour, in case they ever lost the front of the ship. So it's their bridge log too, up to the hour when they lost the front of the ship. Nobody had ever come back here to read it. The hold wasn't to be opened until they arrived.

They had the same first morning as you. It has the same alarms, at the same minutes. Somebody sat in a chair like yours and gave the same orders. You go down it with your finger. It's the same. It's the same. It's the same.

On the eighth day it's different.

You've got your thumb over the line.${isAlive("jiro") ? `\n\n"I should like to know," says Jiro. "I should also like not to. I'm afraid that they are about equal."` : isAlive("sela") ? `\n\n"It will be a very small thing," says Sela. "I think that is why you have your thumb on it."` : ``}`,
    choices: [
      { text: "Read it.", effects: { integrity: 5 }, trust: { mira: 4, jiro: 4 },
        reply: `It's nothing. Somebody was tired, and put off looking at a seal until the morning. You read it three times. Then you get up, and you go and look at all of yours, in your socks, with a lamp, at two in the morning, and there's one.` },
      { text: "Close it. They're not a lesson.", effects: { cohesion: 5 }, trust: { tomas: 4, sela: 4 },
        reply: `You put it on the shelf in the common room, beside your own, with the spines level. People touch them on the way past, both at once, with two fingers. Nobody ever asks you what it said, and you like all of them for it.` }
    ]
  },
  suite: {
    when: () => ["bath", "bar", "night"].includes(state.flags.suite), image: "images/corridor_variant_3.jpg",
    text: () => `"Good morning! It's seven o'clock, and it's your special day."

You're on your feet with your boots in your hand before you know that you're awake. There's nobody there. It's the intercom.

It's a wake-up call. It came with the room. It's Jo's voice, the one who made the bed, and it has been following you since you left that pink ship, and it has finally worked out your address.

It does it the next day as well. It isn't a recording of the same thing. She must have done one for every day of the season, by herself, in an afternoon, and by the third week she'd plainly got bored. "Good morning," she says. "It's seven o'clock. I've got a cold."

On Thursday it's: "Good morning. It's seven. I've met someone, actually."`,
    choices: [
      { text: "Put it on every speaker.", effects: { cohesion: 6 },
        reply: `Nobody's late for breakfast any more. They stand about with their cups and look up. On the sixth day she doesn't mention him, and nobody can eat. On the seventh she says, "Good morning! Sorry about yesterday. It's fine," and somebody actually cheers.` },
      { text: "Keep it to yourself.", effects: { cohesion: 3, integrity: 2 },
        reply: `It's four minutes a day, and nobody wants anything from you in it. You lie there with your arm over your eyes. She's thinking of going back to college. She thinks that she'll probably never do it. "You should," you say, every morning, to the ceiling.` }
    ]
  },
  sail: {
    when: () => !!state.flags.sail, image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      const s = state.flags.sail;
      return `${s === "silent" ? `"I don't know if you're there," says the radio. "I thought I had somebody on this channel once. It'll be my set. I'll say it anyway."` : `"I can't hear you, dear," says the radio. It's very faint, and it has a spoon in it. "It's this set. But I thought you might still be able to hear me. Listen, I shan't be long."`}

It's the woman with the sail. She's a long way behind you, and she's looking the other way.

"There's something coming off the Sun," she says. "I felt it in the sail. It's like when a dog leans on you. I've got mine rolled up and I'm under the table. It went by me at about teatime, so I should think you've got six hours. It's a big one, dear. I'd get everybody in the middle."

There's nothing on your own board at all. There won't be until it's here.${isAlive("jiro") ? `\n\nJiro has already begun to work it out. He stops, and looks at the pencil, and starts again from the top. "Five hours and fifty minutes," he says. "She did it with a sail."` : ``}`;
    },
    choices: [
      { text: "Everything off. Everybody in the middle.", effects: { integrity: 5, cohesion: 3 },
        reply: () => `It goes over you a little before supper. There isn't a sound. Every dial on the ship lies down flat, and after a bit, one by one, they get up. ${state.flags.sail === "silent" ? `When it's gone you find that you've got the handset in your hand. "It wasn't your set," you tell her. She can't hear you from here. You tell her twice more.` : `"Well, I'm still here," says the radio, at about eight. "So are we," everybody says, though she can't hear it.`}` },
      { text: "Turn the vault away from it first. Then us.", effects: { cohesion: 4, integrity: 2 }, trust: { sela: 5, elias: 3 },
        reply: `It takes five of the six hours to bring her round, and you spend it with your back against the vault door, because there isn't time to get to anywhere better. It goes over. Afterward the radio comes on by itself. "I lost my kettle," she says, to nobody in particular. "It's all right. We weren't speaking."` }
    ]
  },
  customs: {
    when: () => ["signed", "all", "cargo", "passed"].includes(state.flags.customs), image: "images/art_r2_vault_racks.jpg",
    text: () => `A small pod has come alongside, and it's very sure that it has the right address. It has a stamp on it from the customs post. ${state.flags.customs === "passed" ? `It must have counted you as you went by.` : state.flags.customs === "cargo" ? `You had put them all down as goods. Something has read the form through again, and thought about it.` : `It goes with your form.`}

FOR THE JOURNEY, it says. ONE EACH.

It's activity sheets. There's a maze, and a rocket to color in, and a word search. There are eight crayons to a packet, and a paper hat that says I'M GOING TO THE STARS. There are one hundred and forty thousand and six of them.${isAlive("amara") ? `\n\nAmara sits down on the deck, and laughs until she has to be thumped on the back. Then she's not laughing. "There's a hat for every one of them," she says.` : `\n\nNobody laughs, though it looks for a time as though somebody might.`}`,
    choices: [
      { text: "Take one each. The rest are for the vault.", effects: { cohesion: 6 }, trust: { sela: 4, amara: 4 },
        reply: () => `You stack them outside the vault door. It takes a day and a half. ${nearlyAlone() ? "You wear the hat to supper, and nothing is said about it." : "For supper everybody wears the hat, and nobody says anything about it."} ${isAlive("elias") ? `Elias has done his rocket in black, right up to the lines. It's extremely good.` : `Somebody has done their rocket in black, right up to the lines. It's extremely good.`}` },
      { text: "It's paper and wax. We can burn it.", effects: { integrity: 4, supplies: 3 }, trust: { mira: 4 },
        reply: `It burns for two weeks, very evenly, and it keeps the frost off the aft frame. The flame goes blue, and then red, and then a sort of orange. People find that they need to go and check on it. You've kept back one box, and you haven't told anyone what's in it.` }
    ]
  },
  knock: {
    when: () => !!state.flags.knock, image: "images/abandoned_sealed.jpg",
    text: () => `There have been eight teaspoons aboard since the pad. There's not much that you can be sure of, but you're sure of that, because somebody counts them.

On Sunday there were seven.

They've had the galley apart. They've had everybody's pockets out. It's only a spoon, but it had got to be about something else, as it does, and people had begun to be careful how they put things.

This morning at ten past four there's a knock at the outer hatch. It's three, and then one.

There's nobody there. There's been nobody there for a hundred million miles. The sill's clean. In the middle of it, set down straight, with the bowl polished, is a teaspoon.`,
    choices: [
      { text: "Bring it in. Say thank you.", effects: { cohesion: 5 },
        reply: `You say it to the dark, out loud, with your helmet on, where it can't possibly be heard. It goes back in the drawer with the others. Nobody'll use it. Nobody will say which one it is, either, so on the whole people have started to stir their tea with a fork.` },
      { text: "Leave it there. Put a cup beside it.", effects: { cohesion: 3, integrity: 2 }, trust: { sela: 3, tomas: 3 },
        reply: `It seems only polite. While you're out there with the lamp you see that one of the hatch bolts has backed off by three turns, and you do it up. In the morning the cup's gone. It has left you the spoon.` }
    ]
  },
  hive: {
    when: () => ["aboard", "honey", "told"].includes(state.flags.hive), image: "images/observation_bridge_alt_3.jpg",
    text: () => state.flags.hive === "aboard" ? `The bees have swarmed.

They've come all the way up from hydroponics, by the main spine, in a cloud, keeping to the left. They've gone past the galley, and the medbay, and four open hatches. They've settled on the bridge. They're on your chair.

They hang off the headrest in one lump about the size of a head and shoulders. It's moving slightly. From behind it looks exactly like somebody sitting there, thinking.

${isAlive("amara") ? `"They've picked a new house," says Amara, at the hatch. She doesn't come any nearer. "It's a compliment, that. They'll have sent somebody round to look at it first."` : `It's on the back of the keeper's card. They've picked a new house. They'll have sent somebody round to look at it first.`} The board says that there's a course correction in nine minutes.`
      : `There's a bee.

There's just the one. She must have come aboard on somebody's sleeve${state.flags.hive === "honey" ? `, or on the jar` : ``}. She has been living in the galley, behind the clock, and nobody has said anything to you about it, because they each thought that they were the only one who knew.

There's a saucer of sugar water. There are four saucers of sugar water.

${isAlive("lena") ? `"It's six weeks," says Lena. "It's all that they get, whatever you do for them. She's had five."` : `They get about six weeks, whatever you do for them. By the look of her wings she's had five.`}`,
    choices: [
      { text: () => state.flags.hive === "aboard" ? "Do it standing up. Fly round them." : "Take her up to the garden. Let her see it.", effects: { cohesion: 5 }, affinity: { amara: 4 },
        reply: () => state.flags.hive === "aboard" ? `You lean across them for the helm, with your sleeve an inch away, and you talk to them the whole time, telling them what you're doing and why. It's the best burn you've ever done. They stay three days. Everybody reports to the chair, and it has never been more sympathetic.`
          : `Somebody carries her along the spine under a glass. She goes round every bean flower in the place, one after another, like an inspector. That was in the morning. The beans set that week, every one of them, right up to the lamps.` },
      { text: () => state.flags.hive === "aboard" ? "Get a box, and a sheet. Ask them nicely." : "Leave her where she is. She chose it.", effects: { cohesion: 3, supplies: 3 }, trust: { amara: 3, mira: 3 },
        reply: () => state.flags.hive === "aboard" ? `You hold the box underneath, and give the chair one knock. They drop into it all together, with a sound like a coat being put down. There's a comb the size of your hand on the headrest. It has taken them forty minutes. Nobody will ever get the smell out, and nobody's going to try.`
          : `She likes the clock. It's warm, and it hums, and it's nearly the right note. She's there for another week. People have their cups on that side of the table, and lower their voices, and in all that time nobody slams a single door.` }
    ]
  },
  diner: {
    when: () => ["closed", "open", "truth"].includes(state.flags.diner_end), image: "images/time_pass.jpg",
    text: () => state.flags.diner_end === "closed" ? `There's a parcel. It was thrown, very hard and very straight, from a long way off, and it has taken this long to get to you.

It's from the diner. It must have been the last thing it did before it hung up the cloth.

It's the little book, from by the till. All forty-one names are in it, and all forty-one are signed in. After that it has ruled a line, and turned over. It has written YOUR SHIP at the top of a clean page. It has put in every one of you, the ones who came in and the ones who didn't, and the time that you went out.

There's a space after each.

The pencil's in the spine. It has been sharpened.`
      : `There's a parcel. It was thrown, very hard and very straight, from a long way off, and it lands on the outer hatch with a bang that gets everybody up.

ORDER UP, it says on the lid.

It's a pie. It's as big as a hatch cover, and it's cherry, or somebody's idea of cherry, and there's one fork for each of you. It's still hot in the middle. ${isAlive("mira") ? `Mira has walked round it twice. "It's been in vacuum for sixteen days," she says. "I want to know what's in that pie." She thinks. "I don't want to know what's in that pie."` : `It has been out there for sixteen days. Nobody can explain it, and nobody wants to be the one to try.`}

There's a slip tucked in at the edge. ${state.flags.diner === "pie" ? `"You only had a forkful, hon."` : `"You didn't stay for dessert, hon."`}`,
    choices: [
      { text: () => state.flags.diner_end === "closed" ? "Hang it by the outer hatch. We'll use it." : "Now. All of it. Before it gets cold.", effects: { cohesion: 6 },
        reply: () => state.flags.diner_end === "closed" ? `Nobody goes out now without writing it down, and nobody comes in without somebody saying "In," and doing the space. It saves a life in the second week. It's only that somebody looked at the page, and saw a gap, and went to see.`
          : `There aren't any plates. You sit round it on the deck, like people round a fire. It's much too sweet. Somebody gets it in their hair. It's the first thing that anyone has eaten since the pad that wasn't, in some way, sensible.` },
      { text: () => state.flags.diner_end === "closed" ? "Sign in the ones we've lost." : "Half now. Half for when we need it.", effects: { cohesion: 4, supplies: 3 }, trust: { tomas: 4, elias: 3 },
        reply: () => state.flags.diner_end === "closed" ? `You do it with the pencil, one at a time, and it's quite quick. IN, you put, and the hour. You wouldn't have thought that it would help. There's a paper cup in the bottom of the parcel, and in that there are a dozen sachets of sugar, folded up in a napkin.`
          : `The second half goes in the cold store, behind a sign that says DO NOT. In the next month there are six bad days, and on each of them somebody goes and looks at it. They come back a good deal better. As far as you know, nobody ever touches it.` }
    ]
  },
  probe: {
    when: () => ["company", "names", "battery", "stripped"].includes(state.flags.probe), image: "images/observation_reckon_3.jpg",
    text: () => state.flags.probe === "stripped" ? `There's writing on the lamp.

It's the one on the bridge, the one that burns so steadily, and never needs seeing to. You've got the back off it to wipe the glass. There's the gray cylinder that you took out of the old probe, and round the inside of the collar, where nobody could see it unless they had taken the thing to pieces, somebody has written in ink.

"Hello! If you're reading this, you've caught up with it. Well done. Please say thank you to it from all of us. It won't know what you mean. Lab 4."

There are eleven signatures. One of them has drawn a small cat.`
      : `There's a page in from the old probe, and it has an extra line.

It has never had an extra line. There's a space for one, right at the bottom, after the temperature. It's for anything that they hadn't thought of. In a hundred and thirty years, and a hundred and twenty-six thousand pages, it has never found anything to put there.

PAGE 126,377, it says. TEMPERATURE MINUS 270. ALL SYSTEMS WORKING.

OTHER OBSERVATIONS: THERE WAS SOMEBODY.`,
    choices: [
      { text: () => state.flags.probe === "stripped" ? "Say it. To the lamp." : "Pin it up.", effects: { cohesion: 5 },
        reply: () => state.flags.probe === "stripped" ? `You feel ridiculous. "Thank you," you say, "from Lab 4," to a lamp. You put the back on, and screw it down. After that people say it when they switch it on, and when they switch it off, and they've no idea where it comes from.`
          : `It goes up by the galley, between the rota and the list of who owes what. People read it with their cups in their hands. A week later there's another page. OTHER OBSERVATIONS: NONE, it says. That goes up as well. You'd all been getting a bit above yourselves.` },
      { text: () => state.flags.probe === "stripped" ? "Look at how they made it. Do ours like that." : "Ask it for the hour and the bearing. It'll have both.", effects: { integrity: 5 }, trust: { jiro: 5, mira: 3 },
        reply: () => state.flags.probe === "stripped" ? `It's a very good weld. Somebody did it by hand, on the inside, for a thing that no one would ever see again. People take turns to look. The next patch to go on this ship takes four times as long as it should. It has a name scratched on the back of it, and a cat, and it doesn't leak.`
          : `It has them to a tenth of a second, because it's that kind of probe. It's the first time in the whole voyage that anyone else has said where you were. You'd been out by a good deal more than you'd thought. You put it right that night.` }
    ]
  },
  mirror: {
    when: () => ["lit", "hull", "cut"].includes(state.flags.mirror), image: "images/hydroponics.jpg",
    text: () => state.flags.mirror === "cut" ? `The lettuces have found out about the mirror.

You lined the beds with it, to save on lamps. It has worked very well. But they've begun to lean. They lean in toward the glass, all of them, with their heads together, and in the glass there's another row, leaning back. There's no gap left between the two that you could put a hand in.

They've stopped growing upward at all. They're all trying to get to the lettuces that they can see.${isAlive("sela") ? `\n\n"I do not see why I should be the one to tell them," says Sela.` : ``}`
      : `At a quarter past two in the afternoon the Sun comes in.

It can't. It's behind you, and there isn't a window that faces it. But there's a patch of it on the floor of the main spine, as big as a tablecloth, with an edge. It's moving. It goes along the deck at about the pace of somebody out for a walk.

It takes a while to work it out. It's the mirror. It's still turning, a long way back, and just for now it has got the Sun in one corner, and you in the other.

${isAlive("jiro") ? `"Eleven minutes," says Jiro. "Then not again. I'm sorry. I have checked."` : `By the look of the plot, you've got about eleven minutes of it. It won't come again.`}`,
    choices: [
      { text: () => state.flags.mirror === "cut" ? "Turn the glass. Let them look at the lamps." : "Stop the ship's day. Everybody out here.", effects: { cohesion: 6 },
        reply: () => state.flags.mirror === "cut" ? `It takes an afternoon. They sulk for three days, and then, a few at a time, they put their heads up. You keep one piece back at the end of the row, for a plant that you hadn't the heart to do it to. It's the biggest lettuce that anybody has ever seen.`
          : `They walk along with it. That's all that they do. They take off their boots, and keep pace with it, in a crowd, with their faces down, right along the ship from one end to the other. At the aft bulkhead it goes up the wall, and it gets thin, and everybody puts a hand on it.` },
      { text: () => state.flags.mirror === "cut" ? "Let them. Pick it from both sides." : "Get the seed trays under it. Run.", effects: { supplies: 6 }, affinity: { amara: 4 },
        reply: () => state.flags.mirror === "cut" ? `It's twice the crop, or it looks like it. You get into the way of picking one and seeing a hand come up and take the other. Somebody has been caught saying "after you."`
          : `You've never seen people run like it. They pass the trays along over their heads and set them down in front of it, one after another, and snatch them up again behind. It's nine minutes. Every seed in those trays comes up, and they come up a fortnight early, and they're all facing the same way.` }
    ]
  }
};

// SUN-RETURNS-LATE-01: what each of the two answers left behind, seen once more after the last order (the row `parcel`, src/small-answers.js).
// Four of the places were told in two ways, and the second way has lines of its own.
const PLACE_LATER = {
  tender: [`Somebody's humming the tune from the dock channel. You gave the driver a five, and a drum of water came of it, and now nobody can get rid of the tune.`,
    `The voice on the dock channel has written back. YOUR COMPLAINT IS IMPORTANT TO US, it says. It has numbered them. Between you, you'd made two hundred and six.`],
  relay: [`Somebody comes in late, and out of breath. They were the last one out of the galley. "Kettle's off," they say.`,
    `The letter that you wrote to the pad crew has been stamped. There's a receipt for it on the board. ONE OF FOUR, it says.`],
  lighter: [`Everybody stands up straight these days. It's since you opened the locker. You'd got used to thinking that one shoulder up was how they were made.`,
    `There's a bottle from the hospital lighter on the side, out of the half that you kept back. Somebody has had the label off again. DON'T SAVE IT, it says.`],
  barge: [`You've been round all of the seals again, in your socks, with the lamp. They're all right. On the twin somebody put one off until the morning. You'd sooner not have read it, and you go round every night.`,
    `On the way here you went past the shelf, and you touched both of the logs, yours and the twin's, with two fingers. Everybody does it. Nobody has opened theirs.`],
  suite: [`Jo said this morning, on every speaker, that he's learning to cook. People have been cheerful about it all day.`,
    `"I've sent off for the college forms," said Jo, at seven this morning. Only you heard it. You've been pleased all day, and everybody wants to know what about.`],
  sail: [`The radio comes on, very faintly, with a spoon in it. "Still here, dear," it says. Everybody stops. You'd all sat in the middle with everything off, because she said to. "So are we," they say.`,
    `There's a row of clean patches low down on the vault door. That's where people had their backs, when you turned the vault away from the Sun first, and there wasn't time for anybody else.`],
  customs: [`Somebody has come in a paper hat. I'M GOING TO THE STARS, it says. They've forgotten that they've got it on, and nobody's going to tell them.`,
    `You've been in the box that you kept back when you burned the crayons. You've done a rocket. Somebody saw it, and wanted to know where you'd got the orange.`],
  knock: [`Somebody's stirring their tea with a fork. There are eight spoons in the drawer, and nobody will say which one came in from outside.`,
    `Somebody has put another cup on the sill of the outer hatch. Yours never came back. It's only polite.`],
  hive_aboard: [`There's one bee that didn't go when the others did. She sits on the headrest, and you lean round her, and tell her what you're doing. Everybody else does it too.`,
    `Your chair smells of honey. It has since you got the bees off it, with a box and a sheet. People find reasons to stand behind you.`],
  hive: [`Somebody has a bean flower through their top buttonhole. They've all got one. It's since you had that bee carried up to the garden.`,
    `Nobody has slammed a door since you let that bee stay behind the clock. She's been gone a good while. People still keep their voices down on that side of the table.`],
  diner_closed: [`"In," says somebody, over by the outer hatch, and there's the scratch of a pencil. It's the book that you hung up there. You go and look, as you always do. There aren't any gaps.`,
    `You've had another look in the little book from the diner. The ones that you've lost are all still in it, where you wrote them, and next to everybody's name it says IN.`],
  diner: [`Somebody finds a bit of cherry in the back of their collar, and looks at it, and eats it. It can only be from that pie. They all ate it at once, and it went everywhere.`,
    `Somebody has been down to the cold store again, to look at the other half of that pie. They've come back standing up a good deal straighter. "Still there," they say.`],
  probe_stripped: [`"Thank you," says somebody, to the lamp, as they turn it on. They all say it. You're the only one who knows that it's from Lab 4.`,
    `Somebody has been three days over one boot. There's a name on the inside of it now, and a small cat. They all mend things like that, since you had them look at that weld.`],
  probe: [`There's another page in from the old probe. Somebody has pinned it up with the others. OTHER OBSERVATIONS, it says. I THINK THAT THEY ARE STILL THERE.`,
    `The old probe has sent the hour and the bearing again. You only asked it the once. Nobody has had the heart to tell it, so you're never lost now, and everybody's on time.`],
  mirror_cut: [`There's one lettuce that still leans. It's the big one at the end of the row, where you left it a piece of the glass. Somebody says good morning to the pair of them.`,
    `"After you," says somebody, at a hatch that has nobody else at it. They've been picking the lettuces that you let lean.`],
  mirror: [`Some of them have got their boots off. At a quarter past two they still walk down the spine, from one end to the other, at about the speed that the Sun went. Nobody has told them to.`,
    `Everything in the front row of trays leans the same way. Those are the ones that you all ran with, when the Sun came in. Nobody will have them turned round.`]
};
function placeLater() {
  const f = state.flags, told = { hive: f.hive, diner: f.diner_end, probe: f.probe, mirror: f.mirror }[f.place_back];
  const lines = PLACE_LATER[`${f.place_back}_${told}`] || PLACE_LATER[f.place_back];
  return lines && lines[["first", "second"].indexOf(f.place_did)] || "";
}
// The first place this run stopped at that has something left to say.
function placeBack() {
  return courseSeen().find(key => PLACES_BACK[key] && PLACES_BACK[key].when()) || "";
}
// One owed scene is enough for the quiet after the crises.
function placeBackDue(id) {
  const f = state.flags;
  return quietAfterCrisis(id) && !f.before && !f.place_back && !f.dawn_late && !f.left_heading && !f.left_fact && !f.tug_end && !!placeBack();
}
LATER_SCENES.place_back = { due: placeBackDue };

registerScenes({

  // PRE: LATER_SCENES.place_back | WRITES: place_back and place_did by choice | DEATH: none
  // IMAGE: REUSE of people-free plates, by place
  place_back: {
    get image() { return (PLACES_BACK[placeBack()] || {}).image || "images/observation_reckon_3.jpg"; },
    text: () => PLACES_BACK[placeBack()] ? PLACES_BACK[placeBack()].text() : `The watch goes on.`,
    get choices() {
      const key = placeBack(), said = value => typeof value === "function" ? value() : value;
      if (!key) return [{ text: "Go on.", next: "later_back" }];
      return PLACES_BACK[key].choices.map((c, i) => ({ ...c, text: said(c.text), reply: said(c.reply), next: "later_back", flag: { place_back: key, place_did: i ? "second" : "first" } }));
    }
  }
});
