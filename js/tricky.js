// The two-minute drill for the letters that are hard for the learner: G and J, H, R, U, Q (U first, because Q is k + U).
// One small thing on each screen: a part, then the next part, then both joined. The sound comes back by itself with time to say it,
// so there is only one button, Next. (The first version had five letters and three buttons on every screen: the owner found it disorganized.)
// Sounds are real people at 0.7 speed. The app never judges how the learner speaks; it only asks what they hear.
import { state, save, today, dayRec, bump } from './store.js';
import { $, esc, render, onLeave, shuffle } from './ui.js';
import { icon } from './icons.js';
import { ding } from './ding.js';
import { saveRound, roundsOf } from './learn.js';
import { LETTERS, sound, halt, wait, keepClips } from './charts.js';

// A step: what to do, a hint, the sounds in order, what to show, the lips (wide, or closing to a circle).
// join: from the second time on, only the finished letter comes back.
const S = (show, text, hint, snd = [], lips = '') => ({ show, text, hint, snd, lips });
const J = (...a) => ({ ...S(...a), join: true });
export const DRILL = [
  { id: 'GJ', name: 'G and J', steps: [
    S('zh', 'Hum and say “zh”', 'The middle of the English word “measure”.', ['+zh']),
    J('zh + ay', 'Join them: G', 'G rhymes with “day”.', ['+zh', '+ay', 'gé']),
    J('zh + ee', 'Join them: J', 'J rhymes with “see”.', ['+zh', 'i', 'ji'])], ask: [['G', 'J'], ['J', 'G']] },
  { id: 'H', name: 'H', steps: [
    S('ah', 'Open your mouth: “ah”', 'As in “father”.', ['a']),
    S('sh', 'Now “sh”', 'As in “fish”. Round your lips a little. It is not s.', ['+sh']),
    J('ah + sh', 'Join them: H', 'ahsh, आश्', ['a', '+sh', 'ache'])], ask: [['H', 'S']] },
  { id: 'R', name: 'R', steps: [
    S('eh', 'Say “air”, but stop before the r', 'Only the start stays: “eh”.'),
    S('r', 'Gargle softly, without water', 'The tip of your tongue stays down. The sound comes from the throat.'),
    J('eh + r', 'Join them: R', 'Listen for the soft end.', ['erre'])], ask: [['R', 'L']] },
  { id: 'U', name: 'U', steps: [
    S('ee', 'Say “ee” and hold it', 'As in “see”.', ['i'], 'wide'),
    S('ee → ü', 'Tongue still. Push your lips into a small circle', 'Like a kiss. The sound changes by itself.', ['i', 'u'], 'close'),
    J('ü', 'Now start with the small circle', 'Say “ee” inside it. Not “oo”.', ['u'], 'round')], ask: [['U', 'I']] },
  { id: 'Q', name: 'Q', steps: [
    S('key', 'Say the English word “key”', 'Hold the end: “keeee”.', [], 'wide'),
    S('key → kü', 'Say it again, and push your lips into a small circle', 'Do not move your tongue.', ['u'], 'close'),
    J('k + ü', 'Join them: Q', 'Not “koo”. Lips in a circle from the start.', ['u', 'ku'], 'round')], ask: [['Q', 'K']] },
];
const byKey = Object.fromEntries(LETTERS.map(x => [x.k, x]));
export const trickyDone = (day = today()) => roundsOf('tricky').some(r => r.date === day);
const PREF = 'tcf-french-tricky-slow'; const slowOn = () => { try { return localStorage.getItem(PREF) !== '0'; } catch { return true; } };
const mouth = l => (l ? `<svg class="dmouth ${l}" viewBox="0 0 120 70" role="img" aria-label="${l === 'wide' ? 'Lips wide, like a smile' : 'Lips in a small circle'}"><ellipse class="lip" cx="60" cy="35" rx="50" ry="17"/><ellipse class="gap" cx="60" cy="35" rx="38" ry="6"/></svg>` : '');

// Every screen in order. A letter ends with "which one do you hear?".
const SCREENS = DRILL.flatMap(d => [...d.steps.map(s => ({ d, s })), ...d.ask.map(q => ({ d, q }))]);

export function screenTricky() {
  const opt = { back: '#/charts', tab: 'practice' }; const hard = new Set(roundsOf('tricky').pop()?.hard || []);
  let at = 0, run = 0, right = 0, asked = 0;
  const live = me => me === run; const halted = () => { run++; halt(); };
  const speed = () => (slowOn() ? .7 : 1);
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${at + 1}" aria-valuemax="${SCREENS.length}"><i style="width:${Math.round((at + 1) / SCREENS.length * 100)}%"></i></div>`;
  // Voice and speed, on every letter screen. A change is heard at once: replay plays this screen's sound again.
  const pair = (name, key, now, list) => `<div class="teacher" role="group" aria-label="${name}">${list.map(([k, n]) => `<button data-${key}="${k}" aria-pressed="${now === k}">${n}</button>`).join('')}</div>`;
  const setRow = () => `<div class="dset">${pair('Voice', 'teacher', state.settings.teacher === 'm' ? 'm' : 'w', [['w', 'Woman'], ['m', 'Man']])}${pair('Speed', 'slow', slowOn() ? '1' : '0', [['1', 'Slow'], ['0', 'Normal']])}</div>`;
  const onSet = replay => {
    document.querySelectorAll('.dset button').forEach(b => b.onclick = () => {
      if (b.dataset.slow) { try { localStorage.setItem(PREF, b.dataset.slow); } catch { } document.querySelectorAll('[data-slow]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
      if (!(b.dataset.teacher && $('#hear'))) setTimeout(replay);   // after app.js saved the voice; it also presses #hear itself
    });
  };
  const label = d => `<p class="dname">${d.id === 'GJ' ? 'The letters G and J' : `The letter ${d.name}`}</p>`;

  const intro = () => {
    render('Tricky letters', `<section class="guess"><p class="bits"><span>Five sounds, two minutes</span></p><h2>Listen. Then say it out loud.</h2></section>
      <button class="primary wide startbtn" id="go">Start</button>`, opt);
    $('#go').onclick = () => { at = 0; right = asked = 0; show(); };
  };
  const show = () => { halted(); const x = SCREENS[at]; if (!x) finish(); else if (x.q) question(x); else step(x); };
  const next = () => { at++; show(); };

  // One part. The sound plays, "Your turn", and again. After some turns it rests; a tap on the card brings it back.
  const step = ({ d, s }) => {
    const heard = s.snd.length > 0;
    render('Tricky letters', `${top()}${setRow()}<section class="learncard dcard">${label(d)}<div class="dmid"><div class="dbig" lang="fr">${esc(s.show)}</div>${mouth(s.lips)}<h2>${esc(s.text)}</h2><p>${esc(s.hint)}</p></div>
      ${heard ? `<button class="dturn" id="turn"><i></i><span></span></button>` : ''}</section><button class="primary wide startbtn" id="nx">Next</button>`, opt);
    $('#nx').onclick = next; if (!heard) return onSet(() => { });
    const say = (t, ms) => { const el = $('#turn'); el.classList.remove('on'); el.querySelector('span').innerHTML = t; if (ms) { el.style.setProperty('--ms', ms + 'ms'); el.offsetWidth; el.classList.add('on'); } };
    const play = async () => {
      halted(); const me = run, n = s.join ? (hard.has(d.id) ? 10 : 6) : 3;
      for (let i = 0; i < n; i++) {
        say('Listen'); const list = s.join && i ? s.snd.slice(-1) : s.snd; const big = $('.dbig'); big.classList.remove('beat'); big.offsetWidth; big.classList.add('beat');
        for (const [k, x] of list.entries()) { if (k) { await wait(220); if (!live(me)) return; } await sound(x, speed()); if (!live(me)) return; }
        const ms = list.length > 1 ? 1900 : 1500; say('Your turn', ms); await wait(ms); if (!live(me)) return;
      }
      say(`${icon('sound')} Hear it again`);
    };
    $('#turn').onclick = play; onSet(play); play();
  };

  const question = ({ d, q }) => {
    const me = run, want = q[0]; asked++; const play = () => { halt(); sound(byKey[want].snd, speed()); };
    render('Tricky letters', `${top()}${setRow()}<section class="guess dask"><button class="hearbig" id="hear" aria-label="Listen again">${icon('sound')}</button><h2>Which one do you hear?</h2></section>
      <div class="dpick">${shuffle(q).map(k => `<button class="pairbtn" data-k="${k}"><b lang="fr">${k}</b></button>`).join('')}</div>`, opt);
    $('#hear').onclick = play; onSet(() => { if (!$('#hear')?.disabled) play(); }); play(); const all = [...document.querySelectorAll('.dpick [data-k]')];
    all.forEach(b => b.onclick = async () => {
      const ok = b.dataset.k === want; if (ok) right++; halt(); ding(ok); $('#hear').disabled = true; all.forEach(x => { x.disabled = true; if (x.dataset.k === want) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      $('.dask h2').textContent = ok ? 'Yes' : `It was ${want}: “${byKey[want].en}”`; if (!ok) { await wait(520); if (!live(me)) return; await sound(byKey[want].snd, speed()); } await wait(ok ? 750 : 900); if (live(me)) next();
    });
  };

  const finish = () => {
    saveRound('tricky', right, asked, { hard: [] }); const mine = roundsOf('tricky').pop(); dayRec(); bump('tricky'); save();
    render('Tricky letters', `<section class="guess"><p class="bits"><span>Done for today. You heard ${right} of ${asked}.</span></p><h2>Which ones still feel hard?</h2>
      <div class="dhard">${DRILL.map(d => `<button data-h="${d.id}" aria-pressed="false">${d.name}</button>`).join('')}</div><p class="muted">Tap them to get more turns next time.</p></section><a class="btn primary wide startbtn" href="#/today">Done</a>`, opt);
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); mine.hard = on ? [...mine.hard, b.dataset.h] : mine.hard.filter(x => x !== b.dataset.h); mine.at = Date.now(); save(); });
  };
  onLeave(halted); intro(); keepClips(['+zh', '+ay', '+sh', 'gé', 'ji', 'i', 'a', 'ache', 'erre', 'u', 'ku', 'esse', 'elle', 'ka']);
}
