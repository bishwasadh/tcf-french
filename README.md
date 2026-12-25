# TCF French

Working on this app? Read [WORKING.md](WORKING.md) first.

A study web app for the **TCF Canada**, aimed at NCLC 5 (bonus: NCLC 7) in all four skills.
Standard French first, with a Quebec note on every word card. No AI inside: everything is rule-based.

Works on iPhone (Add to Home Screen), Windows and Linux in any modern browser. Works offline once opened.

## Version 4 (this release)
Made for someone starting from zero, with Canadian French first.
- **Beginner course** (41 lessons): sounds → alphabet → words → sentences. Listen and understand first; speaking comes last and can be skipped. You also type what you hear.
- **Feed**: full-screen cards, swipe up. Only shows what was already taught. Says how long you have been there every 15 minutes.
- **Build sentences**: 19 sets of small pieces (c'est + facile), 261 sentences.
- **Scenes in Canada**: 16 short talks with questions and role play.
- **Listen without looking**: hands-free lessons. **One minute of talking**: a daily topic, recorded on the device.
- **How to say it** in English letters and Nepali (Devanagari) for every word.
- Uses the device's Canadian French voice; recordings (Piper siwis, CC BY 4.0) are the backup when there is no French voice.

Content sources: `tools/zero-src.txt`, `tools/scenes-src.txt`, `tools/blocks-src.txt`, `data/v2/quebec.json`. After a change run `build_zero.py`, `build_scenes.py`, `build_blocks.py`, then `build_phon.py`, `build_clips.py <model>`, `check_v2.py`.

## Version 1
- Today's plan (~2 h) with day streak; weekends hold a full mock test in two parts (every fourth weekend for someone who started from zero)
- Placement test on day one (sets starting levels)
- Word cards with smart review (FSRS via ts-fsrs) — 175 words in 7 packs, Quebec note on each
- Listening practice (phone voice, choices shown first, blurred transcript, speed, sentence replay, explanations)
- Reading practice with highlighted evidence and explanations
- Speaking phrase drills for TCF tasks 1–3 (hear, say, speak or type, closeness check)
- Writing for tasks 1–3 with live word counter and self-check list
- Mistake notebook (grouped by type, biggest group first, auto-fixed when answered right later)
- Mock test with the TCF Canada times: listening runs by itself and plays once, reading in any order, writing with one clock, speaking task by task with recording. Results as NCLC level, review that plays missed clips again
- Timed practice of one writing or speaking task
- Writing/speaking mock marks entered out of 20 after marking with Claude
- Progress bars for 4 skills with NCLC 5 and 7 marks
- Firebase email/password sync, backup and restore, dark mode

## Version 2
- Grammar: a 10-minute lesson in the daily plan (62 lessons, 3 check questions each)
- Drills: le/la gender, 20 verbs × 4 tenses, numbers (prices, times, dates, phone numbers), hard sounds, linking words
- Tap any French word for its meaning and save it to **My words** (reviewed like word cards)
- Speaking: repeat-after-me with a closeness score, question bank for tasks 2–3, weekly self-recording (stays on the device)
- Writing: templates and phrases per task, tu/vous mixing warning, "Check my writing" (LanguageTool, needs internet: mistakes explained in simple English, a corrected version, a rough level)
- Speaking: "Which words were clear?" and a rough level for smooth talking, from a free speech checker that runs on the device (59 MB, once, works offline)
- Real French page (links) and daily shadowing with a real clip (RFI, Francolab)
- Plan: month-3 checkpoint, +10 min for the weakest skill, easy catch-up after a missed day, "Copy today for Claude"
- Ready for later data (app works without it): Lingua Libre recordings, Tatoeba sentences, full tap-a-word glossary

## Content
All study content is original and lives in `data/`. New batches are added by creating new files
(e.g. `data/listening-2.json`, `data/mock-2.json`) and listing them in `data/manifest.json`.
The Python sources used to build the JSON are in `tools/` (`python3 tools/mock1.py` etc.).
Version 2 files live in `data/v2/` (built by `tools/v2/*.py`, checked by `python3 tools/check_v2.py`). Any of them may be missing; the app still works.
Bump `CACHE` in `sw.js` after any change so installed copies update. `python3 tools/check.py` checks everything.

## Firebase setup (for sync)
1. Create a free Firebase project, add a Web app, enable **Email/Password** sign-in.
2. Create a Firestore database and paste `firestore.rules` into its Rules tab.
3. Paste the web config into `firebase-config.js`.

## Licence
Code: MIT. See `data/credits.html` (also in the app under More › Credits) for third-party licences.


## v2.1 beginner redesign
New look and English help for beginners. See STATUS.md.
