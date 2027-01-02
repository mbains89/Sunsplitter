// Sunsplitter — scenes-166.js
// SUN-PLANET-YEAR-02: part two of the year on the ground, two houses. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamps_list, lamps_visit
// SPINE: year_month (src/scenes-165.js) → lamps_list → lamps_visit → lamps_night (167) → lamps_rule → lamps_sled (168) → lamps_pod → lamps_stones (169)
//   → lamps_cold → lamps_share → lamps_page (170) → long_cells (171).
// PRECONDITIONS: flags.year go and flags.year_split, so there are two houses with somebody in each of them. To take part two out: year_month's button goes to ending_check.
// STATE WRITES: flags.lamps_heater (them | us | share), flags.lamps_visit (wash | ask | say). Affinity only, and no effects.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes out of lampsMine or lampsTheirs, the living.
// IMAGE: REUSE images/galley.jpg and images/room_kitchen.jpg (people-free). Wanted: the warm house from inside.
// CHRONOLOGY: day seventy-six and day eighty-three on the ground.
// ═════════════════════════════════════════════════════════════════

// Who lives with you, and who lives at the other lamp. Closest first.
function lampsSides() {
  const { ship, warm, you } = yearSplit(), order = yearHere(), by = keys => order.filter(who => keys.includes(who));
  return you === "ship" ? { mine: by(ship), theirs: by(warm), you } : { mine: by(warm), theirs: by(ship), you };
}
const lampsMine = () => lampsSides().mine;
const lampsTheirs = () => lampsSides().theirs;
const lampsOnShip = () => yearSplit().you === "ship";
const lampsThere = () => lampsOnShip() ? "the warm house" : "the ship"; // where the others are
const lampsIs = (keys, one, more) => keys.length === 1 ? one : more;
const lampsSay = (who, words) => who && words ? [{ who, text: `${crewFirstName(who)}: ${words}` }] : [];
// Who does the talking over there. Nobody appointed them: it's whoever gets to the radio first, and it isn't always the same one.
function lampsHead(turn = 0) { const there = lampsTheirs(), list = ["elias", "jiro", "amara", "mira", "tomas", "lena", "sela", "vess"].filter(who => there.includes(who)); return list[turn % list.length] || ""; }
// Somebody in your own house, to say what it costs: whoever isn't with you comes first, and isn't asked about it in bed.
function lampsNear(turn = 0) { const mine = lampsMine(), love = doorPeople(), list = [...mine.filter(who => !love.includes(who)), ...mine.filter(who => love.includes(who))]; return list[turn % list.length] || ""; }
function lampsFit(keys) { return keys.filter(who => who !== childWho()); }

const LAMPS_LIST = {
  elias: `We need the spare heater. Ours cuts out. It's done it nine times. That's the list.`,
  jiro: `It's about the heater. Ours goes off for nine minutes in every hour. I've timed it. I wondered if you were using the spare one.`,
  amara: `Hello, love. We're after the spare heater. Ours goes off whenever it likes, and there are people here who don't.`,
  mira: `I need the spare heater. The relay on this one sticks. I've cleaned it four times. I ought to have checked it before we split them up.`,
  tomas: `Good evening. I hope that you've eaten. It's about the spare heater. Ours goes out at night, and we've all been sleeping in one heap.`,
  lena: `I want the spare heater. I've got people here with blue fingernails, and I don't like the color. That's the whole message.`,
  sela: `Good evening. Our heater stops, and then it begins again. We would like the spare one. We do not like to ask, and we are asking.`,
  vess: `Hello, this is the other house! Status: cold, some of the time. The heater stops, and we all look at it. Could we have the spare one?`
};
const LAMPS_MIND = {
  elias: `If we give it away, there isn't a spare. I'd still give it. I want you to know what you're giving.`,
  jiro: `We've used it on six nights out of seventy-six. I've got a chart. It doesn't say which night comes next.`,
  amara: `Don't look at me. My seedlings are on top of it. I'd give it to them, love, and I'd call them every name there is while I did it.`,
  mira: `It's for when ours breaks, and ours will break. I can't tell you when. I'd like to be able to.`,
  tomas: `I've been proving the dough beside it. I know that isn't a reason. I only thought you'd want to know who would mind, and it's me.`,
  lena: `My hands stop working in the cold, and I need them if anybody's cut. I'm not saying no. I'm telling you what it costs.`,
  sela: `I sit beside it in the evenings. I would give it to them. I would also be cold. I thought that you should hear both.`,
  vess: `I've given it a name. Is that a problem? It's called Gerald. I still think that Gerald should go where he's needed.`
};
const LAMPS_GOT = {
  elias: `It's in. It's running. We hadn't thought that you'd say yes. I had told them not to count on it.`,
  jiro: `It's nineteen degrees in here. I've written it down, and then I wrote it down again, because I liked it.`,
  amara: `I've my coat off, love! I've my coat off for the first time since the landing. I won't tell you what else.`,
  mira: `It fits. I'd cut the bracket before I asked you. I was hoping. I don't often do that, and I'd like you to know that it was unpleasant.`,
  tomas: `There's a loaf on its way back to you on the sled. It won't be warm when it gets there. It was very warm when it left.`,
  lena: `Pink. Every nail. I've been round twice to look. Tell whoever's cold over there to wear a hat.`,
  sela: `Everybody here has gone to sleep. I am the only one awake, and I wanted to tell somebody that it is warm.`,
  vess: `Status: warm! All of the time! There was a name on the side of it, in pencil, so we've kept that.`
};
const LAMPS_MENDED = {
  elias: `It's holding. It took five nights. I'd have said no as well, if I'd had only the one.`,
  jiro: `It's down to one minute in the hour. I've kept the minute. We all stop talking and look at it. It's become a sort of custom.`,
  amara: `It's going, no thanks to you, Commander. Well. Some thanks to you. You've a nice voice for reading out a manual.`,
  mira: `It was the relay, and a bit of sock. I don't know whose sock. It's holding. I'd sooner have had the spare.`,
  tomas: `It's mended, thank you. I'm sure that you had your reasons. We've rather got used to the heap, in any case.`,
  lena: `It works. I've still got two blue thumbs here, and I've told them both who said no. I thought that was fair.`,
  sela: `It works now. I was angry for three of the evenings. On the fourth I found that I was looking forward to the manual.`,
  vess: `Status: mended! I got to hold the screwdriver. I liked the bit where you did the voice for WARNING.`
};

// What they've made of the place without you.
const LAMPS_PROUD = {
  elias: `One door. It opens outward. I asked everybody first. I hadn't done that before. It took an hour, and they chose the one that I'd have picked.`,
  jiro: `There's a window on the north side. It doesn't show anything. I look out of it at noon. Somebody's always there before me, now.`,
  amara: `Shoes off, love, that's a clean floor. Do you know that I haven't raised my voice in four days? I frightened myself.`,
  mira: `The table's three millimeters out of true. I've left it. I'm finding out if I can. It's been nine days.`,
  tomas: `We've cut the corners off the table. You'd be surprised how much more people say when nobody's at the end of it.`,
  lena: `Wash your hands. I've had nothing to do since Tuesday. Nobody's bleeding, nobody's coughing. I may have to learn to knit.`,
  sela: `Nobody reads out a list here. Each of us says one thing that we did today. It is a better supper. I say that as a person who likes lists.`,
  vess: `I've got a step! Outside the door! I sat on it yesterday for the whole of an air bottle, and somebody came past, and I said good morning.`
};
// Asked how they are. [if they'll still do as you ask, if they're wary of you]
const LAMPS_HOW = {
  elias: ["I sleep now. Six hours. I lie there and listen for the alarm, and there isn't one, and then it's morning. Nobody warned me about that.", "I'm well. I'm better here. I don't have to wonder what you're going to ask for. I thought you'd want it straight."],
  jiro: ["I'm very well. I've been wanting to tell somebody that the floor's level, and everybody here knows it already.", "I'm well, thank you. It's easier to think nicely of you at nine kilometers. I worked out the distance, rather. I wouldn't come closer yet."],
  amara: ["Lonely, a bit. Isn't that stupid? There isn't a minute in the day when somebody isn't sitting on me. I miss who I'm used to fighting with.", "I'm grand, Commander. No. I'll tell you, since you asked. I laugh more here. I noticed it, and I thought that somebody ought to tell you."],
  mira: ["I've run out of things to mend. I mended something twice. Then I came and sat down with the others, and it was all right. I want to do it again.", "I'm all right. I don't check what you've ordered any more, because you haven't ordered anything. I didn't know how much of my day that was."],
  tomas: ["Oh, I'm very well. I fret about whether you lot are eating. I look at the lamp and I think, have they had anything green.", "I'm quite well, thank you for asking. People here tell me things. I think they may have been a little bit afraid to, before."],
  lena: ["Dying, on schedule. Apart from that I've never been better. I laughed at breakfast. It hurt. I'd do it again.", "I'm still angry with you, and I'm still glad that you've got all of your fingers. Show me. Good. Now go and annoy somebody else."],
  sela: ["I am happy. I am also homesick, and I do not know for which house. Nobody had told me that a person could have that.", "I am well. I do not think about you every day now. I used to, because I was angry. I thought that you would like to know that it gets less."],
  vess: ["Status: good. Status, actually: homesick. I've only just got a home, and I'm sick for the other one. Is that normal? How many can you have?", "I'm all right. Nobody's told me to hold position for two weeks. I hold it anyway, sometimes, and then I remember, and I go and get a biscuit."]
};
function lampsQuiet() { const there = lampsTheirs(); return there[there.length - 1] || ""; } // the one who's furthest from you

registerScenes({

  // PRE: year_month | WRITES: lamps_heater, by choice | DEATH: none | IMAGE: REUSE images/galley.jpg (people-free)
  lamps_list: {
    image: "images/galley.jpg",
    onEnter: () => { if (state.flags.year !== "go" || !state.flags.year_split || !lampsHead()) return "ending_check"; },
    text: () => {
      const head = lampsHead(), near = lampsNear(), you = lampsOnShip();
      return [
        `Day seventy-six. At twenty-two hundred the lamp goes up at ${lampsThere()}, and down, and up. Tonight the radio comes on after it. Everybody at ${you ? "the table" : "your end"} stops eating.`,
        head ? `${crewFirstName(head)}: ${LAMPS_LIST[head]}` : ``,
        `There are three heaters in this world. Each house has one. The third one's for when something goes wrong, and it's here, because ${you ? "nobody thought to pack it" : "it was the first thing that you packed"}.`,
        near ? `${crewFirstName(near)}: ${LAMPS_MIND[near]}` : ``,
        `They can hear you breathing over there. What do you tell them?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const head = lampsHead(), near = lampsNear(), go = (key, text, reply, more = {}) => ({ text, next: "lamps_visit", flag: { lamps_heater: key }, ...more, reply });
      return [
        go("them", "They can have it. You'll manage with one.", [`It goes over on the sled, under two blankets. On the fourth night your own one stops. Everybody gets into the one bunk with their boots on, and nobody says I told you so until morning.`, ...lampsSay(head, LAMPS_GOT[head])], head ? { affinity: { [head]: 3 } } : {}),
        go("us", "It stays here. You'll help them mend theirs.", [`You read them the manual over the radio. It's two hundred pages long, and it takes five evenings. You can hear teeth, for the first two.`, ...lampsSay(head, LAMPS_MENDED[head])], near ? { affinity: { [near]: 1 } } : {}),
        go("share", "Ask both houses, now, over the radio.", [`It takes an hour and forty minutes, and everybody talks at once, and somebody cries, and somebody else gets the giggles. Then it's settled. They'll have it one week, and you'll have it the next.`,
          `So every seventh day the heater goes by on the sled, past halfway, with a label on it. The label says MIND MY FEET. It's in three people's handwriting.`])
      ];
    }
  },

  // PRE: lamps_list | WRITES: lamps_visit, by choice | DEATH: none | IMAGE: REUSE images/room_kitchen.jpg (people-free)
  lamps_visit: {
    image: "images/room_kitchen.jpg",
    text: () => {
      const head = lampsHead(1), there = lampsTheirs(), last = lampsQuiet(), sore = last && isWary(last), other = there.find(who => who !== head && who !== last), comp = lampsFit(lampsMine())[0], love = doorPeople().find(who => there.includes(who));
      return [
        `Day eighty-three. You walk over to ${lampsThere()}${comp ? `, with ${crewFirstName(comp)} on the other end of the rope` : `, with the sled`}. It takes most of a day. You haven't been inside since ${lampsOnShip() ? "they moved" : "you left"}.${love ? ` ${crewFirstName(love)} has hold of your sleeve before your helmet's off, and keeps it all through supper.` : ``}`,
        lampsOnShip() ? `It's four sheets of the ship, bolted together over warm rock. ${there.length === 1 ? "One person lives" : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][there.length]} people live`} in it. It smells of bread and feet. Everybody's in their socks, because of the floor.`
          : `They've shut off most of her, and moved into the galley. The bunks are along the wall, and there's washing over the stove. The floor still slopes. They've sawn the legs of the table to match.`,
        head ? `${crewFirstName(head)}: ${LAMPS_PROUD[head]}` : ``,
        other ? `${crewFirstName(other)}: ${LAMPS_PROUD[other]}` : ``,
        sore ? `There's a hook by the door for each of them, and one more. You ask whose it is. ${crewFirstName(last)} takes a coat off the floor and hangs it there, and doesn't say anything.`
          : `There's a hook by the door for each of them, and one more. COMMANDER, it says over that one. That's been crossed out, and under it somebody has put YOU.`,
        `Nobody has asked you what to do next, all evening. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const head = lampsHead(1), last = lampsQuiet(), sore = last && isWary(last);
      return [
        { text: "Wash the dishes. There's always that.", next: "lamps_night", flag: { lamps_visit: "wash" }, ...(head ? { affinity: { [head]: 1 } } : {}),
          reply: [`You get told that the cups go on the left. Then you get told again. They've got a way of doing it, and you're doing it wrong, and nobody is at all afraid to say so.`, `Somebody picks up a cloth and dries. By the end there are ${lampsTheirs().length > 1 ? "two people leaning on the counter" : "two of you leaning on the counter"}, talking about nothing, and nobody has gone to bed.`] },
        { text: `Ask ${last ? crewFirstName(last) : "somebody"} how it's going. Then wait for the answer.`, next: "lamps_night", flag: { lamps_visit: "ask" }, ...(last ? { affinity: { [last]: sore ? 4 : 2 } } : {}),
          reply: [...lampsSay(last, last ? LAMPS_HOW[last][sore ? 1 : 0] : ""), sore ? `You say thank you for telling me. It seems to be the right thing to say, or near enough. There's a cup of tea by your bed in the morning.` : `It's late when you get to bed. They've given you the good blanket, and told you that it's the spare one.`] },
        { text: "Say that it's nicer than yours. It's true.", next: "lamps_night", flag: { lamps_visit: "say" },
          reply: [`Nobody says anything. Then they all look at each other, and somebody starts to laugh. They'd been cleaning for two days. There's a cupboard that you're not to open, whatever happens.`, `You open it. It takes ${lampsTheirs().length > 1 ? "all of you" : "the two of you"} to get it shut again.`] }
      ];
    }
  }
});
