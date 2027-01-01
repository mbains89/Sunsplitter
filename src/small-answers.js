// Sunsplitter — small-answers.js
// SUN-SMALL-ANSWERS-01: the small things you say to people come back. A thousand scripted runs were traced, and about one
// answer in three was never mentioned again once the next screen had been read. Each answer below now writes one flag, said_<id>,
// and later in the run one paragraph remembers it, on a screen that the run shows anyway. No screen is added, nothing is scored,
// and no line says that you were right or wrong.
//
// SMALL_ANSWERS[id] is one question:
//   lines  what was answered (the flag's value) → the paragraph that remembers it, or { who, text } when it needs other people;
//   who    everybody who speaks in it, or is spoken of as living. One of them dead or not aboard, and it isn't said;
//   at     the screens that may carry it, best first come, in the order of this table; "corridor" is SMALL_CORRIDOR;
//   place  "last": in front of the screen's last paragraph; "end": after it. Without one it opens the screen;
//   when   anything else that has to be true; value: for the few that read a flag which was already kept.
// A screen carries one at most, and never the screen right after the answer. In the corridor it stands where the line about the
// corridor would have been (SPINE_RETURNS, src/scenes-16.js), so that a visit there is no longer than it was.
//
// STATE WRITES: said_<id> by the choices themselves; said_back (what has been said, in the order of the table, joined with "-")
//   and said_now (the one on the screen, so that a resume prints it again) by smallAnswersText. All absent in an older save.
// DEATH: none. DEAD SPEECH: `who`. CANON: nobody says who asked for the June file, or what is under the ice (ROADMAP §2).

// SUN-THIN-SHIP-01: how the ship itself is doing, when it's bad enough for people to say so.
// The first supper with nothing on it is a scene of its own (stores_bare, src/scenes-104.js), so "bare" waits for that.
function smallStores() { return state.supplies <= 0 ? (state.flags.stores_end || nearlyAlone() || !eventOrderDrawn("act1") ? "bare" : "") : state.supplies <= 6 ? "thin" : ""; }
function smallHull() { return state.integrity <= 0 ? "zero" : state.integrity <= 20 ? "torn" : ""; }

const SMALL_CORRIDOR = ["act3_spine_next", "spine_late"];
const SMALL_ANSWERS = {
  wall: { who: ["amara"], at: ["course_men", "course_open", "act2_spine_next", "corridor"], lines: { // crisis, SUN-RING-VOICES-01
    asked: `"You opened the channel to us, that time in the ring," says Amara, "and you told us how bad it was." She gives you a tray to hold. "I'd have kept you talking all night, love. I was afraid that you'd go."` } },
  news: { at: ["sun_payoff", "corridor", "offshift_open", "final_choice"], lines: { // good_news, SUN-GOOD-NEWS-01
    first: { who: ["mira"], text: `"Bad news first," says Mira, and she tells you. It takes four minutes. When she's done she looks at the page again. "I'd meant to bring you one thing that had stayed mended," she says.` },
    told: { who: ["mira"], text: `"What are you leaving out?" says Mira. She has got her pencil ready. You tell her, and she writes it down under hers.` },
    night: `Somebody has left a torch outside your door, with new cells in it. You'd thought that nobody knew you went round at night.` } },
  // ── kept for one place ──
  helm: { who: ["jiro"], at: ["final_choice"], place: "last", lines: { // offshift_jiro
    worst: `"It's still one," says Jiro. He means the number of passes. "You asked me for the worst figure. I thought that you'd want it again now."`,
    four: `"If it's the planet, I'd like those four days at the helm," says Jiro. "You asked me what I needed. I'm only reminding you."` } },
  side: { at: ["final_choice"], place: "last", value: () => state.flags.swap ? "" : state.flags.side || "", lines: { // faction_split
    room: { who: ["tomas"], text: `"You said that it would be us, if it came to it again," says Tomas. "People have slept better since. I'd like that to still be true in an hour's time."` },
    vault: { who: ["lena"], text: `Nobody has sat next to you since that supper. "You've told us who you'd choose," says Lena. "So nobody in here is holding their breath. Go on."` } } },
  swap: { at: ["final_choice"], place: "last", value: () => state.flags.swap || "", lines: { // change_places, SUN-CHANGE-PLACES-01
    elias: { who: ["elias"], text: `"I've been thinking about the tea," says Elias. "I did mean it. I'd like you to know that before you say anything."` },
    lena: { who: ["lena"], text: `"I go down there most nights now," says Lena. "They still won't say where it hurts. So think of them as well, will you?"` },
    none: { who: ["mira"], text: `"They never changed back," says Mira. "I used to know which side people were on by the kettle. Now I have to ask them."` } } },
  place: { who: ["sela"], at: ["sun_payoff", "final_choice"], lines: { // offshift_sela, SUN-LAST-DAY-01
    kept: `Sela said the names for the ship this morning. After the last one she waited, for about as long as a breath, and then she turned the lamp down. "That was the place that I am keeping," she says to you afterward. "Nobody asked me what it was."` } },
  order: { who: ["elias"], at: ["final_choice"], place: "last", lines: { // aftermath_seal
    get asked() { return state.flags.order_by ? `"That one's been answered," says Elias, next to you. It takes you a moment. He means his question.` : `"Still standing," says Elias, next to you. It takes you a moment. He means the question.`; }, // reply_ready, src/scenes-118.js
    holds: `Elias has stopped checking one of the seals. He tells you which. "It held," he says. "You said so. I've put the time into the others."` } },
  bay: { who: ["lena"], at: ["act3_lethal_lena_clock"], place: "last", lines: { // rourke_end, rourke_stop, rourke_try, silence
    stay: `"Twelve minutes, you sat with Rourke," says Lena. "Sit down, for God's sake. You're giving me a pain in the neck."`,
    covered: `"You left Rourke under a sheet and went to see to the living," says Lena. "You were right. I'm one of those, for the moment."`,
    owned: `"You stopped me working on Rourke, and then you came and said so to my face," says Lena. "So I know that you can say it. Go on."`,
    walked: `"You'd gone before anybody had shut Rourke's eyes," says Lena. "Stay for this one, whichever it is."`,
    thanked: `"You thanked me for Rourke," says Lena. "Forty-three minutes, and he died, and you said thank you. I've had patients who lived who didn't."`,
    quiet: `"You didn't say one word to me after Rourke," says Lena. "I'd got an answer ready, too. It was very rude."`,
    called: `"The first thing you said on that first day was my name," says Lena. "I've never known what to do with that."`,
    status: `"The first day, you said one word to the whole room, and it was 'status,'" says Lena. "Well. Red."` } },
  months: { who: ["lena"], at: ["vault_sacrifice"], place: "last", when: () => !state.flags.vault_sacrifice, lines: { // aftermath, lena_dying
    matter: `"You promised me that the work would matter," says Lena. She has turned the intercom down. "This is it. Give me warm beds."`,
    outrank: `"You asked me once whether the vault ought to come ahead of my time," says Lena. She has turned the intercom down. "Don't ask me today."`,
    moved: `"I told you how long I've got, and you had somewhere to be," says Lena. She has turned the intercom down. "I didn't mind. But look up while you do this one."` } },
  hello: { who: ["jiro"], at: ["act3_reckoning_cut"], place: "last", lines: { // act3_reckoning_pattern
    lights: `"Somebody blinked the lights," says Jiro. "Four, a pause, four more. I'd been sending that for nineteen days, and I hadn't worked out what to do if it came back."`,
    going: `"Nobody signalled," says Jiro. "I heard cutting. I had it in the log as debris, and then the debris asked me to stand back."` } },
  trays: { who: ["tomas"], at: ["tomas_break"], place: "last", lines: { // act2_tether_dock
    thank: `"You thanked me before you'd counted a single tray," he says. "That's why it's you I've come to with this."`,
    count: `"You stopped and counted, the day I came aboard," he says. "I've thought about that more than you'd suppose. That's why it's you I've come to with this."`,
    medbay: `"The day I came aboard, you sent me to lie down, and never mind the trays," he says. "I could do with somebody saying that to me again, and it's always me who's meant to say it."` } },
  names: { who: ["tomas"], at: ["act3_crisis_declare"], place: "last", lines: { // quiet_tomas
    heard: `"Rourke used to whistle in the docking tube," says Tomas, next to you, quite quietly. "It drove everyone mad. You said that I could bring you things like that when the numbers got loud."`,
    silence: `Tomas has come to stand next to you. He doesn't say anything. He told you once that you were good at that.` } },

  // ── what it cost to keep somebody, said in the corridor before anything else ──
  tomas: { who: ["tomas"], at: ["corridor"], lines: { // act3_lethal_tomas_cost
    annex: `There's a square of clean deck where the annex used to join on. Tomas has put one pot down in the middle of it. "You let all of that go for me," he says, "so I thought I'd better start again."`,
    hull: `The spine has a twist in it now, about as much as you'd put in a wet cloth. Tomas walks along it with one hand on the wall. "That bit's me," he says. "I like to see how it's getting on."` } },
  elias: { who: ["elias"], at: ["corridor"], lines: { // act3_lethal_elias_order
    sealant: `Elias has written a line in the stores book under his own name. It says what the last of the sealant was spent on. "Me," he says. "I've put it down as a loan."`,
    brace: `There's a new noise from the hull at B-four, where the brace used to be. Elias stands and listens to it for a while. "That was my brace," he says. "So that's me."` } },
  mira: { who: ["mira"], at: ["corridor"], lines: { // act3_lethal_mira_board
    reserve: `"All of that reserve, to unstick one switch," says Mira. "I've worked out what I eat. I'll have paid it back in two years and a month."`,
    collar: `"The drive will never go as hard as it did," says Mira. "That was the price of me. I've checked it three times." She thinks about it. "I wouldn't have paid it. I'm glad that nobody asked me."` } },
  lena: { who: ["lena"], at: ["corridor"], lines: { // act3_lethal_lena_clock
    sterile: `Lena clicks when she walks. It's the trauma circuit. "Every sterile pack aboard, and a pump," she says. "I'm the most expensive thing in the medbay. Don't tell the vials."`,
    power: { who: ["sela"], text: `Sela still reads out a name every day in the vault, and lately Lena goes along, and stands at the back.\n\nLena: A tenth of them went on me. I thought I'd better come and be polite.` } } },

  // ── said in the corridor, or over the board, oldest first ──
  log: { at: ["course_men", "course_open", "act2_spine_next", "corridor"], lines: { // competence_watch
    log: `The list that you put up on the public board, that quiet day, is still there. Somebody has added a line at the bottom. KETTLE, it says. ALL OF US.`,
    quiet: { who: ["mira"], text: `"That day when nothing broke, you could have made a speech," says Mira, going past with a panel under her arm. "You didn't. I've logged it as a repair."` } } },
  favor: { who: ["mira"], at: ["course_men", "course_open", "act2_spine_next", "corridor"], lines: { // favor_mira
    withdrawn: `"You asked me for parts once, and then you took it back," says Mira. "So I still have one favor, and nobody has used it. I've put it on the board, where I can see it."` } },
  yellow: { who: ["sela"], at: ["course_men", "course_open", "corridor"], lines: { // quiet_sela
    fact: `Sela has painted the date on that plate of hers, under the S, very small. "You said that it was mine," she says. "One ought to know when a thing began."`,
    names: `"I have found out Rourke's middle name," says Sela. "It makes him longer to say. I am glad."`,
    plate: { who: [], text: `The plate that Sela turned to the light is still where you left it. Somebody has stood a cup of water next to it, the way that you would for a person.` } } },
  kitchen: { at: ["course_men", "course_open", "corridor"], value: () => state.flags.room_kitchen || "", lines: { // room_kitchen
    table: `Somebody cuts a notch in the edge of the long table for every supper that everyone was at. Somebody else goes round after them with sandpaper, so that nobody catches a sleeve.`,
    stores: { who: ["elias"], text: `There's a cupboard that smells of bread, and it's locked, and Elias has the key. People find reasons to stand near it.` } } },
  cinema: { at: ["course_men", "course_open", "corridor"], value: () => state.flags.room_cinema || "", lines: { // room_cinema
    fridays: `People have begun to say "before Friday" and "after Friday." Some of them have started saving things up for it.`,
    seats: `Some of the new steel in the aft frames is red on one side. If you lie down and look up, you can still read a bit of it. ROW F, it says.` } },
  lathe: { who: ["mira"], at: ["course_men", "course_open", "corridor"], value: () => state.flags.room_lathe || "", lines: { // room_lathe
    hers: `There's a new handle on the galley hatch, and a new hook next to it, and a lid that fits. None of it was on the work order. "I had a list," says Mira.`,
    mending: `A pair of reading glasses is going round the ship with a new hinge on them. "I only mended them," says Mira. "I've put up a notice. I think that whoever it is can't read it."` } },
  door: { at: ["course_men", "course_open", "corridor"], lines: { // debt_notice
    door: `The pressure door that you mended opens all the way now. People have started holding it for each other. It doesn't need it.`,
    panel: `Somebody has the cover off the next junction panel along, in the common corridor, with their sleeves pushed back. They've left room on the deck for you to sit.`,
    data: `The pressure door on the spine still sticks at half open. Everybody has learned to go through it sideways. Nobody has brought it up with you.` } },
  count: { who: ["amara"], at: ["corridor"], when: () => !state.flags.manifest_exposed, lines: { // act2_tether_lie
    told: `"I've still got that sum of yours, love," says Amara, going by with a crate. "You told me I'd counted right. That was lovely. You could say it again some time with the door open."`,
    silent: `"I've still got that sum of yours, love," says Amara, going by with a crate. "It hasn't got any lighter. I only mention it."` } },
  rope: { at: ["course_open", "corridor"], value: () => ["mira", "elias", "sela"].find(who => state.flags[`tether_hand_${who}`]) || "", lines: { // act2_tether_vent, act2_tether_rush
    mira: { who: ["mira"], text: `"I've measured that tether since," says Mira. "It was good for four more kilos than I put on it. I didn't have that figure on the way over."` },
    elias: { who: ["elias", "tomas"], text: `Tomas is handing out cups, and the first one always goes to Elias.\n\nTomas: He came out on a rope for me.` },
    sela: { who: ["sela"], text: `Sela has kept the glove that she wore on the tether. There's a line burned across the palm. "It is not a relic," she says. "I have kept the other one as well."` } } },
  charts: { who: ["jiro"], at: ["corridor"], lines: { // act3_reckoning_cut
    charts: `Jiro holds out the end of a chart for somebody to take, and then he sees that it's you. "Good," he says. "You keep your thumbs off the ink."`,
    tomas: { who: ["tomas"], text: `"I told you I'd be civil to Jiro by that first briefing," says Tomas. "Well, I was. Now I save things up to tell him at supper, and most days I'm at his door before then."` },
    hour: `"You gave me one hour, and in one hour you were there," says Jiro. "I've another chart, if you've got another hour. This one doesn't lead anywhere. I just like it."` } },
  brief: { who: ["jiro"], at: ["corridor"], lines: { // act3_reckoning_briefing
    rest: `"You ordered me to rest, the day I came back," says Jiro. "I've had forty-four hours of it since. I keep a running total, in case you ask."`,
    down: `Jiro has chalked two words on the wall by the chart table, one above the other. SURFACE. UNDER. There's a figure next to the first one. "You asked about the second," he says. "I've left room."` } },
  june: { who: ["jiro"], at: ["corridor"], lines: { // observation_nightshift
    ask: `"You asked me whose file it was, and I said not tonight," says Jiro. "I've looked since. There's no name in the header, and there's none under it. It took me four nights to be able to tell you that."`,
    lie: `"I told you about the June file, and you let it lie," says Jiro. "So have I. I haven't thrown it away, either."` } },
  bolts: { who: ["tomas"], at: ["corridor"], lines: { // hold_bolts
    sign: `"You asked if I'd sign for those bolts again," says Tomas. "I thought about it the whole of last night, and I would. I'd just like you to know that I looked at my boots first."`,
    nothing: `Tomas has been down to do the vault bolts again. He holds the wrench out to you, handle first, and you do one. It doesn't need it.` } },
  vess: { who: ["vess"], at: ["corridor"], lines: { // vess_boarding
    answer: `"Received," says Vess, to somebody who has passed her a cup. "Received," she says, to a door that opens. She sees you listening. "I'm trying it on everything," she says.`,
    door: `The hatch of the relay bay is wedged open with a boot. "I like to be able to hear that there's a corridor," says Vess, from inside.`,
    collar: `"You said to get through the collar first, and then we'd talk," says Vess. "I'm through the collar, Commander. I'd like a time. For the log."` } },
  mass: { who: ["vess"], at: ["corridor", "offshift_open", "sun_payoff", "final_choice"], lines: { // vess_signal, SUN-OTHER-MIDDLE-01
    fine: `"You said it was nothing that you'd miss," says Vess. "The reaction mass. I've read your tables now. Correction for the log: you'd miss it." She gets as far as the hatch. "I've left your entry in as well," she says.`,
    much: `"You said that I cost more than you'd got," says Vess. "It's the first thing you ever told me. I logged it." There's half a beat. "I'm trying to get it down."` } },
  relay: { at: ["corridor"], lines: { // left_vess_night
    read: `You wake at 0250. Somebody is in the relay bay, reading out names, very quietly, with one fact for each. They've learned them from you. At the end there's a gap. They've left the last one for you.`,
    log: `Somebody has written a fifth line under your four in the log. "0250," it says. "Nothing heard." There's another for the next night, and for the night after that.`,
    off: `You wake at 0250, as you always do now. Two doors along, somebody else is awake. Neither of you says anything about it.` } },
  ring: { at: ["corridor"], lines: { // left_jiro_quiet
    blink: `Every six hours somebody blinks the running lights. Four, a pause, four more. It isn't on the roster, and you haven't asked who it is.`,
    log: { who: ["mira"], text: `Mira has Jiro's last position on a card over her console, with the error after it. "It's the best figure aboard," she says. "I check mine against it."` },
    nothing: `Nobody has said anything about Jiro, since you didn't. But somebody has washed his mug, and hung it up with the others.` } },
  deal: { who: ["tomas"], at: ["corridor"], lines: { // bond_tomas
    witness: `Tomas is shuffling his cards while the kettle heats. "I've sat and watched for a great many people," he says, "and I'd never had anybody do it for me until that game, and I'd recommend it."`,
    lost: `Tomas goes past with a tray of seedlings on one arm and somebody's mended boots under the other. "Still not a deposit," he says.`,
    fold: `"I said that the deck would keep," says Tomas, and he taps his shirt pocket. "It's been keeping for some time now. I only mention it."` } },
  corner: { who: ["tomas", "jiro"], at: ["corridor"], lines: { // pair_grudge_settle
    carried: `Tomas and Jiro come past with a crate between them. They've left one corner free. They don't say anything about it. They slow down.`,
    left: `Tomas and Jiro come past with a crate between them. "Twelve kilos," says Jiro. "Twelve kilos on your side," says Tomas. They've been the whole length of the ship.` } },
  meal: { who: ["tomas"], at: ["corridor"], lines: { // warmth_meal
    second: `"I counted up the seconds, from that first green supper," says Tomas. "You were one of them. It's the only vote we've held aboard that went all one way."`,
    go: `Your bowl from that first green supper is back on its shelf. You don't remember returning it. "I went and fetched it," says Tomas. "That's half of what I asked for."` } },
  joke: { who: ["vess"], at: ["corridor"], lines: { // warmth_laughter
    listened: `"You were round the corner, the other night," says Vess. "I heard the deck. You left before the third one." Half a beat. "You didn't miss much."`,
    moved: `"Somebody came as far as the bend, the other night, and went away again," says Vess. "If that was you, it wasn't a private joke. It wasn't a good one, either."` } },
  track: { who: ["vess"], at: ["corridor"], lines: { // warmth_music
    stay: `There's a crate next to the little speaker in the berth row now, with a blanket folded on it. "It's for whoever stays," says Vess. "There was one, so there might be two."`,
    go: `The little speaker in the berth row has been turned to face the corridor. "People keep going past," says Vess. "Now they get some of it anyway."` } },
  bunk: { who: ["vess"], at: ["corridor"], value: () => state.flags.vess_bunk || "", lines: { // vess_bunk
    granted: `Vess asks if she may have a second blanket. You say that she may. "Confirmed," she says. She already has it under her arm.`,
    carried: `There's a strip of tape on the frame of berth fourteen. VESS, it says. Under that, in smaller letters, it says ONE TRIP.`,
    captain: `"Captain on deck," says somebody, as Vess comes along the berth row in her socks. She stops. "At ease," she tells them. She's pleased about it for the rest of the day.` } },
  lamp: { who: ["vess"], at: ["corridor"], lines: { // vess_bunk_night
    lamp: `Somebody has offered to mend the lamp over berth fourteen. "Negative," says Vess. "It isn't a fault. It's an address."`,
    number: `"You gave me a number that wasn't yours to give," says Vess. "I've been using it. It works, as long as I don't check."` } },
  work: { at: ["spine_late", "offshift_open"], lines: { // breath_racks, breath_trunks, breath_garden, breath_blacksleep, custody_thaw, custody_severed
    carried: { who: ["sela"], text: `You find that you still know the number on the last cylinder. You say it over, once, under your breath. "I learned that one too," says Sela.` },
    counted: { who: ["sela"], text: `Sela gives you a card with a number on it. It's off the last cylinder. "You had gone by then," she says. "I thought that you would want to have it."` },
    pulled: { who: ["lena"], text: `The exposure log from the trunks is pinned up outside the medbay. "I've had every one of them back twice," says Lena. "I could, because it was written down."` },
    sealed: { who: ["lena"], text: `Somebody in the corridor is coughing. "Were you in the trunks?" says Lena. "How long?" There's no log of who went in, so she has been asking everyone. It has taken her all day.` },
    crates: { who: ["amara"], text: `A cup has turned up on your shelf, full of dirt. There's nothing to see in it yet. "Water it, love," says Amara. "You carried it."` },
    alone: { who: ["amara"], text: `"I took out the last of the old ones by myself," says Amara. "I'd have liked somebody on the other end of the crate. I'm over it, love. I'm telling you for the next time."` },
    bones: { who: ["lena"], text: `"Scaphoid," says Lena, as she goes by. She waits. "Lunate," you say. "Good," says Lena.` },
    terms: { who: ["lena"], text: `"I did drift, the night I put them all under," says Lena. "Four minutes. There was nobody there to hit me. It's in the notes."` },
    water: { who: ["sela"], text: `The two trays that got the meltwater have come up before any of the others. Sela has stopped to look at them. "They were thirsty," she says.` },
    bucket: { who: ["sela"], text: `There's a bucket by the vault hatch, full to the top, with a lid on. Sela hasn't decided where it should go. Everybody walks round it.` },
    hand: { who: ["mira"], text: `Mira puts two fingers on the back of your hand as she goes past, and waits, and takes them away. "I'm checking it against a known source," she says.` },
    medical: { who: ["mira"], text: `"Medical says that the hand won't come back," says Mira. "It's in the log, with the time. I've started picking up hot cups with the other one."` } } },

  // ── SUN-THIN-SHIP-01: nobody asked you these. The stores are nearly empty, or the hull is nearly gone, and the people living in it say so.
  // Read from the ship itself, so they write no flag of their own. Nobody gives a figure that the screen doesn't show. ──
  chart: { who: ["lena"], at: ["corridor", "offshift_open"], value: () => ({ true: "both", unknown: "unsaid" })[String(state.flags.pregnancy_risk)] || "", lines: { // pregnancy_check
    both: `There's a drawer in medbay with no label on it. "That's for anybody who's pregnant," says Lena, and she shuts it with her knee. "Whether they want to be or not. Nobody has needed it yet. If anybody does, they'll tell you themselves, or they won't."`,
    unsaid: `"I'm not asking," says Lena, in the corridor. "I'm only saying that I keep the hatch open until ten. I kept it open until ten yesterday as well."` } },
  shelves: { who: ["amara"], at: ["course_open", "corridor"], value: smallStores, lines: {
    thin: `Supper is mostly hot water now, and Amara gives it a different name every time. "Tonight it's consommé, love," she says. "Don't go looking for the bottom of the bowl. You'll find it."`,
    bare: `The shelves in the stores have been wiped down. You can only do that when there's nothing on them. "I've got us down for tea," says Amara. "I haven't got us down for anything to go with it, love."` } },
  plates: { who: ["mira"], at: ["course_open", "corridor"], value: smallHull, lines: {
    torn: `There's a chalk line on the deck, forty centimeters in front of a door. "The other side of that is twelve degrees colder than it was," says Mira. "Don't lean on it."`,
    zero: `"Zero doesn't mean that the hull's gone," says Mira. "It means there's nothing spare. I've got no more to take off it. The next thing that hits us, hits us."` } },
  supper: { who: ["tomas"], at: ["course_open", "corridor"], when: () => !nearlyAlone(), value: smallStores, lines: {
    thin: `Tomas still lays the table for everybody. He has started putting out the smaller plates. "It looks like more on these," he says. "It doesn't fool me, and I'm the one who did it."`,
    bare: `Tomas still calls everybody to supper at the usual time, and people still come. There's a jug of hot water in the middle of the table. "It was never only the food I was calling them for," he says.` } },
  doors: { who: ["elias"], at: ["course_open", "corridor"], value: smallHull, lines: {
    torn: `Elias has hung an air bottle and a patch kit on every third frame along the spine. "You're never more than nine meters from one," he says. "I paced it."`,
    zero: `Every door behind you is shut. Elias opens the next one, lets you through, and shuts it again. "One at a time from now on," he says. "If we lose a section, we lose one."` } }
};
const SMALL_FIRST = [["shelves", "supper"], ["plates", "doors"]];
// One more question is answered in the ending: `room`, in buildShipAfterText.
const SMALL_ENDINGS = { room: ["held", "ended", "stands", "named", "open", "closed", "enough", "asked"] };
const SMALL_IDS = Object.keys(SMALL_ANSWERS);
// Every flag and what it may hold, for src/engine-save.js and src/validate.js. Those with a `value` read a flag that is listed there already.
const SMALL_DOMAINS = Object.fromEntries([
  ...SMALL_IDS.filter(id => !SMALL_ANSWERS[id].value).map(id => [id, Object.keys(SMALL_ANSWERS[id].lines)]), ...Object.entries(SMALL_ENDINGS)
].map(([id, values]) => [`said_${id}`, values]));

function smallList(value) { return String(value || "").split("-").filter(Boolean); }
function smallJoin(ids) { return SMALL_IDS.filter(id => ids.includes(id)).join("-"); }

function smallGiven(id) { return SMALL_ANSWERS[id].value ? SMALL_ANSWERS[id].value() : state.flags[`said_${id}`]; }
// The line that remembers it, as { text }, once everybody that it needs is living. Otherwise null.
function smallLine(id) {
  const one = SMALL_ANSWERS[id], line = one && one.lines[smallGiven(id)];
  if (!line) return null;
  const { who, text } = typeof line === "string" ? { text: line } : line;
  const needs = who && !who.length ? [] : [...(one.who || []), ...(who || [])]; // an empty list: nobody, not even whom the others need
  if (nearlyAlone() && (!needs.length || /\b(?:somebody|everybody|everyone|people)\b/i.test(text))) return null; // SUN-STORY-BIBLE-01: "somebody" and "everybody" want people to be them
  return needs.every(isAlive) ? { text } : null;
}
function smallDue(id, sceneId) {
  const one = SMALL_ANSWERS[id], corridor = SMALL_CORRIDOR.includes(sceneId);
  return (one.at.includes(sceneId) || (corridor && one.at.includes("corridor"))) && (!one.when || one.when()) && !!smallLine(id);
}

// What had been answered by the screen before this one. An answer is never remembered on the very next screen.
let smallAnswered = [];
// Called by showScene for every screen, after the scene's own words and before nightText.
function smallAnswersText(sceneId, raw, resumed) {
  const flags = state.flags, given = SMALL_IDS.filter(smallGiven);
  if (!resumed) {
    const said = smallList(flags.said_back);
    const room = raw !== ABSENT_CAST_TEXT && (screenHasRoom(raw) || !eventOrderDrawn("act1")) && // SUN-FEWER-TAPS-01
      !(sceneId === "act3_spine_next" && act3SpineSpent() + hisHours() < 2) && !(sceneId === "final_choice" && (flags.patch === "aborted" || flags.form));
    const due = room ? given.filter(id => smallAnswered.includes(id) && !said.includes(id) && smallDue(id, sceneId)) : [];
    // SUN-THIRD-READING-01: hunger and a torn hull don't wait behind the promises. One line of each goes first,
    // and the other one too once there's nothing left at all.
    const first = toldAgain() ? [...due].reverse() : due; // the two that speak take turns, run by run
    const now = first.find(id => SMALL_FIRST.some(pair => pair.includes(id) && (/^(bare|zero)$/.test(smallGiven(id)) || !pair.some(one => said.includes(one))))) || due[0];
    delete flags.said_now;
    if (now) { flags.said_now = now; flags.said_back = smallJoin([...said, now]); }
  }
  smallAnswered = given;
  const line = flags.said_now && smallLine(flags.said_now);
  if (!line || raw === ABSENT_CAST_TEXT) return raw;
  const paragraphs = String(raw).trimEnd().split("\n\n");
  if (sceneId === "act3_spine_next" && [...SPINE_RETURNS, ...SPINE_RETURNS_AGAIN, ...SPINE_RETURNS_THIRD].includes(paragraphs[0])) return [line.text, ...paragraphs.slice(1)].join("\n\n");
  const place = SMALL_ANSWERS[flags.said_now].place;
  if (!place) return [line.text, ...paragraphs].join("\n\n");
  let at = place === "end" ? paragraphs.length : paragraphs.length - 1;
  while (at > 1 && /:$/.test(paragraphs[at - 1])) at--; // a colon keeps the paragraph that it leads to
  paragraphs.splice(at, 0, line.text);
  return paragraphs.join("\n\n");
}

// What Remains. The form that final_choice offers (reckon_summary) has one line left blank, for the last order.
function smallAnswersEndingLine() {
  const last = { hold: "THE PLANET", comfort: "KEEP WARM", transmission: "ONE MORE MESSAGE", turn: "EARTH", endure: "TOMORROW" }[state.flags.final];
  if (!last || !state.flags.form) return "";
  return `The Commander's form is in the log, signed. The blank line at the bottom isn't blank anymore. ${last}, it says.${
    state.flags.form === "aloud" ? ` You'd read it out loud. ${visibleLivingCrewCount() ? `In the margin next to the dead, ${nearlyAlone() ? lastOneName() : "somebody else"} has written HEARD.` : `In the margin next to the dead you've written HEARD, since somebody ought to.`}` : ` There's a thumb mark next to each of the dead, where ${!nearlyAlone() ? "somebody" : lastOneName() || "you"} went down the list with a finger.`}`;
}
// What the ship looks like after reckon_public, and the others, when the answer there makes a difference. Read by buildShipAfterText.
function smallRoomLine() {
  return !sideSaidLine() && {
    room: `The benches in the common area still face the table where you said that it would be them. Nobody has turned them back.`,
    vault: `Nobody moves up for you at supper anymore. There's plenty of room. You told them who you'd choose, and they took you at your word.`
  }[state.flags.side] || {
    ended: `The benches in the common area went back into rows within the hour, after you read out the costs. One of them is still the wrong way round. People walk around it.`,
    named: `Nobody speaks of the crisis, except for the one cost that you named yourself, at supper. People bring that one up quite often. It's the only one they've got.`,
    closed: `What people put up for the dead is still where the whole ship passes. Nothing has been added to it since you closed it, and nothing has been taken down.`,
    asked: `The odds are up on the wall of the common area, exactly as you gave them. Under them, in your writing, is what the last person you asked said that they still wanted. It has nothing to do with the planet.`
  }[state.flags.said_room] || "";
}
