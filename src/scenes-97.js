// Sunsplitter — scenes-97.js
// SUN-SMALL-MATTERS-01 (L-067): a small matter that runs through the whole voyage, one of three and never last run's.
// This file has the way in, and the first of them: the ship that waits for three hundred and forty-one people.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: roll_one, roll_two, roll_three
// SPINE: owed scenes of laterHandoff (src/scenes-77.js), so every answer goes to later_back and the run goes on to the
//   scene that it was on its way to. Each matter has three parts: in front of transmission, in the quiet between the
//   vault and the lower ring, and in front of the last reckoning. A part is owed only once the part before it is answered.
// PRECONDITIONS: flags.matter, drawn with the event order; absent in an older save, which plays as it was written.
// STATE WRITES: flags matter ("roll" | "dream" | "tooth"), matter_was (last run's), matter_one, matter_two, matter_end
//   (MATTERS lists the answers); declared supplies, integrity and cohesion; small trust and affinity. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The ship reads out the names of the dead,
//   and nobody answers for them but the living.
// CANON ADDED, true only in runs that draw it: the inventory system holds breakfast for the people who never boarded.
// IMAGE: REUSE of people-free plates only. Wanted: a long empty breakfast table laid for hundreds.
// CHRONOLOGY: VC-04, VC-07 and VC-10.
// ═════════════════════════════════════════════════════════════════

const MATTERS = {
  roll: { one: ["present", "truth", "late"], two: ["shifts", "sick", "transport", "made", "closed", "held"], end: ["here", "off", "ship"] },
  dream: { one: ["drawn", "air", "lied"], two: ["left", "down", "woken", "slept", "honest", "guess"], end: ["knocked", "opened", "kitchen"] },
  tooth: { one: ["told", "hid", "oil"], two: ["fuss", "hush", "torn", "meant", "owned", "returned"], end: ["lena", "mira", "elias", "amara", "tomas", "vess", "self"] }
};
const MATTER_PLACES = {
  one: ["transmission"],
  two: ["act3_reckoning_pattern", "observation_nightshift", "act2_spine_next"],
  three: ["reckon_public", "reckon_confess", "reckon_suppress", "reckon_truth", "sun_payoff"]
};
function matterDue(part, id) {
  const f = state.flags;
  if (!f.matter || !MATTER_PLACES[part].includes(id)) return false;
  if (id === "reckon_confess" && f.matter !== "dream") return false; // everybody has just been asked to supper: only the dream belongs in between (SUN-GEMINI-FULL-01)
  return part === "one" ? !f.matter_one : part === "two" ? !!f.matter_one && !f.matter_two : !!f.matter_two && !f.matter_end;
}
for (const matter of Object.keys(MATTERS)) for (const part of ["one", "two", "three"]) {
  LATER_SCENES[`${matter}_${part}`] = { due: id => state.flags.matter === matter && matterDue(part, id) };
}
// Drawn with the event order. matter_was is the run before, so two runs in a row never have the same one.
function drawMatter() {
  state.flags.matter = drawnOrder(Object.keys(MATTERS).filter(key => key !== state.flags.matter_was)).split("-")[0];
}

// Two of them can come home on the tug, after the first part (src/scenes-70.js).
const rollCount = () => state.flags.tug === "berthed" ? "three hundred and thirty-nine" : "three hundred and forty-one";

// More names than Rourke's.
function rollMany() { return new Set(state.dead).size > 1; }

// What the endings say about it. Text only.
function matterEndingLine(title) {
  const f = state.flags, end = f.matter_end;
  if (!end) return "";
  if (f.matter === "roll") return {
    here: `At six in the morning the ship reads the roll. When it comes to somebody who isn't there, whoever is nearest says "Here."`,
    off: `At six in the morning the ship reads the roll. It's a short one, and it always says thank you.`,
    ship: `At six in the morning the ship reads the roll. The last name on it is its own. It always leaves a small gap first, as if it might be asked twice.`
  }[end];
  if (f.matter === "dream") return {
    knocked: `Nobody has dreamed about the house since. Now and then someone aboard knocks on an open door, and someone else says, "You took your time."`,
    opened: `Nobody has dreamed about the house since. You know which room was yours. There was a towel on the bed.`,
    kitchen: `Nobody has dreamed about the house since. You never did find out what was at the end of the landing. You were having your tea.`
  }[end];
  const puller = end !== "self" && isAlive(end) ? crewFirstName(end) : "";
  return title === "Landfall" ? `The first thing to be buried here was a tooth. It was yours. There was a short service.`
    : puller ? `There's a tooth in a jar on the medbay shelf. The label says COMMAND, in ${puller}'s writing.` : `There's a tooth in a jar on the medbay shelf. The label says COMMAND.`;
}

registerScenes({

  // PRE: matter "roll", in front of transmission | WRITES: matter_one by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  roll_one: {
    image: "images/art_r2_empty_berths.jpg",
    text: () => {
      const f = state.flags;
      let t = `Every morning at six the ship asks for three hundred and forty-one people.

It's only the inventory. PLEASE COME TO DECK TWO FOR A SHORT HEALTH CHECK, it says, WHEN CONVENIENT. It has asked every day since the pad. Nobody hears it any more.

Today it has sent you a note. It's sorry to bother you, it says, but you're down as the Commander. Three hundred and forty-one people haven't come. It has been keeping their breakfast warm. It wonders whether it has said something to upset them.`;
      if (f.birthday === "off") t += `\n\nIt used to wish them a happy birthday, it says. It was asked to stop. It would quite understand if that was the reason.`;
      else if (f.birthday === "cake") t += `\n\nIt does have one attendance, for a Daniel. The entry just says CAKE.`;
      else if (f.birthday === "answered") t += `\n\nIt does have one attendance, for a Daniel. It says that Daniel is always very polite.`;
      t += isAlive("mira") ? `\n\n"It isn't keeping anything warm," says Mira. "It's a number. It takes it off ours every morning and puts it back at night." She looks at the screen for longer. "It doesn't put all of it back."` : `\n\nThere isn't any breakfast. It's a number, and it comes off yours every morning, and goes back at night. It doesn't all go back.`;
      t += `\n\nThere's a box at the bottom for your answer.`;
      return t;
    },
    choices: [
      { text: "\"All present.\"", next: "later_back", effects: { supplies: 6 }, flag: { matter_one: "present" },
        reply: `OH, GOOD, says the ship. Somewhere aft, a locker that nobody has ever found the key to opens by itself. It's full of breakfast. There's a great deal of it. The ship says that it has some forms for everybody, but that they can wait.` },
      { text: "\"They're not coming. This is all of us.\"", next: "later_back", effects: { integrity: 4 }, flag: { matter_one: "truth" },
        reply: `It takes eleven seconds. It has never needed that long for anything. I SEE, it says. All along deck two the heaters go off, one at a time. You can hear them ticking as they cool.` },
      { text: "\"They're running late.\"", next: "later_back", effects: { cohesion: 4 }, flag: { matter_one: "late" }, lean: { living: 1 },
        reply: `OF COURSE, says the ship. It turns the lamps down on deck two, so as not to hurry anybody. TELL THEM THERE'S NO RUSH.` }
    ]
  },

  // PRE: matter "roll", matter_one | WRITES: matter_two by choice | DEATH: none
  // Three versions, by the answer given. IMAGE: REUSE of people-free plates
  roll_two: {
    get image() { return { present: "images/corridor_variant.jpg", truth: "images/time_pass.jpg" }[state.flags.matter_one] || "images/abandoned_sealed.jpg"; },
    text: () => {
      const one = state.flags.matter_one;
      if (one === "present") {
        let t = `The ship has ${rollCount()} people now, and it has found them all something to do.

There are rotas on every wall. There are forty on nights in the laundry. There's a choir. Someone called P. Adeyemi is in charge of your corridor, and has written to you twice about the state of it.`;
        if (isAlive("elias")) t += `\n\nElias has been reported. He left his post at the end of the watch without waiting for B. Lindqvist, who was relieving him. "I've had a telling-off," he says, "from someone who isn't here."`;
        if (isAlive("amara")) t += `\n\n"We've the choir Thursdays," says Amara. "There's eighty in it. I'm second alto."`;
        return `${t}

It was funny until this morning. This morning the galley wouldn't open, because it was the second sitting. All of the suits are signed out. When you ordered the outer door shut, it told you that there were people in the queue.`;
      }
      if (one === "truth") {
        let t = `The ship has sent you some forms.

It quite understands that they aren't coming. But it can't close a file without a reason, and it has ${rollCount()} of them open. REASON FOR ABSENCE, it says at the top of every sheet. There's a list to choose from.

ILLNESS. ANNUAL LEAVE. TRANSPORT. OTHER, PLEASE SAY.

They're on the galley table, in a stack as high as a loaf. Nobody has moved them to eat.`;
        if (isAlive("sela")) t += `\n\nSela has read the list from the top to the bottom, and again. "They have left a line for it," she says. "It is quite a short line."`;
        return t;
      }
      let t = `The ship is holding the door for them.

You find it out by accident, going past the lock on deck two in the middle of the night. The lamp's on. It's as warm as a kitchen in there. There's a voice, turned down very low. THIS IS THE FINAL CALL, it says. It waits. A minute later it says it again.

It hasn't let the drive go above ninety-eight percent since you told it. It can't leave properly while there are passengers still boarding.`;
      t += isAlive("mira") ? `\n\n"I knew," says Mira. "It's two percent. I didn't write it down. I wanted to see if anybody would ask me to mend it."` : `\n\nIt has been costing you two percent, all this time. It says so in the log. It has put it down as COURTESY.`;
      return t;
    },
    get choices() {
      const one = state.flags.matter_one;
      if (one === "present") return [
        { text: "Do the shifts. All of them, in their names.", next: "later_back", effects: { cohesion: 5, supplies: 2 }, flag: { matter_two: "shifts" },
          reply: `It takes nine days. You're each about forty people. You find that P. Adeyemi walks quite fast, and hums. By the end the laundry has never been so clean, and people have begun to ask after each other by the wrong names, and to answer.` },
        { text: `Send it ${rollCount()} sick notes.`, next: "later_back", effects: { supplies: 4, integrity: 2 }, flag: { matter_two: "sick" },
          reply: `${isAlive("lena") ? `Lena signs them all. "There's something going round," she writes.` : `You write them all out. "There's something going round," you put.`} The ship is terribly concerned. It gives back the suits and the galley and the second sitting. That evening there's soup outside every door on deck two, and for once it's real, so you eat it.` }
      ];
      if (one === "truth") return [
        { text: "TRANSPORT. For every one of them.", next: "later_back", effects: { integrity: 2, cohesion: 2 }, flag: { matter_two: "transport" }, trust: { elias: 4 },
          reply: `It's true, after all. The transport left. You tick it ${rollCount()} times, and somewhere after the first hundred you stop being able to do it quickly. THANK YOU, says the ship. WE APOLOGIZE FOR ANY INCONVENIENCE.` },
        { text: "OTHER. A stack each, and make them up.", next: "later_back", effects: { cohesion: 6 }, flag: { matter_two: "made" }, trust: { amara: 4, sela: 4 },
          reply: `One has gone to see about a boat. Two have eloped. One had to go back because of the oven. It takes four evenings, and people read out the good ones. When it's done you know ${rollCount()} people, and not one of them is dead.` }
      ];
      return [
        { text: "Close the gate.", next: "later_back", effects: { integrity: 4 }, flag: { matter_two: "closed" }, trust: { mira: 3 },
          reply: `It won't take it from a panel. It has to be somebody's voice. "The gate's closed," you say, in a warm, empty room, at three in the morning. THANK YOU FOR WAITING, says the ship. You hadn't known that you were. The drive comes up by two percent, and everybody turns over in their sleep.` },
        { text: "Leave it open. It's only two percent.", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "held" }, affinity: { mira: 4 },
          reply: `You don't tell the others. It doesn't last a day. After that there's often somebody sitting in the lock on deck two with a book, because it's the warmest place on the ship, and it's nice to be expected.` }
      ];
    }
  },

  // PRE: matter "roll", matter_two | WRITES: matter_end by choice | DEATH: none
  // The ship reads out the living and the dead. Rourke is always among the dead. IMAGE: REUSE images/corridor_variant_2.jpg
  roll_three: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      const two = state.flags.matter_two;
      const here = Object.keys(crew).filter(isAlive).map(crewFirstName);
      const gone = [...new Set(state.dead)].filter(key => crew[key]).map(crewFirstName);
      let t = ({ shifts: `It's a while since the ship had any trouble from the ${rollCount()}. They do their shifts. It's very pleased with them.`, sick: `The ${rollCount()} are still poorly. The ship asks after them every day.`, transport: `The ship has closed all its files. It has been very quiet at six in the morning.`,
        made: `The ship has closed all its files. Now and then it asks how the boat's coming along.`, closed: `Since you closed the gate, the ship has had nobody to ask for. It has been very quiet at six in the morning.`, held: `The lamp's still on in the lock on deck two. The ship hasn't given up on them. It has just stopped mentioning it.` })[two] || `It has been very quiet at six in the morning.`;
      t += `

Today, at six, it clears its throat. It makes the noise that a speaker makes. It says that it has been doing this wrong. It has been asking for the people who aren't here, and it has never once said good morning to the ones who are.

Then it reads out the roll.

It reads slowly, and it gets everybody's name right. ${here.length === 1 ? `${here[0]}. It waits, until ${here[0]} says "Here."` : here.length ? `${here.join(". ")}. It waits after each one, until they've said "Here."` : `It says COMMANDER. It waits, until you say "Here."`}

It hasn't been told to leave anybody out. ${gone.length ? `${gone.join(". ")}. It waits after ${gone.length > 1 ? "each of those" : "that one"}, too.` : `It gets to the end, and it goes on waiting.`}

It's a very polite machine. It'll wait all day.`;
      return t;
    },
    choices: [
      { get text() { return rollMany() ? `"Here," for each of them. Out loud.` : `"Here." Say it for him, out loud.`; }, next: "later_back", effects: { cohesion: 5 }, flag: { matter_end: "here" }, lean: { living: 1 },
        get reply() { return visibleLivingCrewCount() ? `You say the first one by yourself. ${new Set(state.dead).size > 1 ? "For the next, " : "It asks you to say again. This time "}${nearlyAlone() ? lastOneName() : "somebody else"} says it at the same time as you. THANK YOU, says the ship. THAT'S EVERYONE.`
          : `You say your own first. Then you say it for each of the others, and the ship waits for you every time. THANK YOU, it says. THAT'S EVERYONE.`; } },
      { get text() { return rollMany() ? `"They've died. Take them off, please."` : `"He's dead. Take him off, please."`; }, next: "later_back", effects: { cohesion: 2, integrity: 2 }, flag: { matter_end: "off" }, trust: { elias: 3, lena: 3 },
        get reply() { return `It asks you to spell ${rollMany() ? `them` : `it`}. You had thought that it was a mistake, but it only wants to be certain which ${rollMany() ? `ones it's` : `one it's`} never to say again. You spell ${rollMany() ? `them` : `it`}. It gets every letter right the first time, and it says that it's sorry for your loss${visibleLivingCrewCount() ? `, and that it means ${nearlyAlone() ? "both" : "all"} of you` : ``}.`; } },
      { text: "\"You've missed one. What about you?\"", next: "later_back", effects: { cohesion: 5, integrity: 1 }, flag: { matter_end: "ship" }, affinity: { mira: 4, sela: 3 },
        get reply() { return `It takes eleven seconds. ${!nearlyAlone() ? `All down the corridor people have put their heads out to listen.` : lastOneName() ? `${lastOneName()} has stopped in the corridor to listen.` : `You find that you're holding your breath.`} HERE, says the ship.`; } }
    ]
  }
});
