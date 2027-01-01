// Sunsplitter — ask-the-crew.js
// SUN-ASK-THE-CREW-01: a close crew is something you can spend. While cohesion is CLOSE_CREW or more, some of the big orders can be given a second way:
// the kind order, with the crew carrying the price of it themselves. It spares the hull or the food, it is paid in cohesion, and it's gone until
// the kind orders have brought the crew back up. So a kind order always has something to win, and a full number isn't the end of it.
//
// - ASK_THE_CREW[scene]: `as` picks the order that it copies out of the scene's own list, by what that one writes. It goes where that order goes, and writes the same, so
//   nothing later has to know of it. `row` is its price, [hull, cohesion, supplies], in the place of that order's row in BIG_NUMBERS.
// - who: whoever it hangs on. One of them who is wary of you won't do it (willDo, src/opinion-alarms.js): the button is there, and shut, and says so (L-113).
//   near: anybody else that the answer names. Without one of all these the button isn't there.
// - Each row gives the ship as much as the hard order on its screen does, costs more cohesion, and hurts nobody: the price is that they're tired.
// - ONE NEW THING A SCREEN (SUN-LATER-UPDATE-01): it isn't there beside an order that only a later run has (other-orders.js), or where the screen has ASK_ROOM_FOR buttons already.
// - embryos: only for the vault, whose orders have a price of their own in them.
// PRECONDITIONS: a run with big orders. STATE WRITES: crew_carried ("1" to "9"), how many times they've done it; otherwise only what the copied order writes.
// READ BY: What Remains (whatRemainsCarriedFact). DEATH EXPOSURE: none.

const CLOSE_CREW = 75, CREW_CARRIED_MAX = 9, ASK_ROOM_FOR = 5;
const crewSays = (who, text) => ({ who, text });

const ASK_THE_CREW = {
  hydroponics: { as: c => c.flag.hydro === "full", who: ["amara"], row: [2, -14, 16], text: `Light the whole bay. Ask everybody else to live in the dark.`,
    reply: [`The bay comes up blue-white, and humming. Everywhere else goes dark, and it stays dark. By the third day people have stopped saying sorry when they walk into each other.`,
      crewSays("amara", `Amara: They've given up every lamp they had, for a lot of beans. I'd not ask them for anything else this week, love.`)] },
  power_crisis: { as: c => c.flag.power === "risk", who: ["mira"], row: [14, -16, 4], text: `Ask Mira for another way. Everybody takes turns to watch it.`,
    reply: [`Mira's third way runs hot, and somebody has to look at it every two hours, day and night. There's a list by the door. This time there's a different name in every box.`,
      crewSays("mira", `Mira: It hasn't slipped once. Nobody has slept for four hours together, and two of them have stopped speaking. But it hasn't slipped once.`)] },
  coolant_trade: { as: c => c.flag.coolant === "medical", who: ["lena", "mira"], row: [14, -14, 0], text: `Give it to Lena. Ask everybody to cool the pump by hand.`,
    reply: [`Lena takes the whole hour, and Mira keeps all ten fingers. Down on the lower ring they carry water to the pump in buckets, for three nights. It's forty steps each way, and somebody has counted them.`,
      crewSays("mira", `Mira: It's colder than it has been since the launch. They did that for two fingers. I'm not going to cry. It's the coolant.`)] },
  seal_or_food: { as: c => c.flag.feedstock === "food", who: ["amara"], near: ["elias"], row: [6, -16, 14], text: `Make the food. Ask everybody to take a night at the seal.`,
    reply: [`There are two people at the Deck 4 door every night now, with a mallet and a roll of tape. It isn't mended, but it doesn't get any worse. At supper they fall asleep over full bowls.`,
      crewSays("amara", `Amara: It was my turn last night. Elias gave me his blanket, and then he stood there for an hour, in case I did it wrong.`)] },
  vault_sacrifice: { as: c => c.flag.vault_sacrifice === "living", who: ["amara", "sela"], row: [4, -18, 4], embryos: -12, text: `Save the ring. Ask everybody to take a tray to bed.`,
    reply: [`They come up out of the vault in a line, with a tray each, and they get into their bunks with them. Nobody's allowed to turn over. It isn't enough for all of the rows, but it's enough for most of them.`,
      crewSays("sela", `Sela: I have told mine all of our names. Nobody has slept. I do not think that you can ask them for this twice.`)] },
  act2_tether_sighting: { as: c => c.next === "act2_tether_rush", who: ["amara"], row: [8, -16, 4], text: `Catch it fast. Ask everybody for their mattress.`,
    reply: [`They go past you down the corridor, each with a mattress over their head, and they lash them round the collar, where the garden's going to hit. Nobody will sleep on one of those again.`,
      crewSays("amara", `Amara: Mine's the one with the tea on it. I'm to lie on the floor for the rest of my life, so, and he'd better be worth it.`)] },
  vess_signal: { as: c => c.next === "vess_boarding" && !(c.effects && c.effects.supplies), who: ["mira"], row: [8, -16, 6], text: `Bring Vess aboard. Ask everybody to hold the collar steady.`,
    reply: [`Everything's off, and it's dark, and everybody aboard is down at the collar with both hands on it. They hold it for an hour, until the weld's cold, and then they carry her stores across.`,
      crewSays("mira", `Mira: There's hardly a mark on it. Somebody tell them that they can let go. I've told them twice. I don't think that they can feel their hands.`)] },
  rounded: { as: c => c.flag.rounded === "his", who: ["jiro"], row: [6, -14, 2], text: `Turn on Jiro's number. Everybody stands by with a patch.`,
    reply: [`She comes round. Something as big as a house goes past the window. Then the small pieces come, for two hours, and wherever one gets in there's somebody there with a patch and a hammer.`,
      crewSays("jiro", `Jiro: Thirty-one holes, and thirty-one patches. I rounded one number. I'd like it if nobody was nice to me about it until tomorrow.`)] },
  red_light: { as: c => c.flag.red_light === "moved", who: ["sela"], row: [6, -14, 2], text: `Wake everybody. Pass the row out by hand.`,
    reply: [`There isn't room in there to turn round, so nobody does. The trays go back over people's heads, from hand to hand, all the way out to the ladder. It's two hours before anybody can put their arms down.`,
      crewSays("sela", `Sela: None. I have counted them again. We have lost none. They were all asleep, and they all came, and it was my tape.`)] },
  good_night: { as: c => c.flag.good_night === "talked", who: ["vess"], row: [6, -16, 6], text: `Have Vess keep it talking. Everybody else goes out with a bar.`,
    reply: [`Vess says good night to it for three hours, in every way that she knows. Outside there's a row of people on the hull, leaning on iron bars. At last the claw opens, and they get to keep a piece of it.`,
      crewSays("vess", `Vess: It said good night to all of you by name. I'd told it about you. Nobody's laughing yet. I think that it'll be funny next week.`)] },
  act3_lethal_elias_order: { as: c => c.flag.said_elias === "brace", who: ["elias"], row: [6, -18, 8], text: `Blow the brace off. Everybody helps to prop the frame.`,
    reply: [`The charges go off, and B-four bangs shut by itself. Then the frame starts to lean. All night people carry doors down from the shut decks, and they wedge them in, one behind another, until it stops.`,
      crewSays("elias", `Elias: It's eleven doors, holding up one door. It'll stand. I've ordered everybody to bed. Two of them were asleep on the stairs already.`)] },
  act3_lethal_mira_board: { as: c => c.flag.said_mira === "collar", who: ["mira"], row: [10, -18, 6], text: `Throw part of the drive away. Everybody helps to mend the rest.`,
    reply: [`A long piece of the drive goes past the window, turning over, with the cut end still red. Then everybody aboard learns to weld. It takes them four nights, and nobody has any eyebrows at the end of it.`,
      crewSays("mira", `Mira: I can tell who did which weld. They're terrible. They've all held. I'm not changing any of them. Nobody's to ask me why.`)] }
};

function crewIsClose() { return bigRun() && state.cohesion >= CLOSE_CREW; }
// The scene's buttons, with the crew's own way next to the order that it copies (showScene, src/engine.js).
function askTheCrew(id, list) {
  const ask = crewIsClose() && visibleLivingCrewCount() >= 3 && Object.prototype.hasOwnProperty.call(ASK_THE_CREW, id) && ASK_THE_CREW[id];
  const at = ask ? list.findIndex(c => !c.tag && ask.as({ ...c, flag: c.flag || {} })) : -1;
  if (at < 0 || list.some(c => otherRow(id, c)) || list.filter(choiceHasItsPeople).length >= ASK_ROOM_FOR || !choiceHasItsPeople(list[at]) || ![...ask.who, ...ask.near || []].every(isAlive)) return list;
  const { effects, requires, reply, ...order } = list[at], carried = Math.min(CREW_CARRIED_MAX, Number(state.flags.crew_carried || 0) + 1);
  const made = { ...order, text: ask.text, reply: ask.reply, tag: "carried", flag: { ...order.flag, crew_carried: String(carried) } };
  const no = ask.who.find(isWary); if (no) made.requires = willDo(no);
  if (ask.embryos) made.effects = { embryos: ask.embryos };
  return [...list.slice(0, at + 1), made, ...list.slice(at + 1)];
}
// Its price, for orderRow (src/big-orders.js).
function askedRow(id, choice) { return choice.tag === "carried" ? ASK_THE_CREW[id].row : null; }

// In the menu of cohesion, at the top of the screen.
function closeCrewRule(stat) {
  if (stat !== "cohesion" || !bigRun()) return "";
  return crewIsClose() ? ` While it's ${CLOSE_CREW}% or more, they'll sometimes carry the price of an order for you. It tires them out, and kind orders bring them back.`
    : ` At ${CLOSE_CREW}% or more, they'll sometimes carry the price of an order for you.`;
}
function whatRemainsCarriedFact() {
  const times = Number(state.flags.crew_carried || 0);
  return !times ? "" : times === 1 ? "Once, your crew carried the price of an order for you." : `Your crew carried the price of your orders for you, ${times === 2 ? "twice" : ["three", "four", "five", "six", "seven", "eight", "nine"][times - 3] + " times"}.`;
}
