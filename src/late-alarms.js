// Sunsplitter — late-alarms.js
// SUN-TWO-ALARMS-01 (L-067): the two alarms that every run has, asked another way. The breach at Station B-four and the welded
// switch in the drive loop are the same, so everything that comes later still holds. What you are asked is not. In
// act3_lethal_elias_order he has gone in already, without asking. In act3_lethal_mira_board she has left one way off the list.
//
// A run told the first way (flags.telling "a") has these, unless it has brought its own way out with it (a pair, a room, a wire,
// a tug): that one is asked as it was. Never in an older save, which has no telling. Read by scenes-23.js and scenes-24.js.
// Writes flags.alarm_elias ("sealant" | "brace" | "out" | "stayed"), by choice; what somebody's opinion of you adds is in opinion-alarms.js. No scene, death or cause is new.

function eliasInside() {
  const f = state.flags;
  return f.telling === "a" && isAlive("elias") && !livesWay("elias") && roomsWay("elias") !== "suits" && !wireAboard() && !livesMiraTries() && !f.rounds;
}
function miraLeftOneOut() {
  return state.flags.telling === "a" && isAlive("mira") && !livesWay("mira") && !roomsWay("mira") && !tugTanksAboard();
}

function eliasInsideText() {
  const f = state.flags;
  return `The door at Station B-four is shut when you get there. ${{
    proper_seal: `Your seal is holding. It's the frame next to it that has gone.`,
    open_wound: `There's frost all the way down the seam that didn't get the good stuff.`
  }[f.ship_memory] || (!f.ship_memory ? `There's a hole in the wall next to it, as long as your arm.` : "") || `The patch has gone, and you stepped on two of its bolts on your way here.`} You look round for Elias. He's on the other side.

Elias: The catch is bent, so I'm holding the bar down with both hands. I had six minutes, and it takes you four to get here.

Elias: It's twenty minutes till the pressure's flat. There are nine in the suit. Nobody opens this before then. I wrote that rule.

The last of the good sealant would hold the door without him. So would blowing the brace off, but the hull would never be as strong again.${eliasHidOneLine()}${firstSaid(eliasInsideLove(), leftSignOrderLine())}${roomsWayLine("elias")}

Elias: ${!isWary("elias") ? `You could order me out. I'd come. You'd lose the corridor. What are you going to do, Commander?` : `Don't order me out. I'd sooner not find out whether I'd come. What are you going to do?`}`;
}

// Lena, if they were together: on the channel, or not there anymore.
function eliasInsideLove() {
  if (!livesLove()) return "";
  return isAlive("lena") ? `\n\nThe medbay channel has been open since the alarm. Nobody is saying anything on it. You can hear her breathing.`
    : `\n\nLena's pen is on the deck outside the door. He has put it where you'd be sure to see it.`;
}

function eliasInsideChoices() {
  const next = "act3_lethal_mira_board";
  const list = [
    { text: "Use the last of the sealant. Then tell him to let go.", flag: { said_elias: "sealant", alarm_elias: "sealant" }, next: "act3_lethal_elias_sealant",
      effects: { supplies: -8 }, requires: { supplies: { min: 8 } }, alive: "elias" },
    { text: "Blow the brace off, outside. He'd better hold on to something.", flag: { said_elias: "brace", alarm_elias: "brace" }, next,
      effects: { integrity: -7 }, requires: { integrity: { min: 17 } }, alive: "elias", reply: [
        `You: There's going to be a bang. Hold on to something.`,
        { who: "elias", text: `Elias: I am.` },
        { who: "elias", text: `The brace goes, and the wall drops into its groove. When the door opens, his hands are still curled up. He can't get them straight.` }] },
    { text: "\"That's an order, Elias. Come out.\" We'll lose the corridor.", flag: { alarm_elias: "out" }, next,
      effects: { integrity: -4, supplies: -3 }, requires: { opinion: { elias: "unsure" }, integrity: { min: 14 }, supplies: { min: 3 } }, alive: "elias", trust: { elias: 4 }, reply: [
        { who: "elias", text: `Elias: There are blankets in that corridor. Most of the spare lamps.` },
        `You: I know what's in it.`,
        { who: "elias", text: `He's out in four seconds, and the wind comes with him. You both lean on the hatch until it shuts. It's some time before he gets his breath.` }] },
    // SUN-REBUILD-SHIP-01: the handle in the old drawings, from this side.
    ...(roomsWay("elias") === "archive" ? [{ text: "Look at the old drawings. There may be a second handle.", flag: { way_elias: "archive" }, next,
      effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, alive: "elias", reply: [
        `It's on the last sheet, in pencil, and it's on your side of the wall. You lean on it with everything you've got.`,
        { who: "elias", text: `Elias: It's gone heavy. I'm not doing that.` },
        { who: "elias", text: `When he's out, he reads the tag on it. IN CASE, it says.` },
        { who: "elias", text: `Elias: Who signed for this?` }] }] : []),
    { text: "Let him hold it. His air runs out, and you stay on the channel.", flag: { alarm_elias: "stayed" }, next: "act3_lethal_elias_end", alive: "elias" }
  ];
  return [...list.slice(0, 2), ...eliasOpinionChoices(list), ...list.slice(2)]; // SUN-OPINIONS-01
}

// act3_lethal_elias_sealant, with him on the far side of the door.
function eliasSealedText() {
  return `The cartridges go in all round the edge of the door, and swell up, and go hard. You tell him that he can let go. "Say again?" says Elias.

You say it again. It's quite a long time before he believes you. Then the handle comes up, very slowly, and the gauge doesn't move.

You cut him a way out through the compartment behind, with a minute left in the suit. He has the print of the bar across both his hands. "I didn't think you'd spend it," says Elias.`;
}

// act3_lethal_elias_end, when he was in there already. He is dead by the first line of it, and says nothing.
function eliasStayedText() {
  return `He asks for the duty roster, so you read it to him, down to whose turn it is to do the filters. He has one correction. There's a big gauge by the door, for the air in there, and a small one for his suit. The small one got there first. You finished the page.

Elias is dead.

When the big one goes flat, the door opens. The handle hasn't moved at all. He has to be lifted off it.`;
}

function miraLeftOneOutText() {
  const f = state.flags;
  let t = `${{ kept: `It's all yours now, and so is the next thing that breaks. `, broken: `The hull fails eleven percent less often now. That isn't the same as never. ` }[state.promises.mira] || ""}Something in the drive loop has started to knock. You can feel it in your back teeth.

Mira: The switch between the two pumps has welded. ${{
    burn: "The capacitors would've kicked it open. We burned them. ",
    risk: "It had been carrying my cross-tie. "
  }[f.power] || ""}We have twelve minutes.

Mira: ${{
    loop: "I've used the tank you gave me. ",
    medical: "Its tank went on my arm. ",
    split: "The half tank's gone. "
  }[f.coolant] || ""}The whole of the sealed reserve would crack the weld. Or we cut the collar, and a piece of the drive goes overboard.

She has three fingers up. You ask what the third one is, and she puts the hand in her pocket. "There isn't a third one," says Mira. You wait.

Mira: ${isWary("mira") ? `Somebody goes in. It takes longer than the suit's got. I left it off the list, because I won't do it. Not on one of your numbers.` : `I go in, and bring the pumps together by hand. I can do it before the wall goes. I can't do it before the suit does.`}`;
  if (isWary("mira")) return `${t}${livesBoardLine()}\n\nMira: So it's the reserve, or a piece of the drive. Which one is it?`; // SUN-OPINIONS-02
  if (state.romance.mira && state.pursuit.mira) t += `

Mira: I'd pick that one. Don't stop me because of what happened between us.`;
  else if (hasMark("mira", "drive_first")) t += `\n\nMira: You told me that the ship comes first. The reserve's part of the ship, and so is the collar. I'm not.`;
  else if (hasMark("mira", "people_first")) t += `\n\nMira: You told me that the people come first. I wanted to see how long I could just be one.`;
  return `${t}${livesBoardLine()}${miraTakesYouLine()}\n\nMira: I left it off the list. I've never done that. Which one is it?`;
}

function miraLeftOneOutChoices() {
  const next = miraAfter();
  const list = [
    { text: "Flood the bay with the reserve. Nobody goes in.", flag: { said_mira: "reserve" }, next,
      effects: { supplies: -9 }, requires: { supplies: { min: 9 } }, alive: "mira", reply: miraReserveReply() },
    { text: "Cut the collar. We lose a piece of the drive.", flag: { said_mira: "collar" }, next,
      effects: { integrity: -8 }, requires: { integrity: { min: 18 } }, alive: "mira", reply: [
        `A piece of the drive as long as a bus turns over slowly outside the window, with one end of it still glowing.`,
        { who: "mira", text: `The knocking has stopped. Mira watches the piece until it's too small to see.` }] },
    { text: "Send her in alone. She won't come out.", next: "act3_lethal_mira_end", requires: willDo("mira"), alive: "mira" }
  ];
  return [...list.slice(0, 2), ...miraOpinionChoices(list), ...list.slice(2)]; // SUN-OPINIONS-02
}

// ─── SUN-TWO-REFUSALS-01: the other two, asked another way, in a run told the second way. Both of them say no. ───
// In act3_lethal_lena_clock Lena won't be treated. In act3_lethal_tomas_cost Tomas has locked up the suits, because he won't have
// anybody die for food. The same limits, prices, deaths and causes as before. Read by scenes-19.js, 20.js, 21.js and 22.js.
// Writes flags.alarm_lena ("ordered" | "vault" | "taught" | "hers") and alarm_tomas ("loose" | "hull" | "ordered"), by choice.

function secondTellingOnly() { return toldAgain() && !toldThird() && eventOrderDrawn("act1"); }
function lenaSaysNo() { return secondTellingOnly() && isAlive("lena") && !livesWay("lena") && !roomsWay("lena"); }
function tomasSaysNo() { return secondTellingOnly() && isAlive("tomas") && !tomasPaysForVault() && !livesWay("tomas") && !roomsWay("tomas"); }

function lenaSaysNoText() {
  const f = state.flags, some = visibleLivingCrewCount() > 2;
  return `Lena is busy with ${some ? `somebody's` : `your`} thumb. Her own chart is on the wall, over the red line where she said she'd stop work. She has moved that line three times.

${state.supplies >= (bigRun() ? 10 : 8) ? `There are enough sterile packs left to build a circuit and hold her where she is. Or it could be run off the vault.` : `There aren't enough sterile packs left to build a circuit, but it could be run off the vault.`}

Lena: No. I've told people no all my life, and mostly I was right. I'm allowed to say it about me.${firstSaid(state.romance.lena && `

Lena: I'm saying it to the Commander. You, I'd rather not say it to.`, f.lena_authority === true && `

Lena: You gave me the last word on who gets treated. That's the word.`, f.lena_authority === false && `

Lena: You wanted your name on every major intervention. This is me not having one. Sign for that.`, f.lena_regen && `

Lena: And I've had one dose already that somebody else could have had.`)}${lenaNoOpinionLine() || livesClockLine()}

Lena: If I'm lying in there with a tube in my arm, who does a thumb?`;
}

// Whoever learns it. Sela has the steadiest hands aboard.
function lenaPupil() { return ["sela", "amara", "tomas", "jiro", "vess", "mira"].find(isAlive) || null; }
function lenaSaysNoChoices() {
  const pupil = trustsYou("lena") ? lenaPupil() : null;
  const list = [
    { text: "\"Sit down. That's an order.\" Use the sterile packs on her.", flag: { said_lena: "sterile", alarm_lena: "ordered" }, next: "act3_lethal_lena_sterile",
      effects: { supplies: -8 }, requires: { ...willDo("lena"), supplies: { min: 8 } }, alive: "lena", trust: { lena: -5 } },
    ...(pupil ? [{ text: `"Then teach ${crewFirstName(pupil)} to do a thumb. Tonight. After that you can say no."`, flag: { alarm_lena: "taught" }, next: "act3_lethal_lena_sterile",
      effects: { supplies: -5, cohesion: -3 }, requires: { supplies: { min: 5 }, cohesion: { min: 3 } }, aliveAll: ["lena", pupil], trust: { lena: 5, [pupil]: 3 } }] : []),
    { text: "Say all right. Run it off the vault, and tell her afterward.", flag: { said_lena: "power", alarm_lena: "vault" }, next: "act3_lethal_lena_power",
      effects: { embryos: -10 }, requires: { embryos: { min: 10 } }, alive: "lena", trust: { lena: -5 } },
    { text: "\"All right. It's your no.\" Stay with her until the end of the watch.", flag: { alarm_lena: "hers" }, next: "act3_lethal_lena_end", alive: "lena", least: true } // it's hers to say, whatever the ship can pay
  ];
  return [...list.slice(0, -1), ...lenaOpinionChoices(list), ...list.slice(-1)]; // SUN-OPINIONS-02
}
// act3_lethal_lena_sterile, _power and _end, after she had said no.
function lenaTreatedText() {
  if (lenaOwnWayText()) return lenaOwnWayText();
  if (state.flags.alarm_lena === "taught") {
    const pupil = lenaPupil(), name = pupil ? crewFirstName(pupil) : "";
    if (!pupil) return "";
    return `It takes all night. ${name} does it to a rubber glove full of water, and then to your arm, and then to your other arm.

At six in the morning Lena puts her own arm down on the table. The first try misses. So does the second. The third one goes in, and for a long time nobody says anything. Then the trace on the wall comes down under the red line.

Lena looks at the needle. "That's a terrible angle," she says. "Put your name on the door."`;
  }
  return `She puts out her arm, and looks at the wall.

Lena: You've got that upside down.

It takes you three goes, and all of the packs. Then the trace comes down under the red line. "I'd have done the same to you," says Lena. "And you'd have been as angry as I am." She doesn't say anything else to you until Thursday.`;
}
function lenaVaultText() {
  return `You say all right. Then you go and find the switch. The pumps stop, one after another, all the way down in the vault. The number there drops by ten, and the circuit's running before she has turned round.

"I said no," says Lena. "You heard me say it." You tell her that you did.

She writes the ten on her own chart, and hangs it up. "That's what I cost," she says. "I'd have liked to be asked twice."`;
}
function lenaHersText(keptVault) {
  return `You stayed for the whole watch. Lena told you to hold the lamp still. In between ${visibleLivingCrewCount() > 2 ? `a burn and a cough` : `one burn and one cough`} she showed you where things were kept, and made you say it back. You thought that she was making conversation.

It's all written up on the board. The last time on it is 03:17. Under that it says who'll need a new dressing on Friday, and which drawer.${keptVault ? ` The number for the vault hasn't moved.` : ``}

She had gone to lie down for five minutes. You were still holding the lamp.`;
}

function tomasSaysNoText() {
  const f = state.flags;
  const said = [state.promises.tomas === "made" && f.tomas !== "future" && `You promised me once that the living would come first. I've been hoping that you meant it.`,
    { seize: `You took food off two people once, so that it'd go round. Do that one again.`, vote: `Don't put this one to a vote. Somebody'd be brave.` }[f.stores]].filter(Boolean).join(" ");
  return `There's a noise from the far end of the ship, like somebody dragging a wardrobe. The annex is coming loose, and everything green is in it, with a good part of the food.

Twelve minutes in a suit would mend it, and there's air for nine. But the suits are locked up, and Tomas is sitting in front of them, on a bucket.

Tomas: Nobody's going out there for beans. I ate a third of that stock, because I wanted to go on living. I'd like to be counted in for supper tonight, too.${said ? `

Tomas: ${said}` : ``}${tomasCarryLine()}

Tomas: ${isWary("tomas") ? `If you order me out there, Commander, I'll say no. I've been practicing.` : `If you order me out there, I'll go.`} So what are you going to do?`;
}
function tomasSaysNoChoices() {
  const next = "act3_lethal_elias_order";
  const list = [
    { text: "\"Nobody's going out there for beans.\" Cut it loose.", flag: { said_tomas: "annex", alarm_tomas: "loose" }, next,
      effects: { supplies: -8 }, requires: { supplies: { min: 8 } }, alive: "tomas", trust: { tomas: 4 }, reply: [
        { who: "tomas", text: `The annex turns over, very slowly, with all of its lamps still on. Tomas says the names of things while it goes.` },
        { who: "tomas", text: isWary("tomas") ? `Tomas: I wouldn't have gone. I'd like you to know that.` : `Tomas: I would have gone. I'd like you to know that.` }] },
    { text: "\"It's an order, Tomas. Go out there.\" He won't come back.", flag: { alarm_tomas: "ordered" }, next: "act3_lethal_tomas_end", requires: willDo("tomas"), alive: "tomas" },
    { text: "Roll the ship to meet it. The hull pays.", flag: { said_tomas: "hull", alarm_tomas: "hull" }, next,
      effects: { integrity: -7 }, requires: { integrity: { min: 17 } }, alive: "tomas", reply: [
        `Every cup in the galley comes off its hook. The collar drops home, and something cracks in the spine.`,
        { who: "tomas", text: `Tomas hangs the key back up on its nail. It takes him two tries to find the nail.` }] }
  ];
  return [...list.slice(0, 1), ...tomasOpinionChoices(list), ...list.slice(1)]; // SUN-OPINIONS-02
}
// act3_lethal_tomas_end, when he had been told to. He is dead by the first line of it.
function tomasOrderedText() {
  return `The collar goes home, like a cork going back into a bottle. It took twelve minutes, and there were nine in the suit. For the last part of it he told you what wanted watering, and how often, and you wrote it down.

Tomas is dead.

He had known about the nine when he gave you the key to the suits. He didn't bring it up. There's a bucket by the hatch, upside down, and you've still got the key.`;
}

// What Remains, by way of livesWayRemains: how they came out of it. Text only.
function alarmRemains(who) {
  return { elias: { sealant: ` He had gone into Station B-four without asking, and he came out of it because you spent the last of the sealant.`,
      brace: ` He had gone into Station B-four without asking, and he came out of it because you spent a piece of the hull.`,
      out: ` He had gone into Station B-four without asking. You ordered him out of it, and he came.`,
      pulled: ` He had gone into Station B-four without asking. He wouldn't come out for you, so you went in and got him.`,
      kept: ` He had hidden a cartridge of sealant, and he told you where.`, shut: ` He wouldn't go into Station B-four for you, so the two of you gave up the corridor.` },
    mira: { both: ` You went into the drive bay with her once, and held it where you were told to.`, cold: ` She wouldn't mend the drive by hand for you, so the two of you shut it down and let it cool.` },
    lena: { ordered: ` She had said no to being treated, and you treated her.`, vault: ` She had said no to being treated. You said all right, and did it behind her back.`,
      taught: ` She had said no to being treated, until somebody else could do a thumb.`,
      half: ` She told you that she needed to lie down, and you gave her half days.`, herself: ` She was over her own red line, and she wouldn't be treated by you. She did it herself.` },
    tomas: { loose: ` He had locked up the suits, so that nobody could die for beans, and you let the beans go.`, line: ` He had locked up the suits, so that nobody could die for beans. You all stood in a line and passed him what you could.`,
      hull: ` He had locked up the suits, so that nobody could die for beans, and you made the hull pay.`,
      less: ` He wouldn't go out to the annex for you, so the ship let it go, and you all ate less.`,
      carried: ` The annex came loose, and you all stood in a line and passed him what you could.` } }[who]?.[state.flags["alarm_" + who]] || "";
}
