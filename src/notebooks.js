// Sunsplitter — notebooks.js
// SUN-NOTEBOOK-01 (L-065): after an ending, two of the crew have left their notebooks out, and one may be read.
//
// One is the person who is closest to the Commander, the other whoever trusts the Commander least. Each tells the run in
// their own way, from what this run did and nothing else. Nothing is graded. The dead have no notebook out: only somebody
// who's still alive can have put it there. Which one was read is kept in memory (flags.notebook), and changes nothing.
//
// To add an entry: a list of [when, words] in the place in the run where it belongs. The first row that fits is the one
// that's written; a list where none fits is left out. `end` has one for each kind of ending.

const NOTEBOOK_CHIP = "Two notebooks are out on the galley table, open, with nobody near them. You'd have time to read one.";
const NOTEBOOK_CHIP_ONE = "There's a notebook out on the galley table, open, with nobody near it.";

function notebookNow(who) {
  const f = state.flags, trust = state.trust[who], start = freshState().trust[who], lost = [...new Set(state.dead)].filter(k => k !== "rourke" && crew[k] && (!["tomas", "jiro", "vess"].includes(k) || isRecovered(k)));
  return {
    f, lost, names: lost.length ? whatRemainsJoinNames(lost) : "", one: lost.length === 1,
    love: !!state.romance[who], broken: state.promises[who] === "broken", close: trust >= start + 20, wary: trust <= start - 12
  };
}

const NOTEBOOKS = {
  // A chart.
  lena: [
    [[c => c.f.rourke === "stayed", `Day one. New commander awake, oriented, no visible sense. Sat down next to Rourke and stayed there until it was over. I've written "stays" in the margin.`],
      [c => c.f.rourke === "stopped", `Day one. New commander awake. Told me to stop working on Rourke. It was the right call. I've written that down twice, so I must be cross about it.`],
      [c => c.f.rourke === "tried", `Day one. New commander awake. Let me spend half the cupboard on Rourke. It was never going to work. I knew that, and I took it. I haven't said thank you.`],
      [null, `Day one. New commander awake. Rourke died on the next cot, and the Commander never went over. I might have done the same. I didn't like watching it.`]],
    [[c => c.f.lena_authority === true, `I've been given medical, with no conditions. I read it again, to find the conditions.`],
      [c => c.f.lena_authority === false, `I'm to ask before I do anything big. I've asked for permission to be annoyed. Awaiting reply.`]],
    [[c => c.f.crisis === "vent", `The lower ring. Time of the order, 1. Time of the valve, 1. I've left the line under it empty. I'll fill it in when I know what goes there.`],
      [c => c.f.crisis === "cut", `The lower ring. Commander had the wall cut. Everybody out, one burn each. They're all in here being rude to me. It's lovely.`],
      [c => c.f.crisis === "lent", `The lower ring. We gave them our air for 38 minutes. I've written down what that does to a brain. I've written it in small letters. Everybody can still add up.`],
      [c => c.f.crisis === "self", `The lower ring. Commander went in personally. Lungs like wet newspaper. Has the second cot, and has given eleven orders from it. I've obeyed none.`]],
    [[null, `Told the Commander how long I've got. I'd practiced on the mirror. The mirror took it worse.`]],
    [[c => c.f.vault_sacrifice === "living", `Power moved from the vault to the bunks. Nobody coughed tonight. I stood in the corridor and listened to it.`],
      [c => c.f.vault_sacrifice === "behind", `We all sleep behind the vault, in one row. I can hear who's ill before they can. I've never slept worse, and I've never worried less.`],
      [c => c.f.vault_sacrifice === "future", `The vault keeps its power. I've given out every second blanket, and there isn't a third. I don't think that it was wrong. I'd like that written down, next to the chilblains.`],
      [c => c.f.vault_sacrifice === "split", `Power split between us and the vault. Everybody's a bit cold, including the ones in glass. I've known surgeons do that. Nobody's happy, and everybody's got a leg.`]],
    [[c => c.broken, `Was promised something by the Commander. Have stopped waiting for it. Appetite normal.`],
      [c => c.love, `Slept. Not alone. No clinical significance.\n\n(Later.) I've crossed out "no clinical significance."`],
      [c => c.close, `Commander came in with nothing wrong, and sat on the second cot for an hour. I've put it down as a checkup.`],
      [c => c.wary, `Commander hasn't been in for a checkup. I've sent two reminders. I expect that they've been filed.`],
      [null, `Commander sleeps, eats when watched, and lies about both. Within normal limits, for a commander.`]],
    [[c => c.lost.length, c => `${c.names}. I've closed the chart${c.one ? "" : "s"}. I sign them myself. It's the only signature I don't scribble.`]],
    { quiet: `The lights are going. I've got enough to write by. Pulse sixty. I'm not making that up to be brave. I took it twice.`,
      landfall: `We're down, and everybody's ears hurt. I've told them to swallow. I said it as if I did this every week.`,
      home: `Nearly there. I've packed my bag, and unpacked it, and put the whiskey in. That's not for a patient.`,
      other: `Commander: thin, tired, upright. I've had "guarded" on that chart since the first week. Today I changed it to "stable." I did it in pencil.` }
  ],
  // A watch report.
  elias: [
    [[c => c.f.rourke === "stayed", `First day. Commander up. Sat with Rourke to the end. We hadn't got the time for it. I didn't say so.`],
      [c => c.f.rourke === "stopped", `First day. Commander up. Had them stop on Rourke. One sentence. I've seen it take people a week.`],
      [c => c.f.rourke === "tried", `First day. Commander up. Half of the cupboard went on Rourke. It was a waste. If it's me, I'd like to be wasted on.`],
      [null, `First day. Commander up. Didn't go over to Rourke. I had the count ready. I had to change it.`]],
    [[c => c.f.elias_power === "high", `Issued with the locker keys. All of them. I've never been given all of them before. I looked behind me.`],
      [c => c.f.elias_power === "limited", () => `${opensOtherwise() ? `Gave my roster to the Commander, and the pencil. I've ruled the lines for another one.` : `I'm to wait for a roster. I've ruled the lines for one.`} I haven't put in any names.`]], // a roster of his is already on the wall in some runs: rosterText, src/scenes-39.js
    [[c => c.f.crisis === "vent", `Lower ring vented, on the Commander's order. I'd said to do it. I stood at the bulkhead after, so that nobody else would have to walk past it.`],
      [c => c.f.crisis === "cut", `Lower ring. I said vent it. Commander cut the wall. They came out one behind the other, black as boots. I've crossed out what I said.`],
      [c => c.f.crisis === "lent", `Lower ring. I said vent it. Commander gave them the ship's air. 2 people out, by their own hand. I said vent it twice. I've written that down, too.`],
      [c => c.f.crisis === "self", `Lower ring. Commander went in, and left me the ship. I kept it how I'd found it. I handed it back with the same dent.`]],
    [[c => c.f.vault_sacrifice === "living", `The vault gave up some of its power. The bunks are warm. I went down there after and said sorry. It isn't in my orders. It isn't against them.`],
      [c => c.f.vault_sacrifice === "behind", `Everybody sleeps behind the vault. 1 way in, and 1 way out. I have the end by the way in. It's the best post I've had.`],
      [c => c.f.vault_sacrifice === "future", `Vault has full power. People wear coats to supper. I've mended four of the coats.`],
      [c => c.f.vault_sacrifice === "split", `Power divided between the vault and us. Both sides are cold. That's how I know that it was divided.`]],
    [[c => c.broken, `The Commander gave me a promise. Not kept. I've ruled it out.`],
      [c => c.love, `0400 round not done. There was an arm across me. No incidents.`],
      [c => c.close, `Commander told me to sit down. I sat down. Eleven minutes.`],
      [c => c.wary, `The Commander took the long way round today, so as not to meet me. I know, because I was on the long way round.`],
      [null, `Commander on the 0200 round, by chance. We walked the rest of it. Nothing to report, either side.`]],
    [[c => c.lost.length, c => `${c.names}. I do the count at every hatch. I still get it wrong by ${numberWord(c.lost.length)}. Then I do it again.`]],
    { quiet: `Power failing. I've left the flashlight where the Commander will put a hand on it. I tried it first. It works.`,
      landfall: `Down. There's one hatch. I've stood at it since. Nothing has tried to come in. I'd have liked to see its papers.`,
      home: `Nearly there. I've pressed my shirt. I don't know who for.`,
      other: `Walked it, bow to stern. Nobody was crying, and nobody was where they shouldn't be. I sat down for the last page of this. I'm still sitting.` }
  ],
  // Measurements.
  mira: [
    [[c => c.f.rourke === "stayed", `Day 1. The new Commander sat with Rourke until his breathing stopped. It did nothing for the ship. I checked, and it did nothing against it.`],
      [c => c.f.rourke === "stopped", `Day 1. The new Commander had them stop on Rourke. The figures were right. I ate my supper facing the wall.`],
      [c => c.f.rourke === "tried", `Day 1. The new Commander used half the cupboard on Rourke. Efficiency: 0. I've ruled a second column next to it. I can't think what to call it.`],
      [null, `Day 1. Rourke stopped while everybody was looking at the new Commander. Nobody had written down when, so I went and asked.`]],
    [[c => c.f.leadership === "together", `We're asked for our opinions now. It takes 4 times as long. The error rate went down. I ran it again, because I hadn't expected that.`],
      [c => c.f.leadership === "hard", `Orders come once, with no reasons on them. I keep a list of the reasons that I'd have given. Some of them are quite good.`],
      [c => c.f.leadership === "watch", `The Commander asked for the names of whoever was complaining. It could only be 1 of 4 people. Supper takes 11 minutes now. It used to take 30.`]],
    [[c => c.f.crisis === "vent", `Lower ring vented. The valve worked first time. I'd serviced it myself. I didn't service anything else today.`],
      [c => c.f.crisis === "cut", `Lower ring. 1 wall, cut. It isn't a straight cut. I've decided not to file the edges.`],
      [c => c.f.crisis === "lent", `Lower ring. 1 wall, cut from the inside, by somebody who'd used my torch on 1 tin. The edges are straighter than mine. I measured them twice.`],
      [c => c.f.crisis === "self", `The Commander went into the lower ring, and I had the pumps. I've got all of the readings. There's a stretch of 40 seconds where I didn't take any.`]],
    [[c => c.f.vault_sacrifice === "living", `Vault draw is down, and the bunks are up by 4 degrees. I posted the figure. Somebody drew a smile on it, and somebody else rubbed it off.`],
      [c => c.f.vault_sacrifice === "behind", `Vault at full. Ring at minus 9. Gap at 31. All that heat was going to waste, and I walked past it for a month. I've written down the month.`],
      [c => c.f.vault_sacrifice === "future", `Vault at full. I've moved the return pipe so that it runs behind the bunks. That wasn't in the order. It wasn't not in it.`],
      [c => c.f.vault_sacrifice === "split", `Power split. I had to build the thing that splits it. It hums. I've told people that it's meant to.`]],
    [[c => c.broken, `1 promise, past its tolerance. I've tied a red tag on it.`],
      [c => c.love, `Temperature of a bunk with 1 person in it: 17. With 2: 26. I've repeated the experiment.`],
      [c => c.close, `The Commander brought me half a sandwich and didn't ask me for anything. 14 minutes. I've logged it as maintenance.`],
      [c => c.wary, `I put a mistake on page 2 of my report, to see if it was being read. It's still there.`],
      [null, `The Commander asks me for the number, and then asks me if I'm sure. I'm sure 98 times in 100. We've agreed to say so.`]],
    [[c => c.lost.length, c => `${c.names}. The air plant is running easier. I hate that figure, so I haven't written it down.`]],
    { quiet: `Power: 4 percent. 3. I'll stop there. I don't need this one to a decimal.`,
      landfall: `Engines off. I listened for 10 minutes, and nothing started. Then I remembered that nothing is supposed to.`,
      home: `I've mended everything between here and there. There isn't much "there" left to mend it in.`,
      other: `Ship: holding. Commander: within tolerance. Me: I've left that one blank. It isn't bothering me.` }
  ],
  // The ledger: who owes whom.
  amara: [
    [[c => c.f.rourke === "stayed", `Owed to Rourke: a hand to hold. Paid in full, by the new Commander.`],
      [c => c.f.rourke === "stopped", `Owed to Rourke: a bit longer. The new Commander said no. I've put that down, and I've put down that somebody had to be the one to say it.`],
      [c => c.f.rourke === "tried", `Owed to the medicine cupboard: half of what was in it. The new Commander spent it on Rourke. I never could like a stingy house.`],
      [null, `Owed to Rourke by the new Commander: one look. He'd have let you off it. He was like that. I'll hang on to it a while.`]],
    [[c => c.f.leadership === "together", `The Commander asked us what we thought. I'd a whole speech ready about never being asked. Somebody owes me for the speech.`],
      [c => c.f.leadership === "hard", `Owed to me: one "please." I'm not holding my breath. We haven't the air.`],
      [c => c.f.leadership === "watch", `The Commander asked for the names of whoever's been giving out. Owed to me: a proper row, to my face.`]],
    [[c => c.f.crisis === "cut", `The Commander cut a hole in the ship to get me out. Owed: one wall. I asked Elias what they cost.`],
      [c => c.f.crisis === "lent", `The girl cut us out herself, and I held on to her belt. Owed: their own breath, to four people. I've no idea how you'd pay that. I'm starting with soup.`],
      [c => c.f.crisis === "self", `The Commander came into the lower ring after us, in person, the big eejit. Owed: soup, for as long as it takes.`]],
    [[c => c.f.vault_sacrifice === "living", `The bunks are warm. I took off my socks. Owed to the small ones in the glass: an apology, and a very good garden.`],
      [c => c.f.vault_sacrifice === "behind", `We're living behind the babies, like crickets behind a stove. Owed, to a hundred and forty thousand people: rent.`],
      [c => c.f.vault_sacrifice === "future", `They kept the vault whole, and I'm writing this in gloves. Owed to me, by a hundred and forty thousand babies: one blanket.`],
      [c => c.f.vault_sacrifice === "split", `Half for them, and half for us. My granny cut cake like that. Nobody ever thanked her, either.`]],
    [[c => c.broken, `Owed by the Commander: one promise. I've carried it over so many pages that I know it by heart.`],
      [c => c.love, `Owed to the Commander: one shirt. I'm wearing it. I'll not be giving it back.`],
      [c => c.close, `The Commander turned soil with me until one in the morning, and never said what was wrong. Owed: nothing. That's what soil's for.`],
      [c => c.wary, `I saved the Commander a seat again. Nobody sat in it. I'd stop, only then there'd be a gap.`],
      [null, `The Commander had seconds, and then washed the pot. We're even, so. I've ruled a line under it. It'll not last.`]],
    [[c => c.lost.length, c => `${c.names}. I haven't crossed out what ${c.one ? "was" : "they were"} owed. I'll carry it.`]],
    { quiet: `I went round tonight and squared what I could. It was mostly biscuits.`,
      landfall: `There's ground. I put my hand on it, through the glove. Owed to whoever kept saying that there would be: an argument. I'd said there wouldn't.`,
      home: `I've the key on. I keep putting my hand up to see that I've the key on.`,
      other: `I added it all up tonight, the whole book. I don't come out ahead, and nor does anybody. I think that's just what it looks like, when people live in the one house.` }
  ],
  // Never shortens a word.
  sela: [
    [[c => c.f.rourke === "stayed", `The Commander woke up today. I looked through the door. The Commander sat with the man who was dying, and did not look at anything else. I would like to learn how to do that.`],
      [c => c.f.rourke === "stopped", `The Commander woke up today, and told the doctor to let the man go. It was said very quietly. I have been wondering whether I would have wanted it louder.`],
      [c => c.f.rourke === "tried", `The Commander woke up today, and gave the man half of all the medicine. He died. I do not think that it was wasted. I could not tell you where it went.`],
      [null, `The Commander woke up today, and did not go to the man who was dying. I went in afterward and sat with him, so that somebody had. I do not think that he minded being second.`]],
    [[c => c.f.sela_attention === "present", `I painted one that is not on the card. I told the Commander about the sun, and I said too much. I was listened to all the same.`],
      [c => c.f.sela_attention === "ignored", `I wanted to ask the Commander if a person can simply decide a thing, and it was the wrong day. I have asked the wall. The wall now has paint on it.`]],
    [[c => c.f.crisis === "cut", `I was behind the wall, and then there was a line of light in the wall, and it moved. I had thought that I would be very calm. I was not. I was loud.`],
      [c => c.f.crisis === "lent", `I cut the wall myself. It was very loud, and I was not allowed to stop. I have given back the torch. First I painted a circle on the handle, so that it knows me.`],
      [c => c.f.crisis === "self", `The Commander came through the smoke by hand, feeling along the wall. I put out my own hand, and it was found. I have not washed it. I know that is foolish.`]],
    [[c => c.f.vault_sacrifice === "living", `It is warm in the bunks. I read the vault one more name than usual, because I was ashamed. Then I read one more, because I was comfortable.`],
      [c => c.f.vault_sacrifice === "behind", `We sleep with our backs against the warm side. I think that if they dream, they dream that somebody is leaning on the door.`],
      [c => c.f.vault_sacrifice === "future", `It is cold in the bunks. I read the names in my coat. They are all still there. I said thank you, since they cannot.`],
      [c => c.f.vault_sacrifice === "split", `The vault has some of the power, and we have some. I told them that we were sharing. It sounded friendlier than it is.`]],
    [[c => c.broken, `There was a promise. I have kept my half. I do not know what one does with a half.`],
      [c => c.love, `I was not alone last night. I have drawn a page about it, and torn the page out, and put it back.`],
      [c => c.close, `The Commander came and listened to me whistle, and stayed to the end. Nobody stays to the end.`],
      [c => c.wary, `The Commander says my name, and looks at the person next to me. I do not think that it is meant. I have started to stand by myself.`],
      [null, `The Commander asked me today what I was painting, and waited for all of the answer. It was a pipe. It is a better pipe now.`]],
    [[c => c.lost.length, c => `${c.names}. I have painted ${c.one ? "a circle" : "a circle for each"}, low down, where you would find ${c.one ? "it" : "them"} with your hand if the lights were off.`]],
    { quiet: `The lights are going out, one after another, from the far end of the ship. I am not afraid. I have written that down now, so that it will be true when I get to it.`,
      landfall: `There is no sun here. I have painted one on the outside of the hatch. It is crooked. It is also the only one, so nobody can say so.`,
      home: `Soon we will be close enough to see. I have never wanted so much to go to bed early.`,
      other: `I have read back to the first page. I was waiting then for somebody to tell me what I was for. I see that I stopped. I did not write down which day it was.` }
  ],
  // Plain, and a bit longer. He begins on the day he comes aboard.
  tomas: [
    [[null, `They came and got me out of the annex today. I'd got used to talking to beans. The Commander said my name, and I turned round to see who'd come in.`]],
    [[c => c.f.leadership === "together", `They're asked what they think here, before anything's decided. I keep to the back. I've been the man that people agree with because of the collar, and I'd rather not be him again.`],
      [c => c.f.leadership === "hard", `The orders on this ship are very short. I've noticed that people read them out to each other afterward, slowly, as if there might be a bit more.`],
      [c => c.f.leadership === "watch", `I'm told that the Commander once asked for the names of whoever was complaining. I had a bishop like that. We all went very quiet, and he thought that we were happy.`]],
    [[c => c.f.tomas_scapegoated, `I've been blamed in front of everybody for the seed that I ate. I did eat it. I'd only have liked to be the one who said so.`],
      [null, `Thirty-one kinds, I ate. I've written out all of their names, at the back of this. I thought that somebody should know what they were called.`]],
    [[c => c.f.vault_sacrifice === "living", `It's warm aboard. I asked how that was, and people looked at the floor. So I went down and looked at the vault, and then I understood about the floor.`],
      [c => c.f.vault_sacrifice === "behind", `They all sleep in behind the vault, in a row. I've the wall on one side of me, and somebody's elbow on the other. I've slept in worse churches.`],
      [c => c.f.vault_sacrifice === "future", `Everybody wears a coat to supper. The vault's whole. I've been down to sit with them. They're no trouble, and they don't mind if I nod off.`],
      [c => c.f.vault_sacrifice === "split", `They tell me that the Commander cut the power down the middle, half for the vault and half for us. I've been in rooms where people were dividing up a lot less than that, and they made more noise.`]],
    [[() => hasMark("tomas", "broke"), `I told the Commander that I was close to the end of what I could carry, and I was told about the future. I said that I understood. I do. I'd only been hoping for a chair.`],
      [c => c.broken, `I was promised a thing, and it hasn't come. I've left a place for it at the table. I'm not doing it to be clever. It might be late.`],
      [c => c.close, `The Commander helped me to wash up, and dried the same plate for ten minutes. I didn't ask. By the time we'd got to the spoons I'd been told.`],
      [c => c.wary, `The Commander's very polite to me. I was a hospital chaplain. I know what it is when they're polite.`],
      [null, `The Commander asked me how I slept. I said that I hadn't. The Commander said, "No," and we both had a biscuit.`]],
    [[c => c.lost.length, c => `I said ${c.names} at supper. I didn't say anything else. Then I passed the bread, and it went all the way round.`]],
    { quiet: `The lamps are going. I've moved the chairs closer together, so that nobody has to be the one who asks.`,
      landfall: `We've come down. I had some of it in my glove. It's dirt. There's nothing in it at all. I was a grower as well as the other thing, and I can't tell you when I've been so pleased.`,
      home: `Nearly there. I've been thinking of who I'd ask after first, and I had to stop at four.`,
      other: `I put out the bowls tonight, and I'd done it before I noticed that I hadn't counted. My hands knew how many.` }
  ],
  // The fixes, with remarks. He begins on the day he's cut out.
  jiro: [
    [[null, `Out of the blister. 6 fixes a day, every day of it. The Commander asked if I was all right, and then asked where we were. I've noted the order.`]],
    [[c => c.f.planet === "committed", `Heading set for the planet. One pass, days 181 to 184. The Commander asked me for the odds, and I gave them. The Commander said, "Good." They aren't.`],
      [c => c.f.planet === "deferred", `The decision about the heading has been put off. I've plotted both. It takes twice as much pencil.`],
      [c => c.f.leadership === "together", `They ask me what I think. I give them the fix. They ask me again. I believe that they want something that isn't a fix.`],
      [c => c.f.leadership === "hard", `Orders arrive with no error bar. I add one, in the margin, for my own use.`],
      [c => c.f.leadership === "watch", `The Commander once asked who disagreed, and got three names. I'd have asked what they disagreed about. I haven't said so.`]],
    [[c => c.f.vault_sacrifice === "living", `Bunks up, vault down. I don't have a position on it. I've noticed that I sleep.`],
      [c => c.f.vault_sacrifice === "behind", `They keep us warm, and we keep them running. I don't have a position on it. I've noticed that it balances.`],
      [c => c.f.vault_sacrifice === "future", `Vault whole. My desk is at 11 degrees. I don't have a position on it. I've borrowed a hat.`],
      [c => c.f.vault_sacrifice === "split", `Power divided evenly. Complaints divided evenly. I checked.`]],
    [[c => c.broken, `What was said, and what was done. I plotted them both. They were supposed to meet.`],
      [c => c.close, `The Commander sat in on the 0400 fix, and didn't touch anything. It's the best one I've ever taken. I'm aware that those may not be connected.`],
      [c => c.wary, `The Commander asked me what I'd do. I gave the figures. The Commander waited. I waited too. I should have said.`],
      [null, `The Commander comes to the desk most days, asks where we are, and thanks me for it. It's the same place, more or less. I've started looking forward to being asked.`]],
    [[c => c.lost.length, c => `${c.names}. Crew count corrected, in pencil.`]],
    { quiet: `Position: the same as four hours ago. There'll be one more fix. I'd like to do it properly.`,
      landfall: `Position: here. Error: less than a meter. No further corrections.`,
      home: `Earth, dead ahead. I've been pointing at it for so long that I'd stopped thinking of it as a place.`,
      other: `Position good. Heading good. People ask me how far it is. Nobody has asked if I mind. I looked into it, and I don't.` }
  ],
  // Two logs on one page. She begins on the day she comes aboard.
  vess: [
    [[null, `SHIP: Boarded, one person. Me.\nMINE: The Commander said something, and I hadn't got anything ready for it. I'd had six years.`]],
    [[null, `SHIP: Berth assigned.\nMINE: You can hear people through the wall. I haven't reported it. I've moved the bed nearer.`]],
    [[c => c.f.vault_sacrifice === "living", `SHIP: Bunks warm. Vault on low power.\nMINE: I put my hand on the wall every time that I go past it. I meant not to tell anybody. I've told three people.`],
      [c => c.f.vault_sacrifice === "behind", `SHIP: Ring frozen. Crew sleeps behind the vault.\nMINE: I'm second from the left. I asked whose place it was, and they said that it was mine.`],
      [c => c.f.vault_sacrifice === "future", `SHIP: Vault on full power. Bunks cold.\nMINE: Everybody complains about it, all together, at supper. I complained too. It was one of the best evenings I've had.`],
      [c => c.f.vault_sacrifice === "split", `SHIP: Power shared with the vault.\nMINE: They argued about it in front of me. Nobody stopped when I came in. I think that means I live here.`]],
    [[c => c.f.leadership === "together", `SHIP: The Commander asked for views. I gave mine.\nMINE: I'd had it ready for six years. It was about the lights.`],
      [c => c.f.leadership === "hard", `SHIP: Orders received.\nMINE: Somebody else's orders. I'd been giving them to myself, and I was very strict.`],
      [c => c.f.leadership === "watch", `SHIP: Advised to be careful what I say about the Commander.\nMINE: For six years I could say anything. Nobody heard. I'd rather be careful.`]],
    [[c => c.broken, `SHIP: One commitment, not met.\nMINE: I once waited eleven months for an answer. I know how it's done. I'd just hoped to be out of practice.`],
      [c => c.love, `SHIP: Nothing to report.\nMINE: Not reporting it.`],
      [() => hasMark("vess", "declined"), `SHIP: Request made to the Commander. Declined.\nMINE: I'd never asked anybody before. Nothing fell off.`],
      [c => c.close, `SHIP: The Commander shared my watch. Two hours.\nMINE: We didn't talk. It wasn't the old sort of quiet.`],
      [c => c.wary, `SHIP: The Commander acknowledges all messages.\nMINE: That's all that happens to them.`],
      [null, `SHIP: Spoke with the Commander. Four minutes.\nMINE: I went back to my berth and said all of it again, both halves.`]],
    [[c => c.lost.length, c => `SHIP: Lost, ${c.names}.\nMINE: I've put ${c.one ? "the name" : "them"} with the ones that I read out at night. It takes longer now. I don't read any faster.`]],
    { quiet: `SHIP: Power failing. Crew present.\nMINE: Crew present. I never got to write that, on the other one.`,
      landfall: `SHIP: Down.\nMINE: I was born on a ship. This doesn't move. I keep waiting for it to.`,
      home: `SHIP: Earth in range.\nMINE: I've never been. I've brushed my hair.`,
      other: `SHIP: Nothing further.\nMINE: That's only the ship's opinion.` }
  ]
};

// Whoever is closest, and then whoever trusts the Commander least. Nobody, when nobody is left.
function notebooksOut() {
  const alive = Object.keys(NOTEBOOKS).filter(isAlive);
  if (!alive.length) return [];
  const near = closestLiving(), trust = who => state.trust[who] - freshState().trust[who];
  const first = near ? near.who : [...alive].sort((a, b) => trust(b) - trust(a))[0];
  const last = alive.filter(who => who !== first).sort((a, b) => trust(a) - trust(b))[0];
  return last ? [first, last] : [first];
}

function notebookText(who, title) {
  const now = notebookNow(who), pages = NOTEBOOKS[who], said = words => typeof words === "function" ? words(now) : words;
  const kind = { "The Quiet Ship": "quiet", Landfall: "landfall", "The Way Back": "home" }[title] || "other";
  return pages.map(page => {
    if (!Array.isArray(page)) return page[kind];
    const row = page.find(([when]) => !when || when(now));
    return row ? said(row[1]) : "";
  }).filter(Boolean).join("\n\n");
}

function renderNotebooks() {
  const box = document.getElementById("notebooks"), chip = document.getElementById("notebook-chip"), page = document.getElementById("notebook-page");
  const buttons = [1, 2].map(n => document.getElementById("btn-notebook-" + n));
  const out = notebooksOut(), read = state.flags.notebook;
  box.classList.toggle("hidden", !out.length);
  buttons.forEach((button, i) => {
    button.classList.toggle("hidden", !out[i] || !!read);
    button.textContent = out[i] ? `Read ${crewFirstName(out[i])}'s` : "";
    if (out[i] && isAlive(out[i]) && typeof button.insertAdjacentHTML === "function") button.insertAdjacentHTML("afterbegin", faceCrop(out[i])); // SUN-PLAIN-SCREENS-01
    button.onclick = () => readNotebook(out[i]);
  });
  document.getElementById("notebooks-heading").textContent = read ? `${crewFirstName(read)}'s notebook` : "Left on the table";
  const other = out.find(who => who !== read);
  chip.textContent = !read ? (out[1] ? NOTEBOOK_CHIP : NOTEBOOK_CHIP_ONE)
    : other ? `By the time you've put it back, ${crewFirstName(other)}'s has gone from the table.` : "You put it back the way that it was.";
  page.textContent = read ? notebookText(read, document.getElementById("ending-title").textContent) : "";
  page.classList.toggle("hidden", !read);
}

function readNotebook(who) {
  if (state.flags.notebook || !notebooksOut().includes(who)) return;
  state.flags.notebook = who;
  renderNotebooks();
  privateHoursNoteNotebook(who, document.getElementById("notebook-page").textContent); // SUN-NOTEBOOK-02: to read again from the gallery
  const heading = document.getElementById("notebooks-heading");
  if (typeof heading.focus === "function") heading.focus();
}
