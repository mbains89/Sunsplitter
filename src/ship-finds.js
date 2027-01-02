// Sunsplitter — ship-finds.js
// SUN-SHIP-FINDS-01 (Manraj 2027-01-01, L-119): something to see if you look round the ship in free time. src/ship-alive.js shows it.
//
//   a find         a small thing in a room that somebody has left there. A gold dot stands by the room's name. If you've seen it, whoever it belongs to can
//                  be asked about it, there and then or on a later visit.
//   an aside       two people in one room, and the three or four lines that they say to each other before they notice you.
//   a shut door    a torch to the glass. Each look at one shows a little more of what is behind it, three in all, one to a visit.
//
// - It takes none of your time, changes no number and no outcome, and nothing waits for it.
// - At most two finds and one aside to a visit: one find that is about what has happened in this run (`when`, `lost`), if there is one, and one that isn't.
//   Nothing comes twice in a run. Which ones come, and in what order, is worked out from the run. Of those that any run can have, every third one comes first in
//   the first run, the next third in the second, and the last in the third (flag round), so that they're new for three runs.
// - A find is there while somebody who can answer for it (`say`) is aboard. `and`: who else its words name. `lost`: it's something of somebody who has died.
//   An aside names nobody but by what the two of them call each other, and says nothing of the room, because they may be in any.
// - docs/STORY_BIBLE.md §8: nothing here answers what is left unsaid there.
// STATE WRITES: flag looked, the ids of what has been seen, joined with "-" (a find, "<find>_said", an aside, "p_<room>" and then "2" and "3").

const shipBurnt = path => () => state.crisisPath === path;
// Not while the two of you have fallen out.
const shipLoves = who => () => { const f = state.flags; return state.romance[who] === true && state.promises?.[who] !== "broken" && !(f.quarrel_for === who && f.quarrel && f.quarrel !== "sorry" && !["made", "hers"].includes(f.mend)); };
const SHIP_FINDS = {
  // ─── Anybody's run ───
  l_jar: { at: "medbay", see: `There's a jar on the shelf behind the desk. The label says SWALLOWED. It has eleven buttons in it, a washer and a die.`, ask: "Ask about the jar",
    say: { lena: `All of them from this ship, and all of them from adults.\n\nI keep it where people can see it, while they're telling me that they've no idea why it hurts.` } },
  e_tape: { at: "bridge", see: `There's a strip of tape along the edge of the board, with pencil marks on it, in fives. It goes round the corner and carries on.`, ask: "Ask about the marks",
    say: { elias: `Quiet watches. One mark each.\n\nI don't mark the other kind. You remember those.` } },
  e_chair: { at: "galley", and: ["amara"], see: `There are four pencil rings on the deck, one for each leg of a chair. The chair is two inches to the left of them.`, ask: "Ask about the chair",
    say: { elias: `That's evidence.\n\nI put it back every night, and in the morning it has moved. I haven't said anything to Amara. She'd enjoy it.` } },
  o_twice: { at: "berths", see: `There's a worn place on the frame of the hatch, where you tap it on your way through. Somebody has drawn a ring round it, and written in the ring: TWICE.`, ask: "Ask who's been counting",
    say: { elias: `You tap it twice. Every time. I've started to listen for it.\n\nIf it's ever once, I'll come running.` } },
  m_spoons: { at: "engine", see: `There are nine spoons hanging over the bench, each bent into another shape. They have tags on. The last tag says SPOON.`, ask: "Ask about the spoons",
    say: { mira: `Those are tools. That one's a spoon.\n\nI had to put tags on. People were eating with the tools.` } },
  m_wrong: { at: "bridge", see: `There's a label on the big screen, in small capitals. WRONG BY 0.04. There's another one under it. STILL.`, ask: "Ask about the label",
    say: { mira: `It's four hundredths of a degree out, and it isn't even embarrassed.\n\nI could put it right. Then I wouldn't know which one of us had changed.` } },
  a_scissors: { at: "garden", see: `There's a pair of scissors chained to the bench. The chain is long enough for every tray, and it stops a foot short of the door.`, ask: "Ask about the scissors",
    say: { amara: `They walked off twice, love. Now they can walk as far as the end tray.\n\nI know who it was. I'm waiting for them to say so, and I've all the time in the world.` } },
  a_book: { at: "galley", see: `There's a little book on a string by the kettle: WHO OWES WHOM. You have a page. It says, "One smile, two in the morning, Deck 2."`, ask: "Ask what you owe",
    say: { amara: `I had four crates in my arms. You smiled at me, and you kept walking.\n\nSo it's a smile back, or you carry a crate. I'm not fussy, love.` } },
  a_birthday: { at: "galley", and: ["mira"], see: `There's a list of birthdays inside the cupboard door. Next to COMMANDER there are three question marks, and five guesses in five sorts of writing.`, ask: "Ask about the guesses",
    say: { amara: `There's a bet on. Mira's put two tins on a Thursday.\n\nDon't tell me, love. I'd only win.` } },
  s_joke: { at: "vault", see: `Low down on the bulkhead, where nobody would look, there's a yellow circle no bigger than a coin. This one is smiling.`, ask: "Ask about the small one",
    say: { sela: `That one is not a blessing. It is a joke.\n\nI had not made one before. I was not certain that it was allowed. You are the first to find it.` } },
  s_eighth: { at: "berths", when: () => state.supplies > 25, plain: true, see: `There's a plate on the ledge by your bunk, with crumbs on it and a note. THE EIGHTH PIECE WAS FOR YOU. I AM SORRY. IT WAS A LONG NIGHT.`, ask: "Ask about the eighth piece",
    say: { sela: `I meant to leave it. Then I sat beside it.\n\nI have written that I am sorry. I am not very sorry. It was good bread.` } },
  t_late: { at: "galley", see: `At the back of the shelf there's a bowl with a saucer on top, and a slip of paper: WHOEVER COMES IN LATE. It's still warm.`, ask: "Ask who it's for",
    say: { tomas: `I don't know who it's for. That's why it says whoever.\n\nIt's been empty every morning but one. I went round and asked everybody about that one.` } },
  t_pegs: { at: "garden", when: () => shipGreen(), plain: true, see: `Every tray has a wooden peg in it, with a name on. They aren't the names of plants. One of them is called Big Doris.`, ask: "Ask about Big Doris",
    say: { tomas: `That's Doris there, and that's Big Doris. They aren't related.\n\nIt's hard to ask a number how it slept.` } },
  j_pencils: { at: "bridge", see: `There's a row of pencils under the window, from the longest to the shortest. There's a gap in it, and a card in the gap that says OUT.`, ask: "Ask about the gap",
    say: { jiro: `It's the fourth longest. It's been out for nine days.\n\nI'm not accusing anybody. I only look behind people's ears when they go by.` } },
  j_hand: { at: "galley", see: `Somebody has left a hand of cards face down on the table, with a note on it: I AM COMING BACK TO THIS. You look. It's a terrible hand.`, ask: "Ask about his cards",
    say: { jiro: `You looked. One of them has been put back crooked.\n\nWas it as bad as I remember?` } },
  v_normal: { at: "bridge", see: `There's a page pinned over the headsets. THINGS THAT ARE NORMAL, it says. Spoons. Queuing. Saying sorry to a door. There's a question mark after the door.`, ask: "Ask about the door",
    say: { vess: `I've seen four people do it. They walk into the door, and then they apologize to it.\n\nI've started. The door has been very good about it.` } },
  v_snore: { at: "berths", plain: true, when: () => !nearlyAlone(), see: `On the pipe over berth fourteen somebody has written, very small: 0300. SOMEBODY SNORING. NICE.`, ask: "Ask about the snoring",
    say: { vess: `It isn't a complaint. I hadn't heard any for six years.\n\nI stay awake for it. Don't tell them, or they'll stop.` } },
  l_card: { at: "medbay", see: `There's a card on the wall over the cot. YOU ARE NOT DYING, it says. IF YOU ARE, I'LL TELL YOU.`, ask: "Ask about the card",
    say: { lena: `It saves me about an hour a day.\n\nNobody reads it the first time. They're too busy dying.` } },
  l_stitches: { at: "medbay", and: ["elias"], see: `There's a square of cloth in the sewing tray, with a row of stitches by Lena on it, and a row by Elias. Somebody has given them marks out of ten. Elias is ahead.`, ask: "Ask about the stitches",
    say: { lena: `He marked them himself.\n\nThey're fair marks. I'd like it if you didn't tell him that I said so.` } },
  l_tongue: { at: "garden", when: () => shipGreen(), plain: true, see: `There's a thermometer stuck in the soil of the third tray. It's the sort that goes under a tongue.`, ask: "Ask about the thermometer",
    say: { lena: `That tray looked pale.\n\nI've washed it since. I'm nearly sure which end I washed.` } },
  e_page: { at: "vault", see: `There's a chair by the big door, and a book on the chair. The corner of page nine has been turned down a good many times. It's the only one that has.`, ask: "Ask about the book",
    say: { elias: `I read a page. Then I check the door. Then I've forgotten the page.\n\nIt's a good page.` } },
  m_list: { at: "engine", see: `Mira's list is on its nail by the door, with forty jobs on it. There's a forty-first, in somebody else's writing: EAT SOMETHING.`, ask: "Ask about number forty-one",
    say: { mira: `I don't know who wrote it. I did it, so that I could cross it out.\n\nIt was back the next day. I've started to do it before I look.` } },
  m_frost: { at: "vault", see: `Somebody has drawn a small square in the frost by the door, and ticked it. Next to it is written: STILL COLD. GOOD.`, ask: "Ask about the tick",
    say: { mira: `It's the only gauge in there that can't go wrong.\n\nI draw it again every morning. It takes four seconds. I look forward to it.` } },
  a_socks: { at: "engine", see: `There's a row of socks drying on the hot pipe, in order of how much is left of them.`, ask: "Ask about the socks",
    say: { amara: `That's the whole crew, love, from left to right. I can tell you who's looking after themselves.\n\nYours is the one with no heel.` } },
  a_sign: { at: "garden", when: () => shipGreen(), plain: true, see: `One row of beans is shorter than the rest. It has a sign of its own: DON'T MIND THE OTHERS. YOU'RE LOVELY.`, ask: "Ask about the sign",
    say: { amara: `They're behind, love, and they know it.\n\nI'd say it to anybody who was behind.` } },
  s_blink: { at: "garden", when: () => shipGreen(), plain: true, see: `One of the beans has a ruler standing beside it, and a page of times and lengths. The last line says: I BLINKED.`, ask: "Ask about the blink",
    say: { sela: `I am told that they grow when nobody is looking. I would like to catch one.\n\nI need somebody to watch it while I blink.` } },
  s_dots: { at: "berths", plain: true, when: () => !nearlyAlone(), see: `There's a line of small yellow dots on the deck, from the bunks to the washroom. You'd only see them if you had your head down, in the dark.`, ask: "Ask about the dots",
    say: { sela: `People walked into the wall at night. Now they do not.\n\nI have not told them about the dots. They think that they have got better at walking.` } },
  t_bird: { at: "bridge", see: `There's a napkin on the edge of your board, folded into a bird. It wasn't there yesterday. Yesterday's was a boat.`, ask: "Ask about the bird",
    say: { tomas: `I can do a bird, a boat and a hat.\n\nYou'd had a bad night. I didn't like to think of you coming up here to nothing but numbers.` } },
  t_star: { at: "vault", see: `There's a paper star hanging from the first of the racks, on a thread. It turns round when you breathe.`, ask: "Ask about the paper star",
    say: { tomas: `There are all those thousands of them in there, and nothing for them to look at.\n\nI know that they can't see it. I can, though.` } },
  j_sliver: { at: "medbay", and: ["lena"], see: `There's a splinter in a glass tube on the shelf, with a label. It gives the length to three places, and the date.`, ask: "Ask about the splinter",
    say: { jiro: `Lena said that it was tiny. Now there's a record.\n\nIt's eleven millimeters, if you count the part that broke off.` } },
  j_snores: { at: "berths", plain: true, when: () => !nearlyAlone(), see: `There's a plan of the bunks pinned up by the hatch. It has arrows on it for who keeps whom awake, and it advises moving one bunk by four meters.`, ask: "Ask about the plan",
    say: { jiro: `It's only about the sound. I haven't put any names on it. They're numbered.\n\nYou're number two.` } },
  v_hum: { at: "engine", and: ["mira"], see: `Somebody has chalked a small face on the biggest of the pumps. Next to it there's a column of times. They're all 0400.`, ask: "Ask about the pump's face",
    say: { vess: `It hums at four. I hum back.\n\nMira says that it's a bearing. I haven't told it.` } },

  // ─── About this run ───
  w_lena: { at: "medbay", when: shipLoves("lena"), see: `There are two cups on the shelf over the desk now. There's a strip of tape on one of them. It says NOT A SPECIMEN.`, ask: "Ask about the cup",
    say: { lena: `That one's yours.\n\nI had to label it. You don't want to know what the others have had in them.` } },
  w_mira: { at: "engine", when: shipLoves("mira"), see: `There's one glove hanging by the bench that isn't Mira's. It's yours. You'd looked for it everywhere.`, ask: "Ask about your glove",
    say: { mira: `It's the right thickness for the number two valve. That's why I've got it.\n\nThat isn't why I've got it.` } },
  w_amara: { at: "berths", when: shipLoves("amara"), see: `There's a dried bean under your pillow. It has a face drawn on it, in ink. It looks pleased.`, ask: "Ask about the bean",
    say: { amara: `He's minding your side, love.\n\nI can't be in there before you every night, and somebody ought to be glad to see you.` } },
  w_sela: { at: "berths", when: shipLoves("sela"), see: `There's a yellow thumbprint on your door, just above the handle. It's at the height of Sela's hand, and not of yours.`, ask: "Ask about the thumbprint",
    say: { sela: `I was leaving in the dark, and I had paint on me.\n\nI could have wiped it off. I stood there and decided.` } },
  w_vess: { at: "bridge", when: shipLoves("vess"), see: `There's a second headset on the hook next to Vess's. The band has been taken in. You try it on, and it fits you.`, ask: "Ask about the headset",
    say: { vess: `I measured your head while you were asleep. With a bit of wire.\n\nIt sounded better in the log.` } },
  r_line: { at: "galley", when: () => state.supplies <= 25, see: `There's a line in pencil round the inside of every bowl. It says FULL. It isn't very far up.`, ask: "Ask about the line",
    say: { amara: `I did that. If it's up to the line then you've had a bowlful, and you can go to bed on a bowlful.\n\nIt was higher last week. Don't tell them, love.`, tomas: `It was my idea. People sleep better on a full bowl than on half of one.\n\nI've had to move it down. Nobody has said anything, so I think that they know.` } },
  r_shelf: { at: "galley", when: () => state.supplies >= 60, see: `There's a whole shelf of tins here with nothing in front of them. Nobody has tried to hide them. Somebody has even dusted them.`, ask: "Ask about the tins",
    say: { elias: `I count them at night. Nobody has taken one that wasn't theirs for weeks.\n\nI could stop counting. I'm thinking about it.` } },
  r_bucket: { at: "engine", when: () => state.integrity >= 75, see: `The bucket under the worst of the seams is dry. Somebody has turned it over, and put a cushion on it.`, ask: "Ask about the bucket",
    say: { mira: `I don't need the bucket any more. I watched it for a whole shift, and nothing fell in it.\n\nSo it's a seat. I didn't know where to put my hands.` } },
  r_strip: { at: "engine", when: () => state.integrity <= 45, see: `There's a strip of paper glued across a crack in the wall, with a date on it. It has torn down the middle.`, ask: "Ask about the crack",
    say: { mira: `It's to see if the crack's still opening. It is.\n\nI've put up a new strip. I know what it'll say. I'd still rather that it told me first.` } },
  r_mask: { at: "medbay", when: shipBurnt("breath"), see: `The mask that you wore is hanging over the desk. There are initials on the inside of the strap. They're yours. You don't remember writing them.`, ask: "Ask about the mask",
    say: { lena: `I wrote them. When somebody goes down, there isn't time to ask whose it is.\n\nYou can have it off me when I'm sure. I'm not sure yet.` } },
  r_table: { at: "galley", when: () => state.cohesion <= 35 && !nearlyAlone(), see: `There's a line of tape down the middle of the galley table. Nobody has said which side is whose.`, ask: "Ask about the tape",
    say: { lena: `I put my elbow on it every morning. Nobody has said a word.\n\nI keep hoping that somebody will.`, tomas: `I've laid both sides the same. I change which one I start with.\n\nSomebody will want the salt, sooner or later.` } },
  r_ladle: { at: "galley", when: () => state.cohesion >= 75 && !nearlyAlone(), see: `There's a rota for the washing-up on the wall. Every name on it has been crossed out, and next to each one it says, "Did it already."`, ask: "Ask about the rota",
    say: { amara: `They're getting up early to do each other's turn. I caught two of them at it at five o'clock, fighting over a plate.\n\nIt won't last, love. I'm enjoying it.`, lena: `It's an epidemic. I'm not going to treat it.` } },

  // ─── In a room that was shut ───
  k_card: { at: "kitchen", and: ["elias"], see: `The jar on the shelf has a ration card of its own. It's stamped, and up to date. It says that it's a dependent.`, ask: "Ask about the jar's card",
    say: { amara: `It's on a quarter share, and it earns it.\n\nElias signed for it, love. He didn't say one word. He only asked me how it was spelled.` } },
  k_seat: { at: "cinema", see: `There's a cushion on seat nineteen, with a note pinned to it. THIS IS NOT MY SEAT. I AM ONLY KEEPING IT WARM.`, ask: "Ask about seat nineteen",
    say: { sela: `That seat belongs to no one. I have sat in it eleven times.\n\nI have begun to think that it may be mine.` } },
  k_bands: { at: "baths", when: () => state.flags.room_baths === "swim", see: `There's a pair of armbands on the rail, made out of ration bags and a great deal of tape. There's a tag on them. It says COMMANDER.`, ask: "Ask about the armbands",
    say: { elias: `You went out of your depth.\n\nThey're good for ninety kilos. I tested them.` } },
  k_star: { at: "lathe", see: `There's a small brass star on the bench. It has nine points, and one is longer than the others. Somebody has polished it with their thumb.`, ask: "Ask about the star",
    say: { mira: `That's a test piece. It doesn't do anything.\n\nI've made four of them. Don't tell the others that I've been making something that doesn't do anything.` } },
  k_borrowed: { at: "suits", when: () => state.flags.room_suits !== "ours", see: `There's a card tucked into the strap of the helmet that says OKAFOR. BORROWED, it says. VERY COMFORTABLE. THANK YOU.`, ask: "Ask about the card",
    say: { elias: `You say thank you.\n\nIt's his suit.` } },
  k_diary: { at: "surgery", see: `Somebody has filled in more of the surgeon's diary. Monday is still appendixes. Tuesday is LIE DOWN. So is Wednesday.`, ask: "Ask about the diary",
    say: { lena: `That isn't my writing. I don't take orders from a wall.\n\nI did lie down on the Wednesday.` } },
  k_plan: { at: "archive", see: `Somebody has drawn a very small person on the plan of the ship, in the engine room, with a hammer. There are more of them when you look, one for everybody.`, ask: "Ask about the small people",
    say: { mira: `They're to scale.\n\nYou're on the bridge. You're four millimeters high. I gave you a chair.` } },

  // ─── After a death ───
  d_lena: { at: "medbay", lost: "lena", see: `There's a stack of forms in Lena's desk, signed and dated for weeks that haven't come yet. She has put everybody down as fit.`, ask: "Ask about her forms",
    say: { amara: `She'd never have said it to your face, love. She'd have told you to sit down.`, elias: `She told me to my face that I wasn't. Every week.\n\nI've read mine. I've put it back.`, mira: `She has put me down as "fit, if she sleeps." So I've started to sleep.` } },
  d_elias: { at: "bridge", lost: "elias", see: `There's a card under the edge of the board with the night watch on it, hour by hour, in Elias's writing. By the worst hour it says: IT'S COLD. TAKE THE COAT.`, ask: "Ask about his card",
    say: { tomas: `I've got that hour now. I took the coat.\n\nHe was right. It's cold.`, mira: `I read that at four in the morning, and I went and got the coat.\n\nI don't usually do what I'm told.`, lena: `He never took it himself. I told him about it for weeks.\n\nI make them all take it now.` } },
  d_mira: { at: "engine", lost: "mira", see: `There's a cloth over one of the gauges, with a label on it in Mira's small capitals. THIS ONE LIES. IT ISN'T ITS FAULT.`, ask: "Ask about the gauge",
    say: { jiro: `It reads three too high. I could mend it.\n\nI've been taking off three instead.`, amara: `I say good morning to it, love. Somebody has to, now.`, elias: `I look under the cloth when I go by.\n\nIt's still lying.` } },
  d_tomas: { at: "galley", lost: "tomas", see: `There's a wooden spoon on the shelf, rolled up in a cloth. The handle has worn to the shape of Tomas's hand. It doesn't fit yours.`, ask: "Ask about his spoon",
    say: { amara: `I tried to use it. It only goes one way round, and that's his.\n\nSo I stir with the other one, and I leave that where it can see.`, sela: `I was asked to wash the cloth. I said that I had forgotten.\n\nThat was a lie, and I would tell it again.`, lena: `I know that it's there. I'm not ready to have an opinion about a spoon.` } },
  d_amara: { at: "garden", lost: "amara", see: `There's a list on the wall behind Amara's hat. WHO WANTS A KIND WORD, it says. Everybody's on it. She hasn't put herself down.`, ask: "Ask about her list",
    say: { tomas: `I've been going down it. One a day.\n\nWhen I get to the bottom I start again. I think that's how she did it.`, lena: `I know I'm on it. I'd have told her to mind her own business.\n\nShe'd have brought me soup.`, sela: `I have written her name at the bottom. Then I did not know what to do about it.\n\nSo I went and told her hat that she had been kind.` } },
  d_jiro: { at: "bridge", lost: "jiro", see: `There's a second chair pushed in next to Jiro's, with a cushion on it that you haven't seen before. It has a ticket: FOR VISITORS.`, ask: "Ask about the cushion",
    say: { vess: `I sat in it, for the four o'clock fix.\n\nI didn't touch anything. He'd have known.`, mira: `He asked me once which was softer, the gray or the blue. I told him that I was busy.\n\nIt's the blue.`, tomas: `He had me try it out. He asked me to mark it out of ten.\n\nI gave it nine. He wanted to know what was wrong with it.` } },
  d_sela: { at: "berths", lost: "sela", see: `There's a tin of yellow under Sela's bunk, with the lid hammered down tight. She has written on the lid: IT WILL DRY IF YOU KEEP IT. USE IT.`, ask: "Ask about her tin",
    say: { vess: `I've used some. I did a small one. It isn't round.\n\nI never met her. They tell me that she'd have said so, and been very polite about it.`, elias: `I can't paint.\n\nI did one by the aft lock. Don't tell anybody whose it is.`, amara: `I got the lid off, love. Then I sat and smelled it for a while, and I put the lid back on.` } },
  d_vess: { at: "berths", lost: "vess", see: `There's a page folded up small behind the pipe over Vess's bunk. THINGS TO ASK WHEN THEY'RE LESS BUSY. There are thirty-one. The first is: WHAT IS A PICNIC?`, ask: "Ask about her questions",
    say: { jiro: `I've been answering them. I'm on number nineteen.\n\nI write small, so that they'll all fit.`, amara: `I'd have told her, love. I wasn't that busy.\n\nNone of us was that busy.`, tomas: `I packed one. I took it up to the window, and I sat there with two plates.` } }
};

// [the two of them, what they say, when]. Three or four lines. `when` is about the run; without it, any run.
const shipGrieves = () => shipLost().length > 0;
const SHIP_ASIDES = {
  q_lena_amara: [["amara", `When did you last eat?`], ["lena", `I had something.`], ["amara", `Was it a pill, love?`], ["lena", `It had a coating on it.`]],
  q_lena_mira: [["mira", `How long is a burn meant to hurt for?`], ["lena", `What have you done?`], ["mira", `Nothing. How long?`], ["lena", `Show me the other hand.`]],
  q_lena_tomas: [["tomas", `You didn't come to supper. I kept it for you. I've still got last night's as well.`], ["lena", `That's disgusting.`], ["tomas", `I'll throw it out.`], ["lena", `Give me last night's.`]],
  q_lena_elias: [["lena", `You've had that stitch out again.`], ["elias", `No.`], ["lena", `It's neater than mine.`], ["elias", `It was coming loose.`]],
  q_lena_sela: [["sela", `Is it wrong to be glad of a headache?`], ["lena", `Who's glad of a headache?`], ["sela", `It is the first that I have had time for.`], ["lena", `Sit down. You can have ten minutes of it.`]],
  q_lena_vess: [["vess", `Is this a rash?`], ["lena", `That's your arm.`], ["vess", `All of it?`], ["lena", `All of it. Go away.`]],
  q_lena_jiro: [["lena", `How much does it hurt, out of ten?`], ["jiro", `Six point five.`], ["lena", `There isn't a point five.`], ["jiro", `There is. I'm feeling it.`]],
  q_elias_mira: [["mira", `You left me out of the count again.`], ["elias", `I can hear where you are.`], ["mira", `From where?`], ["elias", `Anywhere. You swear at the pipes.`]],
  q_elias_tomas: [["tomas", `Sit down. The door won't go anywhere.`], ["elias", `That's what I'm here to see.`], ["tomas", `And if it does?`], ["elias", `Then I'll be standing up.`]],
  q_elias_jiro: [["jiro", `You turn round after nine paces. It's nine and a half to the wall.`], ["elias", `So?`], ["jiro", `So there's half a pace that nobody's guarding.`], ["elias", `Show me.`]],
  q_elias_sela: [["sela", `Do you pray?`], ["elias", `I check the doors.`], ["sela", `That is what I asked.`]],
  q_elias_vess: [["vess", `What do I do if somebody salutes me?`], ["elias", `Nobody'll salute you.`], ["vess", `What if I salute them?`], ["elias", `They'll ask what you've broken.`]],
  q_elias_amara: [["amara", `There's a hole in my glove. I'm only mentioning it.`], ["elias", `Give it here.`], ["amara", `Ah, I couldn't ask you.`], ["elias", `You've brought the thread.`]],
  q_mira_tomas: [["tomas", `That pump sounds sad.`], ["mira", `It sounds like a bearing.`], ["tomas", `You could tell it that it's doing well.`], ["mira", `It isn't doing well.`]],
  q_mira_amara: [["mira", `You said a handful of salt. How much is a handful?`], ["amara", `Whatever's in your hand, love.`], ["mira", `I've got a spanner in my hand.`]],
  q_mira_jiro: [["jiro", `Your watch is two seconds slow.`], ["mira", `Yours is two seconds fast.`], ["jiro", `We can't both be right.`], ["mira", `No. You can't.`]],
  q_mira_sela: [["sela", `What is that one for?`], ["mira", `If I take it out, we stop.`], ["sela", `And the one beside it?`], ["mira", `I don't know. I've never dared.`]],
  q_mira_vess: [["mira", `You're shining it at me. Shine it at the pipe.`], ["vess", `You're more interesting than the pipe.`], ["mira", `Nobody's more interesting than the pipe.`]],
  q_tomas_amara: [["amara", `Did you water the end ones?`], ["tomas", `I had a word with them.`], ["amara", `And did you water them?`], ["tomas", `It was a long word.`]],
  q_tomas_jiro: [["tomas", `How far did we come today?`], ["jiro", `Exactly as far as yesterday.`], ["tomas", `That's good, isn't it?`], ["jiro", `It's physics.`]],
  q_tomas_sela: [["tomas", `Who taught you to fold a cloth like that?`], ["sela", `Nobody. I was made to do it again until it was right.`], ["tomas", `You can leave that one crooked.`], ["sela", `Thank you. I have wanted to.`]],
  q_tomas_vess: [["vess", `Is this the fork for now, or the fork for later?`], ["tomas", `There's only the one fork.`], ["vess", `In the book there were six.`], ["tomas", `Then somebody had five to wash up.`]],
  q_amara_jiro: [["amara", `What's the matter with your face, love?`], ["jiro", `Somebody smiled at me in the corridor.`], ["amara", `And what did you say?`], ["jiro", `I said, "Correct."`]],
  q_amara_sela: [["sela", `I can cut up my own bread.`], ["amara", `I know you can, love.`], ["sela", `You have cut it up.`], ["amara", `I have. Eat it.`]],
  q_amara_vess: [["vess", `Who isn't talking to who?`], ["amara", `I never gossip.`], ["vess", `Neither do I.`], ["amara", `Well, pull up a chair.`]],
  q_jiro_sela: [["jiro", `That circle's two millimeters out.`], ["sela", `Is the sun never two millimeters out?`], ["jiro", `I'd have to measure it.`], ["sela", `Then begin.`]],
  q_jiro_vess: [["vess", `You've got two queens.`], ["jiro", `You can't know that.`], ["vess", `You breathe in for queens.`], ["jiro", `Then I'll stop breathing.`]],
  q_sela_vess: [["vess", `Do you like me?`], ["sela", `I have not decided.`], ["vess", `When will you know?`], ["sela", `You will be told in writing.`]],
  // After somebody has died.
  g_lena_elias: [["elias", `You've put out one cup too many.`], ["lena", `I know how many I've put out.`], ["elias", `I'll wash it.`], ["lena", `Leave it.`]],
  g_mira_amara: [["mira", `I keep listening for them at the hatch. It isn't logical.`], ["amara", `I do it too, love.`], ["mira", `How long does it go on?`], ["amara", `Move over, and I'll tell you.`]],
  g_tomas_jiro: [["jiro", `There's a space in the roster.`], ["tomas", `There is.`], ["jiro", `Do I close it up?`], ["tomas", `Not this week.`]],
  g_sela_vess: [["vess", `Where do you write them down?`], ["sela", `With the others.`], ["vess", `Can I say it while you write it?`], ["sela", `Yes. Say it slowly.`]],
  g_elias_amara: [["amara", `I laughed at something this morning. Then I looked round to tell them.`], ["elias", `Tell me.`], ["amara", `It wasn't that funny.`], ["elias", `Tell me anyway.`]],
  // Not enough to eat.
  f_tomas_amara: [["tomas", `I make it nine tins.`], ["amara", `I make it ten, if you count this one.`], ["tomas", `What's in it?`], ["amara", `Paint.`]],
  f_elias_mira: [["mira", `You've given me yours.`], ["elias", `I'm not hungry.`], ["mira", `I can hear your stomach from here.`], ["elias", `It's a pipe.`]],
  f_lena_jiro: [["jiro", `I'm losing a hundred grams a day. I thought that it was the scale.`], ["lena", `I let you think so.`], ["jiro", `Is it everybody?`], ["lena", `It's everybody. Eat your crust.`]],
  // The state of the hull.
  h_elias_mira: [["elias", `How bad is it?`], ["mira", `Do you want it in numbers?`], ["elias", `No.`], ["mira", `Then sleep with your boots on.`]],
  n_mira_tomas: [["tomas", `What are you listening to?`], ["mira", `Nothing. There's nothing.`], ["tomas", `Is that bad?`], ["mira", `I don't know. I've never heard it before.`]],
  // You and somebody who isn't in the room.
  y_amara_vess: [["vess", `The Commander's humming.`], ["amara", `I heard.`], ["vess", `Is it a symptom?`], ["amara", `It is, love. There's no cure.`]],
  y_elias_tomas: [["tomas", `The Commander came out of the wrong door this morning.`], ["elias", `I saw nothing.`], ["tomas", `You see everything.`], ["elias", `I saw nothing at ten past six.`]],
  // After the late crisis.
  c_elias_jiro: [["elias", `You were calm, the other night.`], ["jiro", `I was counting.`], ["elias", `Counting what?`], ["jiro", `You. You went past eleven times.`]]
};
// When one is right, by the first letter of its id. Everything that isn't "q" is about this run, and comes first.
const SHIP_ASIDE_WHEN = {
  q: two => shipGreen() || two.join() !== "tomas,amara", g: shipGrieves, f: () => state.supplies <= 25, h: () => state.integrity <= 45, n: () => state.integrity >= 75, c: () => state.crisisPath != null,
  y: two => CLOSE_PARTNERS.some(who => shipLoves(who)() && isAlive(who) && !two.includes(who)) && !two.some(who => state.romance[who] === true)
};

// What a torch finds through a door that is shut: a first look, a second and a third. And what the frost has left of it.
const SHIP_PEEKS = {
  surgery: [[`There's a round window in the door, and you put your torch to it. You can see a table, and a big lamp folded up over it on one arm.`,
    `There's a tray by the table, with a cloth over it. Somebody has ironed the cloth. They got this room ready, and then they shut the door.`,
    `The torch gets as far as the back wall this time. There's a row of hooks for coats, with a card over each one for the name. Nobody has filled them in.`], `Under the ice you can just see the lamp, with its arm out.`],
  baths: [[`You can't see a thing. You put your ear to the door. There's water in there somewhere, a great deal of it, moving about in its pipes.`,
    `Somebody has rubbed a clear patch on the glass. There's a beach in there, with a sea and a sky. It's only paint. It's very blue, for a place with no lights.`,
    `There's a row of pegs just inside, and there's a towel on one of them. It's folded over twice, so that it wouldn't touch the floor.`], `The painted sea has frozen over. From out here it looks right.`],
  kitchen: [[`You shine your torch through the gap. There's a table. You move the torch along, and there's more table. You run out of torch first.`,
    `There's one apron on a hook by the door, with the folds still in it. Somebody has written on the pocket: FIRST ONE UP LIGHTS THE OVEN.`,
    `There's a jar on the shelf above the stove. You're nearly sure that its cloth was flat the last time. Something has pushed it up.`], `The long table is white from end to end, as if somebody had laid a cloth.`],
  cinema: [[`There's a poster on the door for something that was coming soon. Through the crack your torch finds the backs of forty seats, all folded up.`,
    `There's a flat round tin on the floor inside. You can read the tape on it from here. REEL 1, it says. START WITH THIS ONE.`,
    `One of the seats in the third row is down. It must be the spring. You look at it for longer than you'd meant to.`], `There's frost on all forty seats. It looks like a full house.`],
  lathe: [[`Your torch finds a row of machines under cloths, and a coat over the back of a chair. It looks as though somebody had gone out for five minutes.`,
    `There's a board on the wall, with the shape of every tool painted on it, so that you could see what was missing. Nothing's missing.`,
    `There's a note on the nearest machine. You have to hold the torch at arm's length to read it. BACK AT ONE, it says. ALDO.`], `Every machine has a white cloth on it. It isn't cloth.`],
  suits: [[`You put your torch to the window, and somebody looks back at you. It's a helmet. It takes you a moment to be sure.`,
    `They stand in a row in glass cases, with a name on each. The nearest one says OKAFOR. You don't know anybody called Okafor.`,
    `The last case is in the corner, where the torch hardly gets to. You can only make out the first letter of the name. It's a C.`], `Every helmet in the row has a white face.`],
  archive: [[`There isn't a window. There's a slot for letters. You look in through that, and all that you can see is drawers.`,
    `One of the drawers isn't shut, and there's the corner of a drawing sticking out. It's of this corridor. It has a door on it that you've never seen.`,
    `If you hold the torch sideways you can read two of the labels. One says AS SOLD. The one under it says AS BUILT, and it's a good deal fatter.`], `The drawers have burst. The drawings are standing up in the ice, with their edges out.`]
};

// ─── What has been seen ───

function isLookedList(value) { // what an update has taken out of the tables may still be in a save
  const ids = typeof value === "string" ? value.split("-") : [];
  return ids.length > 0 && ids.length <= 400 && ids.every(id => /^[a-z][a-z0-9_]{1,40}$/.test(id)) && new Set(ids).size === ids.length;
}
function shipLooked() { return isLookedList(state.flags.looked) ? flagList("looked") : []; }
function shipLook(id) {
  const had = shipLooked();
  if (had.includes(id)) return;
  state.flags.looked = [...had, id].join("-");
  if (!preserveCompletedSlotUntilChoice) persistSave({ silent: true });
}

// ─── What there is to see ───

function shipFindTeller(id) { return Object.keys(SHIP_FINDS[id].say).find(isAlive) || ""; }
function shipFindOpen(id) {
  const find = SHIP_FINDS[id];
  return shipPlaceOpen(find.at) && !!shipFindTeller(id) && (find.and || []).every(isAlive) && (!find.lost || shipLost().includes(find.lost)) && (!find.when || find.when());
}
function shipFindOwn(id) { const find = SHIP_FINDS[id]; return !!(find.lost || find.when && !find.plain); } // it's about this run
function shipAsideWho(id) { return id.split("_").slice(1); }
function shipAsideOpen(id, where) {
  const two = shipAsideWho(id), [a, b] = two;
  return !!where[a] && !!where[b] && where[a].place === where[b].place && !two.some(who => shipAsleep(where[who])) && SHIP_ASIDE_WHEN[id[0]](two);
}
// The same for as long as a visit lasts. Once two have been found there's no third, until you come back another evening.
let shipSpots = { key: "", finds: [], aside: "" };
function shipLot(text) { let h = 7; for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h * 7919 % 1000003; }
function shipRunKey() { return [state.flags.rooms_draw, state.flags.rooms_frail, state.flags.night, state.flags.round].join("/"); }
function shipDrawSpots(where) {
  const run = shipRunKey(), key = `${run}/${shipTurn()}/${state.scene}`;
  if (shipSpots.key === key) return;
  const seen = shipLooked(), round = Number(state.flags.round) || 0, third = ids => Object.fromEntries(ids.map((id, n) => [id, (n + 3 - round % 3) % 3]));
  const lot = (ids, turns) => ids.filter(id => !seen.includes(id)).sort((a, b) => (turns ? turns[a] - turns[b] : 0) || shipLot(run + a) - shipLot(run + b));
  const all = Object.keys(SHIP_FINDS), any = all.filter(id => !shipFindOwn(id)), own = lot(all.filter(id => shipFindOwn(id) && shipFindOpen(id))), finds = [];
  const some = lot(any.filter(shipFindOpen), third(any)), other = id => !finds.some(had => SHIP_FINDS[had].at === SHIP_FINDS[id].at);
  if (own.length) finds.push(own[0]);
  const next = some.find(other) || own.slice(1).find(other);
  if (next) finds.push(next);
  const talks = Object.keys(SHIP_ASIDES), plain = talks.filter(id => id[0] === "q"), open = ids => ids.filter(id => shipAsideOpen(id, where));
  const asides = [...lot(open(talks.filter(id => id[0] !== "q"))), ...lot(open(plain), third(plain))];
  shipSpots = { key, finds, aside: asides[0] || "" };
}
// What is still to be seen in a room: the ids, an aside first, because those two won't wait.
function shipToSee(place, where) {
  if (!freeTimeOn()) return [];
  shipDrawSpots(where);
  const seen = shipLooked(), { finds, aside } = shipSpots;
  return [...(aside && !seen.includes(aside) && shipAsideOpen(aside, where) && where[shipAsideWho(aside)[0]].place === place ? [aside] : []), ...finds.filter(id => !seen.includes(id) && SHIP_FINDS[id].at === place && shipFindOpen(id))];
}
// What somebody can still be asked about, the newest first, or "".
function shipToAsk(who) { const seen = shipLooked(); return [...seen].reverse().find(id => SHIP_FINDS[id] && shipFindOpen(id) && shipFindTeller(id) === who && !seen.includes(`${id}_said`)) || ""; }

// Through a shut door. One look to a visit: knocking again shows the same.
let shipPeeked = {};
function shipPeekText(place) {
  const [looks, frost] = SHIP_PEEKS[place];
  if (shipPlaceState(place) === "gone") return `${place === "archive" ? `There's ice over the slot for letters. You hold your hand on it until there's a gap that you can see through.` : `The glass is white. You hold your hand flat on it until there's a clear place the shape of a hand.`} ${frost}`;
  const key = `${shipRunKey()}/${shipTurn()}/${state.scene}`, seen = shipLooked(), ids = looks.map((_, n) => `p_${place}${n ? n + 1 : ""}`);
  if (shipPeeked.key !== key) shipPeeked = { key };
  const at = shipPeeked[place] ??= Math.min(ids.filter(id => seen.includes(id)).length, looks.length - 1);
  shipLook(ids[at]);
  return looks[at];
}

// What Remains.
function whatRemainsLookedFact() {
  const seen = shipLooked(), found = seen.filter(id => SHIP_FINDS[id]).length;
  return found < 3 ? "" : `You looked round the ship, and found ${numberWord(found)} things that somebody had left there.`;
}
