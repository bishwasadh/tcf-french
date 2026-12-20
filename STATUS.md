# TCF French — status (Dec 19, 2026)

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
3. Firebase (for sync): create the project, enable Email/Password, create Firestore,
   paste `firestore.rules`, and send Claude the web config to put in `firebase-config.js`.

## Version 2 (agreed, not built yet)
Lingua Libre audio, Tatoeba sentences, tap-a-word meanings, grammar lessons, verb/gender drills,
number and hard-sound drills, real clips + shadowing + links page, repeat-after-me closeness mode,
question bank, weekly self-recording, writing templates, tu/vous flag, LanguageTool button,
month-3 checkpoint test, weakest-skill extra time, easy catch-up, "Copy for Claude", reminders.
