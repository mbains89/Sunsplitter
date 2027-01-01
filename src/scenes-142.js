// Sunsplitter — scenes-142.js
// SUN-LET-THEM-TALK-01: in four group scenes the Commander can say nothing, and the talk goes on without them. The buttons change,
// and sometimes the crew settle it by themselves. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: talk_on
// SPINE: no fixed place. Reached only by "Say nothing" (talkOffer) in private_stores, coolant_trade, act3_reckoning_briefing and
//   both_right (its three pairs), and it leaves for where that scene was going. Always optional: one more tap, or two.
// TALKS[key]: from (the scene), who (everybody it needs; the offer isn't made without them), and one entry for each time that
//   nothing is said: text, and the orders that are left then.
// STATE WRITES: flag talk ("<key>-1" | "<key>-2"); everything else is what the scene's own answers write (stores, coolant, both,
//   said_brief), with the declared effects.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: `who`, and isAlive for anybody else.
// WHAT SILENCE COSTS: nobody is asked for anything they'd have been given. Lena and Tomas don't settle it. Mira settles it at her own price.
// IMAGE: the one that the scene has.
// ═════════════════════════════════════════════════════════════════

const TALKS = {
  // Elias and Amara, about food that isn't theirs. He has the keys, or he has bought a padlock.
  stores: { from: "private_stores", who: ["elias", "amara", "lena"], says: [
    { text: () => {
      const keys = state.flags.elias_power === "high", who = storesKeepers();
      return `You don't say anything. It goes on for so long that the door opens, and it's Amara.

"If it's about the food in the bunks, love, ${who.includes("amara") ? "I'm one of them" : "I've known for a week"}," she says.

"Then you should have told me," says Elias.

"I should, of course. And you'd have had to do something about it, and you'd have hated it." She looks at his hand. "What's that you've got?"

It's ${keys ? "the keys" : "a padlock"}. He has been holding ${keys ? "them" : "it"} the whole time.

"It's a rule," says Elias. "If I know, and I don't do anything, then it isn't one."

"You're hungry," says Amara. "That's all that's wrong with you. You're hungry, and you're cross with yourself for smelling it."`;
    }, orders: () => [
      sameOrder("private_stores", 0, "\"Elias is right. It all comes in, tonight.\""),
      sameOrder("private_stores", 1, "\"Amara's right. We didn't notice.\""),
      sameOrder("private_stores", 2, "\"Then we'll put it to everybody.\"")
    ] },
    { text: () => {
      const keys = state.flags.elias_power === "high", own = storesKeepers().includes("lena");
      return `Lena has come for a box of dressings, and she's had to stand there and wait for it.

"You want somebody to tell you that it's wrong," she says to Elias, "and you want somebody to tell you that it's kind," she says to Amara. "It's food. I weigh all of you on Sundays. ${own ? "I've got a tin of mints in with the death certificates, and I have one when I've signed one. Nobody has got fat." : "Nobody has got fat."}" She takes her dressings, and she goes.

It's quiet for a while. Then Elias puts ${keys ? "the keys" : "the padlock"} down on the table. "They can lock it up themselves," he says, "if they want it locked."

Amara takes something out of her sleeve and holds it out to him. It's half a ration bar. He looks at it. He eats it standing up.

Neither of them has looked at you for some time.`;
    }, orders: () => [
      sameOrder("private_stores", 1, "Leave it there.", { effects: { cohesion: 4, supplies: -3 }, trust: { elias: 2, amara: 2 }, reply: [{ who: "elias", text: `${state.flags.elias_power === "high" ? "The keys are back on his belt in the morning. There's one fewer of them. It was the one for the food locker." : "The padlock is on the tool locker in the morning, where there's never been one."}` }] }),
      sameOrder("private_stores", 0, "\"Pick that up, Elias. It all comes in, tonight.\"")
    ] }
  ] },

  // Mira and Lena, about the last tank. Nobody stops them, so it's settled by the one who minds least about the arm.
  coolant: { from: "coolant_trade", who: ["mira", "lena"], says: [
    { text: () => `You don't say anything. They both look at you, and then they stop looking at you.

"Make a fist," says Lena.

Mira makes most of one. "I can hold a wrench with that," she says.

Lena: You can't feel it.

"I look at it," says Mira. "How long is an hour, if you don't stop to talk?"

"An hour," says Lena. "How long is tonight?"

Mira thinks about it. She puts her good hand on the tank, to feel how full it is. "It's until about four in the morning," she says.`,
    orders: () => [
      sameOrder("coolant_trade", 0, "\"The pump. I'll hold your arm still.\""),
      sameOrder("coolant_trade", 1, "\"Lena gets it. Take the hour.\""),
      sameOrder("coolant_trade", 2, "\"Half each. Be quick.\"")
    ] },
    { text: () => `"It's my arm," says Mira. "So I think that it's my tank."

"It's my patient," says Lena.

"Then you can have her for four minutes. I've got four minutes." She has already begun on the valve, with the hand that works. The tank starts to empty into the loop. You can hear it go.

Lena looks at that for as long as it takes to breathe in. Then she kicks a stool across. "Sit," she says. "Arm on the bench. It's going to be exactly as bad as I said."

Mira sits. She puts her arm on the bench. She looks round for something to look at, and it's you.`,
    orders: () => [
      sameOrder("coolant_trade", 0, "Hold Mira's arm still.", { requires: undefined, effects: { integrity: 8, supplies: -2, cohesion: -4 } }),
      sameOrder("coolant_trade", 2, "Shut the valve. \"Half. You're not doing that warm.\"")
    ] }
  ] },

  // Everybody who's there, about the date. There is nothing to decide, and they don't go to bed.
  brief: { from: "act3_reckoning_briefing", who: ["jiro", "lena", "sela"], says: [
    { text: () => {
      let t = `You don't say anything. As a rule that empties a room, and tonight nobody goes.`;
      if (isAlive("elias")) t += `\n\n"Three days," says Elias. "That's one turn of the watch."`;
      if (isAlive("mira")) t += state.embryos < 65 ? `\n\n"You'd want a fuller vault than ours," says Mira. "I know that. I've started on the sum for the drive anyway. I can't see a date and not do it."` : `\n\n"One go," says Mira. "I've never got anything right in one go. I'd like there to be a practice planet."`;
      t += isAlive("tomas") && isRecovered("tomas") ? `\n\n"What happens if we miss it?" says Tomas. "I'd sooner that somebody said it, and then we'll all have heard it."` : `\n\n"Say what happens if we miss it," says Lena. "Out loud. Then we've all heard it."`;
      return `${t}\n\n"Nothing happens," says Jiro. "It goes by, and I wipe it off the board."`;
    }, orders: () => [
      sameOrder("act3_reckoning_briefing", 0, "\"That's enough for one night. Bed. You as well, Jiro.\""),
      sameOrder("act3_reckoning_briefing", 1, "\"What's down there?\""),
      sameOrder("act3_reckoning_briefing", 2, "Go after Amara.")
    ] },
    { text: () => `"Would we be able to see it?" says Sela.

"For about a day," says Jiro. "You'd want the windows on the left."

"Then I will be at the window on the left," says Sela. "Please tell me which day."

"Somebody save me a seat," says Lena.

It takes a moment for that to go round. Jiro looks at the date on his own chart, and then he turns the pencil the right way up. LEFT, he writes, next to it. Under that he writes LENA, and he draws a small square, for the seat.

After that they go, one at a time. Nobody has told them to.`,
    orders: () => [
      { text: "Turn the lamp down, and help him with the charts.", next: "observation_nightshift", effects: { cohesion: 2 }, affinity: { jiro: 2 } },
      sameOrder("act3_reckoning_briefing", 2, "Go after Amara.")
    ] }
  ] },

  // both_right, one for each pair. Vess and Elias settle it, and Jiro does, and Lena and Tomas don't.
  door: { from: "both_right", who: ["vess", "elias"], says: [
    { text: () => `You don't say anything to him, so he doesn't go. Then the hatch opens about as wide as a hand, and it's Vess. She has left her pencil behind.

Neither of them had planned on this.

"It's me that shuts it," says Elias.

"I know," says Vess. "I log it. You're very punctual."

"It's for the air. If that row goes."

"Confirmed," says Vess. "I've been aboard one that went." Half a beat. "I was on the right side of the door. I was on the right side of it for six years."

Elias looks at the hatch, and then at the hand that he shuts them with.`,
    orders: () => [
      sameOrder("both_right", 0, "\"Leave it open for her, Elias.\""),
      sameOrder("both_right", 1, "\"An hour open, an hour shut. All night.\""),
      sameOrder("both_right", 2, "\"He's right about the air, Vess.\"")
    ] },
    { text: () => `"How loud does it have to be?" says Elias.

She gives that some thought. "Breathing's plenty," she says.

He goes away. You and Vess look at your desk. When he comes back he has the two handsets off the gate, the ones that people used to shout into. "One goes up in the row," he says. "One goes by your ear. I shut the door, and you've still got everybody."

Vess turns hers over. "It'll pick up the snoring," she says.

"It goes both ways," says Elias. "So we'd know if you'd stopped."

She looks at him for much too long, and then not at all. They've got as far as who has to climb up and fix it to the ceiling. Nobody has asked you anything for a good five minutes.`,
    orders: () => [
      { text: "Find them a screwdriver.", next: "lives_back", effects: { cohesion: -1 }, flag: { both: "door_talk" }, trust: { vess: -2, elias: -2 }, affinity: { vess: 1, elias: 1 },
        reply: [`It works. They tell everybody how they did it, and you aren't in it. For a week nobody brings you anything at all. They sort it out in the corridor.`] },
      sameOrder("both_right", 2, "\"No wires. It gets shut at ten, like all the others.\"")
    ] }
  ] },
  sit: { from: "both_right", who: ["lena", "tomas"], says: [
    { text: () => `You don't say anything. Tomas takes it for a yes, and then for a no, and then he gets up and goes to ask her himself. You go after him.

"You knew that I was out there," he says.

"You turn four pages a night," says Lena.

"It's a very hard book."

"It's a pump, Tomas."

He sits down on the chair. It's still outside, so he has to say it through the hatch. "I used to say good night to the door, in the annex," he says. "I'd have given a great deal for somebody on the other side of it who was only pretending to read."`,
    orders: () => [
      sameOrder("both_right", 0, "\"Every other night, Tomas.\""),
      sameOrder("both_right", 1, "\"Let him sit there, Lena.\""),
      sameOrder("both_right", 2, "\"Go to bed, Tomas.\"")
    ] },
    { text: () => `"And I'd have given a great deal for a door," says Lena. "I've had somebody on the other side of a curtain for twenty years. They all wanted me to be all right. I've got two hours a night when I don't have to be."

Tomas doesn't say anything. He has the pump open on his knee, at the page.

They've both said all of it now, and it hasn't helped. It's only that each of them knows it about the other one. They look at you.`,
    orders: () => [
      sameOrder("both_right", 0, "\"Every other night.\""),
      sameOrder("both_right", 1, "\"He stays, Lena.\""),
      sameOrder("both_right", 2, "\"Leave her the two hours, Tomas.\"")
    ] }
  ] },
  count: { from: "both_right", who: ["amara", "jiro"], says: [
    { text: () => `You don't say anything. Amara goes over to the door with her cloth, and she stands there with it.

"If you take it down, they'll ask me," says Jiro. "They'll come one at a time, and they'll ask me what it is. I only wanted to write it once."

"And would that be so bad?" says Amara. "You'd have somebody to say good morning to."

He hadn't thought of that. You can see him have a look at it, from two or three sides.`,
    orders: () => [
      sameOrder("both_right", 0, "\"Wipe it off, Amara.\""),
      sameOrder("both_right", 1, "\"Put it on the inside of the cupboard. Whoever wants it can look.\""),
      sameOrder("both_right", 2, "\"It stays on the door.\"")
    ] },
    { text: () => `Jiro gets up. He holds out his hand for the cloth, and Amara gives it to him, and he does it himself. It takes him two goes. He's careful about the corners.

"If they ask me, I'm going to tell them," he says.

"I'd think less of you if you didn't, love," says Amara.

He stands there with the wet cloth, and he looks at the place. Then he looks round the galley for where a person would sit, if people were going to come and find him.`,
    orders: () => [
      sameOrder("both_right", 0, "Move up, so that he can have your end of the bench.", { effects: { cohesion: -2 }, trust: { amara: 1, jiro: -2 }, affinity: { amara: 2, jiro: -1 },
        reply: [`Two people come and ask him in the first week. He'd got ready for more than that. He tells them very well.`] }),
      sameOrder("both_right", 2, "\"Put it back, Jiro. It stays on the door.\"")
    ] }
  ] }
};

// One of the scene's own answers, in other words. What it costs and what it writes stay as they are unless `other` says so.
function sameOrder(id, n, text, other) { return { ...scenes[id].choices[n], text, ...other }; }
function talkNow() {
  const [name, n] = flagList("talk"), key = TALKS[name] ? name : "stores", at = Math.min(Number(n) || 1, TALKS[key].says.length);
  return { key, ...TALKS[key], last: at === TALKS[key].says.length, now: TALKS[key].says[at - 1] };
}
// The button that starts it, for the end of the scene's own list. An older run hasn't got it.
function talkOffer(key) {
  if (!eventOrderDrawn("act1") || !TALKS[key].who.every(isAlive)) return [];
  return [{ text: "Say nothing. Let them talk.", next: "talk_on", flag: { talk: `${key}-1` } }];
}

registerScenes({

  // PRE: "Say nothing" in one of the four | WRITES: talk, and what the chosen answer writes | DEATH: none | IMAGE: that scene's
  talk_on: {
    get image() { const { from } = talkNow(); return resolveSceneImage(from, scenes[from]); },
    text: () => talkNow().now.text(),
    get choices() {
      const talk = talkNow();
      return [...talk.now.orders(), ...(talk.last ? [] : [{ text: "Say nothing.", next: "talk_on", flag: { talk: `${talk.key}-2` } }])];
    }
  }
});
