# Sunsplitter — Story Bible

`READ AGAINST 2ad3b878 · every scene in src/scenes-01.js to 123.js, both tellings, src/small-answers.js, the endings and the memory board · 2026-12-25`

What is true in this story, in one place, for anyone who writes a line of it. It records what the game already says. It
rules nothing. If the game and this file disagree, the game is right until somebody changes it on purpose, and then this
file changes in the same pull request.

Read these for their own subjects. They are not repeated here:

| For | Read |
|---|---|
| Who each person is inside | `artifacts/CHARACTER_BIBLE.md` |
| How each person talks | `artifacts/VOICE_CARDS.md`, and §9 below |
| Durations and order, scene by scene | `artifacts/VOYAGE_CHRONOLOGY.md` |
| What is locked | `artifacts/LOCKS.md`, `artifacts/ROADMAP.md` §2 |
| Words that must stay as they are | `artifacts/MINTED_PHRASES.md` |
| The first night, with its clues | `src/first-night.js`, L-070 |

Three words used below:

- **Always**: true in every run.
- **Drawn**: true only in a run whose draw or whose player's choice makes it so. Another run must not assert it or deny it.
- **Unsaid**: left open on purpose. See §8. Do not close it by accident.

---

## 1. The spine, in ten lines

1. Earth failed in a cascade measured in hours, two days at the most. Nobody aboard agrees on why.
2. The *Sunsplitter* was a colony ship built for thousands. It left early, from Tube 3, sealed at 04:19:07.
3. Nine people got through the hatch: the Commander, Lena, Elias, Mira, Tomas, Amara, Jiro, Sela and Marcus Rourke.
4. That first night something tore the docking ring open. This is **the breach**, and it is day one.
5. The breach carried off the growing annex with Tomas in it, and shut Jiro into the severed navigation blister.
6. The Commander wakes in medical. Rourke dies on the next table within the hour. Six people are left aboard.
7. The vault holds 140,006 embryos. Heat, power, food and air cannot be given to them and to the living at once.
8. The Commander can bring back Tomas, Jiro, and Vess, the last of another ship called Dawnbreak. Each can be left to die.
9. There is a world with no sun on the course. It can be reached once, on days 181 to 184.
10. The run ends with the Commander's last order, and one of eight endings.

## 2. The clock

Days are counted from the breach. No line gives a date. People do say Tuesday and Thursday, and always have, so no line may
say that they don't.

| When | What | Where |
|---|---|---|
| Eight years before | The directives that Mira distrusts were written | scenes-44, 46 |
| Six years before | Dawnbreak is lost. Vess, sixteen, is alone from then on: 2,191 days | scenes-16 to 18, 72, 86 |
| Eleven months before Vess comes aboard | She starts to log this ship's hull number. Its receivers have carried her signal as long. This began before the voyage | chronology §1A |
| Nine weeks before | The escape burn was worked out ("June"), by one of the seven people Jiro trained with. He finds out which if you tell him to look, and no name is ever given | scenes-15 |
| The last hours | Tube 3 seals at 04:19:07 | everywhere |
| First night | The late boat, the breach. Lena goes into the docking collar for Rourke with no suit, before anyone wakes the Commander | first-night.js, scenes-03 |
| Day one | Wake, Rourke, Lena, Elias, the vault. Food for five weeks at hard ration | scenes-01, 02 |
| Day six | Tomas, alone in the annex, eats the Hokkaidō rice | scenes-11 |
| Days pass, once the first orders are given | The lower ring fails | scenes-01, 02 |
| Day fourteen | Jiro sleeps through his 0400 fix | scenes-63 |
| Day nineteen | Jiro is cut out, if you come for him | scenes-14 |
| The long middle | Ninety-one days with no alarm, from about day 22 to about day 113, between Jiro's briefing and Lena's alarm. Everybody's hair has grown. The Commander spent the evenings with one person, or alone on the night watch (L-094) | scenes-135 |
| Lena's clock | 90 to 120 cycles from Jiro's briefing. Treatment can buy months. It does not cure her | scenes-14, 15 |
| Days 181 to 184 | The one pass at the planet | scenes-14, 28, 56 |
| Forty days after a landing | The first winter: what gets built, the name, the snow, Noor (L-074). Days are counted from the landing | scenes-109 |
| In that winter | Day fourteen: the only door that the ship can't open. Day thirty-one: the sky has come down as snow, so there are stars, the same ones as from Earth (L-086). Day thirty-five, in some runs: a child on the way is said out loud (L-092) | scenes-131, 133 |
| After the last order, if the ship flies on | Day five: the planet goes by, a round gap in the stars, with ice on it (L-088). Most of a month on: a false alarm. The week after: nothing on the list. Some days after that: a birthday for the Commander, on the wrong day. The real one is never told (L-087). Some weeks more: an evening of stories. Lena's is about a man with a hen, Mira's a pump that went the wrong way, Amara's a goat on a bus, Sela's an old man asleep in a long prayer, Vess's a machine on Dawnbreak that sold chips, Tomas's a cousin's wedding cake (L-088). Some weeks after that, in some runs: a child on the way is said out loud (L-092) | scenes-132, 133 |
| Fourteen months | The first sweep's guess, at the old thrust. Out of date once Jiro posts his fix | scenes-04, 28 |

**What a run is made of, in order:** wake, Rourke, Lena, Elias, the vault, the roll call, the first order, hydroponics,
the walk, how you will lead. Then four early events and one small game. Then days pass, the lower ring fails, and what
comes after it. Elias brings the file. A signal: the tug. The voice in the vault, the choice of arc, the vault order, the
first private hours, the debt. Then Tomas and Jiro in either order, with places on the course map between them. Jiro's
briefing, the night watch, the ninety-one days, Lena's danger, the vault at night, Vess. The corridor, with whatever the run still owes. Tomas's, Elias's
and Mira's dangers, in any order. The late crisis, air or heat. The hour without weight, the last private hour, the
supper at two tables, the stock-taking, the last order, and the way to the ending.

**The end builds to the last order** (SUN-LAST-STRETCH-01). From the supper on nobody in the crew has a story of their own: you tell them, the ship asks, Sela asks, and you give the
order. The second half of each crew story (`LIVES_SECOND`, `src/scenes-80.js`) comes before the supper, never the same person twice running, and at most two in one place. A new one goes in that list.

Never assume that Tomas came aboard before Jiro, or either before the other, until the vault at night.

## 3. The people

Nine named people, and no more, ever. The Commander has no face and no gender, and the name is never printed.

| Person | Always true | Drawn, or true only later |
|---|---|---|
| **The Commander** | Woken in medical. Came aboard with nothing. Taps the frame twice before going through a hatch. Two people in ring hydroponics were struck off the list so that the Commander's name could clear | Who they were before: a judge, a strike leader, a captain, or nobody (§7). Up to two habits, picked on the same form (L-104) |
| **Dr. Lena Voss**, medical | Trauma surgeon from the orbital hospitals who lost her whole staff. Dying of what she took in the docking collar. The Commander is told in `aftermath`, not before. Has one bottle of whiskey left. Gives a number where others would give comfort. Uses the Commander's name only in private | The list, in pen, of who to treat first (secret) |
| **Elias Kane**, security | Checked names against the list on the pad side. Sealed the tube at 80 seconds and not 90, with four faces that he knew on the other side. Holds the Commander's file. Walks rounds at 0400, logs twelve exits, and the thirteenth is Vess's collar. Mends jackets. Keeps one sealant cartridge back, in a sock behind his boots, and tells only a Commander he trusts. Wanted to be a tailor, like an uncle who had a shop. Eats standing up | The spare suit (secret). Takes command for six days, or fails to |
| **Mira Solis**, engineer | Drives. Never jokes, and is funny anyway. Mended a music box when she was nine. Has a name for the ship, and won't say what it is. Ran the main cable past Jiro's blister on the first night and didn't know that anyone was in there | The weld tested once and signed for twice (secret) |
| **Amara Vale**, hydroponics | Irish. Had a brother, who hit taps with his shoe. A childhood field that ran down to the water. A green door in Lagos, and the key to it round her neck. Freckled. Carries the boarding list and a ledger of who owes whom. Grew food for three habitats | Six days of dried food put by (secret) |
| **Sela**, twenty | One name, no post. Came aboard with a crate from her congregation, who believe that nobody should be born who hasn't been asked, and didn't tell her what she was for. Paints yellow circles. Decides by herself to read. Reads the vault's list aloud, one entry a day, beginning near E-6103, because that one has a name. Whistles badly. Never shortens a word | The lost tray, 188 of them (secret) |
| **Brother Tomas**, grower | Hospital chaplain first, grower after. Both, never one. Alone in the annex from the breach. Ate a third of the seed stock, 31 kinds. Deals the cards. No rank, no console | — |
| **Jiro Okada**, navigation | Alone in the blister for nineteen days. A fix every four hours by hand, and a correction against the ring every six. Reads as a man with no opinion, and has one. A library book very overdue | — |
| **Vess**, twenty-two | Born on a ship, never on Earth. Tall, all elbows, long hair nearly white. Read Dawnbreak's dead aloud every night. Two logs, one for the ship and one for what she heard. Her mother's "Stand up straight" | — |
| **Marcus Rourke**, docking | Dies in the first hour in every run. Couldn't keep a number in his head, and wrote them on his arm (seen in `dying`). Lena's card says to give up after twenty minutes; she went on for forty-three. Whistled in the docking tube, and drove everyone mad. Opened door six (§6). Tomas and Jiro differ over whether he could have been saved, until the Commander settles it | What was in locker sixteen: a bent pin, a bottle and a list, or eleven parcels for Junie |

**Who is aboard when.** At the start: Lena, Elias, Mira, Amara, Sela. Tomas, Jiro and Vess count as absent until they are
brought in, and must not speak, appear, vote or be named as present. Jiro's gate names him as missing, not as dead.

**How each can die.** Amara and Sela, in the lower ring, if you vent it or the cut runs. Tomas, Jiro and Vess, by being left. Jiro or Vess also when you vent the pocket (`prom_vent`).
Tomas, in the late danger with his suit. Lena, at her red limit. Elias, at Station B-four. Mira, at the phase board. A
player can lose nobody but Rourke.

**The dead** stay in the story as things and habits: a mug, a folded page, a card tied to a weld. They never speak again.
They lie in the cold section, with Rourke, until the ship is stopped for them once, late in the run (`farewell`, src/scenes-117.js). Then they
are let go from the aft lock. Let go from a ship that isn't turning, they keep its speed, and stay beside it until the drive is lit. Whoever
was vented with the lower ring is still in there, unless you went in for them. Whoever was left behind was never aboard.

## 4. The ship

- A spinning cylinder, about half a kilometer long. Down is outward. Rooms and corridors are square and straight.
- Nine pressure doors between the berths and the bow. The last straight of the spine, up to the vault door, is ninety meters.
- **Deck one:** the aft lock and its suits. **Deck two:** the berth rows, A to D. Row C, 31 and 32, are the two berths that
  belonged to the pair in the tug. Junction seventeen has a weld at sixty percent. **Deck three:** the breach, sealed; empty bunks and a chess
  set. **Deck four:** the seal that you choose to fix, patch or leave. Tube 3 was on the other side of it. The ship kept what was said at
  that door on the last day, and plays it back in pieces (`prom_make_elias`, `prom_deck4`): the crew list, with berths, and half a minute of people
  being put into a line. Four of Elias's own people were on the other side when Tube 3 was shut.
- **The docking ring** is torn open. Door six is on it, and so is Rourke's lamp.
- **Two blisters:** the observation blister, aboard, and the navigation blister, which the breach cut off with Jiro in it. That one hangs off the hull on a buckled piece of the spine: one push from the whole ship swings it back in against the wall, where Jiro is cut out. The push takes most of the last fuel.
- **The lower ring** fails in every run. Whoever is in there when it does is the first great choice.
- **The vault:** 140,006 embryos in cold glass. It has a voice, which talks at night and can be cut off; in the first telling it also asks, once an hour, whether we have arrived. E-6103 is Noor, Jakarta. E-6104 has no name. It has feed tanks, for the first weeks of whoever is woken, and two jackets of plate round it, unless one was taken for the hull (drawn, `hull_spent`).
- **The alarm panel:** ten wires. Somebody pulled nine of them on the night of the crisis, so that people could hear each other, and in some runs nobody finds out for two days (drawn, `still_green`).
- **The first orders, first telling (a player never meets it on a first run):** Lena's drug cabinet has two keys, and the second was for another doctor, who isn't aboard. Elias wrote the first roster: five names, nobody under fourteen hours, Rourke rubbed out. The vault and the berths ran off one fuse, and one good fuse is left; the other circuit goes on an old line at part power. It is eleven degrees in the berths in both tellings.
- **Two later questions, first telling:** somebody has written WHO SAID YOU COULD on the window of the observation blister, in grease pencil. Nobody learns who. Over the radio, Vess asks what she'd cost before anybody answers her; the spare reaction mass is spent either way, and she has read the tables since.
- **The supper vote, every third run:** the two sides can be told to change places. Elias argues for the living, and it turns out that he means it. Lena argues for the vault, and it turns out that she has never been down to see them.
- **What only a second or a third run can order** (`src/other-orders.js`): the lockers in the berths hold nine days of food and a trumpet, packed by people who didn't come. The crew can sleep four nights between the cylinders. Each of them can have a day in command, and they all give it back. Nobody in the tug ever hears an answer, or sees a light: they have been dead for days. The circles can be labeled; number nine feeds six thousand.
- **The lower ring, every second run:** Sela had borrowed Mira's cutting torch that morning, to open a tin of paint. If she cuts them out with it, it takes her thirty-eight minutes, on the ship's air, and she gives the torch back later, with a circle on the handle.
- **Behind the vault, every second run:** what keeps the embryos cold puts its heat out at the back, into a gap a meter wide and forty long, at thirty-one degrees. If the Commander lets the ring freeze, everybody sleeps in there. By day the ring is for people in coats.
- **The good news:** a crew at 80 cohesion or more rounds its reports up, so that you can sleep (`good_news`, drawn by how close they are). Found in Mira's report or on the back of the galley door, by telling.
- **The drill:** a recorded voice in the galley ceiling that counts down from ten minutes, once, and thanks everybody (drawn, `ten_minutes`). It was made for the ship that was meant to leave. The wire says DRILL.
- **The galley door** has the days until the window on it, in chalk, once Jiro has given everybody the date: 44, 16, and 5 at the last order. In some runs you have it wiped off, or moved inside the cupboard (drawn, `both`, src/scenes-119.js).
- **The old lines.** Turning the ship over to them by hand takes sixty seconds and four people: one in the crawl space with the hatch shut, one on the wheel, one counting on every speaker, one to shut a door on forty (`posts`, src/scenes-144.js). Who is wrong for which place: Jiro and Amara the crawl space, Lena and Sela the wheel, Mira and Vess the count, Elias and Tomas the door.
- **Behind the vault** (later runs, `vault_sacrifice: behind`). The vault keeps all its power and the ring freezes. Everybody sleeps in the warm gap at the back of the vault, except that one heater is left on at the near end of the bunks, so later scenes still find people there.
- **The key to the drive** is in the wall behind the pilot's seat, about as long as a finger, and there is enough for one burn of a quarter of an hour. In the five endings without a route, the last order is seen carried out (`last_order`, src/scenes-125.js): the key is turned; or the fuel goes into the heating and the key opens nothing; or one ninety-second message goes, and you say what was in it; or the planet goes by, on a Thursday. It goes by once in a run: every second run of three sees it from the window with everybody instead (`aboard_pass`, src/scenes-132.js).
- **The relay bay** is Vess's once she comes. **Berth fourteen** has a bad lamp, and later has Vess.
- **The ship itself** has a voice in its small machines: polite, eager, a little hurt. It is never cruel, and it is never in on anything. The one thing it did by itself was to shut the door of Tube 3, by mistake (L-075).
  It speaks in capitals.
- The shop on the habitation deck opens at ten. The wake-up call is at 0630. The inventory asks for the missing at six.

### The shut rooms (L-073)

You live in about a third of the ship. The rest was shut on the first day, to keep the heat in. Of these seven rooms, five are
real in any one run and two are only doors with a painted wall behind them. The Commander can open three at most. Drawn: never
assert one that this run hasn't opened (`roomFixed(key)`).

| Room | What is in it |
|---|---|
| The operating room | Never used. The instruments are left-handed, and so is Lena. She had told nobody |
| The baths | A twenty-meter bath, eleven showers, a beach painted from a postcard. Four hundred tons of the ship's own water |
| The big kitchen | One table for 214. A jar of sourdough that says FEED ME |
| The cinema | Forty seats. One film, *The Lighthouse Keeper's Daughter*, eleven cans of twelve. Nobody aboard knows the end |
| The machine shop | Aldo's. He went for a sandwich when they brought the launch forward. His half-cut gear is for the phase board |
| The suit room | An hour of air in each. Names of people on the list who never came: OKAFOR, LINDQVIST, R. DAS, M. DAS |
| The records room | The ship as sold, and the ship as built. The cascade papers are here in a run that opens it |

The suits that everybody wears outside are the old ones: on the ship's hose as long as you like, and nine minutes off it.

### The two numbers

- **214** is how many berths were confirmed on the boarding list. Amara carries it. The list on the twin section is the same one, comma for comma.
- **341** is how many people the ship's own inventory is still waiting for. The simplest
  reading, which no line says: 350 crew numbers were given out, and nine people came. The cupboard behind Elias's small key was packed for all of them, so it holds 350 paper hats. After the tug's two are laid in their berths it asks for 339.
- "Built for thousands" is the size of the hull. It is not a list.

## 5. Things with a history

| Thing | What to know |
|---|---|
| The yellow circles | Sela was given a card with the crate, twenty-three lines with a number at each end, and told that it was a blessing (L-098). She was to paint them all in an afternoon and be back for supper, and then the ship left, so she does one a day. **The lines** are a poem, and it is on the screen to read (`BLESSING`). The first letters spell CUT THE LINE TO THE CHILDREN. She knows it by heart, and says it to the vault in the evenings, until `list_words`. **The numbers in front** are paces from the main hatch: where to paint a circle. Every one of the twenty-three is on the hidden power line to the vault, marked for a man with a cutter who was to come aboard after her. One cut is no use, because the ship goes round it: he needed all twenty-three, one a week, so that it looked like wear. He missed the hatch, because Elias had sent him back for a form. **The numbers behind** (from 3011, up by 131) are positions, one for each of the first twenty-three weeks, where a pick-up boat keeps pace with the ship. They are the yellow rings on the course map. She took them for hymn numbers. The boat has one seat. If she dies in the lower ring she has done ten: the eleventh is half done, and somebody else finishes it and the rest, not very well, so there are always twenty-three. She knew none of it until the third watch at the vault. She paints others that aren't on the card: the sun, the dead, Mira's console. When she and Vess paint one along the spine for everybody on Dawnbreak (`names_up`), those are a row of their own and nobody touches them: not whoever wants to be warm, and not the gray paint. If you say that nobody is to hear about the card, it gets out anyway, because she tells whoever asks | scenes-137, 41, 08 |
| Four hundred circles | The crew find out how to cut the vault's power, and somebody tries, at number nine, by the laundry, with the bread knife. Then you hide the twenty-three among hundreds, or paint them out, or leave them. In The Yellow Circle there are 431, and even Sela can't find number nine | scenes-28, 57 |
| Small things since SUN-WEAKEST-TEN-02 | Rourke asked Elias to have a drink with him nineteen times, and Elias was always on duty. Sela and Vess aren't on the boarding list, so the old rules give them half a ration. Somebody talks to Tomas in the night, and it's somebody else in each telling. The log's box for why you left without passengers has never been filled in. Amara has one tomato plant that she has no right to |
| The Commander's file | Elias has it from the day they left. He brings it after the lower ring, and may ask the crew about it at the supper |
| The two growers | Ring hydroponics, struck from the list for the Commander. They took the pad tug, and followed. They have been dead for four days when you reach them. No names |
| The lemon tree | From the tug, in a work boot under a helmet. Nine leaves then, fourteen by the end, fifteen if it was planted |
| The sunrise panels | The ship runs one every day at six, on Earth time. If you cut the power, Sela turns them off herself (`power_crisis`) |
| The wire in Mira's arm | Above the left wrist, from the breach. It comes out when you settle the coolant tank, warm or cold. She keeps all her fingers either way (`coolant_trade`) |
| Why both were in the lower ring | It was Amara's shift. Sela had no reason to be there but Amara. Sela is the one who knocks (`crisis`) |
| The vault order | Elias is at the vault, and Lena is in the berths with whoever is left, on the intercom. Mira has the two breakers, by the vault door (`vault_sacrifice`) |
| The night without heat (drawn) | The exchanger thaws by itself by six. Sela stops shivering, and Lena knows what that means (`event_cold`) |
| The locked doors (drawn) | Amara is shut in the cold store, at nine below, without her coat (`event_course`) |
| The food in the drawers (drawn) | Elias found it. He goes past it hungry at four every morning, and has never touched it (`private_stores`) |
| The blanket on Deck 4 | Elias sleeps against the bad seal, on the wrong side of the next door. In the same weeks Amara gives her food away, mostly to Sela (`seal_or_food`) |
| The complaints box | Vess's crew's, 206 slips. The next is number 207 |
| The relay chair | Vess has worn one arm of it pale. That took six years, so it was hers on Dawnbreak |
| The beacon | Ark band, forty-one cycles old when Vess reports it. A machine saying its own name. Nobody learns whose |
| The one long-range window | One last burst with the high gain. After that the ship can still talk to things close by |
| The old probe | Sent out 130 years ago. A page every nine hours, each waiting for a thank-you. That makes about 126,600 pages. You come in at 126,204 |
| The pepper, the poppies, the barley | Amara's |
| The queen with the missing corner | From Tomas's deck |
| What you did in the ninety-one days (drawn) | One of these. Lena taught you to stitch, on a boot. Elias taught you to fall over, on a mattress by the aft lock. You held the torch while Mira had the deck plates up, and she made it last. You read Tomas the manual for the air pumps. You did Amara's washing-up. You taught Sela to cheat at cards. You walked the spine with Jiro, who was walking home in his head from the place where he learned to fly to his mother's, with a blue gate; nobody says whether she's living. Vess practiced small talk, off cards. Or you had the night watch, and somebody left you a hot drink |
| What the dead leave, the evening after (drawn, L-094) | Lena: a box of cards in the medbay drawer, one for each person, in capitals. Tomas: a crate by the beans, where nearly everybody had been telling him things, and he'd never said. Elias: he tried every door handle on the berth row at four each morning; or his roster, forty-two nights of DOORS, MIDNIGHT TO SIX. KANE. Mira: a notebook on a nail, NOISES, with every sound that the ship makes. Lena's surgery is at eight in the evening |
| The winch | Made for crates. Two of its four bolts come out while the garden is brought in, if you hold on to it. Whoever is out on the line tells you to let go (`act2_tether_hand_<who>`) |
| The list by the mask locker (drawn) | When the air goes bad: everybody's name, in the order that they came aboard, with a line ruled above whoever was rescued. Nobody has signed it. Tomas knows the handwriting and won't say. If you leave it up, whoever wrote it adds their own name under the line, and it is never said who that was (`breath_onset`, `breath_after`) |
| The cage on Deck 2 | Spares. The label says FIRST YEAR ON THE GROUND. Mira found it in the first week, and told you only when you asked (`favor_mira`) |
| Junction eleven | It shut on Mira's arm at 0413, by a safety rule that took her for the fault. She had it open at 0446 (`prom_make_mira`) |
| The key to the green door | It stays round Amara's neck. Mira once asked for it, for the water pump, and used half a soup spoon instead (`offshift_amara`, a partner) |
| Lena's pills | Two, at eighteen minutes past. Late once, in one evening of one romance |
| The house in Lagos | Amara's, for eleven years. Twenty-two stairs, a light on them that never worked, a blue kitchen, Mrs. Bankole on the first landing. It isn't there any more, and the key was round her neck when it stopped being there. It is not the house that everybody dreams about, which has nineteen |

**Before a first night** (drawn, `src/scenes-124.js`): four notes in the clip on your door, and an hour for one of them. Lena takes your pulse over
two medicine cups of whiskey. Mira has a list on the back of her hand, with number three left blank. Amara gets soil on your face. Sela has a yellow
circle under the stairs that only two can see. Then a first date, or, if she died, her note in your pocket. The hull sings one low note at ten past
three every night, for eleven seconds, when the sun side cools. Nobody but Mira knew.

**Between the private hours** (every partner; one plays by herself, the others from the corridor, `src/scenes-89.js`): Lena writes a handover sheet for who will look after you.
Mira keeps a graph of her sleep, and changed the number two bearing on the same day that you stayed. Amara furnishes the house with you.
Sela puts down an argument for nineteen hundred. Vess talks to you by radio from ten meters away. There was no weather on Dawnbreak, so she used to make some up for the log.
If you break your word to Lena, Mira, Amara or Sela, there is one more moment after the late crisis, and it's cold: a typed sheet with WHOEVER IS ON WATCH on the last line, "it was
the bearing", your side of the bed let to a nice family, no argument. It plays even if none of the above had begun. Mira's last hour is junction seventeen, when she hasn't already asked
her question at the phase board. The ending remembers all of this (`src/partner-endings.js`): it goes to whoever the run was about, shows what became of the sheet, the graph, the
house, the argument or the radio, and says which promise it was that ended it.

The endings say how each of the dead died and which order of yours it was, by the cause that the game wrote (`src/fate-endings.js`), and name one of the living
who is alive because of something you gave up. They also say how you said you'd lead them, in the first week. A new way to die, or a new answer in somebody's
emergency, needs a line there. What is the same in every run is told three ways (`src/endings-retold.js`): change one, and change all three.

**A real quarrel** (the same, `src/scenes-126.js`): before the late crisis, about something small at home that leans on something this run did, and
made up afterward, or not. Lena: you let her sleep through her watch. Mira: you said that a valve was shut, with your eyes closed (it was; she checked
forty-one of your yeses, and thirty-nine were right). Amara: you gave your supper away, and it had the one onion in it. Sela: nobody asked her at the
vault. Vess: you switched your headset off for an hour. On Dawnbreak they said "going quiet", and somebody answered "good night".
**The hour** (your partner, two runs in three, in place of the quarrel, L-100, `src/scenes-141.js`): when the air or the heat goes, somebody has to hold a flap open in the main
air trunk, or turn a wheel between the vault's two skins, for an hour. A mask is good for forty minutes, and it's sixty degrees by the vault. There's a slate by the hatch for names,
and hers is on it. Whoever goes in comes out with a cough, or with burned hands, for weeks. If you didn't come home to her the evening that somebody died, she goes in without asking. If you go yourself (`press_in`), she's behind you at forty minutes, and you can let her have the rest: then it's yours and hers (flag `press_held` "shared").
Afterward there may be a rule: she hears an order before the others do. Mira has a list of fifty-three things that could ever want a person to hold them. Amara's brother was
eleven when he went into the bog after a calf, and their mother hit him with a wet towel all the way up the field.
**What each of them wants, and who gets on whose nerves** (asked on the crew sheet, `want` and `nerves` in `src/crew-word.js`; `artifacts/VOICE_CARDS.md`): Elias pulled out one of Lena's stitches and put it
back in himself, neater. Amara moves his chair two inches a day. Mira stops at two decimal places, and Jiro asked her what the third one had done to her. Vess can hear him sort his hand, so she wins at cards. Sela
hasn't decided yet whether she likes Vess, and Vess has logged it. Amara cuts up Sela's bread. Amara says "Commander" only when she's angry.
**The last night on Earth** (asked on the crew sheet, `last` in `src/crew-word.js`; later in the run they say more): it got light at about two in the morning, there was no
sound, and people took photographs. Nobody says what it was, and no two agree about the color. Lena was working down her queue, and number forty-one was a boy with a cut foot;
her staff went ahead of her in the lift. Elias had the list, and a stranger offered him half a sandwich. Mira was inside the drive housing, and the floor moved four
millimeters. Tomas carried crates past the people at the fence, who came last on his loading sheet (in The Living Ship he pins it up with that side showing, L-089). Amara had her back to it, calling names, and then looked for the lights of Lagos. Jiro's star tracker lost
three of its nine stars. Sela was looking at the box; a woman kept her place in the line. Vess heard it go quiet, and logged it as a fault in her own set.
**The first hour** (the opening pictures, L-091, `OPENING_CREW` in `src/engine-opening.js`): Elias was counting who got in, twice. Lena had a whole hospital to herself, and washed her hands. Mira had
the wall off, after a noise that wasn't in the manual. Amara was calling out names, and Sela sat on her crate at the end of the row. Tomas was with the seeds in the growing annex, and Jiro was in
the navigation blister. Rourke was whistling in the docking tube, and stopped. There was something at door six, so he got out his keys. Then the ring tore open. The opening never says
what was there, or that Lena went in with no suit on: those are told later.
**The vote** (every run with four people or more, L-085, `src/scenes-130.js`): at supper, before the late crisis, they put up their hands against one order of the
Commander's: the power at the vault, the keys, or orders that start when they're given. It's always carried. Lena, Tomas and Amara lean toward the living, Elias and Jiro toward
the vault, and whoever trusts the Commander sits on their hands. If the Commander says no, there's a pencil count on the galley door that nobody signs. Nobody wants the chair.
**The ship writes back** (every run that has had its reply, L-083, `src/scenes-129.js`). It writes in capitals, on whichever panel is nearest. It's polite, eager and
literal, it's a little hurt, and it's never a threat. It learned the wrong lesson at Tube 3 first (ask about everything) and learns the right one with you. It asks
what it may do by itself. After the last order: at a landing it counts people out and in, and leaves the hatch unlocked for the last one; on the way back it has washed
a towel for everybody it left, and asks if they'll be cross (nobody tells it whether there's anybody there); in The Yellow Circle it asks for a circle of its own; in
The Quiet Ship it offers its half a watt; anywhere else there's another draft, and another door, and it counts first, or asks, or doesn't take silence for a yes.
**Saying nothing** (SUN-LET-THEM-TALK-01, `src/scenes-142.js`): over the food in the bunks, the last tank of coolant, Jiro's date and the two who are both right, the Commander can
say nothing, and the talk goes on. Elias gives up the keys (or a padlock) and eats Amara's half a ration bar. Mira empties the tank into the pump and has her arm done warm. Lena asks for a seat at the window,
on the left. Elias and Vess hang two handsets, so that berth fourteen can be shut and she still hears everybody. Jiro wipes the number off himself. Lena and Tomas don't settle it.
**Who leads** (SUN-WHO-LEADS-01, `src/scenes-143.js`): six later private hours have one more button, "Don't go yet." Then she asks who leads: you, her, or nobody and slowly. She remembers the answer the next time (flag `lead_<who>`), twice in a run at most. Not with Amara and Tomas together, and not with everybody. The hours themselves were not changed. A new private hour that ends in a bed joins `LEAD_AFTER`; the passages name no place, so that they fit any of them.
**An evening in the baths** (every partner, once the baths are open, `src/hangouts-baths.js`): one each in a run, picked on her own page in free time. The hot pipe comes in by the steps, so that end is always warm.
Lena tells everybody that the drains are infectious, and would like to be looked after. Mira weighs four kilos in the water, and a wave takes eight seconds there and back (fourteen once a crisis has boiled most of it off).
Amara was always last into the one bath water at home. Sela has taught herself to race, and goes on two. Vess talks so as to know that she's there, and tries not to: one tap is more, two is something else, three is stop.
**Things to do with a friend** (all eight, two each, each told two ways, `src/hangouts-men.js`, `src/hangouts-women.js`, `src/hangouts-again.js`; nobody flirts): there's a poster on the medbay door, HEALTHY SLEEP,
with a smiling man on it, and Lena throws old needles at him; she sleeps in two halves. Mira's kettle has nineteen pieces, boils in four minutes and ten seconds, and has never gone wrong. A nut dropped down the ladder shaft lands to one
side, because the ship turns. Amara sings to one row of beans and not to the other. A swan bit her on the elbow; at nineteen she ate a beeswax candle for a bet, and won a bicycle; nobody has asked her to be a bridesmaid. The long ladder
has forty-four rungs, and at the top you weigh as much as a cat. Sela was never taught to swear. Dawnbreak's longest corridor was eleven meters, round the table. Elias learned to arm wrestle from his uncle, the tailor. What somebody says first is
about this run (`HANG_NOW`, `src/free-time-again.js`).
**A third thing to do with a friend** (all eight, each told two ways, `src/hangouts-two.js`, SUN-NEW-HANGOUTS-01; nobody flirts). What they tell you there: *Lena's* father did plaster ceilings in big houses, and she did the leaves when she was eight; he was furious when

**Two of them at once** (`src/hangouts-pairs.js`, SUN-PAIR-HANGOUTS-01; nobody flirts). *Lena* gave eleven patients her own pulse in her first week; at ten she spent a week in bed with nothing wrong, and her father told the school that it was measles. *Elias* looks at his chair at four every morning: if it has moved, Amara is well. An uncle gave him a marzipan pig every New Year. *Mira's* doorbell at home buzzed so loudly that you could hear it on the roof. *Tomas* held hands on the ward while the nurses did the counting; a night baker by his hospital taught him bread, and never owned a clock. *Amara* learned the dance for three with a kitchen chair as the third. *Jiro* was second at marbles for six years, to the same cousin, and counts the lamps at weddings. At *Sela's* home there was one game, and nobody was permitted to win it; she has never tasted marzipan. On *Vess's* Dawnbreak you stood outside and coughed; the last time that she was ill, she was alone.
she became a surgeon. She broke a finger falling off his scaffold at eleven, and he splinted it with the stick that he stirred paint with. *Elias* was a doorman at a hotel for two winters, before security, and liked it. He had a stranger's dog for four days, called Sergeant.
*Mira* juggles. She failed her first big exam, out loud and on a chair, and passed it the next year with three oranges in the air; as a student she juggled outside a railway station for her lunch. *Tomas* did the hiding on the children's ward on Thursdays, and one girl never found
him, to make it last. On the day that he was made a chaplain he hid in the bell tower, and the bell ringer gave him half a pork pie. *Amara* read tea leaves at a market when she was seventeen, a euro a cup, and made it all up; at twenty she drove a hearse for the man next door and got
lost with a man in the back. *Jiro* has no sense of direction. He missed his exam for navigators by a year and eleven days, because the train went to the sea, and he said that he'd been ill. A boy followed the map that he drew at school to his door, and came every Thursday for
nine years. *Sela's* home had no mirror, and she had four gray shirts there; her number was eleven, and somebody had it before her, whose name began with an R (she has decided on Ruth, and nobody knows). *Vess* did Dawnbreak's tea round from when she was nine, and doesn't know how
she takes her own. She put salt in the first officer's tea, and he drank it every day for years.
**An hour out** (every partner, L-084, `src/scenes-128.js`): Lena cuts your hair, which you'd been doing with wire cutters. Mira drilled 306 holes in a filter drum: the
sky over her back step when she was nine, on the eleventh of August, and one hole too many. Amara's brother pushed her on a swing over the water at the bottom of
their field, and let go; the one in the old cargo well never comes back to where it left, because the ship turns. Sela draws all of you but your face. Dawnbreak had one good film,
with a man who climbs to a window, and the sound went just after he got there.
**A second hour out** (the same five, in a later run with the same woman, SUN-ROMANCE-AGAIN-01, `LOVE_DATES` in `src/love-again.js`): Lena has made an eye chart, and the last line of it is too small to read.
Mira has spent five weeks of breaks on a run for a ball bearing. It takes forty-one seconds, and it isn't for anything. It can be made to rain in the lock where the suits are hosed down; Amara has an umbrella of seed sacks, and hasn't been
rained on since Lagos. Sela would like to whistle, as you do on the ladders. Vess couldn't get lost on Dawnbreak, and would like to, once. In such a run the scenes round a romance go another way too, and the day Lena tells you, and her promise:
there was one course of what would have helped her, and it went to Rourke or never came aboard; there were four med-loops, and one works. The nights themselves are always the same.
**A third hour out** (the same five, from the second run with the same woman on, and before the one above, SUN-LOVE-EVENINGS-01, `src/love-evenings.js`): Lena has never driven anything; there's a small wheel by the chair on the bridge, the trim, that moves the
ship by a hundredth of a degree and back. Mira has written down what you've said to her in a month, in three columns, and the third one hasn't got a name. Amara is on strike, and wants to be fed; her mother's dinner takes nine things, and you've got two.
Sela has never danced, and wants to do it badly and be told so. Vess listened to other people's ordinary evenings for six years, on old recordings, and would like one. There are no bins aboard.
**The quarrel, another way** (in a later run, SUN-QUARREL-AGAIN-01, `src/love-again-quarrels.js`; the same five causes, so the endings fit both): you wrote your name over Lena's on the roster in her handwriting, and got the L wrong. Mira took the handle off the aft valve. Amara
kept the onion skin. Sela told you that she wasn't speaking to you. Vess tied a label to your headset, FOUND OFF. Mira is right ninety-six times in a hundred, and you're right ninety-five. On Dawnbreak, whoever went off the air said "Going quiet", and somebody said "Good night".
**The slow beginning, another way** (in a later run, SUN-ALMOST-AGAIN-01, `src/love-again-almost.js`): Lena has a row of small burns on her arm, from a chip pan when she was fourteen, and nobody else knows; you've got an old scar on the back of one hand. Mira's game is to
know a part with your eyes shut. Amara gives each bean the name of somebody she knew. Sela has painted half of a circle under the steps and left you the rest. One of the ship's pipes isn't for anything: somebody drew it by mistake, and somebody else built it.
**Her own story, told the second way** (SUN-ROMANCE-AGAIN-02, `src/love-again-stories.js`; the same five things as in the first way, so the endings fit both): Lena examines the others on how to look after you, and nobody can pass SIT UP WITH THEM. Mira puts you
and the old bearing on two chairs. Amara lays out the house in Lagos in string, the right size, and Tomas stands in the sink. Sela has been told that one of you throws a plate. Vess has given you the pressure eleven times instead of what she meant to
say. Afterward: a knot tied with one hand, a box called MIRA SLEEPS with one line going into it, a card on the growing bay (TOP FLOOR, RING TWICE), a cup for the Commander, and a form with eleven lines to spare. On the way home the months are counted in soap.
**Several at once** (L-084): everybody knows and has agreed. Lena keeps a second cup out for you, and Elias wants to hear it from you and not from the doors. Jiro says that
a fix takes two stars. Sela and Vess bring an amendment to the form. With two partners or more, they tie bunks together with orange cargo strap. Sela has Thursday.
**An hour as somebody else** (one of the eight, drawn, L-081, `src/scenes-127.js`): the Commander sleeps, and somebody else has the chair. The Commander learns
only what's in the log. Lena hears you giving orders in your sleep. Elias finds your hatch open, with a boot in it. Mira wrote the card over the board
that says when to wake you, and she has a record of your orders (sixty-one percent good). Tomas finds your supper in a drawer. Amara can't make your page come out. Jiro sees
that the ship is off by a hundredth of a degree. Somebody takes Sela for the Commander. Vess hears this ship's own call, come back off something a
long way out. Nothing in the hour says who the Commander was, and Mira still doesn't say the ship's name. What three of them say there is about something you did weeks before: Rourke, the ring, the first order, the stores, the power, the rules, the seed, the burn for Jiro, or what you told Vess she'd cost (`HANDS_PAST`, SUN-VOTE-REASONS-01).

**He comes and finds you** (L-095, `src/scenes-136.js`; two of the three in a run). *Elias:* from the age of ten he did the buttonholes in his uncle's shop. A customer
got thinner every year, and the uncle took his suit in at night and told him that cloth stretches. Two men came in who didn't want a suit; Elias was under the table; the shop had one
door, with a bell on it, and he has counted doors ever since. He makes you a coat out of four blankets, with a button off everybody (the bottom one is Rourke's), and a hemmed hole in the
pocket. He has never made one before. He won't sew it if Mira died by your order. *Tomas:* he gave a man who hadn't spoken for five weeks a bean in a cup, and hid in the laundry; the man
came and told him off for watering it too much, and that's how a chaplain came to be a grower. What comes up in your tin is groundsel, a weed, and it's the thirty-second kind. *Jiro:* the
other seven in his section said that one star had moved, and he put it in writing that the tables were wrong. From out here he can see that they were right. His library book has somebody
else's exercises in it, as far as chapter six, and the last one is wrong. He hasn't corrected it.

**She comes and finds you** (L-097, `src/scenes-138.js`; two of the three in a run, and never the Commander's partner). *Mira:* the music box that she mended at nine had a long gray
hair wound round the shaft. She showed it to her mother as what had been wrong with it, threw it away and washed the tweezers. The box had been her grandmother's, who had died in the
spring. Her mother never told her; she let her go on thinking that it was the tune. It plays for four seconds, and nobody knows how it goes on. *Amara:* her gran made drink in the shed
behind the turf, and hid the jar in the pram with Amara on top. The first cup went out on the back step for whoever couldn't come in, and it was always empty by the morning (the dog).
Everybody confesses to Amara, and she wanted something stupid of her own to confess. *Vess:* she says yatchet for yacht and aw-ree for awry, because she had only ever read them. A woman
on Dawnbreak called Niamh worked nights and never met her, and Vess read that name wrong for 2,191 nights. How many names there are is still not said (§8).

**One thing without asking** (L-107, `src/scenes-145.js` and `146.js`; four of the eight in a run, the other four in the next, and never the Commander's partner). Each does something
nobody told them to, and later comes back to what you said. *Lena* signs a paper that makes you unfit for duty for a day; later it's her own name on the form. *Elias* locks everybody in,
so that he can shut his eyes for an hour; he had been asleep on his feet at door seven. *Mira* turns off the hot water, because the heater will split along its back seam in nine days.
It depends on you: turned back on, it splits, and she had slept in front of it; left off, there was nothing wrong with it; opened, there's a crack as long as a fingernail, and it stays mended. *Amara* does everybody's voice, and gives an order in yours, because it's her birthday
and nobody asked. Her brother used to ring her every birthday at six in the morning and sing it flat. *Sela* steals the big ladle, because she had never taken a thing. *Tomas* owns up to two
tins that nobody took; what he wants to be forgiven for is the thirty-one kinds of seed. *Jiro* says that the four o'clock fix takes two. The instructions say ONE OPERATOR, and there is a hook for
the lamp. *Vess* breaks mugs on purpose, because people shout at each other and nobody shouts at her. There are six left. Whoever has died in between leaves it unfinished, and you find it.

**Whose alarm it is** (L-109, `src/scenes-148.js`; one in a run at most, any time between the vault order and the late crisis). Lena, Elias, Mira and Tomas each have an emergency of their own. These are the
other four's, and each is their own mistake. *Amara* took the wire off the fire alarm to run a heater for her seedlings, and the bay burned. Later she rings the bell at four every morning, and waits to be told off.
*Jiro* rounded one number, on a Tuesday, and the ship flew into ice. Later he does the same sum six times. *Sela* put tape over a red lamp on the vault's board for two days, because she wished to mend it by herself.
Later she puts red tape on everything that's wrong aboard, the Commander included. *Vess* said good night on the radio every night to something that she took for a buoy. It was a salvage drone, and it took that for permission.
Nobody can die in them. Somebody who trusts the Commander says one thing more: *Amara* has forty liters of beer behind the tanks, for the day of the landing; *Jiro* has kept a list of his own mistakes for eleven years, and he
always rounds down when he's tired; *Sela* would let other people help; *Vess* thinks that she knows the word that makes the drone let go. It is "Sugarplum".

**The last free hour, and after it** (SUN-WHOLE-STORIES-01, `src/last-hour.js`). It is asked for by whoever has had nothing of the Commander since the late crisis. Mira can ask in any run: the weld behind
junction seventeen is there whether or not her hand was hurt. So can Amara. With no death between you, she wants to know what she owes you for fetching her out of the lower ring. Whoever is still owed after it has one
line on the way to supper, from what happened in the run: Lena's chart has a ten on it, for what she cost the vault; Mira has drawn the drive again without the piece you cut off; Tomas has laid one place too many, for the vault.

**Looking round the ship** (SUN-SHIP-FINDS-01, `src/ship-finds.js`; free time, two small finds and one aside to a visit at most, drawn). Lena has a jar marked SWALLOWED: eleven buttons, a washer and a die. Elias marks every quiet watch on a strip of
tape, and listens for the Commander's two taps on the hatch. Mira's nine bent spoons are tools, but for one. Somebody took Amara's good scissors, and she knows who. Nobody aboard knows the Commander's birthday, and there's a bet on it (the date is never told). Sela
has painted one small circle that smiles, as a joke. Tomas keeps a bowl warm for whoever comes in late, and calls two of the plants Doris and Big Doris. Jiro's fourth longest pencil is out. Vess stays awake to hear somebody snore, because she hadn't for six years. Each of the dead leaves one
more thing, and whoever is there has an answer about it. Through a shut door, with a torch: nobody has filled in the name cards in the operating room, the jar in the big kitchen is rising, Aldo's note says BACK AT ONE, and the last suit in the row has a name that begins with C.

**The sofa** (SUN-MEN-EARLY-01, `src/scenes-147.js`; every run where Elias is alive among the first alarms). It comes from the passenger lounge on Deck 2, with the plastic still on. Elias wanted it for the common area,
because there was one chair too few. He and the Commander got it stuck across the corridor by the berths. Tomas or Jiro, whoever is found on it first, was on it his first night aboard: Tomas couldn't sleep behind a door and shared
out his last ration bar, or Jiro proved that it couldn't have got in there. It was never stuck. Elias took the legs off on the second night, because people stop there. If he has died, the legs are in his locker, with a label.

**In on it** (L-099, `src/scenes-139.js`; two of the three in a run, with whichever of Elias, Tomas and Jiro are there). *The tap:* it had dripped for two weeks, with Mira's card on it that said
DO NOT TOUCH. They mended it at one in the morning and flooded the galley, and there was a brass part left over, which they hid on each other for weeks. It wasn't from anything. Mira
had made it and left it there, to see what they'd do, and she had a graph. *The boot:* on the pad somebody tried to rob Elias twice a week, and he misses it. He asks to be robbed of his left
boot while he's in it, and later he takes your whole room out into the corridor with you asleep in it. *The landing game:* it's in the ship's test menu. Jiro can fly, but he failed the
landing fourteen times and was told that he had a gift for maps. Tomas lands it on his only try, by talking to it. Jiro lands it on the three hundred and twelfth.

**Blue** (L-099, `src/scenes-140.js`; when Vess isn't the Commander's partner). Vess played a game for two against herself, once a day for 2,191 days, with steel washers, half of them painted blue. Blue was
ahead by three. She thought that Blue cheated. Blue had let her win on her six birthdays, and she doesn't remember doing it. Nobody else was ever there.

**The first and second nights** (rewritten one by one, L-050): Mira turned her watch face down, held an amber light with one hand (it was a filter),
and slept for eleven minutes on your chest; the second time she read it out for the ship's log. Lena won't be touched as if she'd come in a box;
the second time she had the last dose, and you heard her heart through her own stethoscope. Amara has a bed of black soil with nothing in it, and
planted carrots in the shape of the two of you; the second time you had to confirm the delay to the panel by voice. Sela tells one true thing for each
thing that comes off; the second time she said nothing, to see what you had kept. Each of the four asks for something public before the second night. Amara and Tomas together: he asks if he may, about
everything; the sprinklers come on in the middle of it; and afterward he puts out the lamps with nothing on and says good night to every rack (`src/scenes-31.js`).

**The twelve places on the map** (a run meets four): the fuel tender NINE; the mail buoy with 411 letters, and none for Sela; the
hospital lighter with 22 beds; the twin's cargo section; the honeymoon suite; the sail boat; the customs post; the door that
knocks; the beehives; the all-night diner with 41 names; the old probe; the mirror, four seconds late. One comes back later
in the run, and the way back to Earth passes one again. The machines out there are kind and out of date. No living person is ever
met there but the woman in the sail boat, and she sails on.

## 6. The first night (L-070)

True in every run, whether or not the player finds it out.

Twelve people were still outside when the tube shut. They took an orange yard boat and came after the ship. They rang, and the
ship put them on hold. Rourke noticed. He lit the lamp, opened door six and threw them a line, and they caught it. They had
nothing left to stop with. The boat came in at a running pace and leaned on the ring until the ring let go. The log says DOOR 6. 12.,
and everyone took it for the twelfth strike.

- What Rourke was trying to say before he died is never told.
- The twelve are never named.
- Nobody aboard works it out in a run. Only the player does, on the page after a run or the memory board, across runs. In the run after there is enough to show it, the
  Commander wakes one night and knows, goes down to door six (`door_six`, src/scenes-149.js), and may tell the crew (`door_told`). Then his name, or twelve circles and one more, is put on the door.
- The ship still has the twelve on hold, and has been playing them music. What it was told is that there are twelve, and that they asked if there was still room.
- The two in the tug are not among the twelve. They left on their own, and arrived days later.

## 7. Who the Commander was (L-071)

Picked by the player, or not at all. A line that touches it must stay out of a run without it, and no two may be true at once.

| Past | What happened |
|---|---|
| **A judge** (`bench`) | Heard 611 appeals for a berth in a school gym, four minutes each, with a bell. Granted three. One was Sela, number 212. The two growers were 406 and 407 |
| **A strike leader** (`yard`) | Shut the yard that built the ship for eleven weeks, 4,000 people, over air filters. Settled it for the Commander's chair. The two growers brought soup on Thursdays |
| **A captain** (`boat`) | The *Patience*, 31 aboard. Six were behind a door that had to be shut. Brought 25 home. The two growers wrote to ask if they'd be safe |
| **Nobody** (`coat`) | Drove the pad bus for nineteen years. The Commander got off, and left a jacket. There's a disc in its pocket that says BISCUIT. Elias knew at the gate |
| **Not said** | The usual run. "You came aboard with nothing," and no one finds out why it was you |

## 8. Who knows what, and when

| Fact | Known by | From |
|---|---|---|
| The Commander's berth cost two people theirs | Elias, always. The Commander, from `past_leak`. The crew, only if it is told or taken: Elias reads it out (scenes-71), or the Commander says it at the last supper (`reckon_confess`, scenes-116) | After the lower ring |
| What is on the planet, and the odds | Everybody, from Jiro's briefing, once he's cut out. It isn't a secret after that | scenes-14 |
| The two in the tug are those two | The Commander and whoever crossed over, and Elias | The tug |
| Lena is dying, and of what | Lena, from the first hour. The Commander, and then the crew, from `aftermath` | After the lower ring |
| Tomas ate the seed stock | Tomas and the Commander, at the manifest. Amara, two days later if the Commander lies | Tomas aboard |
| Rourke could perhaps have been saved | Lena, Tomas and Jiro each hold a different part | The pair scenes |
| Jiro missed one fix | Jiro, and then the Commander | `jiro_gap` |
| The tube was sealed ten seconds early | Elias, and then whoever he tells | Off the record until he does |
| The missing forty minutes of power | One of five, drawn each run: Lena, Elias, Mira, Amara or Sela | §3, "secret" |
| Who gave the order to seal Tube 3: the ship. It asked station command if it could shut the door for a moment, nobody answered, and it took that for a yes (L-075) | Elias and the Commander, or the Commander alone if he is dead. Before that, nobody | `reply_ready`, scenes-118, after the late crisis |
| That the ship now asks before it does anything (L-083) | Everybody, because it asks them too. Why it does is on the panels, for anyone who reads them | `ship_asks`, scenes-129 |
| What tore the ring | Nobody aboard. In one run, the Commander, and the crew if they're told | `door_six`, late in the run after the player has found enough (§6) |

**Where each of them would take the ship** (scenes-116). It's on a list by the galley door from the night after Jiro's briefing, and whoever asked for
something else answers the last order. Jiro and Tomas: the planet. Amara: back, to look for the shift she left on the pad. Elias: back, to ask who
gave him the order to seal, until the ship tells him. Then it is anywhere with a door that opens from the outside. Lena: warm, anywhere. Vess: anywhere that answers a call. Sela: here. Mira: nowhere that the ship has to be cut up for.

**Left unsaid, on purpose.** Do not answer these in passing. An answer to any of them is Manraj's to give.

- What caused the cascade. There are several accounts, and the official one is only the first.
- What is left on Earth. The Way Back ends as they look, and before anyone says what they see.
- Why there were two ships and one list. What the codes beside some of the names meant. (Amara chose not to decide.)
- What Rourke was trying to say. Who Junie is. The names of the twelve, and of the two in the tug.
- What happened to Dawnbreak. How many died. Whose machine the beacon is.
- What is behind the door that knocks. Why it has the same number on it, 7-4, as the ship's own ground-side hatch.
- Where the lifeboat's child went. Who the 41 at the diner were to it, and what became of them. The name of the woman in the sail boat.
- Who asked for the burn in June, and which of Jiro's seven worked it out.
- Mira's name for the ship. The person whose coat Jiro was holding.
- The house that everybody dreams about: on a corner, a red carpet with a burn in it, nineteen stairs, the ninth one loose.
- Whether there is a cat.
- The name of the man with the cutter, and what became of him. Who took the bread knife to number nine (L-098).
- What the child will be, what it's called, and how it goes, in a run that has one on the way (L-092). When Amara is with both the Commander and Tomas, whose it is.
- Whether there is water under the ice where they land, and whether anything lives there. What becomes of Noor after the light changes.

## 9. Rules that keep lines true

1. **Two or three tellings.** A scene listed in `TOLD_AGAIN` has two texts, and one listed in `TOLD_THIRD` has a third (`src/tellings-*.js`, one file for each part of the story), for every third run. A new fact goes in all of them.
2. **Sela never shortens a word.** "I will not", always. Exceptions: her bluff at cards, words quoted back, and the adult scenes.
3. **Lena** gives the verdict first. **Elias** gives short facts. **Mira** never says "probably" without a figure. **Tomas** speaks plainly and at more
   length, and has no sayings. **Amara** teases, and says "love". **Jiro** gives numbers and draws no conclusion. **Vess** talks like a log, and her joke comes half a beat late.
4. **"The breach"** is the ring tearing open. **"The cascade"** is Earth. **"The crisis"** is the late one, air or heat. The lower ring failing is none of them.
5. **The ration order is about food and water.** It does not touch the air.
6. **The vault order and the late crisis are separate.** Any pair of the two can happen in a run.
7. **Dreams, circles and machines** may be strange. No line confirms anything supernatural.
8. **Count who is left.** A run can lose everybody but one, or everybody. Before "everybody", "they" or "somebody" in a late scene, ask
   `nearlyAlone()` (`src/state.js`).
9. **No sun.** The planet has none. Nothing rises there, and light is what they brought.
10. **Numbers that must not drift:** 04:19:07 · Tube 3 · 214 · 341 · 140,006 · E-6103 Noor, Jakarta · nine through the hatch · nineteen
   days · 181 to 184 · 90 to 120 cycles · six years · change orders 4417 and 4491 · 61, 19 and 42 systems · 11 strikes and door six.
11. **Endings cite only this run.** Nothing about what another choice would have done.

## 10. The eight endings

| Ending | What it is |
|---|---|
| The Yellow Circle | The crew hide Sela's twenty-three marks among hundreds of their own, and nobody can find them again, not even Sela. Needs Sela heard, no venting, a crew that leans to the living |
| Landfall | On the ground, in the dark. Needs the course held, the window, and enough of everything left |
| The Way Back | Turned for Earth, and arrived. They look |
| The Living Ship | Warm and loud, and the vault paid for it |
| The Quiet Ship | The last light goes out |
| Still Burning | They hold |
| Fracture | Two suppers, or one crew that has stopped answering back |
| The Long Dark | Alive. One day at a time |

The exact conditions are in `endingAhead` in `src/engine-endings.js`.

Every ending has a last stretch between the order and the end. Landfall, The Yellow Circle and The Way Back have a route of
several screens (`src/scenes-56.js`, `57`, `74` and `79`), and Landfall goes on for its first forty days (`src/scenes-109.js`). The other five have one last scene each (`src/scenes-115.js`). Its
three answers cost nothing, and the ending says which was given:

| Ending | The last scene |
|---|---|
| The Living Ship | The lit number outside the vault takes four watts, and the galley wants the bulb |
| Still Burning | Your name has been ruled off the watch rota for one night, by all of them. Elias thought of the ruler |
| The Quiet Ship | Power until morning for one thing more: the heater, the radio, or the little speaker with three songs on it. The vault and the fans are still running |
| Fracture | Two suppers in one galley, with a plate for you at both. If they still obey, one supper, and nobody talks |
| The Long Dark | The printed calendar runs out |

The Quiet Ship can be reached with one person left, or with nobody. It is told to two people, or to one, and nobody in it is
"all of you".

## 11. How to keep this file

- A pull request that adds a fact to the story adds it here, in the right table, marked drawn if it isn't always true.
- If a new line would answer something in §8, stop, and ask Manraj.
- Before you change a line, search `scripts/` for a few of its words. Many are pinned by a check.
