# TCF French — status (Dec 21, 2026)

**Two teams work here at the same time. Read [WORKING.md](WORKING.md) first: who does what, the next free version, the release rules.**

## v5.217.0 (2027-01-02): search in line, faces free
- **The words in Search and Dictionary stand in line again.** Since 5.172.0 they stuck to the left edge of the screen: two parts of the design used the same name.
- **In a talk, the list of things to find out no longer lies over the faces.** On a tall phone it slides under the picture; on a low one the picture slides away and the list stays in sight.
- Test: new `edges.py` (every kind of page and the results of a search).

## v5.216.0 (2027-01-02): easier writing
- **The box you write in grows with the text**, up to about half the screen, so more of it can be read while writing (CSS `field-sizing`, in Safari since 26.2; older ones keep the box as it was).
- **Mock test, writing: the accent letters go along.** They stood at the top of the page, far away from tasks 2 and 3. Now they stand above the text you tap, and the text does not move. The three boxes were only two lines high and are big from the start.
- Short hints stand on one line.
- Test: new `boxes.py`.

## v5.215.0 (2027-01-02): the end of a round, and hints that stayed
- **A hint does not follow you to the next page.** "Type your answer first" stayed on the screen for some seconds after the page was left and covered buttons there.
- Every question of a lesson skipped: the last page is quiet now, without flying paper.
- "Words you miss" and "Build sentences": the line on top has one piece for each step (one word to repeat showed ten full pieces), and a screen reader says how far you are. Sentence starts read "Je suis …", not "Je suis …." with four dots.
- Looked at and fine: 24 pages and 16 rounds of an advanced learner; 75 pages on slow internet, where nothing jumps while pictures arrive.
- Test: new `fast/ends.mjs`.

## v5.214.0 (2027-01-02): listening counts as study time
- **Listening is study time, too.** The study time on the Progress page stopped two minutes after the last touch. So the Feed without hands, a story, and above all a lesson for the ears on a locked phone were not counted. Now a voice that plays keeps the clock going, and on a locked phone the seconds that were really played count (a jump in the lesson does not).
- An address that the app does not know opens the home page properly (its tab was not lit and the row with Library and Feed was missing). A lone "%" in an address no longer breaks a page.
- Tried: 462 strange addresses, and 16 pages at tablet size.
- Tests: new `heard_time.py`, new lines in `fast/open.mjs`.

## v5.213.0 (2027-01-02): own voices for the words of the tables and the first lessons

- **162 clips for 99 words and short sentences** of the reference tables and the lessons `z41` to `z45` (the days and numbers, mon père, je finis, j'attends, à l'école, il me connaît ...). Until now the voice of the phone said them. A clip was left out when two speech programs both heard another word. When only one of the two voices says a word clearly, that voice is used for both.
- Still with the voice of the phone: eux, mon amie, ces livres, bel, nouvel, cédille. Checked by computer only, no person has listened.

## v5.212.0 (2027-01-02): the iPhone's Increase Contrast
- **"Increase Contrast" on the iPhone counts.** Who has it on (Settings, Accessibility, Display & Text Size) gets darker words, stronger colours and clear edges, by day and in the evening. For everybody else nothing changes.
- Measured and left as it is: how fast a tap answers on a phone four times slower than a computer (370 random taps on 28 kinds of pages: the slowest 112 ms, good is under 200); syncing with two years of progress (1.3 MB here, the account takes the newest 1 MB).
- Read for this round: what is new in Safari 27 (WWDC26). It keeps the place on a page when something appears above it, as Chrome does; nothing in the app has to change for it.
- Test: `readable.py more`.

## v5.211.0 (2027-01-02): the first start counts up
- **The very first start shows how far it is.** On slow internet the first visit takes about 14 seconds (measured at 1.6 Mbit and a slow phone: 191 files, 2.5 MB). The start page now counts up ("Opening your lessons, 45%"), so nobody thinks that it is stuck. Later starts come from the phone and are over at once.
- The page has a description for search engines and shared links.
- Test: new part in `install_weak.py`.

## v5.210.0 (2027-01-02): the account connects after a bad start
- **The account connects also after a bad start.** If the part for the account did not arrive when the app opened (weak internet, first visit), syncing stayed off until the next start, although the page said that it tries again. Now it really does: when the internet is back, or after some seconds. Safari before 27.3 remembers a part that failed as broken, so the second try has another address.
- "Copied" is said only when something was really copied.
- Read for this round: the release notes of Safari 27.2 and 27.3. An iPhone with 27.2 or newer opens all recordings for the speech checker; older ones can refuse some (an Apple fault, nothing to repair here).
- Test: new part in `signin.py`.

## v5.209.0 (2027-01-02): the whole height of the iPhone
- **No empty strip under the tabs of the Home Screen app.** Some iPhones open a Home Screen app one clock-height too short, until the phone is turned (github.com/LivingSparks10/ios-pwa-status-bar-gap, WebKit bugs 254868 and 301994). A root as tall as the large screen makes iOS use all of it. Measured on 14 pages: nothing changes on any other device. Not seen on a real iPhone yet.
- **33 tests did not say that they had failed**: they printed "BAD" but ended like a good run. All of them now end with an error; all pass.
- Battery: 30 kinds of pages measured while nobody touches them: almost no work on any of them. Two windows at once, 1,600 random taps: nothing lost.

## v5.208.0 (2027-01-02): the phone gets time to listen
- **"Ask out loud" waits long enough.** Since 5.205.0 the app gave up 12 seconds after the tap, also while the phone was still asking for permission or somebody was in the middle of a long question. Now the 12 seconds begin when the microphone is open, and once somebody speaks there are 30.
- When the phone itself refuses to listen, the app says why in plain words (on an iPhone mostly: Dictation is off) instead of "failed (service-not-allowed)".
- New test: `fast/hearing.mjs`.

## v5.207.0 (2027-01-02): light or dark from the first moment
- **Light or dark from the very first moment.** Who chose dark by hand on a light phone saw a white page at every start until the program had loaded (and the other way round). A few lines at the top of `index.html` now set the look before anything is drawn, also the colour behind the clock of the phone.
- 469 random taps in Safari's engine on 5.205.0: no fault.
- Test: new part in `reopen.py`.

## v5.206.0 (2027-01-02): twenty-one hours
- **"Vingt et une heures", not "vingt et un heures".** An hour and a minute are feminine. "Numbers by ear" said 21:00, 14:01 or 9:31 with "un", and the line under a sentence with "21 h" showed it, too. Repaired in the drill, in the lines and in the speech check (`feminine()` in `js/say.js`).
- Read again for two right answers or a wrong one: all questions of the 119 grammar lessons, "Join two sentences", "Say it another way" and "Typical mistakes" (about 950 questions). No other mistake.

## v5.205.0 (2027-01-02): clear words when the microphone fails
- **When the microphone does not start, the app says why and what to do on this device** (`micWhy()` in `js/recorder.js`, for all pages that record): blocked on an iPhone in Safari, in the Home Screen app, in another browser; no microphone; taken by another app or a call. Before, some pages said only "The microphone did not start".
- **The iPhone's own listening can go deaf** (iOS 26 and 27, WebKit bug 321436): the microphone is on, but no word and no end ever comes. The app waited for ever with "Listening…". Now it stops after 12 seconds and says that closing and opening the app helps.
- Read about and left as it is: an iPhone asks for the microphone again after a minute without recording (WebKit bug 215884). Keeping it open would avoid that, but makes every voice sound worse (bug 311451).
- Test: new parts in `recording.py`.

## v5.204.0 (2027-01-02): backup on an iPhone
- **Backup on an iPhone.** From the Home Screen app a download can open a page without a way back, and only closing the app helps (WebKit bug 290847, still open). There "Download" now opens the share window with "Save to Files". On a PC and on Android it stays a file.
- The list of photographers and the licence of the chart recordings open under their links, also without leaving the app.
- A file that is not a backup gets a clear answer instead of a technical one.
- All 119 grammar lessons opened again at about 660 steps: no fault. 1,670 random taps with the app closed and opened again all the time: no fault.
- New test: `noway.py`.

## v5.203.0 (2027-01-02): 31 sentences said again, more clearly

- **All 8,995 spoken sentences were heard by two speech programs, and 41 had a word that both heard wrong.** They were recorded again. 31 are now understood and replace the old ones, for example "J'ai mal au ventre" (sounded like "au vin"), "Un automobiliste roule sans phares" and the end of Marie's invitation, where "À samedi !" was garbled.
- Ten stay as they were, because the new one was not clearer: "ton, ta, tes", "Les rues sont longues", "Ils placotent devant l'école", "un muffin", "Moncton", "crayon" and four more, mostly names and short lines. Checked by computer only, no person has listened.

## v5.202.0 (2027-01-02): Carry on in the alphabet lessons
- **"Carry on" in an alphabet lesson could lead to an error page.** A lesson that was left at a letter without a picture of its own opened with "This page could not open". Steps that come back from the storage now point to the items of the lesson again (`js/zero.js`). Found by random taps.
- Random taps while a quarter of all files fail: no other fault.
- New test: `fast/carry_on.mjs`, every beginner lesson opened again at every kind of step (308 places, 20 seconds).

## v5.201.0 (2027-01-02): the app is stored over weak internet, too
- **The app gets stored on the phone also over weak internet.** It is about 200 files. If one of them failed, all of it was thrown away and the next visit began again from the first file, so on a weak line the app might never work without internet, and updates never came. Now each file gets up to three tries, and a try that was cut off goes on where it stopped (`loadSure()` and `keep()` in `sw.js`). In the test a line that broke after 120 files needed only the other 90 at the next visit.
- New test: `install_weak.py`. The list of tests names the newer ones.

## v5.200.0 (2027-01-02): a clear sign-in form
- **Signing in is a real form now.** Names over the two boxes, "Show password", Enter on the keyboard signs in, the password helper of the phone recognises it, and a second tap does not send it twice. The answer stays in clear words beside the button (wrong password, too many tries, no internet, no such email) instead of a short note at the edge, sometimes in the words of the service.
- Test: `signin.py`, with a made-up account service. No real account is touched.

## v5.199.0 (2027-01-02): a quiet end when a round was hard
- **"2 of 8 right" no longer gets flying paper.** Below half, a round ends quietly with its ring and its words. Finished lessons and sets still celebrate.
- At the end of a word set the meaning comes first and "Comes back today" under it. Before it read "Comes back today. but".
- Looked at on two sizes of phone: pages after an answer and at the end of a round. No other fault.

## v5.198.0 (2027-01-02): faster after a year, and pasted text
- **Home, Tests and Practice open two to three times faster after a year of learning.** Measured with 1,765 word cards, 2,000 results and 500 texts on a phone slowed down four times: Home 0.36 to 0.11 seconds, Tests 0.34 to 0.11, Practice 0.55 to 0.34. The results were sorted again more than a hundred times for one page; now once (`roundsOf()` in `js/learn.js`).
- **Pasted text with split accents.** Text from some PDFs holds é as two signs. It looked right, but every such word counted as a mistake and as an extra word. Every text box now makes the accents whole and leaves the cursor where it was.
- The notes of "Listen and take notes" are no longer changed into English words by the phone.
- Test: new parts in `fast/fields.mjs`.

## v5.197.0 (2027-01-02): word cards are there in the morning
- **Word cards come back from the morning of their day.** A card learned at 10 in the evening for "tomorrow" was not there the next day before 10 in the evening, so somebody who learns in the morning found nothing and lost a day each time. Cards that wait a day or more now count by the day, like in Anki (`isDue()` in `js/store.js`); cards that come back after minutes still wait for the minute.
- The card library counts days in UTC, and in Montréal the UTC day changes at 7 in the evening: it now gets the clock of the place (`nextCard()` in `js/app.js`), so a night is one day everywhere.
- New test: `fast/morning.mjs`, tried in Toronto, Kathmandu, Pago Pago and Kiritimati.

## v5.196.0 (2027-01-02): two open windows no longer lose progress
- **The app open in two windows of one browser: the older window wrote its progress over the newer one, and what was done in the newer one was lost.** Every save now looks first whether another window has stored something new, and joins both (`look()`, `store()`, "Two windows" in `js/store.js`). The other window takes it in at the next quiet moment, never in the middle of a lesson. A mock test that runs in the other window is left alone, and one that has ended stays ended.
- If the recorder of a browser fails to start, the microphone is closed again.
- Compared with the newest Safari faults (slow voice through an audio context, sound that gets worse while the microphone is open, asking again for the microphone after each start): the app already avoids the first two, the third is Apple's.
- New test: `two_windows.py`. Without the repair five of its nine checks fail.

## v5.195.0 (2027-01-02): tried in Safari's engine, and "Try again" after a file that never came

- **The speech checker and 126 kinds of pages were tried in WebKit, the engine inside Safari.** Until now only Chrome had been used for them. The checker heard 244 of 246 words right, as in Chrome, and needs about twice the time (91 seconds of speech in 25 s). No page had an error, cut text or a button that is too small. It is WebKit on a computer, not an iPhone. New tests: `webkit_hear.py`, `webkit_walk.py`.
- **Repaired:** when a file did not come for 40 seconds, the page said that a newer version may help. Now it says that the internet is needed and offers "Try again".
- **All 8,995 spoken sentences were heard by two speech programs.** 41 have a word that both heard wrong; they are being recorded again.

## v5.194.0 (2027-01-02): never two right answers
- **The Feed could ask a question with two right answers:** "de rien" and "bienvenue" both mean "you're welcome", "une voiture" and "un char" both a car. They never stand together any more. The beginner lessons have the same guard when they ask about words of earlier lessons (`sameSense()` and `insideSense()` in `js/say.js`).
- New test `fast/twins.mjs`: about 3,800 answers looked at.

## v5.193.0 (2027-01-02): updates on the first day, and full storage
- **A new version did not start by itself when the app was opened for the first time that day** and stayed open: the app took the first worker for "nothing to do" and never listened again (`had` in `js/app.js`). Found by updating the app in the middle of a lesson in WebKit: the lesson is left alone, and the next page is the new version.
- The short test and the shadowing clock stopped with an error when the phone's storage is full. They now go on (`put()` instead of `localStorage.setItem`). 1,800 random taps with a full storage: no error.
- Tried in WebKit and good: letters with accents go in at the right place, a text is still there after a new start.
- Test: new part in `update_real.py`.

## v5.192.0 (2027-01-02): lessons for your ears go on in Safari, too
- **"Carry on" in the lessons for your ears began at the start in Safari's engine.** WebKit forgets a place that is set before it has read the recording, or while it is paused. The wanted place is now kept until the player really is there (`want` in `js/track.js`). Found in real WebKit, no other test could see it.
- Also tried there and good: the listening part of the mock test for a minute, a long recording, word cards, the app without internet (a lesson, the Game, the dictionary).
- Test: new part in `webkit_sound.py`.

## v5.191.0 (2027-01-02): the phone turned on its side
- **The Feed on its side:** the words, "Swipe up" and "Hands-free" lay over each other. Now every card fits, without its picture.
- **The Game on its side:** the message of the thief ran under the questions, and the second suspect stood behind them.
- **Speech check:** "à midi", "à minuit" and "trois dollars et demi" count when the checker writes 12h, 0h and 3,50 $.
- Tests: `feedfit.py` with a fourth size (667x375), more in `marking.mjs`.

## v5.190.0 (2027-01-02): back to the same place, and the first try in WebKit
- **Back from a lesson to the same place.** The whole path (`#/zero`) always jumped to the next lesson, also when you were looking at another part of it. Now it comes back to where you were, unless the next lesson was near. The folds that were open in a long list (lessons for your ears, grammar and others) are open again (`js/motion.js`).
- **Tried in WebKit, the engine inside Safari, for the first time** (WebKitGTK 2.52 on Linux, steered like a person's taps): 77 kinds of pages and 1,200 random taps without an error. Its own rule "no sound without a tap" is the real one, and under it "Keep saying", the hands-free Feed, stories, talks, dictation, the vowel chart and the first line in the Game are all heard. It is not an iPhone: another sound system, no voices of the phone, no keyboard on the screen.
- Tests: `comeback_place.py`, `webkit_sound.py`.

## v5.189.0 (2027-01-02): the Game and the buttons on a PC
Looked at with a mouse, 1200 and 1366 px wide. No new content.
- **The Game on a PC:** the night was only as wide as a page, with white on both sides. Now it goes from side to side, and case 3 shows whole faces there, too.
- **Words that vanished under the mouse:** the photos in the Game, "Hands-free" in the Feed and the letter and word boxes of the charts (the last three only in the evening colours).
- Test: `mouse.py` (270 buttons, by day and in the evening).

## v5.188.0 (2027-01-02): letters, metres and "M. Roy" in the speech check
- More signs of the new speech checker become words again before the comparison: a spelled name (S-A-M), "1m70", "M. Gagnon", and "18 h 30" in the lesson itself. Found by letting it listen to 4,500 sentences of the app. Test: `marking.mjs`.

## v5.187.0 (2027-01-02): clear words when a page waits for the internet
- **A page that needs one more file on weak internet** showed the page before, or "Loading…" for ever, and when the file failed it offered "Get the newest version", which does not help. Now it says "Loading…" after 0.7 seconds, and after 12 seconds or when the file does not arrive it says so, with "Try again" (`waitFor` and `pageFault` in `js/app.js`). This matters only before these files are saved on the phone.
- Every extra file was let fail and hang once: each page recovers at the next try.
- Test: new part in `steady.py`.

## v5.186.0 (2027-01-02): two right answers that looked wrong
Found while reading the code of 5.175 to 5.183. No new content.
- **Word cards, the other way round:** 30 meanings have two right French words (une erreur and une faute, partir and laisser, un moustique and un maringouin). Whoever said the other one thought it was wrong. The answer now says "Also right: une faute" (`alsoRight()` in `js/app.js`).
- **Speech check:** the checker writes 7h45, 12h15 and 0h30. "Huit heures moins le quart", "midi quinze" and "minuit et demi" were marked as unclear because of that, and "quatre-vingtième" too. Now they count (`aloud()` in `js/sounds-like.js`).
- Tests: more in `fast/turned.mjs` and `fast/marking.mjs`.

## v5.185.0 (2027-01-02): more lessons go on where you stopped
- **Six more kinds of lessons remember the step where you stopped**, also when the phone closed the app: the first questions of the exam, listening step by step, reading step by step (also the mixed one, with the same texts), long texts, almost the same words, and the exam's French. The page says "You stopped at step 5 of 10" with "Carry on" and "Start again", as grammar lessons and word sets do. No answer is counted twice. `carry()` in `js/halfway.js`.
- Measured, nothing to repair: every tap and every typed letter on 60 pages answers in under 0.2 seconds on a CPU four times slower.
- Test: new part in `fast/halfway.mjs`.

## v5.184.0 (2027-01-02): the Feed on short phones
44 pages looked at on a small iPhone, light and dark; on 31 of them the end of the page and the page after an answer were measured, too. Only the Feed had a fault.
- **An answer could lie under "Hands-free" or "Swipe up"**, and a picture under the tabs, when a card had much text. Now the picture gives way, and it disappears before the text does.
- Test: `feedfit.py` (270 cards on three sizes of phone).

## v5.183.0 (2027-01-02): prices and times said well count
- The new speech checker of 5.181.0 writes like a newspaper: "7,50 $", "19:30", "1er", "un T" for "un thé". The app then said that "dollars" or "heures" was not heard. Now these signs become words again before the comparison, also when they can be said in two ways (trois heures trente, trois heures et demie). `aloud()` in `js/sounds-like.js`. Found by letting the checker listen to the app's own sentences. Test: `marking.mjs`.

## v5.182.0 (2027-01-02): the screen stays on while you listen
- **The screen stays on while a voice speaks by itself.** An iPhone goes dark after 30 seconds without a tap, and then a story, a talk, a long recording, the hands-free Feed or "Keep saying" stopped. Now it stays on as long as something is heard, and may go dark 20 seconds after the last word. One lock for everybody in `js/awake.js`; the mock test, the recordings and the lessons for your ears use it, too. Lessons that play with the phone locked leave the screen alone.
- **Lessons for your ears go on where you stopped**, also when the phone closed the app. The button says "Carry on". The same lesson now has the same order every time; the mixed ones are new every time and start at the beginning.
- Test: `awake.py`. Not tried on a real iPhone.

## v5.181.0 (2027-01-02): a better speech checker
From the search for the latest ways. The program that listens to your recordings is a new one from December 2026 (TinyASR), and it still works on the device alone.
- **About a quarter fewer words heard wrong**, measured on 240 real recordings from many people, some with an African accent. 41 of 100 wrong words are marked as unclear, as before, but only 5 or 6 of 100 right ones (it was 12).
- **Smaller:** 35 MB and not 59. Whoever has the old one reads that a better one is ready; the old one goes when the new one has arrived. The app itself loads 77 KB less.
- We changed the program a little so that it says how sure it is of each word. How it was built, measured and licensed: `tools/tinyasr/README.md`. Files: `data/hear2/`, `js/hear-worker.js`, `js/hear.js`.
- Tests: `checker.py` (new: the change from old to new, a broken download, 91 seconds of speech), `feedback.py` with a recording. Not measured with learners from Nepal, and not tried on a real iPhone.

## v5.180.0 (2027-01-02): the app opens where it was closed
- **An iPhone closes a Home Screen app that waits in the background** when it needs room, for example during a phone call, and then opens it at its first page. Now the app opens again on the same page and at the same height, within 45 minutes (`samePage` in `js/app.js`). After that, or with an address that was asked for, it starts as before. A browser tab is left alone.
- **Guided writing:** what you change in the whole text at the end is kept when the app is closed before "Save my text". It was lost.
- Measured, nothing to repair: 64 pages with the axe checker; memory, timers and listeners after 120 pages; static routing in the service worker (Safari 27, Chrome) does not make the start faster here, so it stays out.
- Random taps everywhere, four screen sizes, a new and a full account: no error, no empty page, nothing that slides sideways.
- Test: `reopen.py`. Not tried on a real iPhone.

## v5.179.0 (2027-01-02): the Game, checked screen by screen
The three cases read again and every screen looked at on four sizes of phone. No new content.
- **Case 2 was not fair:** the clue says "no dress", and Nadia had to be crossed out, but her photo ended above the skirt and looked like a sweater. The photos of case 2 now show people down to the hips (`standing()` in `tools/pictures/case.py`).
- **Case 3 gave the answer away:** "the fourth car" came before the last question, and only Tom sits there. Now you find Tom first and then tell the police where he sits.
- **On short phones the yellow clue lay over the people you have to tap.** On the smallest one (320x568) Nadia and Sophie could not be tapped at all. Now nothing is covered, and "Back" and "Skip" stand beside the line above them.
- In case 3 a photo on a short phone was only a strip with two eyes. Now the whole face is there.
- The third line of the phone message and of the note was hidden under the question, and the button "Drive" cut the first English line of the chase.
- A long lesson title no longer runs out of the smallest screen.
- Checked and right: all 261 French lines and words of the Game against the speech engine, people's pictures against all clues. Test: more sizes in `dealt.py`.

## v5.178.0 (2027-01-02): a recording is never lost
- **Leaving the page in the middle** threw the recording away, up to four minutes of talking. Weekly recording, One minute a day, Questions, Opinion and every other long speaking task now keep it and say so. Also when a phone call ends the microphone, and on an iPhone when another app opens (`onCut` in `js/recorder.js`).
- **The screen stays on while you speak.** An iPhone goes dark after 30 seconds without a tap, and that ended the recording. Before, only the mock test did this.
- Two quick taps on Record opened two microphones, and one of them never closed. Leaving while the phone asked for the microphone left it open, too.
- Test: `recording.py`. Not tried on a real iPhone.

## v5.177.0 (2027-01-02): sound on the iPhone, and the keyboard
48 kinds of pages tapped through in a browser that imitates the iPhone's sound rules. No new content.
- **The Game: the first line came in the phone's voice**, because the Game's own player had not been started by a tap. It is now (`js/detective.js`).
- **A line in the device's voice was swallowed** when it came right after another sound. Until Safari 27, `cancel()` also drops the line given right after it (Apple's release notes, 46151521). `cancelVoice()` in `js/speech.js` only cancels when something speaks, and the next line waits 80 ms on iPhones.
- **Chimes and the sounds of the Game after the phone was locked:** the first tap after coming back puts the sound to sleep and wakes it (`keepAwake` in `js/ding.js`). Reported once for iOS 27, not seen by us.
- **The keyboard no longer covers the page's button** (`interactive-widget=resizes-content`, Safari 27.3 and Android): the page ends above it, and the tabs wait while you type.
- The microphone is asked for with the sound setting put back to normal (the walk changes it).
- Tests: two new parts in `iphone_sound.py`, both fail without the repair. Not tried on a real iPhone.

## v5.176.0 (2027-01-02): word cards ask for the French, too
From the research of 2027-01-02 on what works in learning apps.
- **A word you have known for a week or more comes every second time the other way round:** you see the picture and the meaning, say the French, then look and hear it. Until now the cards only went from French to the meaning. Trying to find a word before you hear it keeps it longer and helps speaking (Kang, Gollan and Pashler, 2013). New and shaky words are as before, and so are the days between two reviews. `otherWay()` in `js/app.js`, `wordCard()` in `js/art.js`.
- No Listen button on that side, and no picture that has the French word written on it. "See the 1 words you know" is now "See the word you know".
- Tests: `fast/turned.mjs`, `turned.py`. Not tried on a real iPhone.

## v5.175.0 (2027-01-02): exam facts checked again
- **"The exam in plain words"** compared with canada.ca and the pages of four Québec centres. All scores, times and word counts were still right. Corrected or added: book the TCF Canada and not the TCF Québec; a few centres change a date for a fee; some ask for 30 days between two tries, not 20; the French rounds of Express Entry need NCLC 7 in all four parts; some centres show French letters on the screen; no coats or hoodies in some rooms.
- **Looked at and left alone on purpose:** the word cards use FSRS-6. FSRS-7 is out (ts-fsrs 6), but its makers say that cards without a complete history of answers should stay on FSRS-6, and the app keeps none. Changing would put the learner's dates at risk for little gain.

## v5.174.0 (2026-12-31): no accidental skips, no two voices at once
The owner: "keep going" (how the app works, no new content).
- **"Keep saying" was heard only the first time** (found by the owner on the iPhone). The repeat did not ask for the clip but for the device's voice, because `speak()` changed what it had been asked, and an iPhone keeps that voice silent without a tap. The same fault gave another voice when the speed slider said a word again. Repaired in `js/speech.js`; the first tap in the app now also wakes the player, so words that speak by themselves are heard. Test: `iphone_sound.py`.
- **A double tap by accident** on "Next" passed a word unseen, or chose an answer on the next screen. A second tap of a finger in the same place within a third of a second, after the page has changed, does nothing now (`js/ui.js`). Mouse and keyboard are as before.
- **Word cards: "Undo my last answer"**, one step back, also after the last card. A wrong swipe could send a word away for weeks. It takes back everything the answer changed (`screenWords` in `js/app.js`).
- **Two voices at once:** "Real person" went on under the next sound, and your own recording went on after you left the page, then the model spoke there. `playAside()` in `js/speech.js` ends them. A recording from the internet that never comes is now said by the app's voice.
- The voices of the next three lessons are saved in advance (it was one).
- Tests: `undo.mjs`, new parts in `steady.py`. Not tried on a real iPhone.

## v5.173.0 (2026-12-31): steadier sound, and an app that wakes up well
The owner: "work in improvement of program rather than new contents". Nothing new to learn, only how the app works.
- **Weak internet.** All voices of a lesson are fetched when it opens, those of every other page when it is shown, and the next lesson 20 seconds after the start (`warm`, `warmLesson`). A clip that does not come within 8 seconds is said by the device's voice, and a line says why. Before, the lesson stayed silent.
- **A phone call, another app, pulled-out headphones** (`guardSound` in `js/speech.js`). The mock test waits and plays the recording again with a tap; before, it stood still until the time was over. The short test and the Game wait too. A recording of your own that a call cut off is kept (`js/recorder.js`).
- **Waking up** (`wake` in `js/app.js`). An iPhone lets the app sleep for days. On a new day the main page is drawn again, and after half an hour the app asks for a new version by itself.
- **Full storage** (`sw.js`): a voice or picture that can't be saved is still used.
- Test: `tools/tests/steady.py`. Not tried on a real iPhone.

## v5.172.0 (2026-12-31): dealt cards, the light of a voice, a livelier Progress page
The owner saw a video about interface libraries, picked three ideas from samples and said "All three. Add improvements where you feel necessary". No library was added, everything is our own CSS and JavaScript.
- **The Game:** the people fly from a pile at the bottom and turn over in the air. The clue is the next card: big in the middle while it is said, then it goes to its place (a tap sends it there at once). Crossed-out people fly off the wall, the others move together, the last two get big. The pause stops a card in the air.
- **Word cards:** a round begins with a fan of cards, the next card lies face down on the pile and turns over when the one before leaves. Throwing with the finger is as before.
- **The light of a voice:** a warm light behind the one who speaks (pictures with people, the Game, the word card, big listen buttons). It follows the list of mouths, not the sound itself, because measuring a clip on an iPhone would send it another way, which the silent switch turns off.
- **While you speak:** rings round the record button and light at the edges follow the real voice, and a line says "I hear you", "Take your time" or, after five seconds of nothing, "I can't hear you yet. Come closer to the phone." It is not a mark. Nothing is stored or sent. Not in the real-exam mode.
- **Progress:** the city lights up from left to right; four rings for the parts of the exam show the practice of the last seven days (30 listening questions, 20 reading, 3 texts, 20 times speaking = full) and, for listening and reading, how much was right. A ring opens its practice. They are not exam scores and the page says so. Study time: today is gold, a finger on a bar says the day and the minutes.
- **Repaired on the way:** on a small phone the clue of case 3 covered the jobs of the lower three people.
- "Reduce Motion": no cards fly, no light, everything is simply there.
- Code: `dealt()` and `dealIn()` in `js/motion.js`, `js/glow.js` (new), `halo` in `js/people.js`, `deal`, `bigClue`, `sweep` in `js/detective.js`, `fourRings` and `wireHours` in `js/hours.js`. Test: `tools/tests/dealt.py`. Not tried on a real iPhone.

## v5.171.0 (2026-12-30): the last voice of the Game
- One line of case 3 never came out clearly ("baril"). It is "Il y a dix minutes, j'ai vu quelqu'un avec du sirop." now, with our own voice and lips. All 111 lines of the three cases have a clip.

## v5.170.0 (2026-12-30): the Game, a detective story in French
- **A fifth button at the bottom, "Game"** (the owner asked for a game that teaches the TCF, chose the detective idea and said yes to all of it). Three cases, all open: "Qui a volé le sirop ?" (A1), "La femme dans la nuit" (A1+), "Le train pour Québec" (A2). One case takes about five to eight minutes.
- **In a case** you listen to a witness, choose the question to ask in French, cross out the people who don't fit a clue, read a note, build a sentence for the police, find who of two people did it, follow a car by listening to left, right and straight on, and catch the thief. Then somebody else steps out of the dark.
- **Pause and play at any moment** (the owner's wish): movement, voice, noises and the clock stand still. The paused screen shows every French word that is on the screen with how to say it (English and Nepali letters); a tap says it slowly. A tap on any French word does the same.
- **Notebook** on the Game page: words that were missed or kept. They are the same words as in "Words you miss" (`state.missed`), so they come back in practice too.
- Nobody loses: a wrong answer is explained and costs 10 or 15 seconds, at zero the train waits. Skip and Back on every question, a case that was left goes on. No hearts, no leagues, no score for pronunciation.
- Everything is drawn or moved by code (`js/detective.js`, `js/chase.js` for the drive, `js/noises.js` for the noises, `detective.css`). The story is in `data/v2/cases.json`, the voices, lips and pictures in `data/v2/case-media.json` (`tools/voices/case_clips.py`, `tools/pictures/case.py`). A new case needs only a new entry in `cases.json`, its voices and maybe a picture. Results: `state.cases`.
- Also: a single word with an apostrophe ("j'ai") has its Nepali letters now, and five words got a sound line (détective, bravo).
- Test: `tools/tests/fast/detective.mjs`. The voices were checked by computer only, no French teacher has read the cases, not tried on a real iPhone.

## v5.169.0 (2026-12-29): a tip opens the tip
- **The owner tapped "A little every day" on "How others did it" and landed on the home screen, as if there was nothing.** Each of the six shared tips has its own page now: what these people did, what to do now, and a button that says where it goes. "Your next lesson" opens that lesson, not the home screen.
- **Back goes to the page you came from, in the whole app** (the owner: from the search it "brings me directly to the home screen"). `js/ui.js` keeps the way from the last main page: Search, then a page, then Back is the search again, with its words. Full-screen lessons are not kept on the way, pages with "Next" between them count as one, and Back never goes in a circle. Only when the app was opened right on a page, Back goes to the list it belongs to.
- A page with neighbours can say so: `side` in `render()`. New test: `tools/tests/fast/backway.mjs`.

## v5.168.0 (2026-12-29): one word, one "how to say it", and a second reading of the tables
- **Duet read the 43 tables, the chart lists and lessons z41 to z45** and found no wrong spelling, verb form or gender. Its points were checked (OQLF: classes of verbs, de in a negative sentence, countries) and most are in.
- **One word shows one sound line everywhere** (`soundLine` in `js/say.js`): the app's own line from `phon.json` wins over the older lines written by hand, which disagreed in about 375 places (maison "may-ZOHN" and "meh-ZOHN", quatre "KAT-ruh" and "KAHTR"). This also repairs le soleil (the final y was missing) and décembre, la chambre (an m that nobody says). "le client / la cliente" now shows both, "(m.)" is no longer read. Test: `links.mjs`.
- **Tables:** which -ir and -re verbs don't follow finir and attendre, "ce n'est pas du pain", en Iran, aidez-moi, ch as k, ils and elles before a vowel. New lines: huit heures dix, neuf heures moins quart, je ne vois personne, de petites maisons. rien is "RYAN", médecin "mayd-SAN", louer "loo-AY".
- Not taken over: la neige stays an example of a long vowel in `z44` (it is long before "zh").
- 91 of the 314 table lines have no own clip (list in `WORKING.md`). No French teacher has read this.

## v5.167.0 (2026-12-29): how others did it
- **New page `#/learners`:** ten people who started with little or no French and wrote about it. First what many of them say (six lines, each opens the part of the app that trains it), then one page for each person: where they began, how long, the result, four tips with a button, and the link to their story. Seven passed an exam, those with the TCF or TEF Canada first; three have no exam, and the page says so.
- In the Library under "Lessons and stories", on "From zero to the exam" and in the search. Nothing locked, nothing removed.
- **Claude Duet found the stories, Project opened each page again** (read through a page reader). Corrected or marked: Wesley Runnels needed 13 months, not 12; one date in medo93's post does not fit; Naomi's page gives no points; B. A. knew some French before. Left out: people who began at a middle level, pages that sell courses, and a page that does not say where the writer began.
- Our own words, no text copied. The results are what the people say themselves; nobody has checked them, and the page says that too.
- Code: `js/learners.js`. Test: `tools/tests/fast/learners.mjs`. Not tried on a real iPhone.

## v5.166.0 (2026-12-29): the 96 older grammar lessons, read by a second pair of eyes
- **Claude Duet read `g01` to `g96` too and found 18 points, Project checked and repaired them.** Five questions had a second possible answer ("Je parle souvent", "Il pleut, mais je prends le bus"); they have a hint or other choices now.
- **Rules that were too strong or not complete:** *des* and *de* before a describing word, *ils arrivent* with a z, *un bel appartement*, *un nouvel ami*, *un vieil hôtel*, *à Terre-Neuve-et-Labrador* and *à l'Île-du-Prince-Édouard*, *quelques* and *plusieurs* without *de*, *la plupart des gens*, *il est midi* without *heures*, *je suis venu travailler* without *pour*, *pendant*, *récemment* and *couramment*, *il faut que vous parliez*, *je ne pense pas que*.
- "Bon matin" is gone from a question: the OQLF advises *bonjour*. `g61` had two nearly equal examples; one is "Je vous écris au sujet de l'appartement." now, which has a clip already.
- No id changed, progress stays. Written and read by Claude. No French teacher has read them.

## v5.165.0 (2026-12-29): our own voices for the new grammar lessons
- **The French sentences of `g97` to `g119` are said by our own woman and man**: 327 clips in the word list, 332 new files, their lip movements too. Checked by two computer programs, no person has listened.
- The 23 lessons are in "Listen without looking" now and go on with the phone locked (computer test).
- "Qui est-ce ?" in `g101` never came out clearly, "Qui cuisine chez vous ?" stands there now. Without a clip in both voices: "parler à", "penser à" (one voice), and the two new pieces of `g114`.

## v5.164.0 (2026-12-29): an English word on every vowel
- **The owner asked for an English example on every vowel**, like "u in fur"; only some had one. All 24 boxes have one now (`LIKE` in `js/charts.js`). For u and the closed eu the page says that English has no such sound and gives the nearest help. They are help, not the exact sound.
- **"How to read a box"** explains the four lines of a box; the second line says "also". The page says why there are 16 sounds and only 6 letters, and what the two o's and the two eu's are.
- The Nepali sign for a long sound looked like an "s" to the owner. It is written out now: लामो.
- **After a second reading by Duet:** ï is read apart (maïs), où says "oo", "une baleine" is the example for ei (the vowel of neige is long in Quebec), one line on t before ü.
- Written by Claude, not checked by a teacher.

## v5.163.0 (2026-12-29): the tables can be read in the evening
- In the evening colours the red "how to say it" lines of the new tables, and the small "oh" in the key of the vowel page, were almost invisible. They have the light red of the evening now (`charts.css`; found by `readable.py`).

## v5.162.0 (2026-12-29): the new grammar lessons, read by a second pair of eyes
- **Claude Duet read `g97` to `g119` and found 23 points, Project checked and repaired them.** Eight questions had a second possible answer ("Nous vous écrivons", "le train partit"); they have a hint or other choices now.
- **Rules that were too strong are softer now:** liaison, -ir verbs with *vous*, countries without "the" (Haïti, Cuba, Israël), feminine provinces (Alberta, Saskatchewan), *être* or *avoir* with *monter l'escalier*, *ils se sont parlé* without s, *quelles adresses* with a z, *aimer* with a thing in general.
- Added: *une image* and *l'eau* as exceptions, *prendre* beside the -re verbs, floors in Québec and in France.
- **Repaired: 11 word cards had lost their place since 5.159.0.** The new beginner lessons teach words like *important*, *une jupe* and *le printemps*, which were already cards of the exam and level 5 lists. Those cards are back with their progress, and the sets of eight have their old words again (`later` in `js/content.js`; found by `sets.mjs`).
- **Repaired: "Listen without looking" with the phone locked goes on again after the accents lesson.** A lesson without a full recording is passed over (`following` in `js/ear.js`; found by `ear.py`).
- Two small pieces of `g114` have new French (no clip yet). The English voice of `g116` is made again. No id changed, progress stays.
- Written and read by Claude. No French teacher has read them.

## v5.161.0 (2026-12-29): all reference tables in one place, and wrong sound lines corrected
- **The owner: "everything should be correct ... everything should have like organized way" (alphabet, vowels, verbs, all of it).** The Charts page is now the one place to look things up, in the order to learn: alphabet, vowels, accents and letter teams, tricky letters; numbers, days and time; articles, pronouns, my/your/this, question words, small words; describing words, verbs, and the 65 verbs. It replaces the page "Small grammar tables" (`#/charts/grammar` opens the list).
- **43 tables on 10 pages, all laid out alike** (`js/tables.js`): French in black, how to say it in red like on the vowel page, English, a short tip, a Play button that leaves time to repeat, and links to the lessons. Source: `tools/tables-src.txt`, then `python3 tools/build_tables.py` (`data/v2/tables.json`). New test: `tools/tests/fast/tables.mjs`.
- **Checked:** 2,340 verb forms against verbecc (no mistake), 252 genders against Wiktionary (no conflict), the sound line of 15,700 texts against a speech engine, doubtful points against the Office québécois de la langue française (seasons, vingt, 1er/1re/2e, obligatory links).
- **Corrected sound lines, in the whole app:** tu as ("ahs", now "ah"), comment allez-vous ("koh-MAHNt"), vingt et un ("vant ay uhn"), tout est, tout à coup, petit à petit, quant à, eux autres, trente-deux ans (the linking sound was missing), je me sens (no s at the end), nous partions, écœurant, rapporterai, remplirai, and a word before " ?" that was linked to the next sentence.
- 87 of the 310 lines have no own clip: the voice of the device says them (list in `WORKING.md`).
- Written and checked by Claude. No French teacher and no speaker from Quebec has read it. Not tried on a real iPhone.

## v5.160.0 (2026-12-29): the vowel page, complete, with written and said kept apart
- **The owner asked if the vowels are complete and right for Canadian French. They were not.** `y` was missing, and the deep â (pâtes), the open o (porte), the open eu (sœur) and the long ê (fête).
- **Now:** the 6 vowel letters you write (a e i o u y, each with its marks), then the 16 vowel sounds you say, then the long ê and oi. Black is what you write, red is what you say, everywhere on the page. Under "You write" stand the ways to spell a sound (é, er, ez, es); a tap says a word with it.
- Sounds and spellings follow the Office québécois de la langue française ("Les voyelles phonétiques", "Prononciation de la lettre a", "… i, ou et u"). The long ê is not in its list of 16; it comes from descriptions of Quebec French.
- **Every clip stored in the app was run through a recogniser of single sounds.** Not the words played from Wikimedia (brun, assez, où): it refused downloads that day. The `sets.mjs` test stops with an error, on main before this version too. Unclear ones were replaced: "un lit" (its i is unclear) by "un taxi".
- **Corrected:** "un chat" was the example for the plain a, but in Quebec it ends in the deep â. "une plume" was the example for u, but its u is relaxed there.
- **New sounds:** short pieces of our computer voices (â, ê, open eu; the man's open o), listed as "~~â", "~~ê", "~~œ", "~~ò" in voices.json, and of the real woman (her open o). Measured (formants), not judged by a person. Eight more words by the real woman (`tools/human/build_human.py`).
- "on est" and "on a" are in the grammar tables. A recording on Wikimedia that does not load is replaced by our own voice.
- Not checked by a French teacher or a speaker from Quebec. Not tried on a real iPhone.

## v5.159.0 (2026-12-29): the gaps in the beginner basics
- **Five new lessons in the beginner course (46 now):** `z41` the names of the accents and œ, `z42` -ail, -eil, -ien, -oin and m before p and b, `z43` c, g and s with two sounds and the h words that stay apart (le hockey), `z44` how Québec sounds (short i, u and ou, long ê), `z45` 71, 81, 91, six mois, first, second, third.
- **Corrected:** août is "oo" in the sound line (OQLF: usual in Québec; "oot" is more common in France). "Months, seasons and dates" has all four seasons. The accent lesson no longer says that the other accents change the sound "only a little".
- Whoever finished the course before stays finished: `LATER` in `js/path.js`. The new lessons are open in the list, and nobody is sent back. No id changed; new words stand at the end of their lesson, because word cards count by place.
- The names of the accents and 71, 81, 91, six mois, dix minutes, six heures, deux mille have no own clip yet: the voice of the device says them, and `z41` and `z45` play clip by clip in "Listen without looking".
- Sources: OQLF (août, h aspiré, i/ou/u). Written and read by Claude. No French teacher has read it.
- Tests: `state(46)` means "course done" now. `sets.mjs` stops with an error here, and it did the same on 5.158.0.

## v5.158.0 (2026-12-29): 23 new grammar lessons
- **The 51 videos of the grammar channel the owner likes were read** (descriptions, comments, subtitles), and their list of topics was compared with our 96 lessons. What was missing or thin is a lesson now, 119 in all, `g97` to `g119`. Only ideas were taken: every sentence and explanation is our own, with places and things from Canada.
- **The basics:** "a" or "the" (asked most in the comments), guess the group from the end of the word, the liaison, il y a, what and who, which, how much.
- **Verbs now:** -er with a small change (manger, acheter), finir, partir, attendre, savoir or connaître. **Small words:** jamais, rien, personne, plus; à or de before a verb; parler à, parler de; countries with le and la; heureux, heureuse.
- **The past:** monter and sortir with être or avoir, se lever, jamais and rien. **Later:** each other, ça se dit, faire réparer.
- Each new lesson has 5 questions, an English voice and a sound line. The French sentences without one of our own clips use the voice of the device until they are recorded; "Listen without looking" shows a new grammar lesson when all its sentences have a clip (`own()` in `js/ear.js`).
- `tools/tests/grammar.py` knows the questions from earlier lessons now; it stopped there since 5.110.0.
- Written and read by Claude. No French teacher has read them.

## v5.157.0 (2026-12-28): real hair for the last three women, clear glasses for the teacher
- **The teacher (Madame Tremblay) has clear glasses**: they looked like sunglasses, because they had been given the paint of the jacket (`tools/pictures/hum.py`).
- **Lise has single hairs**: her blonde is so close to her skin colour that the maker took her for bald. Léa and the teacher have them in the lower curls too. Seven pictures drawn again; settings per person: `HAIR` in `tools/pictures/cast.py`.

## v5.156.0 (2026-12-28): no line through the notes in the Feed
- On a small phone the moving sound wave of the Feed ran through the note of a word ("Everyday talk only ..."). Cards with a note have no wave now.

## v5.155.0 (2026-12-28): A real person for hard words
- **33 more words with a recording of a real person** (Lingua Libre, speaker DenisdeShawi, CC BY-SA 4.0), among them "quétaine", "tanné", "niaiser", "écœurant", "eux autres". Word cards have the button for it.
- Where a word has no clip of our own voices, that recording is heard now instead of the voice of the device (`realUrl()` in `js/speech.js`). It is played from Wikimedia Commons; without internet, or when it does not load, the device says the word as before. Nobody has listened to these 33 for the app yet.

## v5.154.0 (2026-12-28): living eyes, and true photos for 20 more things
- **All 83 people were drawn again.** Their eyes were pale and glassy, with a window painted into them; now they have a dark pupil, an iris with a dark edge, and are wet, with the light of the room in them. The skin has fine pores and is not all one colour. Made by `eyes` in `tools/pictures/hair.py`. A grey, plastic-looking band in the hair of three women (seven pictures) is gone: single hairs grow in a low fringe too.
- **True photos instead of computer-made things**: vacuum cleaner, radiator, soap, Eiffel tower, plaster, chain, pothole, glass of water, folder.
- **Own photos for words that borrowed another picture**: handshake (promettre, négocier), form (remplir), spray bottle (nettoyer), toolbox (réparer), scale (peser), ticket machine (une borne).
- Six more words have a picture: ceiling, hose, corridor, footprints, bucket, to feed. "La réussite" shows a medal (its trophy looked like a lamp). 439 photos now.

## v5.153.0 (2026-12-28): 100 more own voices
- **About 100 words and sentences that had failed before** are said by our own voices now, among them grammar sentences and some of the Québec words that were left (computer voices, checked by computer, nobody has listened). About 170 texts still have no clip at all, mostly single words that never came out clearly; there the device says them.

## v5.152.0 (2026-12-28): beginners hear their first words first
- **"Listen without looking" offered "Joining ideas" to somebody who had learned nothing yet**, and the day plan did it when the words of the finished lessons were heard. The long sentences for NCLC 5 wait until the beginner course is done now; before that the big button is the next word lesson ("Your first French words"). Everything stays open in the list below. Test in `ears.mjs`.
- One grammar question had two answers that could be defended (g89, "we had booked"): it says now which one is meant. All 447 were read again.

## v5.151.0 (2026-12-28): a lesson that you leave halfway goes on where you stopped
- **Grammar lessons and word sets keep their place**, also when the phone closed the app: "You stopped at step 6 of 18", then "Carry on" or "Start again". The lists show it too. The beginner lessons could do this already; a word set has 18 steps and began from the start every time.
- The result is the same as without the break: every answer counts once. Code: `js/halfway.js` (kept on the device only, the newest six). Test: `tools/tests/fast/halfway.mjs`.

## v5.150.0 (2026-12-28): Grammar for the ears
- **The example sentences of all 96 grammar lessons are lessons for the ears** (group "Grammar in sentences"): five sentences with one rule, first with their meaning, later only the English and time to say them. The day plan offers one after its grammar lesson is done. With this there are about 400 lessons in "Listen without looking".
- After a change of the English of a grammar example, run `tools/voices/english.py`.

## v5.149.0 (2026-12-28): the short timed test keeps your answers
- **Repaired: when the 15 minutes ran out while the app was closed, everything you had answered was gone** and the start page came back. Now the result shows, with the questions that had no time as "none". The full mock test and the timed writing did this right already. Found because `practice.py` failed now and then on a slow computer; it tests both cases now.

## v5.148.0 (2026-12-28): First conversations with the phone locked
- **The 16 "Scenes in Canada" are lessons for the ears, too** (group "First conversations"): the whole conversation, then sentence by sentence with the English, then the whole again. Two voices, the same as in the scene. The day plan offers one as soon as its beginner lesson is done.
- The last page of a long recording has "Hear it on the way, with the English".

## v5.147.0 (2026-12-28): Conversations and long recordings with the phone locked
- **82 more lessons in "Listen without looking":** the 50 conversations and short texts of the everyday lessons, and the 32 long recordings (B1 first, then B2 and C1). Each one is heard once as a whole, then sentence by sentence with the English, then once more as a whole. A lesson goes on with the phone locked where every line has a clip (`lh16` waits for one).
- The day plan offers the conversation of an everyday lesson after the lesson itself, and the long recordings later.
- The English is the computer voice of 5.128.0. After a change of the English in `middle` or `recordings`, run `tools/voices/english.py`, too.

## v5.146.0 (2026-12-28): linking words in more than one sentence
- **The drill "linking words" has 50 more sentences for 25 of its 30 words**, all of them from other places in the app and already said by our own voices. Before, each word always came with the same sentence, so the sentence was learned and not the word. (`more` in `data/v2/linking.json`; `check_v2.py` looks that the word is in each sentence once.)

## v5.145.0 (2026-12-28): Voices for the Québec words, longer "ou" and "oi"
- **The 64 new Québec words** (packs `co36`, `co37`) are said by our own voices, all but 7 words and 6 example sentences, which are being made again. So are about 140 more words and sentences that had failed before (computer voices, checked by computer, nobody has listened).
- **Two single sounds last longer on the charts:** the man's "ou" (1.8 seconds, he had none) and the woman's "oi" (1.1 seconds, it was 0.7).
- For the next rounds: a second pack can give the same take a new file name. Keep the old name for lines that were live already, or everybody loads them again.

## v5.144.0 (2026-12-28): real pictures for 286 more words
- **286 words that had no picture now show one** on the word card, the word panel and in lists: hair, castle, candle, rainbow, slice, lunch, "un itinérant", "quétaine" and many more. List: `SHOWN` in `js/art.js`. 15 new photos, 418 now, each with its photographer's name.
- About 430 words still have none on purpose: small or abstract words ("but", "because", "however"), where a picture would mislead.

## v5.143.0 (2026-12-28): 124 more grammar questions
- **Every grammar lesson has five questions or four now.** 62 of the 96 lessons had only three, so doing a lesson again, "Mixed grammar" and the questions that come back always asked the same ones. 124 new ones, 447 in total (`tools/grammar-src.txt`; written and read by Claude, no teacher has read them).
- **A lesson that is done again asks any four of its questions**, the first time the first four. So a lesson is one question longer at most. Test: `tools/tests/fast/comeback.mjs`.

## v5.142.0 (2026-12-28): Own voices for the speaking exam
- **About 950 more texts are said by our own voices** (computer voices, checked by computer, nobody has listened): the phrases for the three speaking tasks, the answers in "Talk about yourself", the exam's own words, and more lines that had failed before. 11 clips that sounded doubtful were left out.
- **"Listen without looking" has a seventh group: "Phrases for the speaking exam".** A lesson goes on with the phone locked where every line of it has a clip.
- Last parts of this round and the 64 Québec words come with the next version.

## v5.141.0 (2026-12-28): three exam word cards corrected
- **"se promener" has a sentence that shows it**: "Nous aimons nous promener au bord du fleuve." Before it was "promener les chiens" (to walk the dogs), another meaning.
- "extérieur" is now "outdoor, outside" and "inutile" is "useless, unnecessary", as in their sentences. The English voice of the lessons for the ears was made again for these two lists.
- All 406 example sentences are read again with this. To record: "Nous aimons nous promener au bord du fleuve."

## v5.140.0 (2026-12-28): "le or la?" with your own words
- **Half of each round are nouns from the learner's own word cards** (about 900 can come, before only the 252 of a fixed list), the ones that were wrong first. "Hear it" says them with un or une.
- **Repaired: words that can be both are not asked any more.** "collègue", "élève" and "dentiste" had one right answer, but un and une are both right for them.
- After the answer a hint from the end of the word, when there is one: "Nouns ending in -ment are nearly always masculine", or "Careful: ... but not this one" (une page). Test: `tools/tests/fast/gender.mjs`.

## v5.139.0 (2026-12-28): "Write it back" has its own voices
- **1,080 sentences of "Write it back"** are said by our own voices, the woman and the man in turns by text (computer voices, checked by computer, nobody has listened). 144 sentences still use the voice of the device; the last ones are being made.
- Being recorded now: the phrases for the speaking exam, the answers in "Talk about yourself", the exam's own words, and the 64 Québec words.

## v5.138.0 (2026-12-28): whole pictures, and nine better ones
- **Repaired**: on the role-plays, "Build it" and "Tricky letters" the top 12 points of the picture were hidden behind the title line, so hair was cut off (`main>.wpic:first-child` in `look.css`). In a flat scene the heads stay whole too (`target` in `js/people.js`).
- Two people beside a recording are not cut off at the shoulders any more, and the rooms behind the speakers show the room instead of the ceiling (`img.art.room`).
- **Nine better pictures** after a look at all 407: butter, keys, a snow shovel and a French newspaper (`signs.py`), and photos for swimming, tablet, Canada goose, bill and money.

## v5.137.0 (2026-12-28): Québec words in the Feed
- "Heard in Canada" in the Feed shows the 64 new Québec words too, each one as soon as it has our own voice (by itself, nothing to change when the clips arrive).
- Seven Québec words had no line in English letters that says how they sound (barrer, frette, chum, un bec, dispendieux, achaler, jasette); "chum" was also written with the wrong first sound in Nepali letters. All cards have both lines now.

## v5.136.0 (2026-12-28): the last drawings are gone
- **A real snowy owl** opens its wings when all four levels are reached (`js/owl.js`), instead of the drawn one.
- **Real-looking pictures for the last words**: leg, dirty, smoke (photos), bald, thief, throat (people, `hair.bald` and `hair.mask` in `tools/pictures/hair.py`), "un abri d'auto" and "le pâté chinois" (`signs.py`).
- **A real-looking radio** stands beside recordings where nobody is seen, in place of the drawn one (`radio` in `signs.py`, `cutOf` in `js/photos.js`).
- **The front of a word card** shows the word in front of a real room out of focus, not on stripes. It is never a picture of the word, so nothing gives the answer away.

## v5.135.0 (2026-12-28): hear your own words with the phone locked
- **"Listen without looking" has two lists of your own**: the word cards that wait for a review (up to 16), and the words you got wrong. They play like the other lessons, with the phone locked. Hearing them changes no card, because a review needs an answer; answering is faster afterwards. The two lines are there only when something waits.
- The meaning of a word is found in every list of the English voice now, so a word from any part of the app can be heard this way.

## v5.134.0 (2026-12-28): people with real hair, and pictures for the words of Québec
- **The people look much more real**: up to 60,000 single hairs grow on each head, in the colour and direction of the painted ones (`tools/pictures/hair.py`), and an open mouth is not black inside any more (`hum.py`). All 80 people are drawn again.
- **60 words of the two Québec lists have a picture**: 25 real photos, and a mop, chewing gum, a pothole, a vacuum cleaner and more made with Blender (`QC_WORDS` in `js/art.js`). "une gomme" shows chewing gum, not an eraser.
- **Repaired**: with the phone held sideways, the heads in the scenes and talks were cut off (`target` in `js/people.js`).

## v5.133.0 (2026-12-28): voices for the longer questions, and useful sentences for the ears
- **19 of the 20 longer listening questions** (`listening-9.json`) are said by our own voices, and all 12 newest long recordings now. One question still waits for one sentence (`L9-019`).
- **16 of the 30 short words that were wrong are made again**, and 11 words whose old clip was not clear have a better one. The rest is said by the other voice or the voice of the device.
- **"Listen without looking" has 23 more lessons**: the 204 sentences of "Repeat after me" by topic (work, food, housing, life in Canada and more), with the phone locked too.
- **Lips follow the voice in many more places**: about 7,000 words and sentences had their lip movements ready, but the app looked for them in the wrong folder of the list (`mouths.json`) and only guessed. Fixed, also in `tools/mouths/mouths.py`, and the newest clips are added.

## v5.132.0 (2026-12-28): 64 words you hear in Québec
- **Two new word lists, "Québec: food, home and winter" and "Québec: people, town and talk"** (`co36`, `co37`, 1,184 words now). Until now the app had 23 such words, and only in the Feed. Each word has an example, a Nepali meaning and mostly a note: what people say in France, and when a word is only for everyday talk and not for a letter ("une job", "plate", "une piastre"). No listener from Québec has checked them yet.
- 58 more words have a meaning when they are tapped. The lessons for the ears have the new lists too: `tools/voices/english.py <model> --only co36,co37` makes the English voice of single lists without touching the others.
- The French clips of the 64 words and examples are not recorded yet, the phone's voice says them until then. Most of these words have no photo yet.

## v5.131.0 (2026-12-28): 24 long reading questions for level B2
- **Between the short B2 questions and the long texts there was almost nothing:** only 8 questions had a text as long as in the exam. Now there are **24 more** (`data/reading-11.json`, about 105 to 145 words each): articles, letters, emails, true stories, rules and a film review, with questions about the main idea, the opinion, a detail, a sum and the meaning of an expression ("faire un malheur", "porter ses fruits"). Every wrong answer says why it is wrong. Source `tools/reading11-src.txt`, built by `python3 tools/reading9.py 11`. All people, places and studies are made up. No French teacher has read them yet.
- 128 more words have a meaning and a sound line when they are tapped.

## v5.130.0 (2026-12-28): a pull to the side never leaves the app
- Now and then, mostly on a busy device, Chrome took a sideways pull on a word card for "go back" and left the page. `overscroll-behavior-x:none` in `look.css` stops that everywhere. Test in `tools/tests/touch.py`. Safari on an iPhone has its own swipe from the edge; that one can't be switched off by a page.

## v5.129.0 (2026-12-28): almost no drawn word picture left
- **Only 11 of 2,341 words still have a drawing.** New real-looking things: Eiffel Tower, broom, star, batteries, magnet, chain, folder, eraser, maple syrup, soap, radiator, plaster, ID card and more (`tools/pictures/signs.py`), and calendar pages for tomorrow, yesterday and the weekend (`write` in `pack.py`).
- **Repaired**: on the Progress page the pictures of "Your newest words" were pressed flat (a style of the search page met the same class name). Two small list pictures fell back to an empty speech bubble. The four number tiles on the Progress page have photos.

## v5.128.0 (2026-12-28): lessons for your ears go on when the phone is locked
- **"Listen without looking" plays with the phone locked**, like a podcast: a whole lesson is put together on the phone as one long recording (`js/track.js`), because a locked phone stops every timer but not a recording. The buttons of the locked screen and of headphones work (play, pause, one word back or on), and the next lesson of the group starts by itself while the phone is locked. Until now the screen had to stay on.
- **Much more to hear, about 170 lessons in five groups**: first words (37), everyday life (25), the story (12 chapters, each sentence with its meaning, then the whole chapter once more), words for level 5 (1,120 words in 70 parts) and words of the exam (406 words), every word with its example sentence. Until now only the first words.
- How a lesson goes: the French, its meaning, the French again. Later only the English, a pause to think (longer for a sentence), then the French twice. Nothing is asked before it was heard.
- **An English voice of its own** for the meanings (`data/voice/en`, `tools/voices/english.py`, a computer voice, Kokoro-82M, Apache 2.0): about 3,700 texts, one file for each list. With the phone's own voice, or when a sound can't be loaded, the lesson plays clip by clip as before and says that the screen has to stay on.
- Tests: `tools/tests/fast/ears.mjs` (every lesson is one recording, every meaning has its voice) and `tools/tests/ear.py` (real sound in a real browser). **Not tried on a real iPhone yet**: a locked iPhone can't be tested here.

## v5.127.0 (2026-12-28): real signs for words, and a real evening city
- **Words, letters and numbers stand on real-looking things**: a street sign with snow, a blackboard, a cinema, a bus, wooden letters, a house number, a calendar. The app writes the word itself (`onSign` in `js/art.js`), so any word works. Also road signs for yes, no, left, right, again and take care, price tags, shop signs (OUVERT, FERMÉ, À LOUER), a bank card, tins of paint for the colours, and a ball on, under, in, beside, behind and in front of a box. A full glass of water, salt, pepper and a pair of scales are new too, and seven photos that did not fit their word are changed (nose, butter, a Canadian dollar, wall, leaf, hot pepper, crêpe). About 90 of 2,341 words still have a drawing.
- **The city on the Progress page and after a lesson looks real**: an evening by the river. Every word lights windows; with all words the whole city is lit (`realCity` in `js/road.js`, `data/v2/city.json`).
- All of it is made with Blender by `tools/pictures/signs.py` and `tools/pictures/city.py`: no brand, no photo of a stranger. The drawings stay as the reserve.

## v5.126.0 (2026-12-28): 1,075 more own voice clips, and 30 wrong ones out
- **1,052 more words and sentences of the lessons have an own voice**: the woman says 6,348 now, the man 5,899. They are computer voices.
- **10 of the 12 newest long recordings** (`lh21` to `lh32`) are said by our own voices; in the other two one sentence each still has to be made (`lh21`, `lh26`).
- **30 clips of very short words are out**: two different listening tools heard another word in them ("vent", "rat", "pont", "où"). They are being made again (`tools/voices/again.json`); until then the other voice or the voice of the device says them. The second tool heard about 11,000 clips: sentences were nearly always right, only very short words were wrong now and then.
- Checked by computer only: nobody has listened to them.

## v5.125.0 (2026-12-28): real faces for jobs and feelings, all 45 places
- **Word cards for people show a real-looking person**: nurse, cook, doctor, worker, seller, boss, teacher, student, and sad, angry, tired, bored, scared, worried, proud, ill and more.
- **All 45 scenes and talks** now have two people in a real place (the last ones: `s11`, `r15`, `r29`).
- **50 more real photos (376)**; 59 words that had no picture before now have one: pizza, toaster, mattress, laundry, harbour, dam... A thing may now have a photo and no drawing: then the tile stays empty when the photo can't be loaded (`object` in `js/art.js`). The letters on "Charts to tap and hear" no longer spell HELP.
- **Every set of words has a picture of its own** in the list of its sets (`faces` in `js/sets.js`), not the same one four times.
- **Lips that follow the voice** also in the listening questions and mock tests with our own voices (`exam` in `data/v2/mouths.json`, 1,974 sentences).
- The answer bar measures again when a font that loads later makes it one line higher (`js/ui.js`): the right answer stayed 11 px under it now and then on small phones. On phones up to 760 px high the person who asks is also a little smaller.

## v5.124.0 (2026-12-28): one listening question repaired
- In the question about the red mittens (`listening-9.json`) one voice was the child and then the mother. Now the father says that Léa can't find them. All 20 long questions and the 12 long recordings were read again: nothing else found. In all other listening questions no voice changes its person either (checked by script).
- Measured: the app opens in about 0.6 seconds from the saved copy on a phone four times slower than this computer, the same as before the real pictures; the very first opening loads 2.4 MB.

## v5.123.0 (2026-12-28): real people ask the questions, and you hear the place
- **The teacher is a real-looking person.** In the lesson questions, on the speaking pages and in every recording there are now people who look at you, move their lips with the voice, and are glad or sorry after your answer. Behind them is a real room, out of focus. The drawing is only the reserve (offline, never loaded before).
- **More talks with two people in a real place** (js/people.js), now also `r29`.
- **Quiet sounds of the place** in scenes and talks: a café, a bus, a street, birds in a park. Far below the voice, only while somebody speaks, never in a test or in "Like in the exam". Switch: Profile, Sound and voices. New file `js/around.js`, sounds in `data/pic/sound/` (all CC0, made by `tools/sounds/places.sh`).
- **More real photos**: also in the Library, on the Tests page, on list covers and in the menus. "Tricky letters" shows our own speaker's mouth. Heads are no longer cut off on the start page and on covers.
- How it is made: `tools/pictures/pack.py` writes `solo` (people alone, p1 to p8, with a glad and a sorry face) and `faces` (one picture of a person for a word) into `data/v2/live.json`.

## v5.122.0 (2026-12-28): one more talk where you ask
- **"Ask and get answers" has 29 talks now.** New: "Vivre sans parler la langue" (r29, B1, *tu*): a friend lived in Berlin without speaking German, and you ask how. With it, all themes that people reported from the exam in December 2026 are covered. The device voice says it until own voices are recorded (10 lines). No French teacher has read it.
- Two word pieces repaired: "la lessive" does not come from "laver" (line taken out), and "déjeuner" is lunch in France but breakfast in Québec.

## v5.121.0 (2026-12-28): a page for people who can check the app
- **`check.html`, a page for a person who speaks French or Nepali.** They hear 20 words and sentences of the first lessons, or read 20 French sentences or 20 Nepali meanings, and tap "natural", "strange" or "wrong". At the end they send the result back as a text. The page saves and sends nothing by itself. In the app: Profile, "Ask somebody to check the app". No person has checked the voices or the texts yet, so this is the shortest way to a first answer. Test `tools/tests/check_page.py`.
- **20 listening questions as long as in the exam are written** (`tools/listening9-src.txt`, B1 and B2, 74 words on average; the others have 28 to 39). They are not in the app yet: they come with their own voices.

## v5.120.0 (2026-12-28): real-looking pictures
- **The scenes and the talks show two real-looking people in a real place, and their lips move with the French voice.** Asked by the owner ("use everything real"). The people breathe, look and blink; the mouth takes one of eleven shapes for every 40 ms of a clip (`data/v2/mouths.json`, made by listening to each clip: `tools/mouths/mouths.py`). In "play your part" the camera goes to the person who speaks. 24 of the 44 pictures are ready; the others keep their drawing until the next release.
- **301 real photos** in place of the drawings of things: word cards, word lists, dictionary, lessons, stories, the feed. Signs, numbers, letters and words for ideas keep their drawing. The drawing stays under every photo and comes back when a file can't be loaded.
- The start page and the top of many lists show real people and photos too. With "Reduce Motion" the people stand still.
- The people are not real: Microsoft Rocketbox figures (MIT), drawn with Blender (`tools/pictures/`). The photos are from Flickr (CC BY 2.0, found with Open Images); every photographer is named in `data/credits-photos.html`, linked from "Credits".
- Pictures are kept for use without internet: at once when they were seen, the rest quietly after the app has been open for a minute and a half (about 11 MB, once; not when the phone saves data). New files `js/people.js`, `js/photos.js`.
- Not tried on a real iPhone yet. The mouths were checked by reading the shapes of some sentences, not of every clip.

## v5.119.0 (2026-12-28): 12 more long recordings, and "Write it back" can be heard
- **"Long recordings" has 32 now (20 before), as long as in the exam:** four everyday ones (B1), four interviews and reports (B2), four talks and debates (C1), each with six words, three questions and a reason for every answer. Life here: heating that fails, a word from the daycare, the metro that closes, apple picking, a nurse's degree, Friday off, a tool library, a food bank, an accent, a village with too many visitors. Source `tools/hear-src.txt`. Written by AI and read by the grammar checker, no teacher has read them. The device voice says them until they are recorded.
- **"Write it back": "Listen to it" on the reading page, and after each sentence you hear the right one.** Own voices for these sentences come in a later round.

## v5.118.0 (2026-12-28): words in small pieces, and "Keep saying"
- **The way the lesson showed "bon + soir" (the owner liked it) is now there for 540 words:** the 1,120 words, the exam words and the everyday lessons. A card has a quiet line "Pieces: pour for, boire to drink" under the meaning. In the sets of eight the question shows the pieces first ("So what is pourboire?"), always after the word was heard and explained. Also in the lessons and in the dictionary. Source `tools/pieces-src.txt`, `tools/build_pieces.py`, `js/pieces.js`. Written by AI, no teacher has read them.
- **"Keep saying" beside Listen and Slower** (`js/loop.js`): the sound comes again and again with a pause to repeat it, "Your turn", until you tap it, tap elsewhere or go on, 20 times at most. It is on the cards of letters, words and sentences, "Ask out loud", "Build a sentence", the scenes and the dictionary.
- **Sound pairs: in the test the woman and the man take turns.** Hearing two people trains the ear for the sound, not for one voice. A tap on Woman or Man still decides from then on.
- A grammar checker (LanguageTool) read all 18,943 French and 18,442 English texts. One real mistake each: "mon laveuse" (now "ma laveuse") and "Thank for the gift".
- New test `tools/tests/loop.py`.

## v5.117.0 (2026-12-28): 160 more words for the exam
- **"Learn new words" has 35 lists with 1,120 words now (30 lists, 960 words before).** The new lists: In the kitchen and at home, In town and at work, More things people do, What it is like and how, Ideas in longer texts (`co31` to `co35`).
- They were chosen by counting: words that come up in the app's own practice questions, mock tests and long texts and that no lesson or list taught yet. With all lessons, cards and lists a learner now knows about 93.8 of 100 words there (92.7 before); about 95 are enough to follow a text without a dictionary. Many of the rest are names.
- Each word has an English and a Nepali meaning, a "how to say it" line and an example sentence, all written by AI. No teacher and no Nepali speaker has read them.
- The device voice says the words and examples that have no clip yet; they are in `tools/voices/exam-lines.json`.

## v5.116.0 (2026-12-28): own voices for the sentences you say yourself
- About 884 new clips: "Change the sentence", the right sentences of "Typical mistakes" and "Better sentences", "Ask out loud" (one asks, the other answers), the present of the first 18 verbs and the example sentences of all 65 verbs. One voice for each line, woman and man take turns.
- More of the words that failed before, two more listening questions and the talk of m09. Only these still use the device voice in the listening: M1-L-021 ("Docteure" is swallowed each time), the text of m07 and the long recording lh16.
- Checked sound by sound by the computer, unclear ones left out. Nobody has listened to all of them.

## v5.115.0 (2026-12-27): own voices for opinions, long texts and mock test 5
- About 1,800 new clips. "Give your opinion" (all 30 topics): one person says a whole talk, woman and man take turns by topic, and the other one is the examiner. Also the words before the long texts, mock test 5 (38 of its 39 recordings), the role-plays r25 to r28, and more of the words that failed before (the 960 words: woman 896, man 884).
- The listening of the exam part is nearly complete. Only these still use the device voice: L1-032, M1-L-021, M5-L-007, the text of lesson m07, the talk of m09 and the long recording lh16.
- Listening question L6-040 says something sensible now: people who *would like to* repair their appliances give up. Text, English and clip changed together.
- Checked sound by sound by the computer; 22 clips were left out. Nobody has listened to all of them.
- `exam_clips.py pack` no longer takes out a live clip because an older take of it was refused.

## v5.114.0 (2026-12-27): four more talks where you ask
- **"Ask and get answers" has 28 talks now (24 before)**, on themes that people reported from the exam in December 2026: who looks after my dog (r25), a repaired phone instead of a new one (r26), less stress (r27), seeing the whales (r28). All B1, two with *vous* and two with *tu*. Written for this app; no exam question is copied. No French teacher has read them.
- They are said by the device voice until own voices are recorded: 40 lines, already in `tools/voices/exam-lines.json`.
- 9 new words have a meaning, and 49 words have a "how to say it" line that was missing (40 of them were in older texts).
- Tests: 81 more questions in other words (`asked.txt`), 27 that must find nothing (`not-asked.txt`).

## v5.113.0 (2026-12-27): own voices for the example sentences
- **935 of the 952 example sentences** of the 960 words have an own voice now, the woman and the man take turns. With the few that were there before, 943 of 960 examples have one. They are heard in the word sets and on the word cards.
- Left out: 7 that failed the check while recording, and 10 in which a small word was swallowed or could be heard as another one ("Un café ?", "Vide la poubelle"). These use the device voice; the 10 takes are in `exam-refuse.txt`.
- Each sentence was compared with its text by a speech recogniser, and sound by sound, while it was recorded; differences were read again by script. Nobody has listened to all of them.
- Only clips were added; no text, id or saved key changed.

## v5.112.0 (2026-12-27): a way back in the last practice pages
- **Back is now also in** "Give your opinion", "Talk about yourself", the themes, the guided writing, the single listening and reading questions, and the mistake notebook. The mock test stays as it is, because there the exam's own rules count.
- The first answer counts, so going back changes no result. In the exam questions, a question you come back to still shows your answer; one you skipped can be answered.
- In the guided writing, Back on the first part goes to your plan when you came from there (before, it went to the very start).
- Tests: `back_steps.mjs` walks through the four guided pages too, new `back_exam.mjs` for the exam questions.

## v5.111.0 (2026-12-27): a way back in the drills, too
- **Every drill has Back now** (change the sentence, mixed grammar, le or la, verbs, numbers, hard sounds, linking words). The first answer counts, so going back changes no result (`tally()` in `js/ui.js`).
- "Read the rule" under "Change the sentence" opens the lesson about the word that was used: y, en, lui and leur have their own lessons, and so has the past with être (before, always "It, him, her, them" and the past with avoir).
- Tests: `back_steps.mjs` walks through the drills, `change.mjs` checks that a second answer counts for nothing.

## v5.110.0 (2026-12-27): old grammar comes back, and sentences to change
- **A finished grammar lesson comes back by itself.** Before, it returned only when all 96 were done. Now a grammar lesson starts with up to three quick questions from earlier ones, once a day: after 2, 7, 21 and then every 60 days, the ones that wait longest first. A wrong answer starts the gaps again and comes sooner in "Mixed grammar". The result of the new lesson and of the old one does not change; Skip leaves it waiting. Kept in `state.zero` under `gr-<lesson>`, so it syncs (`js/grammar.js`). The idea (spaced practice, short retrieval at the start of a lesson) is from GarethManning/education-agent-skills; no text was copied.
- **New: "Change the sentence"** (`#/drill/change`), after the pattern drills of the FSI courses (idea: phunterlau/fsi, MIT). You see a sentence and say it another way, out loud: no, a question, we, yesterday, a small word for "le film", il faut que. Then you look, hear it, and say if you had it. 33 sentences, 129 changes, three levels, all open. In Drills, Grammar, the search, and the plan on Monday and Thursday. The device voice says them. No French teacher has read them.
- 11 new words have a meaning and a sound line.
- "Light tap you can feel" works on a real iPhone (tried on 2026-12-27), so it is no longer called a try-out. It stays off until it is switched on.
- Tests: new `comeback.mjs` and `change.mjs`.

## v5.109.0 (2026-12-27): four more long reading texts
- **"Long texts" has 28 texts now (24 before):** four new ones at level B2, each with six words, three questions and a reason for every answer: repairing instead of throwing away, a nurse from Kathmandu who starts again in Sherbrooke, children who may be bored, trees against the heat (`tools/long-src.txt`, `lr25` to `lr28`). People and places in them are invented. No French teacher has read them.
- 43 words of these texts got a meaning when tapped.
- Repaired: the panel with a word's meaning could still be pressed while it was going away, and it moved also with "Reduce Motion" (since 5.108.0).

## v5.108.0 (2026-12-27): things you can hold with your finger
The owner chose open-source skills for "feel like a real app". Read and used here: mobile-native, apple-design and review-animations (emilkowalski/skills, MIT), better-ui (jakubkrehel/skills, MIT), haptics (howdoiusekeyboard/haptics, MIT). They are guides for us; no code of theirs is in the app. Most of what they ask for was there already.
- **An open word card can be thrown:** to the right is Good, to the left is Again. It stays under the finger, a quick flick is enough, a short pull falls back, and it flies on as fast as the finger was. The four buttons do the same as before (`js/touch.js`, `throwCard` in `js/motion.js`).
- **The panel with a word's meaning can be pulled down.** It has a small handle on top. A pull that starts on a button does not press it.
- **A long press on a button or a row** no longer marks its words or opens the phone's own menu. Texts to read can still be marked.
- **The return key of the phone says "go"** where it checks a typed answer. The Feed no longer pulls the page behind it.
- **A try-out for iPhones, off at first:** "Light tap you can feel" in Profile, Sound and voices. An unseen switch lies on the answers, because a switch is the one thing on a page that an iPhone answers with a tap. It is felt with every press, so it can't tell right from wrong. It was only tested on a made-up iPhone; nobody has felt it yet.
- Test: new `tools/tests/touch.py`, with real touches in Chrome. Not tried on a real iPhone.

## v5.107.0 (2026-12-27): six more topics for "Give your opinion"
- **Speaking task 3 has 30 topics now (24 before)**, each with two sides, reasons, examples and questions of the examiner: a new phone every year, strict parents, screens before the age of six, stress, animals in danger, daycare or home. They are the themes from Duet's idea list that had no topic yet. No French teacher has read them; the device voice says them until they are recorded.
- 14 words got a meaning when tapped, and four verb forms (remettent, soignent, veulent-ils, montrent-ils) a right sound line: the rule had read their silent "-ent" aloud (`ODD` in `tools/phon_rules.py`). All other words on "-ent" were looked at: right.
- The last 16 of the new reading questions were read with all answers: nothing to correct.

## v5.106.0 (2026-12-26): own voices for the 960 words
- About 1,700 new clips, woman and man, mostly the 960 words for NCLC 5: the woman says 842 of them and the man 856. The other words keep the device voice.
- Unclear lines were made again: 18 more talks, stories, recordings and exam questions have own voices now (498 of the 500 listening questions, 23 of 24 talks, all 12 story chapters, 18 of 20 long recordings). Two listening questions went back to the device voice, because one word in each was wrong: L1-032 ("aux bornes" sounded like "aux bandes") and M1-L-021 ("Docteure" was spelled out).
- The seven bad words that Duet found: five were made again and are clean (se retrouver, apprendre, réduire twice, recevoir). "Glissant" and "voler" of the woman were wrong again and are taken out; `kept.mjs` lists them once for that reason.
- Every clip was written down sound by sound by the computer (`sounds_check.py`); about 60 new ones were left out. Nobody has listened to all of them.
- Not started, waiting for the owner: the example sentences of the 960 words (`exam-next.txt`), "Give your opinion", the words before the long texts, mock test 5 (`exam-mock5.txt`).

## v5.105.0 (2026-12-26): a way back in every kind of practice, and joined sounds
- **Back in eight more kinds of practice:** words that look like English, the French of the exam, word sets, verbs, better sentences, typical mistakes, long texts and long recordings had Skip but no Back. The first answer to a question counts, also when you come back to it; a question that was passed can still get one (`tally()` in `js/ui.js`). In long texts "Look at the text again" is the way back from a question.
- **Joined sounds in the line "how to say it":** "petit appartement" left out the t that is heard between the words. Petit, bon, premier, dernier, prochain, plein and ancien are now written like petite, bonne, première before a vowel (puh-TEET ah-...), "grand" and words like "petits", "nouveaux" and "plusieurs" get their t or z. Not before small words: "petit à petit", "bon en maths". The same lists are in `js/say.js` and `tools/phon_join.py`; `node tools/tests/fast/linked.mjs list` prints every such pair of the app.
- A finished lesson no longer says "You stopped at step 33 of 33" when it is opened again.
- The line under the study time says what it does now: it sets how many stops your day has, from the first lesson on.
- Tests: `back_counts.mjs` (answers every question, goes back and answers it the other way round: the first answer stands), `linked.mjs`, eight more kinds in `back_steps.mjs`.

## v5.104.0 (2026-12-26): two explanations in "Words you almost know"
- The "t" is heard after every s ("question", "gestion"), not only in "question". And nearly all words in -ence take "la", but not "le silence". No French word, question or answer changed.
- Tests: `hours.py` opens the new fold "How far is that?"; `readable.py` waits until the first picture has come in. `walk_everything.py` reads the question where 5.103.0 puts it.

## v5.103.0 (2026-12-26): a question is asked by somebody
- **A question of a lesson is asked by somebody** (`askScene` in `js/host.js`, `asker` and `place` in `js/art.js`). Before, a question stood in the upper half of the screen and the lower half was empty. Now a person stands in one of the eight places and has the question in a speech bubble: the voice with its button and "Slower", the French word, or what it means in English. "Which one means “I am”?" became a bubble with "I am" and the task "Which one means this?"; the whole question is in `data-q`. The one you hear is the voice you chose, and the mouth moves. The others are always the same person for the same question.
- The picture takes the room that is left, so the answers are always under the thumb. After the answer the person is glad (a small jump, laughing eyes) or sorry, and the picture gets lower at the same speed as the bar with the answer comes up (`makeRoom` in `js/motion.js`); the answers slide with it, and nothing lies under the bar.
- It is in all questions of the beginner course and in the word questions of the everyday lessons. Questions about a talk or a text keep the talk or the text above them.
- After an answer there is one line for the speed, in the bar, not two.
- The numbers 100 and 1000 no longer touch the edge of their tile.
- Test: new `asks.mjs` (1,400 checks: somebody asks, nothing of the question is lost, glad or sorry). Not tried on a real iPhone.
- The owner asked on 2026-12-26 to finish and stop, so the design work stops with this version. Left for later, only an idea: the same people in the questions of grammar, listening step by step and words by theme, and small living movement in the pictures (steam, snow).

## v5.102.0 (2026-12-26): skipping takes nothing away, 40 new reading questions, a small n for nose sounds
- **Skip never lowers a result.** A lesson done before and then skipped through got 0 written over its old result. Now a round with skipped questions keeps the better result from before, on all 32 kinds of practice (`keepBest` in `js/store.js`, also for rounds in `saveRound`). When everything was skipped, the last page says so and does not call the questions "hard".
- **A skipped word is not learned.** In the word sets a skipped word became a card that is due in two days. Now only words that were answered become cards; what was a card before stays as it is.
- **40 new reading questions** (`data/reading-10.json`, 16 at A2, 24 at B1, texts as long as in the exam). Made with `python3 tools/reading9.py 10`. A made-up learner played 130 days of the plan: new reading questions were the first thing to run out. 120 new words have a meaning and a sound line.
- **"bon" and "bonne" look different.** The n of a nose sound is a small raised n now, everywhere the line "how to say it" stands (`nosed` in `js/say.js`; the line in Devanagari says which n it is). The first four screens with such an n explain it in one line.
- "l'est" (the east) says "lehst". "Le personnel" is out of the false friends, because it can mean "personal", too; "un médecin" is in.
- "Change it" beside the study time opens the setting itself (`#/settings/time`).
- The Feed no longer fails when a card is tapped before it has come to rest.
- Tests: `nose.mjs`; `back.mjs` knows that an older result stays; `skip_practice.mjs` skips everything twice, the second time over a good result; `tools/tests/taps.mjs` is an impatient learner who taps at random (about 1,300 taps in 45 seconds; 27,000 so far).

## v5.101.0 (2026-12-25): one clear next in the lessons, a way back on every screen
- **One clear "next" in every step of the course.** Under the header there was a second line, "Step back / Step 16 of 32 / Next step", so a lesson had two kinds of next. It is now one small thing in the header, in the place of the flame: ‹ 16 of 32 ›. The arrows go to the step before and after at any time, finished or not, and the number opens the list of this part, to jump anywhere. On a computer the words "Step back" and "Next step" stand beside the arrows. A cross closes the step. The page has 44 px more room.
- **A way back on every screen of a lesson.** Before, a question had only Skip. Now Back stands beside it, or as ‹ in the row at the bottom, in the lessons, the everyday lessons, "build sentences", grammar, listening step by step, the first exam questions, reading step by step, scenes, asking, stories, sound pairs and dictation (`onBack()` in `js/ui.js`). The first answer to a question is the one that counts; a question that was passed and is answered after going back counts as answered.
- **Home:** the first card is always the next new lesson. After the first stop of the day all three cards were repetition, and the lesson stood only in the list.
- **Pictures of words:** the name stands under the picture and no longer covers it ("soixante-neuf" lay over the 69). Everywhere: end of a lesson, Progress, Dictionary, All words.
- The first page of a step (few words, one button): the picture takes the room that was empty.
- One small arrow for everything that opens, not the triangle of the browser. The columns on Progress grow when you scroll to them, and a day without study has a low mark.
- Tests: new `back.mjs` and `back_steps.mjs` (every screen, back and on again), more in `looks.mjs`; `course.mjs` knows the new place of the arrows.

## v5.100.0 (2026-12-25): words you almost know, and right sound lines
- **New: "Words you almost know"** (`#/almost`, `js/almost.js`, `data/v2/almost.json`, made by `tools/build_almost.py` from `tools/almost-src.txt`). Ten short lessons: words that English took from French or that look alike (-tion, -té, -ment, the "s" that went away: hôpital, forêt; and the false friends). Each has eight words with both voices, then nine questions: hear a word, meet a new one in a sentence, choose its meaning. They are stops of the beginner course (one after each of z15, z18, z20, z24, z27, z28, z31, z33, z37, z39), come into the plan of the day later, and stand under "Reading, step by step", "Learn new words" and in the search. Why: lessons and cards teach 93 of 100 words of our practice exams; about half of the rest look like English, and nothing taught how to use that.
- **Sound lines: the cut between syllables.** "panier" was written "pahn-YAY", which reads as a nasal "an" in this app; now "pah-NYAY". The same for "emploi" (ahn-PLWAH, was ahnpl-WAH), "expérience", "dernier", "ingénieur": about 700 lines in `phon.json`, `dict.json`, `verb-lines.json` and `exam-words.json`. The rule is in `tools/phon.py` (`english`). Letters and Devanagari are the same as before, only the hyphen moved.
- **Sound lines: wrong sounds.** The 2,500 words whose line came from spelling rules (not from the sound engine) were read one by one. 60 were wrong: récemment, évidemment (-ah-MAHN), paysage, emmène, foot, zoo, album, alcool, clown, porc, sculpture, vingt-huit, tournevis, pizza. They are in `RIGHT` in `tools/phon.py`. About 730 words of the newer texts had no line at all and have one now.
- No question, text, clip or saved progress was changed. New test `almost.mjs`.

## v5.99.0 (2026-12-25): pictures that stand somewhere, and Home, Tests and Progress laid out new
- **Pictures stand somewhere now.** Behind nearly every thing there were the same three round shapes, and side by side that looked like a template. `js/art-sets.js` has eight places (a room, a tiled wall, stripes, light through a window, an arch, hills, snow, a round light), each with a floor and a shadow. The name of the thing decides which one it gets, so it is always the same. What belongs outside stands outside.
- **A grammar word stands where words stand in a city:** on a street sign, a blackboard, a string of flags, a cinema, the front of a bus, or somebody says it. Before, it was always the same white tile. `wordPlace()` chooses.
- Listening and talking: the people stand at a table with light behind them, bigger than before and not in circles.
- **Home:** up to three things to do lie side by side and are swiped like the pictures of a post; dots, arrow keys and the picture that moves a little slower than its card. Each card says where it belongs. Before, "Words to review" stood under "About me, Stop 25 of 32". The list below goes on after them.
- **Tests:** on top the exam as one line, each part as long as it takes, with your level when there is one. Then the five tests in a row that slides, then "Practise one part" with four buttons. It was about 20 rows of the same weight. Every link of before is on the page, and two more: "Listening, step by step" and "The first questions of the exam".
- **Progress:** the study time of the last 14 days as columns with the average, the long explanation behind "How far is that?", and the newest words in one row that slides (it was six rows of tiles).
- New test `looks.mjs` (cards, tests, columns), more in `pictures.mjs`. `ofall` is a new name in `classes.mjs`.

## v5.98.0 (2026-12-25): longer sounds, and the last quick sentences
- 167 more sentences of the man and 111 of the woman at a calm pace; each one was also checked for swallowed sounds with `tools/voices/clearer.py`.
- Longer single sounds: woman é, u, ku, ache, erre (0.7 to 1.5 s); man é, è, u, on, erre (0.7 to 1.4 s). All are heard exactly right by `heard()`.
- Still short or missing as a long sound: woman in, an, on, è, oi, o; man ou, i, ku; both eu. The short clip, the real person or the other voice plays there.
- `voices.json` may point to `../exam/`: these files are shared, so the packing tools never delete them.
- Checked by computer only. No French person has listened.

## v5.97.0 (2026-12-25): a day as long as the learner wants, from the first week on
Found on a walk through day 1, 7, 30 and 45 of the way (a made-up learner played 45 days of the plan).
- **The beginner course follows "Time for French each day", too.** It ended every day after 3 stops, about 20 minutes, also with 2 hours chosen, so the course took more than six weeks. Now a stop counts as ten minutes: 30 minutes are 3 stops, 1 hour 6, 2 hours 12 (`goal()` in `js/road.js`). Three stops still keep the row of days (`DAY`). Home says how the day is set and where to change it.
- **Once a day a lesson from before comes back for the ears only** ("Listen without looking"), the oldest one first, when the day has an hour or more. It counts as a stop. Its last page, and the last page of the word cards, lead on along the path now.
- **A new part says what is different.** For three days after the beginner course, and after the first practice, a short note on the home screen (`newPart`).
- **Weekends.** The full training had a full mock test every weekend from its first week on. There are five, so they were used up before they could help. Someone who started from zero gets one every fourth weekend now, after twelve weeks every second one; the other weekends are study days with one short task against the clock. Whoever chose the full plan from the start keeps one every weekend. Every test opens at any time, as before.
- **Grammar in the plan** starts with what the beginner course has not taught (17 lessons such as "A masculine noun: un" come last now, as a review: `TAUGHT` in `js/grammar.js`; the list keeps its order), and with two hours a day there is one every day. The past tense comes about three weeks after the course instead of three months.
- In the plan "Step by step" is called "Listening" or "Reading" now, because both stood there with the same name.
- **Sync:** when the connection is bad, the browser may answer with what it remembers of the account, and that may be old. Such an answer is not used any more (`fromCache` in `once()`). Thank you, Project: without the check an old answer could write over newer progress in the account; the test shows it.
- New test `pace.mjs`; `sync.mjs` has the old answer. No lesson, text, question or saved progress was changed.

## v5.96.0 (2026-12-25): low lines are easier to tap
- "Tip", "Model text", "Model answer", "What does it mean?", the templates for writing and the small links under an explanation were 22 to 35 px high, too low for a finger. The area to tap is 44 px or a little less now; the look is the same, only the templates stand a little further apart.
- Test: `tools/tests/readable.py` opens about 120 kinds of pages on the smallest iPhone and in evening mode, also with an answer on the screen. It looks for pale text, tiny text, cut words, pages that slide sideways, and buttons that are too small or have no name. Apart from the low lines it found nothing to repair.

## v5.95.0 (2026-12-25): own voices for word cards and themes
- About 1,500 new clips, woman and man: the exam word cards, "Words by theme", the words of "Listening, step by step" and the questions and answers of "Talk about yourself". The example sentences of the word cards still use the device voice where no other text has them.
- About 140 clips were left out: short words of the woman sometimes began with an extra sound ("p-allumer"), because the voice was still finishing its example text. `sounds_check.py` finds this now (`extra()`), the recorder checks it while recording, and short lines are spoken as whole sentences. The words are being made again; until then the other person says them where that clip is good.
- `exam-refuse.txt` now holds `key:take`, because the file name of the same take can differ between computers. `exam-collect.txt` needs only the new run.
- Still to make: the 960 words (running), their example sentences, "Give your opinion", the words before the long texts, mock test 5.

## v5.94.0 (2026-12-25): the right answer is never behind the bar
- On small phones the bar that comes after an answer could cover the right answer, for example with sound pairs, word sets, themes, "Talk about yourself" and "Give your opinion". Now the page moves up just enough, on every page. One place does it (`MutationObserver` in `js/ui.js`), so new pages need nothing. The room under the page follows the height of the bar (`--fbar-h`).
- Verbs and the gap questions of the word sets: the button "Listen", which only comes after the answer, stands under the choices now, so the choices don't jump by 60 px any more.
- Test: `tools/tests/bar.py` answers wrongly on 18 kinds of pages at two phone sizes and measures.

## v5.93.0 (2026-12-25): every practice question can be skipped too
- The quiet **"Skip"** of 5.91.0 is now on the practice pages as well: grammar, verbs, repair, join, word sets, themes, sentence building, the drills, sound pairs, typing, listening and reading step by step, first listening, long texts, long recordings, stories, scenes, asking, the first questions of the speaking and writing lessons, the French of the exam screen, and the single listening and reading questions.
- What you skip gets no mark, goes to no list of mistakes and is not asked again in that round. The last page says how many ("3 skipped"). A single listening or reading question that was skipped does not come back while the page is open and others are left.
- There is no such button in the mock test, and none in "Like in the exam". The short timed test keeps the one it had.
- For new pages: put `SKIP` from `js/ui.js` under the question, call `onSkip(f)` after `render()`, and give `skipped` to `fin()`. It disappears by itself when the answer bar comes.
- Test: `skip_practice.mjs` skips every question on one page of each kind.

## v5.92.0 (2026-12-25): four small repairs for people with two devices
- **A new device no longer resets speed, voice and look.** When a lesson was done there before signing in, its untouched standard settings won on every device. Now each setting is joined by itself (`joinSettings` in `js/store.js`): the one somebody chose last wins (`state.setAt`), and a chosen one always wins over a standard one that nobody touched.
- **A word taken out of "My words" goes away on every device.** It leaves a note (`state.gone`), so another device can't bring it back. Saved again later, it stays. When it is not clear which came first, the word stays. A device with an older version can write the word back into the account; the newer one takes it out again until that device has its update.
- The list of safety copies shows the date and the number of lessons on two lines, and the arrow beside "Safety copies" points down while the list is closed.
- Tests: `sync.mjs` has both cases with made-up devices; `node tools/tests/fast/sync.mjs FOLDER` adds a device with a real older version. The real account was not touched.

## v5.91.0 (2026-12-25): every question of a lesson can be skipped
- The owner: "do not lock anything. I should be able to go forward or back." The steps of the course had it since 5.87.0, but inside a lesson a question still wanted an answer. Now every question of the beginner and everyday lessons has a quiet **"Skip"**: choosing, typing, putting words in order, and working out a word from its pieces.
- What you skip is not marked, does not come back and goes to no list of mistakes. The last page says how many there were ("5 skipped"), also when the lesson was left halfway.
- Tests: `skip.mjs` passes every question of all lessons; `update_real.py` and `stuck_real.py` try an update and a broken version in a real browser.

## v5.90.0 (2026-12-25): progress syncs by itself
- The owner: "I don't have to press sync every time." Signed in, the app now syncs without a button: a moment after a change (at most every 15 seconds while you work), when you leave the app, when you come back to it, when the internet is back, and every five minutes while it is open. "Sync now" is still there.
- **A device with old progress can't write over newer progress any more.** Until now a change was sent without looking at what the account had. Now every sync reads the account first, joins both, and writes only when the account lacks something. Progress in the account that can't be read is never written over.
- What comes from another device goes into the app only on a main page, never into an open lesson, a test or a text. The voice and the look chosen on the other device come with it.
- The Profile page says it plainly: signed out means that the progress is only on this device, and that it takes one sign-in on each device.
- Repaired: since 5.87.0 the big letters on the alphabet page were small, and lines that should stay under the header did not, because a height and the font of the titles had the same name in the styles. `course.mjs` finds this kind of clash now.
- Test `sync.mjs`: made-up devices with a made-up account, one old, one offline, one in the middle of a lesson, a server that is down, an account that can't be read. The real account was not touched.

## v5.89.0 (2026-12-25): own voices for the story, talks and long recordings
- Our own clips now play in 493 of 500 listening questions (463 before), 47 of the 50 conversations and texts of the everyday lessons, 10 of 12 story chapters, 19 of 24 talks and 14 of 20 long recordings. What is left has a line that did not pass the check; it stays with the device voice as a whole, so a voice never changes in the middle.
- About 200 more words and sentences of the everyday lessons, woman and man.
- New check `tools/voices/sounds_check.py`: writes down the single sounds of every clip and shows where three or more in a row are missing or different. 27 single words were unclear or began with an extra sound; they are out (`exam-refuse.txt`) and are made again.
- `exam_clips.py`: the recogniser's short forms (M., Dr, cm, km) count as right; the man hears a slowed copy of himself first, so he speaks calmly (from `calm.py`); "algorithme" and "Groulx" are written so that they are not read as English.
- "Mock test 5", the exam word cards, themes, "Give your opinion" and the 960 words still use the device voice.

## v5.88.0 (2026-12-25): the steps of the course look right again
- 5.87.0 was live for about four minutes with a broken layout on every step of the course: the page and the new line had the same class name. Repaired, and `course.mjs` now looks for a page class that has a layout of its own.

## v5.87.0 (2026-12-25): forward and back on every step of the course
- The owner was stuck on the alphabet (step 6 of the first part): the page counted only the game "Find it", nothing said so, and there was no button to go on.
- **Every step of the course now has a line under the header: "Step back", "Step 6 of 11", "Next step"**, from its first second, finished or not. Nothing is locked. A step you go past stays open and is not counted as done; the path then suggests the one after it, and going back makes it suggest the earlier one again (`state.skips`, also in backups and sync).
- The alphabet page says what to do, has "Next step" at its end and after the game.
- After a finished step, "Next" leads to the step behind it, not past the last one you ever did.
- New test `course.mjs`: walks through all 138 steps, 12 kinds, with "Next step", and back through all of them.

## v5.86.0 (2026-12-25): 32 reading questions as long as in the exam
- The 224 reading questions had about 36 words at B1, but a B1 text of the exam has about 100. Between them and the 24 long texts there was nothing. Now there are **32 more, 4 at A2, 20 at B1 and 8 at B2**, with 50 to 135 words: letters, rules, ads, news and stories from life in Canada (a lease, a laundry room, winter driving, a carpool, a daycare). Every one has its English, the proof in the text and a reason for each answer; the right answer is the longest in 7 of 32. 73 forms added to the dictionary, so every word shows its meaning. Built by `tools/reading9.py`, which also checks the length.
- **Works without a mouse and for weak eyes**: a new test (`a11y.mjs`) opens 134 pages and looks for fields without a name, buttons inside buttons, things that only a finger can reach, and colours that are too pale, light and dark. One thing found and repaired: the hidden words of a listening question open with the keyboard too.

## v5.85.0 (2026-12-25): a short Profile page, and a checklist that fits the topic
- **Profile is a short list now**: account, learning, sound, light or dark, speech checker, backup, keys. Each line says how it is set ("The woman speaks, speed 0.8×") and opens in place. Nothing was taken out. A device that can't use the speech checker shows no empty box any more. Test: `panes.mjs`.
- **The self-check under a writing topic fits the topic**: "Bonjour Madame" and "Cordialement" for a landlord, "Salut" and "À bientôt" for a friend, no greeting for an ad, and whether it has to be tu or vous, with the reason. Checked against both examples of all 26 short messages (`write.mjs`). The ready phrases that fit stand first.

## v5.84.0 (2026-12-25): the tips of the lessons can be heard
- 57 tips of the beginner and everyday lessons name French words that could only be read ("The last consonant is usually silent: Paris"). Now these words stand under the tip with their meaning and their sound lines, and a tap says them, 91 in all, with the speed slider. Only words that both voices have recorded already.

## v5.83.0 (2026-12-25): beginnings that fit every writing topic
- The 82 writing topics stand in 17 groups now, and each group gives three **beginnings** that the learner finishes ("Je vous écris pour …", "D'après mon expérience, …") instead of whole sentences. Every beginning was held against every topic of its group: inviting one friend and inviting several people are two groups (tu, vous), a complaint has its own, and so have advice and thanks.
- One English line in a simple example corrected ("Learning a language online").

## v5.82.0 (2026-12-25): a safety copy of the progress, every day
- **Safety copies.** Once a day, at the first start and before anything changes, the app puts a copy of the progress into a second box of the browser (IndexedDB), and keeps the last seven days with work in them. Settings, Backup, "Safety copies on this device" lists them; "Bring back" joins the old day with what is there now, so it only adds. Nothing leaves the device.
- If the progress is gone or cannot be read, the first screen says so and offers the newest copy with one tap. What could not be read is put aside, never overwritten (before, a new empty progress took its place).
- The app asks the browser to keep its data for good (`navigator.storage.persist`). Safari grants that to an app on the Home Screen. In Safari itself, on an iPhone or iPad, the settings say that the app belongs on the Home Screen, because Safari can clear what a website saved after 7 days without a visit.
- The topics of writing task 3 are called themes, and "Fewer flights" has a plane.
- Test: `copies.mjs`.

## v5.81.0 (2026-12-25): 22 new writing topics, and a way out when the app cannot open
- **22 new writing topics**, so 82 now (26, 26 and 30): the themes that candidates report for December 2026 and that the app did not have, for example a sports partner, renting through an agency, a day of cleaning, an older neighbour, a doctor on a screen, success without a diploma, paper newspapers, children and television, plastic, the climate, nuclear power. Written for this app, never copied: each with a plan, a simple example with its English and a richer one. They are in "Write it back" too.
- **The topics stand in groups.** 82 topics are only 14 kinds of text (invite, book or ask, say there is a problem, tell what happened, nature and energy ...). Each group says what such a text needs and gives three sentences for it; on the page of a topic the plus puts one into the text (`js/topickinds.js`).
- **When the app cannot open**, it no longer stays on "Opening your lessons": a plain line says that the progress is safe, and a button gets the newest version (or loads all files again when there is no newer one). A repair that is already published starts by itself. When only one page has a fault, that page says so and everything else works. Saved progress and the saved voices are never touched.
- "What NCLC 5 means" promises nothing any more when all is ticked: it leads to a mock test.
- "Write it back": a green tick only when most of the words are there.
- After a text for task 3, more ways to give an opinion count ("pour ma part", "à mon sens", "d'après moi" ...).
- 119 more words show their meaning when you tap them, so every French word of the writing topics and examples has one.
- Tests: `stuck.mjs` (faults made on purpose), and more in `write.mjs`, `writeback.mjs`, `ownwords.mjs`, `cando.mjs`.

## v5.80.0 (2026-12-25): what NCLC 5 means
- **New page "What NCLC 5 means"** (`#/cando`, from the exam page, Progress and the search): 16 things a person can do at level 5 and 16 at level 7, four for each part of the exam, in plain words, each with a French sentence of that level, its English and the page to practise it. The learner can tick what already works; the ticks are no score and change nothing else. Beside each part stands the number the TCF Canada asks for. Written in our own words after the overview of the Canadian levels by the Centre for Canadian Language Benchmarks.
- "Write it back" says when a sentence comes once more.
- Tests: `cando.mjs`; `veteran.mjs` opens every page as a learner who has done everything, today or last week, and the home screen on each day of the week.

## v5.79.0 (2026-12-25): every text stays, and texts to write back
- **The app kept only your newest 60 texts and showed the last five of each task.** Now every text stays, and "My texts" (Library, and under your saved texts) shows all of them by month, each with its typical mistakes, a button to copy it and the way back to its topic. A browser gives an app about 5 MB; the progress needs less than 1, so a few thousand texts fit. If something does not fit, a line on every page says so, nothing is deleted, and the draft stays. (Texts beyond 60 that an older version already dropped cannot come back.)
- Restoring a backup no longer drops the texts written on this device, and a backup also holds what you have only begun. Two devices keep the texts of both. The account takes 1 MB: above that the oldest texts stay on the device, and Settings says how many.
- The results of short practice were cut at 300, which would have taken the green marks from talks and question sets. Now 2,000 stay, and of the older ones the last of each set.
- **The home screen of the exam plan could not open any more after your first finished role-play** (since 5.51.0). Repaired. A new test looks for this kind of fault, a name used but not imported, in the whole app.
- **Type what you hear:** "bon journée" counted as heard right for "bonne journée". Now both sound lines must agree, the English one and the Devanagari one. That separates about 40 pairs (don and donne, son and sonne, patron and patronne), and also de and deux, je and jeu, que and queue, and in Canada pâte and patte, fête and faite. 1,500 pairs that count as the same were compared with a French dictionary of sounds.
- **New: "Write it back"** (`#/writeback`), 60 short texts. You read four to eight sentences with their English, then only the English stays and you write the French. The example is shown beside yours, with the words that differ marked. Nothing is called wrong, because there are other right ways; only sure mistakes are named. Sentences that were far off come once more. On Tuesday and Thursday it stands in the plan in the place of "Better sentences", so the day gets no longer.
- One question in "Better sentences" ticked off the text of the day. It no longer does.
- "Les magasins ferment" is written with the sound of the verb now.
- Tests: `mytexts.mjs`, `writeback.mjs`, `names.mjs`, and more pairs in `fair.mjs`.

## v5.78.0 (2026-12-25): the longer sound wins
Vowel chart and tricky-letters drill: the list of clips passed over (`SKIP` in `js/charts.js`) follows the new single sounds of 5.77.0. The woman's ou, i and u and the man's o, J and é are the long clips; seven of the woman's clips are no longer than the real person, so the real person says those.

## v5.77.0 (2026-12-25): the single sounds, checked sound by sound
- New check, `heard()` in `tools/voices/clearer.py`: it writes down the single sounds of a clip without guessing the word. With it every single sound was checked again. It found clips that other checks had passed: the man's short "ou" was o, his "o" was empty, the woman's "hein" ended in m, both long "ku" were ki and ke. All of them are replaced or out.
- New long sounds: woman ou, i, u, o, on, è, oi, ache, erre; man o, on, hein, è, gé, ji, erre. Every `~~` clip now gives the right sound in this check. Lesson 1: the woman's "an" is said by the man until she has a clear one.
- Words that had no clip or a poor one: peu, eau (both), es, est, œufs (woman), tu (man).
- 33 of the slower sentences swallowed a sound (Duet found the first six, thank you): their old, quicker clip is back. They are spoken again next.
- Checked by computer only. No French person has listened.

## v5.76.0 (2026-12-25): right answers count, wrong ones don't
Repairs from the check of 5.75.0:
- **Words put in order:** a time moves only as one piece. "samedi Nous travaillons le" counted as right, now only "le samedi Nous travaillons" does. Nothing moves into another part of the sentence any more, and a sentence of two stays as it is.
- **Role-plays:** "Merci, bonne journée" and "Je ne comprends pas" are no questions. Hello and thank you get "Autre chose ?", "Je ne comprends pas" plays the last line again, slower, and "Au revoir" ends the questions. Key words no longer count inside other words ("cher" in "je cherche", "ou" in "oui", "jeu" in "jeudi"). **When the app is not sure it asks "Did you mean this?"** and answers after "Yes, that". Of 955 sentences that ask for something else, 101 got a wrong answer before; now 7 do, and those answers fit.
- "C'est combien ?" was not understood in six talks. Now it is, in every talk with a price.
- **Typical mistakes in your text:** "Je veux à boire" and seven more right sentences are left alone. 1,513 right sentences pass, 38 of 38 and 72 of 80 real mistakes on the checker's lists are found.

Found on the way, in the same spirit:
- **Type what you hear:** what sounds the same counts ("la mère" for "la mer", "elles parlent" for "elle parle", "30" for "trente"), and the bar shows how this one is written. "soeur" is right for "sœur", "weekend" for "week-end".
- **Linking words:** two words that both fit the gap (donc and alors, car and parce que) no longer stand in one question. The same for two words with one meaning in "Listen and answer".
- Numbers by ear: "7 h 5" and "12.5" count. Typical mistakes: "je vois ma tante", "postulé pour" and "En réalité" are right too.
- É and À stand among the French letters above your texts. The cup in the picture of "une étagère" stands on a shelf.

## v5.75.0 (2026-12-25): the role-plays understand more of your questions
- **I asked 463 good questions in the 24 role-plays in other words than ours, and 47 were not understood** ("Vous avez du yoga ?", "C'est loin d'ici ?", "Je dois apporter un lunch ?", "Il est comment ?"). All of them are understood now. The list is a test: `tools/tests/fast/asked.txt`.
- **Typical mistakes in your text:** the checker's last 22 right sentences that were marked ("Je regarde à la télé tous les matchs", "Écris-moi si tu serais libre") are left alone now. 1,284 right sentences pass.
- New sure rules: "je aime" (j'aime), "parce que il" (parce qu'il), "si il" (s'il), "je veux travaille" (travailler), "je viens de Népal" (du Népal), "est a la maison" (à), "quelqu'un ont" (a), "je parle plus bien" (mieux). On the checker's list of 80 real mistakes 72 are found, before it was 61.

## v5.74.0 (2026-12-25): writing French on a phone, and more than one right order
- **An iPhone with an English keyboard "corrected" French words while you typed.** Autocorrect was off in the mock tests and in two practices only. Now it is off in every field where French is written.
- **French letters above every text.** é è ê à ç ô î ù œ (and « » in long texts) are one tap away on the writing pages, in the step-by-step texts and in the verb practice, as they were in the mock tests. The letter goes in at the cursor and the keyboard stays open.
- **Words put in order:** "demain je ne travaille pas" now counts as right, as "je ne travaille pas demain" does. A time, "ici" or "s'il vous plaît" may stand at the start, at the end or between two parts. The bar then says "Right. The usual order:". Everything else keeps one order (607 sentences tested).
- Tests: `fields.mjs`, `order.mjs`.

## v5.73.0 (2026-12-25): small updates, and your own answers for task 1
- **An update loads only the files that have changed.** Until now every update loaded all 168 files again, about 3 MB. `tools/stamp.py` writes `data/files.json` with a fingerprint of each file, and `sw.js` takes a file with the same fingerprint from the copy it already has. `js/app.js` is always loaded. If the list is missing or belongs to another version, everything is loaded as before. A file that the server sends in an old copy is not trusted: the next update loads it again. Test: `tools/tests/fast/update.mjs` runs the real `sw.js` with a pretend network. The first update after this one still loads everything, the next ones are small.
- Speaking questions, part 1 (About you): the button under each question leads to its own topic of "Talk about yourself", and when you have built that answer it says "Read your own answer again".
- "One minute of talking": when the question of the day is one of the 75 opinion questions, "One possible answer" waits under it.

## v5.72.0 (2026-12-25): the check of your own texts marks no right French any more
- "Typical mistakes in your text" looked for patterns that are wrong in most cases, and marked some right sentences too. A list of 273 hard right sentences from the checker had 63 marks. Now it has 2, and those two are real mistakes.
- What changed: where a rule can't be sure, it marks nothing. For example "a" after a verb becomes "à" only when a place, a time or an act follows and no "où, qui, que" stands before; "pour trois mois" is left alone, because it can be a plan; "il est mon voisin" and "un délicieux repas" are left alone; "un" and "pas un" have fewer nouns; "elle est fort sympathique", "il a parti son commerce" (Québec) and "j'en ai assez du bruit" are right.
- Still found and repaired: 163 of the 180 wrong sentences of the lessons (before: 167). 7,146 French texts of the app: none is marked.
- The lesson "It's a good film: c'est" teaches un, une and des only: three of its sentences are new.
- New test list: `tools/tests/fast/right-french.txt` (525 sentences). A sentence that is marked by mistake goes in there first, then the rule is repaired.

## v5.71.0 (2026-12-25): the man speaks slower
- 569 sentences of the man and 152 of the woman were spoken again at a calmer pace. Middle speed of the man's sentences: 22 letters a second before, 16 now, the same as the woman. Nothing is stretched: the model hears a slowed copy of the speaker first and follows that pace (`tools/voices/calm.py`, `pack_calm.py`).
- Most of the 39 clips that a speech recogniser had heard wrong are among them. Kept as they were, because the old clip was right after all or the new take was not better: woman "ça va ?", "Elle a la grippe.", "la carte d'assurance maladie"; man "Et l'électricité ?", "Mon sac est lourd.", "Voulez-vous votre reçu ?", "avoir mal à", "Mes parents habitent à".
- A new take went in only when the right words were heard, the single sounds were about as good as before, and noise and pitch were normal. About 110 of the man's sentences are still quick (69 over 20 letters a second).
- Checked by computer only. No French person has listened.

## v5.70.0 (2026-12-25): possible answers after the mock tests
- After a mock test, each of the three writing and three speaking tasks has "One possible answer": 30 of them for the five tests, in easy French, with the length that the task asks for. The English is one tap away, and the spoken ones can be heard. "Test with the clock" has them too: the eight role-plays (nine or ten questions each), your opinion and "talk about yourself".
- Written task 3 keeps to the exam's shape: 40 to 60 words on the two opinions, then 80 to 120 words of your own. `tools/build_answers.py` counts them, and `ownwords.mjs` checks them with the same rules as the learner's texts.
- "un tapis" shows a rug and "une armoire" a cupboard (they showed a sofa and a shelf). Two wide buttons no longer touch each other.

## v5.69.0 (2026-12-25): a possible answer for every opinion question
- Speaking questions, part 3 (Opinion): under each of the 75 questions waits "One possible answer". It opens on a tap, after your own try: your opinion, two reasons, the other side, the end, about 60 easy words. The English is one more tap away, "Listen" reads it line by line, and every word can be tapped. The question of the week (Weekly recording) has one too.
- Tap a word: 632 forms had no meaning ("mangez", "montagnes", "blanches"). Now every French word in the lessons, texts and questions has one.
- Path: stops that stand next to each other no longer show the same picture (four clocks in a row, for example), and the three alphabet lessons show their own letters.
- Library, Write: the number of lessons counts the new ones too. Four example sentences of the 960 words are better.
- New: `tools/answers-src.txt`, `tools/build_answers.py`, `data/v2/answers.json`, `tools/tests/fast/answers.mjs`.

## v5.68.0 (2026-12-25): small repairs
- "Better sentences" and the answers of "Typical mistakes": the small lines stand on lines of their own ("Two sentences" had stuck to the sentence).
- The old letters (Atkinson Hyperlegible) are not loaded any more: every page uses Figtree. Each update is 53 KB smaller.

## v5.67.0 (2026-12-25): better sentences
- **"Better sentences"** (`#/join`, lessons `#/join/jn01` to `jn20` and `#/join/sy01` to `sy10`, `#/join/mix`). Part 1 joins two short sentences into one, each lesson with one linking word (mais, parce que, qui, où, même si, dont, en + -ant and so on). Part 2 says one idea in other words, because the exam wants the two documents of writing task 3 reworded and does not count copied sentences. A lesson shows one example and the reason, then asks five short questions: choose the word, put the pieces in order, find the right one, write it. Joining sentences like this is a well-studied way to better writing (LINCS, the adult education service of the US Department of Education). Source `tools/join-src.txt`, builder `tools/build_join.py`, test `join.mjs`. Progress in `state.zero`.
- What you write yourself counts when nearly every word is there and the linking word too; the page then says "Nearly the same as yours" and shows the difference.
- After a text of short sentences with hardly a linking word, a tip leads to the lessons. In the plan of the day: one lesson on weekdays, six minutes.
- The line that says how a sentence sounds left numbers out ("J'ai 30 ans" was "zhay ahn"). Now it reads them, times, dollars and percent too.
- "Typical mistakes": more air over "In your own texts".

## v5.66.0 (2026-12-25): typical mistakes
- **"Typical mistakes"** (`#/repair`, lessons `#/repair/tm01` to `tm30`, `#/repair/mix`): the 30 things that teachers of English speakers correct most ("je suis 30 ans", "je visite mes amis", "si j'aurais"). A lesson shows the mistake beside the right sentence, says why (and what Nepali does), then asks six short questions: which one is right, is this right, tap the mistake, write it right. One sentence of the six is always right as it stands, so you also learn where the mistake is none. The mixed round takes ten sentences from what you did. Source `tools/repair-src.txt`, builder `tools/build_repair.py`. Progress in `state.zero.tm01` to `tm30`.
- **After each text** a box names the typical mistakes in it, with the repair and the lesson for each. This runs on the device, without the internet (`js/typical.js`, used by `ownMistakes` in `js/marking.js`, so "Check my text" shows them too). It finds 167 of 180 wrong sentences and marks none of the 7,146 right French texts of the app (`tools/tests/fast/typical.mjs`). It is not a full check: a text without this box can still have mistakes.
- What stands in your last twelve texts comes first in the list and in the plan of the day (one lesson a day, five minutes).
- The choice of mistakes follows Queen's University, Alliance Française Ottawa, Berlitz (TEF Canada) and a study of beginners' sentences. The sentences are ours; no French teacher has read them yet.
- Feed in the dark look: the Nepali meaning was too pale on the coloured cards.

## v5.65.0 (2026-12-25): small repairs after a walk through the practice screens
- **Feed:** a question showed its picture after a moment, and the picture is the answer. Now it comes when you have answered (or in "Hands-free", together with the answer). A tap beside the answers only plays the word again. `tools/tests/fast/feed.mjs`.
- **Words you saved by tapping** ("chien") had no picture and no Nepali meaning. They borrow both from the card of the same thing ("un chien") when both mean the same in English; "une livre" (a pound) does not get the book. What is saved stays as it was. A word saved in the dictionary shows its own Nepali once (`twin`, `myWordList` in `js/tap.js`).
- Tricky letters: the button "Woman" was white on white when chosen. "Words you miss" and "Try saying it": the picture touched the question. Dictation: the accent keys touched the text field. "Practise with the clock": a writing task starts with the picture of its topic instead of an empty space. Writing page: the tip in "The exam's rules" stood too far to the right, and "Save this text" touched the next heading. The pictures over "Alphabet and sounds" and "Daily life" were cut at the top. `write.mjs` failed now and then (a no-break space before "?"); it is steady now.

## v5.64.0 (2026-12-25): "Build sentences" repaired, and the exam's writing rules after each text
- **"Build sentences" was covered by one green piece** on every phone since 5.29.0: the class `fx` meant "first piece" and, in the new look, "layer over the whole screen". The piece has a name of its own now. The small face in the guesses of the first lessons was a dot for the same kind of reason, and a guess no longer jumps up when you answer. `tools/tests/fast/classes.mjs` watches such names from now on.
- After each text the app shows "The exam's rules" (`js/ownwords.js`): is the length right, are eight or more words in a row taken from the task (or nine from the example), are tu and vous mixed, is there a greeting and a goodbye in task 1, both sides and an opinion in task 3. The exam makers' handbook says that such things can put the whole writing part below A1. It stands on the writing page after saving, in "Write step by step", in the timed task and in the mock test. While you write, a note only appears for copied words. Everything happens on the device; nothing is marked with points.
- None of the 120 examples breaks a rule (`tools/tests/fast/ownwords.mjs`). One simple example (t3-9) had ten words from its task and was changed: "Pour certains magasins, c'est trop difficile de fermer le vendredi." It is only read, so no clip is lost.
- The words on a green answer turn white at once.

## v5.63.0 (2026-12-25): the French of the exam
- In the exam every instruction is in French, and nothing in the app taught that French. "The French of the exam" (`#/examfr`, lessons `#/examfr/xf1` to `xf4`) has four short lessons: on the screen and in the room, what the question asks, the writing tasks, what the examiner says. Each one shows ten lines with sound, English and Nepali, asks four questions about them, and does that twice. The questions show an instruction in French and ask what you have to do.
- The French is ours, written after the kinds of instructions in the exam makers' handbook of September 2026; nothing is copied from their tests. Source `tools/examfr-src.txt`, builder `tools/build_examfr.py`.
- A line to it stands on the exam page, in "Reading, step by step" and on the writing page. In the plan of the day a lesson comes after every third reading step until all four are done. Progress is in `state.zero.xf1` to `xf4`, like every other lesson.
- Mock test, listening: while a recording plays you now see the people who speak and a bar for each sentence, like in the listening practice, instead of a dark box with the word "Listen". Nothing else about the test changed.
- The green or red bar under a question is now one function, `answerBar` in `js/ui.js`, used by this page and by "The first listening questions".

## v5.62.0 (2026-12-25): a mock test starts like the exam
- The first four listening questions of a new mock test are now the kind whose answers are only heard: two pictures, two spoken questions, taken by chance from "The first listening questions". You can pick a letter while you listen, and then have 8 seconds. `m.first` in `state.mocks` keeps which ones they are ("fe03-1:2031w" = set, question, order of the sentences, voice), so they come back after a break and in the review, with picture, all sentences, sound and reason. The next test takes others.
- A test begun or finished before this version keeps its own first four questions. Nothing is gone: those 20 questions (four from each of the five tests) are now in "Listening questions", level A1.
- For the browser tests: `plain_mock(p)` in `tools/tests/common.py` takes the four questions out of a new test, and `mock.py` and `exam.py` use it, because they look at the recordings of `mock-1.json`. Not run in a real browser yet; the same is tested in `tools/tests/fast/mocktest.mjs`.
- "The first listening questions": after an answer the page moves so that all four sentences stand over the bar. 33 words had no sound line in English style (comprimé, cherchez, montez ...), also in stories, grammar and talks; they have one now.

## v5.61.0 (2026-12-25): the first listening questions of the exam
- The exam makers' handbook ("Manuel du candidat", version Q, September 2026) shows that the listening part starts with two kinds of questions whose answers are only heard: a picture with four spoken sentences, and a spoken question with four spoken answers. The app had neither, because all its listening questions have written answers.
- **`#/firstear`** (`js/firstear.js`): 12 sets of eight. First the sentences with sound and meaning, then four pictures, then the questions, then four of them to answer. You see only A, B, C and D; after the answer all four sentences are written, with sound line and English. **Like in the exam** (`#/firstear/exam`): ten mixed questions, each once, at normal speed, with all answers at the end.
- All 329 sentences come from the lessons and already have clips, so nothing has to be recorded. `tools/build_firstear.py` checks that, and that one person says the four answers and the other one asks. Source: `tools/firstear-src.txt`.
- New in `js/speech.js`: `speakRow` (several short things in a row) and `who` in `speak` (which of the two people says it).
- You find it on "Listening, step by step", on "Listening questions", on the exam page, on the road (four sets) and in the plan of the day, after every second listening step.
- The exam page has the rules of that handbook in plain words: too many words also counts as "A1 not reached", no sentences copied from the task, no text learned by heart, nobody leaves during the listening part, two people mark your texts.

## v5.60.0 (2026-12-25): a simple example for each of the 60 writing topics
- The good examples are B1 to B2, too hard for somebody whose first goal is NCLC 5. Now every topic also has **a simple example**: the same task in short sentences (8 words each on average, 11 in the richer ones), long enough for the exam, with the English under every paragraph when you ask for it. Source: `tools/writing-simple-src.txt`, built by `tools/build_writing.py` into `data/v2/writing-simple.json`, which is read only when a page needs it.
- It shows on the writing page, after saving a text, and after a text with the clock (`#/timed/w/...`), where no example of the same topic was shown before. The old example is there too, as "A richer example".
- No French teacher has read these texts.

## v5.59.0 (2026-12-25): 60 writing topics, each with a plan and a good example
- 30 more topics for the writing part, 20 for each task now, on the themes that came up most in 2026 (housing, invitations, courses, festivals, city life, school, food, travel). Topics and texts are our own (`tools/writing-src.txt`, built by `tools/build_writing.py`, which checks the number of words). No French teacher has read them.
- `#/writing/t1/all` (t2, t3) is new: all topics of a task with a picture and a short name (`title:` in the source). A green mark shows the ones with a saved text. "Choose another topic" on the writing page opens it; before it was a long drop-down.
- The topic of the day is one you never wrote, as long as there is one.
- Two new drawings in `js/art-cards.js`: circus, kite.

## v5.58.0 (2026-12-25): "je paye" is right too
- *Payer* has two right spellings, *je paie* and *je paye*, *je paierai* and *je payerai*. The verb questions and the drill "Mixed verbs" called the second one wrong; both count now, and the page of the verb says so (`twoWays` in js/verbforms.js).
- Tests: `grammar.py` counts only lessons, because the grammar page has other rows too. Five browser tests (grammar, charts, road, tricky, speed) ended without an error code when they found a problem; now they give one.

## v5.57.0 (2026-12-25): the line to type shows again, and one verb a day
- Repaired: in "Type like in the exam" the line you have to type did not show, and the running time bar in the speaking screens was too thick, because both used the class `tline`. The typing page uses `tword` now. Before you give a class a base rule in `look.css`, search the file for its name.
- The plan of the day brings **one verb in one time** (4 minutes, `verbNow` in `planFor`): every day in the beginner's plan, on weekdays in the full plan. It opens the next one that is not learned yet (`nextVerb` in `js/verbs.js`), and it is done when a verb round was finished today.
- The buttons above a picture book of words fit on one line.

## v5.56.0 (2026-12-25): type like in the exam, and a picture book of all words
- **Type like in the exam** (`#/typing`, Library > Write, Tests > Writing, "The exam in plain words", search): the writing part is typed, and Concordia in Montréal says that all its computers have a French Canadian keyboard and no other. Eight short lessons: é, è and à, the hat, ç, the apostrophe, signs and big letters, sentences, a whole message of 60 words with the clock. The page counts words a minute and says how much of the 60 minutes goes into typing.
- It looks at the place of a key (`event.code`), not at what is printed on it, so an English keyboard behaves like the French Canadian one. Two layouts (`KEYS` in `js/typing.js`): A with keys for è, à, ç (CSA), B with keys for ^, `, ¸ (Canadian French). On a phone you tap the picture or use its own keyboard. "Use these keys in every writing box" (settings `keysOn`, off at the start) does the same in all French text boxes, only on a computer.
- **All words** (`#/wordlist`) was one long page of closed lists. Now each list is a line with its picture, and opens as a picture book: tap a word, hear it, see the meaning in English and Nepali. "List" shows the same words as before, with the button to remove your own words.
- Tests: `typing.mjs` is new; `open.mjs`, `people.mjs` and `sets.mjs` know the new word pages and count that no word is gone.

## v5.55.0 (2026-12-25): own voices for the grammar lessons
- Most of the 727 grammar words and sentences now play our own clips instead of the device voice: nearly all by the woman, about a third by the man. When the chosen person has no clip, the other one says it (that was already so).
- Of the man's new clips most were left out on purpose: he spoke too fast for a beginner (over 17.5 letters a second). They can be recorded again with `tools/voices/calm.py`, like his other sentences.
- Checked by two recognisers and by speed, not by a person. About 30 texts have no good clip yet; the device voice says them.
- Second read of the grammar lessons: six small repairs in the questions and explanations, and the sound line of "Calgary".

## v5.54.0 (2026-12-25): pictures for about 540 more words
- **Pictures.** The everyday lessons, the word cards, the words of the exam and the sets of new words had many words with no picture, also simple ones (*un chien*, *une bouteille*, *fermé*). 120 new drawings in `js/art-cards.js`, made like the others (shapes in code, no files). `CARD_WORDS` there says which word shows which picture. About 1,000 of the 1,540 word cards have one now. Words that nobody can draw (*alors*, *même*) keep the big letters: a wrong picture teaches a wrong meaning.
- A card finds its picture however the word is written ("l'épicerie (f.)", "parler — je parle", "le voisin / la voisine", "avoir mal à…"): `bare` in `js/art.js`. `TWO` names words with a second meaning that must not show the picture (*la carte* = menu, *l'entrée* = entrance).
- The bar on top of a lesson has one piece for each step now (it always had ten).
- "Repeat after me": three sentences with *dîner* or *déjeuner* say in English what the word means in Québec.
- Test `pictures.mjs` checks the new list, holes in the drawings, and the words with two meanings.

## v5.53.0 (2026-12-25): the verbs you need most
- **Verbs** (`#/verbs`, on the Grammar page, in the Library and in the search): 65 verbs in 10 groups, each in seven times (Now, Past, Used to, Going to, Will, Would, After que). A page shows one time: the six forms with their sound, the changing part in colour, which forms sound the same, how the time is made, and one sentence. Then eight short questions, first to choose, then to type. Before this the drill "Verbs" asked for typed forms that no page showed, and only of 20 verbs.
- `js/verbs.js` (pages and questions), `js/verbforms.js` (all forms from the stems), source `tools/verbs-src.txt` with 455 sentences, tool `python3 tools/build_verbs.py`. `data/v2/verbs.json` is small and loaded at the start; the sentences and 889 new sound lines are in `verb-lines.json`, which is read when a verb is opened. Progress is in `state.zero` under `vb-<verb>-<time>`.
- The drill (now "Mixed verbs") also has imparfait and futur simple, asks the verbs that were practised, brings back what went wrong and links to the six forms. Its old 20 verbs and their forms are the same. The dictionary page of a verb links to all its forms, and typing a form in the search (*voudrais*) finds its verb.
- **Second reading of listening.** All 336 practice questions and the listening and reading parts of mock tests 1 to 4 (312) were read again by eye: every answer key is right. Four written lines were clumsy and are better now: the question of `L2-024`, a choice in `L4-036` ("des frais"), two choices in `L6-022` that did not fit the question, a choice in `M4-L-022`. No spoken line was changed, so `kept.mjs` names `L2-024` as gone and new.
- The example on a word card stands straight under the word. "nous habitions" had the sound of a noun in its sound line; repaired.
- Tests: `verbs.mjs` is new. The French and the Nepali were written by AI and not checked by a teacher.

## v5.52.0 (2026-12-25): the meaning in Nepali too
- **Nepali beside English.** Lessons, word cards, sets of new words, the Feed and the list of all words show the meaning in Nepali under the English one (`neHtml` in js/say.js, `data/v2/nepali.json`, 2,076 cards). It is never inside a question, so nothing gets easier to guess. Profile > Learning > "Meanings of words in" turns it off (`state.settings.mean`).
- The meanings come from `tools/nepali-cards-src.txt` (510 cards: phrases, and words where the card means one thing only, *le vol* = flight) and else from the dictionary. After a change in lessons, word lists or dictionary run `python3 tools/build_nepali.py`; the test `nepali.mjs` says when a card has none.
- **Dictionary finished.** All 6,900 rarer words are written now: Nepali for all but 88 (names and rude words mostly), and a right English meaning for about 2,900.
- The Nepali was written by AI and not checked by a person.

## v5.51.0 (2026-12-25): a new word is shown before it is asked, and a day that fits your time
- **Word cards teach first.** After the beginner course a card with a word that was never met asked for its meaning at once. Now a new word is shown with its picture, sound, meaning and example ("Got it"), and asked three cards later: four new words, then their questions, then the next four. Words from a lesson that was done are asked at once, as before. Nothing is saved before the first answer (`first`, `seen` in `screenWords`, js/app.js).
- **The plan of the day fits the time.** On a weekday the full plan listed about three hours, for a learner with two. The minutes were from the first version of the app and too high for the new sets (a listening set was "35 min" and takes 10). Now they are real, and `fitDay` (js/dayplan.js, new) keeps what fits; the rest stands under "If you have more time" and counts like any other. What was not done for the longest time comes first, so every part of the exam comes back within a few days, also with one hour a day. Profile > Learning has "Time for French each day": 30 minutes to 3 hours, 2 hours if nothing is chosen (`state.settings.dayMin`). The weekly mock tests are never left out.
- **Ask and get answers** (speaking task 2) is in the plan now, one talk a day; it was the only exam task that never came up.
- Dictionary: 850 more of the rarer words have Nepali and a right English meaning (4,150 of 6,900).
- Test `dayplan.mjs`. The beginner course, the lessons and saved progress were not changed.

## v5.50.0 (2026-12-25): better meanings in the dictionary, three small repairs
- **Dictionary.** Of the 6,900 rarer words, which come from Wiktionary, the 3,300 most common now have a Nepali meaning (they had none), and about 1,480 a new English one, because Wiktionary often names a rare meaning first: *gendarme* was "firebug", *fiancée* "a large yellow underwing", *usure* "usury", *abonné* "plagued". Very rude words say so. Source `tools/rare-src.txt`, tool `tools/dict_rare.py` (no sound engine needed), test `dictionary.mjs`. The page of a word says whether its meaning is from Wiktionary or written by AI. No person has checked them yet. No word was taken out.
- **Ask and get answers:** "rendez-vous" no longer counts as saying *vous*; at the end of a talk the page stays at the goodbye instead of jumping to the top.
- **Keys:** in a mock test the left arrow does nothing any more; only the numbers work there.
- No lesson, page or saved progress was changed.

## v5.49.0 (2026-12-25): one sound repaired
- The man's long "i" (lesson 1) could be heard as u, so it is out. The real person says it until a clearer one is made.
- `tools/check.py` now also checks that every clip in `voices.json` is there.

## v5.48.0 (2026-12-25): "tu" or "vous" in speaking task 2
- **The app said "always say vous". That is wrong when the examiner plays a friend.** Now every one of the 24 talks says which one to use before it starts, the exam round asks the learner to decide it first, and the last page says if they mixed the two ("You said tu in ... To the owner of the apartment, say vous."). `manner`, `saysTu`, `saysVous` in js/asked.js; the Québec question word in "C'est-tu loin ?" does not count as *tu*. Seven talks are with somebody who says *tu* (r04, r12, r13, r14, r20, r22, r23); `talks.mjs` checks that nobody in a talk mixes them.
- The same advice is corrected in the phrases for task 2, on the first page of the timed task, in the list after a mock test and on the page "The exam in plain words".
- **Second reading of all French texts**, by eye (writing tasks and examples, scenes, speaking phrases, linking words, Québec words) and by script (32,800 lines: the right article for 6,800 nouns, verb endings, elision, plurals, and numbers, days, months and opposites against the English). One written sentence was not natural and is changed (writing example t2-8: "Je me suis fait des amis"). It has no recording. This does not replace a teacher.
- No lesson, page or saved progress was changed.

## v5.47.1 (2026-12-25): small look repairs: the answer bar, the calculator
- **Listening and reading questions:** one sign in the answer bar. The text had its own cross or check next to the round one that look.css draws. New rule, tested in `pictures.mjs`: no ✓ or ✗ in the words of an answer bar.
- **Reading, step by step, lesson 7:** the sum on the calculator fits its screen (same test).
- The speed slider of the Feed lines up with "Hands-free" on a tablet too.

## v5.47.0 (2026-12-25): keys on a computer, and repairs at computer size
- **Keys on a computer** (`js/keys.js`, test `keys.mjs`): 1 to 4 (or A to D) picks an answer, Enter checks or goes on, P plays the sound, the left arrow goes back one step, / opens the search. Each answer shows its number, but only where there is a mouse. Profile lists the keys. While you type, on the word cards and in the Feed (both have their own keys) and with Ctrl nothing happens; in a mock test the numbers choose and nothing else works. **A new question page gets the keys by itself** when its answers are `.choices > .choice` and its main button is `.navrow .primary`, `.fbar .primary` or `.startbtn`.
- **Looked at every kind of page at 1440 x 900.** Repaired: the speed slider of the Feed stood behind the menu; the progress line of a lesson was wider than the lesson; wide, low pictures cut the drawing (`.airy` in js/art.js: the plain backdrop is now bigger than its frame, so the whole drawing fits); thin lines at the lower corners of pictures; the yellow box of the letter chart had no round corners; the button on the yellow "Next lesson" card touched its heading.
- Dates are written as "December 22", not "2026-12-22" (`niceDay` in js/ui.js), and an open mock test says until which day it stays open.
- **Ask and get answers:** "Il y a combien d'enfants ?" got the price as its answer. "Combien de ..." now never counts for a price, a rent or a pay, in all 24 talks (`COUNTS` in js/asked.js and in tools/build_talks.py); "C'est combien ?" still does.
- Two sentences were wrong and are repaired: "Je marche même si c'est loin." (it said "même si il") and "on ne peut pas poser de questions à un livre" (it said "des"). Neither had a recorded clip yet.
- No lesson, page or saved progress was changed.

## v5.46.0 (2026-12-25): faster start, mixed grammar, grammar lessons read again
- The same as "faster start" under 5.45.0 below. Two releases had taken the number 5.45.0 within three minutes, so this one was published again with its own number; otherwise phones that already had 5.45.0 would have kept the old files.

## v5.45.1 (2026-12-25): small spacing repairs
- A little more room above "Listening and reading" on the Tests page, and less of a gap above "Words that help" in the step by step lessons. Only look.css.

## v5.45.0 (2026-12-25): faster start, mixed grammar, grammar lessons read again
- **Faster start.** The app used to load its program first and only then the lessons (65 files). `index.html` now asks for both at the same time (`tcfEarly`; `js/content.js` picks the files up and still loads them itself if that fails), and names every file of the program, 32 were missing. The service worker looks for the exact address first. **A new js file needs a `modulepreload` line in `index.html`**; `tools/tests/fast/load.mjs` says so.
- **Mixed grammar** (`#/drill/mix`, on top of the grammar page and in Drills): ten questions from ten lessons that are done, without saying which rule it is. What went wrong comes back first, then the oldest lessons. After each answer there is a link to the rule.
- **All 96 grammar lessons were read a second time** (by Claude, not by a teacher). The French sentences are right, none was changed, so recorded clips stay valid. Changed explanations: `g28` said "Provinces follow the same rule: en Ontario" without the rule for vowels; `g29` asked for *du* and *des* without teaching them; `g42` now has *je l'aime*; `g44` asked for *il en revient* without teaching it; `g45`. Changed questions: `g30` ("une bouteille d'eau" instead of "il parle d'école") and `g58`, which gave its answer away.
- Reading, step by step: French words in the explanations are bold, the English of an answer stands under it (also in Listening, step by step) and can be read on the right answer, more room between the lines you tap.

## v5.45.0 (2026-12-25): the three speaking tasks in exam order, more colour in the lists
- **The three speaking tasks in the order of the exam.** On the Tests page, under Speaking: "Talk about yourself" (task 1), "Ask and get answers" (task 2), "Give your opinion" (task 3), then the questions, words by theme, phrases and the weekly recording. The first and the third were only in the Library before. The Library shows the same order with everything in it (`SP` in `lists()`, js/app.js).
- **More colour in two lists.** The 24 talks and the 16 scenes each had one colour for all their small pictures. Now neighbours differ (`GROUND` in js/art.js: add a line there for a new talk or scene).
- "Timed writing and speaking" shows a pen and a microphone, so it no longer looks like the short timed test.
- The names of the official websites read like plain sentences (data/v2/links.json and its source).
- No lesson, page or saved progress was changed.

## v5.44.0 (2026-12-25): Reading, step by step
- **Why:** the app had 224 short reading questions, 24 long texts and mock tests, but nothing that shows *how* to read when most words are still new. Listening has its three steps since 5.19.0; now reading has them too.
- **"Reading, step by step"** (`js/readsteps.js`, `#/reads`): 15 lessons of about 6 minutes, each with one way to look. Opening hours, prices, what kind of text it is, short messages, allowed or not, why somebody writes, numbers with a little maths, the same idea in other words, small words that turn it around, the trap (a word from the text in a wrong answer), reasons, unknown words, the main idea, the writer's opinion, and all together at exam speed.
- A lesson: the trick and a few words; one short text where the app shows the place and then the answer; two questions where **you tap the line that holds the answer** before the four answers come; one on your own; one with a clock at the speed of the exam (30 seconds for the easy texts, two minutes for the hard ones). Nothing stops when the time is over. The place that proves the answer is marked in the text after every question.
- The last lesson takes five texts that no other lesson uses, from easy to hard, new ones each time.
- The questions are the app's own (`data/reading-*.json`), so an answer also counts in Reading questions and a wrong one goes to the mistake notebook. Saved in `state.zero` (`rd01` ...). Never change an id.
- Where: Library > Listen and read, the first line for reading; four stops on the road; the daily plan offers one a day in place of "Reading" (long texts keep their days); the search. Everything is open.
- New pictures: `signs`, `calc`, `turn`, `trap`. A little room between the notes and the tip on the page that prepares a talk.
- Source `tools/readsteps-src.txt`, then `tools/build_readsteps.py`. Only the few words of each lesson are heard; the texts are for reading. No French teacher has read the 14 example texts yet. Test: `tools/tests/fast/reads.mjs`.

## v5.43.0 (2026-12-25): your own waiting words on the review card, plainer wording
- **The review card shows your own words.** "Words to review" on the first screen and "Review my words" in the Library show a hand of three cards with pictures of words that really wait today (`deckPicture` in `js/art.js`). The words themselves are not on the cards, so nothing is given away.
- Plainer wording: "Mistake 2 of 5", "3 of 20, new", "120 words, aim for 120 to 150. 5 too many", "Writing and speaking" in the placement test. The grammar words in plain English are a list now, one line each.
- The number beside a heading ("60 to 120 words") starts at the left when it moves to the next line.
- No lesson, page or saved progress was changed.

## v5.42.0 (2026-12-25): the new texts read a second time
- "Talk about yourself", "Give your opinion" (all 24), the 20 long recordings, the 960 words and the 14 new talks were read again (by Claude, not by a teacher). Five sentences changed: "la pêche sur glace", "l'égalité entre hommes et femmes est un droit", "ne porte pas de jugement trop vite", "on ne manque aucun cours" (it said that there is no lack of classes), "les employeurs nous font plus confiance". One note under "une hausse" is clearer.

## v5.41.0 (2026-12-25): twice as many questions for speaking task 3
- **Why:** two lists of topics that candidates reported in 2026 show what comes up in the last speaking task: first the internet and phones, then work, then immigration and language, then studies, media, city life and travel.
- **"Give your opinion"** has 24 questions now. The new ones (`op13` to `op24`): speaking the language of the country, making friends in a new country, liking your job, changing jobs, work messages in the evening, a phone at ten, video games, television, tourists, eating less meat, living with grandparents, many years of study. Both sides, three reasons and an examiner who asks back, like before. The list has two groups (`* title` in the source).
- "How to say it" now also works for jusqu'à, lorsqu'il, puisqu'on and the like.
- New picture: `gamepad`.
- Source `tools/opinion-src.txt`. No French teacher has read it yet.

## v5.40.0 (2026-12-25): more talks for speaking task 2, and a round like in the exam
- **Why:** candidates who report their exam topics in 2026 name travel, going out, housing, moving, courses, children and services most often for the second speaking task. The app had ten talks where you ask and it answers; most of these themes were missing.
- **"Ask and get answers"** has 24 talks now (`r11` to `r24`): a week in the sun, a music festival, a friend's new town, a room to rent, a cooking class, a babysitter, the library, a rented car, a dentist, the train across Canada, adopting a cat, the street party, college, a summer camp. In six of them you talk with somebody you say "tu" to. The list has two groups, A2 and B1; everything is open.
- **Like in the exam**, for every talk: only the situation, two minutes to note a few words, then a clock with three and a half minutes. No list of things to find out and no ready questions. The last page says what else you could have asked.
- **Your ways to ask:** the last page counts the question words you used (combien, quand, où, ...) and names two to try next time. Six different questions sound better than "est-ce que" six times.
- `js/asked.js`: understanding a question (`match`) and counting the ways, without a screen, so tests can use it. `tools/tests/fast/talks.mjs` types all 144 model questions and 84 short ones as a learner would write them, some with mistakes; all find their answer. The search finds talks too.
- Source `tools/talks-src.txt`. No French teacher has read the new talks yet. They are said by the device voice until own voices are recorded.

## v5.39.0 (2026-12-25): pictures for the words by theme, the long texts and the long recordings
- **Pictures for the words that had none.** Words by theme: 179 of the 180 words and phrases have a picture now (voyager seul, un loyer élevé, se sentir seul…). So do about 200 words of the long texts, the long recordings and Listening step by step. A word without a clear picture stays without one, because a wrong picture teaches a wrong meaning.
- New file `js/art-talk.js`: 27 new drawings (sad and bored faces, warning sign, rocket, umbrella, lighthouse, lunch box, dumbbells, traffic jam, blackboard…) and the list "word: picture". To add one, add a line there. It is read before `art-more.js`, so it wins when both name a word.
- Word lists before a talk, a text or a recording are cards with picture, sound line and meaning, like in the word sets, when at least half of their words have a picture. The right answer after a question shows the picture too.
- Each theme opens with its picture. The settings show their value at the right side, the four parts of the exam stand level with their pictures, buttons with a French title wrap as one line of text, and there is room between the word counter and the accent keys.
- Credits name the typeface the app really uses (Figtree).
- No lesson, page or saved progress was changed.

## v5.38.0 (2026-12-25): give your opinion, speaking task 3
- **Why:** the last speaking task is the longest, up to 4 minutes 30 without time to prepare, and people who took the exam say it is the one where they run dry. The app had words, model talks and a clock for it, but nothing that leads from a question to an own talk, and nobody who disagrees with you.
- **"Give your opinion"** (`js/opinion.js`, `#/opinion`): 12 everyday questions (a pet, getting up early, phones at the table, learning alone, a car, sharing a flat, working while studying, volunteering, the four-day week, social media, money, machines and teachers), about 10 minutes each: the question and four words, two or three small questions, then yes or no, two or three reasons that bring their own example, the other side and an end. All sentences are whole and right from the start. After that: what each kind of sentence is for (its first words tell you), the talk without reading, the whole talk with only its first words, and an examiner who is not convinced, twice.
- **Both sides** of every question can be done. **Like in the exam** (`#/opinion/debate`): one of the finished talks, then four more questions, one clock to 4:30, one recording. **When you need time** (`#/opinion/help`): eight sentences that give you a few seconds or say no politely.
- Where: Library > Speak, next to "Talk about yourself" (task 1) and "Ask out loud" (task 2); Speaking questions (task 3), Words by theme, the search. In the exam stage the daily plan offers one a day after the 12 topics about yourself. Nothing is closed.
- Saved in `state.zero` (`op01` ...): `side`, `r` (the chosen reasons, by place), `both`. **Never change the order of the reasons in the source.** An unfinished talk waits in localStorage (`draft-op01`).
- `js/aloud.js` holds the steps that this and "Talk about yourself" share: sentences without reading, the examiner who asks by ear.
- The picture on top of "Long recordings" is no longer cut off.
- Source `tools/opinion-src.txt`, then `tools/build_opinion.py`. No French teacher has read it yet. Test: `tools/tests/fast/opinion.mjs` (all 12 questions, both sides).

## v5.37.0 (2026-12-25): quick rounds, word pages and settings in the new look, 130 more words with a picture
- **Quick rounds** (le or la, verbs, numbers, hard sounds, linking words) look like the rest of the app now: a picture or a person who asks, a line that fills with each question, big buttons, and a last page with a ring for the score. The sound button of verbs and gaps is called "Hear the answer", because it says it.
- **Pictures of words:** 205 of the 252 nouns of "le or la?" have a picture (76 before), 28 of them newly drawn: suitcase, basket, giraffe, wall, cake and others. The same pictures show on the dictionary's word pages, on word cards and on the alphabet page. `wordArt` finds "la voiture" and "voiture" through "une voiture"; `le livre` and `la livre` stay apart; `TWO` holds words with a second meaning (pêche).
- **Word pages** show the picture of the word and the pictures of its lessons.
- **Shadowing, One minute a day, Tricky letters:** picture on top, a round record button, steps to tick, a line that grows with the minutes.
- **Profile:** settings are short lines in three groups (Learning, Look, Sound). Nothing was taken out. Tick boxes have the app's own look.
- New test: `tools/tests/fast/rounds.mjs` goes through all five rounds to the last page. It found a crash that was only in the new last page, before release.

## v5.36.0 (2026-12-25): listening as long as in the exam
- **Why:** the 336 practice recordings have 24 words on average and 49 at most, about 20 seconds. In the exam the last ones run for more than a minute. Someone who trains only with short ones is surprised on the day. Until now only Mock test 5 had long ones.
- **"Long recordings"** (`js/recordings.js`, `#/recordings`): 20 recordings, 8 at B1 (about 40 seconds), 8 at B2 (about one minute), 4 at C1 (about 75 seconds): voicemails, announcements, calls, interviews, radio columns, a lecture. All written for this app.
- **Step by step:** six words, then the same recording three times with one question each: the main idea (as often as you like), a detail (once more), then one time only with the question after it. Or **like in the exam**: it plays once, then three questions come. After an answer every choice says why, and the sentences that prove it can be tapped and heard again. At the end the whole text, French and English.
- A wrong answer goes to the mistake notebook as an ordinary listening question (`rec` in `js/content.js` says which recording it belongs to; `clipsOf` in `js/speech.js` finds its voice clips by that).
- In the exam stage the daily plan offers one after the "step by step" sets are done. Library > Listen and read, the search, and the B1 and B2 listening questions lead there. Nothing is closed.
- `man: 1` on a recording = the first person is a man (`js/onair.js`).
- "Talk about yourself": the examiner says the question in a speech bubble instead of three lines of very big letters.
- Source `tools/hear-src.txt`, then `tools/build_hear.py`. It checks the length for each level and that the longest answer is not the right one more often than by chance. No French teacher has read them yet. Test: `tools/tests/fast/recordings.mjs`.

## v5.35.0 (2026-12-25): talk about yourself, speaking task 1
- **Why:** the speaking exam starts with about two minutes of questions about the learner, without time to prepare. The questions are easy to guess, so the answers can be ready. The app had one model text and 15 phrases for it, and nothing that led from a first sentence to an own answer.
- **"Talk about yourself"** (`js/about.js`, `#/about`): 12 topics (who you are, family, work and studies, food, a normal day, learning French, free time, where you live, life in Canada, last weekend, a trip, plans). One topic, about 10 minutes: three ways the examiner may ask, two questions by ear ("What does the examiner want to know?"), six sentences and one longer one where the learner taps what is true, the whole answer to hear and change, the same sentences without reading, then the examiner asks, with two questions that often follow.
- Every sentence is whole and right from the start, with 3 to 6 choices for each gap. "Something else" takes a typed word; it looks in the word lists, so "work" finds "travail". A sentence can be left out.
- **The interview** (`#/about/interview`): up to five questions from the finished topics, mixed, by ear, with one recording for all of it. **All my answers** (`#/about/mine`) and six sentences for when you don't understand (`#/about/help`).
- Where: nine topics are stops on the path, right after the lesson that has their words. After the beginner course one topic a day is in the plan; in the exam stage it takes the place of "Speaking phrases" until all twelve are done, the phrases stay in the Library. Library > Speak, Speaking questions (task 1), and the search lead there. Nothing is closed.
- Saved in `state.zero` (`ab01` ...) with the choices (`say`); an unfinished answer waits in localStorage (`draft-ab01`). **Never change the order of the sentences in the source**, their place is saved.
- "How to say it" in Devanagari now also works for sentences that are put together in the app (`nepBy` in `js/say.js`, the same rules as `tools/phon_join.py`), and "c'est un", "d'un ami", "j'en ai" are linked. TCF is said tay-say-EHF.
- Source `tools/about-src.txt`, then `tools/build_about.py`. No French teacher has read it yet. Test: `tools/tests/fast/about.mjs`.

## v5.34.1 (2026-12-25): word cards have their full size again
- Repaired: since 5.31.0 the front of a word card was squeezed into a small oval, because the round faces in the listening questions used the same class name (`.face`). The round faces are now `.pface`. The speaker buttons no longer lie above the button at the bottom.
- For everyone who adds styles: search `look.css` and `js/` for a class name before you use it. A bare rule like `.face{…}` reaches every screen.

## v5.34.0 (2026-12-25): somebody to talk to, and pictures on the plain pages
- **Somebody to talk to** (`js/host.js`): in Speaking phrases, Repeat after me, Speaking questions, Weekly recording, the role play of a scene, Ask out loud and the timed speaking tasks, a person says the sentence in a speech bubble. Their mouth moves while the voice is heard; while you record they listen and nod. When it is your line, you stand on the right with your own bubble. The teacher you chose (woman or man) has the face. The mock tests stay plain and still.
- Talks and conversations look like a chat app: the other person has a small face beside their last line (`dress()`), and in "Ask and get answers" new lines come in one by one and the writing box stays at the bottom. Every talk has its own picture on the first page.
- The time to talk is a line that empties; the weekly recording has a round record button.
- Under a text you write, a line fills up and turns green when the length is right for the task (`wordBar`, `fillBar` in `js/social.js`). Not in the mock test. Each of the 30 writing topics has a picture.
- Dictionary: nine pictured words for today, different ones every day. "All words" shows the pictures of the words; they are drawn only when they come near the screen.
- Mistake notebook, placement test, drills, Real French, "All words" and "Learn new words" have a picture on top. The placement test shows who speaks, like the listening questions.
- Repaired: the line that was being played in a conversation got the yellow card of the home page (extra space, the text jumped); two rows of four tabs were cut off on small phones; "undefined" in the picture of three number words; speaker buttons showed under the button at the bottom; a new version no longer restarts the app while you are recording.
- Test: `tools/tests/fast/people.mjs` plays all ten talks, all 16 scenes and the whole placement test.

## v5.33.0 (2026-12-25): the words for NCLC 5
- **Why:** counted in our own practice exams (questions, five mock tests, long texts: 57,600 words), all lessons and cards together taught 83 of 100 words. Everyday ones were missing: mais, si, chez, la mer, triste, danser, un cheval. Studies about reading in a second language say that about 95 of 100 are needed to follow a text without help. With these 960 words it is 92.5 of 100; most of the rest are names of people and towns, and other forms of known words.
- **"Learn new words"** (`js/sets.js`, `#/sets`, Library > My words): 30 lists of 32 words, by theme, the last five from the exam texts. One set = eight words, about five minutes: four words with picture, sound, meaning and a sentence, four questions, four more, then the eight words in their sentences. What went wrong comes back at the end. After that they are ordinary word cards. The older lists that are open to everybody (key verbs, work, housing, exam words 1 to 4 ...) can be learned the same way.
- The page also says how many of 100 words in the practice exams you have learned. It is counted from the word cards, it is not a score.
- Two answers that could both be right never stand together: `alike()` compares the English meanings. The English under a sentence with a gap decides which word fits.
- Source `tools/core-src.txt`, then `tools/build_core.py`. It refuses a word that is a card already, a sentence without the word, and a word without a meaning in the tap dictionary. No French teacher has read them yet.
- **Pictures:** `js/art-more.js`, 133 more objects for words (animals, food, things at home, clothes, city, work), drawn like the ones in `js/art.js`. 424 of the 960 words have one. `MORE_WORDS` says which word gets which.
- Dictionary: 340 more words with a meaning, among them many basic ones (cheval, robe, nuage, poubelle).
- "All words": the lists are closed at first and open with "Show the 32 words", because there are more than 2,200 now.
- Repaired: "Elle souffre beaucoup du dos" and "On parle beaucoup du prix" were marked as wrong in the writing check. They are right.
- Tests: `tools/tests/fast/sets.mjs` plays one set of each list.

## v5.32.0 (2026-12-25): the texts read a second time
- Every French and English line of the everyday lessons, the story, "Ask out loud" and "Words by theme" was read again (by Claude, not by a teacher). Five lines were not good and are changed: "trop dépenser" (it was "dépenser trop", on the card and in the model talk), "lors du dernier jour férié", "se sont heurtés" for two trucks, and the tip about SAAQ, which gave a wrong way to say RAMQ.
- `tools/voices/exam_cast.py` knows who speaks in Mock test 5, and `exam-lines.json` holds its lines for the recordings.
- `road.py`, `middle.py`, `walk_everything.py`, `talks.py`, `grammar.py` and `practice.py` pass on the new look (`practice.py` had one old waiting step).

## v5.31.0 (2026-12-25): listening with people, reading texts that look real
- **Listening questions show who speaks** (`js/onair.js`, also in "Listening, step by step"): a woman and a man with the letters A and B, or a radio for an announcement. Whoever speaks moves their mouth and their circle opens up, and each sentence has its own bar that fills while it plays. One round button plays and stops; back, again and on are still there. The mock tests stay plain and still, like the exam.
- Who is the woman and who is the man comes from `js/cast.js`, made by `python3 tools/build_cast.py` out of `tools/voices/exam_cast.py`. Project: please run it again if you change who speaks (`--check` compares).
- **Reading texts look like what they are** (`js/papers.js`): an email, a text message, a note on the fridge, a menu, a poster, a road sign, a timetable, a label, a newspaper page and so on, 19 kinds, with a small picture that fits the subject. Every word stays the same and can still be tapped. A new kind of text only needs a line in `KIND`.
- Practice pages are shorter: the recording or the text comes first, the tip stands under the answers, and the kind of question has a short name ("Details" instead of "Missed a detail").
- Choosing an answer no longer jumps to the top of the page, and pressing "again" while a sentence plays no longer shows the wrong button.
- The line about computer keys under a word card was cut in half; big letters on a picture no longer sink into the snow on small phones.
- Test: `tools/tests/fast/practice.mjs` compares all 224 reading texts with the data word by word, checks the people of all 336 recordings, and plays, stops and answers.
- The four numbers on Progress have colour and a picture.
- For the test copy: `phones-*.html?go=/today,/feed&sizes=375x667` shows pages side by side in phone sizes, `kinds-*.html` every kind of text.

## v5.30.0 (2026-12-25): write it step by step
- "Write step by step" (`js/write.js`, `#/write`, on the Writing page): 12 guided texts, four for each writing task of the exam. The task with a list of what the reader must find, six phrases, five short questions with the reason, the plan in the right order, then your own text one small part at a time: what to write, the start of a sentence to tap, and how the example says it. At the end the whole text, the number of words, "Check my text" and the whole example. "Write now" skips the phrases; nothing is closed.
- What you write waits on the phone until it is saved (`draft-wr01`...). Finished texts are in `state.writings` like all others, progress is in `state.zero` under the id of the text.
- Source `tools/write-src.txt`, then `tools/build_write.py`: it checks that every example keeps to the number of words of its task, and that the length of an answer gives nothing away. People and places in the texts are invented. No French teacher has read them yet.
- In the plan for the exam months the writing of the day is the next guided text, as long as there are new ones.
- New fact on two pages: one text that is too short, too long, missing or about something else can put the whole writing part below A1 (description of the test by the Université de Sherbrooke, a test centre).
- Sound lines for 1,194 words of the dictionary that had none (`tools/phon_rules.py`, French spelling rules; the same as the old tool for 95 of 100 words it was tried on), so every word of "Long texts" has one now. 54 more words with a meaning.
- Repaired: "2 big mistakes" over a list of three. The number now counts what the list shows. Test: `tools/tests/fast/feedback.mjs`.
- Repaired: the new letters (Figtree) were not in the offline list of 5.29.0, so without internet the app fell back to other letters.
- Tests: `tools/tests/fast/write.mjs` writes all 12 texts from the first page to the last.

## v5.29.0 (2026-12-25): the new look, Social
The owner picked it from four designs, then asked for more pictures and colour, and "very premium looking animations, all of them with the code, for everything".
- **Nothing was taken out.** Every page keeps its address, every saved key its name. `kept.mjs`, `open.mjs` and `screens.mjs` (83 addresses, 6 states) compare with the version before.
- **Four tabs:** Practice (with Path, Library and Feed side by side at the top), Tests, Progress, Profile. Home is one big post for the next stop, circles for the parts of the path, and what follows. The road that you could drag is now two lists: one part (`#/unit/1`) and the whole path (`#/zero`). Everything about the exam is on Tests (`#/tests`) and also in the Library.
- **Pictures:** `js/art.js` draws all of them (about 150 things, 8 places, people with different faces) as SVG in code; no files, nothing from outside. Maps in it say which picture a lesson (`LES`), a word (`M`), a page (`PAGE`, `COVER`) or a kind of stop gets. Without an entry there is always a fitting default. `js/social.js` has the shared pieces: small pictures, rings, the voice message, the finished page.
- **Movement:** `js/motion.js`, only CSS and the browser's own animation functions. Frequent things are short (tap 0.08 s, answer 0.3 s), rare ones richer (word card turns over, lesson finished). Only `transform`, `opacity` and `clip-path` move, nothing waits for a movement, tests stay still, and "Reduce motion" on the phone turns it into a soft fade. `render()` in `js/ui.js` starts it, so new pages get it by themselves.
- **Look:** letters in Figtree (OFL, `fonts/OFL-Figtree.txt`), white by day and near black in the evening; the theme follows the phone ("Same as this device") unless Light or Dark was picked. All colours are variables at the top of `look.css`; every text pair is above 4.5 to 1, day and night. Computers and tablets get the tabs on the left.
- **Rules for new screens:** no locks (rule 9), no countdown to the exam, no guilt, no loss of points. Start buttons say what they start.
- Checked: all fast tests; an update over a copy with progress (lessons, word cards, texts, settings and a half-finished lesson stayed the same, and the version before still opens that data); home, Library, lessons, answers, word cards, finished page and night colours in a real Chromium browser through `preview/`.
- **Not checked:** a real iPhone, and the Playwright tests (`road.py`, `middle.py`, `practice.py`, `walk_everything.py`, `grammar.py`, `talks.py` were rewritten for the new pages, but could not be run here). Project: please run them when you can.

## v5.28.0 (2026-12-25): a mock test of real length
- "Mock test 5, full length" (`tools/mock5.py`, `data/mock-5.json`): 39 recordings and 39 texts written for this app, as long as the exam's clock asks for. Reading: B1 110 words, B2 154, C1 186, C2 194 (tests 1 to 4: 33 to 45). Listening: B1 68, B2 90, C1 115, C2 122 (tests 1 to 4: 24 to 45). Kinds that were missing: radio interview, news item with a reason, voicemail with a change of plan, a talk with an argument, irony. Writing task 3 has two real documents, with the word counts for both halves.
- Long recordings need more of the 35 minutes, so this test has its own times to answer (`answer` in the file: 15 s after an A1 recording, up to 26 s at C1 and C2). `tools/mock5.py` checks that all of it stays inside the 35 minutes.
- "Choose another test" on the mock page: every test can be opened at any time and in any order (rule 9). An unfinished test opens again where it was. A test counts as taken only when one part is finished. New field `at` in `state.mocks`.
- 627 more words with a meaning for the tap dictionary: every word of the new test except names.
- People, places and studies are invented, except the hills around Sudbury and the wild bees. No French teacher has read it yet. The recordings are said by the device voice until they are recorded (list in WORKING.md).
- Test: `tools/tests/fast/mocktest.mjs`.

## v5.27.0 (2026-12-25): every lesson is open
The owner: "do not keep any lesson hidden or locked."
- No gates any more: stops on the road, sentence sets, scenes, listening steps, "Ask out loud", first texts, sound pairs, ear lessons, the one-minute talk, "Repeat after me", search results. `lessonDone()` and `taughtBlocks()` / `taughtScenes()` in `js/learn.js` are only for suggestions (road, daily plan, Feed). Never use them to close something.
- Practice rounds before the first lessons use the words of lessons 1 to 3 (`practiceItems()`).
- Library: the same eight lines for everybody, each with how many are inside. "Opens later" and "For later: exam practice" are gone. The starting test is in it too.
- Listening and reading questions: a choice of level on top (`#/listening/B1`); "My level" is the order from before.
- Word cards: "Learn these as cards" at every pack in All words (`#/words/<pack>`, 20 new ones at a time). The daily cards still follow the lessons.
- Test: `tools/tests/fast/open.mjs` opens everything with no progress and looks for locks. It has to stay PASS in every new look. New kinds of lessons go in its list `A`.

## v5.26.1 (2026-12-25): right French stays right
After the check of 5.25.1 by another helper: some of the app's own writing rules changed right French into wrong French.
- "Personne ne parle anglais" got a "pas", "Je suis pris ce soir" became "J'ai pris". Every own rule in `js/marking.js` is now narrow: where it cannot be sure, it marks nothing. All 23,000 French sentences of the app pass through the rules without a change.
- A misspelled first word before a comma ("Malheureusment,") is marked; names there are still left alone.
- The speech checker loads in pieces of 3 MB (byte ranges, `piece()` in `js/hear-worker.js`): three tries for each piece, it goes on where it stopped, also after leaving the page. Files of 12 MB in one go did not arrive in our test browser on the live page.
- An app update no longer restarts the page while someone writes, records or reads a result; it waits for the next page (`go()` in `js/app.js`).
- Test: `tools/tests/fast/marking.mjs` has these sentences now, right ones and wrong ones.

## v5.26.0 (2026-12-25): sound lines of words next to each other
- "How to say it" now links words the way people say them: les amis = layz, quand on = kahnt, neuf heures = nuhv, dix heures = deez. Before, the English line never did, and 32 Devanagari lines missed it ("les habitants", "mon ami"). Nothing is linked over a comma, nor before et, ou, onze, huit or haut.
- "vas-y" and "allons-y" ended in "GREHK" (y read as the name of the letter), "y" in the dictionary too. "dort-il", "court-il", "part-il", "sert-on", "sent-il", "vient-il" have their t.
- The rule is in `js/say.js` (English) and `tools/phon_join.py` (Devanagari); the two lists must stay the same. Test: `tools/tests/fast/links.mjs`. Not checked by a French teacher.
- Nine exam word cards have a new example, because the old one showed another meaning (casque, œuvre, arrivée, vide, risque, lieu, court, revenir, consulter). They are in `OWN` in `tools/build_exam_words.py`.

## v5.25.1 (2026-12-25): small repairs in the feedback
After trying 5.23.0 on the live page with the real LanguageTool service.
- "achete" becomes achète or acheté by its place in the sentence (`accented()` in `js/marking.js`), and "Premierement," at the start of a sentence is no longer taken for a name.
- When the second look at a text changes a word again (tu veut, tu veux, que tu veuilles), the list shows the last form and its reason, the same as in the corrected text.
- Names in the last line of a message are left alone.
- Me, Speech checker: get it there too, and "Test it" lets the app's own voice speak into it, so it can be tried without a microphone.
- Test: `tools/tests/fast/marking.mjs`.

## v5.25.0 (2026-12-25): long texts
- "Long texts" (`js/long.js`, `#/long`, Library > Listen and read): 24 reading texts as long as the ones in the exam, 8 at B1 (about 180 words), 8 at B2 (250), 5 at C1 (340) and 3 at C2 (350). Until now the longest text in the app had 59 words, while the exam gives 60 minutes for 39 questions. Six words first, then the question, then the text, then four answers. After the choice every answer says why it is right or wrong, and the proof is marked in the text. The reasons name the trap ("Word trap", "Too strong", "True, but not the question", "Wrong person"), and the list page explains them.
- All texts and questions were written for this app. People and studies in them are invented. No French teacher has read them yet. Source `tools/long-src.txt`, then `tools/build_long.py` (checks the proofs, the number of words, and that the length of an answer gives nothing away).
- Saved in `state.zero` under the id of the text (`lr01`...), with the time for the first question. The 72 questions are in `C.byId` (`js/content.js`), so a wrong answer goes to the mistake notebook and can be asked again there. They are not in the 224 reading questions.
- Plan: after the beginner and first exam steps, the reading of Monday, Wednesday and Friday is one long text, as long as there are new ones.
- 534 more words with a meaning for the tap dictionary (`tools/glossary-src.txt`, last part): every word of the long texts except names.
- "Ask out loud" fills the whole screen now, so its buttons are always in reach and an update never restarts a set; the other ways to ask are folded. The short timed test no longer says that you can't go back in the exam: in reading you can.
- Test: `tools/tests/fast/long.mjs`.

## v5.24.0 (2026-12-25): more own voices
- 463 of 500 listening questions now play our own clips (were 441). The other 37 stay with the device voice as a whole.
- 282 new clips for the words and sentences of the everyday lessons, woman and man. `tools/voices/lesson_voices.py` adds them to `data/v2/voices.json`; the files stay in `data/voice/exam`, so the names there start with `../exam/`. Words up to 13 letters also passed the sound-by-sound check of `check.py`; 8 did not and are being made again.
- Still to make: about 610 lines (last exam lines, story, talks, rest of the everyday lessons).

## v5.23.0 (2026-12-25): real feedback on writing and speaking
The owner agreed to this: record an answer, see which words were wrong and a rough level; type an answer, see the grammar mistakes, a better version and a rough level.
- Everything is free, with no key and no account. Rule: never a made-up score. Where a level has no real basis, none is shown.
- Writing (`js/marking.js`, `writingPanel()` in `js/feedback.js`): the text goes to LanguageTool, only after a tap, and the button says so. The app adds its own rules, repairs the text, checks it again (up to three times), and explains every mistake in simple English with a link to the grammar lesson. "Your text, corrected" changes only the mistakes.
- Rough level for writing: TCFLE-8 (Wilkens et al., EMNLP 2023) has 6,569 real TCF texts with their level; mistakes per word follow the level best (-0.77). The numbers are read from its Figure 2, so they are close, not exact. `ceiling()` looks at the sentence structures, so an easy text without mistakes is not called C1. Never above B2, never under 40 words.
- Speaking (`js/hear.js`, `js/hear-worker.js`, `js/sounds-like.js`): a French speech model (since 2027: TinyASR, 35 MB, `data/hear2/`, see `tools/tinyasr/README.md`) runs on the device. No sound leaves it. The learner taps to download it once; it has its own box `tcf-hear-2` that an app update keeps, and works offline. "Remove it" is in Settings, Speech checker. The sounds of the words are compared (`data/v2/heard.json`, built by `tools/build_heard.py`), so "ses" for "c'est" is no mistake.
- It finds words a listener would not understand. Measured with computer voices: 98% of clear words are accepted; of single wrong sounds only about 4 in 10 are found. The screen says this. It must never be called an accent score.
- Rough level for speaking is only about how smoothly someone talks (syllables per minute, against Tavakoli, Nakatsuhara and Hunter 2020: 32 people, in English). It needs 25 seconds of talking, never gives more than 9 of 20, and the screen says what it leaves out.
- Mock test: the same checks in the writing and speaking results. "Put N in the box" is a suggestion; a mark saved this way has `writingBy` / `speakingBy` = `app`, and Progress says "rough level from the app".
- Recordings are now made as AAC first (`js/recorder.js`), because Safari cannot read Opus inside mp4.
- The level estimate on Progress uses the last three checked texts or answers when they are newer than the last mock test. New fields: `mark` and `lvl` in `state.writings`, rounds with `k: 'speak'`.
- Not checked: a real iPhone microphone, Safari on an iPhone (only WebKit on Linux), a real learner's voice, the explanations by a French teacher.
- Test: `tools/tests/feedback.py`.

## v5.22.0 (2026-12-25)
Vowel chart and tricky-letters drill use the long-spoken computer voices (`~~` in voices.json) as soon as a clip is there; bad files are passed over by name (`SKIP` in `js/charts.js`), so a remade clip needs no other change. Passed over now: ku (heard as ki or ke) and the man's i (heard as u). The chart says who speaks. In the drill's “which one do you hear” both answers stay real people, so the voice gives nothing away.

## v5.21.0 (2026-12-25): clearer listening questions
Small repairs after looking at 5.19.0 in the live app.
- Listening questions that say A or B (156 of 500) now have a line under them: "B is the second person you hear." (`whoHtml()` in `js/ladder.js`; A always speaks first in our recordings). In "Listening, step by step" and in Listening questions, not in the tests.
- The once only step has the big round listen button with the moving wave, and says when the one play is over.
- Sound lines: "tous les jours" is too lay zhoor (it was toos), "en plus" is ahn plüs, "dix minutes" is dee mee-NÜT (`beside()` in `js/say.js`, the same rule in `tools/phon_join.py`). Phrases with three dots have their English sound line too.

## v5.20.0 (2026-12-25): longer single sounds
- Lesson 1 (a, é, i, an, on, in) and the ear practice for letters now play sounds that were spoken long, 0.5 to 1.6 seconds, by the woman or the man. Before they were about 0.2 to 0.4 s. Keys `~~é` in `data/v2/voices.json`; `speakSound(t, rate, held)` in `js/speech.js`. The alphabet still uses real people.
- Made with `tools/voices/held.py` (never stretched), chosen with `check.py`, resonances, pitch and noise; put in the app by `pick_held.py`. 15 sounds for the man, 12 for the woman. No good long take yet for: o and eu (both), ou (both), u (man), i, an, on (woman). They keep the short clip.
- "tu" has a clip in both voices, "nain" in the man's. Three word clips that held the wrong word are gone (parlez and loup: the other person says them; peu has no clip now, so the phone's voice says it until a new one is made).
- Slower takes of the lesson sentences (the man speaks too fast) are being made: `tools/voices/calm.py`, branch `calm-takes`.
- No French person has listened to these clips yet.

## v5.19.0 (2026-12-25): listening step by step, and words by theme
Numbers 8 and 12 of the research list.
- "Listening, step by step" (`js/ladder.js`, `#/ladder`, Library > Listen): 38 sets from A1 to B2. In each one: 4 or 5 words of the recordings, two quick checks that do not count, then three recordings about the same thing. Slow (0.75, the slider makes it slower or faster), normal, once only. After each answer the learner reads what was said and hears it again. Once only is like the exam: one play, no slider, and the question comes after it. Doing a set again brings another last recording.
- The recordings are 146 of the app's own listening questions that have our own voices, so an answer here also counts in Listening questions and in the mistake notebook. Mock test questions are never used. 12 sets are stops on the road, each after the lesson that teaches its words (`after`); the others open after the beginner course. In the full plan one set a day comes first in the listening part.
- Listening questions have the same three speeds (`HEAR` in `js/app.js`, kept in `settings.hear`). Normal is now the real speed; it was 0.9.
- "Words by theme" (`js/themes.js`, `#/theme`, Library > Speak): the 15 themes of the question bank. 12 words in three small groups with checks, a model talk of six lines made with them, the learner's own talk without a clock, then a tap on the words they used. No marks. After the beginner course and the starting test, a button opens the same theme with the exam clock (`#/timed/s/3/<theme>`). The words become word cards when their theme is done. All 75 opinion questions have English now.
- Progress of both: `state.zero`, under `c01` to `c38` and `t-<theme>`, so it syncs like the lessons.
- Sources `tools/ladder-src.txt` and `tools/themes-src.txt`, then `tools/build_ladder.py` and `tools/build_themes.py` (they check levels, clips, repeats and lengths, and add the Devanagari lines with `tools/phon_join.py`). Everything was written for this app; nothing comes from an official exam. No French teacher has checked it.
- Voices: the new words and talks are in the list of `tools/voices/make_clips.py`. Until that runs again, those without a clip use the device voice.
- Tests: `tools/tests/fast/ladder.mjs`, `themes.mjs`. Not tried on a real iPhone.

## v5.18.0 (2026-12-25): ask out loud, and the official samples
- "Ask out loud" (`js/ask.js`, `#/ask`, Library > Speak): number 3 of the research list. A real situation in English, the learner asks one question out loud, compares with the model (own recording if wanted, two other good ways), hears the answer and says what it means. 12 sets of 3, each a stop on the road after the lesson that teaches its words (z10 to z40). "Not yet" brings the question back once. First step towards speaking task 2; after it comes "Ask and get answers".
- Source `tools/ask-src.txt`, then `tools/build_ask.py` (makes `data/v2/ask.json` and adds Devanagari lines to `phon.json`, put together from known pieces, until `build_phon.py` runs again). No French teacher has checked it. Results: `state.rounds` with `k: 'ask'`, so nothing new in the saved progress.
- Voices: the sentences are in the list of `tools/voices/make_clips.py`. Until that runs again, sentences without a clip use the device voice.
- Links to the exam makers' own samples on the exam page, in Real French and under the listening practice (`sampleLinks()` in `js/exam.js`). Links only: the recordings belong to France Éducation international, nothing is copied. Claude could not open the two pages (a check against automatic visitors, and a closed site), so please tap them once.
- The exam page now says that a few centres use paper (Université de Sherbrooke) and what kinds of recordings there are.
- Every lesson teaches before it asks. The first word opens the lesson with its sound and meaning, then the tips, then the other words. The guesses from small pieces are all still there, but each comes after the cards of its words (`buildSteps()`, `js/zero.js`). Lesson 1 keeps its tips first, because they say what will happen. `tools/tests/fast/lessons.mjs` fails if a guess comes before its card.
- Exam page corrected after the check of all tasks: marking again is only paused (sessions from September 2026, back in autumn 2027: Concordia, Alliance Française de Delhi), and the keyboard depends on the centre (Concordia has a French Canadian one).
- Tests: `tools/tests/fast/ask.mjs`, `kept.mjs`.

## v5.17.0 (2026-12-25): exam words and study time
- 406 new word cards, "Exam words 1 to 4": the words the exam questions (A1 to B2) use most and that nothing in the app taught. Known words in the questions go from 77% to 87%. Built by `tools/build_exam_words.py` into `data/v2/exam-words.json`; meanings from the dictionary, corrected by hand in `FIX` and `SKIP`; example lines from practice questions, never from mock tests. They come after all other cards and never during the beginner course. No own recordings yet, so the device voice says them.
- Study time (`js/hours.js`): seconds with the app on the screen and a touch in the last two minutes, in `state.days[day].counts.sec`. Saved on the device every half minute with `addSeconds()`, which changes only that number, so an old open page never overwrites newer progress (no sync by itself). Two devices on the same day: the longer time counts, not the sum. `sec` is not an activity: leave it out where counts are added up.
- Progress shows the hours next to "500 to 600 hours to B2" and, after two weeks, how long it takes at this speed.
- Test: `tools/tests/hours.py`.

## v5.16.1 (2026-12-25): a short Library, small repairs
- Library: one line for each part (`shelf()` in `screenPractice`, `js/app.js`). A tap opens it, one at a time; the open one is kept in sessionStorage `tcf-french-shelf`. New pages go in one of the lists in `R`. The page went from about 4,000 px to about 900 px for a finished learner.
- The answer bar in full-screen lessons sits at the bottom edge on iPhones (`body.focus .fbar`).
- Road: shorter plan labels (", extra time"), no still stars behind the words at the top.

## v5.16.0 (2026-12-25): the sound speed slider is everywhere
Asked for by the owner: "there has to be the sound speed slider. Everywhere where the sound is."
- One slider, always visible, on every screen that plays French (`speedHtml()` in `js/say.js`). The round part shows the speed; Slow and Fast move it one step; the small line is the normal speed. "Voice" next to it opens woman / man. When an answer is said out loud on a screen without a slider, the answer bar has one (`barSpeed()`).
- One number for the whole app, `state.settings.pace` (0.5 to 1.3), kept and synced. Every player gets its speed in `atPace()` in `js/speech.js`: each sound has its usual speed and the slider multiplies it. New since this version: exam-style listening, everyday lessons, story, talks, recordings of real people, the learner's own recordings. The voice does not get higher or lower.
- A sound that is playing changes at once. The device voice cannot, so it says the line again. When nothing plays you hear the last sound again.
- The speed list of the listening questions (`settings.rate`) is gone; a speed chosen there moves to the slider once (`oneSpeed()` in `js/store.js`). `settings.rate` stays at 0.9. Slow / Normal in the tricky-letters drill is gone too; the drill is still 0.7 when the slider is at 1.
- The tests have no slider and play at their own speed (`real: true`): mock test, short timed test, starting test. The owner wants tests like the real exam. The mock review has it.
- New screen with sound: put `speedHtml()` on it. `common.py` reports "NO SLIDER" when a French sound plays without one, in every browser test.
- Test: `tools/tests/speed.py`. Not tested on a real iPhone or in Safari.

## v5.15.1 (2026-12-25)
The hello page lay under the title on a new device: `data-page=today` is only for the road.

## v5.15.0 (2026-12-25): a better first day
From the research "TCF French app: what to change first" (14 ranked changes): numbers 2, 4 (first step), 5, 9 and 13.
- Lesson 1 explains before it asks. In the first lesson every guess now waits for its card (`open` in `buildSteps()`, `js/zero.js`). The other lessons since v5.17.0.
- The four letter lessons each end with two real words to use the same day: bonjour, merci, ça va, oui, non, s'il vous plaît, au revoir. Source: lines with `+` in `tools/zero-src.txt` (`phrases` in `zero.json`). They light windows in the city. They are taught again in z01, z09 and z10, and only there do they become word cards.
- Québec sound of t and d: `quebecHtml()` in `js/say.js` writes "In Québec you often hear puh-TSEE" on the card of a new word, made by a rule from the English line. Not shown when the voice is set to France. The tip is in the lesson with tu (z13), no longer only in lesson 40.
- `js/exam.js`, `#/exam`, "The exam in plain words": parts, scores needed, price, 20 days between tries, what to bring, results. Facts checked on 2026-12-25, sources at the top of the file. Check them again now and then.
- A new device starts with a short hello (`screenHello()` in `js/app.js`, remembered in `tcf-french-hello` on the device). It is not shown to someone with progress. The page shows a small sound wave until the app has started, and nothing waits for the licences file any more.
- Icon buttons with only a loudspeaker have a name for screen readers (`js/icons.js`).
- New quick tests that need no browser: `tools/tests/fast` (see `tools/tests/README.md`). Before each release also `kept.mjs origin/main`: it compares the lists of lessons, words, questions, clips and pages with the version before (owner: "don't lose any contents"). The Playwright tests were adapted (hello page, order of lesson 1) and then run on v5.15.1 with a stand-in for Chrome (jsdom, no layout): mock test, saved progress, merging two devices, all lessons, practice, exam, grammar, talks, writing, tricky, sounds pass. Not run there: dragging the road, offline, mouse over a chart, "right answer is above the bar".

## v5.14.0 (2026-12-25): two-way talks, writing examples
- "Ask and get answers" (`js/talks.js`, `#/talk`, Library > Exam skills, and a button in Speaking questions, part 2): 10 situations, 6 things to find out in each. The learner speaks, types or uses the keyboard's microphone; the app finds the key words and answers, then asks two questions back. Like task 2 of the speaking exam.
- Source `tools/talks-src.txt`, built by `tools/build_talks.py`, which also checks that every model question finds its own answer. No marks for French or pronunciation, on purpose. Results are `state.rounds` with `k: 'talk'`.
- Voices: ids r01 to r10 in `exam_cast.py`; not recorded yet, so the device voice answers.
- Test: `tools/tests/talks.py`.
- Writing: 12 new topics (30 in all), and for each one a plan and a good example of the right length. Source `tools/writing-src.txt`, built by `tools/build_writing.py` into `data/v2/writing-examples.json`; the new topics are added to `C.writing` in `js/content.js`. After saving, the learner sees both texts together. No French teacher has checked the examples. Test: `tools/tests/writing.py`.

## v5.13.2 (2026-12-25)
Vowel chart and lesson n01: the sound of “in” is written “a in bank”, not “an (nose)”, which looked like the other sound an. “Say the word too” is big enough for a thumb.

## v5.13.1 (2026-12-25): cross-check of the whole app
- "How to say it" lines: the sound engine (espeak) read about 150 French words as English and `tools/phon.py` dropped the sounds it did not know ("dos" was "ds"). `RIGHT` in `phon.py` now holds the real sounds of these words, `RESPELL` stops wrong z sounds ("minutes à"), and `build_phon.py` and `build_dict.py` stop when a sound is unknown. `tools/check.py` refuses a line without a vowel. Checked against the free ipa-dict list; 553 rarer dictionary words are not in that list.
- Letter names in lessons: Q is "kü" and U is "ü" (not "koo", "oo"), H is "ahsh", as on the charts.
- The flame and the week on Progress now count a full day on the road (3 stops), also for past days. Before, the road said "complete" and the flame did not.
- Reading and listening practice: after an answer the page moves so that the bar does not hide the right answer; the marked proof is readable in the evening look.
- Inner pages light the Library tab.

## v5.13.0 (2026-12-25): new grammar lessons
- 96 lessons (62 before) in seven parts, in the order of Québec's own French course, from A1 to B1, with one part on how people talk in Québec. Each: the reason in simple words (French in colour, sometimes the same idea in Nepali), small pieces to tap, 5 examples with sound and "Play all, and repeat", then 6 to 8 questions, one per screen. A wrong one comes back once.
- Source `tools/grammar-src.txt` (format at the top), then `tools/build_grammar.py` and `tools/build_phon.py`. Code `js/grammar.js`. `tools/v2/grammar.py` is gone. New ids g63 to g96; the old ids and saved results stay.
- 12 lessons are stops on the road (4th field in the source = after which course lesson).
- `tools/voices/make_clips.py` also makes the grammar sentences. Until those clips are in, the device voice says them.
- Test: `tools/tests/grammar.py`. No French teacher has checked the lessons, and no person has checked the Nepali.

## v5.12.0 (2026-12-25): the app moves
Asked for by the owner with a video about animation tools (GSAP, Lenis, React Bits). None of them is used: the browser does the same without a download, and stays smooth on a phone.
- The road can be dragged (`ride()` in `js/road.js`): `pos` is the stop in front of you, with decimals. `place()` puts stops, trees and labels along the curve. A finished stop starts a ride to the next one, and sparks fly to the new windows. The round arrow brings you back to your stop.
- `js/motion.js`: `turnPage()` slides between screens with view transitions (iPhone 18 and newer; older ones slide only the new screen). `diveInto()` opens a stop from its button. Also: lessons arrive piece by piece, new words rise letter by letter, right answers throw sparks, "5 in a row". The chime climbs with each right answer in a row.
- `js/wave.js`: the wave behind the listen button follows the players by itself. It shows that sound is playing; it does not measure it.
- `js/owl.js`: `owlHtml()`, a snowy owl for a passed test only: short test from 70%, mock test when all four skills reach the goal.
- Vibration works on Android only. Safari on iPhone has no way for it.
- Phones set to "reduce motion" get no movement: always ask `calm()`.
- Tests: `tools/tests/road.py`. The other tests switch the page changes off, because they start one frame later (`turn=True` in `page()` switches them on).

## v5.11.0 (2026-12-25): own voices in the exam listening, and a story
- 441 of 500 listening questions (practice, mock tests, starting test) play our own clips, one voice for each person: `data/voice/exam`, `data/v2/exam-voices.json`. The other 59 have a line that did not pass the check yet; they stay with the device voice as a whole, so a voice never changes in the middle of a talk. New takes: `tools/voices/exam-only.txt` + `exam-run.txt` on branch `exam-voices`, then `exam-collect.txt`.
- Lines are slowed down by level when the voice rushed (A1 14.5 letters a second, up to 17.5 for B2 and above). Each line was checked by a speech recogniser, not by a person.
- "Le carnet rouge", a story in 12 short chapters (A2 to B1): `tools/stories-src.txt`, `tools/build_stories.py`, `js/stories.js`, address `#/story`. Progress in `state.zero` under s01 to s12. In the plan a chapter follows every two everyday lessons; in the Library all are open.
- Tests: `tools/tests/exam.py`, `tools/tests/middle.py`.

## v5.10.0 (2026-12-25): the mock test feels like the real one
All of it is in `js/mock.js` and `mock.css` (moved out of `js/app.js`). Owner asked for: strict clocks, result as NCLC, review that plays missed clips, timed writing and speaking, and three moving parts (score counts up, gauge fills, timer ring shrinks).
- Listening runs by itself: recording once, then the question, then 30 seconds to answer (our number, the exam's exact pace is not published). After the app was closed it waits for one tap, because phones block sound without a tap. The clock never waits.
- Reading: any order, answers can change until the time is up. No level or points are shown during the test.
- Speaking: task 1 2:00, task 2 2:00 to prepare + 3:30, task 3 4:30, each recorded on the device (`m.sRecs`). English is shown only after the test.
- Results: `#/mockresult/<attempt>`, `#/mockreview/...`, `#/mockscore/...`. NCLC tables are those of IRCC (checked 2026-12-25). Points per question are our estimate, and the app says so. The app never grades writing or speaking; a mark is typed in.
- `#/timed`: one writing task (10, 20 or 30 minutes, our split of the 60) or one speaking task. The eight role-plays (`ROLE`) and the texts were not checked by a French teacher.
- Only wrong answers that were given go to the mistake notebook, not the empty ones.
- `merge()` in `js/store.js`: a running test stays on its own device, and answers and texts of both devices are kept.
- Test: `tools/tests/mock.py`.

## v5.9.0 (2026-12-25): everyday lessons after the beginner course
- 25 lessons, A2 to B1, in five parts (town, home, health and services, work, talking about the world). Topics follow levels 2 to 6 of Québec's own French course. Each: tips, 9 words, 3 sentences, a conversation (sound first, words after the questions), a short text, 4 questions, and links to the grammar lessons that go with it.
- Source `tools/middle-src.txt`, then `tools/build_middle.py` (makes `data/v2/middle.json`), `tools/voices/exam_cast.py`, `tools/build_phon.py`. Code: `js/middle.js`, and the step player in `js/zero.js`, which both courses share. Address `#/middle`.
- Progress is in `state.zero` under m01 to m25. `zeroLessons()`, `stage()` and the lights only count the beginner course. The words become cards (pack `middle`). After the beginner course today's plan starts with one everyday lesson a day.
- Conversations and texts play through `playLines()` with ids like `m01-talk`, so clips in `exam-voices.json` are used as soon as they exist. Until then: the device voice.
- Test: `tools/tests/middle.py`. No French teacher has checked these lessons.

## v5.8.0 (2026-12-25): clearer lesson sounds
- Some word clips held the wrong word (the man said "petite" for "aimer"): `make_clips.py` cut slow lists apart and checked the whole list. `tools/voices/check.py` now compares every short clip, sound by sound, with all short words. `redo.py` + `voice-redo.yml` (branch `clear-sounds`, starts when `redo.txt` changes) make new takes, `pack_redo.py` puts the better ones in. 331 clips replaced. Clips that stayed wrong are out; the other person's clip is used then.
- `finish.py` is the last step for every clip: the woman gets back the 2 to 4 kHz range her reference lacks, both are a little louder and start after a short silence. Run it once per clip only (`voices.json` has `finished`).
- Letters in lessons, feed and sound pairs are real people (`setHuman` in `js/speech.js`), for the woman and the man setting.
- Questions by ear use only our own clips (`quizClip`), and say a short word twice, the second time slower (`speakQuiz`). "Slower" is now 0.7 of the normal speed.
- The recogniser is not a person: nobody French has listened to the clips.

## v5.7.0 (2026-12-25): simpler tricky-letters drill, vowels say their own sound
- Drill (`js/tricky.js`): one part per screen and one button, Next. The sound comes back by itself with time to say it. Voice and speed are on every letter screen; nothing to choose on the start page.
- Vowel chart: a tap says the sound alone; the second button says a word with it. é è ou eu oi an on in are short pieces of the woman's real words (`VOWELS` in `tools/human/build_human.py`), chosen with a single-sound recogniser. Making them longer by repeating the steady part gave wrong sounds, so that was dropped; longer spoken clips are being made.

## v5.6.1 (2026-12-25)
Tests closer to the real exam.
- Answers: 348 of the 888 exam-type questions have new wording, so the right answer is no longer usually the longest one. `tools/check.py` now stops a batch where the length of the answers gives them away. Edit questions in `tools/*.py` and `tools/en-src`, then rebuild, never in `data/` only.
- Mock listening, the short timed test and the placement test show the question and answers after the recording, like the computer exam. Normal practice still shows them first.
- Ready for own clips in exam listening (`data/v2/exam-voices.json`, empty for now): one voice for each person, made by `tools/voices/exam_cast.py`, `exam_clips.py` and the workflow `exam-voices.yml` on branch `exam-voices`. Until then the device voice reads the lines.
- Tests: `tools/tests/exam.py`. No French teacher has checked the new answers.

## v5.6.0 (2026-12-25)
Daily drill "Tricky letters" (`js/tricky.js`, `#/tricky`): G and J, H, R, U, Q in small parts, then joined, then repeated. Runs by itself in about 2 minutes, real people at 0.7 speed. On the road once a day after lesson z04 (`ahead()` in `js/road.js`), and in Library. Parts of sounds (zh, ay, sh) are cut from the letter recordings (`PIECES` in `tools/human/build_human.py`). Letters marked as hard get more turns next time.

## v5.5.0 (2026-12-24)
One road through the whole app. The home screen is a road (`js/road.js`): the next stop in front, the following stops up the hill, a city with one window per course word.
- `allStops()` holds the order: lessons, sentence blocks, scenes, first texts, the first sound pairs and the alphabet game, each after the lesson that opens it. `ahead()` decides what is now: first something new, then the word review, then on along the road. Three stops make a day.
- Lessons open with a small guess from pieces (bon + soir), then tips one per screen. Guesses are never scored. Source `tools/guess-src.txt`, made by `tools/build_guess.py` into `data/v2/guesses.json`.
- `js/ding.js`: a chime for right, a low sound for wrong, then the word. Switch in Settings. Silent in the mock tests.
- Tabs: Path, Feed, Library (was Practice), Me (was More). Addresses did not change.
- Lesson ids and saved progress did not change. `js/art.js` is gone; the road draws the city.

## v5.4.0 (2026-12-24)
Charts (`js/charts.js`, `charts.css`, address `#/charts`): alphabet, vowels, small grammar tables. Tap, mouse over, or Play all with time to repeat; "Find it" game. Sound: real people (`data/v2/human.json`, `data/voice/human`, GPL, see its README.txt), made by `tools/human/build_human.py`. être, avoir and l'eau use the computer voice and say so. The pronouns are Lingua Libre links and need internet. No real recording of these sounds alone: é, è, ê, ou, eau, ai, eu, oi, an, on, in. Speakers are not confirmed as Canadian.

## v5.3.0 (2026-12-24)
Search button (top right, `#/search`) and dictionary (`#/dictionary`, `#/word/<french>`): `js/search.js`, `search.css`.
- Finds pages, lessons and words. Words can be typed in French, English, Nepali, or Nepali in English letters. A new page needs a line in PAGES at the top of `js/search.js`.
- Word list: `data/v2/dict.json`, 12,158 words, made by `tools/build_dict.py` from `glossary.json`, `tools/nepali-src.txt`, `tools/dict-src.txt` and `tools/wiktionary-src.tsv`. It is under `later` in the manifest: saved for offline use, but read only when needed.
- The Nepali was written by AI and not checked by a person. 6,843 rarer words (Wiktionary) have no Nepali yet.
- The sheet for a tapped word shows Nepali too. Test: `tools/tests/search.py`.

## v5.2.1 (2026-12-24)
Woman and man voices switched on: 1,688 and 1,685 clips (computer voices, VoxCPM2). Texts without a clip use the device voice. How to make more: tools/voices/README.md.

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

Done in v3.0.0 (was planned for Antigravity): `lingualibre.json` (real recordings), `tatoeba.json` (example
sentences), `glossary.json` (tap-a-word meanings for all words; v3.0.0 has 6,900+ words). Drop each file into `data/v2/`, run `python3 tools/check.py`, bump `CACHE` in `sw.js`, push.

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

## Start from zero: v3.0.0–3.0.1 (Dec 21, 2026)
- For someone who knows no French at all. Path in `js/path.js`: step 0 beginner course → step 1 easy (A1) practice only
  (40 listening + 25 reading) → step 2 full TCF plan with placement test, speaking, writing and weekly mocks.
  More › Settings › My starting point switches it.
- Course: 40 lessons in 4 units (`tools/zero-src.txt` → `python3 tools/build_zero.py` → `data/v2/zero.json`), screens in `js/zero.js`.
  Words from finished lessons become word cards.
- Tap-a-word dictionary: `tools/glossary-src.txt` → `python3 tools/build_glossary.py` → `data/v2/glossary.json`.
- Real recordings (Lingua Libre links) + real sentences (Tatoeba): `tools/v2/*-src.txt` → `python3 tools/v2/media.py`.
- Grammar lessons have English titles (`title_en`).

## Version 4: v4.0.0 (Dec 24, 2026)
- New: Feed (`js/feed.js`), sentence building (`js/build.js`), scenes (`js/scenes.js`), hands-free lessons and daily minute (`js/ear.js`), speaking panel and Nepali/English pronunciation (`js/say.js`), own icons (`js/icons.js`), new design (`styles.css`, bottom of file), font in `fonts/`.
- `js/learn.js` decides what is unlocked. Everything new stays locked until its lesson is done.
- State keys added: `scenes`, `build`, `ear`, `feed`; settings `pron` (both/en/ne) and `accent` (qc/fr). Old progress is kept; course lesson `n01` was added before `z02`, and `z01` moved after the alphabet.
- Tested: all 41 lessons, 19 blocks, 16 scenes, all screens at 360 and 1280 px in 5 progress states, offline, no-voice device, recording.
- Not checked by a teacher: lesson text, Nepali spelling (made by rules from espeak-ng).

## v5.1.0 (Dec 24, 2026)
- Opens from the saved copy (sw.js): with 0.6 s delay per file it took 10 s before and 0.1 s now. New files arrive ONLY
  when `CACHE` in sw.js and `VERSION` in js/app.js are raised together; tools/check.py compares them and the file list.
- The moving parts of the city are small HTML pieces over a still drawing (js/art.js): main-thread work at rest fell from 38% to 1%.
- A lesson remembers where it was left (`tcf-french-place`, this device only). Shorter lesson 1 text. Grammar list as rows.

## v5.0.0 (Dec 24, 2026)
- New look, picked by the owner: colour tiles in an evening Montréal. Colours, spacing and type are in `look.css` (loads after `styles.css`), movement in `js/motion.js`, the city picture in `js/art.js`, headline font Gabarito (OFL, `fonts/OFL-Gabarito.txt`).
- Evening is the standard theme; Light is a choice in Settings. `body[data-page]` is the open tab, `body.focus` is a lesson that fills the screen.
- Lists on Today and Practice become tiles by CSS alone (`.rows` without `.list`); `data-k` picks the colour.

## v4.0.3 (Dec 23, 2026)
- The v4.0.2 sounds had stray bits ("ee" sounded like "pin"; the owner heard it). All remade and checked with a speech recogniser: `tools/sounds/README.md`. K, Q, i, an, on, in use the device voice, slower and twice.
- Lesson 1 word button now says it is a whole word, colours the sound and shows how to say it.

## v4.0.2 (Dec 23, 2026)
- Bug found by the owner on his iPhone: the phone's voice read a lone "é" as "l'accent aigu". Single sounds and letter names now play from our own long clips (`~` keys in `data/v2/clips.json`, made in `tools/build_clips.py` from exact phonemes), twice, on every device (`speakSound` in `js/speech.js`).
- Lesson 1: a real person says each sound inside a word (`ex` in zero.json).
- Speed slider on lesson, sentence, scene and listening screens and in Settings (`state.settings.pace`, `speedHtml()` in `js/say.js`).
- Browser tests are now in `tools/tests/`.

## v4.1.0: practice features (Dec 24, 2026)
- The code for the two Canadian voices is in, but switched off until all clips exist: add `"voices": "data/v2/voices.json"` to `data/manifest.json` to turn it on.
- New `js/practice.js`: Listen and answer, Sound pairs, Type what you hear, Words you miss, Your first texts (`data/v2/first-texts.json`), Short timed test (12 questions, 15 min). `js/recbox.js`: record a longer answer (speaking questions, mock speaking).
- Everything draws from finished lessons (`knownItems()` in `js/learn.js`). Tools open after n01, z01 or z09. One short practice a day is in the beginner plan.
- Words you miss: a wrong answer in a lesson, practice, Feed quiz or word card puts the word in `state.missed`, and its word card comes back at once. It leaves after right answers on two different days.
- Repeat after me and Speaking phrases: record and compare with the model. The old closeness percentage is gone (owner wants no pronunciation scores).
- Practice and Progress pages rebuilt. State keys added: `missed`, `rounds`; both are merged between devices.
- Not checked by a teacher: the first-text examples and the pair word meanings.
