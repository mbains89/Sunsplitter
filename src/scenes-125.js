// Sunsplitter — scenes-125.js
// SUN-LAST-ORDER-01: the last order is carried out, and each of the four has a moment of its own.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: order_out
// SPINE: between final_choice and the last scene of an ending without a route (src/scenes-115.js, which sends the run here
//   first, by lastIsNot). In most runs all four orders end in the same ending, and until now holding course and giving up
//   on it felt the same. Landfall, The Yellow Circle and The Way Back show the order on their own routes, and never meet it.
// PRECONDITIONS: orderScene(): one of the five endings in LAST_NIGHTS is ahead, and the order is hold, comfort,
//   transmission or endure. No choice here has an effect, so none of them can move a run to another ending.
// STATE WRITES: flags.last_order, one of LAST_ORDERS[final]. The ending says what came of it (orderEndingLine). Unset in a
//   save from past this scene, and then the ending reads as it did.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from lastVoices, which asks isAlive.
// IMAGE: images/drive_key.jpg for holding course; REUSE of people-free plates for the rest. Wanted: a dark planet crossing the stars.
// CHRONOLOGY: VC-11. The drive is lit, or not lit, on the day after the order. The planet goes by within the week.
// ═════════════════════════════════════════════════════════════════

const LAST_ORDERS = {
  hold: ["self", "given", "all", "said"],
  comfort: ["pocket", "spoons", "left"],
  transmission: ["roll", "wrong", "us"],
  endure: ["stars", "bye", "water"]
};
const orderScene = () => LAST_NIGHTS[endingAhead()] && LAST_ORDERS[state.flags.final] && !state.flags.last_order && !passInstead() ? "order_out" : "";
// SUN-WHOLE-RUN-01: the planet goes by once. In the second run of three it's aboard_pass (src/scenes-132.js) that shows it, with everybody at the window.
const passInstead = () => state.flags.final === "endure" && (!!state.flags.aboard_pass || (runRound() === 2 && aboardNext() === "aboard_pass"));
// Who gets the key: whoever wanted the ground, and then the youngest.
const orderHand = () => ["tomas", "jiro", "sela", "vess", "mira", "amara", "lena", "elias"].find(isAlive);
const orderApart = () => endingAhead() === "Fracture"; // two suppers, or a crew that only obeys: nobody does anything as one

const ORDER_OUT = {
  hold: {
    image: "images/drive_key.jpg",
    text: () => {
      const alone = nearlyAlone(), name = lastOneName();
      const third = toldThird(); // SUN-THIRD-RUN-05
      let t = third ? THIRD_LATE.order_hold(alone, name) : `You've given the order, and the ship's ${endingAhead() === "Landfall" ? "going down to" : "turning for"} the planet. The drive has to be lit by hand. There's a key in the wall behind the pilot's seat, about as long as your finger, and it turns once.\n\n`;
      if (!third) t += !alone ? `Everything that was loose has been tied down. People have found a wall to sit against, with their backs to the stern. For a quarter of an hour it's going to be a floor.`
        : `Everything that was loose has been tied down. ${name ? `You and ${name} have` : `You've`} picked a wall to sit against, with your ${name ? "backs" : "back"} to the stern. For a quarter of an hour it's going to be a floor.`;
      if (["names", "lamps"].includes(state.flags.farewell)) t += `\n\nThe dead are still outside, keeping up. They won't be, after this.`;
      const said = lastVoices({
        tomas: `"I've got a jar of soil on my lap," says Tomas. "I couldn't think where else you'd put it."`,
        jiro: `"I've checked it four times," says Jiro. "I'm not going to check it again. I'd only find out that I wanted to."`,
        mira: `"If there's a bang in the first two minutes, that's normal," says Mira. "If there's one after that, you won't have time to ask me."`,
        amara: `"I've my back to the wall and my eyes shut," says Amara. "Tell me when it's a planet, love."`,
        vess: `"I've never been on a ship that was going somewhere," says Vess. Half a beat. "I was on one that said it was."`,
        sela: `"I have said goodbye to here," says Sela. "I was very nearly finished when you called us. It is all right. You may go."`,
        elias: `"All secure aft," says Elias. "I looked twice. There was a spoon."`,
        lena: `"If anybody's going to be sick, be sick now," says Lena. "In a minute it'll have a direction."`
      }, orderApart() ? 1 : 2);
      return `${t}\n\n${said || `There's nobody to check your straps, so you check them again yourself.`}`;
    },
    choices: () => {
      const who = orderHand(), name = who && crewFirstName(who), alone = nearlyAlone();
      const burn = `For a quarter of an hour there's a hand in the middle of your back. A long way forward a pencil gets loose, and it comes down the whole length of the ship. You can hear it coming. ${alone ? `You wait for it to stop.` : `Nobody says anything until it stops.`}`;
      const list = [{ text: "Turn it yourself.", flag: "self", reply: [`You turn it. It's no stiffer than the lock on a suitcase.`, burn] }];
      if (who) list.push({ text: who === "tomas" ? `Give the key to Tomas. He asked for ground.` : who === "jiro" ? `Give the key to Jiro. It's his date.` : `Give the key to ${name}.`, flag: "given", reply: [
        who === "tomas" ? `Tomas wipes his hand on his trousers first. Then he turns it, very gently, as if there were something asleep on the other side.`
          : who === "jiro" ? `Jiro turns it on the second that he'd written down. Then he looks at his own hand.`
          : `${name} turns it with two hands. It only needed two fingers.`, burn] });
      list.push(!who ? { text: "Say all of their names first. Then turn it.", flag: "said", reply: [`It takes longer to say them than it does to turn it.`, burn] }
        : { text: alone ? "Do it together." : "Everybody gets a finger on it.", flag: "all", reply: [
          alone ? `It's a small key for two hands. It turns.`
            : orderApart() ? `They do it, because you said to. Nobody's finger touches anybody else's. It turns.`
            : `It's a small key. The last two have to reach it from behind, with an arm round whoever's in front. Somebody's elbow is in somebody's ear. It turns.`, burn] });
      return list;
    }
  },

  comfort: {
    image: "images/corridor_pressure_4.jpg",
    text: () => {
      const alone = nearlyAlone();
      let t = `You've given the order, and the fuel is going to keep everybody warm. It has left the drive, and it's going round the ship in the pipes. You can hear it get to each deck, because it knocks.${alone ? "" : ` People have come out of their berths to put their hands on the wall.`}

There's a key behind the pilot's seat, about as long as your finger. It's the one that would have lit the drive and taken you down to the planet. It still turns. There's nothing behind it anymore.`;
      const said = lastVoices({
        amara: `"I've one of those," says Amara. She has her hand on the cord round her neck. "You'd be surprised how little it has to open, love."`,
        mira: `"It's a spare part now," says Mira. "I tried to log it. The form wants to know what it's a spare part for."`,
        sela: `"It is a good key," says Sela. "It did not do anything wrong."`,
        jiro: `"That's the last thing on the list," says Jiro. "I've struck out everything above it. I don't know what to call it."`,
        elias: `"It was signed for," says Elias. He turns the tag over, and turns it back. "I don't know who I'd return it to."`,
        vess: `"My mother wore hers on a string," says Vess. "There was nothing behind it for six years." Half a beat. "I used to dust it."`,
        tomas: `"You never throw away a key," says Tomas. "You don't know yet what it's for."`,
        lena: `"My hands are warm," says Lena. She holds them up, as if you'd asked her to prove it. "Do what you like with the key."`
      }, orderApart() ? 1 : 2);
      return `${t}\n\n${said || `You stand there holding it. Your hands are warm. You'd stopped noticing that they weren't.`}`;
    },
    choices: () => [
      { text: "Put it in your pocket.", flag: "pocket", reply: [`It weighs almost nothing. You've put your hand on it twice before you get to the end of the corridor.`] },
      { text: "Hang it up in the galley, with the spoons.", flag: "spoons", reply: [`It goes on the fourth hook, between the ladle and the good knife. ${nearlyAlone() ? `You open a tin with it that night.` : `By the evening somebody has opened a tin with it.`}`] },
      { text: nearlyAlone() ? "Leave it in the wall. You might like to turn it." : "Leave it in the wall. Somebody might like to turn it.", flag: "left", reply: [nearlyAlone() ? `You leave it in the wall. An hour later you go back and turn it. Nothing happens. You turn it back.`
        : `You leave it in the wall. An hour later you hear somebody turn it. Nothing happens. After a while they turn it back.`] }
    ]
  },

  transmission: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const alone = nearlyAlone(), name = lastOneName();
      let t = `The message has gone. You sent it by yourself, with the door shut, and it took ninety seconds. It's further off already than you'll ever get.\n\n`;
      t += !alone ? (orderApart() ? `When you open the door, they're all in the corridor. They're standing in two lots, and they stop talking.` : `When you open the door, they're all in the corridor. They're trying to look as if they'd been going past.`)
        : name ? `When you open the door, ${name} is sitting on the floor outside it.` : `The log's open in front of you. It has the time in it, and the bearing. Then there's a space for what you said, and it's waiting.`;
      const said = lastVoices({
        vess: `"What did you say?" says Vess. "I've heard a lot of last ones. It's never what you'd think."`,
        elias: `"It's for the log," says Elias. He has a pencil. "What did you tell them?"`,
        amara: `"Well?" says Amara. "You can't leave a person standing in a corridor and not tell them, love."`,
        jiro: `"Ninety seconds," says Jiro. "I timed it through the door. I couldn't make out the words. I did try."`,
        sela: `"I would like to know what was said about us," says Sela, "if we were in it."`,
        lena: `"I've told people worse things in less than ninety seconds," says Lena. "What did you say?"`,
        tomas: `"You don't have to tell us," says Tomas. He goes on waiting, with his whole face.`,
        mira: `"I could get it out of the buffer," says Mira. "I thought that I'd ask you first."`
      }, orderApart() ? 1 : 2);
      return said ? `${t}\n\n${said}` : t;
    },
    choices: () => {
      const alone = nearlyAlone(), name = lastOneName();
      return [
        { text: "\"Everybody's name. The dead as well.\"", flag: "roll", reply: [!alone ? `Nobody says anything for a bit. Then somebody asks you how you said theirs, and you have to do all of them again.`
          : name ? `${name} asks you to say them again. You do, and you both listen to them.` : `You write them all down. It fills the space, and it goes on into the margin.`] },
        { text: "\"What we got wrong, in order. So that nobody has to do it again.\"", flag: "wrong", reply: [!alone ? `"All of it?" somebody says. The first nine, you tell them, and then the time ran out. There's a silence. Then they start trying to guess which nine.`
          : name ? `"All of it?" says ${name}. The first nine, you say, and then the time ran out.` : `You'd got as far as the ninth when the time ran out. You write down the tenth, so that it's somewhere.`] },
        { text: alone && !name ? "Nothing. You held the microphone out, so that they could hear the ship." : "\"Nothing. I held the microphone out, so that they could hear us.\"", flag: "us", reply: [alone ? (name ? `${name} thinks about that. "I dropped a pan," says ${name}.` : `You write: NOTHING. It looks wrong. You add: SHE SOUNDED WELL.`)
          : orderApart() ? `They think about what there was to hear. It can't have been much. Nobody had been talking.`
          : `They all think back to what they were doing at the time. Somebody had dropped a pan. Somebody had been singing, and now wishes that they hadn't.`] }
      ];
    }
  },

  endure: {
    image: "images/rogue_planet.jpg",
    text: () => {
      const alone = nearlyAlone(), name = lastOneName();
      let t = toldThird() ? `${THIRD_LATE.order_endure()}\n\n` : `The planet goes by on a Thursday.

First the stars go out along the bottom of the window, one at a time. Then there's a whole piece of the sky with none in it. It takes about forty minutes to go past. If you'd lit the drive, you'd be on your way down to it by now.\n\n`;
      t += !alone ? (orderApart() ? `Nobody was told to come and look. They're all here, and nobody's standing very near to anybody.` : `Nobody was told to come and look. They're all here.`)
        : name ? `You didn't tell ${name} that you were coming to look at it, and ${name} didn't tell you.` : `You've brought a blanket. It's a good window.`;
      const said = lastVoices({
        jiro: `"It's where I said it would be," says Jiro. He's pleased, and he'd rather not be.`,
        tomas: `"I'd got as far as the first morning," says Tomas. "What we'd have for breakfast, and who'd go out. I hadn't thought about the rest of it."`,
        mira: `"She's leaning," says Mira. She has her hand on the wall. "Toward it. It's a tenth of a degree. I'll put her back."`,
        sela: `"I am waving to it," says Sela. "It is only polite."`,
        amara: `"Not a light on anywhere," says Amara. "We'd have had to bring our own, love."`,
        vess: `"I've watched a lot of things go by," says Vess. "Move over. I can't see."`,
        lena: `"It's smaller than I thought," says Lena. "They mostly are, once you've got them on the table."`,
        elias: `Elias has been watching it for a light. "Nobody there," he says. "I'd have wanted to check."`
      }, orderApart() ? 1 : 2);
      return said ? `${t}\n\n${said}` : t;
    },
    choices: () => {
      const alone = nearlyAlone(), name = lastOneName();
      return [
        { text: "Stay until the last star's back.", flag: "stars", reply: [`They come back one at a time, down the left-hand side. One of them takes so long that you start to worry about it. Then it's there too.`] },
        { text: "Say goodbye to it.", flag: "bye", reply: [`"Goodbye, then," you say. It sounds ridiculous. ${!alone ? (orderApart() ? `Nobody else says it.` : `Then somebody else says it, and then they all do, not quite together.`) : name ? `Then ${name} says it too.` : `You say it again, a bit louder.`}`] },
        { text: "Go and put the water on.", flag: "water", reply: [alone && !name ? `By the time that it boils, there's nothing in the window but stars.` : alone ? `The water's nearly hot when ${name} comes in and sits down. Neither of you says what it looked like at the end.`
          : `The water's nearly hot when they start to come in. Nobody says what it looked like at the end. They want to know how long you'll be.`] }
      ];
    }
  }
};

// What the ending says of it, in place of the general line about that order. "" for a save from before it.
function orderEndingLine() {
  const f = state.flags, how = f.last_order, alone = nearlyAlone(), apart = orderApart(), who = orderHand();
  if (!(LAST_ORDERS[f.final] || []).includes(how) || how === "given" && !who) return "";
  return {
    self: `You turned the key yourself. It's still in the panel. There's nothing left for it to do.`,
    given: `${who && crewFirstName(who)} turned the key. You gave the order, and people get the two mixed up.`,
    all: alone ? `You turned the key together, one hand on top of the other.` : apart ? `You all turned the key, with one finger each. It's the last thing that this crew did at the same time.`
      : `You all turned the key, with one finger each. There's an argument about whose finger did it.`,
    said: `You said all of their names before you turned the key.`,
    pocket: `You gave up on getting there, and spent it on being warm. The key to the drive is in your pocket. You've worn the edges off it.`,
    spoons: `You gave up on getting there, and spent it on being warm. The key to the drive hangs in the galley with the spoons. It opens tins.`,
    left: `You gave up on getting there, and spent it on being warm. The key to the drive is still in the wall. ${alone ? `Now and then you go and turn it, and listen, and turn it back.` : `Now and then somebody goes and turns it, and listens, and turns it back.`}`,
    roll: `One last message went out, and it was everybody's name. It takes ninety seconds to say all of you.`,
    wrong: `One last message went out. It was a list of what you'd got wrong, in order, and it got as far as nine.${alone ? "" : ` People still can't agree about ten.`}`,
    us: `One last message went out, and there's nobody talking in it. ${alone ? `There's a fan, and a pump, and breathing.` : apart ? `There's a door, and then there's another door.` : `There's a pan being dropped, and somebody laughing at whoever dropped it.`}`,
    stars: `The planet went by on a Thursday. You stayed until the last of the stars had come back. Then it was Friday.`,
    bye: `The planet went by on a Thursday. ${alone || apart ? `You said goodbye to it.` : `You all said goodbye to it.`} It's the only place you've ever left without having been there.`,
    water: `The planet went by on a Thursday. You'd gone to put the water on.${alone ? "" : ` When people talk about that night, they talk about the supper.`}`
  }[how];
}

registerScenes({

  // PRE: orderScene() | WRITES: last_order by choice | DEATH: none
  // IMAGE: images/drive_key.jpg, or REUSE corridor_pressure_3.jpg, corridor_variant_3.jpg, rogue_planet.jpg (people-free)
  order_out: {
    get image() { return (ORDER_OUT[state.flags.final] || ORDER_OUT.hold).image; },
    onEnter: () => orderScene() ? undefined : lastScene(),
    text: () => (ORDER_OUT[state.flags.final] || ORDER_OUT.hold).text(),
    get choices() {
      return (ORDER_OUT[state.flags.final] || ORDER_OUT.hold).choices().map(({ flag, ...c }) => ({ ...c, next: lastScene(), flag: { last_order: flag } }));
    }
  }
});
