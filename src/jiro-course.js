// Sunsplitter — jiro-course.js
// SUN-JIRO-TRIAL-01: Jiro holds the planet's window open in secret. A TRIAL, NOT FOR LANDING (Manraj's pick on the board, q220 to q222, 2027-01-01).
// Strict scene shape only: text | choices | onEnter | image
//
// SCENE_IDS: course_one, course_two
// SPINE: owed scenes of laterHandoff (src/scenes-77.js): one in the quiet after the rescues, one in front of the late crisis. later_back sends the run on.
// PRECONDITIONS: flags.side_long is "helm" (SIDE_LONG, src/shorter-run.js), so it takes the place of another long side story; Jiro and Mira alive and aboard, and the first order wasn't the planet.
// STATE WRITES: jiro_one ("stop" | "say" | "key"), jiro_two ("trust" | "count" | "chair"); declared integrity, supplies, cohesion; small trust.
// DEATH EXPOSURE: none. DEAD SPEECH: Jiro, Mira and Amara are gated by isAlive.
// CANON ADDED, only in a run that has it: he burned a little of the reserve every night to hold the window. His wish for the planet is known (bible, section 8).
// IMAGE: REUSE, jiro_star_window.jpg. Story calls 4800 to 4804.

const JIRO_PLACES = { one: ["act3_reckoning_pattern", "observation_nightshift", "act2_spine_next"], two: ["act3_crisis_declare", "faction_split"] };
const JIRO_ANSWERS = { jiro_one: ["stop", "say", "key"], jiro_two: ["trust", "count", "chair"] };
const jiroSteers = () => state.flags.side_long === "helm" && isAlive("jiro") && isAlive("mira") && state.flags.priority !== "planet";
LATER_SCENES.course_one = { due: id => jiroSteers() && JIRO_PLACES.one.includes(id) && !state.flags.jiro_one };
LATER_SCENES.course_two = { due: id => state.flags.side_long === "helm" && isAlive("jiro") && JIRO_PLACES.two.includes(id) && !!state.flags.jiro_one && !state.flags.jiro_two };

registerScenes({
  course_one: {
    image: "images/jiro_star_window.jpg",
    text: () => `The helm, four in the morning. Jiro is in his chair. There's a second chair beside it, with nobody in it. Mira has her lamp on the fuel gauge.

Mira: It's down again. A little every night, and nobody signed for it. Is that you?

Jiro: Yes. The ship drifts. I burn a little, and then we can still reach the planet.

Jiro: I read the number out at supper, every evening. Elias thanked me for it.

Mira: You read out a number. You never said that you were spending my fuel.

Jiro: Nobody asked what it was for. Do you want me to stop?`,
    get choices() { return [
      { text: "\"Stop. You don't burn without me.\"", flag: { jiro_one: "stop" }, effects: { integrity: 4 }, trust: { jiro: -4, mira: 3 }, next: "later_back", reply: [`Jiro takes his hand off the ring. He folds up the second chair and puts it behind the door.`] },
      { text: "\"Go on. But tell everybody at supper.\"", flag: { jiro_one: "say" }, effects: { cohesion: -4 }, trust: { jiro: 4 }, next: "later_back", reply: [`He tells them at supper. He needs three sentences, and the planet is in the first one.`, ...(isAlive("amara") ? [{ who: "amara", text: `Amara: That was the fuel for home, Commander.` }] : [])] },
      { text: "Give Mira the key. He can't burn alone.", flag: { jiro_one: "key" }, effects: { integrity: 2, cohesion: -2 }, trust: { jiro: -2, mira: 2 }, next: "later_back", reply: [`Jiro takes the key off its string. It takes him three tries. Mira signs for it.`] }
    ]; }
  },
  course_two: {
    image: "images/jiro_star_window.jpg",
    text: () => `Jiro is at your door with one sheet of paper. He has written a sentence on it, and no numbers.

${{ stop: `Jiro: I stopped when you told me to. I wanted to start again every night, and I didn't.`, say: `Jiro: I've told them what I burn, every evening since. ${isAlive("amara") ? "Amara still asks me how much is left for home." : "They ask me questions now."}`, key: `Jiro: I ask Mira for the key every night. She asks me why, and I have to say it.` }[state.flags.jiro_one]}

Jiro: I should have told you that I wanted something. I told you a number, so that it would be your fault if you missed it.

Jiro: I want us to land. That's what it says here. Can I have my chair back?`,
    get choices() { return [
      { text: "\"Yes. Next time, tell me first.\"", flag: { jiro_two: "trust" }, effects: { cohesion: 4 }, trust: { jiro: 5 }, next: "later_back", reply: [`Jiro: I'm telling you first. There's a correction due at four, and I'd like to make it.`] },
      { text: "\"Yes, with Mira checking every burn.\"", flag: { jiro_two: "count" }, effects: { integrity: 3 }, trust: { jiro: 1 }, next: "later_back", reply: [`Jiro: She'll want the third decimal. All right.`] },
      { text: "Sit up with him tonight.", flag: { jiro_two: "chair" }, effects: { cohesion: 2 }, trust: { jiro: 4 }, next: "later_back", reply: [`The second chair is already out when you get there. He talks about the planet until six, and there are hardly any numbers in it.`] }
    ]; }
  }
});
