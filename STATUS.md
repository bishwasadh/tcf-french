# TCF French — status (Dec 21, 2026)

## Done: version 1, built and tested
- All version 1 features (see README), tested in a browser: placement, word cards, listening, reading,
  speaking drills, writing counter, mistake notebook, full mock (scoring 699/NCLC checked), progress,
  backup/restore, dark mode, offline reload.
- Sync merge (two devices) unit-tested.
- Exam facts checked against official sources (IRCC NCLC table; France Éducation international formats).

## Content so far
| Set | Have | Target for v1 |
|---|---|---|
| Mock tests | 1 (mock-1) | 4 |
| Listening practice | 42 questions (week 1) | 8 weeks × 6/day ≈ 336 |
| Reading practice | 28 questions (week 1) | 8 weeks × 4/day ≈ 224 |
| Words | 175 in 7 packs | — |
| Speaking phrases | 45 (3 tasks) | — |
| Writing prompts | 18 (6 per task) | — |

Next batches: `tools/mock2.py`… and `tools/listening2.py`, `tools/reading2.py`, following the same
format as the existing files in `tools/`. Run them, add the new JSON files to `data/manifest.json`,
and bump `CACHE` in `sw.js`.

## Waiting on Bishwas
1. Create an empty **public** GitHub repo named `tcf-french` (no README). Claude's GitHub
   connection can't create repos, but can push once it exists.
2. Turn on GitHub Pages: repo Settings › Pages › Source: Deploy from a branch › `main` / root.
   The app will then be at https://bishwasadh.github.io/tcf-french/

## Version 2: built and tested (v2.0.0, Dec 21, 2026)
All V2 features are in (see README). Content: grammar, verbs, gender, sounds, linking, repeat, question bank,
writing templates (Codex), links + shadowing (Claude). Tested in a browser at phone size: every screen, the
v1.0.7 → v2 upgrade (old progress kept), offline after first load.

Still to come (after Dec 26, Antigravity): `lingualibre.json` (real recordings), `tatoeba.json` (example
sentences), `glossary.json` (tap-a-word meanings for all words; until then only the 175 word cards have
meanings). Drop each file into `data/v2/`, run `python3 tools/check.py`, bump `CACHE` in `sw.js`, push.

## Beginner redesign: v2.1.0 (Dec 21, 2026)
- New look: calmer colours, bigger text/buttons, one colour per skill, line icons in the tab bar.
- Today: progress ring + one big "Start today / Continue" button, "What you'll learn today" card, numbered step path.
- English help (More › Settings › English help: Auto / Lots / Some / None; Auto steps down as levels rise):
  English under dialogue lines, questions, choices and reading texts; "Show English" button; tip card per
  question type; green/red answer bar with "Why?". Mock tests stay French only.
- Word cards on a computer: Space = show, 1–4 = rate, P = play.
- English data: `tools/en-src/<file>.json` → `python3 tools/build_en.py` → `data/v2/en-practice.json`.
  **Done: all 560 practice questions (v2.1.1).** New practice files need a matching `tools/en-src/` file;
  then run build_en.py, bump CACHE in sw.js, push.
