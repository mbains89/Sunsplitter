// Sunsplitter — scenes-174.js
// SUN-PLANET-YEAR-04: part four of the year on the ground, Lena's chair. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: chair_hands, chair_winter
// SPINE: long_page (src/scenes-173.js) → chair_hands → chair_winter → chair_toe → chair_out → chair_race (175) → born_glass (176).
// PRECONDITIONS: as in src/scenes-171.js, with the snow over.
// STATE WRITES: flags.chair_say (doc | two | sick), flags.chair_lead (table | you | own).
// DEATH EXPOSURE: none. Lena stops working, and lives: only an order or a refusal may cost a life after the landing, one at most, and that's long_lamp's (Manraj, board q215, 2027-01-02).
// DEAD SPEECH/APPEARANCE: every speaker is one of the living. Where Lena has died there's her chair, and her cards.
// IMAGE: REUSE images/medbay_dim_empty.jpg and images/faction_split.jpg (people-free). Wanted: an empty chair with arms, in the warm house.
// CHRONOLOGY: days two hundred and four, and two hundred and twelve.
// ═════════════════════════════════════════════════════════════════

// Whose work it is now: "you", or one of the living. Whoever was learning may have been lost to the snow.
function chairDoc() {
  const was = state.flags.year_doc;
  if (was === "you") return "you";
  if (was && was !== "lena" && crew[was] && isAlive(was)) return was;
  return ["sela", "elias", "mira", "amara", "vess", "tomas", "jiro"].find(who => isAlive(who) && who !== childWho()) || "you";
}
const chairMissed = () => { const was = state.flags.year_doc; return was && was !== "you" && was !== "lena" && crew[was] && !isAlive(was) ? was : ""; };
// Whose hand it is this time: somebody who isn't the doctor, or the newest mother if it can be helped.
function chairSick(turn = 0) { const list = ["jiro", "tomas", "elias", "vess", "amara", "mira", "sela"].filter(who => isAlive(who) && who !== chairDoc() && who !== childWho()); return list[turn % (list.length || 1)] || yearHere().find(who => who !== chairDoc() && who !== "lena") || ""; }

const CHAIR_LENA = `Lena: That's me done. Don't look like that, it's a hand, not a funeral. I'm going to sit in that chair, and shout. Somebody else can hold things that are sharp.`;
// What they say when it's put in their hands. [with Lena there to shout, without her]
const CHAIR_DOC = {
  sela: ["I can do the stitch. I am not afraid of the stitch. I am afraid of the day when there are two people, and one of me.", "I have done it by myself since she died. I talk to her chair. I need somebody to tell me who decides, because the chair does not."],
  elias: ["I can sew. I can follow a card. What I can't do is decide who waits. I want to know who does that.", "I've run it off her cards for a hundred and fifty days. Nobody's checked me. I don't like that. Somebody should."],
  mira: ["I can do the hand. I know how hands go together. I don't know how you say no to somebody who's frightened. Is there a card for that?", "I've made six mistakes. I've written them up. None of them mattered. I want to know who's going to tell me when one does."],
  amara: ["I'll do it, love, I'll do it. Only who do I ask, when I don't know? She just looks at them and knows. I look at them and think, oh God.", "I've been making it up, love. Did you not know? Half the time I'm making it up, and I go round the back after and shake."],
  vess: ["I can hold the needle! I've done oranges! I mean, I've done pictures of oranges. Who do I call, if it goes wrong? There's always been somebody to call.", "I read the card, and I do what it says, and I say, this is the doctor speaking, and there's nobody else on the channel. I don't like that bit."],
  tomas: ["I don't mind the blood. It's being the one that they look at. You know how people look at a doctor. I'd sooner be the one with the soup.", "I've managed, I think. Nobody has had to be brave about anything big. I lie awake and think about what I'd do if they had to."],
  jiro: ["I've learned it all in order. It doesn't happen in order. I'd like to know, before it does, who it is that says go.", "I've kept a list of what I didn't know. It's four pages. I thought that somebody else ought to have seen it."]
};
// She's gone, and so is the one who'd learned it from her cards. It has been weeks, not months.
const CHAIR_NEW = { sela: "I have done it by myself since the snow. I read the cards out loud to her chair. I need somebody to tell me who decides, because the chair does not.", elias: "I've run it off her cards since the snow. Nobody's checked me. I don't like that. Somebody should." };
const CHAIR_TOLD = {
  doc: { sela: `Then I will decide. I will be wrong one day. I want you all to have heard me say so.`, elias: `Mine, then. Understood. If I say no, it's no. That means you as well.`, mira: `All right. I'll put it on the door. IF I SAY SIT DOWN, SIT DOWN.`, amara: `Well, God help the lot of you. Right so. Who's got a cough that they haven't told me about?`,
    vess: `Me? By myself? Received. I'm going to go and be sick, and then I'll be the doctor.`, tomas: `If you think so. I'd better get a proper chair. People don't believe you if you're standing up.`, jiro: `I'll accept that. I'd like it put in the log that I hesitated.` },
  two: { sela: `That is good. I would like to have somebody to disagree with. It makes the floor feel harder.`, elias: `Two yeses. Same as a launch key. I like that.`, mira: `Two signatures. That's how you'd do it for a reactor. I'd have asked for three.`, amara: `So I get to have a row before I do it, and not after. That's a great comfort, I mean it.`,
    vess: `Somebody on the other end! Every time! Yes. I can do it like that.`, tomas: `Oh, that's a weight off. I'd have gone and asked somebody in any case. Now I needn't look as if I was borrowing sugar.`, jiro: `It'll be slower. I find that I don't mind. I've never been hurt by slower.` },
  sick: { sela: `Then my work is to tell them the truth. That is harder than the needle. I think that it is also right.`, elias: `Their skin. Their say. I tell them what's what, and I do as I'm told. I know how to do that.`, mira: `I'd have to explain things. I'd have to draw them. I can do that. Everybody would have a drawing.`, amara: `And what if they're a fool, love? I've met this crew. All right. I'll tell them that they're a fool, and then I'll do it.`,
    vess: `So I say what I can see, and they say what they want. That's just a good radio call, isn't it?`, tomas: `I should like that. Most people know, if you let them get to the end of the sentence.`, jiro: `I'll prepare the figures. They needn't look at them. People like to know that there are some.` }
};

// Is it over? Nobody on this world can see it end.
const WINTER_ASKS = {
  tomas: `Tomas: I only wondered if anybody knew. I've been saving a jar of something for when it's over, and I don't like to open it on the wrong day.`,
  amara: `Amara: Is that it done, so? The winter? Because I've been good, and I was only being good till the end of it.`,
  lena: `Lena: I said that I'd be the one to say when. I've looked at everybody's gums. It's over, if you want it to be. It's not a medical question.`,
  sela: `Sela: I would like to know if the winter is over. I made some promises that were only for the winter.`, vess: `Vess: How do you tell? On a ship there's a bell. Does somebody ring something?`,
  mira: `Mira: The pressure's been level for forty days. That's all that I can give you. There isn't a gauge for over.`, jiro: `Jiro: I've ruled a line across the log. I haven't written anything on it. I thought that I ought to ask.`, elias: `Elias: Somebody has to call it. Is it done, or isn't it?`
};
const winterAsker = () => ["lena", "tomas", "amara", "sela", "vess", "mira", "jiro", "elias"].filter(isAlive)[sharedPick(Math.min(3, yearHere().length))] || yearHere()[0] || "";
const WINTER_SAYS = {
  table: { lena: `Good. I like a vote. It gives me somebody to be rude to.`, elias: `Then it's done. I'd got used to it being you. I'll get used to this.`, mira: `That's agreed. I've allowed two hours for supper. I've stopped minding.`, tomas: `I'll make the long table longer, then. I've been hoping for a reason.`, amara: `God help us, we're a parliament. I'm putting myself down for Minister of Beans.`,
    jiro: `I'll rule some more columns. There's one for people who've changed their minds.`, sela: `I am glad. I want you to sit with us, and not at the end.`, vess: `I vote yes! Is that how it works? Did I do it right?` },
  you: { lena: `Six months. Then I want it back, whatever it is. And you're to sleep.`, elias: `You've done it well enough. I'd sooner it was somebody. Till the year's out, then. Say when it stops.`, mira: `I can work with that. Keep telling me why. That's the part that I'd miss.`, tomas: `I don't mind it. I like to know whose face to look at. You'll still do your share of the peeling?`, amara: `Ah, go on. You've the voice for it. But the day that you stop asking us, I'll have your chair out in the snow.`,
    jiro: `I'll leave the word in the log, then. I had my eraser out. I don't mind.`, sela: `I said that it was only for the winter. I will say it again, for the next one. I want you to hear me choosing.`, vess: `Good! I like it when there's one voice on the channel. As long as it says "over."` },
  youno: { lena: `No. You did your shift. Go off duty. I'm told that it's good for people.`, elias: `No. We've done without it, or we've had enough of it. Either way. It's finished.`, mira: `No. I went back over the year. It went better on the days when we'd all been asked. I can show you.`, tomas: `I don't think so, Commander. I think we'd rather not go back. You'll have a cup of tea, won't you?`, amara: `No, Commander. And it's not a no with knives in it. It's only a no. Sit down.`,
    jiro: `I'm afraid that I've already rubbed the word out of the log. I did it while you were talking. I'm sorry. I pressed rather hard.`, sela: `No. I do not say it to hurt you. I have got used to being asked, and I will not give it back.`, vess: `No, thank you. I said that quite well, didn't I? I've been getting better at it.` },
  own: { lena: `Then I'm in charge of this chair. Nobody else is to sit in it. That's the law.`, elias: `I do the doors. Everybody knows who does the doors. That's enough.`, mira: `I've got the heater, the pipe and the sled. I'd like somebody else to want the pipe.`, tomas: `I've only ever wanted the one pot. I think that it'll do nicely.`, amara: `Every one of us a king, and nobody to empty the bucket. I'll do the bucket. I'm king of the bucket.`,
    jiro: `I've got the calendar. People do come and ask me what day it is. I find that I look forward to it.`, sela: `I will look after the names. Nobody gave it to me. I have been doing it, and so it is mine.`, vess: `I do the radio, and the good mornings! Can that be a job? I've made it a job.` }
};
// Only from people who've let you go on deciding all this time, and haven't lost anybody by it.
const winterGranted = () => state.flags.year_lead === "you" && !longLost() && yearWill(yearAngriest());
// Who decides things on the ground, as it is now.
function chairLead() { const f = state.flags; return f.chair_lead === "you" ? (winterGranted() ? "you" : "table") : f.chair_lead || f.year_lead || "table"; }

registerScenes({

  // PRE: long_page | WRITES: chair_say, by choice | DEATH: none | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  chair_hands: {
    image: "images/medbay_dim_empty.jpg",
    text: () => {
      const lena = isAlive("lena"), doc = chairDoc(), sick = chairSick(), missed = chairMissed(), name = doc === "you" ? "You" : crewFirstName(doc);
      return [
        lena ? `Day two hundred and four. ${sick ? crewFirstName(sick) : "Somebody"} has a cut that wants two stitches. Lena has had the needle in her hand for a minute, and she hasn't started. You can all see why. The end of it is drawing little circles in the air.`
          : `Day two hundred and four. ${sick ? crewFirstName(sick) : "Somebody"} has a cut that wants two stitches. ${doc === "you" ? `You put them in, out of the card.` : `${name} puts them in, out of the card.`} Lena's chair is where it always was. Nobody sits in it. People put their coats on it, and then they take them off again.`,
        lena ? `She holds it out, handle first, without looking, to ${doc === "you" ? `you` : name}.` : ``,
        lena ? CHAIR_LENA : ``,
        missed ? `${lena ? `It was going to be ${crewFirstName(missed)}, who'd learned all of it.` : `It was ${crewFirstName(missed)}'s work, until the snow.`} There's a stone at halfway with a needle stuck in the ice beside it.` : ``,
        doc === "you" ? `So you're the doctor. You've got ${LAMPS_NUMBER[yearHere().length] || "eight"} people, a drawer of cards, and ${lena ? `a voice from a chair, telling you to stand up straight` : `nobody to tell you that you're doing it wrong`}.` : `${name}: ${!lena && missed && CHAIR_NEW[doc] || CHAIR_DOC[doc][lena ? 0 : 1]}`,
        `One day it'll be worse than two stitches. Who decides then?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const lena = isAlive("lena"), doc = chairDoc(), you = doc === "you", name = you ? "You" : crewFirstName(doc), sick = chairSick();
      const go = (key, text, reply) => ({ text, next: "chair_winter", flag: { chair_say: key }, ...(you ? {} : { affinity: { [doc]: 2 } }), reply });
      const says = key => you ? [] : lampsSay(doc, CHAIR_TOLD[key][doc]), shout = line => lena ? lampsSay("lena", line) : [];
      return [
        go("doc", you ? "You do. It's what a doctor's for." : `${name} does. Nobody votes on it, and nor do you.`, [...says("doc"), ...shout(`Good. A ward's not a parliament. I'll only shout if it's wrong, or if I'm bored.`), ...(you && !lena ? [`Nobody argues. They look at you for a bit longer than they usually do. That night three people come to you with things that they've had for weeks.`] : []), `${you ? `You sit down in the chair, to see what it's like. It's too low.` : `${name} sits down in the chair, just to see.`} Nobody says anything. ${lena ? `"Not that one," says Lena. "That one's mine. Get your own."` : `It creaks exactly as it used to.`}`].slice(0, 3)),
        go("two", "Two people have to say yes. Every time.", [...says("two"), ...shout(`In my day it was one tired woman at four in the morning. Yours is better. I'm not putting that in writing.`), `You cut a card in half. ${you ? `You keep the one half` : `${name} keeps the one half`}, and the other goes round, a week at a time. It's amazing how carefully people listen to a cough when they've got half a card.`].slice(0, 3)),
        go("sick", "Whoever's ill. The doctor tells them the truth.", [...says("sick"), ...shout(`They'll get it wrong. I'd have got it wrong. It's still theirs. I let somebody have that once, and I've never been sorry.`), `"Then I'd like it noted that I want a smaller needle," says ${sick ? crewFirstName(sick) : "somebody"}, who's still sitting there, holding out a hand.`].slice(0, 3).map(l => sick === "sela" && typeof l === "string" ? l.replace("I'd like", "I would like") : l))
      ];
    }
  },

  // PRE: chair_hands | WRITES: chair_lead, by choice | DEATH: none | IMAGE: REUSE images/faction_split.jpg (people-free)
  chair_winter: {
    image: "images/faction_split.jpg",
    text: () => {
      const f = state.flags, who = winterAsker();
      return [
        `Day two hundred and twelve, at supper. ${f.long_go === "all" ? `There isn't a table that's long enough, so there are two, and a door laid across them.` : `It's the night that both houses eat together. They've taken to it since the snow.`}`,
        who ? WINTER_ASKS[who] : ``,
        `People laugh. Then they stop, and they look at you. ${{ you: `You said on day forty-one that you'd decide things until the winter's over. Nobody has forgotten it. Nobody has said it before tonight, either.`, table: `On day forty-one you put the list in the middle of the table. They've voted on everything since then, down to the soap. Nobody has ever voted on this.`, own: `On day forty-one you tore up the list. Everybody has run their own work since then. But nobody's work is to say when a winter ends.` }[f.year_lead] || ``}`,
        `There isn't a thaw. There isn't any sun. It'll be over when somebody says so.`,
        `What do you tell them?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const asker = winterAsker(), voices = key => { const out = yearHere().filter(who => who !== asker), angry = yearAngriest(); return key === "youno" ? [angry && angry !== asker ? angry : out[0]].filter(Boolean) : out.slice(0, 2); };
      const go = (key, text, reply) => ({ text, next: "chair_toe", flag: { chair_lead: key }, reply }), ok = winterGranted(), was = state.flags.year_lead;
      const say = key => voices(key).flatMap(who => lampsSay(who, WINTER_SAYS[key][who]));
      return [
        go("table", was === "table" ? "Vote on it, like everything else. It's over." : "Everybody decides, from tonight. It's over.", [was === "table" ? `The hands go up. There's one against. It turns out that somebody was asking for the salt.` : `You take the knife, and you scratch COMMANDER off the back of your chair. It takes a while. Somebody passes you a better knife.`, ...say("table")].slice(0, 3)),
        go("you", was === "you" ? "It isn't over yet. You'll go on a bit longer." : "You'd like to decide things again. It's over.", ok ? [`Nobody says anything for a moment. They look at each other, and you can see it going round.`, ...say("you")].slice(0, 3) : [`It goes so quiet that you can hear the stove. You've asked. You did ask.`, ...say("youno"), `So it's the table, from tonight. ${[voices("youno")[0]].filter(Boolean).map(crewFirstName)[0] || "Somebody"} moves up, and there's room for you in the middle, and you take it.`]),
        go("own", was === "own" ? "It's over when you think so. That's yours, too." : "Everybody knows their own work by now. It's over.", [`There's a silence while they all think about what that is.`, ...say("own")].slice(0, 3))
      ];
    }
  }
});
