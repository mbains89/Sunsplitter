// Sunsplitter — scenes-170.js
// SUN-PLANET-YEAR-02: twelve power cells, and the first night of the snow. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamps_share, lamps_page
// SPINE: lamps_cold (src/scenes-169.js) → lamps_share → lamps_page → long_cells (src/scenes-171.js). Part three, the long cold, begins from here.
// PRECONDITIONS: as in src/scenes-166.js.
// STATE WRITES: flags.lamps_share (ship | warm | even): what the Commander asked for. What they agreed to is lampsCells().
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker and every name is one of the living.
// IMAGE: REUSE images/ending_landfall_ice.jpg (people-free). Wanted: a second light, hardly to be seen, through falling snow.
// CHRONOLOGY: day one hundred and twenty-seven, and day one hundred and thirty.
// ═════════════════════════════════════════════════════════════════

// Who gets what: { ship, warm } out of twelve. Asking for more for your own house only works if you've got the last word (lampsRule, src/scenes-167.js).
function lampsCells() {
  const want = state.flags.lamps_share, mine = lampsOnShip() ? "ship" : "warm", selfish = want === mine;
  if (want === "even" || !want || (selfish && lampsRule() !== "you")) return { ship: 6, warm: 6, got: want === "even" || !want };
  return want === "ship" ? { ship: 8, warm: 4, got: true } : { ship: 4, warm: 8, got: true };
}
const SHARE_THEIRS = {
  elias: `We can do it on six. It'll be bad. We can't do it on four. I'm not asking you for eight.`, jiro: `On six cells it'd be four degrees indoors by the last week. On four cells I couldn't hold a pencil. I've tried it, in the cold store.`, amara: `I'm not going to beg, love. I'm going to stand here, and I'm going to look at you.`,
  mira: `Six runs the heater for fifteen hours a day. Four runs it for ten. I've got a list of what freezes at ten.`, tomas: `We'd manage, I expect. People do. I only want to say that there are some of us who'd manage less long than others.`, lena: `At four cells somebody loses toes. I can't tell you whose. I've got a guess.`,
  sela: `I do not want you to be cold so that I can be warm. I do not want to be cold either. I do not have an answer. I wanted to say both.`, vess: `I've done cold. I've done three weeks of cold on two cells. I got through it. I don't ever want to do that again.`
};
const SHARE_OURS = {
  elias: `There are more people in the one house than in the other. Somebody had better say that. I've said it.`, jiro: `The ship leaks more, and the rock helps the other one. It isn't the same eight. I thought that you'd want to know before you said a number.`, amara: `We could all pile into the one house, and kill each other by Wednesday. I'm only saying that somebody was going to say it.`,
  mira: `The vault has its own cells. I've checked. Nobody's touching those, so don't anybody look at me.`, tomas: `I've brought sandwiches. I know that nobody can take their head off to eat one. I wanted you to know that they're there, for after.`, lena: `If anybody else is ill, they go where the eight goes. I'm staying with my drawers. That part isn't up for discussion.`,
  sela: `Whatever we decide, I would like us to decide it while we can all see each other's faces.`, vess: `There won't be any radio. Whatever you pick, that's the last thing we get to do together for three weeks. So could it be a nice one?`
};
const SHARE_TOOK = {
  elias: `Eight. That's more than we asked for. I won't thank you. I'll have the door open for you when it stops.`, jiro: `I'd worked out what to say for six, and for four. I hadn't got anything for eight. I'll write to you.`, amara: `You absolute fool. Who taught you to add? Come here. If you freeze, I'll never speak to you again.`,
  mira: `That's two more than is fair. I've recounted them. I don't know where to put it. Thank you.`, tomas: `Oh, now. You can't. Well. You have. Take the sandwiches, at least. Take all of the sandwiches.`, lena: `That was medically stupid. Wear two hats. I'll be round the minute that it stops, and I'll count your toes myself.`,
  sela: `You have given us your warm. I will think about it every day, and I will not know how to bear it, and I will be warm.`, vess: `Eight? But then you've only got, no, I can count. I can count! Why would you do that?`
};
const SHARE_EVEN = {
  elias: `Six each. Nobody's happy. Good.`, jiro: `Six and six. I'd have liked there to be a better number. I did look.`, amara: `So we'll all be perished, and all be equal. My mother would've been very proud of that.`, mira: `Six. I'll get it to seven. Don't ask me how until I've done it.`,
  tomas: `That's right, I think. It's what I'd have done with a loaf.`, lena: `Six each. Then it's socks, soup, and everybody in one bed. I'm calling that treatment.`, sela: `Six and six. I am glad. I will be cold, and I will not be angry with anybody while I am.`, vess: `Status: even. I can do six. I can do six with people.`
};

registerScenes({

  // PRE: lamps_cold | WRITES: lamps_share, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  lamps_share: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const head = lampsHead(3), near = lampsNear(2), rule = lampsRule();
      return [
        `Day one hundred and twenty-seven. Everybody has come out to halfway again. This time there aren't any stars. There are twelve power cells in a row on the ice, and somebody has swept the snow off them.`,
        `A house wants eight, for three weeks. On six it's cold, and on four it's dangerous. You could all go into the one house, and everybody has thought of it. But a house with nobody in it freezes, and then there's only the one, for good. Three days from now there'll be no radio, and the sleds won't run.`,
        head ? `${crewFirstName(head)}: ${SHARE_THEIRS[head]}` : ``,
        near ? `${crewFirstName(near)}: ${SHARE_OURS[near]}` : ``,
        { lamp: `It'll go to a vote, one lamp each. They want to hear you first.`, each: `Neither house can tell the other what to do. So it has to be something that you can both say yes to.`, you: `You've got the last word. They gave it to you. They've all stopped talking.` }[rule],
        `Twelve cells. How do you share them out?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const head = lampsHead(3), near = lampsNear(2), ship = lampsOnShip(), rule = lampsRule(), ours = ship ? "ship" : "warm", other = ship ? "warm" : "ship";
      const go = (key, text, reply, more = {}) => ({ text, next: "lamps_page", flag: { lamps_share: key }, ...more, reply });
      return [
        go(other, `Eight for ${lampsThere()}. You'll take the four.`, [`Nobody says anything. Then your own people start to pick up the eight, two at a time, and put them on the other sled. Nobody had to be asked.`, ...lampsSay(head, SHARE_TOOK[head])], head ? { affinity: { [head]: 4 } } : {}),
        go("even", "Six each. Both cold, and both alive.", [`It takes five minutes. Six on the one sled, and six on the other. You'd all expected it to take the whole night, and nobody knows what to do with their hands.`, ...lampsSay(head, SHARE_EVEN[head])], { ...(head || near ? { affinity: Object.fromEntries([head, near].filter(Boolean).map(who => [who, 1])) } : {}) }),
        go(ours, `Eight for ${ship ? "the ship" : "the warm house"}, four for them. ${{ lamp: "They'd have to vote for it.", each: "They'd have to agree.", you: "You've got the last word." }[rule]}`,
          rule === "you" ? [`You say it. Nobody argues. ${head ? crewFirstName(head) : "Somebody"} picks up four of the cells, and puts them on the sled, and ties them down very carefully, and doesn't look at you while it's being done.`, `"We did say that you could," somebody says. It isn't said unkindly. It's a long walk home.`]
            : rule === "lamp" ? [`The lamps go up for it, and there's one. It's yours. The lamps go up for six each. It's everybody, and after a second it's you as well.`, ...lampsSay(head, SHARE_EVEN[head])]
            : [`"No," ${head ? `says ${crewFirstName(head)}` : `somebody says`}. That's all. Nobody's shouting. You all stand there and look at twelve cells. Then one of your own people picks up six of them, and puts them on the other sled.`, ...lampsSay(near, { elias: `It was always going to be six. You had to try. I wish you hadn't.`, jiro: `I'd put it at six each, before we came out. I didn't like to say.`, amara: `We're not doing that, Commander. Not to them. Not out here.`, mira: `Four doesn't work. I'd have had to sit in there and know what it was for them, to the degree.`, tomas: `I'm sorry, Commander. I couldn't have eaten, not once, for the whole of three weeks.`, lena: `I'd have been warm, and I'd have been counting their toes. No.`, sela: `I would not have been able to say their names at night. I am sorry. It is six.`, vess: `I know what four's like. Nobody's having four.` }[near])])
      ];
    }
  },

  // PRE: lamps_share | WRITES: none | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  lamps_page: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const { mine, theirs } = lampsSides(), cells = lampsCells(), ship = lampsOnShip(), ours = cells[ship ? "ship" : "warm"], far = doorPeople().filter(who => theirs.includes(who)), pod = state.flags.lamps_pod;
      return [
        `Day one hundred and thirty. It begins at supper. There isn't any wind. It only comes down, a flake at a time, and then it doesn't stop.`,
        `You've got ${LAMPS_NUMBER[ours]} cells${ours === 8 ? `, and it's warm, and nobody mentions it` : ours === 6 ? `. Everybody has a hat on indoors` : `. All the beds have been pushed into one room, and then into one bed`}. ${whatRemainsJoinNames(mine)} ${lampsIs(mine, "is", "are")} in here with you. ${{ eat: "There's an empty pod nailed over the stove, for luck.", plant: podHere() ? "There's a box of dirt by the heater, with five sticks in it. Everybody has sat up with it." : "The fifth stick is at the other house. People still ask after it.", send: podHere() ? "There's one piece of toast on the shelf, cut like a bean, and nobody's allowed to eat it." : "There's an egg cup on the shelf, and nobody's allowed to use it." }[pod] || ``}`.trim(),
        `${whatRemainsJoinNames(theirs)} ${lampsIs(theirs, "is", "are")} nine kilometers off, with ${LAMPS_NUMBER[12 - ours]}. ${far.length ? `You had one minute on the radio this afternoon, before it went. You and ${whatRemainsJoinNames(far)} spent it on saying nothing at all, and breathing.` : `The radio went this afternoon, in the middle of somebody's joke. Everybody's been trying to work out the end of it.`}`,
        `At twenty-two hundred you go out and hold up the lamp. You can't see your own hand. You stand there, and you look at where they ought to be, and it's black. Then there's something. It might be a light. It goes up, and down, and you lose it.`,
        `It'll be three weeks before you can be sure.`
      ].join("\n\n");
    },
    choices: [{ text: "Hold yours up a bit longer. Then go in.", next: "long_cells" }]
  }
});

// In the ending, for a run that has got as far as the snow (yearEndingText in src/scenes-160.js).
function lampsEndingText() {
  const { mine, theirs, you } = lampsSides(), cells = lampsCells(), f = state.flags, here = whatRemainsJoinNames(mine), there = whatRemainsJoinNames(theirs), one = stonesLost().length === 1;
  return `It has been a hundred and thirty days. It's snowing, and it'll go on for three weeks. There are two houses under it. ${you === "ship" ? `On the ship there's you, with ${here}, and ${LAMPS_NUMBER[cells.ship]} power cells. On the warm rock there's ${there}, with ${LAMPS_NUMBER[cells.warm]}.` : `On the warm rock there's you, with ${here}, and ${LAMPS_NUMBER[cells.warm]} power cells. On the ship there's ${there}, with ${LAMPS_NUMBER[cells.ship]}.`}

${{ lamp: `When the houses don't agree, they vote on it, by lamp. Everybody's light is the same size. So is yours.`, each: `Each of the houses decides for itself. They've even got different days of the week. They still come out at the same minute every night, and look.`, you: `When the houses don't agree, they ask you. They've told you that it's only till the winter's over.` }[lampsRule()]}

${{ say: one ? `At halfway there's a stone, and you've said whose it is, and how it was.` : `At halfway there are stones, and you've said whose they are, and how it was.`, ask: one ? `At halfway there's a stone. There are better stories about it now than there used to be.` : `At halfway there are stones. There are better stories about them now than there used to be.`, quiet: `At halfway there are stones. One of them's yours, and it doesn't stand up straight.` }[f.lamps_names] || ``}${["noor", "asked"].includes(f.winter_cradle) ? ` In the vault there's one light that's a different color from the others. It's the warmest place on this world, and it isn't up for a vote.` : ``}`.trim();
}
