// Sunsplitter — scenes-33.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: pursuit_amara + sex + pursuit_sela + sex
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  pursuit_amara: {
    text: `The bay's dark, apart from one lamp, and Amara's holding it. It's one of the long grow tubes, on its lead, and she's got it in front of her, and she's got nothing else on at all.

"I was changing it," she says. "Then I heard your boots, and I thought, well. Save time."

She doesn't put it down. You can see every freckle that she has from here. "Stop there a minute, love. The first night doesn't give anybody a vote on the second. That's you as well. But I'm not a free hour. I'll not be the Commander's soft place that costs the ship nothing."

She tips the light over toward the panel. There's a compartment gone bad behind the end racks, and it's down to be vented this watch. The roots in it are still good. "Give me the one cycle and I'll have them out," says Amara. "The clean air drops a bit, and somebody'll feel that. So it goes on the board with your name on it, who asked, and what for. No quiet word."

The house key's on the shelf beside her. The lamp hums. "And that's the price of me," she says. "There's people paid more for worse."`,
    choices: [
      { text: "Delay the vent and claim it publicly. Stay.", next: "pursuit_amara_sex", effects: { supplies: -4, integrity: -2, cohesion: -3 }, lean: { living: 3 }, affinity: { amara: 12, elias: -4, jiro: -3 }, trust: { amara: 6 }, flag: { pursuit_amara_cost: "vent_delay", amara_vent_delayed: true } },
      { text: "Negotiate: delay half a cycle, still claim it, still stay.", next: "pursuit_amara_sex", effects: { supplies: -2, cohesion: -1 }, lean: { living: 1 }, affinity: { amara: 8 }, flag: { pursuit_amara_cost: "half" } },
      { text: "Refuse. Let the compartment vent. You won't have the garden pay for your evening.", next: "debt_notice", affinity: { amara: 2 }, mark: { amara: "pursuit_declined" },
        reply: [{ who: "amara", text: `"That's fair," says Amara. She hangs up the lamp, and gets into her shirt, and lets the compartment go, and stands there listening to it. "Somebody ought to say good night to the lettuce," she says. "You can stay for that."` }] }
    ],
    onEnter: () => { if (!isAlive("amara")) return "pursuit_window"; },
    image: "images/lingerie_amara.jpg"
  },

  pursuit_amara_sex: {
    get text() {
      let t = `"The panel'll want your voice for it," says Amara. "Let it ask."

She hangs the lamp on its hook. Then she turns her back on you, and gets hold of the tray rail with both hands, and looks at you over her shoulder until you've got the idea. She's wet already. She tells you so, and she tells you whose fault it is. You get an arm round her waist, and your mouth on the back of her neck, and when you push into her she says "Oh, now," as if you'd finally said something sensible. The whole rack starts to rattle, all the way down. She pushes back. She says harder. She says that if you have her seedlings on the floor she'll murder you.

That's when the panel chimes. It wants the Commander to confirm the delay, and to state a reason.

"Go on," says Amara. She doesn't stop. If anything she's worse. "Tell the nice panel."

You confirm the delay. It takes you two goes. You give the reason as "living stock," in a voice that you've never heard before, and Amara laughs so hard that it takes the rest of her with it. You can feel it go right through her, the laughing and the other thing, one after the other and then both at once. She drags your hand round to the front, where she wants it, and keeps it there till it's done. You don't last long after that. Nobody could.

Then you do the roots. You do them on your knees behind the end racks, the two of you, with no clothes on, up to the elbows in it, by the light of the one lamp. She has put the key back on. It's all that she has put on.\n\n`;
      if (state.flags.pursuit_amara_cost === "vent_delay") {
        t += `"If they ask, tell them the truth," she says. "I put off a bad vent to keep the roots alive, and you claimed it while you were inside me. It's in the log, love. They can hear it in your voice. I'll not be editing it."\n\n`;
      } else {
        t += `"Half a cycle's still a choice, love," she says. "I've the half of them out, and the rest will have to take their chances. The board has your voice on it. I'll not keep anyone else's books on who you choose and what it costs."\n\n`;
      }
      t += `She puts a root in your hand. It's wet, and about as long as your thumb. "That's the one you paid for," says Amara. "Don't drop it."`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Match her honesty. Leave the bay together.", next: "prom_make_amara_ag", affinity: { amara: 8 }, lean: { living: 1 } },
        { text: "Say less than she did. Leave before the next status walk.", next: "prom_make_amara_ag", affinity: { amara: 4 } }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("amara") && !state.flags.amara_rear_done) {
        opts.push({ text: "Stay a moment longer. Watch her before either of you reaches for the key.", next: "amara_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("amara")) return "debt_notice";
      if (!state.pursuit.amara) {
        state.pursuit.amara = true;
        addAffinity("amara", 22);
        if (isAlive("tomas")) addAffinity("tomas", -8);
        if (state.flags.amara_vent_delayed) {
          remember("Amara claimed a second night and a public delay of a contaminated grow vent. The clean-air margin moved for living stock.");
        } else {
          remember("Amara claimed a second night and a partial vent delay. The board and the ledger both have a version.");
        }
      }
    },
    image: "images/afterglow_amara.jpg"
  },

  pursuit_sela: {
    text: `Sela is sitting on the bunk with her legs crossed, and a blanket in her lap, and nothing else. The pigment plate is on the floor, where you'd have to step over it.

"I did not dress," she says. "I would only have had to say all of it again."

She waits until you've shut the door. "You know the true version of me," says Sela. "I would like to know whether that was one measurement, or the start of a series." She holds up one hand. "There is a condition. I will say it before you come any closer. Afterward I will not want to.

"One day there may be a place in the vault, and only one of us to go in it. Neither of us may give an order to put the other there. What we are worth to everybody decides it, and nothing else does. If you stay, then you say so aloud, where the ship keeps things. I will not be your private exception. If this costs you nothing, then I am only somewhere soft for you to go, and I would rather be cold."

It is cold. The bulkhead behind her has frost in the corners. She moves the blanket a little to one side. It isn't a hint. Sela doesn't hint. She's making room.`,
    choices: [
      { text: "Speak the vow. Let the ship log it. Stay.", next: "pursuit_sela_sex", effects: { cohesion: 1 }, lean: { living: 2 }, affinity: { sela: 14, jiro: -2, elias: -2 }, trust: { sela: 9 }, flag: { pursuit_sela_cost: "vow", sela_vault_vow: "accepted" } },
      { text: "Negotiate: private vow between the two of you only, still stay.", next: "pursuit_sela_sex", lean: { living: 1 }, affinity: { sela: 10 }, trust: { sela: 5 }, flag: { pursuit_sela_cost: "private_vow", sela_vault_vow: "accepted" } },
      { text: "Refuse the vow. One measurement was the honest limit. Leave the plate.", next: "debt_notice", affinity: { sela: 3 }, mark: { sela: "pursuit_declined" }, flag: { sela_vault_vow: "refused" },
        reply: [{ who: "sela", text: `"Then it was one," says Sela. She moves the plate back to her own side. "Thank you for not saying the vow and hoping. I would have believed you, and that would have been worse."` }] }
    ],
    onEnter: () => { if (!isAlive("sela")) return "pursuit_window"; },
    image: "images/lingerie_sela.jpg"
  },

  pursuit_sela_sex: {
    get text() {
      let t = `"Last time I told you where," says Sela. "This time I will say nothing, and we shall see what you have kept."

You've kept all of it. There's the place under her ear. There's the inside of her elbow, which surprised you both. You go down her in the right order, with your mouth, and you don't hurry, and she lies there with her arms over her head and says nothing, as she promised, with more and more difficulty. You get to the place where she told you not to stop, and you don't stop. Her heels come up onto your back. She breaks her word then. It isn't a long speech.

"That was correct," she tells the ceiling, when she can. "There is one that you do not know." She pushes you over and shows you. She gets astride you, with her hair coming down round you both, and brings you into her, all the way, and then for once she isn't careful about anything. She's greedy, and she isn't a bit graceful, and she's smiling with the whole of her face. The bunk knocks on the bulkhead. After a while a pipe knocks back. She doesn't slow down for either of them. When it gets to her she puts her forehead on yours and keeps her eyes open, and it's you who has to shut yours.

Afterward she draws nothing on your skin. She folds the blanket, once, and puts it under your head.\n\n`;
      if (state.flags.pursuit_sela_cost === "vow") {
        t += `"The log has what you said," says Sela. "They will see it if they look, and I will not explain it to them for you. Neither of us gets a place by this." She thinks about that. "I find that I like it better, for not being worth anything."\n\n`;
      } else {
        t += `"You said it only to me," says Sela. "That is less than the log. I took it, so I will not complain of it. But do not tell it afterward as less than it was. I heard you, and it holds."\n\n`;
      }
      t += `There's a yellow circle on the bulkhead, from before any of this. She looks at it for some time, over your shoulder.

"Two," says Sela. "That is a series."`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Accept that cost. Leave before the corridor invents the rest.", next: "debt_notice", affinity: { sela: 9 }, lean: { living: 1 } },
        { text: "Match her silence a minute longer. Then go.", next: "debt_notice", affinity: { sela: 6 } }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("sela") && !state.flags.sela_rear_done) {
        opts.push({ text: "Stay. Let the silence hold a little longer before either of you moves.", next: "sela_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("sela")) return "debt_notice";
      if (!state.pursuit.sela) {
        state.pursuit.sela = true;
        addAffinity("sela", 24);
        if (isAlive("jiro")) addAffinity("jiro", -5);
        if (state.flags.sela_vault_vow === "accepted" && state.flags.pursuit_sela_cost !== "private_vow") {
          remember("Sela chose a second series and logged an irrevocable vow: no command privilege for vault places between you.");
        } else {
          remember("Sela chose a second series under a private vow only.");
        }
      }
    },
    image: "images/afterglow_sela.jpg"
  },

});
