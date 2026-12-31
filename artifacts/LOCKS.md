# Sunsplitter — Stable Lock Ledger

**Owner:** Manraj  
**Lock steward:** Lead (Claude, per `AGENTS.md` v2)  
**Full decision language:** [`ROADMAP.md`](ROADMAP.md)

This ledger gives decisions durable identities. IDs are never reused or renumbered. A row may change disposition only when Manraj approves and the lead records the ruling; prior meaning remains recoverable in Git. This file does not paraphrase detailed scope: the cited roadmap section remains authoritative.

Dispositions use the roadmap vocabulary: `LOCKED`, `DECISION_GATE`, `CANDIDATE`, `HELD`, `DEFERRED`, `OUT`, `REJECTED`, and `ACCEPTED_LIMITATION`.

## Standing locks

| ID | Disposition | Subject | Authority |
|---|---|---|---|
| L-001 | LOCKED | Authority and change-control law | ROADMAP §1 |
| L-002 | LOCKED | Permanent product, canon, causality, architecture, state, UI, art, and release locks | ROADMAP §2 |
| L-004 | LOCKED | Dependency spine and milestone order | ROADMAP §4 |
| L-005 | LOCKED | 0.28.2 ten-ticket Truth Hotfix batch boundary | ROADMAP §5 |
| L-006 | LOCKED | 0.28.3 Chain-of-Custody and Systemic Truth scope | ROADMAP §6 |
| L-007 | LOCKED | Player-experience gate sequence PX-0 through PX-6 | ROADMAP §7 |
| L-008 | LOCKED | 0.29 What Remains narrative destination | ROADMAP §8 |
| L-009 | LOCKED | 0.30 onboarding, opening, and wrapper definition | ROADMAP §9 |
| L-010 | LOCKED | 0.31 external review definition | ROADMAP §10 |
| L-011 | LOCKED | 0.32 PC-readiness definition | ROADMAP §11 |
| L-012 | LOCKED | 0.33 commercial direction | ROADMAP §12 |
| L-013 | LOCKED | 1.0 release-candidate and launch gate | ROADMAP §13 |

The owner-approved 2026-08-30 tiered-CI amendment is recorded under existing stable identity **L-006** because it changes only ROADMAP §6's Chain-of-Custody process: inexpensive non-certifying ticket checks, the strict consolidated close-out gate, and exact-`main` post-merge rerun. It creates no new lock, release credit, certification, publication, deployment, or ruleset-mutation authority.

## Ruled (0.28.2 blockers closed 2026-08-18)

| ID | Disposition | Subject | Ruling | Ruled |
|---|---|---|---|---|
| L-020 | LOCKED | `pair_shield_cold` | Make the Elias→Mira shield consequence reachable exactly once after Mira’s lethal path. Do not retire. | 2026-08-18 Manraj |
| L-021 | LOCKED | Global cost rule | Every rendered scene must always have at least one affordable/enabled exit (zero-cost degraded exit allowed). Never soft-lock. No silent clamps. | 2026-08-18 Manraj |
| L-022 | LOCKED | `vault_priority` | Preserve the player’s early Living/Future ideology choice. Re-key the later Lena choice so it no longer overwrites `vault_priority`. | 2026-08-18 Manraj |
| L-023 | LOCKED | `pair_turn` | Remove the unused `pair_turn` flag from engineFlags / runtime state. | 2026-08-18 Manraj |
| L-024 | LOCKED | Untested promise domain (Option B) | Untested promises remain `"made"` and are omitted from ending reflection / “What remains”. Never invent a player-authored betrayal on a dead holder. | 2026-08-18 Manraj |

## Ruled and deferred (L-025–L-028; 2026-08-19)

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-025 | LOCKED | Commander identity, Option B. Manraj opened a past for the Commander on 2026-12-25 (L-071); the rest stands | ROADMAP §§2, 7, 14 | 2026-08-19 | Manraj | `009fca7884e360486ddda172c389f480b62323a5` |
| L-026 | LOCKED | Last Off-Shift zero/one defensive save-recovery guards | ROADMAP §§6, 14 | 2026-08-19 | Manraj | `009fca7884e360486ddda172c389f480b62323a5` |
| L-027 | LOCKED | `vess_course_lost` and downstream-course promise retirement | ROADMAP §§6, 14 | 2026-08-19 | Manraj | `009fca7884e360486ddda172c389f480b62323a5` |
| L-028 | DEFERRED | Ticket 2 new-crew indicator, default-retire evidence gate | ROADMAP §14 | 2026-08-19 | Manraj | `009fca7884e360486ddda172c389f480b62323a5` |

## Ruled (art identity; 2026-08-31)

Documentation-only. These rows record identity law. They do not authorize image deletion, unwire, regen, wiring, publication, or a new art batch. Spine order in ROADMAP §4 still controls when art bytes may change.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-029 | LOCKED | Vess portrait identity | ROADMAP §2 art; ART_RULES identity honesty; ART_REQUESTS 2026-08-15 `vess.jpg` lock | 2026-08-31 | Manraj | `060d5771019a86f1f5c7a244e22a08fa0b1e8713` |
| L-030 | LOCKED | Mira iris identity | ROADMAP §2 art; ART_RULES identity honesty | 2026-08-31 | Manraj | `060d5771019a86f1f5c7a244e22a08fa0b1e8713` |

### L-029 approved language

`images/vess.jpg` is the sole official Vess face. `images/bodysuit_vess.jpg` is the only approved bodysuit twin. Downstream Vess plates inherit that tank lock only.

The porcelain / younger / paler / lock-over-RIGHT set is discarded as Vess identity. Keep the files on disk as rejected reference until a later authorized art ticket unwires or replaces them. Do not treat them as locked. Do not wire them as Vess.

Discarded as Vess:
`vess_boarding.jpg`, `vess_intimate.jpg`, `vess_offer.jpg`, `vess_signal.jpg`, `vess_signal_2.jpg`, `vess_signal_3.jpg`, `offshift_vess.jpg`, `romance_vess_1.jpg`.

Identity-valid Vess plates at the ruling audit:
`vess.jpg`, `bodysuit_vess.jpg`, `afterglow_vess.jpg`, `lingerie_vess.jpg`, `shower_vess.jpg`, `pursuit_vess.jpg`, `rear_vess.jpg`.

`romance_vess_1.jpg` is discarded on two counts: porcelain face and invented Commander face (L-025).

### L-030 approved language

Mira’s irises are ice-blue. Green-eyed Mira is drift. Hair remains dark brown in a messy bun. Skin remains olive/tan and clean. Heavy freckles remain Amara’s mark, not Mira’s.

Official lock bytes remain `images/mira.jpg` and `images/bodysuit_mira.jpg`. Green-eye / freckled Mira plates are not identity-valid. This row does not authorize regen.

## Ruled (growth roadmap; 2026-11-05)

Manraj approved the *Sunsplitter Feature Roadmap Proposal* in full on 2026-11-05, each decision as the lead recommended. These rows open named sub-locks of L-002 and renumber the version spine; the approved language is in ROADMAP §2 and §14A. They authorize ticket PRs on the work branch for the waves in order. They mint no version paint and carry no close-out, release, deploy, Netlify, certification or publication credit. `landing_sha` is the commit that recorded the ruling.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-050 | LOCKED | Romance arcs run to a named end state (offer, cost, late callback inside a hard decision, last scene); existing flags and trust carry it; no meter (D1) | ROADMAP §2 romance; §14A Wave 1 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-051 | LOCKED | Story growth II widens the Landfall and Yellow Circle endings into full routes with the existing cast; a new post-ending cast is rejected (D2) | ROADMAP §2 product and canon; §14A Wave 3 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-052 | LOCKED | Three named local save slots plus export; slot 1 is the current save; legacy saves migrate (D3) | ROADMAP §2 UI and save model; §14A Wave 2 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-053 | LOCKED | One backend exception: an anonymous choice counter on a serverless function; counts only, shown after choosing, game plays with it down (D4) | ROADMAP §2 architecture; §14A Wave 3 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-054 | LOCKED | Cross-run ship memory in its own namespace: endings reached, crew lost, plates seen, memory board, great forks; never changes an outcome; never inside an ending (D5) | ROADMAP §2 UI and save model; §14A Wave 2 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-055 | LOCKED | Chapter start from Act 2 or Act 3 after a finished run, from that run's own state; grants nothing a fresh run could not reach | ROADMAP §2 UI and save model; §14A Wave 3 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |
| L-056 | LOCKED | Version renumbering: growth waves are 0.37–0.40; External Review 0.41, Cohort 0.42, Commercial 0.43, Rehearsal 0.44, then 1.0. Tools budget: playtest recruiting first, art and audio at their waves (D7, D8) | ROADMAP §4; §14A; §18 | 2026-11-05 | Manraj | `c1be5d7cc2154be576c7741a9d9846872b667bc3` |

On 2026-11-05 L-040 (the explicit-content toggle) stayed HELD: Manraj re-affirmed it (D6), to be decided on the gate-2 playtest evidence at Wave 4. He opened it on 2026-11-23; see "Ruled (2026-11-23)" below. L-047 (no HUD, dashboard, meters or quest log) is untouched: the backlog, gallery and memory board are read-only and post-run.

## Ruled (2026-11-06)

Manraj ruled these on 2026-11-06 in the Orchestrator lead chat, each as the lead recommended; the answers are recorded verbatim in the project doc `claude/decisions/2026-11-06.md`. The approved language is in ROADMAP §2. These rulings authorize ticket PRs on the work branch. They mint no version paint and carry no close-out, release, deploy, Netlify, certification or publication credit. `landing_sha` is the commit that recorded the ruling.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-057 | LOCKED | A choice may carry `reply`: one to three lines that open the next screen once. Presentation only, never saved; a dead or unrecovered speaker's line is dropped | ROADMAP §2 architecture | 2026-11-06 | Manraj | `a6db6d50e7cd97cbf27515150812aa9dcd43dbdc` |
| L-058 | LOCKED | Disabled choices keep their honest reason, and a reader setting turns the cost tags of the enabled ones on and off (D14). The default it set, off, was replaced by L-106 on 2026-12-30 | ROADMAP §2 UI and save model | 2026-11-06 | Manraj | `a6db6d50e7cd97cbf27515150812aa9dcd43dbdc` |
| L-059 | LOCKED | Paced paragraph reveal by default, with a paced/instant reader setting; scenes show whole on resume; choices follow the last paragraph; plate push-in only within Muse's cleared crop (D15) | ROADMAP §2 UI and save model | 2026-11-06 | Manraj | `a6db6d50e7cd97cbf27515150812aa9dcd43dbdc` |

The same day Manraj named the Orchestrator chat the lead (STATUS decision 16), and ruled that Myth and Muse reads may run in the lead chat as independent reviewers (decision 15). Those are process rulings, recorded in STATUS, not locks.

## Ruled (engine split; 2026-11-11, confirmed 2026-11-14)

Manraj ruled this in the cleanup chat. On 2026-11-11, asked how the cleanup should treat L-043, he answered "Open it now": allow splitting `engine.js` into several plain script files, still no bundler. On 2026-11-14 he confirmed it ("1 confirmed"). On 2026-11-23, in the lead chat, he told the lead to record it. The questions and answers are verbatim in the project docs `claude/cleanup/2026-11-11.md` §1 and `claude/decisions/2026-11-14-cleanup.md`. The approved language is in ROADMAP §2 architecture.

This is the separate approval the deferred row named. It covers `src/engine.js` only: a split of `src/state.js` stays deferred until after 1.0 or a separate approval, and TypeScript, a framework, a bundler and a component rewrite stay out before 1.0. The ruling authorizes ticket PRs on the work branch. It mints no version paint and carries no close-out, release, deploy, Netlify, certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-043 | LOCKED | Engine split: `src/engine.js` may be split into plain script files that `index.html` loads; no bundler or build step. A `src/state.js` split stays deferred until after 1.0 or separate approval | ROADMAP §2 architecture; §16 | 2026-11-11, confirmed 2026-11-14 | Manraj | `b49e6272c8381c521e1a6a2da6067325bdaaf97c` |

Two guard rulings go with it. They are recorded in STATUS decision 29, not as locks: on 2026-11-14 Manraj let the lead change the two repo guards that pinned `src/engine.js` as one file ("2 yes"), and on 2026-11-23 he approved lowering `portrait-fallback`'s engine allowance from 3 to 2 ("go with your best recommendations", recorded in `claude/cleanup/2026-11-23-engine-split.md` §2).

## Ruled (2026-11-23)

Manraj ruled these on 2026-11-23 in the Orchestrator lead chat, each as the lead suggested ("41 and 42 lets go with your suggestions"). The items and his answer are recorded verbatim in the project doc `claude/decisions/2026-11-23.md`. The approved language is in ROADMAP §2. These rulings authorize ticket PRs on the work branch. They mint no version paint and carry no close-out, release, deploy, Netlify, certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-040 | LOCKED | Nudity filter: a reader setting that covers nudity in pictures only; off by default; no new art (a covered picture is blurred or swapped for an existing one); text unchanged. Replaces the 2026-11-05 hold on the breast-cover / explicit-content toggle | ROADMAP §2 romance and adult content; §14A Wave 4; §16 | 2026-11-23 | Manraj | `710106f21aa890b28ab3b822e2c3b2f67ccfa0c1` |

The same answer confirmed that L-043 covers `src/engine.js` only, as recorded above: a `src/state.js` split stays deferred.

## Ruled (2026-11-25)

Manraj ruled this on 2026-11-25 in the Orchestrator lead chat. Asked which batches to unlock for that night's build, "each one I'll go ahead with on my recommendations", he picked "Wave 2 (Recommended)". The question, the options and his answer are verbatim in the project doc `claude/decisions/2026-11-25.md`. ROADMAP §14A records the early entry and the Wave 2 design rulings. This ruling authorizes ticket PRs on the work branch. It mints no version paint, credits no gate, and carries no close-out, release, deploy, Netlify, certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-062 | LOCKED | Text backlog: a per-run, read-only record of the text shown and the orders given. It is kept beside its slot's save, in its own key, and bound to that save. Scenes, endings and saves never read it. Reply lines appear in it as history; L-057 still governs the live screen. It is cleared with the save and not exported. In-run only in Wave 2; since 2026-12-24 What Remains may also show the finished run back, read-only and keeping nothing new (SUN-READ-RUN-01) | ROADMAP §14A Wave 2; §16 | 2026-11-25; amended 2026-12-24 | Manraj ("Yes, add it", to "Let players read their whole run back after an ending?") | `71c90450a68a914bea2047f22ffa5fe87f6f9b08` |

The same answer settles two readings of existing locks, recorded in ROADMAP §14A Wave 2 and not as new rows. L-052 covers exactly the slot storage keys listed there. L-054's namespace holds a per-run trail of hard-call scene ids, which feeds only the memory board.

## Ruled (2026-12-22)

On 2026-12-22 Claude asked Manraj whether it could make the calls he had not ruled on in the open story questions, "with each one listed for you to reverse", and he answered "2 yes". Claude made this call under that answer. It is one of seven, listed in STATUS decision 37; the other six are story and art calls that need no lock. It mints no version paint and carries no certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-061 | LOCKED | Hub return key: one per-run flag, `hub_elias_hour`, written by the post-vault corridor's offer of Elias's hour and read only by that corridor's text. Narrower than the visit counter first proposed | ROADMAP §2 architecture | 2026-12-22 | Claude, delegated by Manraj | `b78cccb865196b1f556d1d05c6d3f4d4e09dd429` |

## Ruled (2026-12-23)

Manraj was asked whether he wants audio and answered "Yes to audio" in the project chat. That opens ROADMAP §14A Wave 4 workstream 1 ahead of gate 3. The design in the row is Claude's reading of that workstream, for Manraj to change in play. It mints no version paint, credits no gate, and carries no certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-063 | LOCKED | Audio: ambient beds by location, music cues and short sounds for things the text names (seventeen beds and eight cues since 2026-12-25; eight and three at first), made in the browser with no audio files; a Sound setting (on, low, off) in its own key, `sunsplitter_sound_v1`. Presentation only: never in run state, saves or exports. Every ending sounds the same, and no sound tells the player something before the text does | ROADMAP §14A Wave 4 | 2026-12-23; extended 2026-12-25 | Manraj ("Yes to audio"); the extension is Claude's call under Manraj's standing rule to make small design calls and list them, and they can reverse it | `2ceea45aa42be25cc566f89b30f413cd04c15b29` |

The same day Manraj wrote in the project chat: "Keep building and improving the game I will play later. You keep working. Think about what else would be fun to add to the game". Claude chose the additions in the row below under that message, posted the list to them, and built them. They can reverse any of them. It mints no version paint, credits no gate, and carries no certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-064 | LOCKED | Optional evenings, once each per run, from the post-vault corridor or from the quiet stop after the crises, with the existing cast and existing pictures: card night, a shift outside, the Book, night radio, an hour without weight, and one private hour each with Jiro and with Vess, and Amara's last grow lamp. Their flags are listed in `src/state.js`. No meter, currency, tally or grade is kept or shown, nothing marks a bluff, and nobody's death is ever bet on | ROADMAP §14A, Additions | 2026-12-23 | Claude, delegated by Manraj | `02e1261b2d0522fb10be9515c623ef7f4827a37c` |
| L-065 | LOCKED | Reasons to play again: the private hours and endings a player has reached are kept as printed, in their own key `sunsplitter_private_hours_v1`, to read again from the gallery. Nothing unreached is listed and nothing is counted. It is never in run state, saves or exports, and changes no outcome (L-054). A later run also shows an old command-log entry and at most one line at the places where the last finished run turned; it names nobody lost and grades no order. The Commander panel offers four harder starts beside the usual run (failing hull, short stores, nobody else dies, all three), kept in the flags `terms` and `terms_broken`; nothing is graded or unlocked. It also offers today's ship, whose draws all come from the date kept in the flag `day`, with no streak and no score, and the last run's ship over again, kept in the flag `again`, and a ship that somebody sent as a link, kept in the flag `ship_sent`; the link holds only what that run drew. What Remains also puts out the notebooks of two of the living, of which one can be read (flag `notebook`); it changes nothing | ROADMAP §14A, Reasons to play again | 2026-12-24 | Claude, delegated by Manraj | `c40c2dd115030ab0227d57aef079278fc798a8e9` |
| L-067 | LOCKED | A different run each time. The crew secret: one of Lena, Elias, Mira, Amara and Sela is hiding something, drawn once a run from the living, and never the person who had it last run. Two clues fit one person; the player has one guess. Every run learns the truth once: asked, caught, owned up to, or found among what the dead left. Kept, told or ended, each with its own small cost and none graded. Kept in the flags `secret`, `secret_was`, `secret_how`, `secret_asked` and `secret_end`. Each secret is true only in the run that draws it. The order of events: four events before the lower ring fails and three after the corridor are drawn in a new order at the start of each run, kept in the flags `act1_left`, `act1_now`, `calls_left` and `call_now`; a run short of hull, stores or Cohesion plays the written order; the vault, the lower ring, the last crisis and the final order never move | ROADMAP §14A, The crew secret, and Events in a different order | 2026-12-24 | Manraj ("Yes to each"); the details by Claude, delegated | `c40c2dd115030ab0227d57aef079278fc798a8e9` |
| L-068 | LOCKED | The course map and travel. The Menu holds a map of the route, drawn from the run's flags, which names only what the player has seen and shows no numbers. The player picks which rescue comes first, and after a rescue is offered two marks with fuel for one, or eases the hull instead. Marks are drawn once a run and kept in `course_marks`; the rest is in `course`, `course_leg`, `course_seen` and `course_spare`. A place is a scene group from `stop_<key>` to `course_back`. A run with no marks plays the written route | ROADMAP §14A, The course map | 2026-12-24 | Manraj ("Yes they should be able to, we can trigger certain events when we go to a certain location"); the details by Claude, delegated | `c40c2dd115030ab0227d57aef079278fc798a8e9` |
| L-069 | LOCKED | Crew with lives of their own. Romances, grudges and friendships between the existing crew, shaped by the Commander's orders and acted on without asking, kept in one flag per moment (`src/state.js` lists them) with no meter. Moments are played by `livesHandoff` in front of the scene a run was walking into, each once, at most one refusal a run. While Lena is with Elias, Mira with Jiro, or Sela with Vess, they are not offered to the Commander. A run draws three of the seventeen later stories. In a run that made something of the right two people, each of the four late deadly orders has one more answer, which costs supplies or hull and kills nobody. More pairs follow without waiting for a playthrough (Manraj, 2026-12-25) | ROADMAP §14A, Crew with lives of their own | 2026-12-24 | Manraj (chose "Crew with lives of their own"); the pairs and details by Claude, delegated | `684bcd10030a1052444d0277e21a0310ef1bb382` |
| L-070 | LOCKED | What tore the docking ring open on the first night: the late boat. Twelve people left at the tube caught up in a yard boat and could not stop; Rourke had opened door six for them. It is true in every run and is found out over several. Clues may show what Rourke did that night, never what he was trying to say. A run has up to three things to notice, kept in the flags `night`, `night_found` and `night_known`; the memory board keeps what was found and the player's answer. It adds no screen, counts nothing and changes no outcome. The twelve are never named. The cascade, the berths and the Commander's boarding stay unsettled | ROADMAP §14A, The first night | 2026-12-25 | Manraj (chose "The late boat"); the clues and details by Claude, delegated | `5257f37b6f603e3713bd68ffb561767a5d66a35b` |

## Ruled (2026-12-24): new branches

Manraj wrote in the project chat: "Yes to each. Also explore new potential branching paths even if we don't have art for them yet". Claude ranked the branches, sent him the list, and asked about the two that change the story most; he chose "Both". The row mints no version paint, credits no gate, and carries no certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-066 | LOCKED | New branches with the existing cast, built before their pictures exist and shown with people-free plates until then. Claude's own calls, reversible one by one: the chased signal leads to a tug; Elias spends the file; aboard Dawnbreak. Manraj's rulings: a rescue may be refused, so Tomas, Jiro or Vess can be left behind and die; and the ship may be turned back for Earth, an eighth ending that does not say what is left there. No new named crew, no meter, and nothing marks a branch as important | ROADMAP §14A, Additions | 2026-12-24 | Manraj | `12d15009bca3cacc3975573cea73018d580af515` |

## Ruled (2026-12-25): the Commander's past

Manraj was shown a playable draft and asked "Should your commander have a past that you pick?", and chose "Yes, add all four". The row mints no version paint, credits no gate, and carries no certification or publication authority.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-071 | LOCKED | The Commander may have a past, picked on the Commander panel: a judge, a strike leader, a captain who lost a ship, or a bus driver who was taken for the Commander. Picking none is the default and leaves the boarding unspecified. A past is true only in the run that picks it, is kept in the flags `before`, `before_did`, `before_end`, `before_with` and `before_told`, is never scored, and doesn't make a run longer. The Commander stays faceless, with no portrait, gender or name. Opens part of L-025 | ROADMAP §14A, Who the Commander was | 2026-12-25 | Manraj (chose "Yes, add all four"); the pasts and details by Claude, delegated | `237be57ad83f3dc9defda087d33d46bc6efead65` |
| L-072 | LOCKED | One private hour each evening. The first quiet night has time for one person, and the corridor after the vault has an evening for each of the others, with something else in between; no scene is cut or changed. On a player's first run the Commander form comes after Rourke and Lena, the past (L-071) isn't asked, and the corridor shows four doors at a time and goes quiet after seven hours, ten with the second stop. Saving the living at the vault still rules out a landing | ROADMAP §14A, One evening at a time | 2026-12-25 | Manraj (chose "Yes, build all four"); the numbers and wording by Claude, delegated | `a0942be0c10c7b86b60636f96d97190f5f63b6a7` |

## Ruled (2026-12-25): rebuilding the ship

Manraj was shown a playable draft and asked "Put the ship's shut rooms into the game?" The answer was "Yes, put it in".

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-073 | LOCKED | Rebuilding the ship. A new run has five of seven shut rooms, and parts to open three, chosen on a drawing of the ship. There are never enough for all of them, and one is lost if the second repair passes it over. It stands in the place of the two kinds of work (`arc_fork` and the screens behind it), which only older saves still play. An opened room may add a way out of a deadly order or a crisis, or an evening; it never takes one away. Every ending says what was opened and what stayed shut, and none of it is graded. No meter, no inventory of parts and no new crew: the people who left things in the rooms never boarded. Kept in the flags `rooms_*` and `room_*` (`src/state.js`) | ROADMAP §14A, Rebuilding the ship | 2026-12-25 | Manraj (chose "Yes, put it in"); the rooms and details by Claude, delegated | `62b20fe8e9074cca6ec36e55734aad07bc24fd29` |
| L-074 | LOCKED | The first winter. A run that lands plays on for forty days, in four short scenes between the hatch and the Landfall ending: what to build, what to call the place, the day that the sky snows on the pipe the ship breathes through, and whether to wake the first of the vault, Noor. No order there has a price and nobody can die in it, so a landing can't be lost. The ending is told from what was chosen. Noor isn't born in the game, and whether there is water under the ice isn't answered. Kept in the flags `winter_*` (`src/state.js`). The conditions for landing don't change | ROADMAP §14A, The first winter | 2026-12-25 | Manraj (chose "The first winter after Landfall"); the scenes and wording by Claude, delegated | `0db39e59c0c868c950f648af844afeed4ad09672` |
| L-080 | LOCKED | A slower build-up to the romances. Before the lower ring fails, Lena, Mira, Amara and Sela each leave a note on the Commander's door, and one can be answered: an hour that ends in a near miss, then a first date after the first rescue, or her note found in a pocket if she has died. It starts no romance and shuts none, and no private hour is changed. It's drawn as one of the run's early crew stories (flags `almost`, `almost_did`, `almost_end`): always on a first run, a little over half the time later, never twice running. L-075 to L-079 are kept for other work | ROADMAP §14A, A slower build-up | 2026-12-25 | Manraj ("of the romance options I think 1 and 5 make the most sense"); the scenes and wording by Claude, delegated | `81499f95a218344c25e4f0bdfba31e2aa0ac76d3` |
| L-081 | LOCKED | An hour as somebody else. Once a run, before the late crisis, the Commander sleeps for an hour and the player is one of the crew, with the chair: any one of the eight who is alive and aboard, never last run's. What they think of the Commander goes by the run, something small happens, and the Commander wakes up to one line in the log. It takes the place of one late crew story (flags `hour`, `hour_did`, `hour_end`). Nobody can die in it, and the Commander stays faceless and "they" | ROADMAP §14A, An hour as somebody else | 2026-12-26 | Manraj (card, "An hour as somebody else"); the scenes and wording by Claude, delegated | `364d2b0fe32caf5a376b59435dca9f85db42e84e` |
| L-082 | LOCKED | Tenser numbers. A gain of hull, trust or food counts for less once that number is high (0.6 of a point from 65, 0.35 from 80, never under one point in all), and the button prints what is really gained. Every run, the usual one included, loses a small share of its hull and food at five late screens that every route passes, and some trust at the last, each with a printed line; a share never takes the last of anything. The harder starts of L-065 lose less at their ten places, so landing is possible on each. No ending rule, death or meter changes | ROADMAP §14A, Tenser numbers | 2026-12-26 | Manraj (card, "Tenser numbers"); the amounts and wording by Claude, delegated | `143942fa33094f5fe6e1308ffe04fbf20d06b976` |
| L-083 | LOCKED | The ship writes back. After its reply about Tube 3 (L-075) the ship asks permission for everything, and the Commander decides what it may do by itself: small things, anything it thinks is right (doors too), or nothing without a yes. After the last order that comes to something once, on the run's own road, with no effect on any number, and it has a line in the ending. The ship stays polite, literal and well-meaning; it is never a threat and never a crew member. It isn't told what is left on Earth. No ending rule, death, meter or title changes | ROADMAP §14A, The ship writes back | 2026-12-27 | Manraj (card, "The ship writes back"); the scenes and wording by Claude, delegated | `6e6d82637feb227be3ea03e8b823fe476e6458f4` |
| L-084 | LOCKED | Several partners at once, each with a full story. In one run the Commander can have every one of the five: the hour out, the two moments, the quarrel and the making up, side by side, and nobody's story ends because of another. Everybody knows, and has agreed; being jealous is said and never shuts a door. Somebody who is with another of the crew (Lena and Elias, Mira and Jiro, Sela and Vess) can be with the Commander as well once both of them have asked. A run with one partner or none stays as long as it was. The endings and the last nights know everybody. L-083 is kept for other work | ROADMAP §14A, Several partners at once | 2026-12-27 | Manraj ("you can also have multiple full romance arcs with all the romance options", and card, "Yes, if everyone agrees"); the scenes and wording by Claude, delegated | `6e6d82637feb227be3ea03e8b823fe476e6458f4` |
| L-085 | LOCKED | The crew can overrule an order. Once a run, between the vault order and the late crisis, four people or more vote at supper on one order that the Commander really gave (the power at the vault, the keys, or orders starting when they are given). It is always carried; who votes how goes by trust and by the order. The Commander accepts it, tries it for four nights, or refuses, and it comes to something before the crisis, with a line at the last order and in the ending. It is never a change of command, and no ending rule, death or meter changes | ROADMAP §14A, The crew can overrule you | 2026-12-27 | Manraj (card, "The crew can overrule you"); the scenes and wording by Claude, delegated | `25ec9566cdddb9d342629b1acbf59ab8ab926bf9` |
| L-086 | LOCKED | Couples in the first winter. After a landing, one leftover piece of plate is a door that the ship cannot open, and the Commander decides whose it is: theirs and their partner's (or all their partners'), a crew couple's, everybody's in turns, nobody's, or a dead partner's cabin. With a living partner who was not wronged there is also a walk under the stars. No price, no death, and no ending rule changes; a dead partner is only ever a name on a door | ROADMAP §14A, Couples in the first winter | 2026-12-27 | Manraj (card, "Couples in the first winter"); the scenes and wording by Claude, delegated | `8cd071c655cf43a1b7c1c4499089a5c902cba578` |
| L-087 | LOCKED | Life aboard. When The Living Ship, Still Burning or The Long Dark is ahead, and three people or more are left, three short scenes come between the last order and the last scene: a false alarm, a day with nothing on the list, and a birthday picked for the Commander, whose real one is never told to the player. Not when the last order was to hold course, since the planet is a few days off. No price, no death, and no ending's gate, title or meaning changes. Kept by Manraj, 2026-12-27 | ROADMAP §14A, Life aboard | 2026-12-27 | Project coordinator, for Manraj, who was away (standing go to keep building); the scenes and wording by Claude, delegated | `1db5426c5edfd27f2d91187d4db2c1287b3d6fb0` |
| L-088 | LOCKED | More of life aboard. The chapter of L-087 is kept, and has two more scenes: the planet goes by (first, and only when everybody has been told about it), and an evening of stories (last), told for each partner, for several, for a partner who has died, and for a run with nobody. No price, no death, and no ending's gate, title or meaning changes | ROADMAP §14A, More of life aboard | 2026-12-27 | Manraj ("yeah lets keep it and maybe even expand on it"); the scenes and wording by Claude, delegated | `e040c9f3f18fdfd0691bd66189fd9a7bf76252ac` |
| L-089 | LOCKED | Tomas says "People were tier four." once, in The Living Ship ending, when he is aboard and alive. The words were reserved for a late scene where the living come first; they are now spent, and appear nowhere else. No ending's gate, title or meaning changes | ROADMAP §14A, Tomas's reserved line | 2026-12-28 | Manraj (card, "Yes, in that ending"); the lines around it by Claude, delegated | `afdfceb086c04dbc36e48ede04e1634afaced04a` |
| L-090 | LOCKED | Spoken voices for the eight crew and the ship: chosen lines only, recorded with ElevenLabs from voices designed for this game, never a copy of a real person; the setting says that they are AI voices. Rourke and the Commander never speak, and the private hours have no voices. A Voices setting (on, off) in its own key, `sunsplitter_voices_v1`, hidden until there is a recording. A line is spoken only when all of its words are on the screen, three a screen at most, never on a resume. Presentation only: never in run state, saves or exports. Extends L-063, which had no audio files. No recording goes in before Manraj has approved the script and the cost | ROADMAP §14A Wave 4 | 2026-12-27 | Manraj ("let's plan voices for all of them"; picked the voices by ear 2026-12-28); the rules are Claude's call and Manraj can reverse them | `afdfceb086c04dbc36e48ede04e1634afaced04a` |
| L-091 | LOCKED | The opening is still pictures, not a film. Eleven of them introduce everybody aboard (not Vess, who isn't yet) and show how Rourke was hurt: something at door six, his keys, and the docking ring tearing open. It never says what was out there (L-070). Shown once on each device; after that the three short slides. The Commander's face is never shown | ROADMAP §14A, The opening in still pictures | 2026-12-28 | Manraj (chat, "ok opening shots for introducing all the characters on the ship? We can also find out how rourke got hurt"); the shots, the lines and the once-a-device rule by Claude, delegated | `67c8db57603dbda06868c44762aded1efc6bfbcc` |
| L-092 | LOCKED | One more of you. In a run where the Commander had Lena stock for both outcomes, and somebody it could be has lived and was not wronged, there is one scene in the medbay: last in the chapter aboard, or on day thirty-five after a landing. It has the five pregnancy pictures, one for each partner. What the child will be, what it is called and how it goes are never said. No price, no death, and no ending's gate, title or meaning changes. | ROADMAP §14A, One more of you | 2026-12-28 | Manraj (art review page, yes to a scene for the pregnancy pictures); the scene and wording by Claude, delegated | `b7453873172635f7970d10a8818552a039268c99` |
| L-093 | LOCKED | Ten good pictures that had never been shown go in: eight in scenes that were there already, and two with a small scene each, Amara and a joint that lets go (`water_joint`) and Jiro counting how often the vault has been opened (`vault_count`). One of the two scenes in a run at most. No price beyond a point or two of cohesion, no death, and no ending's gate, title or meaning changes. | ROADMAP §14A, Ten pictures that were never shown | 2026-12-28 | Manraj (scenes page, yes to all ten; "put them all in"); the wording was on that page | `fac0155ffc2172d55a0a4b679e99d64fe5659664` |
| L-094 | LOCKED | Time passes, and the ship stops when somebody dies. Ninety-one quiet days in front of Lena's alarm, spent mostly with one person (`long_middle`), and the evening after Lena, Tomas, Elias or Mira dies at their alarm (`night_after`). No price beyond a few points of cohesion or hull, no death, and no ending's gate, title or meaning changes. | ROADMAP §14A, Time passes, and the evening after | 2026-12-28 | Manraj (chat, "can you review the full storyline, plot and dialogue and look for updates"); the two scenes and their wording by Claude, delegated under the standing instruction to make small story calls and list them | `ce165697c9eeac2ad4f1cbded9bf629e1fb667ab` |
| L-095 | LOCKED | Elias, Tomas and Jiro each have a story with the Commander in two halves, and each of them comes to the Commander for it: a coat, a tin of dirt from the annex, and a star. Two of the three in a run, a different one sitting out each time. They take the place of corridor hours, so a run gets no longer. No romance with any of the three, no price, no death, and no ending's gate, title or meaning changes. | ROADMAP §14A, He comes and finds you | 2026-12-28 | Manraj asked for the audit and for whoever needs more to get it; the lead made the story calls (660 to 667), each reversible | `38ec3c26` |
| L-096 | LOCKED | One exception to the faceless Commander (L-025, L-029), for one picture only: `images/vess_window_night.jpg`, Vess and the Commander at the observation window, where the partner's forehead and brow show above her hair. It goes in as it is. Every other picture keeps the rule, and this one is no precedent for `romance_vess_1.jpg` or `romance_sela_1.jpg`. | ROADMAP §14A, One picture that shows a brow | 2026-12-28 | Manraj (chat, "ok you can just lock in this image", after the brow was pointed out); the scene it goes in was chosen by Claude and can be moved | `81f6aaab972bff33e323538da35b30cb127d3c9d` |
| L-097 | LOCKED | Mira, Amara and Vess each have a story with the Commander in two halves, as a friend and not a partner, and each of them comes to the Commander for it: a music box, a jar under the bunk, and a list of words. Two of the three in a run, a different one sitting out each time, and a partner gives her place up. No price, no death, no romance started or shut, and no ending's gate, title or meaning changes. | ROADMAP §14A, She comes and finds you | 2026-12-28 | Manraj asked for the audit and for whoever needs more to get it; the lead made the story calls (668 to 674), each reversible | `38ec3c26` |
| L-098 | LOCKED | Sela's twenty-three yellow circles are a secret map, made without her knowing: of the vault's power line, and of places along the course on the course map. The private scenes, the pictures and the ending's gate don't change. | ROADMAP §14A, Sela's circles are a secret map | 2026-12-28 | Manraj (chat, "lets go with direction 1, they can also represent location on the sector map"); the scenes and their wording by Claude, delegated under the standing instruction to make small story calls and list them | `eab52f9ba2fde3f18a63f5a98c2b9c4e56ee4a78` |
| L-099 | LOCKED | The Commander, Elias, Tomas and Jiro do something stupid together twice in a run (a tap, a boot, a landing game; a different one sits out each time), and each comes back later. Vess, when she isn't the partner, has a game for two that she played alone for six years. Friendship only: no price, no death, no romance started or shut, and no ending's gate, title or meaning changes. | ROADMAP §14A, In on it | 2026-12-28 | Manraj (chat, "we need more guy bonding time I think"); the scenes and their wording by Claude, delegated under the standing instruction to make small story calls and list them | `611e36f23d62397f766654ffb4e6f910133b078e` |
| L-100 | LOCKED | Love under pressure. When the air or the heat goes, the job that hurts wants one person for an hour, and the Commander's partner has put her name on the slate. Send her, send somebody else, or go; and afterward, at home, what that order did to the two of you. The evening after a death has one more answer, to go home, and if you don't she doesn't ask you before she goes in. It has the place of the quarrel and the making up in two runs out of three. Whoever goes in is hurt and gets over it; no private scene or picture changes, and no ending's gate, title or meaning changes. (L-099 is taken by a branch that hasn't landed.) | ROADMAP §14A, Love under pressure | 2026-12-28 | Manraj (chat, "Love under pressure: your romances get tested by the big emergencies, and your orders have a cost at home"); the scenes and their wording by Claude, delegated under the standing instruction to make small story calls and list them | `b3a0f17ab1afcbcbd102ed8bd2d9fe3219c26b9e` |

## Ruled (2026-12-25): who ordered the launch

Manraj was asked "Should the game finally answer who ordered the launch?" and chose "Yes: the ship did, by mistake" ("Late in the game Elias learns that the ship asked permission, nobody answered, and it took silence as a yes").

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-075 | LOCKED | The ship gave the order to seal Tube 3, by mistake. It asked station command if it could shut the door for a moment, because of a draft. Everybody there was dead. It took the silence for a yes, and sent the order to Elias on station command's form. With the door shut, it left. It meant no harm, and it's still waiting for the others. It is true in every run, and is told once, late, at the hatch where Tube 3 was: to Elias, or to the Commander if Elias is dead. This answers whose order Elias followed and nothing else in the five accounts (ROADMAP §2): what caused the cascade, the burn worked out in June, the shortened schedule and the codes on the list stay open. Kept in the flag `order_by` | ROADMAP §14A, Who ordered the launch | 2026-12-25 | Manraj (chose "Yes: the ship did, by mistake"); the scene and wording by Claude, delegated | `7300f32d89437f856bdca2641bc89c1e2fd32f63` |

## Ruled (2026-12-30): a light copy for the live site

Manraj was asked "Which of the last two cuts should I make?" and chose "Both": "The live site gets a copy of the game without the code notes, and about 0.5 MB of old documents goes." The card said that the first bends the "no build step" rule a little. It changes nothing about when the live site is updated: that still takes his yes each time.

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-101 | LOCKED | The files that go to the live site may be a copy of the repository's own without comments and the spaces that lines begin with (`scripts/build-live-copy.mjs`). The repository runs as it is written; nothing to install, and no name, string or picture changes | ROADMAP §2 architecture | 2026-12-30 | Manraj (decision card, "Both") | `779c000eeda7c6fff19c0af218b0ce8a622b32d8` |
| L-102 | LOCKED | On the live site, and only there, the scripts of `src/` may be one file, joined in loading order by `scripts/build-live-copy.mjs`. The repository keeps its separate files and has no bundler | ROADMAP §2 architecture | 2026-12-30 | Manraj (decision card "Join the game's scripts into one file on the live site?", "Yes, join them") | `41611fcd34dfe9228a0ed27b8f95451d88adc83b` |
| L-103 | LOCKED | In a few scenes an order that is something to hold on to can be held: a pad for the thumb, with a few lines while it lasts, and letting go stands for another of the scene's own buttons. The buttons are always there and do the same; the pad has no clock on the screen, writes nothing and is hidden from the keyboard and from screen readers | ROADMAP §14A, Ideas from other games | 2026-12-30 | Manraj ("Build it: ... Hold it shut") | `386b3984` |
| L-104 | LOCKED | Two habits. On the Commander form the player may tick up to two of six habits; each puts one button of its own in five scenes that the run already had. The button costs, writes and leads the same as one of the scene's own orders, so a habit is never an advantage, and some of them get the Commander into trouble. No levels, points, new screens or lines about how good anybody is: L-071 and the rule against a skill tree stand. None ticked is the default. First runs are asked too | ROADMAP §14A, Ideas from other games | 2026-12-30 | Manraj ("Build it: ... Two habits") | `386b3984` |
| L-105 | LOCKED | Everyone to their posts. Once a run, when the late crisis has its answer, four places have to be held at the same moment, and the Commander puts a name against each. Everybody has one place that is wrong for them, and somebody in the wrong place is hurt. Nobody dies of it. Nothing on the screen says who is right for what; how they answer does. An empty place is taken by whoever would ask for it | ROADMAP §14A, Ideas from other games | 2026-12-30 | Manraj ("Build it: Everyone to their posts ..."; decision card, "No, but they can get hurt") | `386b3984` |
| L-107 | LOCKED | One thing without asking. Each of the eight does one thing that nobody told them to, in two short halves, and the answer shows on them afterward: at the last supper, on the crew sheet and in the ending. All eight have the same standing: a run has four people's own stories, and the next run has the other four's; whoever didn't get their turn is first in the next run. Nobody leads a run. No romance with a man, no new picture, and no ending's gate, title or meaning changes | ROADMAP §14A, The crew at the heart of it | 2026-12-30 | Manraj ("I want the characters to be at the heart of the story"; decision card "Build each run around two of the crew, instead of all eight equally?", "No, keep all eight equal") | `7edaccfd` |
| L-109 | LOCKED | Whose alarm it is. All eight have an emergency that is their own: Lena, Elias, Mira and Tomas had one already, and Amara, Jiro, Sela and Vess each have one that comes of their own mistake. A run has one of those four at most, as that person's own story under L-107, so nobody gets more turns. What the Commander does about it shows on them afterward. Nobody can die in these four | ROADMAP §14A, The crew at the heart of it | 2026-12-30 | Claude, for Manraj ("I want the characters to be at the heart of the story"; offered as "emergencies belong to somebody", 2026-12-30). Can be reversed | `6ec240bd` |

### 2026-12-30: the crew's pages, and costs before the tap

From Manraj's own playtest. "Could we have something where I can click on a crew member and I get what I've done with them and what's left and possible romance or bond options?" And, asked "Show what each choice costs on its button, before you tap?", they chose "Yes, costs and gains".

| ID | Disposition | Subject | Authority | ruled_date | ruled_by | landing_sha |
|---|---|---|---|---|---|---|
| L-110 | LOCKED | The turn. On a phone held upright the words stand on the picture, a line or two to a tap, and the buttons come last. Every word of a scene is there, and "Picture only" shows the whole picture at any time. Whoever speaks is named, with their face. A scene may have up to two questions, `asks`, that cost nothing and decide nothing, behind one "Ask" button. The top bar has four numbers; the embryos are on the choices that cost them, and in the Menu | ROADMAP §2 UI and save model | 2026-12-30 | Manraj (messages, 14:16 and 17:06 UTC) | `e4e4973e` |
| L-111 | LOCKED | Free time. When nothing needs the Commander, the screen is everybody's face. A tap on somebody opens their page, and their page has what the two of you can do now. Everybody who has something for you is there at once, all eight the same size | ROADMAP §2 UI and save model | 2026-12-30 | Manraj (messages, 11:15 and 17:06 UTC) | `e4e4973e` |
| L-112 | LOCKED | The four numbers at the top open. Hull, cohesion and supplies each say what moved them, in the words of the order, and what is listed always adds up to the number. Crew says how each person stands to the Commander and what the two of you can do now. No menu says what a number does to an ending | ROADMAP §2 UI and save model | 2026-12-31 | Manraj (messages, 05:55 and 06:20 UTC) | `a46fb5dc` |
| L-108 | LOCKED | A crew member's page says what the two of you have done this run, what is left, and whether romance is open. It names where to look and never what will happen, and it is true: what it lists can still come, and nothing comes that it called closed | ROADMAP §2 UI and save model | 2026-12-30 | Manraj (message, 11:01 UTC) | `9c354eaa` |
| L-106 | LOCKED | Every open choice says what it costs and what it gives the ship, before the tap. The reader setting turns it off. Whose trust it moves is told only afterward. Replaces the default that L-058 set | ROADMAP §2 UI and save model | 2026-12-30 | Manraj (decision card, "Yes, costs and gains") | `9c354eaa` |

## Held, deferred, rejected, and limited

| ID | Disposition | Subject | Authority |
|---|---|---|---|
| L-041 | DEFERRED | Pair residual textures, debt, and pregnancy texture to evidence-gated 0.29 scope. Pairs among the crew were opened by Manraj on 2026-12-24 (L-069) | ROADMAP §14 |
| L-042 | REJECTED | Unrestricted AI roadmap editing; proposal PR only | ROADMAP §14 |
| L-044 | OUT | Native wrapper, gamepad, achievements, and cloud saves before 1.0 | ROADMAP §§13, 14 |
| L-045 | DEFERRED | Steam launch to a separate post-1.0 decision | ROADMAP §§12–14 |
| L-046 | OUT | Fixed event order. Reopened by Manraj on 2026-12-24 ("Yes to each"), and replaced by L-067 | ROADMAP §14A, Events in a different order |
| L-047 | REJECTED | Conventional HUD, dashboard, meters, and quest log | ROADMAP §§2, 14 |
| L-048 | REJECTED | V2 literal-name lint as a zero gate; spike detector only | ROADMAP §14 |

## Recording rule

For a new decision, allocate the next unused ID in the matching range, cite the exact authority, and preserve the approved wording there. For a ruling, change only the disposition and add `ruled_date`, `ruled_by`, and `landing_sha` columns in the same approved change. `landing_sha` records the approved ruling commit, not gameplay implementation. Never merge, split, or silently renumber an ID during a ruling pass.
