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
        { who: "elias", text: `When the door opens his hands are still curled up. He can't get them straight.` }] },
    ...(alarmTrusts("elias") ? [{ text: "\"That's an order, Elias. Come out.\" Lose the corridor.", flag: { alarm_elias: "out" }, next,
      effects: { integrity: -4, supplies: -3 }, requires: { integrity: { min: 14 }, supplies: { min: 3 } }, alive: "elias", trust: { elias: 4 }, reply: [
        { who: "elias", text: `"There are blankets in that corridor," says Elias. "Most of the spare lamps." You say that you know what's in it. There's a silence. "Copy," he says.` },
        `He's through the door in four seconds. The wind comes with him. It takes the blankets, and a boot, and somebody's mug, and the two of you go up the ladder with it pulling at your legs, and lean on the hatch until it shuts.`,
        { who: "elias", text: `Elias sits down on the deck. It's some time before he gets his breath.` }] }] : []),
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
  let t = `${{ kept: `It's all yours now, and so is the next thing that breaks.\n\n`, broken: `The hull fails eleven percent less often now. That isn't the same as never.\n\n` }[state.promises.mira] || ""}Something in the drive loop has started to knock. You can feel it in the deck, and then in your back teeth.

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
        { who: "mira", text: `The knocking has stopped. Mira watches the piece until it's too small to see.` }] },
    ...(alarmTrusts("mira") ? [{ text: "Go in with her. Two at the board, and half the time.", flag: { alarm_mira: "both" }, next: "faction_split",
      effects: { integrity: -4, supplies: -3 }, requires: { integrity: { min: 14 }, supplies: { min: 3 } }, alive: "mira", affinity: { mira: 4 }, trust: { mira: 4 }, reply: [
        { who: "mira", text: `"You don't know how," says Mira. You say that you can hold a thing where you're told to. She thinks about it. "That's most of it," she says.` },
        `It's too hot in there to talk. She points, and you hold. The two lines on the screen come down, and they come together. You're out again with a minute and a half of air between you, and the soles have come off your boots.`,
        { who: "mira", text: `"It's a terrible repair," says Mira, when she can. "It'll do." She finds a pencil, and writes all three of them down.` }] }] : []),
    { text: "The third one. Send her in alone, and shut the door.", next: "act3_lethal_mira_end", alive: "mira" }
  ];
}

// ─── SUN-TWO-REFUSALS-01: the other two, asked another way, in a run told the second way. Both of them say no. ───
// In act3_lethal_lena_clock Lena won't be treated. In act3_lethal_tomas_cost Tomas has locked up the suits, because he won't have
// anybody die for food. The same limits, prices, deaths and causes as before. Read by scenes-19.js, 20.js, 21.js and 22.js.
// Writes flags.alarm_lena ("ordered" | "vault" | "taught" | "hers") and alarm_tomas ("loose" | "hull" | "line" | "ordered"), by choice.

function secondTellingOnly() { return toldAgain() && !toldThird() && eventOrderDrawn("act1"); }
function lenaSaysNo() { return secondTellingOnly() && isAlive("lena") && !livesWay("lena") && !roomsWay("lena"); }
function tomasSaysNo() { return secondTellingOnly() && isAlive("tomas") && !tomasPaysForVault() && !livesWay("tomas") && !roomsWay("tomas"); }

function lenaSaysNoText() {
  const f = state.flags, tested = ["kept", "broken"].includes(state.promises.lena), some = visibleLivingCrewCount() > 2;
  return `${tested ? `The two of you got past the shared line. There was always another entry on her chart, underneath it.\n\n` : ``}Lena's chart hangs on the wall in medbay with all the others. ${some ? `You only look at it because she's busy with somebody's thumb.` : `You only look at it because she's busy with your thumb.`}

There's a red line across it. She drew it herself, and said that if she ever went over it she'd stop work. It has been rubbed out and drawn again, a bit higher up. It's been done three times.

She sees you looking.

"It's my chart," says Lena.

You ask her where she is today. She's over the first line, and the second. She went over the third at breakfast. ${state.supplies >= 8 ? `There are enough sterile packs left to build a circuit and hold her where she is.` : `There aren't enough sterile packs left to build a circuit, but it could be run off the vault.`} She knows that. She's the one who counted them.

"No," she says. "I've told people no all my life, and mostly I was right. I'm allowed to say it about me."${f.lena_authority === true ? `

"You gave me the last word on who gets treated," she says. "The first day. That's the word."` : f.lena_authority === false ? `

She holds out the slate and the stylus. "You wanted your name on every major intervention," she says. "This is me not having one. Sign for that."` : ``}${f.lena_regen ? `

"And I've had one dose already that somebody else could have had," says Lena.` : ``}${state.romance.lena ? `

She drops her voice. "I'm saying it to the Commander," she says. "You, I'd rather not say it to."` : ``}

${some ? `The thumb goes away down the corridor, with a bandage on. Lena watches it go.` : `She finishes the bandage. She doesn't let go of your hand straightaway.`}

"Who does that," she says, "if I'm lying in there with a tube in my arm? There's nobody else on this ship who can do a thumb."${livesClockLine()}`;
}

// Whoever learns it. Sela has the steadiest hands aboard.
function lenaPupil() { return ["sela", "amara", "tomas", "jiro", "vess", "mira"].find(isAlive) || null; }
function lenaSaysNoChoices() {
  const pupil = alarmTrusts("lena") ? lenaPupil() : null;
  return [
    { text: "\"You're the patient. Sit down. That's an order.\"", flag: { said_lena: "sterile", alarm_lena: "ordered" }, next: "act3_lethal_lena_sterile",
      effects: { supplies: -8 }, requires: { supplies: { min: 8 } }, alive: "lena", trust: { lena: -5 } },
    ...(pupil ? [{ text: `"Then teach ${crewFirstName(pupil)} to do a thumb. Tonight. After that you can say no."`, flag: { alarm_lena: "taught" }, next: "act3_lethal_lena_sterile",
      effects: { supplies: -5, cohesion: -3 }, requires: { supplies: { min: 5 }, cohesion: { min: 3 } }, aliveAll: ["lena", pupil], trust: { lena: 5, [pupil]: 3 } }] : []),
    { text: "Say all right. Then run it off the vault, and tell her when it's done.", flag: { said_lena: "power", alarm_lena: "vault" }, next: "act3_lethal_lena_power",
      effects: { embryos: -10 }, requires: { embryos: { min: 10 } }, alive: "lena", trust: { lena: -5 } },
    { text: "\"All right. It's your no.\" Stay with her until the end of the watch.", flag: { alarm_lena: "hers" }, next: "act3_lethal_lena_end", alive: "lena" }
  ];
}
// act3_lethal_lena_sterile, _power and _end, after she had said no.
function lenaTreatedText() {
  if (state.flags.alarm_lena === "taught") {
    const pupil = lenaPupil(), name = pupil ? crewFirstName(pupil) : "";
    if (!pupil) return "";
    return `It takes all night. ${name} does it to a rubber glove full of water, and then to your arm, and then to your other arm.${pupil === "sela" ? ` She puts a small yellow circle on each of the places. "It is so that I can find it again," she says.` : ``}

At six in the morning Lena rolls up her sleeve and puts her own arm down on the table.

"Go on, then," she says.

The first try misses. So does the second. Lena says what was wrong with each of them, in the voice that she uses for everybody. The third one goes in. For a long time nobody says anything, and then the trace on the wall comes down under the red line. It's the first one, the real one.

Lena looks at the needle. "That's a terrible angle," she says. "Put your name on the door."`;
  }
  return `She puts out her arm, and looks at the wall.

"You've got that upside down," she says.

It takes you three goes, and all of the packs. Then the trace comes down under the red line. It's the first one, the real one. She reaches up with her other hand and rubs out the rest.

"I'd have done the same to you," says Lena. "And you'd have been as angry as I am." She doesn't say anything else to you until Thursday.`;
}
function lenaVaultText() {
  return `You say all right. Then you go and find the switch.

The pumps stop, one after another, all the way down in the vault. The number there drops by ten, and in medbay the lamps come up. The circuit's running before she has turned round.

Lena looks at the trace. It's under the line. Then she looks at the other number, for longer.

"I said no," she says. "You heard me say it."

You tell her that you did.

"Ten," says Lena. She takes down her own chart, and writes that on it, and hangs it up again. "That's what I cost. I'd have liked to be asked twice."`;
}
function lenaHersText(keptVault) {
  return `You stayed for the whole watch. She gave you a stool, and told you to hold the lamp still.

There was a burn, and a cough${visibleLivingCrewCount() > 2 ? `, and somebody who hadn't got anything and only wanted to talk. She saw them all.` : `. She saw to them both.`} In between she showed you where things were kept, and made you say it back. You thought that she was making conversation.

It's all written up on the board, in square capitals, with the times. The last one is 03:17. Under that it says who'll need a new dressing on Friday, and which drawer.${keptVault ? ` The number for the vault hasn't moved.` : ``}

She had gone to lie down for five minutes. You were still holding the lamp.`;
}

function tomasSaysNoText() {
  const f = state.flags;
  return `There's a noise from the far end of the ship, like somebody dragging a wardrobe. It's the annex. The collar that holds it on has started to let go.

Everything green that came home with Tomas is still in there: the roots, the algae, the seed trays. It's a good part of what there is to eat.

Somebody could go out in a suit and push the collar home by hand. That's twelve minutes' work, and there are nine minutes in the suit.

The suits are in the rack by the hatch, and the rack's locked. Tomas is sitting in front of it, on a bucket.

"Nobody's going out there for beans," he says.

You tell him what's in there. He knows what's in there.

"I ate a third of that stock," says Tomas. "I was on my own, and I wanted to go on living, and I ate things that there'll never be any more of. So I do know what it's worth. It was worth it for somebody to have his dinner. It isn't worth somebody."${f.stores === "seize" ? `

"You took food off two people once, so that it'd go round," he says. "That was before I came aboard. They were angry, and they were alive to be. Do that one again."` : f.stores === "vote" ? `

"You put the stores to a vote once," he says. "Don't put this one to a vote. Somebody'd be brave."` : ``}${state.promises.tomas === "made" ? `

"You told me what kind of answer you are," he says. "I've been sitting here hoping that I'd remembered it right."` : ``}

He has the key in his hand. He holds it out, not very far.

"If you order me to, I'll go," says Tomas. "I'd only ask you to say it out loud."`;
}
function tomasSaysNoChoices() {
  const next = "act3_lethal_elias_order";
  return [
    { text: "\"Nobody's going out there for beans.\" Cut it loose.", flag: { said_tomas: "annex", alarm_tomas: "loose" }, next,
      effects: { supplies: -8 }, requires: { supplies: { min: 8 } }, alive: "tomas", trust: { tomas: 4 }, reply: [
        `There's a bang, and then the dragging stops. The annex turns over, very slowly, with all of its lamps still on. You can see the green in it for a long time.`,
        { who: "tomas", text: `Tomas says the names while it goes. He has got as far as the beans when it's too small to see. "I would have gone," he says. "I'd like you to know that."` }] },
    ...(alarmTrusts("tomas") && visibleLivingCrewCount() >= 4 ? [{ text: "\"Five minutes. Everybody in a line. What we can carry, we keep.\"", flag: { alarm_tomas: "line" }, next,
      effects: { supplies: -4, integrity: -3 }, requires: { supplies: { min: 4 }, integrity: { min: 13 } }, alive: "tomas", affinity: { tomas: 4 }, reply: [
        `You prop the hatch open with his bucket, and stand all down the corridor, and pass things. There's a tray of something purple. There's soil in somebody's hat. The deck has begun to tip.`,
        { who: "tomas", text: `Tomas is at the far end. He has to say what goes into the next pair of hands, and he hasn't got time to think, and you can see his face while he does it.` },
        { who: "tomas", text: `At five minutes you shut the hatch and let it go. He counts what's on the floor. "Nineteen kinds," he says. There were more than that. "Nineteen's a garden," says Tomas.` }] }] : []),
    { text: "\"It's an order, Tomas. The ship has to eat.\"", flag: { alarm_tomas: "ordered" }, next: "act3_lethal_tomas_end", alive: "tomas" },
    { text: "Roll the whole ship until the collar drops back on. The hull can pay.", flag: { said_tomas: "hull", alarm_tomas: "hull" }, next,
      effects: { integrity: -7 }, requires: { integrity: { min: 17 } }, alive: "tomas", reply: [
        `Every cup in the galley comes off its hook. The collar drops home with a thump. Something has cracked, in the spine, and from now on you'll hear it whenever she turns.`,
        { who: "tomas", text: `"There," says Tomas. He unlocks the rack, and hangs the key back up on its nail. It takes him two tries to find the nail.` }] }
  ];
}
// act3_lethal_tomas_end, when he had been told to. He is dead by the first line of it.
function tomasOrderedText() {
  return `The collar goes home. You hear it all along the hull, like a cork going back into a bottle. The annex is still there, with everything green in it.

It took twelve minutes, and there were nine in the suit. He had known that when he gave you the key. He didn't bring it up. For the last part of it, on the channel, he'd told you what wanted watering, and how often, and you wrote it down.

There's a bucket by the hatch, upside down, and one suit gone from the rack. You've still got the key.`;
}

// What Remains, by way of livesWayRemains: how they came out of it. Text only.
function alarmRemains(who) {
  return { elias: { sealant: ` He had gone into Station B-four without asking, and he came out of it because you spent the last of the sealant.`,
      brace: ` He had gone into Station B-four without asking, and he came out of it because you spent a piece of the hull.`,
      out: ` He had gone into Station B-four without asking. You ordered him out of it, and he came.` },
    mira: { both: ` She left something off a list once, and you went in with her and held it where you were told to.` },
    lena: { ordered: ` She had said no to being treated, and you treated her.`, vault: ` She had said no to being treated. You said all right, and did it behind her back.`,
      taught: ` She had said no to being treated, until somebody else could do a thumb.` },
    tomas: { loose: ` He had locked up the suits, so that nobody could die for beans, and you let the beans go.`, line: ` He had locked up the suits, so that nobody could die for beans. You all stood in a line and passed him what you could.`,
      hull: ` He had locked up the suits, so that nobody could die for beans, and you made the hull pay.` } }[who]?.[state.flags["alarm_" + who]] || "";
}
