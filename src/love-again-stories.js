// Sunsplitter — love-again-stories.js
// SUN-ROMANCE-AGAIN-02: the story that each of the five has with you, in a run after the one in which you had it. Measured after SUN-ROMANCE-AGAIN-01:
// with the same woman again, what still came back word for word was mostly here (src/scenes-89.js, the late hours, and Vess in the relay bay).
// How a way is written and when it comes: src/love-again.js, which takes these in. Each keeps what the scene is about (the handover sheet, the
// graph, the house, the argument, the radio), because her last moment and the endings speak of it, and its buttons do the same as the first way's.
// love: only while she's with you, and nothing has been broken between you. What she says when it's cold has one way, and it stays as it is.
// No new state, no new picture, no private hour shown, changed or added. Dead or unrecovered: read from isAlive, as in the first ways.

// The words of the first way, with some of its lines said otherwise. What the run has put in between stays.
function loveSwap(first, lines) { return lines.reduce((text, [was, now]) => text.replace(was, () => now), first); }
const loveCrisis = late => arcGuest() ? late : `While ${closeCrisis()} was bad`;
const loveLate = who => dateLateLine(who) + quarrelLateLine(who) + homeLateLine(who);

const LOVE_STORIES = {
  // ─── Lena: the handover sheet ───
  close_lena: { love: true, more: [{
    text: () => {
      const taught = closeFirst("tomas", "amara", "jiro", "elias", "mira", "sela", "vess"), others = closeOthers("lena"), name = taught && crew[taught].first;
      if (!taught) return null;
      return `There's an examination going on in medbay. ${name} is standing up very straight, and Lena has a clipboard.

Lena: It's two in the morning. The Commander says, "I'm fine." What do you do?

"Soup," says ${name}.

Lena: There isn't any soup.

${name} thinks about it. "Sit on them," says ${name}.

"Pass," says Lena. Then she sees you in the hatch. She doesn't hide the clipboard. HANDOVER, it says, and under PATIENT she has put you.

"It's for when I can't," she says. "${livesOthers("lena").length > 1 ? "They've each got a bit of you to look after. I've been testing them." : "I can't leave you to just anybody. I've been testing."} Don't make a face." There's one line that nobody has got yet. It says SIT UP WITH THEM. ${others.length ? `There was a name on it, and she has crossed it out. You can still read it. "${crew[others[0]].first} passed that one," says Lena. "First time. So I've changed the question."` : `"Nobody can pass that one," says Lena. "I keep making it harder."`}

She holds out the pen. "You have to sign. You're the body."`;
    },
    replies: [
      [{ who: "lena", text: `You sign it. She reads the signature twice. "That's you handed over, then," says Lena. She hangs the clipboard up on the wall, and she doesn't fill in the last line. She gives it a look as she goes past.` }],
      [{ who: "lena", text: `Lena looks at her own name, in your writing. "She isn't reliable," she says. "She's terminal." But she takes the pen off you, and she puts UNTIL THURSDAY after it. She seems quite taken with that.` }],
      [{ who: "lena", text: `You tear it in two, and give her the halves. "Fail," says Lena. She already has the tape out. "That was only the top copy." She isn't looking at you. "I've never had a patient do that," she says. "They generally say thank you."` }]
    ]
  }] },
  close_lena_late: { love: true, more: [{
    text: () => loveLate("lena") + `${loveCrisis("On the worst of the nights")}, Lena slept for ten minutes at a time, standing up, with her forehead against a locker. She had told you to wake her at ten. Once you gave her eleven. "I counted," said Lena, and that was all she ever said about it.

Now it's late, and nobody wants her for anything. She's teaching you to tie a knot with one hand, the way that a surgeon does it. You're doing it on your own bootlace, and you're terrible. She has laughed so much that she's had to hold on to the bench. ${{
      signed: `The clipboard's on the wall behind her, and nobody has filled in the last line.`,
      hers: `The clipboard's on the wall behind her. LENA, it says, UNTIL THURSDAY. There have been five Thursdays since.`,
      torn: `The handover sheet's on the wall behind her, with tape across it both ways.`
    }[state.flags.close_did] || ``}

Her watch goes off. It's eighteen minutes past two, and it's her pills. She turns it off without looking at it.

"Over, and then under," says Lena. "No. Under. Give it here."

That was half an hour ago. The pills are still on the bench. She has never once been late.`,
    labels: ["Ask her to show you the knot again.", "Tell her that her watch went off."],
    replies: [
      [{ who: "lena", text: `She shows you twice more, slowly, with her hands over yours. Then she sees her own wrist. It's a while before she says anything. "I turned that off," says Lena. "I thought that it was for somebody else."` }],
      [{ who: "lena", text: `"It did not," says Lena. She looks at it. Then she looks at the pills, as if they'd come in without knocking. She takes them. "I've been ill every minute since the launch," she says. "I've got it all written down. Now there's going to be a gap, and I'll have to put you in it."` }]
    ]
  }] },

  // ─── Mira: the graph ───
  close_mira: { love: true, more: [{
    text: () => {
      const others = closeOthers("mira");
      return `Mira has put two chairs side by side in her cabin. There's a bearing on one of them. You're to sit on the other.

She stands in front of you both, with a pencil.

"I've started sleeping," says Mira. She opens her locker, and there's a graph on the inside of the door. It goes along the bottom for weeks, and then it goes up, like a step, and it stays there. "Two things changed on that day. I took that out of the drive, and I put in a new one. And you stayed the night."

She looks at the bearing. She looks at you. She gives you each about the same time.

"It's one of you," she says. "I can't put the old one back. We'd shake to pieces. So you'd have to stay away. Four nights would do it." ${others.length
        ? `She turns the pencil round. "${state.flags.bunks ? `You'd still have ${crew[others[0]].first}, in the big bed, I expect.` : `You'd be at ${crew[others[0]].first}'s, I expect.`} That doesn't change the result. I only notice that I know how far it is. It's thirty-one meters."`
        : `She turns the pencil round. "I don't want to do it," says Mira. "That isn't a result. I thought that you should have it anyway."`}`;
    },
    replies: [
      [{ who: "mira", text: `"Thank you," says Mira, and she picks up the bearing to take it back. On the third night somebody taps on the pipe by your bunk, at twenty to five. You tap back. In the morning there's a note. It says, PLEASE DISREGARD NIGHT THREE.` }],
      [{ who: "mira", text: `Mira turns to the other chair, and she bends down, and listens. "It says that it was you," she says. It takes you a second. It takes her one as well, and then she puts her hand over her mouth. "I did one," says Mira.` }],
      [{ who: "mira", text: `She thinks about that. She takes the bearing off its chair, and sits down there herself. "Then it isn't an experiment," says Mira. "It's only nice." After a while she gets up, and writes along the bottom of the graph, CAUSE NOT KNOWN. DO NOT FIX.` }]
    ]
  }] },
  close_mira_late: { love: true, more: [{
    text: () => loveLate("mira") + `${loveCrisis("When things were at their worst")}, a slip of paper came from Mira every two hours, with what was going to fail next. At the bottom of each one she'd put EAT SOMETHING, and how much.

Tonight she has brought a drawing. It's the one from the wall in engineering, and it has a box on it for everything that you'd all die without. Every box has two lines going into it. Mira doesn't build anything that hangs on one.

There's a new box, down in the corner. It says MIRA SLEEPS. It's got one line going into it, and the line comes from you.

${{
      away: `"It isn't the bearing," she says. "There's a hole in the graph four nights wide. I was awake for all of it."`,
      bearing: `"It isn't the bearing," she says. She has it in her jacket pocket, and it pulls the whole jacket down on that side. "I tried it. I had it next to me for a week. It's only cold."`,
      unknown: `"I've stopped filling in the graph," she says. "I forgot. I've never forgotten to fill in anything, so now I do know what it is."`
    }[state.flags.close_did] || ``}

She puts her finger on the one line.

"If you aren't there, I don't sleep. If I don't sleep, I make mistakes, and I'm the one who does the air," says Mira. "That's a single point of failure. I went looking for who'd put it in. It was me."`,
    replies: [
      [{ who: "mira", text: `Mira looks at you for four seconds. Then she draws another box, next to hers, with a line going the other way. She studies it. "Now each of them's only held up by the other," she says. "That shouldn't stand." She holds it at arm's length. "It's been standing for weeks," says Mira.` }],
      () => {
        const spare = closeFirst("elias", "amara", "sela", "jiro", "tomas", "vess", "lena");
        return [{ who: "mira", text: spare ? `She's gone for a quarter of an hour, and there's a second line on the drawing when she gets back. "${crew[spare].first} says that I'm to knock," says Mira. "I asked what the hours were. I was told that there aren't any." She keeps looking at the line. It's in somebody else's pencil.`
          : `"There isn't anybody else to tell," says Mira. She thinks. Then she draws the second line herself, and it comes from the drive. "It's up all night," she says. "And it has never repeated anything."` }];
      }
    ]
  }] },

  // ─── Amara: the house ───
  close_amara: { love: true, more: [{
    text: () => {
      const others = closeOthers("amara"), lone = livesOthers("amara").length === 0;
      return `"Wipe your feet," says Amara.

There's string on the deck of the growing bay, between the racks, held down at the corners with dried beans. She has laid out a whole house in it, the right size. She gives you her key, and she waits until you've pretended to use it. It's the first time that you've had it in your hand.

"That's twenty-two stairs you've just come up, with no light on them," she says. "Say good morning to Mrs. Bankole on the landing." You say good morning to Mrs. Bankole. "She thinks that you're too thin."

${[isAlive("elias") && `Elias comes in for a tray. He looks at the floor, and then he goes the long way round, and he comes in by the door.`, isAlive("tomas") && `Tomas walks straight through the kitchen wall. "You're standing in the sink," says Amara.`].filter(Boolean).join("\n\n")}${isAlive("elias") || isAlive("tomas") ? `\n\n` : lone ? `The next room's all window. She has you stand in it.\n\n` : ``}${others.length ? `"That's the box room," says Amara. "I've put it in for ${crew[others[0]].first}, if it's wanted. I'm only asking, love. I like to know how many for breakfast."\n\n` : ``}The last room has the bed in it. It's a long shape, under a window made of string. She lies down in it, on the deck, with her hands folded.

"I have the left," she says. "So what would you do with yourself, in my house?"`;
    },
    replies: [
      () => {
        const rest = livesOthers("amara");
        return [{ who: "amara", text: `"That's where I am," says Amara. She doesn't move. You lie down and try to push her over, and she holds on to a rack. ${rest.length > 1 ? `People come in for their trays, and step over the two of you, and give their opinions. ` : rest.length ? `${crew[rest[0]].first} steps over the two of you to get at a tray, and takes Amara's side. ` : ``}"It's drafty, and you'd ${state.flags.cat ? `have the cat on you` : `have somebody's feet on you`}," she says. In the end she lets you have the window until Sunday.` }];
      },
      [{ who: "amara", text: `She's quiet for so long that you lift up your head to look. "I went up those stairs for eleven years with one hand on the wall," says Amara, to the ceiling. "Everybody who ever came to see me said that somebody ought to do something." She reaches out to where the stairs are, and puts down one bean. "There," she says. "That's your lamp."` }],
      [{ who: "amara", text: `Amara sits up. "No," she says. "There isn't." She winds the string in round her hand, one wall at a time. She picks up the beans as well, because they can be eaten. "I know that there isn't, love. I'd got as far as the bed," she says. "You could have told me on the stairs."` }]
    ]
  }] },
  close_amara_late: { love: true, more: [{
    text: () => {
      const rest = livesOthers("amara").length;
      return loveLate("amara") + `${loveCrisis("When things were tight")}, Amara sang. It was the same four songs, from beginning to end. ${rest ? `When somebody begged her to stop, she said that she was only checking they'd the breath to complain.` : `When you begged her to stop, she said that she was only checking you'd the breath to complain.`}

There's a card on the hatch of the growing bay. A. VALE, it says. TOP FLOOR. RING TWICE. Under it there's a spoon on a wire, and a tin. ${rest > 1 ? `Nobody will say who put it up, and they all want to know if you've rung.` : rest ? `She swears that it wasn't her.` : `She has done the lettering herself, and she's very proud of it.`}

You ring twice.

"It's open," says Amara. "It's always open. It's a hatch."

${{
        window: `There's a curtain up, behind the bean rack, and there's no window behind the curtain. "That's your side," she says. "Until you complain about the draft."`,
        light: `The lamp over the hatch is lit. That lamp has been dead since the launch. You did it on Tuesday, and you'd hoped that nobody had seen. "I've been up and down under it all day," she says. "I'd no reason to."`,
        none: `There's a second line on the card, under her name, and there's nothing on it. "I've left that for you," she says. "You can put yourself down when you believe in it."`
      }[state.flags.close_did] || ``}

She takes the cord off over her head, and the key swings on it. "Here," says Amara. "If there's a bell, there ought to be somebody with a key. Mind it for me tonight."`;
    },
    replies: [
      [{ who: "amara", text: `It's heavier than it looks. "You'll be wanted at six," says Amara. "I can't get in without that." There isn't a lock on the hatch. She goes on looking at you until you've said that you'll be there at six.` }],
      [{ who: "amara", text: `She bends down her head for it. She has hold of your wrist, and she doesn't let go of it. "That was the right one," says Amara. "I wanted to see would you know." She gives you the hook on the back of the hatch instead. "That's for your coat," she says. "I don't give that to everybody, either."` }]
    ]
  }] },

  // ─── Sela: an argument, by appointment ───
  close_sela: { love: true, more: [{
    text: () => {
      const others = closeOthers("sela"), told = closeFirst("amara", "lena", "jiro", "tomas", "vess", "mira", "elias");
      return `There was a note under your cup this morning. NINETEEN HUNDRED, it said. AN ARGUMENT. PLEASE BRING A REASON.

Sela has put out two chairs, and some water, and a dinner plate.

"${told ? `I asked ${crew[told].first} how it is done,` : `I have read about how it is done,`}" she says. "One of us throws a plate. I have put it where we can both reach it."

She sits down, very straight, and looks at her page.

"Yesterday at supper I was asked whether I was cold," says Sela. "You said, 'No, she's all right.' I had already opened my mouth. I had to shut it again. I was cold."

She puts one finger on the next line, so as not to lose it.

"When I was small there were several people whose work it was to know if I was cold. They were kind, and they were nearly always right. I do not want you to be another of them." ${others.length && !state.flags.bunks ? `She turns the page over. "The second item is ${crew[others[0]].first}," she says. "I like her. I found it out from a sock. I would rather have found it out from you." ` : ``}She moves the plate one inch toward you. "I believe that it is your turn," says Sela.`;
    },
    replies: [
      [{ who: "sela", text: `You say that you were being kind. She says that so were they. It goes on until ten to eight. At one point she picks up the plate, and looks at it, and puts it down. "I understand the plate now," says Sela. She's out of breath. "Are we still," she says, and stops. You tell her yes.` }],
      [{ who: "sela", text: `Sela waits. "There are nine minutes left," she says. You haven't got anything else. She turns over three pages, one at a time. "I had answers to all of the things that you did not say," says Sela. "Some of them are good." So you put your feet up, and ask to hear them.` }],
      [{ who: "sela", text: `Sela opens her mouth, and then she stops, to find out. "My feet are," she says. "The rest of me is not." You wait. You don't say a word. "I would like your socks," says Sela. You take them off, and hand them over, and she puts them on by herself. She leaves the plate where it is.` }]
    ]
  }] },
  close_sela_late: { love: true, more: [{
    text: () => loveLate("sela") + `${{
      argued: `There has been another one, at nineteen hundred. It was about whose feet are colder. Nobody won, and she has put it down again for Thursday.`,
      owned: `Sela has read you a page about herself. She'd left a hatch open on Tuesday, and let all the warm out. You were to be as cross as you liked. You weren't very good at it.`,
      asked: `Sela has asked for three things since supper. She wanted the lamp moved, and then the salt, and then she wanted it to be quieter. She has sat and enjoyed each of them.`
    }[state.flags.close_did] || ``}

There are three cups on the table.

"That one is mine," says Sela. "That one is yours. That one is for the Commander."

It's the one with the chip in it.

"${arcGuest() ? "Before all this was over" : `When ${closeCrisis()} was bad`}, the Commander gave me an order. I did it before the end of the sentence," she says. "I would like you to know who that was for. I would not have been so quick for you."

She turns the third cup round, so that its handle points away from her.

"I keep the two of you apart," says Sela. "It makes a good deal of washing up. I would like it if you helped."`,
    replies: [
      [{ who: "sela", text: `"I would have said, 'Why?'" says Sela. "You would have told me, and then I would have gone. I have timed it. It comes to four seconds." She moves the Commander's cup down to the far end of the table, out of hearing. "I am fond of those four seconds," she says.` }],
      [{ who: "sela", text: `Sela watches you take it off. She hangs it on the back of the third chair, and does up the top button, and puts the cup down in front of it. "Good evening, Commander," she says to it. Then she comes round to your side of the table, and puts her feet on yours.` }]
    ]
  }] },

  // ─── Vess: ten meters ───
  close_vess: { love: true, more: [{
    text: () => `There's a note on your headset. PLEASE WEAR, it says. You put it on.

"Oh, good," says Vess. "Hello. I'm behind the hatch. Please don't come out yet."

You look. You can see the top of her head, in the window of the hatch, ten meters along.

"I've been trying to tell you something since Monday," she says. "I get as far as your face, and then I give you the pressure. You've had the pressure eleven times." That's true. You had wondered. "I thought that I'd do it from here. I've got it written down."

You hear the paper.

"After you've gone, the ${state.flags.vess_intimate ? "bunk's" : "chair's"} warm for nine minutes," says Vess. "I timed it. I'm all right for the nine. It's the tenth one. I don't know what that is. I looked at the gauges, and it isn't any of them."

You tell her what it is.

"Received," says Vess. There's a pencil going. "Is there something that people take for it?"`,
    replies: [
      [{ who: "vess", text: `You lie down where you are, and look at the ceiling. She has a list, and she goes right through it. After that she gives you the weather. There wasn't any on Dawnbreak, so she used to make it up. "Fog tonight," says Vess. "Sorry about that." By midnight you've both stopped talking, and nobody has signed off.` }],
      [{ who: "vess", text: `"There's somebody in the corridor," says Vess, in your ear. "They're at six meters. They've got a nice walk." You knock. It goes quiet for a bit. "There's somebody at the door," she says. "I'll have to call you back."` }],
      [{ who: "vess", text: `You sit down against the hatch, and she does the same on the other side. When she talks you can feel it. It comes through the steel before it comes through the set. "That's you," says Vess. "I thought that it was a pump." After a while you both take the headsets off. You can still hear her.` }]
    ]
  }] },
  close_vess_late: { love: true, more: [{
    text: () => loveLate("vess") + `${loveCrisis("When it was at its worst")}, ${livesOthers("vess").length ? `Vess had everybody aboard in one ear, and you in the other. You didn't know that. You only found out today why she goes about with her head on one side.` : `Vess had you in both ears. She says that it was like being inside a bell, and that she didn't mind it.`}

Tonight she has come to where you are. ${{
      line: `The headset's round her neck, and it's switched off. She keeps putting a hand up to check.`,
      knock: `She knocked, and you said "come in", and she went out and did it again, because she'd liked it.`,
      backs: `You're sitting back to back, as usual. She leans a good deal harder than she used to.`
    }[state.flags.close_did] || ``}

She has a form on her knee. It's the one for the end of a watch. She has put the date. She has put ALL WELL.

"That's everything," says Vess. "There are eleven more lines." She looks at you, and at the two cups, and at the form. "I've never had to do one where nothing went wrong, and there was somebody there. What do people put?"`,
    labels: ["\"This. You put this.\"", null],
    replies: [
      [{ who: "vess", text: `"'This,'" says Vess. She writes it down. She looks at it, and then at the bench, and the cups, and your boots. "It wouldn't mean a thing to anybody else," she says. She writes it on the next line as well. She writes it on all eleven.` }],
      [{ who: "vess", text: `You tell her that your tea tastes of pipe. "Mine, too," says Vess, and she writes it down. Then she writes down that her knee clicks, and that one of the cups has a chip in it. By ten o'clock she's on the back of the form. "There's such a lot of it," she says.` }]
    ]
  }] },

  // ─── The late hours ───
  offshift_lena: { love: true, more: [{
    text: first => loveSwap(first, [
      [/Lena has put the instruments away[^]*?in her handwriting\./, `Lena is tidying. She has every drawer in medbay out on the deck, and she's sitting in the middle of it all with her shoes off. "Mind your feet," she says. "Those are kidneys."\n\nThey're only notes about kidneys. She hands you a folder without looking up.`],
      [/Lena: This one's the crew\.[^\n]*/, `Lena: That's the lot of you. It says what'll go first on each one, and what to do about it. I've drawn pictures, because you'll be in a hurry.`],
      [`The other folder is thinner.`, `Then she hands you another one, and there's hardly anything in it.`],
      [/Lena: This one's me\.[^\n]*/, `Lena: That one's me. There's only the one instruction. No last dose. I want the last hour, and I want to be awake for it. Prop me up in here if you have to, and let me watch somebody work.`],
      [/She waits until you've got both of them under your arm\. Then she uses your name[^\n]*/, `She shuts the last drawer with her foot. Then she says your name. It isn't the rank. It's the one from before, and she only has it out when there's nobody else in the room.`],
      [/Lena: That's everything I know about keeping them alive\.[^\n]*/, `Lena: That's how to keep the rest of them going. I haven't got a folder for what keeps me going. I've got an hour off.`],
      [/Lena: When it gets bad I'm going to ask you[^\n]*/, `Lena: I'll ask you for that dose, at the end. I'll be good at it. I'll have reasons. I want you to say no. Can you do that?`]
    ]),
    get replies() { return [ // the visit that a crisis adds stands before the last one (crisisVisit)
      [{ who: "lena", text: `"Good," says Lena. "I'll be calling you some names. I'd like it on record that I won't mean them." She thinks about it. "I might mean one."` }],
      [{ who: "lena", text: `Lena stops, with a roll of tape in her hand. "Well, that's honest," she says. "Anybody else would've told me no, and I wouldn't have believed a word of it." She puts the tape away. "So now I've got to be brave about it. Damn you."` }],
      ...crisisVisit("lena").map(() => null),
      null
    ]; }
  }] },
  offshift_mira: { love: true, more: [{
    text: first => loveSwap(first, [
      [/Mira is on the deck at junction seventeen[^\n]*/, `All that you can see of Mira is her boots. The rest of her is inside the wall, at junction seventeen, with a lamp. "Pass me the small one," she says, and a hand comes out. You don't know which small one. You give her all of them.`],
      [/She has put a folded coat on the deck[^\n]*/, `She comes out backward, with solder in her hair. There's a second lamp, and it isn't for her.`],
      [`She does it with the hand that can still feel heat.`, `She comes out backward, with solder in her hair. She has been soldering with the hand that can still feel heat.`],
      [/Mira: There's a weld behind this\.[^\n]*/, `Mira: There's a bad weld in there, and it's mine. I did it in the dark, on the bad day, and I ran out of filler halfway. I give it sixty percent, for the rest of the way. There's a box for that in the log, and I've left it empty. I've never left a box empty.`],
      [/She gives you the lamp, and moves over[^\n]*/, `She has you take the panel off and put it back, three times, until you can do it with your eyes shut.`],
      [/Mira: This panel comes off in one move\.[^\n]*/, `Mira: Now there are two people who can get at it. If it goes, you'll be halfway here before the alarm has finished.`],
      [/Mira: Your pulse has come down by eight[^\n]*/, `Mira: You're slower at it when I'm watching. So am I. I'm only mentioning it. I'm going to close it up now. Do I log it, and are you staying?`]
    ]),
    get replies() { return [ // the visit that a crisis adds stands before the last one (crisisVisit)
      [{ who: "mira", text: `She looks at the empty box for a while. "Two people know what goes in it," says Mira. "That's what a log's for." She leaves it empty.` }],
      () => [{ who: "mira", text: `Mira fills in the box. She does the six very neatly. "That's better," she says. "I didn't expect it to be."${nearlyAlone() ? "" : ` By breakfast there's a sign on junction seventeen, and it isn't in her writing. It says, PLEASE WALK SOFTLY.`}` }],
      ...crisisVisit("mira").map(() => null),
      [{ who: "mira", text: `There are six screws. She does five of them, and then she can't find the last one. It's in her other hand. You can see it. You hold the lamp up for her, and you look for it as hard as she does.` }]
    ]; }
  }] },
  amara_page: { love: true, more: [{
    text: first => loveSwap(first, [
      [/The kettle has gone cold[^]*?and no name\./, `The lamp goes out. You can hear the racks dripping. Then it goes on again.\n\n"No," says Amara. "I'll not sleep. I've a thing to show you, love, and I've been putting it off."\n\nIt's in a biscuit tin, in under the seed trays. It's a book with a cloth cover, and it falls open at a page with your rank on it.`],
      [/Amara: I keep a book of who's owed what aboard\.[^\n]*\n\nShe reads it out[^\n]*/, `Amara: Everybody's in it. It's who's owed, and who owes. I do it in ink, so that I can't go soft. That's you.\n\nYou can't read her writing. Nobody can. So she reads it out to you.`],
      [/Amara: There's nothing down against you here, love\.[^\n]*/, `Amara: It's a clean page, love. There's a date, and then there's nothing under it. I've never had one of those before. I keep thinking I've missed something.`],
      [`She puts her hand down flat on the page.`, `She blows on the ink, though it has been dry for weeks.`],
      [/Amara: I'll not add it up for you\.[^\n]*/, `Amara: I've not added it up. I don't, with somebody who has slept in my bed. But it's there, and you'd a right to know it. Do I leave it open?`]
    ])
  }] },
  sela_past_amber: { love: true, more: [{
    text: first => loveSwap(first, [
      [/It's the end of Sela's evening with the lamp\.[^\n]*\n\nSela: The ritual is finished\.[^\n]*/, `The lamp goes down to amber. Other nights, that's when people find their cups, and go. Sela gets up, and shuts the hatch, and comes back. She sits down a good deal closer than she was.\n\nSela: That was the ritual. This is not. I will talk in the usual way now.`],
      [/Sela: There was one night, and afterward[^\n]*/, `Sela: We had one night, and since then we have both been very polite about it. I would like you to know that I was not being polite at the time.`],
      [/Sela: Neither of us has asked the other for a vow\.[^\n]*/, `Sela: I have been very polite with you, some of the time. I was not being polite on the first night. I would like you to know that.`],
      [/She starts on another sentence[^\n]*\n\nSela: I have one that I do not say\.[^\n]*/, `She takes a breath, as if she were going to say something long. Then she lets it go again.\n\nSela: There was a sentence there. I do not say that one. Is there anything that you would like to ask me?`]
    ])
  }] },

  // ─── The way home ───
  // turn_watch is everybody's, and the nights in it are as they were.
  turn_watch: { more: [{
    text: () => `There were nineteen bars of soap on the shelf on the day that you turned round. Now there are six, and they're thin. Nobody says how many months that is.

${isAlive("lena") ? `Lena does her rounds sitting down now, on a stool with wheels. "I'm saving my legs," she says. She's getting thin, like the soap. ${isAlive("jiro") ? `She has raced Jiro on it, the length of Deck 2, and she won.` : `She has been the length of Deck 2 on it, in eleven seconds.`}\n\n` : ``}The Sun used to be a star like the rest of them. Then, one morning, a cup on the bridge had a shadow. People came in to look at it. They stood round it, and nobody would pick up the cup.

The dish points at the Earth now, and it hisses. ${isAlive("vess") ? `Vess has made a list, so that everybody gets ten minutes at it. Nobody has ever missed a turn. Afterward they all say that they heard nothing, and they all take a while to say it.` : `There's a list, so that everybody gets ten minutes at it, and nobody has ever missed a turn.`}

It's a quiet night, and nobody needs an order.${landfallPartners().length ? ` You could go and find somebody.` : ``}`,
    replies: [
      () => isAlive("elias") ? [`At about three there's a knock in the hiss. You've got your hand on the key before you know it.`, { who: "elias", text: `"That's the kettle," says Elias, from the galley. "I've answered it myself."` }]
        : [`At about three there's a knock in the hiss. You've got your hand on the key before you know it. Then it knocks again, and it's the kettle.`],
      () => state.flags.turn_stop === "vault" ? [`The bolts are still there, all eight of them, in a tin. Somebody has greased them. You tell the tin that you hope they're having a good trip.`]
        : [`You sit down on the cold step, and you tell them about the soap. Then you tell them whose idea it was to turn round. You say that it was yours. Nobody argues.`]
    ]
  }] }
};

// A third way for what comes in nearly every run.
const LOVE_THIRDS = {
  bond_mira: {
    text: () => `Mira has sent you a work order. It has a number. LOCATION, ENGINEERING. FAULT, NONE. PARTS REQUIRED, ONE, and then it has your name.

She's sitting on the bottom step of the gantry when you get there, with her gloves off. She has moved over, so that there's room on it for two.

"I didn't know which form it was," says Mira. "There isn't one. I did look."

${ventShadow("mira")}${spoonTogether() ? `"Amara's seen it," she says. "She told me to cross out 'parts.' I didn't see why."\n\n` : ``}"I'm better when you're down here," she says. "I've checked for other causes. I'd like you to have an hour with me, and I don't mean for the drive. I don't know what it'll do to us. You're allowed to say no. There's a box. If it's no, please do it quickly."`,
    replies: [
      null,
      [{ who: "mira", text: `"Not tonight," says Mira. That isn't one of the boxes, so she draws one, and she ticks it. "You can still have the step," she says. You have the step. She tells you about the drive, starting from the front, and it takes until midnight.` }],
      [{ who: "mira", text: `Mira ticks the box. "Thank you," she says. "That's very clear." She puts it in the drawer marked CLOSED, and she goes back to her gauges. You notice that she has sat down in the middle of the step.` }]
    ]
  },
  bond_amara: {
    text: () => `"My hands are filthy," says Amara. "Would you ever roll up that sleeve for me?" You roll it up for her. "And the other one," she says.

Then there isn't anything else. She looks about the bay for it. There's water running somewhere.

"I've had you in here four times this week," says Amara. "There was the tap. There was the other tap. I'd you hold a ladder for me, and there was nothing at the top of it." She has started to laugh. "I've run out of jobs, love."

${spoonTogether() ? `"Mira knows I'm asking. She says that she could've told you about the ladder." ` : hasMark("amara", "privacy_left") && isAlive("tomas") ? `"Tomas knows I'm asking. You shut a hatch for the two of us once, and he still talks about it." ` : ``}"So I'll have to just say it. Do you want me? If it's yes, then I want it out loud, because they'll all be counting who gets your evenings. If it's no, there's a real tap, and you can do that."`,
    replies: [
      null,
      [{ who: "amara", text: `"Company," says Amara. "Well, it beats a tap." She finds you a stool. It turns out that there is one real job after all, and it's beans. You're there until two in the morning, and by then you know who on this ship cheats at cards.` }],
      [{ who: "amara", text: `"No," says Amara. She says it over, to see how heavy it is. "That's grand, love. That's a good plain one. I can carry that." She rolls her own sleeves down. Then she gives you the wrench, and you do the tap.` }]
    ],
    labels: ["Say yes, out loud.", null, null]
  },
  bond_sela: {
    text: () => `Sela opens her door before you've knocked. "You have been out there for two minutes," she says. "I was counting. I had decided that I would open it at three, but I could not wait."

There's yellow all up one of her arms. She has been painting, and she has forgotten that she's holding the brush.

"I have practiced this on the wall," says Sela. "The wall was very good about it."

She stands up as straight as she can.

"I like it when you are near me. I have been careful with that, and I have not told anybody. I do not want to be careful anymore." The brush drips on the deck. "You may be my friend, and that would be a great deal. Or you may say that you want me. Please say which. I am not good at hints. I gave you six."`,
    replies: [
      null,
      [{ who: "sela", text: `"My friend," says Sela. She tries how it sounds, and she nods. "Then I can show you this." It's the wall. There's a circle on it with a great many rubbed-out words all round it. You sit down together, and she tells you what each of them was.` }],
      [{ who: "sela", text: `"Thank you," says Sela. "That is which." She looks at the brush, and seems surprised to find it there. She wipes up the yellow, every drop, before she says good night. She says it very kindly, as though it were you who had asked.` }]
    ]
  },
  vess_transmission: {
    text: () => `You said yes. Vess has put a box round it, and she has gone over the box twice.

"There's something else," she says. "It's a favor. I've never asked for two things in one day." She has a stack of paper under her arm, and the top page is only names. "That's Dawnbreak. It's six years of logs. They're on the front, and after that it's mostly me. The big dish has one long message left in it, and then we're out of range of everybody. I'd like to send it home."

Half a beat.

"I don't know who's at home," says Vess. "I'd like to send it anyway."${isAlive("mira") ? `

Mira has turned right round in her chair, and stopped pretending not to listen. "It fits," she says. "I've just worked it out. You'd have to start now."` : ``}`,
    replies: [
      null,
      [`She sends the page of names first, by itself, and then she waits, as if they had to get clear. Then she sends the rest. It takes four minutes.`,
        { who: "vess", text: `"They've left," says Vess. She keeps her hand flat on the panel until it stops ticking. You tell her good night. You've got as far as the hatch before she works out that she can say it back, and then she says it so loudly that you both jump.` }],
      [{ who: "vess", text: `"All right," says Vess. She folds the page of names up small, and it goes in her top pocket. "They've never been in a hurry." You're nearly out of the hatch. "That was a no to the logs," she says. "It wasn't a no to the other thing. I'm only checking." It wasn't. She nods several times.` }]
    ]
  },
  vess_item_two: {
    text: () => `There's a strip of tape down the middle of the chair. It wasn't there yesterday.

"Item two," says Vess. "I've been doing trials. I can get all of me on to this half of it, if I breathe out." She shows you. She nearly can. "${state.flags.vess_intimate ? `I said that I wouldn't ask again, and I haven't. I've only put down tape.` : vessNight() ? `I'm not asking. I've only put down tape.` : `You said yes to me, and it's been pending ever since. I didn't want to nag. So I've put down tape.`}"

She breathes in again, and there she is on both halves.

"Or there's the deck," she says. "The deck's fine. People sit on the deck. It's your decision, Captain."

She hears that. She shuts her eyes.

"Commander," says Vess.`
  },
  vess_item_two_logged: {
    text: first => /She does not correct it\.$/.test(first) ? (state.flags.vess_item_two === "chair"
      ? `You take the half with nothing on it. The tape doesn't last a minute.

Vess: That's over the line.

It's her elbow. Then it's her knee, and then it's most of her. She gets the log on to what's left of her lap, and there's hardly room to write.

Vess: Dawnbreak log, personal: line not holding. No action taken.`
      : `You sit on the deck, with your back against her boots. She looks down at the top of your head. Then she peels up the tape, very slowly, so that it won't make a noise, and it makes a terrible noise.

Vess: One in the chair, one on the deck. Nobody on watch.

She rolls the tape into a ball, and she does the log.

Vess: Dawnbreak log, personal: two people sitting down. I'd forgotten that you could just sit down.`) + `

"Are you comfortable, Captain?" says Vess.

You both hear it. She does not correct it.` : null
  }
};
