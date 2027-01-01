// Sunsplitter — scenes-31.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: bond_lena + romance_amara_tomas + sex
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  bond_lena: {
    onEnter: () => shipInterrupts("bond_lena"),
    get text() {
      if (!isAlive("lena")) return `Medical is quiet in the wrong way.`;
      return `Lena is putting things away in a cabinet that has hardly got anything in it. She doesn't turn round.

"If you've come to be sorry, there's the door," says Lena. "If you've come because you don't want to sit on your own and do the sums, there's the chair."

${ventShadow("lena")}She shuts the cabinet, and leans on it, and looks at you. She doesn't say that it'll be all right. She has never said that to a patient, and she isn't going to start with herself.

"Or there's me," she says.`;
    },
    get choices() {
      if (!isAlive("lena")) return [{ text: "Leave.", next: "intimacy_window" }];
      return [
        { text: "Go over to her. You didn't come to be sorry.", next: "romance_lena_sex", affinity: { lena: 10 }, trust: { lena: 6 } },
        { text: "Take the chair, and keep her company.", next: "intimacy_window", affinity: { lena: 8 }, trust: { lena: 6 }, mark: { lena: "held_only" }, reply: [{ who: "lena", text: `You sit. She opens the cabinet again, and moves things about in it, and when there's nothing left to move, she sits down as well. "Ten minutes," says Lena. It's longer than that.` }] },
        { text: "Go, before it turns into something.", next: "intimacy_window", mark: { lena: "declined" }, reply: [{ who: "lena", text: `Lena goes back to the cabinet. When you're at the hatch, she says, "You could have sent a note."` }] }
      ];
    }
  },

  // PRE: Amara and recovered Tomas alive; hydroponics full; offered from intimacy_window / act3_spine_next
  // WRITES: privacy leave applies +3 cohesion/affinity, marks privacy_left, does NOT set romance.amara_tomas
  // Stay/sex remains the only writer of romance.amara_tomas. Interrupt does not write romance.
  // DEATH: no death writes | DEAD SPEECH/APPEARANCE: empty-bay fallback requires both alive; Tomas's
  //   spoken invitation renders only when isAlive("tomas") (alive and recovered at act2_tether_dock)
  // IMAGE: images/amara_tomas_invitation.jpg until the answer. Keep the kiss for romance_amara_tomas_sex.
  romance_amara_tomas: {
    get text() {
      if (!isAlive("amara") || !isAlive("tomas")) return `The bay is empty. Whatever might have been shared here is gone.`;
      // SUN-CONSENT-WORDING-01 (item 18, ruled 2026-11-25): both say yes out loud, each in their own voice.
      return `They're down at the far end, among the trays, and Tomas has his hand on Amara's waist. They don't jump apart when they see you. Nobody says that it isn't what it looks like.

Amara looks at you over his shoulder and holds it. "I'll not make you read it off my face, love. I want you here tonight, with the both of us. There's my yes, out loud, and I'll say it twice if once won't carry." She tips her head back against Tomas. "Now you. In words."

"I want you with us," says Tomas, as plainly as he says the names at the count. "Not over there by the hatch. In here, for all of it. I've been wanting to ask you for a good while, and every time I got as far as your door I found that I had a reason why it wasn't the night for it, and I've run out of those. Stay."

${spoonTogether() ? `"Mira's on until six," Amara adds, "and it was she who swapped the shifts, so you needn't be looking at the hatch."\n\n` : ``}"You can go, and there's no harm done," says Amara. "Or you can stay. What you can't do is stand there letting the heat out."`;
    },
    get choices() {
      if (!isAlive("amara") || !isAlive("tomas")) return [{ text: "Move on.", next: "intimacy_window" }];
      return [
        // SUN-PRIVATE-HOURS-01: the reply says the hour was theirs; debt_notice's later-return text
        // reports the corridor as it already was and charges nothing for this hour.
        { text: "Leave them to it, and shut the hatch quietly.", next: "debt_notice", effects: { cohesion: 3 }, affinity: { amara: 4, tomas: 4 }, mark: { amara: "privacy_left" }, reply: [`You shut it so quietly that you can hear Amara laughing on the other side.`] },
        { text: "Say yes, out loud, the same as they did.", next: "romance_amara_tomas_sex", effects: { cohesion: 4 } },
        { text: "Ask them to stop. There's enough trouble aboard.", next: "intimacy_window", effects: { cohesion: -3 }, affinity: { amara: -4, tomas: -4 }, mark: { amara: "interrupted" },
          reply: [`They stop. Tomas goes to look for his shirt.`, { who: "amara", text: `"Whatever you say, Commander," says Amara. She has never called you that in here before.` }] }
      ];
    }
  },

  romance_amara_tomas_sex: {
    text: `"Thanks be to God," says Amara. "I was getting cold."

Tomas asks first, about everything. He'd like to know if he may take your jacket off. He'd like to know if he may kiss you, and he does it slowly, with one hand under your jaw, as if you were something that he'd carried a long way and didn't want to drop. "May I?" says Tomas, with his fingers on your belt.

"He'll go on like that till Christmas," says Amara. She's behind you, with her chin on your shoulder, and she's got no more on than you soon will. "Say yes to the lot, love, and save us the night."

You say yes to the lot.

They've put sacks down between the racks. They get you onto them, all three of you naked, and for a time you don't know whose hands are whose, and then you stop trying to work it out. Amara's are the ones that know what they want. Tomas's are the ones that shake. He goes down you with his mouth, an inch at a time, with his eyes shut, like a man finding his way in the dark round a house that he's fond of, and when he gets to where he's going, he stays there. Amara has your head in her lap. She tells you what he's doing, as though you mightn't have noticed. She tells him where. Then she bends down and kisses you, so that whatever you had to say about it goes into her mouth.

After that it's her turn, and she says so. She lies back, and pulls Tomas down on top of her and into her, and your mouth to her breast, and she never forgets about either of you for a second. She's loud. She gives directions. Tomas does as he's told, slowly, with his whole back, looking at her as if somebody was going to ask him about it afterward.

That's when the sprinklers come on.

It's every pipe in the roof, and it's freezing. Amara lets out a shriek that has nothing to do with anybody. "Don't stop," she says. "Don't you dare. It's only for the lettuce." Nobody stops. It runs down Tomas's back and off the end of his nose. You're all three as slippery as fish, and there's a leaf on everybody. She comes laughing, with her heels in the small of his back and her wet hair in your mouth. Then the two of them turn round and look at you, with the water running off them, and there are two of them and one of you, and you haven't a chance.

Tomas is the last. He never makes a sound. He puts his face down in between the pair of you, and gets hold of you both, and hangs on.

The water stops. It goes on dripping for a long time, and there's steam coming up off you, under the lamps. Amara puts her forehead against his, and then against yours. "We're still allowed this," she says. "There's plenty will tell us different by breakfast. But we are."

After a while Tomas gets up, with nothing on but a lettuce leaf that nobody has mentioned to him, and goes along the racks and puts out the lamps. He says good night to them, one at a time. Then he comes back and gets in on the other side of you, and he says it twice more.`,
    choices: [
      { text: "Stay until morning.", next: "pursuit_window", effects: { cohesion: 3 }, affinity: { amara: 10, tomas: 10 },
        reply: `There's room for two and a half people on the sacks. You sleep in shifts, the way that you do everything else.` },
      { text: "Get dressed, and go before the watch changes.", next: "pursuit_window", affinity: { amara: 6, tomas: 6 },
        reply: `You can only find one sock. "Take one of his," says Amara, with her eyes shut. "He'll never ask for it back. He'll only ask if he may."` }
    ],
    onEnter: () => {
      if (!isAlive("amara") || !isAlive("tomas")) return "intimacy_window";
      if (!state.romance.amara_tomas) {
        state.romance.amara_tomas = true;
        addAffinity("amara", 25);
        addAffinity("tomas", 25);
        remember("You shared the hydroponics bay with Amara and Tomas. The crew will invent a version if you do not own one.");
      }
    },
    image: "images/romance_amara_tomas.jpg"
  },


});
