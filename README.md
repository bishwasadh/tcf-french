# TCF French

A study web app for the **TCF Canada**, aimed at NCLC 5 (bonus: NCLC 7) in all four skills.
Standard French first, with a Quebec note on every word card. No AI inside: everything is rule-based.

Works on iPhone (Add to Home Screen), Windows and Linux in any modern browser. Works offline once opened.

## Version 1 (this release)
- Today's plan (~2 h) with day streak; weekends hold the weekly mock in two parts
- Placement test on day one (sets starting levels)
- Word cards with smart review (FSRS via ts-fsrs) — 175 words in 7 packs, Quebec note on each
- Listening practice (phone voice, choices shown first, blurred transcript, speed, sentence replay, explanations)
- Reading practice with highlighted evidence and explanations
- Speaking phrase drills for TCF tasks 1–3 (hear, say, speak or type, closeness check)
- Writing for tasks 1–3 with live word counter and self-check list
- Mistake notebook (grouped by type, biggest group first, auto-fixed when answered right later)
- Weekly mock test with real TCF Canada timing, no going back, listening plays once, 0–699 scoring with NCLC
- Writing/speaking mock marks entered out of 20 after marking with Claude
- Progress bars for 4 skills with NCLC 5 and 7 marks
- Firebase email/password sync, backup and restore, dark mode

## Content
All study content is original and lives in `data/`. New batches are added by creating new files
(e.g. `data/listening-2.json`, `data/mock-2.json`) and listing them in `data/manifest.json`.
The Python sources used to build the JSON are in `tools/` (`python3 tools/mock1.py` etc.).
Bump `CACHE` in `sw.js` after any change so installed copies update.

## Firebase setup (for sync)
1. Create a free Firebase project, add a Web app, enable **Email/Password** sign-in.
2. Create a Firestore database and paste `firestore.rules` into its Rules tab.
3. Paste the web config into `firebase-config.js`.

## Licence
Code: MIT. See `data/credits.html` (also in the app under More › Credits) for third-party licences.
