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
//   place  "last": in front of the screen's last paragraph; "end": after it. Without one it opens the screen. A function of the screen, where it differs;
//   when   anything else that has to be true; value: for the few that read a flag which was already kept.
// A screen carries one at most, and never the screen right after the answer. In the corridor it stands where the line about the
// corridor would have been (SPINE_RETURNS, src/scenes-16.js), so that a visit there is no longer than it was.
//
// STATE WRITES: said_<id> by the choices themselves; said_back (what has been said, in the order of the table, joined with "-")
//   said_steam and said_rinse (the shower on the first night, read by `console` and `blister`) and said_now (the one on the screen, so that a resume prints it again) by smallAnswersText. All absent in an older save.
// DEATH: none. DEAD SPEECH: `who`. CANON: nobody says who asked for the June file, or what is under the ice (ROADMAP §2).

// SUN-THIN-SHIP-01: how the ship itself is doing, when it's bad enough for people to say so.
// The first supper with nothing on it is a scene of its own (stores_bare, src/scenes-104.js), so "bare" waits for that.
function smallStores() { return state.supplies <= 0 ? (state.flags.stores_end || nearlyAlone() || !eventOrderDrawn("act1") ? "bare" : "") : state.supplies <= 6 ? "thin" : ""; }
function smallHull() { return state.integrity <= 0 ? "zero" : state.integrity <= 20 ? "torn" : ""; }

const sheetFirst = (a, b) => ["jiro", "vess", "tomas"].indexOf(a) - ["jiro", "vess", "tomas"].indexOf(b);
const SMALL_CORRIDOR = ["act3_spine_next", "spine_late"];
const LOVE_LATER = ["offshift_open", "reply_ready", "sun_payoff", "final_choice", "order_out"]; // SUN-RETURNS-ROMANCE-01: where she says it otherwise
// The rows that wait for the last order. Where it was a message or the planet, people are asking you something, or strapped in, and nothing goes between.
const lateAt = at => at === "order_out" && ["comfort", "endure"].includes(state.flags.final) ? "last" : "";
const SMALL_ANSWERS = {
  wall: { who: ["amara"], at: ["course_men", "course_open", "act2_spine_next", "corridor"], lines: { // crisis, SUN-RING-VOICES-01
    asked: `"You opened the channel to us, that time in the ring," says Amara, "and you told us how bad it was." She gives you a tray to hold. "I'd have kept you talking all night, love. I was afraid that you'd go."` } },
  news: { at: ["sun_payoff", "corridor", "offshift_open", "final_choice"], lines: { // good_news, SUN-GOOD-NEWS-01
    first: { who: ["mira"], text: `"Bad news first," says Mira, and she tells you. It takes four minutes. When she's done she looks at the page again. "I'd meant to bring you one thing that had stayed mended," she says.` },
    told: { who: ["mira"], text: `"What are you leaving out?" says Mira. She has got her pencil ready. You tell her, and she writes it down under hers.` },
    night: `Somebody has left a torch outside your door, with new cells in it. You'd thought that nobody knew you went round at night.` } },
  // SUN-CRISIS-AFTER-01: which of the two the pump went on, and the list by the mask locker. The way that you took through the crisis itself
  // is told at the supper (PAID, src/scenes-101.js).
  sheet: { at: ["reply_ready", "ship_asks", "sun_payoff", "final_choice"], value: () => state.crisisPath === "breath" && state.flags.breath_list || "", lines: { // breath_onset
    get torn() { return { jiro: { who: ["jiro"], text: `"I've kept half of that list that you tore down," says Jiro. "It's the half with my name on. I use it to keep my place in the book."` },
      vess: { who: ["vess"], text: `"Item," says Vess. "You tore down the list with my name under the line. I've logged it as weather damage." She waits. "We don't have weather."` },
      tomas: { who: ["tomas"], text: `"They all watched you tear that list down," says Tomas. "Since then somebody always sits next to me at breakfast. It's never the same one. I think that they've got a rota."` } }[breathLate().sort(sheetFirst)[0]] ||
      { who: ["elias"], text: `"The ruler's back in stores," says Elias. He means the one for the list that you tore down. "I signed it in. Nobody has asked for it."` }; },
    get left() { return { jiro: { who: ["jiro"], text: `"You left that list up, with me under the line," says Jiro. "So I use the mask locker on deck two. It's ninety steps further. I've done it both ways."` },
      vess: { who: ["vess"], text: `Vess has a mask on her belt, and it stays there. "You left the list up, and I'm under the line," she says. "I've saved everybody the awkward bit."` },
      tomas: { who: ["tomas"], text: `"That list is still up," says Tomas, "because you left it up. I go past it every day, and I read the names over the line, and I hope that they never have to use it."` } }[breathLate().sort(sheetFirst)[0]] ||
      { who: ["elias"], text: `"The list's still up by the masks," says Elias. "You left it, so I've left it. People have stopped reading it. They still walk on the other side."` }; } } },
  // ── kept for one place ──
  key: { at: ["sun_payoff", "final_choice"], lines: { // offshift_amara, SUN-WEAKEST-TEN-01
    keep: { who: ["mira", "amara"], text: `Mira has mended the water pump with half a soup spoon. "It's ugly," she says. She looks at the key round Amara's neck, and then somewhere else. "It works."` },
    give: { who: ["mira", "amara"], text: `"There was nothing wrong with the steel," says Mira. You hadn't asked. "I used a soup spoon. Don't tell Amara. I'm very bad at it, and I don't think that I could do it a second time."` } } },
  // ── SUN-FIRST-ORDERS-RETURN-01: what every run answers in its first half, and was hardly ever told of again ──
  file: { who: ["elias"], at: ["act3_lethal_elias_order"], place: "last", value: () => state.flags.past || "", when: () => !before() && !state.flags.file, lines: { // past_leak
    owned: `Elias: You told me the truth, when I asked you about your seat. So here's mine. I'm frightened of that door.`,
    denied: `Elias: About your file. You told me that it was in the past. I'm the only one who knows where it is. If this goes wrong, you've got your wish.`,
    deal: `Elias: You asked me what I wanted for keeping quiet about you. I said that I'd tell you if I thought of something. I haven't yet. I'd like the time.` } },
  tone: { at: ["act2_spine_next", "course_men", "course_open", "corridor"], value: () => state.flags.vault_voice || "", lines: { // vault_voice
    off: { who: ["mira"], text: `"You turned off the voice in the vault," says Mira, "and I still stop at the panel at night, to hear it. I wait for eleven seconds. Then I feel stupid, and I go to bed."` },
    on: { who: ["elias"], text: `There are two crates outside the vault hatch, and a cushion. You left the voice on, and people go down there to listen. "I step over them on my round," says Elias. "I've stopped asking them to move."` },
    restricted: { who: ["mira"], text: `"You locked the vault's voice, so there's only you and me that it can talk to," says Mira. "I went last night. It's your turn. I've made a rota. It's got two names on it."` } } },
  circles: { at: ["corridor"], value: () => state.flags.list_told || "", when: () => !(state.flags.list_told === "kept" && state.flags.list_chart), lines: { // list_words
    all: { who: ["elias"], text: `Elias has put the yellow circles on his round. "Twenty-three," he says. "You told everybody what they're for. So now I look at every one, to see that nobody has been at it with a knife."` },
    hers: { who: ["sela"], text: `"You let me be the one to tell them about the circles," says Sela. "So when somebody is angry about it, they come to me. It has happened twice. I would not have it the other way."` },
    kept: { who: ["sela"], text: `"You said that nobody is to hear about the circles," says Sela. "I go the long way round to supper now, so that nobody can ask me. It is eleven minutes longer. My soup is cold."` } } },
  card: { who: ["sela"], at: ["offshift_open", "corridor"], value: () => state.flags.list_read || "", lines: { // list_lines
    lullaby: `Sela is humming, and she stops when she sees you. "You said that my card was a lullaby," she says. "I know what it says now. I have kept the tune. The tune did not do anything."`,
    way: `"You said that my card was directions," says Sela. "I walked them again last night, from the main hatch to the vault. I wanted to go there once because I had decided to."`,
    order: `"You said that my card was an order, before any of us had seen it," says Sela. "I was cross with you all that day. I read everything twice now, and the second time I look down the side."` } },
  voted: { at: ["corridor", "reply_ready", "sun_payoff"], value: () => votedOn(), lines: { // hands_up, in a run that has no hands_after
    cold: `It's warm in the berths at night, since you let their vote stand. The ice on the inside of the hull is as thick as your thumb. There's a list for chipping it off, and everybody has signed it.`,
    warm: `One night in four the heat goes to the vault, as they voted. Last night was the cold one. Everybody sat up in the galley in each other's coats, and somebody burned some toast for the smell.`,
    aloud: `You read today's orders out before the soup, as they voted for. Somebody asks why it's boots off in the pump room. You don't know. You say that you'll find out.`,
    fight: `Somebody asks who wants more soup, and the hands go up. Then people look at you, and the hands come down again. The last time that they put them up, you said no.` } },
  dose: { who: ["lena"], at: ["sun_payoff", "reply_ready", "final_choice"], lines: { // offshift_lena, SUN-WEAKEST-TEN-01
    no: `Lena puts a small key in your hand, and shuts your fingers on it. "The last dose is in a locked drawer now," she says. "So it's you that I'll have to be convincing to."`,
    yes: `"You told me that you'd give it to me," says Lena. "So I've been sleeping. I hadn't known that I wasn't." She's cross about it.` } },
  helm: { who: ["jiro"], at: ["final_choice"], place: "last", lines: { // offshift_jiro
    worst: `"It's still one," says Jiro. He means the number of passes. "You asked me for the worst figure. I thought that you'd want it again now."`,
    four: `"If it's the planet, I'd like those four days at the helm," says Jiro. "You asked me what I needed. I'm only reminding you."` } },
  side: { at: ["final_choice"], place: "last", value: () => state.flags.swap ? "" : state.flags.side || "", lines: { // faction_split
    room: { who: ["tomas"], text: `"You said that it would be us, if it came to it again," says Tomas. "People have slept better since. I'd like that to still be true in an hour's time."` },
    vault: { who: ["lena"], text: `Nobody has sat next to you since that supper. "You've told us who you'd choose," says Lena. "So nobody in here is holding their breath. Go on."` } } },
  sixth: { at: ["sun_payoff", "offshift_open", "final_choice"], value: () => state.flags.door_mark || "", lines: { // door_told, SUN-LATE-BOAT-PAYS-01
    name: `Somebody has polished the lock on door six. You can see where the thumb goes. Rourke's name is the cleanest thing on the ship.`,
    circles: `You come back by way of door six. Somebody has left a mug in front of it, in the middle of the twelve circles. It's still hot.` } },
  swap: { at: ["final_choice"], place: "last", value: () => state.flags.swap || "", lines: { // change_places, SUN-CHANGE-PLACES-01
    elias: { who: ["elias"], text: `"I've been thinking about the tea," says Elias. "I did mean it. I'd like you to know that before you say anything."` },
    lena: { who: ["lena"], text: `"I go down there most nights now," says Lena. "They still won't say where it hurts. So think of them as well, will you?"` },
    none: { who: ["mira"], text: `"They never changed back," says Mira. "I used to know which side people were on by the kettle. Now I have to ask them."` } } },
  place: { who: ["sela"], at: ["sun_payoff", "final_choice"], lines: { // offshift_sela, SUN-LAST-DAY-01
    kept: `Sela said the names for the ship this morning. After the last one she waited, for about as long as a breath, and then she turned the lamp down. "That was the place that I am keeping," she says to you afterward. "Nobody asked me what it was."` } },
  pump: { at: ["reply_ready", "ship_asks", "sun_payoff", "final_choice"], value: () => state.flags.breath_list || flagList("others").some(key => ["hands", "herpick"].includes(key)) ? "" : state.flags.breath_answer ? "vault" : state.flags.custody_answer ? "air" : "", lines: { // act3_crisis_declare
    get vault() { return isAlive("mira") ? { who: ["mira"], text: `"The pump's still on the vault, where you put it," says Mira. "I climb over it to get to the air filters. I've measured how much I mind. It's less than it was."` }
      : { who: ["jiro"], text: `"We had the one pump, and you put it on the vault," says Jiro. "The vault hasn't moved by a tenth of a degree since. I check it when I can't sleep."` }; },
    get air() { return isAlive("mira") ? { who: ["mira"], text: `"The pump's still on the air, where you put it," says Mira. "So the vault's only got me. I go down there every four hours and feel the pipe."` }
      : { who: ["lena"], text: `"You put the pump on us, and not on the vault," says Lena. "I've had nobody in with a headache since. I thought that you'd like a number. It's none."` }; } } },
  // ── SUN-RETURNS-LATE-01: what was answered from the briefing on, and never told of again. Most of these have a screen of their own, outside the corridor ──
  calm: { at: ["posts"], value: () => state.flags.lull || "", lines: { // lull: the quiet evening, a day before the crisis
    get sat() { return state.crisisPath === "custody" ? `You put your hand on the pipe behind the bottom step, on your way past. It was only warm, the evening that you sat there. Now you can't keep your hand on it.`
      : `You come past the bottom step, where you sat down for a bit, that quiet evening. Somebody has put a box of masks on it.`; },
    mended: `Somebody comes down the ladder in a hurry, and lands on the third rung with both feet. It doesn't move. You mended it, the last evening that nothing was wrong.`,
    get evening() { return isAlive("elias") ? { who: ["elias"], text: `"Nobody shouted for you, that quiet evening," says Elias. "I'd told them not to. I can't tell them that tonight."` }
      : { who: ["amara"], text: `"I was going to shout for you, that quiet evening," says Amara. "Then I saw where you were, love, so I did it myself. I can't do this one myself."` }; } } },
  // Elias tells you about the hatch that he shut there, so he has read what you put in the box about it.
  box: { who: ["elias"], at: ["aftermath_seal"], place: "last", value: () => state.flags.departure_truth || "", lines: { // boarding_stories
    plural: `Elias: It's in the log that there was still a line. You put it in, and I put my initials to it. It doesn't mention the hatch.`,
    records: `Elias: The log says that it was sudden. You wrote that. It doesn't mention the hatch.`,
    living_only: `Elias: You left that box in the log empty. So every midnight it asks me why we went without them, and I press LATER. It was me who shut the hatch.` } },
  parcel: { at: ["order_out", "turn_cost", "turn_over", "aboard_day"], place: lateAt, value: () => placeLater() && "kept", lines: { get kept() { return placeLater(); } } }, // place_back: src/scenes-100.js
  hull: { at: ["order_out", "turn_over", "aboard_day"], place: lateAt, value: () => state.flags.outside_weld || "", lines: { // outside_hull
    nine: { who: ["mira"], text: `Mira has her ear against the wall, where the nine new plates are. "It's stopped ticking," she says. "You did them all. I keep coming back to listen to nothing."` },
    four: { who: ["mira"], text: `"One of your four scrap plates has begun to hum," says Mira. "It's the green one. I've told it that it's doing well. It's the other five that I don't talk to."` },
    lockers: { who: ["tomas"], text: `Tomas has a tin with a cartoon fish on it. "That's the last of the forty," he says. "You brought those in, and two plates, when it might have been nine. I think of that when it ticks. It's very good fish."` } } },
  leave: { at: ["order_out", "turn_cost", "aboard_day"], place: lateAt, value: () => gaveOther("guess") ? "guess" : gaveOther("nearest") ? "nearest" : state.flags.leave_to || "", lines: { // ship_asks
    small: `Ship: I'VE PUT THE KETTLE ON. KETTLES ARE ON THE LIST OF SMALL THINGS. THE GALLEY DOOR IS SHUT, AND DOORS AREN'T. MAY I?\n\nYou type yes.`,
    all: { who: ["elias"], text: `A hatch swings shut down the passage, with nobody near it.\n\nShip: THERE WAS A DRAFT. I COUNTED FIRST.\n\n"Doors too, you told it," says Elias. He has his boots on. He sleeps in them.` },
    ask: { who: ["elias"], text: `Ship: MAY I TURN THE HEATER DOWN BY ONE?\n\n"Yes," says Elias, without looking round. You told it to keep asking, so he has a chair by the panel. He's had it re-covered.` },
    guess: { who: ["mira"], text: `Ship: I GUESSED THAT SOMEBODY WAS COLD. I'VE PUT A HEATER ON.\n\n"Two people were," says Mira. "That's thirteen that it's guessed right. I said that I'd stop telling it."` },
    nearest: `Ship: MAY I OPEN A VENT?\n\n"Mmf," says somebody, with their mouth full. They were nearest.\n\nShip: THANK YOU. THAT'S ONE YES.` } },
  sock: { at: ["aboard_birthday"], place: "last", value: () => state.flags.aboard_alarm || "", lines: { // aboard_alarm
    laugh: `Somebody has set the alarm off by mistake, with a streamer. So that's what there is for music: all of you, laughing at a sock.`,
    keep: `"Forty-four seconds," says somebody. That's how long it took them all to get in here, when they heard your boots. It's going up on the wall in the spine, with the others.`,
    chair: `Whoever has the chair by the alarm tonight has left it, for you. They've brought the saucepan in with them, and the spoon, to be on the safe side.`,
    sock: `They've borrowed the socks from over the kettle, and strung them up like flags. There are nine of them by now. The first one's a bit brown.`,
    hands: `Your hands have started to shake again. You hold them up, and then they all hold up theirs. It's the politest robbery that there has ever been.` } },
  order: { who: ["elias"], at: ["sun_payoff", "final_choice"], place: "last", lines: { // aftermath_seal
    get asked() { return state.flags.order_by ? `"That one's been answered," says Elias, next to you. It takes you a moment. He means his question.` : `"Still standing," says Elias, next to you. It takes you a moment. He means the question.`; }, // reply_ready, src/scenes-118.js
    four: `"I've written them down," says Elias, next to you. It takes you a moment. He means the four. "You asked. So now there are two of us who know."`, // four and wheel: SUN-TALK-AGAIN-02
    wheel: `Elias isn't checking anything. "It doesn't go any further," he says, next to you. "I've had a second opinion."`,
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
    green: `"You asked me what I'd like to see," says Lena. She has turned the intercom down. "It's outside, and it's green. So I'd like there to be an outside. That's all I'll say."`, // green and signs: SUN-TALK-AGAIN-02
    signs: `Lena holds one hand out flat, where only you can see it. It's steady. "You said that you'd look," she says. "So look, and then do this."`,
    moved: `"I told you how long I've got, and you had somewhere to be," says Lena. She has turned the intercom down. "I didn't mind. But look up while you do this one."` } },
  hello: { who: ["jiro"], at: ["act3_reckoning_cut"], place: "last", lines: { // act3_reckoning_pattern
    lights: `"Somebody blinked the lights," says Jiro. "Four, a pause, four more. I'd been sending that for nineteen days, and I hadn't worked out what to do if it came back."`,
    // Not where he has been told: he held a page up to the window before the torch was lit (trouble_page), or he had an answer or a hose through the wall, or Mira asked him for his heading (other-orders.js).
    get going() { return state.flags.blister_trouble === "page" && state.flags.blister_end || ["tapped", "air"].includes(state.flags.blister_end) || gaveOther("askhim") ? `"I'd worked out that nobody was coming," says Jiro. "I'd checked it twice. So I was wrong by one ship."` : `"Nobody signalled," says Jiro. "I heard cutting. I had it in the log as debris, and then the debris asked me to stand back."`; } } },
  trays: { who: ["tomas"], at: ["tomas_break"], place: "last", lines: { // act2_tether_dock
    rows: `"You let me show you every row, the day I came aboard," he says. "Nobody hurried me. That's why it's you I've come to with this."`, // rows and soil: SUN-TALK-AGAIN-02
    soil: `"You had your hands in the soil before you'd said a word to me," he says. "That's why it's you I've come to with this."`,
    thank: `"You thanked me before you'd counted a single tray," he says. "That's why it's you I've come to with this."`,
    count: `"You stopped and counted, the day I came aboard," he says. "I've thought about that more than you'd suppose. That's why it's you I've come to with this."`,
    medbay: `"The day I came aboard, you sent me to lie down, and never mind the trays," he says. "I could do with somebody saying that to me again, and it's always me who's meant to say it."` } },
  // SUN-WEAKEST-TEN-01: whoever had asked Tomas if you'd come for them has heard what you told him.
  hatch: { who: ["tomas"], at: ["spine_late", "offshift_open", "sun_payoff", "final_choice"], value: () => state.flags.tomas_asker && state.flags.tomas ? `${state.flags.tomas_asker}_${state.flags.tomas}` : "", lines: { // tomas_break
    sela_living: { who: ["sela"], text: `"Brother Tomas told me that you would come for me," says Sela. "I asked how he knew. He said that he had gone and asked you." She thinks about it. "I had not known that one could."` },
    sela_future: { who: ["sela"], text: `"Brother Tomas came back," says Sela. "He had told me something about you that was not true, and he was sorry." She does up your top button. "It is all right. I would still open it for you."` },
    sela_hold: { who: ["sela"], text: `"Brother Tomas says that you would come for me," says Sela. "He says it every evening now. He looks at the wall while he is saying it."` },
    vess_living: { who: ["vess"], text: `"Tomas says that if I was behind a hatch, you'd come," says Vess. Half a beat. "I've logged it. It's got a page to itself."` },
    vess_future: { who: ["vess"], text: `"Tomas came and took something back," says Vess. "About hatches. About you." Half a beat. "It's all right. I had six years of nobody coming. I know how it's done."` },
    vess_hold: { who: ["vess"], text: `"Tomas says that you'd come for me," says Vess. "He's got a voice for things that are true, and that wasn't it." Half a beat. "I haven't told him that I can tell."` },
    amara_living: { who: ["amara"], text: `"I hear that you'd come for me, love," says Amara. "Tomas is telling people as if he'd won it in a raffle."` },
    amara_future: { who: ["amara"], text: `"So it'd be the vault," says Amara. "Tomas came and told me. I'd sooner know, Commander." She's very nice about it.` },
    amara_hold: { who: ["amara"], text: `"Poor Tomas," says Amara. "He swears blind that you'd come for me, love, and his ears go red every time. What did you say to the man?"` },
    jiro_living: { who: ["jiro"], text: `"Tomas says that you'd come for me," says Jiro. "You did it once. I hadn't liked to put down that it was a habit."` },
    jiro_future: { who: ["jiro"], text: `"Tomas tells me that next time it would be the vault," says Jiro. "So that's one rescue. I'd put 'one or more.'" He corrects it, in ink.` },
    jiro_hold: { who: ["jiro"], text: `"I asked Tomas if you'd come for me," says Jiro. "He said yes in under a second. When he means it, he takes four."` },
    mira_living: { who: ["mira"], text: `"Tomas says that you'd open the hatch for me," says Mira. "I asked him for a figure, and he said 'always.' That isn't a figure." She has written it down, all the same.` },
    mira_future: { who: ["mira"], text: `"Tomas has corrected himself," says Mira. "It's the vault, and then us. I don't mind. I like to know the order." She has dropped the same screw twice.` },
    mira_hold: { who: ["mira"], text: `"Tomas gives me the same answer every time, about you and the hatch," says Mira. "In the same words. That's what a recording does."` } } },
  names: { at: ["act3_crisis_declare", "offshift_open", "sun_payoff"], place: "last", lines: { // quiet_tomas; "kept" and "told" since SUN-WEAKEST-TEN-02
    get kept() { return state.dead.includes(state.flags.names_who) ? `` : { who: ["tomas"], text: `Tomas has come to stand next to you. "They're sleeping again," he says, very quietly. "Whoever it was. I thought that you'd like to know."` }; },
    get told() { return NAMES_TOLD[state.flags.names_who] || NAMES_TOLD.elias; },
    heard: { who: ["tomas"], text: `"Rourke used to whistle in the docking tube," says Tomas, next to you, quite quietly. "It drove everyone mad. You said that I could bring you things like that when the numbers got loud."` },
    silence: { who: ["tomas"], text: `Tomas has come to stand next to you. He doesn't say anything. He told you once that you were good at that.` } } },
  tomato: { who: ["amara"], at: ["offshift_open", "sun_payoff", "final_choice"], place: "last", when: () => state.flags.said_tomato !== "keep" || !bayBare(), lines: { // quiet_amara, SUN-WEAKEST-TEN-02
    keep: `There's a tomato. It's about as big as a marble. Amara has cut it up with a scalpel, so that everybody gets a piece, and nobody says a word until it's gone.`,
    pull: `"I dreamed about that tomato," says Amara. "It was only middling, love. I thought that you'd like to know you were right."` } },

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
  clinic: { at: ["course_men", "course_open", "corridor"], value: () => state.flags.room_surgery || "", lines: { // room_surgery
    taught: { who: ["lena", "mira"], text: `Mira shows you four stitches in the thumb of a glove. They're exactly the same length. "You had us all taught to do it," she says. "I did the glove first. Lena says that I can do a person next."` },
    hers: { who: ["lena"], text: `"Wash your hands," says Lena. You were only going past. "You gave me that room, and you said that nobody comes in who hasn't washed. So I've started with the corridor."` },
    kept: `The key to the operating room is still in your pocket, where you put it. You find it whenever you're looking for something else.` } },
  suits: { at: ["course_men", "course_open", "corridor"], value: () => state.flags.room_suits || "", lines: { // room_suits
    names: { who: ["amara"], text: `"Mr. Okafor has done the late watch," says Amara, going by in a suit that isn't hers. You left the names on them, so people answer to them now. "He's worn out, love. He'd like a biscuit."` },
    ours: { who: ["sela"], text: `Sela has the old names out of the drawer, the ones that you had taken off the suits. She has laid them in rows. "I am only learning them," she says. "You may have the drawer back on Thursday."` } } },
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
  rope: { at: ["course_open", "corridor"], value: () => { const who = ["mira", "elias", "sela"].find(key => state.flags[`tether_hand_${key}`]); return who ? who + ({ held: "_held", let: "_let" }[state.flags.said_winch] || "") : ""; }, lines: { // act2_tether_hand_<who>; without an ending, a save from before SUN-WEAKEST-TEN-01
    mira: { who: ["mira"], text: `"I've measured that tether since," says Mira. "It was good for four more kilos than I put on it. I didn't have that figure on the way over."` },
    elias: { who: ["elias", "tomas"], text: `Tomas is handing out cups, and the first one always goes to Elias.\n\nTomas: He came out on a rope for me.` },
    sela: { who: ["sela"], text: `Sela has kept the glove that she wore on the tether. There's a line burned across the palm. "It is not a relic," she says. "I have kept the other one as well."` },
    mira_held: { who: ["mira"], text: `"I've been back to the winch," says Mira. "Two bolts out of four. I told you to let go, and you didn't, and it worked." She isn't pleased. "I've had to write down that it worked."` },
    mira_let: { who: ["mira"], text: `"I've been back to the winch," says Mira. "The other bolts would have held. I told you to let go of it, and I was wrong." She holds the torch a bit tighter. "You could have argued."` },
    elias_held: { who: ["elias", "tomas"], text: `Tomas is handing out cups, and the first two always go to Elias and to you.\n\nTomas: One of you came out on a rope for me, and the other one wouldn't let go of it.` },
    elias_let: { who: ["elias", "tomas"], text: `Tomas is handing out cups, and the first one always goes to Elias.\n\nTomas: He brought me in by hand. He says that he told you to let go. He's said it to me twice, and I hadn't asked.` },
    sela_held: { who: ["sela"], text: `Sela has hung two gloves on one hook. One is hers, from the tether. The other is yours, from the winch, with the same line burned across the palm. "They are a pair now," she says.` },
    sela_let: { who: ["sela"], text: `Sela has kept the gloves that she wore on the tether. They're both burned through. "We would have burned one each, if you had held on," she says. "I have only been thinking about it."` } } },
  charts: { who: ["jiro"], at: ["vess_signal", "corridor"], lines: { // act3_reckoning_cut
    fed: { who: ["amara", "jiro"], text: `"We're on day six," says Amara, going by with a bowl. Jiro is behind her, with a sheet of paper. "He gets one day to a bowl. It was your idea, love."` }, // fed and dayone: SUN-TALK-AGAIN-02
    dayone: `"You've had days one to nineteen," says Jiro. "I've begun on what came after. You're in it." He looks at the top sheet. "It's much harder to plot."`,
    charts: `Jiro holds out the end of a chart for somebody to take, and then he sees that it's you. "Good," he says. "You keep your thumbs off the ink."`,
    tomas: { who: ["tomas"], text: `"I told you I'd be civil to Jiro by that first briefing," says Tomas. "Well, I was. Now I save things up to tell him at supper, and most days I'm at his door before then."` },
    hour: `"You gave me one hour, and in one hour you were there," says Jiro. "I've another chart, if you've got another hour. This one doesn't lead anywhere. I just like it."` } },
  brief: { who: ["jiro"], at: ["list_lines", "corridor"], lines: { // act3_reckoning_briefing
    amara: { who: ["amara"], text: `"You came down after me, the day that Jiro gave us his date," says Amara. "I'd written it on my hand. It's washed off since. It hasn't gone anywhere, love, but it's off my hand."` },
    would: `"You asked me what I'd do," says Jiro. "I've thought about it a good deal since. It's still the same answer. I only wanted to be sure that I hadn't said it because you'd asked nicely."`, // would and ten: SUN-TALK-AGAIN-02
    ten: `"Ten," says Jiro, when he passes you. It isn't a greeting. "Ten," you tell him. "Good," he says.`,
    rest: `"You ordered me to rest, the day I came back," says Jiro. "I've had forty-four hours of it since. I keep a running total, in case you ask."`,
    down: `Jiro has chalked two words on the wall by the chart table, one above the other. SURFACE. UNDER. There's a figure next to the first one. "You asked about the second," he says. "I've left room."` } },
  june: { who: ["jiro"], at: ["corridor"], lines: { // observation_nightshift; "looked" and "kept" since SUN-WEAKEST-TEN-02
    looked: `"I was angry with the one on my left for nine days," says Jiro. "I've stopped. It's a very good burn. I'd have liked to say so at the time."`,
    kept: `Jiro has a book with a rubber band round it on the end of his shelf. "It's seven people," he says. "It stays seven, as long as nobody opens it."`,
    ask: `"You asked me whose file it was, and I said not tonight," says Jiro. "I've looked since. There's no name in the header, and there's none under it. It took me four nights to be able to tell you that."`,
    lie: `"I told you about the June file, and you let it lie," says Jiro. "So have I. I haven't thrown it away, either."` } },
  bolts: { who: ["tomas"], at: ["corridor"], lines: { // hold_bolts
    sign: `"You asked if I'd sign for those bolts again," says Tomas. "I thought about it the whole of last night, and I would. I'd just like you to know that I looked at my boots first."`,
    nothing: `Tomas has been down to do the vault bolts again. He holds the wrench out to you, handle first, and you do one. It doesn't need it.` } },
  vess: { who: ["vess"], at: ["corridor", "posts"], lines: { // vess_boarding
    ship: `Vess has swept the relay bay, and folded her blanket in four. "You asked to see my ship, and I wasn't ready," she says. "I'm ready now. You can ask any time."`,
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
  meal: { who: ["tomas"], at: ["corridor"], lines: { // warmth_meal; "sat" and "watch" since SUN-WEAKEST-TEN-01
    get sat() { const who = state.flags.meal_watch || "elias"; return { who: [who], text: `"I took the second pot up to ${crewFirstName(who)}, that night," says Tomas. "It was eaten standing up, and the bowl came back washed. I'd sooner have had the company."` }; },
    get watch() { const who = state.flags.meal_watch || "elias"; return { who: [who], text: `"You ought to have seen it, the night you took the watch," says Tomas. "${crewFirstName(who)} sat down. Right down, with both elbows on the table, and had three helpings. But then you couldn't have."` }; },
    second: `"I counted up the seconds, from that first green supper," says Tomas. "You were one of them. It's the only vote we've held aboard that went all one way."`,
    go: `Your bowl from that first green supper is back on its shelf. You don't remember returning it. "I went and fetched it," says Tomas. "That's half of what I asked for."` } },
  joke: { who: ["vess"], at: ["corridor"], lines: { // warmth_laughter
    listened: `"You were round the corner, the other night," says Vess. "I heard the deck. You left before the third one." Half a beat. "You didn't miss much."`,
    joined: `"You laughed, the second time through," says Vess. "I've got it in the log, with the time." Half a beat. "I'm working on another one."`,
    moved: `"Somebody came as far as the bend, the other night, and went away again," says Vess. "If that was you, it wasn't a private joke. It wasn't a good one, either."` } },
  track: { at: ["corridor"], lines: { // warmth_music; "on" and "off" since SUN-WEAKEST-TEN-01
    on: { who: ["elias"], text: `Elias has a chair next to the little speaker in the berth row. "If that's on, somebody has to listen for the rest," he says. One of his feet is moving.` },
    off: { who: ["elias"], text: `The little speaker in the berth row goes off at ten, and it's Elias who turns it off. Lately he has been waiting for the end of the song.` },
    stay: { who: ["vess"], text: `There's a crate next to the little speaker in the berth row now, with a blanket folded on it. "It's for whoever stays," says Vess. "There was one, so there might be two."` },
    go: { who: ["vess"], text: `The little speaker in the berth row has been turned to face the corridor. "People keep going past," says Vess. "Now they get some of it anyway."` } } },
  bunk: { who: ["vess"], at: ["corridor"], value: () => state.flags.vess_bunk || "", lines: { // vess_bunk
    granted: `Vess asks if she may have a second blanket. You say that she may. "Confirmed," she says. She already has it under her arm.`,
    carried: `There's a strip of tape on the frame of berth fourteen. VESS, it says. Under that, in smaller letters, it says ONE TRIP.`,
    captain: `"Captain on deck," says somebody, as Vess comes along the berth row in her socks. She stops. "At ease," she tells them. She's pleased about it for the rest of the day.` } },
  lamp: { who: ["vess"], at: ["corridor"], lines: { // vess_bunk_night
    lamp: `Somebody has offered to mend the lamp over berth fourteen. "Negative," says Vess. "It isn't a fault. It's an address."`,
    number: `"You gave me a number that wasn't yours to give," says Vess. "I've been using it. It works, as long as I don't check."` } },
  cup: { who: ["elias"], at: ["corridor", "offshift_open", "sun_payoff"], lines: { // bond_elias, SUN-WEAKEST-TEN-02
    drank: `Elias is sitting down. It's the middle of his watch, and he has a cup in front of him. "Twenty minutes," he says. "It's on the rota. I put it on the rota."`,
    duty: `There's still a cup on the end of the table in the common area, with a saucer over it. "It keeps," says Elias, when he sees you looking at it. "I've checked."` } },
  check: { who: ["jiro"], at: ["corridor", "offshift_open", "sun_payoff"], lines: { // bond_jiro, SUN-WEAKEST-TEN-02
    checked: `There's a second pencil in navigation now, sharpened, next to the second stool. "That's for whoever checks," says Jiro. He has left four pages out.`,
    argued: `Jiro stops you in the corridor with a page in his hand. "I've been over that star again," he says. "It's where I said it was." He waits. "You could say that it isn't. If you liked."`,
    trusted: `Jiro has given you the same fix twice today. There was a mistake in the second one, and it wasn't a small one. He waited a bit, to see if you'd say so.` } },
  open: { who: ["elias"], at: ["sun_payoff", "final_choice", "corridor"], place: "last", lines: { // pair_shield_cold, SUN-WEAKEST-TEN-02
    in: `Elias's hatch is open again tonight. There are two chairs at the table now. The kit's shut, and he's in one of them, and he has left the other one pulled out.`,
    past: `Elias's hatch is shut when you go by. It has been shut every night since the one when it wasn't.` } },
  // The old rules (prom_direct_break, SUN-WEAKEST-TEN-02), read from the promise that they broke.
  half: { at: ["corridor", "offshift_open", "sun_payoff"], value: () => state.promises.mira === "broken" ? notOnTheList()[0] || "" : "", lines: {
    sela: { who: ["sela"], text: `The rules give Sela half a supper. By the time that her plate has gone round the table to her, there's a whole one on it. Nobody has said anything. The book hasn't noticed.` },
    vess: { who: ["vess"], text: `The rules give Vess half a supper. Tonight there was a spoonful from everybody else's next to it. "Supply, irregular," she says. "Source unknown." She has gone quite pink.` } } },
  work: { at: ["spine_late", "offshift_open"], lines: { // breath_racks, breath_trunks, breath_garden, breath_blacksleep, custody_thaw, custody_severed
    get carried() { return isAlive("sela") ? { who: ["sela"], text: `You find that you still know the number on the last cylinder. You say it over, once, under your breath. "I learned that one too," says Sela.` } : `You still know the name on the last cylinder. You say it over, once, under your breath, where the racks used to be. It was a good name for somebody.`; }, // SUN-WEAKEST-TEN-02
    get counted() { return isAlive("sela") ? { who: ["sela"], text: `Sela gives you a card with a number on it. It's off the last cylinder. "You had gone by then," she says. "I thought that you would want to have it."` } : `There's a name on the wall outside the vault, in pencil, quite low down. Somebody has written it very small. It's off the last cylinder. You'd gone by then.`; },
    pulled: { who: ["lena"], text: `The exposure log from the trunks is pinned up outside the medbay. "I've had every one of them back twice," says Lena. "I could, because it was written down."` },
    sealed: { who: ["lena"], text: `Somebody in the corridor is coughing. "Were you in the trunks?" says Lena. "How long?" There's no log of who went in, so she has been asking everyone. It has taken her all day.` },
    crates: { who: ["amara"], text: `A cup has turned up on your shelf, full of dirt. There's nothing to see in it yet. "Water it, love," says Amara. "You carried it."` },
    alone: { who: ["amara"], text: `"I took out the last of the old ones by myself," says Amara. "I'd have liked somebody on the other end of the crate. I'm over it, love. I'm telling you for the next time."` },
    bones: { who: ["lena"], text: `"Scaphoid," says Lena, as she goes by. She waits. "Lunate," you say. "Good," says Lena.` },
    terms: { who: ["lena"], text: `"I did drift, the night I put them all under," says Lena. "Four minutes. There was nobody there to hit me. It's in the notes."` },
    water: { who: ["sela"], text: `The two trays that got the meltwater have come up before any of the others. Sela has stopped to look at them. "They were thirsty," she says.` },
    bucket: { who: ["sela"], text: `There's a bucket by the vault hatch, full to the top, with a lid on. Sela hasn't decided where it should go. Everybody walks round it.` },
    stayed: { who: ["tomas"], text: `There's a towel hung up by the vault hatch, washed, and folded over twice. "I thought I'd leave it," says Tomas. "I hope that nobody needs it."` },
    get beds() { return nearlyAlone() ? { who: ["amara"], text: `One bed in the growing bay has come up before any of the others. "We both know what it was watered with, love," says Amara. "You'll eat it all the same."` } : { who: ["amara"], text: `One bed in the growing bay has come up before any of the others. Amara hasn't told anybody what it was watered with. "I'll tell them when they've eaten it, love," she says.` }; },
    signed: { who: ["lena"], text: `Lena has the book open on her knee. She has gone back to the page with the two names on it. "It doesn't look any better," she says. "It looks like less of a mistake, though. With two."` },
    drained: `There's a white line on the deck outside the vault, where the water ran away and dried. People step over it. Nobody has said that they should.`,
    hand: { who: ["mira"], text: `Mira puts two fingers on the back of your hand as she goes past, and waits, and takes them away. "I'm checking it against a known source," she says.` },
    medical: { who: ["mira"], text: `"Medical says that the hand won't come back," says Mira. "It's in the log, with the time. I've started picking up hot cups with the other one."` } } },

  // ── SUN-THIN-SHIP-01: nobody asked you these. The stores are nearly empty, or the hull is nearly gone, and the people living in it say so.
  // Read from the ship itself, so they write no flag of their own. Nobody gives a figure that the screen doesn't show. ──
  chart: { who: ["lena"], at: ["corridor", "offshift_open"], value: () => ({ true: "both", unknown: "unsaid", false: "never" })[String(state.flags.pregnancy_risk)] || "", lines: { // pregnancy_check
    both: `There's a drawer in medbay with no label on it. "That's for anybody who's pregnant," says Lena, and she shuts it with her knee. "Whether they want to be or not. Nobody has needed it yet. If anybody does, they'll tell you themselves, or they won't."`,
    unsaid: `"I'm not asking," says Lena, in the corridor. "I'm only saying that I keep the hatch open until ten. I kept it open until ten yesterday as well."`,
    get never() { const who = chartWho(); return who && !closeCold(who) && !(state.flags.quarrel && !state.flags.mend) ? { who: [who], text: `${crewFirstName(who)} has started to leave you the warm side of the bed. She hasn't said why, and you haven't asked.` } : ""; } } },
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
    zero: `Every door behind you is shut. Elias opens the next one, lets you through, and shuts it again. "One at a time from now on," he says. "If we lose a section, we lose one."` } },

  // ── SUN-FREE-TIME-RETURNS-01: the hours that you spend with one of them. ──
  outer: { at: ["corridor", "lull", "offshift_open", "reply_ready", "sun_payoff", "final_choice"], when: () => hangTold(outsideCompanion()), value: () => hangPair(outsideCompanion(), state.flags.said_outside), lines: { // outside_dark
    lena_talk: { who: ["lena"], text: `"You gave me the time, out there in the dark," says Lena. "Twenty-two forty. I've been asleep by then every night since. It's disgusting. I feel marvelous."` },
    lena_hush: { who: ["lena"], text: `"You didn't say one word to me in the dark, outside," says Lena. "I'd been braced for it. It's the nicest thing that you've ever prescribed."` },
    elias_talk: { who: ["elias"], text: `"You wanted ten more minutes, outside," says Elias. "I said nine. I've done the air again. It was ten. I owe you one."` },
    elias_hush: { who: ["elias"], text: `"You didn't answer me, out there in the dark," says Elias. "Good. I don't say that kind of thing twice. I said it because you'd leave it alone."` },
    mira_talk: { who: ["mira"], text: `"You asked me what she sounds like, from outside," says Mira. She means the ship. "I told you not to put it in the log. I've put it in the log. It's one line. It hasn't got a number in it."` },
    mira_hush: { who: ["mira"], text: `Mira raps twice on the nearest pipe, and waits. You rap twice as well. "You didn't talk either, when the lamp went out outside," she says. "I'm checking that it still works."` },
    tomas_talk: { who: ["tomas"], text: `"You told me that there'd been somebody behind that light," says Tomas. "So I leave a lamp on in the galley now, all night. I don't know who it's for. I never knew who yours was for, either."` },
    tomas_hush: { who: ["tomas"], text: `"You heard me say good night to a light, outside, and you never laughed," says Tomas. "I say it at your hatch now, on my way past. I thought that I'd better own up."` },
    amara_talk: { who: ["amara"], text: `Amara hands you a pot, and the brush. "Something had to go first, you told me, hanging out there over nothing," she says. "Well, love. It's your turn."` },
    amara_hush: { who: ["amara"], text: `"You held my hand out there, and you never said a thing about it," says Amara. "I'm telling it that it was you who was frightened, love. I thought you'd want to know."` },
    jiro_talk: { who: ["jiro"], text: `"You told me that I wasn't wrong, about day twelve," says Jiro. "I've taken it off the list of errors. I've had to start another list. It has one thing on it."` },
    jiro_hush: { who: ["jiro"], text: `"You let me report to the star, outside," says Jiro. "I've done it since, from the window. I put 'two aboard' again. There was only me. I hope that's all right."` },
    sela_talk: { who: ["sela"], text: `"You asked me which star was mine," says Sela. "I have found it again, through the small window by the stores. I told it that somebody had asked."` },
    sela_hush: { who: ["sela"], text: `"You watched me cover a star with my thumb, outside, and you did not ask me why," says Sela. "I was seeing if I could put it back. I have been doing it with lamps."` },
    vess_talk: { who: ["vess"], text: `"You told me to sing, out there," says Vess. "I've remembered the second verse." She sings it. It's about freight. Half a beat. "There's a third."` },
    vess_hush: { who: ["vess"], text: `"I did a radio check, outside, and you said that you read me," says Vess. "That was the whole message." Half a beat. "I've had longer ones. They weren't as good."` } } },
  dawn: { who: ["vess"], at: ["corridor", "lull", "offshift_open", "reply_ready", "sun_payoff", "final_choice"], when: () => hangTold("vess"), lines: { // dawn_hatch
    box: `"You opened my complaints box, on Dawnbreak," says Vess. "I'd answered every one of those. I'd never had anybody read the answers." Half a beat. "I've got some more, if you've time."`,
    door: `"You asked me about the door, on Dawnbreak," says Vess. "I'd gone past it fast, so that you wouldn't." Half a beat. "Go on being nosy. I don't always know how to bring things up."`,
    left: `"You left the box and the door alone, on Dawnbreak," says Vess. "You never asked me what they were." Half a beat. "It was complaints, in the box. I'm still working up to the door."` } },
  seat: { at: ["corridor", "act2_spine_next", "course_open", "course_men", "lull", "offshift_open", "reply_ready", "sun_payoff"], when: () => hangTold(tugCompanion()), value: () => hangPair(tugCompanion(), state.flags.said_seat), lines: { // tug_cabin
    elias_air: { who: ["elias"], text: `"You gave that tree your own air first, on the tug," says Elias. "I had my eye on your gauge. It cost you six minutes. I'd have stopped you at ten."` },
    elias_read: { who: ["elias"], text: `"You read their message before you touched anything, on the tug," says Elias. "I'd have done that. You don't move a thing until you know why it's there."` },
    mira_air: { who: ["mira"], text: `"You held your breath, and you moved that tree onto your own line," says Mira. "It took you nineteen seconds. I'd have done it in eight. I wouldn't have thought of doing it first."` },
    mira_read: { who: ["mira"], text: `"You read their message before you saw to the tree," says Mira. "There were four hours left in its line. I'd looked. You didn't ask. I'd have told you, if you had."` },
    lena_air: { who: ["lena"], text: `"You gave that tree your own air before you'd read a word," says Lena. "That's how it's done. You see to whatever's still breathing. I've known doctors who never got that far."` },
    lena_read: { who: ["lena"], text: `"You read what those two were sending, before you saw to the tree," says Lena. "I nearly shouted at you. Then I thought, no. They'd waited long enough for somebody to listen."` },
    amara_air: { who: ["amara"], text: `"You put that tree on your own air before you'd read a word, on the tug," says Amara. "I'd been getting ready to fight you for it, love. I'd nothing to do with my hands after."` },
    amara_read: { who: ["amara"], text: `"You read out what those two were sending, on the tug," says Amara, "and I never heard a word of it, love. I was watching nine leaves. You'll have to tell me again what it said."` },
    sela_air: { who: ["sela"], text: `"You gave the tree your own air before you knew why they had," says Sela. "I have thought about it. I believe that it is the same reason. You only had less time to write it down."` },
    sela_read: { who: ["sela"], text: `"You read their words first, on the tug, and then you saw to the tree," says Sela. "I was glad. They had been saying them for a week. Nobody had let them finish."` } } },
  almost: { at: ["almost_late", "corridor", "course_open", "offshift_open"], when: () => state.flags.almost_end !== "friend" && hangTold(almostWith()), value: () => hangPair(almostWith(), state.flags.almost_did), lines: { // almost_lena, almost_mira, almost_amara, almost_sela
    lena_near: { who: ["lena"], text: `"You gave me your other wrist, the night of the splinter," says Lena. "A hundred and twelve. I've looked it up. You were sitting still. There's nothing in the book for it."` },
    lena_talk: { who: ["lena"], text: `"You asked me what my pulse was, the night of the splinter," says Lena. "I told you that it was confidential. It was a hundred and nineteen. Don't let it go to your head."` },
    lena_slow: { who: ["lena"], text: `"'Same dose next week,' you said," says Lena. "I've kept the form. I've kept the cups as well. I haven't washed them, and I'm a doctor."` },
    mira_near: { who: ["mira"], text: `"You asked me to leave that alarm for ten seconds," says Mira. "I did. It was a real one, and it was fine. I've gone over that board since, so that the next time there's longer."` },
    mira_talk: { who: ["mira"], text: `"You passed me the wrench, when that valve stuck," says Mira, "and you held the light for most of an hour. It hasn't stuck again. I keep checking. I'm a bit disappointed."` },
    mira_slow: { who: ["mira"], text: `It still says "Continued" on the back of Mira's hand, in your writing. "It was wearing off," she says. "I've gone over it in the good ink. I didn't want to lose my place."` },
    amara_near: { who: ["amara"], text: `"You sat there under the misters, and you wouldn't shift," says Amara. "Four seconds, I lasted, love. I've been practicing under the cold tap. I'm up to nine."` },
    amara_talk: { who: ["amara"], text: `"You asked me about that cow, love, with the water coming down on us," says Amara. "I never told you her name. It was Bernadette. I've been saving it."` },
    amara_slow: { who: ["amara"], text: `There's a thumbprint on the end of Amara's nose. It's yours, and it's a few days old. "I've been washing round it, love," she says. "It's evidence. You started that."` },
    sela_near: { who: ["sela"], text: `"You told me to be brave anyway, when the lights went white," says Sela. "I did the first part. I have gone over the rest of it since, by myself. It is shorter than I had thought."` },
    sela_talk: { who: ["sela"], text: `"You asked me who I had hoped it would be, under the steps," says Sela. "I gave you a long answer. The short one was 'you.' I thought of it on the way home."` },
    sela_slow: { who: ["sela"], text: `"You told me that the circle comes on again every evening," says Sela. "I went to see. It does. I lay on my own side, and I left room."` } } },
  weld: { who: ["mira"], at: ["reply_ready", "sun_payoff", "final_choice", "order_out"], place: atOrder, lines: { // offshift_mira
    two: `"Two of us know about the weld behind seventeen," says Mira. "You kept it off the log. I went to look at it an hour ago. I said that I was from both of us."`,
    log: `"You had me log that weld," says Mira. "I thought that people would shout. I've been asked if I'd like a hand with it, twice. I don't know what to do about that. I said yes."`,
    stay: `"You held the lamp, and I took eleven minutes over a panel," says Mira. "I've done six others since. Four minutes each. I timed them. I like the long one best."` } },
  // ── SUN-RETURNS-ROMANCE-01: how you were with her on the first night, said by her the next time that the two of you have an evening. ──
  console: { who: ["mira"], at: ["date_mira", "close_mira", ...LOVE_LATER], place: atOrder, when: () => loveMaySay("mira"), lines: { // romance_mira_1, mira_shower
    known: `"You told me that you didn't mind who knows," says Mira. "I'd said that they'd all know by breakfast. Everybody knew by ten past six. I was up, so I saw it go along the corridor."`,
    only: `"You held on to me that first night, and you didn't promise anything," says Mira. "So there's nothing there that can fail. I still check it. I can't seem to leave it alone."`,
    get shower() { return state.flags.said_steam === "known" ? `"You said it in the shower, that you didn't mind who knows," says Mira. "The pipes from there go past every bunk. Everybody knew before we were dry. I ought to have thought of that."`
      : `"You stood in the steam with me until it had gone," says Mira. "The water was four minutes. The steam was nine. I've never put that in the log. I only wanted to tell you that I'd counted."`; } } },
  soil: { who: ["amara"], at: ["date_amara", "close_amara", ...LOVE_LATER], place: atOrder, when: () => loveMaySay("amara"), lines: { // romance_amara_1
    bell: `"You stayed in that bed with me until the bell went, love," says Amara, "and I sent you out with your buttons done up wrong. I'd heard about it from everybody before noon. I said that I couldn't think who'd done it."`,
    once: `"You gave me the one kiss, and off you went before you were missed," says Amara. "I missed you, love. I'd say that you'd got as far as the second left."`,
    look: `"You stopped on, that first night, to have a look at my behind," says Amara. "I still go down to the far end by the long way, love. Half the time you're not even here."` } },
  wrist: { who: ["sela"], at: ["date_sela", "close_sela", ...LOVE_LATER], place: atOrder, when: () => loveMaySay("sela"), lines: { // romance_sela_1
    spoil: `"You promised me, that first night, that nobody would spoil it," says Sela. "I said that you could only remember it correctly. I go through it every morning, from the boots. It is still correct."`,
    held: `"You held out your wrist to me, that first night, and you did not say anything," says Sela. "I look for the circle when you pass me the bread. I know that I rubbed it away."`,
    look: `"You stayed to look at me, when I walked out to the next frame with nothing on," says Sela. "I have been past that frame since then in my coat. It was colder in the coat."` } },
  blister: { who: ["lena"], at: ["date_lena", "close_lena", ...LOVE_LATER], place: atOrder, when: () => loveMaySay("lena"), lines: { // romance_lena_sex, lena_shower
    time: `"You said that you'd find me some more time, up in the blister," says Lena. "I've had some since then. I can't prove that it was you, so you needn't look pleased."`,
    quiet: `"You never said a word, that night in the blister, and you didn't go," says Lena. "I'd an answer ready for everything that you might say. I've still got them. They're no use to anybody now."`,
    get shower() { return state.flags.said_rinse === "time" ? `"You picked the shower to tell me that you'd find me some more time," says Lena. "I'd water all over my face, so you never saw how I took it. I'd like it, please. That's how I took it."`
      : `"You found me a towel, that night in the blister, and you never said a word," says Lena. "It's a medbay towel. It's down as lost. I know exactly where it is, and I'm not giving it back."`; } } },
  enough: { at: [...LOVE_LATER, ...["mira", "amara", "sela", "lena"].flatMap(who => [`date_${who}`, `close_${who}`])], place: atOrder, when: () => loveMaySay(state.flags.said_enough), lines: { // pursuit_window: who would have had you back that night
    lena: { who: ["lena"], text: `"You went back to work, that night, when I'd have had you back," says Lena. "I told myself that it was healthy. I told myself until about four in the morning."` },
    mira: { who: ["mira"], text: `"You said that it was enough for one night, and you went back to work," says Mira. "I'd got a second hour planned. I've still got it. It doesn't go off."` },
    amara: { who: ["amara"], text: `"You'd an hour left, that night, love, and you went and gave it to your work," says Amara. "I'd the lamp turned down and all. The beans thought that it was for them."` },
    sela: { who: ["sela"], text: `"You had an hour left, that night, and you went back to work," says Sela. "I had not put my shirt on again yet. I waited for some time. Then I was cold, and I put it on."` } } },
  // What you said on the evening after the crisis. Vess has `plain`.
  evening: { at: ["aftermath_seal", ...LOVE_LATER], place: atOrder, when: () => hangTold({ quiet: "lena", told: "lena", one: "mira", spare: "mira", held: "amara", kept: "amara", why: "sela", apart: "sela" }[state.flags.close_end]),
    value: () => ["quiet", "told", "one", "spare", "held", "kept", "why", "apart"].includes(state.flags.close_end) ? state.flags.close_end : "", lines: { // close_lena_late and the others
    quiet: { who: ["lena"], text: `"You asked me what happened to the goat, and I was well for thirty-six minutes," says Lena. "I've remembered another one. It's got two goats in it. Keep an evening free."` },
    told: { who: ["lena"], text: `"You told me what time it was, and I've never been late with my pills since," says Lena. "I've never forgotten that I was ill, either. Next time, give me another ten minutes."` },
    one: { who: ["mira"], text: `"You said that you haven't got a spare for me either," says Mira. "I've drawn it. It's two pieces, leaning. It stands up as long as neither of them moves. So tell me before you move."` },
    spare: { who: ["mira"], text: `"You told me to build a spare, so I've said it out loud now, that I don't sleep," says Mira. "I slept for five hours last night. It's one night. I'm not drawing a line through one point."` },
    held: { who: ["amara"], text: `"You've brought me that key back every morning," says Amara. "You were late with it the once, love. I'd my good shirt on by then, and I was pretending to look for a bucket."` },
    kept: { who: ["amara"], text: `"You put the key back on me, love, and you said that it lives there," says Amara. "I slept like a stone. I woke up with the print of it on my chin."` },
    why: { who: ["sela"], text: `"You asked what I would have done for you, and I said that I would ask you why," says Sela. "This morning you wanted the salt, and I asked you why. You had a good reason. It took four seconds."` },
    apart: { who: ["sela"], text: `Your jacket is on the hook by the hatch. "You said that you would take it off when it was you," says Sela. "So I look at the hook first now. Then I know who it is that I am talking to."` } } },
  pot: { who: ["amara"], at: ["reply_ready", "sun_payoff", "final_choice", "order_out"], place: atOrder, lines: { // offshift_amara
    fault: `"You asked me to tell you that it wasn't your fault," says Amara. "I won't, love. But there'll be a kettle on tomorrow, same as ever, and you can come down and not be told."`,
    owe: `You had your breakfast with everybody this morning, sitting down. Amara put the bowl in front of you herself. "That's one off what you owe, love," she said.`,
    tea: `"You never said a word, that night, you only drank your tea," says Amara. "I've had people talk at me in that bay until morning, love, and that's the one that I think about."` } },
  plain: { who: ["vess"], at: ["aftermath_seal", ...LOVE_LATER], place: atOrder, when: () => hangTold("vess"), value: () => ["nothing", "small"].includes(state.flags.close_end) ? state.flags.close_end : "", lines: { // close_vess_late
    nothing: `"I've had nothing to report for a whole day," says Vess. "You told me that that's all it is." Half a beat. "I didn't log it. It took some doing."`,
    small: `"Left sock," says Vess, when she sees you. "Is there still a hole in it?" There is. "Received," she says. You told her one small thing, and she asks after it every day.` } },
  rota: { who: ["elias"], at: LOVE_LATER, place: atOrder, when: () => hangTold("elias"), value: () => state.flags.file_days || "", lines: { // file_watch
    work: `"You did your shift, when I had the ship, and then you did the next one on the list," says Elias. "I've still got the sheet. It's the only week when nobody was late."`,
    table: `"You sat with them until the plates were done, when I had the ship," says Elias. "All six days. I watched from the hatch. I've been trying it. I'm told that I hold my fork like a weapon."`,
    watch: `There are two scuffs on the deck by the rail, side by side. "That one's yours," says Elias. "You came up at 0300 and stood the watch with me. I've told them not to polish it."` } },
  ...HANG_ROWS // src/hang-back.js
};
// SUN-RETURNS-ROMANCE-01: on her own evening it's hers and nobody else's, and not if she has begun with something about this run already (LOVE_SAYS, src/love-again.js).
function loveMaySay(who) { const [, hers] = /^(?:date|close)_([a-z]+)$/.exec(state.scene) || []; return hangTold(who) && (!hers || hers === who && !loveEntry(state.scene)?.[2]); }
// order_out: while they wait for the key to turn, in front of the last thing that's said. Not by somebody who has a line there already, and not where they've just asked you something.
function atOrder(sceneId) { return sceneId === "order_out" ? "last" : ""; }
function orderHasRoom(id, raw) { return SMALL_ANSWERS[id].place === lateAt || state.flags.final !== "transmission" && !CREW_ORDER.some(who => smallLine(id).text.includes(`says ${crewFirstName(who)}`) && raw.includes(`says ${crewFirstName(who)}`)); }
// Somebody who is at odds with you doesn't chat about it. And whose hour it was, with what you did in it.
function hangTold(who) { return !!who && !isWary(who) && state.promises[who] !== "broken"; }
function hangPair(who, did) { return who && did ? `${who}_${did}` : ""; }
// A vote that you answered once and for all (hands_up), in a run where nobody comes back to it four days later (hands_after, src/shorter-run.js).
function votedOn() { const f = state.flags; return f.vote_how && !f.vote_end && sideWaits("vote") ? { live: f.vote, fight: "fight" }[f.vote_how] || "" : ""; }
const SMALL_FIRST = [["shelves", "supper"], ["plates", "doors"]];
// One more question is answered in the ending: `room`, in buildShipAfterText.
const SMALL_ENDINGS = { room: ["wrong", "same", "held", "ended", "stands", "named", "open", "closed", "enough", "asked"] };
// Who finds out that Tomas told you, and comes to say so (`names`).
const NAMES_TOLD = {
  elias: { who: ["elias"], text: `"I know that you were told," says Elias. He looks at the nearest door. "I'd have told you myself. In a year or so."` },
  lena: { who: ["lena"], text: `"So now you know that doctors ask," says Lena. She's rude to you all evening, and it seems to do her good.` },
  mira: { who: ["mira"], text: `"You've been told about the pump," says Mira. "I've looked it up. It doesn't count." She thinks about that. "I'm going on with it."` },
  amara: { who: ["amara"], text: `"So you were told," says Amara. "I'd never have said it to you, love. That's what I had him for." She isn't cross. She has gone back to being grand.` }
};
// Answers that one of the lines above reads together with a flag kept elsewhere.
const SMALL_KEPT = { winch: ["held", "let"], outside: ["talk", "hush"], seat: ["air", "read"], steam: ["known", "gone"], rinse: ["time", "towel"] };
const SMALL_IDS = Object.keys(SMALL_ANSWERS);
// Every flag and what it may hold, for src/engine-save.js and src/validate.js. Those with a `value` read a flag that is listed there already.
const SMALL_DOMAINS = Object.fromEntries([
  ...SMALL_IDS.filter(id => !SMALL_ANSWERS[id].value).map(id => [id, Object.keys(SMALL_ANSWERS[id].lines)]), ...Object.entries(SMALL_ENDINGS), ...Object.entries(SMALL_KEPT)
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
      !(sceneId === "act3_spine_next" && act3SpineSpent() + hisHours() < 1) && !(sceneId === "final_choice" && (flags.patch === "aborted" || flags.form));
    const due = room ? given.filter(id => smallAnswered.includes(id) && !said.includes(id) && smallDue(id, sceneId) && (sceneId !== "order_out" || orderHasRoom(id, raw))) : [];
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
  const put = SMALL_ANSWERS[flags.said_now].place, place = typeof put === "function" ? put(sceneId) : put;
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
    vault: opinionCrew().filter(trustsYou).length > 2 ? `You told them all at supper that you'd choose the vault. They still move up for you. It takes them a second longer.` : `Nobody moves up for you at supper anymore. There's plenty of room. You told them that you'd choose the vault, and they took you at your word.`
  }[state.flags.side] || {
    wrong: `You told the whole ship which of your orders had been wrong. Since then, when somebody has broken something, they come and stand in the same place to say so.`,
    same: `You told them that you'd give the same orders again. People still say it to each other at the end of a bad watch. Some of them mean it as a complaint.`,
    ended: `The benches in the common area went back into rows within the hour, after you read out the costs. One of them is still the wrong way round. People walk around it.`,
    named: `You'd ordered everybody not to talk about what the crisis cost. Then you named one thing yourself, at supper. People bring that one up quite often. It's the only one they've got.`,
    closed: `What people put up for the dead is still where the whole ship passes. Nothing has been added to it since you closed it, and nothing has been taken down.`,
    asked: `The odds are up on the wall of the common area, exactly as you gave them. Under them, in your writing, is what the last person you asked said that they still wanted. It has nothing to do with the planet.`
  }[state.flags.said_room] || "";
}
