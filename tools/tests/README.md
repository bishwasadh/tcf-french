Browser tests (Playwright + Chrome). From the repo root:
1. `python3 -m http.server 8000 &`
2. `cd tools/tests && python3 walk_everything.py` (every lesson, sentence set, scene, all screens at 2 widths and 5 progress states; good result: empty error lists `[]`, "done 41")
3. `python3 practice.py` (every short practice screen; every line should say ok, never BAD)
4. `python3 touch.py` (word cards thrown with a finger, the word panel pulled down, the light tap on a made-up iPhone; good result: PASS)
4. `python3 offline_novoice_mic.py` and `python3 sounds.py` and `python3 two_voices.py` (woman / man choice; good result: PASS), and `python3 place_sound.py` (the quiet sounds of the places)
5. `python3 charts.py` (alphabet, vowels and grammar charts; good result: PASS)
5. `python3 ear.py` (the lessons for the ears as one long recording, with real sound, in Chrome; good result: PASS)
5. `python3 search.py` (search and dictionary; good result: PASS)
6. `python3 exam.py` and `python3 mock.py` (sound in the exam parts; the whole mock test with a fast clock; good result: PASS)
6. `python3 hours.py` (exam word cards and the study clock; good result: PASS)
6. `WAV=<a French sentence.wav> SAYS="<its words>" python3 feedback.py` (writing check and speech check, with a pretend microphone; `LT=http://localhost:8099` uses a LanguageTool on this computer; good result: PASS)
6. `python3 dealt.py` (dealt cards in the Game and the word cards, the light of a voice, your own voice with a pretend microphone, the rings and bars on Progress; good result: PASS)
   `python3 feedfit.py` (the Feed on three short phones: nothing may be covered; good result: PASS)
   `python3 mouse.py` (a PC: every kind of button can be read under the mouse; good result: PASS)
7. `python3 iphone_sound.py` ("Keep saying" under the iPhone's rule for sound, imitated in Chrome; good result: PASS)
7. `python3 steady.py` (sound on weak internet, after a phone call and with full storage; the app waking up the next day; starts its own servers, about a minute; good result: PASS)
   Also with their own servers, each under half a minute: `two_windows.py` (the app open twice), `signin.py` (the sign-in form, made-up accounts), `noway.py` (backup and lists never leave the app), `install_weak.py` (storing the app over a line that breaks), `heard_time.py` (study time while you only listen). `boxes.py` uses the usual server: boxes to write in grow, the accent letters follow. `edges.py`: no words at the edge of the screen, nothing over the faces in a talk.
8. `python3 recording.py` (recordings are kept when the page is left or a call comes, one microphone, the screen stays on; its own server, half a minute; good result: PASS)
8. `python3 reopen.py` (the phone closed the app: it opens on the same page, and a guided text is still there; its own server, 20 seconds; good result: PASS)
8. `python3 awake.py` (the screen stays on while a voice speaks, a lesson for the ears goes on where it stopped; its own server, 45 seconds; good result: PASS)
8. `python3 comeback_place.py` (back from a lesson to the same place in a list; good result: PASS)
8. `xvfb-run -a dbus-run-session -- python3 webkit_sound.py` (the sound rules in real WebKit, the engine of Safari; what to install stands at its top; about two minutes; good result: PASS)
   Same packages: `webkit_hear.py`, the speech checker in that engine (half a minute), and `webkit_walk.py`, every kind of page in it.
7. `python3 speed.py` (the sound speed slider on every screen, about a minute; good result: PASS)
8. `python3 stuck_real.py` (broken versions in a real browser and the way out, about a minute, needs no server; good result: PASS)
8. `python3 update_real.py` (an update from this version to a next one in a real browser, needs no server; good result: PASS)
8a. `python3 checker.py` (the speech checker: old one replaced, broken download, a long answer; about a minute). Run it after every change of `js/hear*.js` or `data/hear2/`.
8. `python3 readable.py` (pale text, cut words, a page that slides sideways, buttons too small for a finger: about 120 kinds of pages, smallest iPhone by day and a normal one in the evening, about four minutes; good result: PASS. The feed has its words on moving pictures: look at that one yourself)
8. `python3 bar.py` (is the right answer in view above the bar after a wrong answer, on small phones, about four minutes; good result: PASS)
8. `python3 tricky.py` (daily letter drill in real time, about 3 minutes; good result: PASS)
Pictures go to /tmp/tcf-shots. "device voice used: 0" in sounds.py means single sounds play from our own clips.

Without a browser (about a minute, no layout and no real sound): `mkdir ../testkit && cd ../testkit && npm i jsdom esbuild fake-indexeddb`, then from the repo
`node tools/tests/fast/first.mjs`, `lessons.mjs` (every lesson to its end), `marking.mjs` (which corrections the writing check chooses, and the rough level), `screens.mjs` (every address in six states: errors, empty pages, dead links, buttons without a name), `ladder.mjs` (Listening, step by step: every set, its three speeds, once only), `links.mjs` (how to say words next to each other: les amis, neuf heures), `themes.mjs` (Words by theme: every theme to the end of the talk, cards, links).
`ears.mjs` puts every lesson for the ears together. After a change of an English meaning run `tools/voices/english.py`.
`detective.mjs` plays the three cases of the Game from the start to the end, once with right and once with wrong answers, and tests the pause.
`backway.mjs` checks that Back returns to the page you came from, in the whole app.
`open.mjs` opens everything with no progress at all: nothing may be locked, grey or hidden (the owner's rule).
Good result: PASS. `KIT=<folder>` if the testkit is somewhere else.
