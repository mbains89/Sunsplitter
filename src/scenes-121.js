// Sunsplitter — scenes-121.js
// SUN-REBUILD-SHIP-01 (L-073): the seven rooms, each on the day that it's opened. src/scenes-120.js has the plan.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: room_surgery, room_baths, room_kitchen, room_cinema, room_lathe, room_suits, room_archive
// SPINE: rooms_plan > room_* > rooms_on. room_archive goes by way of records_changeorders (scenes-07.js) while Mira lives.
// PRECONDITIONS: the room was opened by the choice that led here.
// STATE WRITES: the baths and the cinema mark Sela "spoken", as arc_living_2 does; one flag for each room, by choice: room_surgery ("hers" | "taught" | "kept"), room_baths ("swim" | "reserve"),
//   room_kitchen ("table" | "stores"), room_cinema ("fridays" | "seats"), room_lathe ("hers" | "mending"), room_suits ("names" |
//   "ours"); room_archive writes cascade_truth, as arc_future_3 does. Declared effects, trust, affinity and lean.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The cook, the machinist and the people on the suits were never aboard,
//   or left before the launch; they aren't crew, and only what they wrote is here.
// IMAGE: REUSE of people-free plates: medbay_dim_empty, custody_onset, hydroponics, time_pass, power_stress_2, arc_future_2,
//   vault_interior_alt.
// CHRONOLOGY: VC-05, before the vault fault; the third repair is between the two rescues.
// ═════════════════════════════════════════════════════════════════

registerScenes({

  room_surgery: {
    image: "images/room_surgery.jpg",
    text: () => {
      let t = `It's the cleanest room that you have been in since the ground. Everything is still in its wrapper. The lamp over the table comes on by itself, and finds the middle of the table, and waits.

There's a diary on the wall for the surgeon. Somebody has begun to fill it in, in pencil, for the first week after landing. Monday is appendixes.`;
      if (isAlive("lena")) t += `

Lena washes her hands at the sink. She does it for a long time, and there isn't any water in it yet. Then she opens the top drawer.

"These are left-handed," she says. She holds one of them up to the light. "Somebody ordered a left-handed set. I didn't tell anyone that I was."`;
      else t += `

The instruments are in the top drawer, in order of size. They're all left-handed. There was one left-handed surgeon on the list, and nobody had told her about this room.`;
      return t;
    },
    get choices() { return [
      { text: "It's hers. Nobody comes in who hasn't washed.", next: "rooms_on", alive: "lena", effects: { supplies: 5 }, flag: { room_surgery: "hers" }, trust: { lena: 6 },
        reply: [{ who: "lena", text: `"Shoes," says Lena.` }, { who: "lena", text: `You look down. She waits until you've taken them off, and put them outside, side by side. "Thank you," she says. "Now you may tell me what a nice room it is."` }] },
      ...(isAlive("lena") ? [] : [{ text: "Lock it up as it is. Keep the key on you.", next: "rooms_on", effects: { supplies: 5 }, flag: { room_surgery: "kept" },
        reply: [`You leave the lamp on, because you can't find the switch. You check every so often that it's still pointing at the table.`] }]),
      { text: "Teach everybody to use it. An hour a day, on anything that's handy.", next: "rooms_on", effects: { cohesion: 5 }, flag: { room_surgery: "taught" }, affinity: { lena: 4, sela: 2 },
        reply: [`They learn on one of ${isAlive("elias") ? "Elias's" : "the"} old gloves. By the end of the week it has had its appendix out four times.`,
          { who: "lena", text: `"It lived twice," says Lena. "That's quite good, for a glove."` }] }
    ]; }
  },

  room_baths: {
    image: "images/room_baths.jpg",
    onEnter: () => { if (isAlive("sela")) mark("sela", "spoken"); }, // as in arc_living_2: she speaks to you at her yellow circle
    text: () => {
      let t = `It's a swimming bath. Nobody ever told you that you had a swimming bath.

It's twenty meters long, and quite dry. There's a row of showers down one side of it, and a notice about running. The far wall has been painted to look like a beach. Whoever did it must have been working from a postcard, because halfway along the sea stops in a straight line, and there's the edge of a stamp.`;
      if (isAlive("mira")) t += `

Mira finds the valve. There's a cough, a long way down, and then a brown noise, and then it runs clear.

"It'll take two days to fill," she says. "It's the same water that we've always had. It's only going to stand somewhere else." She watches it come up over the first line of tiles. She doesn't seem to be in a hurry to get back.`;
      else t += `

You find the valve yourself. There's a cough, a long way down, and then a brown noise, and then it runs clear. It'll take two days to fill. It's the same water that you've always had, standing somewhere else.`;
      if (isAlive("sela")) t += `

Sela is standing with her nose almost against the painted sand. "They have not put in the sun," she says. "They have only put in what it does to things." She has got her pigment with her. She kneels down and paints a small yellow circle on the tiles, by the steps. "That is so they will know which way is out."`;
      return t;
    },
    get choices() { return [
      { text: "When it's full, let them swim.", next: "rooms_on", effects: { cohesion: 6 }, flag: { room_baths: "swim" }, affinity: { amara: 3, lena: 2 }, lean: { living: 1 },
        reply: [`Nobody has got anything to swim in. It takes them about four minutes to stop minding.`,
          { who: "elias", text: `Elias does forty lengths, in a dead straight line, without a splash. Then he gets out, and folds his arms, and stands looking at it. Then he gets back in.` }] },
      { text: "That's the reserve. Put a cover on it, and a lock on the door.", next: "rooms_on", effects: { supplies: 8, cohesion: -1 }, flag: { room_baths: "reserve" }, trust: { elias: 4 }, lean: { future: 1 },
        reply: isAlive("elias")
          ? [{ who: "elias", text: `Elias hangs the lock himself. Then he puts the key on a hook next to it, where anybody could reach.` }]
          : [`The lock goes on, and the key goes on a hook beside it. Everybody knows where the key is. Nobody has touched it, and every morning it's hanging the other way round.`] }
    ]; }
  },

  room_kitchen: {
    image: "images/room_kitchen.jpg",
    text: () => {
      let t = `It was built to feed two hundred and fourteen people, three times a day. There's a hatch in one wall that goes straight through to the growing bay. There's a mixer that you could bathe a child in. There's one table, all in a single piece, and it goes on for so long that the far end stays dark until the lamps have warmed up.

The cook was here before any of you. You can tell, because there's a jar on the shelf above the stove, with a cloth on it, and a label that says FEED ME. What's in it is flat and gray, and it hasn't been fed.`;
      if (isAlive("amara")) t += `

Amara takes off the cloth and puts her whole nose in. "Is it dead?" you ask her.

"It's sulking," says Amara. She's already looking for a spoon. "I'd sulk. Give me the flour, love, and don't stand there, you're letting the cold in on him."`;
      else t += `

You give it a spoonful of flour and some water, since it asked. By the morning it has got one bubble in it.`;
      return t;
    },
    get choices() { return [
      { text: "One meal a day at the long table. Everybody, and that includes you.", next: "rooms_on", effects: { cohesion: 6, supplies: 2 }, flag: { room_kitchen: "table" }, lean: { living: 1 }, affinity: { amara: 3, lena: 2 },
        reply: [`The first night, you sit down at one end, and they all sit down at the other. There are twenty meters between you, and you can hear every fork. After a while somebody picks up a plate and walks the whole way down to you, and sits. Then there's another one. It takes about ten minutes, and nobody ever says a word about it.`] },
      { text: "Bake for the stores, until the flour's gone.", next: "rooms_on", effects: { supplies: 10 }, flag: { room_kitchen: "stores" }, lean: { future: 1 }, trust: { elias: 2 },
        reply: [`The ovens take a night to get hot, and the flour lasts for four days. It comes out as flat squares that you could tile a roof with.`,
          { who: "lena", text: `"They'll keep for nine years," says Lena. She has bitten one. She wraps up the other half, and puts it in her good pocket.` }] }
    ]; }
  },

  room_cinema: {
    get image() { return isAlive("sela") ? "images/room_cinema.jpg" : "images/time_pass.jpg"; }, // the picture has her circle on the screen
    onEnter: () => { if (isAlive("sela")) mark("sela", "spoken"); }, // as in arc_living_2
    text: () => {
      let t = `It's got forty seats, in rows, under gray covers. It's got a carpet. There's a screen with a crack across one corner of it, and at the back there's a little window for the light to come out of.

There's a smell as well, and when people have noticed it they stand still. It's popcorn. It must have got into the curtains in some other place, a long time ago, and it has never got out.

There's one film. It's called The Lighthouse Keeper's Daughter. There are twelve round shapes cut in the shelf that it lives on, and there are eleven cans.`;
      if (isAlive("sela")) t += `

Sela walks up the aisle, and lays her hand flat on the screen. "They came and sat together in the dark," she says, "in order to look at a light." She turns round. She's very grave about it. "And you thought that I was strange."

When she takes her hand away there's a small yellow circle in the corner of the screen.`;
      return t;
    },
    get choices() { return [
      { text: "Every Friday. Anybody who's off watch.", next: "rooms_on", effects: { cohesion: 6 }, flag: { room_cinema: "fridays" }, lean: { living: 1 }, affinity: { sela: 4, amara: 2 },
        reply: [`It turns out that nobody knows when Friday is. There's an argument about it all down the corridor. Somebody gets out a calendar, and there's a vote, and after that there is a Friday.`] },
      { text: "Take up thirty of the seats. The hull can have the steel.", next: "rooms_on", effects: { integrity: 7 }, flag: { room_cinema: "seats" }, lean: { future: 1 }, trust: { mira: 3 },
        reply: [`The seats are out by supper, and they're frames by breakfast. There's a row of ten left, in the middle.`,
          { who: "mira", text: `"Those are the good ones," says Mira. She has sat in all forty, and made notes.` }] }
    ]; }
  },

  room_lathe: {
    image: "images/room_lathe.jpg",
    text: () => {
      let t = `Everything in the machine shop is under a cloth, and every cloth has been tucked in. There's a lathe as long as a man is tall. There are files hung up on the wall by size, like a family having its picture taken.

There's something still in the lathe. It's brass, about as big as your palm, and somebody has only got part of the way round it. There's a note leaning against it. BACK AFTER LUNCH.`;
      if (isAlive("mira")) t += `

Mira reads the note. She takes the cloth off, and folds it in four, and puts it on the bench. Then she stands there with one hand on the wheel, and she doesn't turn it.

"He was called Aldo," she says. "They brought the launch forward. He went for a sandwich." She squares up the edge of the cloth. "He'd have hated somebody to move that. I'm not going to move it."`;
      else t += `

Nobody moves the note. People work around it.`;
      return t;
    },
    get choices() { return [
      { text: "It's yours, Mira. Make whatever the ship has been doing without.", next: "rooms_on", alive: "mira", effects: { integrity: 9 }, flag: { room_lathe: "hers" }, trust: { mira: 6 }, lean: { future: 1 },
        reply: [{ who: "mira", text: `She's in there for two days. She comes out with brass in her hair, and a tray of things that nobody can put a name to. She goes round the ship with it, and stops at a pipe here and a hinge there. Wherever she has stopped, there's a noise that isn't there any more.` }] },
      { text: "Everybody can bring one thing that's broken.", next: "rooms_on", effects: { cohesion: 5, integrity: 3 }, flag: { room_lathe: "mending" }, lean: { living: 1 }, affinity: { mira: 3 },
        reply: [`By the evening there's a queue. There's a kettle, and two pairs of glasses, and a boot, and a music box that turns out to play a tune nobody likes.${isAlive("elias") ? ` Elias has brought a comb with one tooth missing. "It pulls," he says.` : ``}`] }
    ]; }
  },

  room_suits: {
    image: "images/room_suits.jpg",
    text: () => {
      let t = `There are glass cases down both sides of the room, and each of them has got its own light. There's somebody standing in every one. It takes you a moment to see that it's only suits.

They're the good ones. What you've been going outside in was meant for crossing the dock. Take it off the ship's hose and it's good for nine minutes. These have an hour of air in them, and proper knees. They were made to measure, for people who were on the list, and they've each got a name across the chest. OKAFOR. LINDQVIST. R. DAS. M. DAS.`;
      if (isAlive("elias")) t += `

Elias goes down the row, and stops at every one of them, and reads it. He gets to the end, and he comes back up the other side.

"I had the door at boarding," he says. "None of these people came to it." He's looking at M. DAS, which is about as high as his elbow.`;
      else t += `

M. DAS is about as high as your elbow.`;
      return t;
    },
    get choices() { return [
      { text: "Leave the names on them. We're borrowing.", next: "rooms_on", effects: { cohesion: 4 }, flag: { room_suits: "names" }, lean: { living: 1 }, affinity: { sela: 3, amara: 3 },
        reply: [`People begin to say it when they put one on. "Excuse me, Mr. Okafor." They hang him up again afterward, too, instead of leaving him on the bench. M. DAS doesn't fit anybody. Somebody has started keeping the glass clean.`] },
      { text: "Take the names off, and put ours on.", next: "rooms_on", effects: { integrity: 4, supplies: 2 }, flag: { room_suits: "ours" }, lean: { future: 1 }, trust: { elias: 5 },
        reply: [`It takes an afternoon, and a razor blade, and nobody talks much. The old names come off in one piece, if you're patient, and nobody can think what to do with them, so they're in a drawer.`, `Somebody has already done yours. It says COMMANDER, and underneath, in smaller letters, IF FOUND.`] }
    ]; }
  },

  // The cascade records come up here, as they do in arc_future_3; the three answers write what its answers write.
  room_archive: {
    image: "images/ship_drawings.jpg", // SUN-GROK-REDOS-03: the two sets, and the gray box
    text: () => {
      let t = `It's a library, and every book in it is about the ship. There are drawings of her as she was sold. In the cabinet behind those, there are drawings of her as she was built. They're not the same ship.`;
      if (isAlive("mira")) t += `

"I've been mending this one," says Mira. She has the first set under one hand and the second set under the other. She says it perfectly calmly. "For the whole voyage. I've been mending a brochure."`;
      t += `

At the bottom of the last cabinet there's a gray box with two locks on it. Somebody has already been at it with a chisel, and given up. You've got a better chisel.

It's full of dates. There are boarding windows in it, and lists of who mattered, and a forecast for the end of the world, which is very well laid out. The people on the pads were told that they had two days. The people who typed this had known for a good deal longer than that. They'd known for long enough to choose.`;
      if (isAlive("elias")) t += `

"Then it wasn't a rescue," says Elias. "It was a guest list."`;
      return t;
    },
    get choices() { return [
      { text: "Put it back in the box. Nobody's ready to read that.", next: "records_changeorders", effects: { cohesion: 2, integrity: 2 }, flag: { cascade_truth: "sealed" }, lean: { future: 2 }, affinity: { elias: 5 },
        reply: [`You put it back, and you put the box back, and you push the cabinet up against it. ${isAlive("elias") ? `Elias helps you to push. He doesn't ask what he's to say if anybody wants to know.` : `It's a good heavy cabinet. You can hear the box in there all the way back to the bridge.`}`] },
      { text: "Tell the officers, with the door shut.", next: "records_changeorders", effects: { cohesion: -2 }, flag: { cascade_truth: "senior" }, lean: { living: 1 }, affinity: { lena: 4, jiro: 3 },
        reply: [`You read it out to them, and it takes eleven minutes.`, { who: "lena", text: `"I signed eighty death certificates in the week before we left," says Lena. "I put 'unforeseen.'" She holds out her hand for the page. She'd like to see the date again.` }] },
      { text: "Pin it up by the galley door, all of it.", next: "records_changeorders", effects: { cohesion: -7 }, flag: { cascade_truth: "open" }, lean: { living: 3 }, affinity: { tomas: 6, amara: 3, elias: -4 }, trust: { elias: -5, tomas: 6 },
        reply: [`They read it standing up. Nobody says very much. By the next morning somebody has gone down the whole list with a pencil, and put a small tick next to everyone who's dead. It's most of the list. It didn't do them any good.`] }
    ]; }
  }

});
