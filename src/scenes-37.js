// Sunsplitter — scenes-37.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: lena/mira shower + rear set
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  lena_shower: {
    get text() {
      if (!isAlive("lena") || !state.romance.lena) {
        return `There's nobody in the shower.`;
      }
      return `There's a shower off the blister, about the size of a cupboard, that was put there for people coming in out of suits. Lena gets in first, and swears, and then the water warms up. "Well, come on," she says. "I'm not doing my own back."

You do her back. There isn't room to do it from any distance. She stands with both hands flat on the wall and her head down and the water going everywhere, and she doesn't tell you to be careful, and she doesn't tell you to hurry. You can count her ribs. You don't let her see you doing it. Then she turns round, all of her, shining wet, with her hair in her eyes, and does your front. She's extremely thorough. She says it's the training.

"They'll make up the rest of it, whatever we tell them," says Lena. "They won't think of this bit."

She turns the water off herself. She stands there dripping, and listens to it go down the drain.`;
    },
    get choices() {
      const next = state.past_known ? "pursuit_window" : "past_leak";
      if (!isAlive("lena") || !state.romance.lena) {
        return [{ text: "Leave.", next }];
      }
      return [
        { text: "\"I'll find you some more time.\"", next, flag: { said_rinse: "time" }, effects: { cohesion: 2 }, affinity: { lena: 4 }, reply: [{ who: "lena", text: `"Find it, then," Lena says. "Until you do, the prognosis stands as charted. I don't amend a chart on intent."` }] },
        { text: "Don't say anything. Find her a towel.", next, flag: { said_rinse: "towel" } }
      ];
    },
    onEnter: () => {
      const next = state.past_known ? "pursuit_window" : "past_leak";
      if (!isAlive("lena") || !state.romance.lena) return next;
      state.flags.lena_shower_done = true;
    },
    image: "images/shower_lena.jpg"
  },

  mira_shower: {
    get text() {
      if (!isAlive("mira") || !state.romance.mira) {
        return `There's nobody in the shower.`;
      }
      return `The shower's behind the console. It's for getting coolant off people. She pulls you in after her by the wrist, and it comes on hot, and hard, from three sides.

"We've got four minutes at this pressure," says Mira. She spends the first of them on the grease. She does it properly, in rows, down your chest and along your hips, with her wet breasts sliding against your arm every time that she reaches for the soap. Then there isn't any more grease. She looks for some. "I seem to have three minutes over," she says.

She uses them. By the end of it you're both holding on to the same pipe.

It cuts out by itself. She gets the water log down off its hook, with nothing on, and drips on it. FOUR MINUTES, she puts. "That's for the water," says Mira. "The rest of it's not in the log."`;
    },
    get choices() {
      if (!isAlive("mira") || !state.romance.mira) {
        return [{ text: "Leave.", next: "pursuit_window" }];
      }
      return [
        { text: "\"I want more of this. I don't mind who knows.\"", next: "pursuit_window", flag: { said_steam: "known" }, effects: { cohesion: 2 }, affinity: { mira: 5 }, reply: [{ who: "mira", text: `"They'll all know by breakfast," says Mira. "I worked that out before I kissed you. Then I kissed you."` }] },
        { text: "Stay in the steam until it's gone.", next: "pursuit_window", flag: { said_steam: "gone" } }
      ];
    },
    onEnter: () => {
      if (!isAlive("mira") || !state.romance.mira) return "pursuit_window";
      state.flags.mira_shower_done = true;
    },
    image: "images/shower_mira.jpg"
  },

  lena_rear: {
    get text() {
      if (!isAlive("lena") || !state.romance.lena) {
        return `There's nobody here.`;
      }
      return `She doesn't button it. She takes the coat off again, and goes to the basin across the corridor to wash, and she doesn't bother to shut the door in between. She comes out of there dripping, and stops with her back to you, reading her own sign. SURGERY IN PROGRESS.

"I ought to take that down," says Lena. She doesn't.

You look at her. There's the long line of her back, with the water running down it, and the marks of your fingers on both her hips. She knows that you're looking. She stands up a bit straighter for it.

"That's the version that they don't get," she says to the sign. "The rest of it's already on the board."`;
    },
    get choices() {
      if (!isAlive("lena") || !state.romance.lena) {
        return [{ text: "Leave.", next: "prom_make_lena_ag" }];
      }
      return [
        { text: "Get her the coat, and go.", next: "prom_make_lena_ag", affinity: { lena: 5 } },
        { text: "Stay there a minute longer, and then go.", next: "prom_make_lena_ag" }
      ];
    },
    onEnter: () => {
      if (!isAlive("lena") || !state.romance.lena) return "prom_make_lena_ag";
      state.flags.lena_rear_done = true;
    },
    image: "images/rear_lena.jpg"
  },

  mira_rear: {
    get text() {
      if (!isAlive("mira") || !state.romance.mira) {
        return `There's nobody here.`;
      }
      return `Mira gets up to see to the wall lamp, which has been flickering. She does it with nothing on. It takes her one turn of the wrist. Then she stays there, with one hand on the bracket and the light coming down over her shoulders, and the creases of the sheet all down her back.

"This part isn't in the record," she says. "I stopped it at the end of the entry." She looks round at you over her shoulder. "You're only looking."

You tell her that you are.

"All right," says Mira. She turns back to the lamp. "I'll say when."

It's a long time before she says when.`;
    },
    get choices() {
      if (!isAlive("mira") || !state.romance.mira) {
        return [{ text: "Leave.", next: "debt_notice" }];
      }
      return [
        { text: "Walk out of there with her, before anybody's up.", next: "debt_notice", affinity: { mira: 5 } },
        { text: "Stay a minute longer, and then go.", next: "debt_notice" }
      ];
    },
    onEnter: () => {
      if (!isAlive("mira") || !state.romance.mira) return "debt_notice";
      state.flags.mira_rear_done = true;
    },
    image: "images/rear_mira.jpg"
  },

  amara_rear: {
    get text() {
      if (!isAlive("amara") || !state.romance.amara) {
        return `The bay is empty. The trays keep their own time.`;
      }
      return `Amara goes off down between the beds with nothing on, to see how everything's getting along. ${state.flags.trays_dead ? "She puts a finger in the dirt, and she moves a label" : "She turns a leaf over, and she pinches the top out of something"}. There's soil on the backs of her knees${state.pursuit.amara ? ", and a red line across her hips in the shape of a tray rail" : ", and a perfect print of your hand on her behind"}, and she couldn't be more at home. She looks back at you over her shoulder.

"Is it my ${state.flags.trays_dead ? "dirt" : "beans"} you're looking at, or my backside?" says Amara.

You tell her.

"Right so," she says. She goes on down to the far end, and she comes back by the long way round. "The crew can have the rest of it. They'll have it whatever we do. But that was only for you."`;
    },
    get choices() {
      if (!isAlive("amara") || !state.romance.amara) {
        return [{ text: "Leave.", next: "prom_make_amara_ag" }];
      }
      return [
        { text: "Walk out of there with her, soil and all.", next: "prom_make_amara_ag", affinity: { amara: 5 }, lean: { living: 1 } },
        { text: "Say good night, and go before anybody comes round.", next: "prom_make_amara_ag" }
      ];
    },
    onEnter: () => {
      if (!isAlive("amara") || !state.romance.amara) return "prom_make_amara_ag";
      state.flags.amara_rear_done = true;
    },
    image: "images/rear_amara.jpg"
  },

  sela_rear: {
    get text() {
      if (!isAlive("sela") || !state.romance.sela) {
        return `There's nobody here.`;
      }
      return `Sela opens the door and looks out. There's nobody there. She walks out into the corridor with nothing on, as far as the next frame, and stands there with her back to you and her feet together, and her hair down between her shoulder blades.

"It is colder than I had expected," she says. Then she looks round, over her shoulder, to see whether you're looking. You are. You couldn't be doing it any harder.

"Good," says Sela. "People look at me, and then they wait for me to say something holy. You are not waiting for that at all."

She comes back at the same speed that she went. She doesn't hurry for the door.`;
    },
    get choices() {
      if (!isAlive("sela") || !state.romance.sela) {
        return [{ text: "Leave.", next: "debt_notice" }];
      }
      return [
        { text: "Go, and let them talk.", next: "debt_notice", affinity: { sela: 5 }, lean: { living: 1 } },
        { text: "Warm her up a minute longer, and then go.", next: "debt_notice" }
      ];
    },
    onEnter: () => {
      if (!isAlive("sela") || !state.romance.sela) return "debt_notice";
      state.flags.sela_rear_done = true;
    },
    image: "images/rear_sela.jpg"
  }
});
