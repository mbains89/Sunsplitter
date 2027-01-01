# The year on the ground

`PROPOSAL, NOT FOR LANDING · SUN-PLANET-YEAR-01 · story calls 4500 to 4699`

Manraj chose "Yes, the whole year" on 2027-01-01 (board, q210). By the same board's q250, new stories go into the game only after three
strangers have played it, so this stays on its own branch until then. A playable sample of the first month is at
https://claude.ai/artifact/QrTrXykKSnjY5Ftmf15b4y

## What it's about

You've landed, and nobody has to obey you any more. You ask, and people answer out of what you did on the way.

## Where it starts

After `winter_cradle` (day 40). The player is asked once: stop here (Landfall, as it is today) or stay for the year. Whoever stops gets today's
ending, word for word. The year has its own ending page.

## The months

| Part | Days | What happens | The big decision | Somebody can be lost |
|---|---|---|---|---|
| 1. The first no | 41 to 70 | Somebody refuses an order. Jiro finds warm ground. The ship rolls | Who decides now; who goes, who stays | No |
| 2. Two lamps | 71 to 130 | Two houses, one sled. What's in the hold is shared out | Who gets the plate, the heater, a third of the vault | No |
| 3. The long cold | 131 to 200 | The sky snows for three weeks. The sled can make one journey | Which house is kept warm. Who goes out between them | Yes, by an order or a refusal, and the button says so |
| 4. Lena's chair | 201 to 260 | Lena dies, or the chair has been empty for months | Who is trusted with everybody's life | Lena, if she's alive. It can't be prevented |
| 5. Somebody new | 261 to 320 | A child is born: Noor, a crew member's, or both | Who is there; who she goes home with | Not the child. See the rulings |
| 6. One supper | 321 to 365 | A year. One table, for whoever comes | One town, two, or a last order that nobody has to follow | No |

## Who leads

Flag `year_lead`, set on day 41: `table` (everybody, at supper), `you` (until winter's over) or `own` (everybody runs their own work). It can change
at the start of part 4. It changes who can say no, how fast things happen in an emergency, and how people speak to you. It's never scored.

**Asking.** A person's answer comes from what the game keeps already: trust, a broken promise, an overruled vote, who you left, who you lost. Each
refusal says its reason out loud. You can nearly always do the thing yourself, more slowly and at more risk.

## How the trip shapes it

| From the ship | On the ground |
|---|---|
| Somebody died of an order | It's the first thing that the angriest person says when you ask for help |
| Somebody was left outside | Nobody calls them by name until you do. Whoever wanted to go back goes out on the radio every night |
| The vault was spent in part | That's what the two houses share |
| The commander's file came out | The table knows already, and it's used against you once, and for you once |
| A promise kept or broken | One yes that you didn't expect, or one no |
| The winter's building, name and door | Where supper is, what the map says, whose door it is |

## Love

- Partners are whoever they were on the ship: nobody, one, or several. No scene assumes one. No romance with a man.
- On day 58 the first house goes up, and who lives in it is asked, never told.
- The two houses can be between you and somebody that you love. The walk is nine kilometers.
- A partner who died is a name on a door, a place at the table, and somebody else's bad joke. A new love may begin from part 2, never in the first month.
- The private evenings on the ground are written like those on the ship, in full, with the grown-up pictures that exist. Parts 2, 3 and 6 each have room for one.

## Rulings that only Manraj can give, before the part that needs them

| Needed for | Question | What I'd do |
|---|---|---|
| Part 3 | May somebody die after a landing? L-074 says no | Yes, one person at most, and only by a button that says so |
| Part 5 | What becomes of Noor? | She's born, healthy, and we stop on her first day. What she'll be stays unsaid |
| Part 5 | If a crew member is pregnant, is the child born? | Yes, off the page: a door, a noise, and who comes out to tell you |
| Part 5 | Whose it is when Amara is with you and Tomas | Nobody asks, and the scene says that nobody asks |
| Any | Is there water under the ice, or anything alive? | Stays unsaid |

## Size, all estimates

About 140 scenes, 65,000 words, 60 pictures and 60 checks. Parts 1 and 2 came out shorter than that: eleven scenes and ten.


## Part two as written (days 71 to 130, `src/scenes-166.js` to `170.js`)

Two houses, one life each, and the question of who may say no to whom. Who lives where comes from day 70, and one person can change houses.

| Day | Scene | What you decide | Where it comes back |
|---|---|---|---|
| 76 | `lamps_list` | Who gets the spare heater | The night of day 90 |
| 83 | `lamps_visit` | What you do in a house that manages without you | Trust |
| 90 | `lamps_night` | A night with whoever you're with, near or far, one or several; or a friend on the radio | |
| 97 | `lamps_rule` | Who has the last word between the houses | The cells, and the ending |
| 104 | `lamps_sled` | What you say to somebody who took the sled alone | They may stay there for good |
| 111 | `lamps_pod` | Five beans, for all of you | The last page |
| 118 | `lamps_stones` | What you say about the dead | The ending |
| 124 | `lamps_cold` | Who hears first that three weeks of snow are coming | |
| 127 | `lamps_share` | Twelve power cells, and each house needs eight | Part three begins from it |
| 130 | `lamps_page` | The snow begins | |

Asking for eight for your own house only works if the houses gave you the last word on day 97, and they only do that if they've let you go on deciding since day 41.
