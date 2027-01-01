// Sunsplitter — scenes-122.js
// SUN-REBUILD-SHIP-01 (L-073): what an opened room does when somebody is about to die, and in the crisis.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: clock_marrow, breath_bath, custody_bath
// SPINE: clock_marrow stands where act3_lethal_lena_sterile does. breath_bath and custody_bath are answers of breath_hub and
//   custody_hub, and go on to breath_after and custody_after as the others do.
// THE WAYS: roomsWay(call) gives a deadly order one more answer, from a room that this run has opened:
//   act3_lethal_lena_clock    the operating room     a graft of your marrow, with Lena awake to give the orders
//   act3_lethal_tomas_cost    the suit room          an hour of air for a twelve minute job (only when it's the annex)
//   act3_lethal_elias_order   the records room       a handle that isn't on the drawings; or else the suit room
//   act3_lethal_mira_board    the machine shop       a new gear for the remote drive
//   both crises               the baths              the air goes through the water, or the heat goes into it
// STATE WRITES: way_lena "surgery", way_tomas "suits", way_elias "archive" | "suits", way_mira "lathe"; breath_answer or
//   custody_answer "bath", with custody_roll; declared effects, trust and affinity. clock_marrow clears dying.lena.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each way needs the person it saves living. Everybody else is read from isAlive.
// IMAGE: REUSE medbay_dim_empty, room_baths (Manraj, 2027-01-01), corridor_variant_2 (people-free).
// CHRONOLOGY: with the scenes that they answer.
// ═════════════════════════════════════════════════════════════════

function roomsWay(call) {
  if (!roomsOn() || !isAlive(call)) return null;
  const ways = ({ lena: ["surgery"], tomas: ["suits"], elias: ["archive", "suits"], mira: ["lathe"] }[call] || []).filter(roomFixed);
  // SUN-REVIEW-GPT-STORY-01: with two of them open, the drawings' price can be too high when the suit's isn't.
  return (ways.length > 1 && state.integrity < 13 && state.supplies >= 3 ? ways[1] : ways[0]) || null;
}

// The line in the scene that asks. Text only.
function roomsWayLine(call) {
  const way = roomsWay(call);
  if (!way) return "";
  return {
    lena: { surgery: `\n\nLena: There's the surgery, and I know what you're going to say. It would have to be marrow. It takes a surgeon and a patient, and I'm both.` },
    tomas: { suits: `\n\nThe suit on the rack is one of the old ones. There's a row of better ones down the corridor, in glass.` },
    elias: {
      archive: `\n\nThe drawings that everybody uses don't show a handle on this side. Those aren't the drawings of this ship.`,
      suits: `\n\nThe station suit has nine minutes in it. There's a row of suits down the corridor with sixty.`
    },
    mira: { lathe: `\n\nMira: There's a machine shop. I could work the board from out here, if the remote had its gear.` }
  }[call][way] || "";
}

// The answer itself. `next` is where that scene's other answers go.
function roomsWayChoice(call, next) {
  const way = roomsWay(call), base = { next, flag: { ["way_" + call]: way }, alive: call };
  if (!way) return [];
  if (call === "lena") return [{ ...base, text: "Use the operating room. She can tell us what to do.", next: "clock_marrow", effects: { supplies: -5 }, requires: { supplies: { min: 5 } } }];
  if (call === "tomas") return [{ ...base, text: "Give him one of the good suits. It has an hour of air.", effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, reply: [
    { who: "tomas", text: state.flags.room_suits === "ours" ? `The only one that fits him is yours. He goes out as COMMANDER.\n\nTomas: Don't get used to it.`
      : `He reads the name on the front of the suit.\n\nTomas: Mr. Lindqvist. I'll have him back by supper.` },
    { who: "tomas", text: `It's twelve minutes' work, and he takes nineteen, to get it straight. Then he sits down with the helmet in his lap, and just breathes some of what's left.` }] }];
  if (call === "elias" && way === "archive") return [{ ...base, text: "Look at the old drawings. There may be a second handle.", effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, reply: [
    `It's on the last sheet, in pencil: a handle behind the paneling, on this side. It has a paper tag on it. IN CASE. The dog goes home with a noise like a dropped tray.`,
    { who: "elias", text: `Elias: Who signed for this?` },
    `Nobody did.` ] }];
  if (call === "elias") return [{ ...base, text: "Give him one of the good suits. It has an hour of air.", effects: { supplies: -3 }, requires: { supplies: { min: 3 } }, reply: [
    { who: "elias", text: `At nine minutes the old suit would have been finished. At ten he starts to hum. Nobody has ever heard Elias hum. It's a waltz.` },
    { who: "elias", text: `Elias: Pressure's flat. I can stop whenever you like.` },
    { who: "elias", text: `Nobody says anything, so he does the middle part again.` }] }];
  return [{ ...base, text: "Cut a gear for the remote. Nobody has to go in.", effects: { supplies: -4, integrity: -2 }, requires: { supplies: { min: 4 }, integrity: { min: 12 } }, reply: [
    { who: "mira", text: `Mira: It's got forty teeth, and there's one in the lathe already. He'd done thirty-one. It was always for this.` },
    { who: "mira", text: `She cuts the other nine. The pumps quiet down, with nobody in the bay at all.` }] }];
}

// What Remains, by way of livesWayRemains: how they came out of it. Text only.
const ROOMS_WAY_REMAINS = {
  lena: { surgery: ` You gave her some of your bone marrow, and it bought her some more time.` },
  tomas: { suits: ` He came back from the annex collar with forty-one minutes of air that he hadn't needed.` },
  elias: { archive: ` He came through Station B-four because somebody had once drawn a handle on a plan in pencil, in case.`, suits: ` He sat on the handle at Station B-four for fourteen minutes, and hummed.` },
  mira: { lathe: ` She finished another man's gear, nine teeth out of forty, and it kept her out of the bay.` }
};

// The baths in the crisis. Read by CRISIS_WAYS (src/scenes-101.js).
const ROOMS_CRISIS_WAY = {
  due: () => roomsOn() && roomFixed("baths"),
  breath: { line: () => isAlive("mira") ? `Mira: Air will go through water. The film won't. We've got rather a lot of water. It's got a beach on it.`
      : nearlyAlone() ? `The air's bad everywhere except in the baths. That's where you've ended up, without meaning to.`
      : `The air's bad everywhere except in the baths. Nobody noticed at first. They only noticed that everybody was in the baths.`,
    choice: { text: "Put all the ship's air through the baths.", next: "breath_bath", effects: { supplies: -4 }, lean: { living: 1 } } },
  custody: { line: () => isAlive("mira") ? `Mira: I'd like to point out that we own four hundred tons of cold water. I've been waiting for somebody else to say it.`
      : `Nobody has mentioned the baths. It's four hundred tons, and it's the coldest thing on the ship.`,
    choice: { text: "Run the vault's heat into the baths.", next: "custody_bath", effects: { integrity: -3, supplies: -2 }, lean: { living: 1 } } }
};

registerScenes({

  // PRE: act3_lethal_lena_clock, Lena living, the operating room open | WRITES: clears dying.lena; trust or affinity by choice
  // DEATH: none | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  clock_marrow: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => {
      if (!isAlive("lena")) return "act3_vault_face";
      delete state.dying.lena;
    },
    text: () => {
      if (!isAlive("lena")) return `Medical is empty. The watch continues.`;
      const hand = ["mira", "elias", "amara", "sela", "tomas", "jiro", "vess"].find(isAlive), two = visibleLivingCrewCount() === 2;
      let t = `Lena does it awake. There isn't another way, when she's the only one who knows how it goes. She has had a mirror put up over the table, so that she can see her own hip.

It's your marrow. You were the only match aboard. She read the result three times, and then she said, "Well, that's embarrassing." You've already been done. You're face down on the next table, with a hole in you, and it feels as though you've been kicked by a very small horse.

`;
      t += {
        mira: `Mira has the needle. "Down," says Lena. "Down. You'll feel it give, like a pie crust."

"I felt it give," says Mira. Her voice isn't level.

"Yes, so did I," says Lena. "That's right. That's just how it ought to sound. Go on."`,
        elias: `Elias has the needle, because his hands don't shake. "Down," says Lena. "Down. You'll feel it give, like a pie crust."

"It gave," says Elias. There's sweat running off his chin, and his hands might belong to somebody else.

"Yes, I was there," says Lena. "Go on."`,
        amara: `Amara has the needle. "Down," says Lena. "Down. You'll feel it give, like a pie crust."

"I've made a pie, thank you," says Amara. She's crying quite hard, and it doesn't get as far as her hands.

"Then you know when to stop," says Lena. "Go on."`
      }[hand] || (hand ? `${crewFirstName(hand)} has the needle. "Down," says Lena. "Down. You'll feel it give, like a pie crust. There. Did you feel that? I did. Go on."`
        : `She has the needle herself. She does it by the mirror, backward, with her left hand. She tells herself what she's doing as she does it, as if there were a student in the room.`);
      if (state.flags.room_surgery === "taught" && hand) t += `\n\n${two ? `${crewFirstName(hand)} has` : `They've all`} done this before, on a glove. It must have been a very good glove.`;
      else if (hand) t += `\n\nNobody has ever done this before, except for Lena, and she has only done it from the other end. She mentions it every few minutes, to ${two ? `be helpful` : `cheer them up`}.`;
      t += `\n\nIt takes two hours, and she talks all the way through. She only stops talking once. ${!hand ? `You look up at the mirror, and Lena is looking at you out of it.` : two ? `You both look up at the mirror, and Lena is looking at you out of it.` : `Everybody looks up at the mirror, and Lena is looking at them out of it.`} "I was swallowing," she says.

In the morning her trace is back under the red line. It isn't by much.

"It's by enough," says Lena. "I'm not cured. You've bought me some time. Don't spend it being tactful."`;
      return t;
    },
    get choices() { return [
      { text: "Stay on the other table until she's asleep.", next: "act3_vault_face", affinity: { lena: 7 },
        reply: [{ who: "lena", text: `"I'm part you now," says Lena, with her eyes shut. "I expect that I'll start giving orders." Her hand comes across the gap between the tables, and feels about, and finds yours. "That's only the drugs," she says. She doesn't take it back.` }] },
      { text: "Write it up for her. She'll want to check it.", next: "act3_vault_face", trust: { lena: 7 },
        reply: [{ who: "lena", text: `She reads it through, for mistakes. She finds two. Under SURGEON you've put down ${nearlyAlone() ? `her own` : `everybody's`} name. She looks at that for a while. "You've spelled 'marrow' wrong," says Lena, and she signs it.` }] }
    ]; }
  },

  // PRE: breath_hub, the baths open | WRITES: breath_answer; declared cohesion, trust | DEATH: none
  // IMAGE: REUSE images/room_baths.jpg (people-free)
  breath_bath: {
    image: "images/room_baths.jpg",
    onEnter: () => { state.flags.breath_answer = "bath"; },
    text: () => {
      let t = `It takes a night to move the pipes. Then somebody opens a valve, and the whole of the ship's air goes into the bottom of the baths and comes up again at the top.

It sounds like a kettle as big as a house. You can hear it from the bridge. The water goes white, and then it goes gray, and then there's a skin on it, like the skin on a stew. Somebody has to stand on the side with a tray on a pole and skim that off. It smells of old fruit.

The clean air comes up first by the painted beach, so that's where ${nearlyAlone() && lastOneName() ? `the two of you go. You bring a blanket each. You lie down at the edge of the water with your faces` : nearlyAlone() ? `you go. You bring a blanket. You lie down at the edge of the water with your face` : `everybody goes. They bring blankets. They lie down in a row at the edge of the water with their faces`} to the wall, and breathe the sea.`;
      const lines = [];
      if (isAlive("amara")) lines.push(`Amara says that it's the best holiday she's ever had, and that the bar was that high.`);
      if (isAlive("jiro") && isRecovered("jiro")) lines.push(`Jiro has counted the bubbles across one tile. He has multiplied it, and he feels much better.`);
      if (isAlive("lena")) lines.push(`Lena goes along the row with her stethoscope. She does it twice. The second time is because she likes it.`);
      if (isAlive("vess") && isRecovered("vess")) lines.push(`Vess has never seen a beach. "Is it always this loud?" she says.`);
      if (lines.length) t += `\n\n${lines.join(" ")}`;
      t += `\n\nOn the third day the skin on the water stops coming back.`;
      return t;
    },
    get choices() { return [
      { text: "Leave the pipes in for one more night.", next: "breath_after", effects: { cohesion: 4 },
        reply: [`There isn't a reason for it. You write one down anyway. ${nearlyAlone() && lastOneName() ? `You both sleep on the tiles again, in the noise, and in the morning ${lastOneName()} has drawn a crab.` : nearlyAlone() ? `You sleep on the tiles again, in the noise, and in the morning you draw a crab.` : `Everybody sleeps on the tiles again, in the noise, and in the morning somebody has drawn a crab.`}`] },
      { text: "Get the pipes out, and get the water clean.", next: "breath_after", effects: { supplies: 3 }, trust: { mira: 4, elias: 2 },
        reply: [`It takes another two days to get the gray out of it. The last of it comes off on a towel. ${isAlive("elias") ? `Elias burns the towel, in a tray, and stands to attention for some reason until it's out.` : nearlyAlone() ? `You burn the towel, in a tray, and watch until it's out.` : `Somebody burns the towel, in a tray, and everybody comes to watch.`}`] }
    ]; }
  },

  // PRE: custody_hub, the baths open | WRITES: custody_answer, custody_roll; declared cohesion, trust | DEATH: none
  // IMAGE: REUSE images/room_baths.jpg (people-free)
  custody_bath: {
    image: "images/room_baths.jpg",
    onEnter: () => {
      state.flags.custody_answer = "bath";
      state.flags.custody_roll = true;
    },
    text: () => {
      let t = `You run a loop of pipe from the vault to the baths, and you open it a quarter turn. For an hour nothing happens. Then there's a thread of steam at the deep end, and it's leaning over a little, as if it were listening.

By the evening the whole spine is full of fog. ${nearlyAlone() && lastOneName() ? `You both go about with one hand on the wall, and say "Me," when you hear anybody coming.` : nearlyAlone() ? `You go about with one hand on the wall.` : `People go about with one hand on the wall, and say "Me," when they hear anybody coming.`} The painted beach has begun to sweat. The paint on the sky lets go in one long strip, and there's another sky behind it, in pencil, that somebody had liked less.

The vault goes down a degree, and then it goes down two.`;
      if (isAlive("sela")) t += `\n\nSela is sitting with her back to the vault door. "It is giving up its fever," she says. "I did not know that a fever could be put somewhere."`;
      t += `\n\nThe number at the hatch is the right one by the third night. The number on the baths is forty-one. ${isAlive("lena") ? `"That's a hot bath," says Lena. She has taken it with her own elbow. "That's not a figure of speech. I'm telling you that it's a hot bath."` : `That's a hot bath. It takes ${nearlyAlone() ? `you` : `everybody`} a little time to see that it's a hot bath.`}`;
      return t;
    },
    get choices() { return [
      { text: nearlyAlone() ? "Get in." : "Then what are we all standing here for?", next: "custody_after", effects: { cohesion: 6 }, affinity: { lena: 3, amara: 3 },
        reply: [`${nearlyAlone() && lastOneName() ? `Neither of you gets out until you've gone pink. You can't see across it for the steam.` : nearlyAlone() ? `You don't get out until you've gone pink. You can't see across it for the steam.` : `Nobody gets out until they've gone pink. You can't see across it for the steam, so nobody knows who it was who began to sing.`} A hundred and forty thousand people are getting cooler next door, and you're ${nearlyAlone() ? `` : `all `}sitting in what they gave up. It's as near as you'll ever get to being held by them.`] },
      { text: visibleLivingCrewCount() ? "Nobody goes in until the pipes have been checked." : "Check the pipes first.", next: "custody_after", effects: { integrity: 4 }, trust: { mira: 4, elias: 3 },
        reply: [`There are seven leaks, and all seven are mended by midnight. ${nearlyAlone() ? `Then you leave your boots outside the baths, and go in.` : `Then you say that they can go in. You say it to an empty corridor. There's a row of boots outside the baths, and somebody has already put yours at the end of it, with a towel.`}`] }
    ]; }
  }

});
