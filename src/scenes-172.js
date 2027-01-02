// Sunsplitter — scenes-172.js
// SUN-PLANET-YEAR-03: what came of the light that stayed up. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: long_wait, long_stops, long_half
// SPINE: long_lamp (src/scenes-171.js) → long_wait → long_stops → long_half → long_night (src/scenes-173.js).
// PRECONDITIONS: flags.long_go, and flags.long_who with send.
// STATE WRITES: flags.long_wait (lamp | talk | work), flags.long_said (own | ask | go), flags.long_half (rope | hut | bell).
// DEATH EXPOSURE: long_stops writes one death at most, on entry, by kill(): longFate() (src/scenes-171.js) says whose. The cause is LONG_CAUSE.sent or LONG_CAUSE.held.
//   It's the button in long_lamp that did it, and that button said so. Everybody else on the ground is safe.
// DEAD SPEECH/APPEARANCE: whoever died is told of by the living, and by what was in their hands. The other speakers come out of lampsMine and lampsTheirs.
// IMAGE: REUSE images/corridor_half_dark.jpg, images/bridge_in_cloud.jpg and images/ending_landfall_ice.jpg (people-free).
// CHRONOLOGY: days one hundred and forty-seven, fifty-two and fifty-six.
// ═════════════════════════════════════════════════════════════════

// Whoever the long cold cost, once it has been told. LONG_CAUSE: src/state.js.
function longLost() { return YEAR_KEYS.find(who => Object.values(LONG_CAUSE).includes((state.deathCause || {})[who])) || ""; }
// Who walked with you, when everybody went: whoever lived in the house that you left.
const longWalkers = () => { const { ship, warm, you } = yearSplit(state.flags.year_split, true), was = you === "ship" ? ship : warm; return yearHere().filter(who => was.includes(who)); };

const LONG_WAITS = {
  elias: `I've checked the door. I know it's shut. I'll check it again in an hour.`, mira: `Thirty-six hours, if the wind stays down. It's been forty-one. That's inside the error. I made the error bigger this morning.`,
  jiro: `I've put a mark on the map for where I think they'd be. I've moved it four times. I'm only guessing, you know. I don't usually.`, tomas: `I've laid the table for everybody. I did think about it. I thought that I'd sooner have too many bowls.`,
  amara: `I keep listening for boots. Isn't that stupid? You couldn't hear a brass band in that.`, sela: `I have prayed, and then I have been angry, and then I have prayed again. I am at the angry part.`,
  vess: `I've got the radio on. I know that there isn't any radio. I like to have it on, in case it's me that's wrong.`, lena: `Eat that. I'm not asking you if you're hungry. I'm telling you it's medicine.`
};
// Nobody has been sent, so nobody's on the way.
const LONG_WAITS_STAY = {
  mira: `It was up for six hours. I've thought of four reasons why it came down. Three of them are bad.`, jiro: `I've put a mark on the map for their lamp. I've gone over it four times. It hasn't come back on, you know.`,
  amara: `I keep looking out for that light. Isn't that stupid? You couldn't see your own hand in it.`
};
const LONG_WALKS = {
  elias: `Everybody call out. One. That's me. Next.`, mira: `That's four kilometers. Or it's three and a half. I'm not going to say any more numbers for a while.`, jiro: `If that's the stones, then we're a little to the left of where I thought. If it isn't the stones, I'd rather not say.`,
  tomas: `I don't want to complain. I only want to say that I can't feel either of my feet, and that I expect it's the same for everybody.`, amara: `Who's that standing on the rope? Is that you? Get off the rope, love, I'm trying to haul you with it.`, sela: `I can hear all of you breathing. I am counting. Please do not stop, any of you.`,
  vess: `I can still see it! It's still up! It's a bit to the right. They're still holding it up, they're still holding it!`, lena: `I'm a sack of potatoes on a sled. I've got the best view here, and it's of your backside. Keep walking.`
};
// With a child coming you're on the sled.
const longWalk = who => who === "amara" && who === childWho() ? `I'm lying here like the queen of Sheba, love, and the lot of you wheezing. Who's that standing on the rope?` : LONG_WALKS[who];
// What was wrong, and what it cost. he, him: whoever died.
const LONG_SENT_NEWS = {
  elias: (n, he, him) => `It was the pipe. We couldn't clear it from inside. ${n} got here on the second night, and dug it out. Took three hours. Then ${he} sat down by the heater, and ${he} didn't wake up.`,
  jiro: (n, he, him) => `I'll tell it in order. The pipe was blocked. ${n} came at ten past four, and dug for three hours. We got ${him} in by the heater. ${he === "he" ? "He" : "She"} didn't wake up. I've written down the time.`,
  amara: (n, he, him) => `It was the pipe, love, we'd no air. And ${n} came. Out of nowhere, with a shovel. ${he === "he" ? "He" : "She"} dug us out, and sat down for a minute, and didn't wake up. I'd hold of ${longHand(him)}.`,
  mira: (n, he, him) => `The pipe had shut. ${n} dug it out in three hours. The battery on that suit had been flat for twenty hours. I've checked it. I've checked it again. ${he === "he" ? "He" : "She"} sat down by our heater, and ${he} didn't wake up.`,
  tomas: (n, he, him) => `We're all here. It was the pipe, and ${n} dug it out for us. We gave ${him} the chair by the heater, and something hot, and ${he} said that it was good soup. And then ${he} didn't wake up.`,
  lena: (n, he, him) => `The pipe shut. ${n} dug it out. I had ${him} by the heater for two hours, and I did everything that there is. It was cold, and it had been cold for too long. ${he === "he" ? "He" : "She"} didn't wake up.`,
  sela: (n, he, him) => `We could not breathe, and ${n} came, and dug for three hours, and then we could. We put ${him} by the heater. I sat on one side. ${he === "he" ? "He" : "She"} did not wake up. I am sorry. I wanted to say it gently, and I do not know how.`,
  vess: (n, he, him) => `Status. Sorry. It was the pipe. ${n} came. I saw the lamp, I was the one who saw it. ${he === "he" ? "He" : "She"} dug, and dug, and then ${he} sat down, and ${he} didn't wake up. Somebody came, though. Somebody really came.`
};
const LONG_HELD_NEWS = {
  elias: (n, he, him) => `It was the pipe. We got it clear. It took two days. ${n} held the lamp, so you'd have something to walk to. I told ${him} to come in. I should've carried ${him} in. ${he === "he" ? "He" : "She"} didn't wake up.`,
  jiro: (n, he, him) => `The pipe shut. We cleared it, in the end. ${n} was outside with the lamp, for six hours. ${he === "he" ? "He" : "She"} said that yours was up, so somebody must be on the way. ${he === "he" ? "He" : "She"} sat down, after, and ${he} didn't wake up.`,
  amara: (n, he, him) => `We'd no air, and we dug, and ${n} stood out there with the lamp, telling us that you'd seen. Then ${he} came in and sat down, and ${he} didn't wake up. You did see it. I know that you saw it.`,
  mira: (n, he, him) => `It was the pipe. Two people dug. One held the lamp, and that was ${n}, for six hours, in a suit that's good for ten. The battery was old. I knew it was old. ${he === "he" ? "He" : "She"} didn't wake up.`,
  tomas: (n, he, him) => `We're all right now, thank you. It was the pipe. ${n} would stay out with the lamp. ${he === "he" ? "He" : "She"} could see yours, you know, and ${he} was so pleased. We brought ${him} in, and ${he} didn't wake up.`,
  lena: (n, he, him) => `The pipe shut, and we got it open. ${n} held the lamp for six hours. Exposure. I've signed it. I've left a line empty for why. I thought that you might want to fill it in. ${he === "he" ? "He" : "She"} didn't wake up.`,
  sela: (n, he, him) => `We dug for two days, and now we can breathe. ${n} held up the lamp. ${he === "he" ? "He" : "She"} told us that your light was up too, and that you were coming. ${he === "he" ? "He" : "She"} did not wake up. We had stopped waiting by then. ${he === "he" ? "He" : "She"} had not.`,
  vess: (n, he, him) => `The pipe's clear. We did it. ${n} held the lamp. I said that I'd do it, and ${he} said no, I'd done enough of that. Six hours. ${he === "he" ? "He" : "She"} didn't wake up. Yours was up. Why was yours up?`
};
const longHand = him => him === "him" ? "his hand" : "her hand";
// What was in their hands, or in their pockets.
const LONG_LEFT = {
  elias: `In his glove there was a key. It's to your door. He'd locked it behind him, and he'd been meaning to bring it back.`, mira: `In her pocket there was a list, in pencil, of what to check on the heater, and in what order. The first four were ticked.`,
  jiro: `In his pocket there was a page out of the log. It has a line for every hour. The last line says ARRIVED, and the time, and it's very neat.`, tomas: `Inside his suit there was a jar of soup. He'd carried it against his skin all the way, and it wasn't frozen.`,
  amara: `In her glove there were seven beans. She'd brought them in case there was ever a bit of ground to spare.`, sela: `She had set the lamp down beside her, where everybody could see it. It was still lit. It went on for two more days.`,
  vess: `Her radio was on. She'd had it on the whole time, on the channel that you use, with nothing coming out of it.`, lena: `Her watch was still going. She'd been taking her own pulse, and writing it down. It gets very untidy toward the end, and she'd made a note about that.`
};
// The same, for somebody who never left their own door: they were holding up the lamp.
const LONG_LEFT_HELD = {
  elias: `In his glove there was a key. It's to your door. He'd kept it since the houses split, and he'd been meaning to bring it back.`, jiro: `In his pocket there was a page out of the log. It has a line for every hour. The last line says LAMP STILL UP, THEIRS AS WELL, and the time, and it's very neat.`,
  tomas: `Inside his suit there was a jar of soup, and it wasn't frozen. He'd been keeping it warm for whoever came.`, amara: `In her glove there were seven beans. She'd been going to give them to whoever got there.`
};
// On the radio again, because you'd kept a cell.
const LONG_ALIVE = {
  elias: `I'm here. It was the pipe. It's clear. I've got all my fingers. That cell of yours ran out about an hour after I did.`, mira: `It was the pipe. I've cleared it, and I've put a cage over the top, so that it won't happen again. The cell had nine minutes left in it. Nine.`,
  jiro: `I'm perfectly well. I was four degrees off, by the end. I'd like that kept between us. It was the pipe. We've had toast.`, tomas: `I got here, and there they all were, as blue as anything, and we dug out the pipe, and I've had a very nice few days. I missed you. Did you eat the soup?`,
  amara: `I'm grand! I mean it, this time! It was the pipe. I fell over nine times, and I've a bruise like a map of Ireland. Is anybody in my chair?`, sela: `I am here. I am well. It was the pipe. I was warm for the whole way, and I knew why, and I thanked you out loud at every kilometer.`,
  vess: `Status: I got there! I saw the lamp, and I kept walking, and it was people! It was real people, and they were so pleased! I want to do it again. I don't want to do it again.`
};
// Nobody went, and nobody died of it: they'd had eight cells from you.
const LONG_MANAGED = {
  elias: `It was the pipe. We got through to it on the second day. Seven cells gone. With six we'd be dead. I've worked it out.`, jiro: `It was the pipe. We ran everything off the cells for two days, and dug. There's one left. I've been looking at it, rather.`,
  amara: `It was the pipe. We dug. If you'd kept those cells for yourselves, love, there'd be nobody to answer you. I've been practicing how to say that and not roar at you for not coming.`, mira: `The pipe shut. We used seven cells in two days to melt it. I hadn't planned for that. You gave us eight. I'd like you to know that it was the right number.`,
  tomas: `It was the pipe, and it was a bit of a worry, and it's all over now. We did hope that somebody would come. But we had the heat, and that was you.`, lena: `The pipe shut. Nobody's dead. That's your eight cells, and my swearing. You might've sent somebody to say hello.`,
  sela: `It was the pipe. We were very frightened, and we were warm, and you had given us that. I was angry that nobody came. I am less angry now. It goes up and down.`, vess: `We're all here! It was the pipe. We held the lamp up, and yours came up too, so we knew that you'd seen. And then it was only us. But we'd got your cells.`
};
const LONG_TOGETHER = {
  elias: `One door. Everybody's inside it. I've counted four times. I don't need to. I like how it comes out.`, jiro: `There isn't room for the map, with everybody in. I've folded it. It's only the one house now, in any case.`, amara: `Would you look at the state of us. One pot, nine elbows, and not a soul missing. I never want to see any of you again as long as I live, and nobody's to leave.`,
  mira: `That house will be at minus sixty by now. Every pipe in it will have split. I know which ones first. I'd still have left it.`, tomas: `I've never had so many people to cook for in such a small place. I've had to ask two of them to eat standing up. I'm so happy that I could cry.`, lena: `Nobody's dead. I've been all round the room twice. I've had hospitals with worse numbers on a good day.`,
  sela: `They had held up the lamp for a day and a half. They took turns. They did not know that we had seen it, until we fell in through the door.`, vess: `You all came. All of you. We only held up one light, and you all came. I didn't know that you could do that.`
};

// The other way round: somebody who lived there already, and somebody who'd walked.
const LONG_TOGETHER_TURNED = {
  sela: `We had held up the lamp for a day and a half. We took turns. We did not know that you had seen it, until you fell in through the door.`, vess: `We all came! All of us! It was only one light, and we all just got up and came! I didn't know that you could do that.`
};
// Was this one on the rope with you?
const longTold = who => who === "sela" && !longWalkers().includes(who) || who === "vess" && longWalkers().includes(who) ? LONG_TOGETHER_TURNED[who] : LONG_TOGETHER[who];

registerScenes({

  // PRE: long_lamp | WRITES: long_wait, by choice | DEATH: none yet | IMAGE: REUSE images/corridor_half_dark.jpg, or images/ending_landfall_ice.jpg on the walk (people-free)
  long_wait: {
    get image() { return state.flags.long_go === "all" ? "images/ending_landfall_ice.jpg" : "images/corridor_half_dark.jpg"; },
    text: () => {
      const f = state.flags;
      if (f.long_go === "all") {
        const walk = longWalkers(), a = walk[0], b = walk[walk.length - 1];
        return [
          `Day one hundred and forty-six. You've been walking for eighteen hours, all on the one rope. You can't see who's in front of you. You can see the rope go tight, and then you walk.`,
          a ? `${crewFirstName(a)}: ${longWalk(a)}` : ``,
          b && b !== a ? `${crewFirstName(b)}: ${longWalk(b)}` : ``,
          `The light goes out of sight, and then it's there again, a bit higher up. Somebody over there is still holding it. Then the rope goes tight, and it doesn't go slack. Somebody has sat down.`,
          `You're about halfway. What do you do?`
        ].filter(Boolean).join("\n\n");
      }
      const sent = f.long_go === "send" ? f.long_who : "", near = lampsMine().filter(who => who !== sent), a = near[0], b = near[near.length - 1], name = sent ? crewFirstName(sent) : "";
      return [
        sent ? `Day one hundred and forty-seven. ${name} has been gone for two nights. Last night the light came down at last. Then it went up, and down, and up. So there's somebody over there who can lift a lamp. You can't tell who.`
          : `Day one hundred and forty-seven. The light stayed up for six hours on that first night. Then it came down. There hasn't been one since.`,
        a ? `${crewFirstName(a)}: ${sent ? LONG_WAITS[a] : LONG_WAITS_STAY[a] || LONG_WAITS[a]}` : ``,
        b && b !== a ? `${crewFirstName(b)}: ${sent ? LONG_WAITS[b] : LONG_WAITS_STAY[b] || LONG_WAITS[b]}` : ``,
        sent ? (near.length ? `There's a space in the bed where ${name} sleeps. Nobody has rolled into it.` : `It's only you in the house. You've kept to your own side of the bed.`) : `Nobody has said that you were wrong. They've stopped asking you to pass things.`,
        `There are days of this left. You can't go, and you can't know. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const f = state.flags, sent = f.long_go === "send" ? f.long_who : "", name = sent ? crewFirstName(sent) : "", walk = f.long_go === "all" ? longWalkers() : [], alone = sent && !lampsMine().some(who => who !== sent);
      const go = (key, text, reply) => ({ text, next: "long_stops", flag: { long_wait: key }, reply });
      if (f.long_go === "all") return [
        go("lamp", "Go in front, and hold up your lamp.", [`You put it up as high as your arm goes. After a moment the one in front of you moves. It goes from side to side, very fast. Somebody over there is jumping up and down.`, `The rope goes slack. Whoever sat down has got up again. Nobody tells you who it was, then or later.`]),
        go("talk", "Everybody say what they want for breakfast.", [`It goes back along the wire, one at a time. Eggs. An orange. Eggs. ${walk.includes("lena") ? `"A cigarette," says Lena.` : `Somebody wants a clean shirt, and is told that it isn't food.`} By the third time round they're arguing about the eggs, and you're all walking.`, `There's no egg on this world. You have a great many opinions on how it ought to be done.`]),
        go("work", "Count out loud. A hundred steps, then a rest.", [`You count. At a hundred everybody stops, and leans on everybody else. Then you count again. You do it ninety times. Your voice goes, at about sixty, and somebody else takes over, and then somebody else.`, `The last hundred is counted by everybody. The door opens at eighty-three.`])
      ];
      return [
        go("lamp", sent ? `Hold up the lamp, every hour. ${name} might look back.` : "Hold up the lamp, every hour, all night.", alone ? [`You go out on the hour. You hold it up for as long as your arm lasts, and then you use the other arm. There's nobody to take a turn, so you take them all.`] : [`You go out on the hour. You hold it up for as long as your arm lasts, and then you use the other arm. On the second night there's somebody there already, doing it.`, `By the end there's a list for it. You didn't make the list. Nobody has missed a turn.`]),
        go("talk", alone ? `Talk about ${name}. Out loud, to the stove.` : sent ? `Talk about ${name}. Everybody, one story each.` : "Say it out loud. We saw it, and we stayed.", alone ? [`You tell it everything that you know. It takes most of the night, and the stove clicks in the right places. Near morning you hear yourself say "used to," and you go back, and you say that bit again properly.`] : sent ? [`There's a silence, and then there's a story, and it's about a pair of trousers. After that you can't stop them. It's nearly morning when somebody says "used to," and everybody hears it.`, `"Uses to," says somebody else. "Still does." So for the rest of the night that's how everybody says it.`]
          : [`It's very quiet. Then somebody says, "I was glad." They've got their face in their hands. "When you said that nobody goes. I was glad, for about a second. I wanted to tell somebody."`, `Nobody gets up. After a while somebody moves along, so that there isn't a gap on the bench.`]),
        go("work", "Find something to mend. Then the next thing.", [`You take the door off and you put it back. You take the stove to pieces. There are fourteen parts, and you clean them all, and there are thirteen when you've finished. It works better.`, `You sleep for an hour here and there, sitting up. ${alone ? `Once you wake up with the blanket round you, and you look for who did it. It was you.` : `Somebody puts a blanket round you, and doesn't say that they've done it.`}`])
      ];
    }
  },

  // PRE: long_wait | WRITES: long_said, by choice | DEATH: longFate(), one person or nobody, on entry | IMAGE: REUSE images/bridge_in_cloud.jpg (people-free)
  long_stops: {
    image: "images/bridge_in_cloud.jpg",
    onEnter: () => { const who = longFate(); if (who) kill(who, state.flags.long_go === "send" ? LONG_CAUSE.sent : LONG_CAUSE.held); },
    text: () => {
      const f = state.flags, lost = longLost(), head = lampsHead(0), sent = f.long_go === "send" ? f.long_who : "", alone = sent && !lampsMine().some(who => who !== sent);
      const open = alone ? `Day one hundred and fifty-two. It stops in the middle of breakfast. You don't notice, because there was never anything to hear. You suit up to go and dig out the pipe again, the one that lets the used air out, and you stand there with the shovel. There are stars, right down to the ground.`
        : `Day one hundred and fifty-two. It stops in the middle of breakfast. Nobody notices, because there was never anything to hear. Then somebody suits up to go and dig out the pipe again, the one that lets the used air out, and doesn't come back in. You all go and look. There are stars, right down to the ground.`;
      if (f.long_go === "all") {
        const all = yearHere(), a = all.find(who => longWalkers().includes(who)), b = all.find(who => !longWalkers().includes(who));
        return [open, `There are ${LAMPS_NUMBER[all.length + 1] || all.length + 1} of you in a house that was built for half of that. It was their pipe. The snow had shut it, and there weren't enough of them to dig it out. There were enough once you'd come.`,
          a ? `${crewFirstName(a)}: ${longTold(a)}` : ``, b ? `${crewFirstName(b)}: ${longTold(b)}` : ``,
          `Nine kilometers off, where your own lamp used to be, it's dark. They're all looking at you. What do you say?`].filter(Boolean).join("\n\n");
      }
      const him = lost ? longHim(lost) : "", he = lost ? yearHe(lost) : "", name = lost ? crewFirstName(lost) : "", love = lost && (state.romance[lost] || state.romance.amara_tomas && ["amara", "tomas"].includes(lost));
      return [
        `${open} Then the radio comes on, all by itself.`,
        lost && head ? `${crewFirstName(head)}: ${(f.long_go === "send" ? LONG_SENT_NEWS : LONG_HELD_NEWS)[head](name, he, him)}`.replace("Two people dug. One held the lamp, and that was", lampsTheirs().length > 1 ? "Two people dug. One held the lamp, and that was" : "I dug. One of us held the lamp, and that was") : ``,
        lost ? `${f.long_go === "stay" && LONG_LEFT_HELD[lost] || LONG_LEFT[lost]} ${love ? `You ask them to say it again, and they do. ${alone ? `You've got hold of the edge of the table.` : `Somebody has hold of you by the back of your shirt.`}` : `That was five days ago. They couldn't tell you.`}` : ``,
        !lost && sent ? `${crewFirstName(sent)}: ${LONG_ALIVE[sent]}` : ``,
        !lost && !sent && head ? `${crewFirstName(head)}: ${LONG_MANAGED[head]}` : ``,
        !lost ? (alone ? `You sit down on the floor. You're laughing, and you wipe your nose on your glove.` : sent ? `Behind you somebody has sat down on the floor, and is laughing, and wiping their nose on a glove.` : `Behind you everybody has started to breathe. You hadn't known that they weren't.`) : ``,
        `${lost ? `The radio's still on. They're waiting.` : `They're waiting to hear you.`} What do you say?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const f = state.flags, lost = longLost(), head = lampsHead(0) || yearHere()[0], sent = f.long_go === "send" ? f.long_who : "", sore = head && isWary(head), name = lost ? crewFirstName(lost) : "";
      const go = (key, text, reply, more = {}) => ({ text, next: "long_half", flag: { long_said: key }, ...more, reply }), near = (n) => head ? { affinity: { [head]: n } } : {};
      if (f.long_go === "all") return [
        go("own", "It was your order. You'd give it again.", [`"Good," says somebody. "I'd have gone without you." Nobody argues about whose house it was. They argue about whose turn it is to have the chair.`]),
        go("ask", "Ask where everybody's going to sleep.", [`It turns out that there's a list. They'd made it while you were all still asleep, in a heap, in your boots. Your name's on it, between two others, and it says NO SNORING next to it.`]),
        go("go", "Don't say anything. Go and look at the stars.", [`They come out after you, one at a time. Nobody has to hold a lamp up. You all stand there in the dark, for no reason at all, until somebody's battery begins to beep.`])
      ];
      if (lost) return [
        go("own", f.long_go === "send" ? `"I sent ${longHim(lost)}. That was me."` : `"We saw it. I said that nobody goes."`, [`It's the first thing that you've said to them in three weeks. Nobody tells you that it wasn't your fault.`, sore ? `"No," somebody says, in the end. "It was you." There's a long breath on the line. "All right. You've said it. Come over."` : `"I know," somebody says, in the end. "We knew who it was. We've been sitting here thinking about you having to hear it. Come over."`], near(sore ? 4 : 3)),
        go("ask", "Ask them to tell you all of it. Slowly.", [`They do. It takes an hour. There's a part about a cup, and a part about boots, and there's a thing that ${name} was heard to laugh at. You ask about that twice.`, `When it's over there isn't anything else to ask. Nobody switches off.`], near(2)),
        go("go", "Don't say anything. Put your boots on.", [`You're past the last lamp before anybody has caught you up with the rope. It's nine kilometers, and it's so clear that you can see their door for the last three.`, `They've kept ${longHim(lost)} in the cold, under a clean sheet. You sit there. After a while somebody brings out a chair, and puts it next to yours.`], near(2))
      ];
      return [
        go("own", sent ? `"You got there." Then say it again.` : `"We should have come. I'm sorry."`, [sent ? `"${sent === "sela" ? "You are" : "You're"} breaking up," says ${crewFirstName(sent)}. The line's perfectly clear. There's a good deal of sniffing, at both ends of it.` : `There's a long quiet. "Well," somebody says. "You held your lamp up. We did see it." It isn't all right yet. It's somewhere that you can start from.`], sent ? { affinity: { [sent]: 3 } } : near(3)),
        go("ask", "Ask who's there. Every name.", [`They say them, one at a time, and after each of them there's a shout from the back of the room. Then they ask for yours. It takes ten minutes, and everybody does it very properly, and at the end nobody can speak.`], near(2)),
        go("go", "Tell them you're coming over. Now. All of you.", [`There are boots everywhere. Somebody goes without breakfast, and somebody goes with it, in a pocket. At halfway you can see a row of small lights coming the other way, and they've started to run.`, `You can't run in a suit. They all fall over.`], near(2))
      ];
    }
  },

  // PRE: long_stops | WRITES: long_half, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  long_half: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const f = state.flags, lost = longLost(), all = f.long_go === "all", voice = ["elias", "mira", "jiro", "amara", "sela", "vess", "tomas", "lena"].find(who => isAlive(who) && !(lost && isWary(who))) || yearHere()[0], sore = lost ? lampsMine().filter(who => who !== voice && isWary(who)).sort((a, b) => opinionScore(a) - opinionScore(b))[0] || "" : "", stones = stonesLost().filter(who => who !== lost).length;
      return [
        `Day one hundred and fifty-six. ${all ? `You've all come out as far as halfway, to see what's left.` : `Both of the houses have come out as far as halfway.`} ${stones > 1 ? `The stones are under three meters of snow. It takes the whole morning to find them.` : `The stone's under three meters of snow. It takes the whole morning to find it.`}`,
        lost ? `There's a new one. Everybody helped to carry it. ${{ say: `You say ${longHis(lost)} name, and how it was, as you did for the others.`, ask: `Everybody says one thing. One of them's very rude, and it's the best of them.`, quiet: `Nobody says anything. You stand ${longHis(lost)} stone up, and it stays up the first time.` }[f.lamps_names] || `Somebody says ${longHis(lost)} name.`}` : ``,
        sore ? `${crewFirstName(sore)}: ${LONG_SORE[sore][f.long_go === "send" ? 0 : 1]}` : ``,
        voice ? `${crewFirstName(voice)}: ${LONG_AGAIN[voice]}` : ``,
        `There are ${all ? `a good many sheets of plate in the house that you left` : `two sleds, and four sheets of plate that nobody needs`}, and about a week's work in everybody. What do you put up here?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const all = state.flags.long_go === "all", go = (key, text, reply) => ({ text, next: "long_night", flag: { long_half: key }, reply });
      return [
        go("rope", `A rope, on posts, all nine kilometers.`, [`It takes every rope that there is, and the curtains, and a good many trousers. There are four hundred posts. Each of you has signed some of them.`, `When it's done you can shut your eyes at one end and walk to the other. Somebody does it for a bet. It takes seven hours, and there's a shout from every post.`]),
        go("hut", "A hut, with a heater and a bed.", [`It's the size of a cupboard. It has a bed, a pot, and one cell that nobody's allowed to touch. IF YOU CAN READ THIS, YOU'RE HALFWAY, it says on the door.`, `On the first night nobody needs it, so everybody tries to get inside it at once. ${all ? "All of you fit, if nobody breathes in." : "Both houses fit, if nobody breathes in."}`]),
        go("bell", "The ship's bell, and somebody to ring it.", [`You take the bell out of the ship and hang it up between two sheets of plate. You can't hear it, with no air. You can feel it, in your boots, from a kilometer off on a still day.`, `Once for "here". Twice for "all well". Nobody can agree on what three ought to be, so everybody's afraid to ring it three times.`])
      ];
    }
  }
});

const LONG_AGAIN = {
  elias: `It'll snow again. There ought to be something here. You shouldn't have to guess which way the other door is.`, mira: `Nine kilometers isn't far. It's only far if you can't see. I'd like to fix that. I don't care how.`, jiro: `I've moved halfway, by six meters. I'd had it wrong. I thought that we might put something on it, so that it stays put.`,
  amara: `I'm not doing that again, love. Standing in there, looking at a light, and no way to get to it. We're putting something here, if I have to knit it.`, sela: `I do not want it to be only stones, in this place. I would like there to be one thing here for the living.`, vess: `There's just nothing out here. There ought to be something. Even a sign. Even if it only says hello.`,
  tomas: `I keep thinking, if there'd been so much as a bench. You'd sit down for a minute, and have something hot, and then you'd go on.`, lena: `If anybody's going to walk about in the dark, I want somewhere that I can treat them. Or a railing. I'd settle for a railing.`
};
// [if you sent whoever died, if you kept everybody in]
const LONG_SORE = {
  elias: ["You knew what a suit's good for. You sent one anyway. I'd have gone. I'd have liked to be asked.", "They held it up for six hours. We could all see it. That's what I've got to say."], mira: ["Ten hours of battery. Thirty-six hours of walk. You can do that sum. I know that you did it.", "I've worked out when we'd have got there. I wish I hadn't. I'm not going to tell you what it came to."],
  jiro: ["I've written it up. I've used the word sent. I did look for another one.", "I've written it up. I put down the time that we saw it, and the time that it went out. I didn't put anything in between."], tomas: ["I'd like to be fair to you, Commander. I'm finding it rather hard today. Perhaps tomorrow.", "I'm sure there was a reason, Commander. I've been trying for a week to remember what it was."],
  amara: ["Don't come near me for a while, Commander. I'll come and find you. I don't know when.", "We had the lamp up, Commander. We sat there nice and warm with the lamp up, like an inn. God forgive us."], sela: ["I am angry, and I am sad, and I do not know which of them is holding the other one up. Please stand somewhere else.", "I should have gone out of that door by myself. I will always know that I did not. I think that you will, too."],
  vess: ["You didn't see that lamp coming the other way. They did. I keep thinking about how happy they must have been.", "I know what it's like on that end of it. I did tell you. I told you all what it meant."], lena: ["I'd have told you what it would do. In numbers. You didn't ask me, because you knew.", "Six hours in the cold. I could draw you a chart. I've decided not to, and I'd like you to know that I decided."]
};
