// Sunsplitter — scene-asks.js
// SUN-KEY-SCENES-01 (Manraj 2026-12-30): what you can ask before you answer, on the scenes that are told more than one way. It's the background
// that a scene had to explain before. It decides nothing and costs nothing: who, what you say, what they say. Three at most, and only of
// people who are in the room or on the line. An answer isn't something you need for the choice, and it's true in every telling.
// A scene that's told one way has its `asks` beside its text. The drawing is src/conversation.js. STATE WRITES: none.
const SCENE_ASKS = {
  wake: () => [
    { who: "elias", say: "Who's missing?", answer: "Elias: Brother Tomas, who runs the growing annex. Jiro Okada, our navigator. I counted them both aboard. Nobody's seen either of them since the ring tore." }
  ],
  vault_reveal: () => [
    { who: "mira", say: "What happens to them if it warms up?", answer: "Mira: Some of them die. The warmer it gets, the more we lose. I can tell you how many. I can't tell you which." },
    { who: "lena", say: "What does eleven degrees do to people?", answer: "Lena: They don't sleep. Then they get ill. Then they come to me, and you've seen my shelf." }
  ],
  status: () => [
    { who: "mira", say: "What breaks first?", answer: "Mira: The air. Life support's low already, and it won't get better by itself. After that, the patch on Deck 3." },
    { who: "amara", say: "Can the food be made to last?", answer: "Amara: It can, love, if everybody goes on half. They'll hate you for it, but they'll be fed for longer." }
  ],
  lead_prompt: () => [
    { who: "elias", say: "What do they want to hear?", answer: "Elias: Some want rules. Some want to be asked. All of them want to know which it is." },
    { who: "elias", say: "What would you do?", answer: "Elias: Rules. They wouldn't like me. They'd sleep." }
  ],
  hydroponics: () => [
    { who: "amara", say: "Who else works in here?", answer: "Amara: Nobody, love. It was built to feed hundreds. My whole shift's still down on the pad." }
  ],
  seal_or_food: () => [
    { who: "elias", say: "How bad is that seal?", answer: "Elias: Bad. You can hear it whistle at night, and that's our air going. It might hold a month. It might go tonight." },
    { who: "amara", say: "How hungry are they?", answer: "Amara: Hungry enough that they've stopped talking about it, love. I don't like that. I'd sooner have them moaning." }
  ],
  crisis: () => [
    torchInside() ? { who: "mira", say: "How short would we be?", answer: "Mira: About ten minutes. I don't like that figure. I've done it three times, and it keeps being ten minutes." } : // SUN-OTHER-SIDE-01
    { who: "mira", say: "Can you cut it without losing us all?", answer: "Mira: I think so. I've cut plenty of doors, but never a bent one. I can't give you a number. I'd be making it up." },
    { who: "elias", say: "Could you really shut it on them?", answer: "Elias: Yes. I know what they're called. I'd still do it. Somebody has to say it out loud." }
  ],
  aftermath: () => [
    { who: "lena", say: "Who else knows?", answer: "Lena: You. And me, and I'd sooner that I didn't." }
  ],
  past_leak: () => [
    { who: "elias", say: "Who else have you told?", answer: "Elias: Nobody. I'd rather have a commander that I know something about than no commander." }
  ],
  transmission: () => state.past_known_by?.elias ? [] : [
    { who: isAlive("jiro") ? "jiro" : "mira", say: "What would you do?", answer: isAlive("jiro") ? "Jiro: I'd go. We'll miss the fuel later, and I'd still go." : "Mira: Go. I'd be cross about the fuel for a month. I'd be cross for longer if we didn't." }
  ],
  vault_voice: () => [
    { who: "mira", say: "Is it alive?", answer: "Mira: No. I took the back off and looked. It's doing a job, and nobody has told it that the job's over." }
  ],
  vault_sacrifice: () => state.flags.vault_sacrifice ? [] : [
    { who: "mira", say: "How many embryos would we lose?", answer: "Mira: About a quarter of them. They don't come back." },
    { who: "lena", say: "What happens to you all if the ring goes cold?", answer: "Lena: We live in our coats, in the dark, for as long as we live in here. I can keep people breathing. I can't make them like it." },
    ...(behindOpen() ? [{ who: "elias", say: "Could we live in that gap?", answer: "Elias: We'd sleep in it. One way in, and one way out. The ring would freeze behind us, and whatever's stored there would go with it." }] : []) // SUN-BEHIND-VAULT-01
  ],
  lamp_on: () => livesTaken() ? [] : [
    { who: "lena", say: "Are you happy?", answer: "Lena: Don't be disgusting. Yes." }
  ],
  course_men: () => [
    { who: "elias", say: "Could it be one of ours?", answer: "Elias: It could. Two of ours were never found. I'd rather not hope until I've had a look." },
    { who: "mira", say: "What if the other can't wait?", answer: "Mira: Then we're too late for them. We've got the fuel for one. I'm glad that it isn't me who has to pick." }
  ],
  act2_tether_sighting: () => [
    { who: "elias", say: "Who's Brother Tomas?", answer: "Elias: The grower. He was a hospital chaplain before that. He's on my list, so he's ours." },
    { who: "amara", say: "What's he got in there?", answer: "Amara: The whole farm, love. Beans, and greens, and the seed for more. We'd eat properly." },
    { who: "jiro", say: "How has he kept up with us?", answer: "Jiro: He's been venting his own water. He's just run out." } // SUN-COURSE-MAP-01: somebody was flying it
  ],
  act2_tether_manifest: () => [
    { who: "tomas", say: "Why are you telling me?", answer: "Tomas: Because you'd have found the gaps, and then you'd have wondered what else there was. There isn't anything else." },
    { who: "tomas", say: "What was it like out there?", answer: "Tomas: Green, and very quiet. I talked to the beans. By the end I was letting them finish." }
  ],
  act3_reckoning_pattern: () => [
    { who: "mira", say: "How can he still have air?", answer: "Mira: The blister scrubs its own. It was built for one person. Nobody thought that it would do nineteen days." },
    { who: "lena", say: "Will he know who we are?", answer: "Lena: He'll know. He'll be rude about how long we took, if I'm lucky." },
    ...(isAlive("tomas") ? [{ who: "sela", say: "What do you make of it, Sela?", answer: "Sela: He did it for nineteen days, and he had no reason to think that anybody would notice. I think that he must be very lonely. I would like to go and get him." }] : [])
  ],
  act3_reckoning_heading: () => [
    state.flags.crisis === "vent" || state.flags.vault_sacrifice === "living" ? { who: "mira", say: "What if we can't stop?", answer: `Mira: We couldn't land there anyway, not since ${state.flags.crisis === "vent" ? "the lower ring" : "we burned the package"}. We'd go past it, and we don't come round again.` }
      : { who: "mira", say: "Can we still land without that fuel?", answer: "Mira: Yes. Once, and fast. If I get it wrong, we go past, and we don't come round again." },
    { who: "lena", say: "How long has he got?", answer: "Lena: I don't know. Nobody does. He'd tell you that he's fine, and I wouldn't believe him." }
  ],
  act3_reckoning_cut: () => [
    { who: "jiro", say: "How did you stand it?", answer: "Jiro: I took a fix every four hours, and I sent the signal every six. It gave me something to get up for." },
    { who: "jiro", say: "Are you hurt?", answer: "Jiro: My knees. There wasn't anywhere to walk to." }
  ],
  act3_reckoning_briefing: () => [
    { who: "jiro", say: "What if we miss it?", answer: "Jiro: Then we go past, and I look for something else. I haven't seen anything else." },
    state.flags.rourke === "stopped" ? { who: "lena", say: "Is Rourke's chart still in there?", answer: "Lena: It still reads: treatment stopped, by order. I haven't amended it. Both entries stand." }
      : { who: "lena", say: "Does it hurt?", answer: "Lena: On ladders. So I've gone off ladders." },
    { who: "sela", say: "Are you all right, Sela?", answer: "Sela: I would rather know. I understand if others would not. They may be angry with the ice. They should not be angry with Jiro." }
  ],
  act3_lethal_lena_clock: () => lenaSaysNo() ? [whyNotHere("lena", "Why won't you do it for me?")].filter(Boolean) : [
    { who: "lena", say: "How long have you known?", answer: "Lena: Since the first night. I'd hoped to be wrong. I'm not, usually." },
    whyNotHere("lena", "What have I done?", { who: "lena", say: "Which would you pick?", answer: "Lena: I'm the patient. You don't ask the patient. She's biased." })
  ],
  act3_vault_face: () => [
    { who: isAlive("sela") ? "sela" : "elias", say: "How long will it take?", answer: isAlive("sela") ? "Sela: More than three hundred years. I have not made plans for after." : "Elias: More than three hundred years. I won't see it. I'll leave the list somewhere tidy." }
  ],
  observation_nightshift: () => [
    { who: "jiro", say: "Do you miss Earth?", answer: "Jiro: I miss knowing what day it was without having to work it out." }
  ],
  vess_signal: () => [
    { who: "elias", say: "Could it be a trick?", answer: "Elias: It could. Eleven months is a long time to keep up a trick." }
  ],

  // the late alarms (SUN-LATE-ALARMS-TALK-01)
  tomas_break: () => [
    { who: "tomas", say: "How long has it been like this?", answer: "Tomas: A good while. In the annex there was only me to let down, and I let myself off." }
  ],
  act3_lethal_tomas_cost: () => tomasPaysForVault() ? [] : tomasSaysNo() ? [whyNotHere("tomas", "Why won't you go?")].filter(Boolean) : [
    { who: "tomas", say: "What's in the annex?", answer: "Tomas: The roots, and the algae, and the trays that I carried home. There are things in there that there aren't any more of, anywhere." },
    whyNotHere("tomas", "Why won't you go?", { who: "tomas", say: "Why does it have to be you?", answer: "Tomas: Because otherwise I'd be in here, listening to how it went for somebody else. I've done that job." })
  ],
  act3_lethal_elias_order: () => eliasInside() ? [] : [
    { who: "elias", say: "What's on the other side of it?", answer: "Elias: Outside. On this side it's the berths, and whoever's off shift." },
    whyNotHere("elias", "Why won't you go in?", { who: "elias", say: "Couldn't somebody else go in?", answer: "Elias: Yes. Then I'd be the one out here, not opening the door. No." })
  ],
  act3_lethal_mira_board: () => [
    { who: "mira", say: "What's the reserve for?", answer: "Mira: This. It's the last cold that we've got. If it happens again, there won't be anything to put in." },
    whyNotHere("mira", "Why won't you go in?", { who: "mira", say: "How sure are you about the suit?", answer: "Mira: Very. I'd like to be wrong. I went through it looking for where I was wrong." })
  ],
  // SUN-OPINIONS-03: only from somebody who's wary of you.
  wire: () => [whyNotHere("amara", "Why won't you come out?")].filter(Boolean),
  rounded: () => [whyNotHere("jiro", "Why won't you give it to me?")].filter(Boolean),
  red_light: () => [whyNotHere("sela", "Why won't you, with me?")].filter(Boolean),
  good_night: () => [whyNotHere("vess", "Why won't you talk to it?")].filter(Boolean),
  act3_crisis_declare: () => [
    { who: "mira", say: "Which one's worse?", answer: "Mira: The air's faster. The vault's bigger. I tried to make that into one number, and I couldn't." },
    { who: "elias", say: "What would you do?", answer: "Elias: The vault. We can fight for the air. We're awake." }
  ],
  breath_hub: () => [
    { who: "mira", say: "How long have we got?", answer: "Mira: It eats a filter every six hours. A change takes me four. That holds until I need to sleep." }
  ],
  custody_hub: () => [
    { who: "mira", say: "What happens if we wait?", answer: "Mira: It goes up a degree a shift. They stop being any good, one row after another, starting from the outside." }
  ]
};
for (const [id, asks] of Object.entries(SCENE_ASKS)) scenes[id].asks = () => asks().filter(ask => isAlive(ask.who));
