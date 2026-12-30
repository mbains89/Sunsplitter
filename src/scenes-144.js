// Sunsplitter — scenes-144.js
// SUN-POSTS-01 (L-105): everyone to their posts. Four places that have to be held at the same moment, and you say who stands where.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: posts
// SPINE: postsHandoff(id), called by showScene after the other hand-offs, stands it between breath_hub or custody_hub and the answer
//   that was picked there; flags.posts_to is the way on. Once a run.
// HOW IT'S PLAYED: a slate (#posts-board) with the four places on it, and everybody who's left underneath. Tap a name, and it goes in the
//   next empty place; tap a place, and it's empty again. One or two have put themselves down already, and they're wrong for it.
//   Each of them says something when they're given a place, and whoever is wrong for it gives it away. An empty place is taken by
//   whoever would ask for it, so leaving it to them is possible, and isn't wise.
// WHO IS GOOD AT WHAT: POSTS_FIT. Everybody has one place that they should never be sent to, for a reason that the run has told you
//   or their manner does, and at least one that suits them. Four people or more, so there's always a way to do it with nobody hurt.
// PRECONDITIONS: a run with a drawn event order, four people or more, and the hub's own answer already picked and paid for.
// STATE WRITES: post_crawl, post_wheel, post_count and post_door (who), posts_to, posts_end ("well" | "held" | "hurt"); trust; declared
//   integrity and cohesion.
// DEATH EXPOSURE: none. Whoever stands in the wrong place is hurt, and gets over it.
// DEAD SPEECH/APPEARANCE: everybody comes from postsCrew, which asks isAlive.
// IMAGE: REUSE corridor_pressure_3.jpg (people-free). Wanted: a slate on a wall with four names in chalk, one of them rubbed out.
// CHRONOLOGY: VC-10, inside the crisis, before the work begins.
// ═════════════════════════════════════════════════════════════════

const POSTS = {
  crawl: ["The crawl space", "In the dark, with the hatch shut behind you. There's one lever."],
  wheel: ["The wheel", "Both arms, and all your weight. If you let go, it spins back."],
  count: ["The count", "One voice on every speaker, saying the seconds. The rest go by it."],
  door: ["The door", "You shut it on forty. You don't wait to see who's coming."]
};
const POST_KEYS = Object.keys(POSTS);
const POSTS_FIT = {
  lena: { wheel: "bad", count: "good" }, elias: { door: "bad", wheel: "good" }, mira: { count: "bad", crawl: "good", door: "good" },
  amara: { crawl: "bad", wheel: "good" }, sela: { wheel: "bad", door: "good" }, tomas: { door: "bad", count: "good" },
  jiro: { crawl: "bad", count: "good" }, vess: { count: "bad", crawl: "good" }
};
const postFit = (post, who) => POSTS_FIT[who][post] || "";

// What they say when they're given a place: by the place, or else `any`.
const POSTS_SAY = {
  lena: { wheel: `"I'll manage," says Lena. She has put both hands in her pockets.`, count: `"Give me the microphone," says Lena. "I've counted for worse than this."`, any: `"If I must," says Lena. "Somebody hold my bag. Not by the strap."` },
  elias: { door: `"The door," says Elias. He writes it down. He doesn't usually need to.`, wheel: `"Yes," says Elias. He takes his jacket off, and folds it.`, any: `"Understood," says Elias. He checks his watch against yours.` },
  mira: { count: `"Whose seconds?" says Mira. "That clock's slow. So is yours."`, crawl: `"I know where everything is in there," says Mira. "I put half of it there."`, door: `"On forty," says Mira. "Not about forty. Good."`, any: `"I greased that on Tuesday," says Mira. "It'll behave."` },
  amara: { crawl: `"I'm grand," says Amara. "I'm grand with that." She has moved, so that she's next to the way out.`, wheel: `"Give it here, love," says Amara. She's rolling up her sleeves.`, any: `"Me, is it?" says Amara. "And I'd only just sat down."` },
  sela: { wheel: `"I will do it," says Sela. She looks up at the wheel. It's quite a long way up.`, door: `"On forty," says Sela. "And if somebody asks me to wait, I will say no."`, any: `"I will do it," says Sela. "I would like to be told what it was for, afterward."` },
  tomas: { door: `"And if there's somebody still coming?" says Tomas. You tell him. "Right you are, Commander," he says.`, count: `"Reading out loud, to people who are frightened," says Tomas. "That was most of the job."`, any: `"I can do that," says Tomas. "Who'll be nearest to me?"` },
  jiro: { crawl: `"I'm the right size," says Jiro. He looks at the hatch, and then he looks at how it shuts.`, count: `"From one, or from zero?" says Jiro. It's the happiest you've seen him all week.`, any: `"I'll have to put my pencil down somewhere," says Jiro.` },
  vess: { count: `"Received," says Vess. Half a beat. "I mean yes."`, crawl: `"It's bigger than my old bunk," says Vess. She has her boots off already.`, any: `"Now?" says Vess. "Is it now? Say when it's now."` }
};

// Who has put themselves down already, for the place that they shouldn't have. Two in a run, by its telling.
const POSTS_ASKED = {
  crawl: { jiro: `Jiro has put himself down for the crawl space. He's the right size, and he always says yes.`, amara: `Amara has put herself down for the crawl space. She did it fast, and then she went and stood by the door.` },
  door: { elias: `Elias has put himself down for the door. He has gone over his name twice.`, tomas: `Tomas has put himself down for the door. "Somebody has to," he says. He's being very polite about it.` },
  count: { mira: `Mira has put herself down for the count. She has also corrected the clock.`, vess: `Vess has put herself down for the count. "I'm good at logs," she says. Half a beat. "It's like a log."` },
  wheel: { sela: `There's a yellow circle next to the wheel. "I am stronger than I look," says Sela.`, lena: `Lena has put herself down for the wheel. "Don't look at me like that," she says. Nobody was.` }
};
function postsVolunteers() {
  const asked = {};
  for (const post of byRound([["crawl", "door"], ["count", "wheel"], ["door", "crawl"]])) {
    const names = Object.keys(POSTS_ASKED[post]).filter(who => isAlive(who) && !(post === "wheel" && pressHands(who)));
    const who = runRound() === 3 ? names[names.length - 1] : names[0];
    if (who) asked[post] = who;
  }
  return asked;
}

const POSTS_DONE = {
  count: {
    lena: `Lena counts. She does it the way that she'd count for a heart, flat and loud and exactly in time, and people find that they're breathing to it.`,
    elias: `Elias counts. He does it as if he were reading out a list of names, and he doesn't miss one.`,
    mira: `Mira counts. "Twenty-two," she says, on every speaker. "No. Twenty-two and a half." So half the ship does twenty-two again. Something that ought to have been shut lets go behind her, and takes her in the shoulder. "Twenty-four," says Mira.`,
    amara: `Amara counts, and she puts in a "love" every ten, to keep people going. She's four seconds slow by the end of it. So is everybody else, so it comes out right.`,
    sela: `Sela counts. She says every number as if it had been given to somebody, and nobody would dare to talk over it.`,
    tomas: `Tomas counts. He does it as if you were all about to go to sleep, and he'd be there in the morning. People say afterward that they weren't frightened, and they sound surprised.`,
    jiro: `Jiro counts, and he doesn't look at a clock. When somebody checks, he was right to a tenth of a second. He'd like that written down.`,
    vess: `Vess counts, and she's half a beat late. She always is. It doesn't matter at five. By thirty the whole ship's a step behind itself, and a bracket comes off the wall next to her, and gets her over the eye. "Thirty-one," says Vess. Late.`
  },
  crawl: {
    lena: `Lena does the crawl space on her back, and coughs the whole way. "There's nothing wrong with me," she says, on the channel, "that isn't also wrong with this floor."`,
    elias: `Elias fills the crawl space from side to side. He finds the lever by counting rivets. He'd looked at the drawing first.`,
    mira: `Mira doesn't take a light into the crawl space. You can hear her in there, talking to somebody, quite kindly. It's the lever.`,
    amara: `The hatch shuts behind Amara, and you can hear her stop. She was shut in the lower ring when it failed, and now she's back there. Then she goes for the lever with both hands, in the dark, and she doesn't care what's in the way. It goes over. There's blood on it afterward, up to the handle.`,
    sela: `Sela goes into the crawl space with her arms by her sides, like something being posted. You can hear her whistling. It's the wrong tune, and it's exactly on the beat.`,
    tomas: `Tomas talks to the crawl space all the way along it, as if it were a nervous dog. When he gets to the lever, you can hear him thank it.`,
    jiro: `Somebody shuts the hatch behind Jiro. He was shut in for nineteen days, and he said yes to this, because he always does. The lever goes over on the right second. Then he can't find the way out, and it's a straight line. When they get to him he has split his forehead on the roof, and he's telling the time to somebody who isn't there.`,
    vess: `Vess lies down in the crawl space, and sighs. "Nobody can see me," she says, on the channel, very happily. The lever goes over on the second. She has to be asked twice to come out.`
  },
  wheel: {
    lena: `Lena gets the wheel round as far as it has to go. But she has been ill ever since the docking collar, and halfway through the minute her arms stop. She looks at them as if they were somebody else's. It spins back, and it takes her with it. "Two ribs," says Lena, from the floor. "I'd have told you that it was three, if you'd asked nicely."`,
    elias: `Elias takes hold of the wheel. It doesn't move after that. You'd think that somebody had welded it.`,
    mira: `Mira puts a wrench through the wheel, and sits on the wrench. "Nobody said that it had to be arms," she says.`,
    amara: `Amara gets her back against the wheel, and tells it what she thinks of its mother. It doesn't move. She's still telling it at seventy.`,
    sela: `Sela holds the wheel for fifty seconds, with both her feet off the deck. Then it goes round. She doesn't let go, because she had said that she would not. It puts her arm out at the shoulder.`,
    tomas: `Tomas leans on the wheel as if it were a gate, and there were somebody he liked on the other side of it. It creaks. He creaks back.`,
    jiro: `Jiro holds the wheel with both arms and his chin. It slips by two degrees. You only know that because he tells you.`,
    vess: `Vess has the longest arms aboard. She gets them all the way round the wheel, and holds on to her own elbows. "I'm hugging it," she says. "Log that I'm hugging it."`
  },
  door: {
    lena: `On forty Lena has her hand flat on the door. She gives it one more second, because she always does. Then she shuts it.`,
    elias: `On forty Elias doesn't shut the door. He shut one at the launch, with four people that he knew on the other side of it. There's nobody in this corridor. He waits ten seconds for them all the same, and by that time the door's coming down by itself, and his hand's on the edge.`,
    mira: `On forty Mira shuts the door. It isn't thirty-nine, and it isn't forty-one. She gives the door a small nod.`,
    amara: `On forty Amara puts her head out, shouts down the corridor that the bar's closed, and shuts the door with her hip.`,
    sela: `On thirty-nine Sela says good-bye to the corridor. On forty she shuts the door. Somebody asks her afterward if it was hard. "It was a door," says Sela.`,
    tomas: `On forty Tomas hears somebody in the corridor. It's a loose panel. By forty-five he knows that it's a panel, and he still can't make his arm do it. The door comes down by itself in the end, and the arm's in the way.`,
    jiro: `On forty Jiro shuts the door. He holds a strip of paper against the edge of it, to see, and the paper doesn't move. He puts it back in his pocket.`,
    vess: `On forty Vess shuts the door. Then she says, "Shutting." Then she looks round, to see if anybody noticed which came first.`
  }
};

const postsCrew = () => LIVING_CREW_KEYS.filter(isAlive);
function postsDue(id) {
  return ["breath_hub", "custody_hub"].includes(state.scene) && !["breath_hub", "custody_hub"].includes(id) && eventOrderDrawn("act1") &&
    !state.flags.posts_end && postsCrew().length >= 4 && scenes[state.scene].choices.some(c => c.next === id);
}
function postsHandoff(id) {
  if (!postsDue(id)) return id;
  Object.assign(state.flags, { posts_to: id }, Object.fromEntries(Object.entries(postsVolunteers()).map(([post, who]) => ["post_" + post, who])));
  return "posts";
}

// The slate as it stands: { crawl, wheel, count, door }, each somebody living, or "".
function postsSlate() {
  return Object.fromEntries(POST_KEYS.map(post => [post, isAlive(state.flags["post_" + post] || "") ? state.flags["post_" + post] : ""]));
}
// The slate as it will be held: a place that you've left empty goes to whoever shouts first, and that's whoever would ask for it.
function postsHeld() {
  const slate = postsSlate();
  for (const post of POST_KEYS) {
    const free = [...Object.keys(POSTS_ASKED[post]), ...postsCrew()].filter(who => isAlive(who) && !Object.values(slate).includes(who) && !(post === "wheel" && pressHands(who)));
    slate[post] = slate[post] || free[0] || "";
  }
  return slate;
}
const postsWrong = slate => POST_KEYS.filter(post => slate[post] && postFit(post, slate[post]) === "bad");
const postsRight = slate => POST_KEYS.every(post => slate[post] && postFit(post, slate[post]) === "good");

function postsEnd(slate) {
  const wrong = postsWrong(slate);
  return wrong.length ? `Then it's sixty, and it has worked. ${inWords(wrong.map(post => crewFirstName(slate[post])))} ${wrong.length > 1 ? "are hurt. They were in the wrong places" : "is hurt. It was the wrong place"}, and it was your slate.`
    : `Then it's sixty, and it has worked, and nobody's hurt. "Is that it?" somebody says. That's it.`;
}

// One button. What it does is read when it's pressed, because the names change under it.
const POSTS_PRICE = { 0: {}, 1: { integrity: -1 }, 2: { integrity: -2 }, 3: { integrity: -3 }, 4: { integrity: -4 }, held: { cohesion: 2 }, well: { cohesion: 4 } };
const POSTS_GO = {
  text: "Everyone to their posts. Start the sixty seconds.",
  get next() { return state.flags.posts_to || (state.crisisPath === "custody" ? "custody_after" : "breath_after"); },
  get effects() {
    const slate = postsHeld(), wrong = postsWrong(slate).length;
    return wrong ? POSTS_PRICE[state.integrity > 10 ? wrong : 0] : postsRight(slate) ? POSTS_PRICE.well : POSTS_PRICE.held;
  },
  get flag() {
    const slate = postsHeld();
    return { ...Object.fromEntries(POST_KEYS.filter(post => slate[post]).map(post => ["post_" + post, slate[post]])), posts_end: postsWrong(slate).length ? "hurt" : postsRight(slate) ? "well" : "held" };
  },
  get trust() { const slate = postsHeld(); return Object.fromEntries(POST_KEYS.filter(post => slate[post]).map(post => [slate[post], { good: 3, bad: -4 }[postFit(post, slate[post])] || 1])); },
  get reply() {
    const slate = postsHeld(), said = post => slate[post] ? POSTS_DONE[post][slate[post]] : "", both = (...posts) => posts.map(said).filter(Boolean).join("\n\n");
    return [both("count", "crawl"), both("wheel", "door"), postsEnd(slate)].filter(Boolean);
  }
};

registerScenes({
  // PRE: postsHandoff | WRITES: post_<place>, posts_end; declared integrity or cohesion, trust | DEATH: none | IMAGE: people-free
  posts: {
    image: "images/corridor_pressure_3.jpg",
    text: () => {
      const asked = postsVolunteers();
      return `${state.crisisPath === "custody" ? `Moving the heat begins with the cooling off. For sixty seconds nothing on the ship is holding it back, and four things have to be done by hand, all at the same moment, or it all goes into the rooms where you sleep.`
        : `Cleaning the air begins with turning it off. For sixty seconds every fan on the ship has to stop, and four things have to be done by hand, all at the same moment, or the bad air goes everywhere at once.`}

So four people each take a place, and you say who. There's a slate on the wall for the names. ${Object.keys(asked).map(post => POSTS_ASKED[post][asked[post]]).join(" ")}

You can change that. Everybody aboard is right for one of these and wrong for another, and whoever's in the wrong place is going to get hurt. If you leave a place empty, it goes to whoever shouts first.`;
    },
    choices: [POSTS_GO]
  }
});

// ─── Afterward: whoever was hurt, two at most, in breath_after and custody_after, and in What Remains ───

const POSTS_HURT = {
  jiro: `Jiro has four stitches in his forehead from the crawl space, and he sleeps with his door open. Nobody has said anything about it. Somebody has brought him a wedge.`,
  amara: `Amara's knuckles are taped up, from the crawl space. She has stopped telling people that she's grand, so she probably will be.`,
  lena: `Lena has strapped up her own ribs, after the wheel. She'd like somebody to ask her how she is, so that she can bite them.`,
  sela: `Sela has her arm in a sling, after the wheel. She has painted a yellow circle on it, so that people will look at that.`,
  elias: `Elias has two fingers in a splint, after the door. He's sewing with the other hand, and he won't let anybody see it.`,
  tomas: `Tomas has his arm in a splint, after the door, and he deals the cards with the other one. He has been very polite to you.`,
  mira: `Mira's shoulder has gone black, after the count. She has been round all the clocks on the ship, and now they agree with her.`,
  vess: `Vess has a plaster over one eye, after the count. At night you can hear her through the wall, practicing with a clock. "One," she says. "Two. Late."`
};
const postsHurt = () => state.flags.posts_end === "hurt" ? postsWrong(Object.fromEntries(POST_KEYS.map(post => [post, state.flags["post_" + post]]))).map(post => ({ post, who: state.flags["post_" + post] })) : [];
function postsAfterLine() {
  const hurt = postsHurt().filter(({ who }) => isAlive(who));
  if (hurt.length) return hurt.slice(0, 2).map(({ who }) => `${POSTS_HURT[who]}\n\n`).join("");
  return state.flags.posts_end === "well" && !state.flags.press ? `The slate's still up, with the four names on it. Nobody got hurt that day, and people know who chose. People slow down when they go past, and stand up a bit straighter.\n\n` : "";
}
function whatRemainsPostsFact() {
  const hurt = postsHurt(), at = { crawl: "in the crawl space", wheel: "on the wheel", count: "on the count", door: "on the door" };
  if (hurt.length) return `For the worst minute of it you had ${inWords(hurt.map(({ post, who }) => `${crewFirstName(who)} ${at[post]}`))}, and ${hurt.length > 1 ? "they were" : `${pressWords(hurt[0].who).he} was`} hurt.`;
  return state.flags.posts_end === "well" ? "For the worst minute of it you had four people in four places, and each of them was the right one." : "";
}

// ─── The slate ───

let postsAt = "", postsLine = ""; // the place that the next name goes in, and what the last one of them said

function postsDraw(id) {
  const box = document.getElementById("posts-board");
  if (!box) return;
  box.classList.toggle("hidden", id !== "posts");
  if (id !== "posts") return;
  const slate = postsSlate(), placed = Object.values(slate), over = postsCrew().filter(who => !placed.includes(who));
  if (!postsAt || slate[postsAt]) postsAt = POST_KEYS.find(post => !slate[post]) || "";
  box.innerHTML = `<div id="posts-places">${POST_KEYS.map(post => `<button type="button" data-post="${post}" class="${post === postsAt ? "post-next" : ""}" aria-label="${POSTS[post][0]}: ${slate[post] ? `${crewFirstName(slate[post])}. Tap to rub it out` : post === postsAt ? "nobody yet. The next name goes here" : "nobody yet"}"><span class="post-place"><b>${POSTS[post][0]}</b><small>${POSTS[post][1]}</small></span><span class="post-who">${slate[post] ? crewFirstName(slate[post]) : "\u00b7 \u00b7 \u00b7"}</span></button>`).join("")}</div>
<p id="posts-said" role="status">${postsLine || (over.length ? "Tap a name down here, and it goes in the marked place. Tap a place to empty it." : "Tap a place to empty it.")}</p>
<div id="posts-names">${over.map(who => `<button type="button" data-who="${who}"${postsAt ? "" : " disabled"}>${crewFirstName(who)}</button>`).join("")}</div>`;
}
function postsTap(post, who) {
  if (state.scene !== "posts" || Date.now() - revealSettledAt < REVEAL_SETTLE_MS) return;
  if (post) {
    delete state.flags["post_" + post];
    postsAt = post;
    postsLine = "";
  } else if (postsAt === "wheel" && pressHands(who)) {
    postsLine = `${crewFirstName(who)} holds up both hands, to show you the bandages. Not the wheel.`;
  } else if (postsAt) {
    state.flags["post_" + postsAt] = who;
    postsLine = POSTS_SAY[who][postsAt] || POSTS_SAY[who].any;
    postsAt = "";
  }
  postsDraw("posts");
  persistSave({ silent: true });
  const box = document.getElementById("posts-board");
  (box.querySelector(post ? `[data-post="${post}"]` : "#posts-names button:not([disabled])") || box.querySelector("button")).focus({ preventScroll: true });
}
whenPageReady(() => {
  const box = document.getElementById("posts-board");
  if (box) box.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) postsTap(button.dataset.post, button.dataset.who);
  });
});
