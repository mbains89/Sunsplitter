// Sunsplitter — scenes-37.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: lena/mira shower + rear set
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  lena_shower: {
    get text() {
      if (!isAlive("lena") || !state.romance.lena) {
        return `The rinse station is empty. The moment has already closed.`;
      }
      return `The observation blister has a rinse station that still works. She does not wait for invitation. Water is cold, then warmer. Skin under the spray, the marks still visible, her back to you for a long moment before she turns and rinses the last of the sweat from her collarbones.

"This is the part that is not for the crew," she says. "The rest of it they will invent whether you give them details or not."

She shuts the water off herself. The clock is still running.`;
    },
    get choices() {
      const next = state.past_known ? "pursuit_window" : "past_leak";
      if (!isAlive("lena") || !state.romance.lena) {
        return [{ text: "Leave.", next }];
      }
      return [
        { text: "Tell her you will find a way to buy her more time.", next, effects: { cohesion: 2 }, affinity: { lena: 4 }, reply: [{ who: "lena", text: `"Find it, then," Lena says. "Until you do, the prognosis stands as charted. I don't amend a chart on intent."` }] },
        { text: "Say nothing. The body already said enough.", next }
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
        return `The engineering rinse is empty. The moment has already closed.`;
      }
      return `There is a rinse station off the engineering console that still holds pressure. She pulls you into it without ceremony. Water over skin, ozone and heat, her hands still exact even when they are not working the board.

"Four minutes of hot water at this pressure," she says. "I am logging the water. Not this."

She turns the water off. The bay is waiting.`;
    },
    get choices() {
      if (!isAlive("mira") || !state.romance.mira) {
        return [{ text: "Leave.", next: "pursuit_window" }];
      }
      return [
        { text: "Tell her you want more of this, whatever the public cost.", next: "pursuit_window", effects: { cohesion: 2 }, affinity: { mira: 5 }, reply: [{ who: "mira", text: `"The public cost is not zero," Mira says. "I ran that number before I kissed you. I am still here."` }] },
        { text: "Hold the silence a moment longer. Then leave together.", next: "pursuit_window" }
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
        return `The bay is empty. The moment has already closed.`;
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
        { text: "Accept the accuracy. Leave on her terms.", next: "prom_make_lena_ag", affinity: { lena: 5 } },
        { text: "Hold the silence a minute longer. Then go.", next: "prom_make_lena_ag" }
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
        return `The bay is empty. The moment has already closed.`;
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
        { text: "Accept the accuracy. Leave with her before the corridor fills.", next: "debt_notice", affinity: { mira: 5 } },
        { text: "Match her silence a moment longer. Then go.", next: "debt_notice" }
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
        { text: "Match her honesty. Leave the bay together.", next: "prom_make_amara_ag", affinity: { amara: 5 }, lean: { living: 1 } },
        { text: "Say less. Leave before the next status walk.", next: "prom_make_amara_ag" }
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
        return `The bulkhead is unmarked tonight. The moment has already closed.`;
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
        { text: "Accept that cost. Leave before the corridor invents the rest.", next: "debt_notice", affinity: { sela: 5 }, lean: { living: 1 } },
        { text: "Match her silence a minute longer. Then go.", next: "debt_notice" }
      ];
    },
    onEnter: () => {
      if (!isAlive("sela") || !state.romance.sela) return "debt_notice";
      state.flags.sela_rear_done = true;
    },
    image: "images/rear_sela.jpg"
  }
});
