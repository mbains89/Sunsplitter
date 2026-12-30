# Sunsplitter

Sunsplitter is a short, grim narrative-survival browser game about commanding a damaged colonization ark after Earth's sudden cascade. It is a static HTML/CSS/JavaScript project with no build step, backend, account system, framework, or bundler.

## AI collaborators: start here

Read [`AGENTS.md`](AGENTS.md) before doing any work. It points Grok, GPT/Codex, Claude/Fable, Build, Art, and external reviewers to the same GitHub authority set and defines the required source-revision check.

| Document | Authority |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Process, roles, precedence, startup, and stop rules |
| [`artifacts/ROADMAP.md`](artifacts/ROADMAP.md) | Approved future scope, order, and acceptance gates |
| [`artifacts/PROJECT_STATUS.md`](artifacts/PROJECT_STATUS.md) | Current release, active work, blockers, evidence, and next action |
| [`artifacts/LOCKS.md`](artifacts/LOCKS.md) | Stable decision IDs and current dispositions |

Claude-compatible repository clients also load [`CLAUDE.md`](CLAUDE.md), which imports the canonical contract without duplicating it. Chat-only agents should use the raw GitHub URLs in `AGENTS.md`; do not upload duplicate authority files into provider project knowledge.

## Repository layout

- `index.html` — application shell and the one list of scripts, in loading order
- `css/` — interface and responsive presentation
- `src/state.js` — state model and shared helpers; `src/engine*.js` — scene engine, saves, dialogs, endings
- `src/scenes-*.js` — the scenes; `src/tellings-*.js` — the same scenes told another way for a later run, one file for each part of the story
- `images/` — the pictures (`images/light/` is made from them)
- `scripts/` — the checks; nothing in here is part of the game
- `artifacts/`, `docs/` — authority and specialist documents. Finished tickets and reports are in git's history only; [`779c000e`](https://github.com/mbains89/sunsplitter/tree/779c000eeda7c6fff19c0af218b0ce8a622b32d8) is the last commit that holds the old ones

## Changing something

- **A scene:** write it in a `src/scenes-*.js` file. If the file is new, add it to `index.html`. There is no count or list to update.
- **A scene that goes away:** give it an exit in `RETIRED_SCENE_EXITS` (`src/engine-save.js`), so that an old save still opens.
- **A picture:** `scripts/swap-picture.py` makes the light copy and moves the one fingerprint (in `scripts/sun-playerflow-nudity-filter-checks.mjs`).
- **A check:** a file `scripts/sun-playerflow-<name>-checks.mjs` runs by itself. Take `ROOT`, Playwright and the web server from `scripts/check-helpers.mjs`. Check what the player gets, not how a sentence is worded, unless the wording is a ruling.
- **A new update for the live site:** first `node scripts/sun-playerflow-old-saves-checks.mjs --keep <name>`, so that saves made in it are opened by every later version's checks.
- **New lines:** `node scripts/story-coverage.mjs --since <commit>` plays some 400 whole runs in a minute and says how many of them met each line written since then. A line that no run met may be for an old save, for a rare death, or out of reach. Where a scene's text has both `toldAgain()` and `opensOtherwise()` at the top, what stands below them is for saves from before 25 December 2026 only: new players never read it.
- **Before a push:** `node scripts/guards/run-all.mjs` (seconds) also finds dead code, misspelled names, copied setup and lost scenes. `node scripts/verify.mjs` takes about a minute.
- **The live site:** `node scripts/build-live-copy.mjs <empty folder> <commit>` makes the files for a deploy: the same game without the code's comments and with its scripts in one file, more than a quarter less to download (L-101, L-102). Nothing else ever needs building.

The current runtime baseline, release-label integrity, validation evidence, and blockers are recorded in `artifacts/PROJECT_STATUS.md`. Do not infer them from filenames or stale headers.

## Working agreement

The one-time documentation-only authority bootstrap is defined in ROADMAP. After it lands, implementation follows version branches, one-concern ticket PRs, and a consolidated version close-out PR. Direct or per-file API pushes to `main`, ZIP-as-source workflows, and marker-string deployment checks are retired.

Product constants, canon, milestone sequence, acceptance gates, commercial direction, and the 1.0 definition are intentionally maintained in the roadmap rather than repeated here.
