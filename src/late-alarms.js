// Sunsplitter — late-alarms.js
// SUN-TWO-ALARMS-01 (L-067): the two alarms that every run has, asked another way. The breach at Station B-four and the welded
// switch in the drive loop are the same, so everything that comes later still holds. What you are asked is not. In
// act3_lethal_elias_order he has gone in already, without asking. In act3_lethal_mira_board she has left one way off the list.
//
// A run told the first way (flags.telling "a") has these, unless it has brought its own way out with it (a pair, a room, a wire,
// a tug): that one is asked as it was. Never in an older save, which has no telling. Read by scenes-23.js and scenes-24.js.
// Writes flags.alarm_elias ("sealant" | "brace" | "out" | "stayed") and alarm_mira ("both"), by choice. No scene, death or cause is new.

function eliasInside() {
  const f = state.flags;
  return f.telling === "a" && isAlive("elias") && !livesWay("elias") && roomsWay("elias") !== "suits" && !wireAboard() && !livesMiraTries() && !f.rounds;
}
function miraLeftOneOut() {
  return state.flags.telling === "a" && isAlive("mira") && !livesWay("mira") && !roomsWay("mira") && !tugTanksAboard();
}
// Somebody starts at a trust of about 35. Below it, you have lost some.
function alarmTrusts(who) { return (state.trust[who] || 0) >= 35; }

function eliasInsideText() {
  const f = state.flags;
  return `${["kept", "broken"].includes(state.promises.elias) ? "The ship is not finished with Deck 4.\n\n" : ""}By the time you get down the ladder, the door at Station B-four is shut.

${{
    proper_seal: `It isn't the seal that has gone. You paid for that, and it's holding. It's the frame next to it.`,
    open_wound: `It's the seam that didn't get the good stuff. There's frost all the way down it.`
  }[f.ship_memory] || `The patch has gone, one bolt at a time. You stepped on two of them on your way along the corridor.`}

You look round for Elias. The board has him down as on duty, and it says where. He's on the other side.

"The catch is bent," he says, over the channel. He might be reading you the roster. "It won't stay down by itself. So I'm sitting on it."

You ask him why he didn't wait for you.

"It takes you four minutes to get here," says Elias. "It'd have been in the bunks in six minutes. I didn't care for what was left."

You do the sum that he's already done. It'll be twenty minutes before the pressure's flat. There are nine in the suit.

"Nobody opens this until the gauge says so," he says. "That's a rule. I wrote it."

The last of the good sealant would hold the door without him. Or you could blow the brace off the outside of the hull. The wall would drop shut, and the ship would never be as strong again.

${alarmTrusts("elias") ? `"You could order me out," says Elias. "I'd come. You'd lose the corridor."` : `"Don't order me out," says Elias. "I'd sooner that neither of us found out whether I'd come."`}${leftSignOrderLine()}${eliasInsideLove()}${roomsWayLine("elias")}`;
}

// Lena, if they were together: on the channel, or not there anymore.
function eliasInsideLove() {
  if (!livesLove()) return "";
  return isAlive("lena") ? `\n\nThe medbay channel has been open since the alarm. Nobody is saying anything on it. You can hear her breathing.`
    : `\n\nLena's pen is on the deck outside the door. He has put it where you'd be sure to see it.`;
}

function eliasInsideChoices() {
  const next = "act3_lethal_mira_board";
  return [
    { text: "Use the last of the sealant. Then tell him to let go.", flag: { said_elias: "sealant", alarm_elias: "sealant" }, next: "act3_lethal_elias_sealant",
      effects: { supplies: -8 }, requires: { supplies: { min: 8 } }, alive: "elias" },
    { text: "Tell him to hold on to something. Blow the brace.", flag: { said_elias: "brace", alarm_elias: "brace" }, next,
      effects: { integrity: -7 }, requires: { integrity: { min: 17 } }, alive: "elias", reply: [
        { who: "elias", text: `"There's going to be a bang," you say. "Hold on to something." "I am," says Elias.` },
        `The brace goes. The whole outside of the frame turns away into the dark, and the wall drops into its groove as though it had only been waiting to be asked. The gauge goes flat. The hull starts to make a noise that you've never heard before.`,
        { who: "elias", text: `When the door opens his hands are still curled up. He can't get them straight. "That was a lot of ship," he says.` }] },
    ...(alarmTrusts("elias") ? [{ text: "\"That's an order, Elias. Come out.\" Lose the corridor.", flag: { alarm_elias: "out" }, next,
      effects: { integrity: -4, supplies: -3 }, requires: { integrity: { min: 14 }, supplies: { min: 3 } }, alive: "elias", trust: { elias: 4 }, reply: [
        { who: "elias", text: `"There are blankets in that corridor," says Elias. "Most of the spare lamps." You say that you know what's in it. There's a silence. "Copy," he says.` },
        `He's through the door in four seconds. The wind comes with him. It takes the blankets, and a boot, and somebody's mug, and the two of you go up the ladder with it pulling at your legs, and lean on the hatch until it shuts.`,
        { who: "elias", text: `Elias sits down on the deck. It's some time before he has the breath for it. "I'd got comfortable," he says.` }] }] : []),
    // SUN-REBUILD-SHIP-01: the handle in the old drawings, from this side.
    ...(roomsWay("elias") === "archive" ? [{ text: "Get out the drawings of the ship as she was built.", flag: { way_elias: "archive" }, next,
      effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, alive: "elias", reply: [
        `It's on the last sheet, very small, in pencil. There's a second handle, and it's on your side of the wall, behind the paneling. You take the panel off, and there it is. It's got a paper tag on it. IN CASE.`,
        { who: "elias", text: `You lean on it with everything you've got. Something drops, inside the wall, with a noise like a tray. "It's gone heavy," says Elias, over the channel. "I'm not doing that." You tell him that you are.` },
        { who: "elias", text: `When the door opens he wants to see it. He reads the tag, both sides. "Who signed for this?" he says. Nobody did.` }] }] : []),
    { text: "Let him hold it until his air runs out. Stay on the channel.", flag: { alarm_elias: "stayed" }, next: "act3_lethal_elias_end", alive: "elias" }
  ];
}

// act3_lethal_elias_sealant, with him on the far side of the door.
function eliasSealedText() {
  return `The cartridges go in all round the edge of the door, and swell up, and go hard. It isn't pretty.

"You can let go," you tell him.

"Say again?" says Elias.

You say it again. You tell him that it's holding. It's quite a long time before he believes you, and then the handle comes up, very slowly, and the gauge doesn't move.

You cut him a way out through the compartment behind. He comes through it with a minute left in the suit. He has the print of the bar across both his hands. "I didn't think you'd spend it," says Elias.`;
}

// act3_lethal_elias_end, when he was in there already. He is dead by the first line of it, and says nothing.
function eliasStayedText() {
  return `You stay on the channel.

He had asked for the duty roster, so you read it to him: the watches, and the galley, and the vault, and whose turn it was to do the filters. He had one correction. When you got to the end you went back to the top, and read it a bit more slowly.

There's a gauge on your side for the pressure behind the door, and a small one next to it for the suit. The small one got there first. You finished the page.

When the big one goes flat, the door opens. The handle hasn't moved at all. He has to be lifted off it.`;
}

function miraLeftOneOutText() {
  const f = state.flags;
  let t = `${{ kept: `"Ours" includes the next fault.\n\n`, broken: `Eleven percent less often is not never.\n\n` }[state.promises.mira] || ""}Something in the drive loop has started to knock. You can feel it in the deck, and then in your back teeth.

"It's welded," says Mira. "The switch between the two pumps. They're pushing against each other, and the heat hasn't got anywhere to go. ${{
    loop: "I had a tank for this loop. You gave it to me, and you held my arm. I used it. ",
    medical: "The tank that would've cooled it went on my arm. ",
    split: "I had half a tank for it. That's gone. "
  }[f.coolant] || (f.coolant ? "" : "There was never a tank for it. ")}${{
    burn: "The capacitors would've kicked it open, and we burned the capacitors. ",
    risk: "That switch has been carrying my cross-tie, and it didn't complain. "
  }[f.power] || ""}We have twelve minutes. Then it's in the wall."

She gives you the two ways to stop it. The whole of the sealed reserve, all at once, would crack the weld. Or you could cut the transfer collar, and the loop would go overboard, and so would a piece of the drive. She holds up a finger for each.

Then she puts the hand in her pocket.

"What's the third one?" you say.

"There isn't a third one," says Mira.

You wait.

"Somebody goes in, and brings the pumps together by hand," she says. "It's the only one of the three that's a repair. I can do it before the wall goes. I can't do it before the suit does." She's looking at the trace, and not at you. "I left it off the list. I've never left anything off a list."`;
  if (state.romance.mira && state.pursuit.mira) t += `

She takes the command key off over her head. She puts it in your hand, and she shuts your fingers on it. "Private isn't a veto," she says. "I'd pick the third one. If you want to stop me, you've got the other two."`;
  if (hasMark("mira", "drive_first")) t += `\n\n"You told me that the ship comes first," says Mira. "I know what that makes me."`;
  else if (hasMark("mira", "people_first")) t += `\n\n"You told me that the people come first," says Mira. "I'm one. I'm also the repair. I wanted to see how long I could just be the first."`;
  return t + livesBoardLine();
}

function miraLeftOneOutChoices() {
  const next = state.romance.mira ? "mira_root_cause" : "faction_split";
  return [
    { text: "The first one. Flood the bay with the reserve.", flag: { said_mira: "reserve" }, next: "act3_lethal_mira_reserve",
      effects: { supplies: -9 }, requires: { supplies: { min: 9 } }, alive: "mira" },
    { text: "The second one. Cut the collar.", flag: { said_mira: "collar" }, next,
      effects: { integrity: -8 }, requires: { integrity: { min: 18 } }, alive: "mira", reply: [
        `The collar goes on the third charge. A piece of the drive as long as a bus turns over slowly outside the window, with one end of it still glowing.`,
        { who: "mira", text: `The knocking has stopped. Mira watches the piece until it's too small to see. "I'd only just painted that," she says.` }] },
    ...(alarmTrusts("mira") ? [{ text: "Go in with her. Two at the board, and half the time.", flag: { alarm_mira: "both" }, next: "faction_split",
      effects: { integrity: -4, supplies: -3 }, requires: { integrity: { min: 14 }, supplies: { min: 3 } }, alive: "mira", affinity: { mira: 4 }, trust: { mira: 4 }, reply: [
        { who: "mira", text: `"You don't know how," says Mira. You say that you can hold a thing where you're told to. She thinks about it. "That's most of it," she says.` },
        `It's too hot in there to talk. She points, and you hold. The two lines on the screen come down, and they come together. You're out again with a minute and a half of air between you, and the soles have come off your boots.`,
        { who: "mira", text: `"It's a terrible repair," says Mira, when she can. "It'll do." She finds a pencil, and writes all three of them down.` }] }] : []),
    { text: "The third one. Send her in alone, and shut the door.", next: "act3_lethal_mira_end", alive: "mira" }
  ];
}

// What Remains, by way of livesWayRemains: how they came out of it. Text only.
function alarmRemains(who) {
  return { elias: { sealant: ` He had gone into Station B-four without asking, and he came out of it because you spent the last of the sealant.`,
      brace: ` He had gone into Station B-four without asking, and he came out of it because you spent a piece of the hull.`,
      out: ` He had gone into Station B-four without asking. You ordered him out of it, and he came.` },
    mira: { both: ` She left something off a list once, and you went in with her and held it where you were told to.` } }[who]?.[state.flags["alarm_" + who]] || "";
}
