// Type like in the exam (#/typing): the French Canadian keyboard, key by key, then words, sentences and a whole message with the clock.
// The writing part is typed. Concordia, a centre in Montréal, says on its page that all its computers have a French Canadian keyboard and no other (read on 2026-12-25);
// other centres have an English one. The makers of the test told a newspaper (The Connexion) that buttons for special letters are on the screen too.
// The page works with any keyboard: it looks at the place of a key, not at what is printed on it, so an English keyboard behaves like the French one.
// Two layouts: A = Canadian Multilingual Standard (CSA), B = Canadian French. Letters, é, ^ and the apostrophe are the same on both.
// Progress is kept in state.zero under "ty-1" to "ty-8". Settings: keys = 'a' or 'b', keysOn = use them in every writing box.
import { state, save, today, dayRec, bump } from './store.js';
import { $, esc, render, onLeave, toast } from './ui.js';
import { art, mark, fin } from './social.js';
import { ding, hush } from './ding.js';

const NUM = (s) => Object.fromEntries('1234567890'.split('').map((n, i) => ['Digit' + n, [n, s[i]]]));
const ABC = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map(x => ['Key' + x.toUpperCase(), [x, x.toUpperCase()]]));
// [alone, with Shift]. A sign after D waits for the next letter: ^ then e makes ê.
const SAME = { ...ABC, Minus: ['-', '_'], Equal: ['=', '+'], Semicolon: [';', ':'], Slash: ['é', 'É'], Space: [' ', ' '] };
export const KEYS = {
  a: { ...SAME, ...NUM('!@#$%?&*()'), Backquote: ['/', '\\'], BracketLeft: ['D^', 'D¨'], BracketRight: ['ç', 'Ç'], Quote: ['è', 'È'], Backslash: ['à', 'À'], IntlBackslash: ['ù', 'Ù'], Comma: [',', "'"], Period: ['.', '"'] },
  b: { ...SAME, ...NUM('!"/$%?&*()'), Backquote: ['#', '|'], BracketLeft: ['D^', 'D^'], BracketRight: ['D¸', 'D¨'], Quote: ['D`', 'D`'], Backslash: ['<', '>'], IntlBackslash: ['«', '»'], Comma: [',', "'"], Period: ['.', '.'] },
};
const JOIN = { '^': 'aâeêiîoôuû', '¨': 'eëiïuü', '`': 'aàeèuù', '¸': 'cç' };
const joined = (d, c) => { const J = JOIN[d], k = J.indexOf(c.toLowerCase()); if (k < 0 || k % 2) return ''; return c === c.toLowerCase() ? J[k + 1] : J[k + 1].toUpperCase(); };
export const layout = () => (state.settings.keys === 'b' ? 'b' : 'a');

// Which keys make a letter: [{ code, shift }], one key, or two for a letter with an accent key.
export function way(ch, L = KEYS[layout()]) {
  const key = c => { for (const [code, v] of Object.entries(L)) { const s = v.indexOf(c); if (s >= 0) return { code, shift: s === 1 && v[0] !== v[1] }; } return null; };
  const one = key(ch); if (one) return [one];
  for (const [d, J] of Object.entries(JOIN)) { const k = J.indexOf(ch.toLowerCase()); if (k % 2 === 1) { const a = key('D' + d), b = key(ch === ch.toLowerCase() ? J[k - 1] : J[k - 1].toUpperCase()); if (a && b) return [a, b]; } }
  return null;
}
// One press of a key. mem.dead remembers the accent that waits. Returns the letter, '' while an accent waits, null for a key without a letter.
export function stroke(mem, code, shift, L = KEYS[layout()]) {
  const v = L[code]?.[shift ? 1 : 0]; if (v === undefined) return null;
  if (v.length === 2) { mem.dead = v[1]; return ''; }
  const d = mem.dead; mem.dead = ''; return d ? joined(d, v) || (v === ' ' ? d : v) : v;
}
const caps = (e, code) => e.shiftKey !== (e.getModifierState?.('CapsLock') && (/^Key/.test(code) || /^[éèàçù]$/.test(KEYS[layout()][code]?.[0] || '')));
const ownKeys = () => !matchMedia('(pointer:coarse)').matches;      // a phone sends keys too, but they are not places

// ---------- The keyboard of the exam in every writing box ----------
const mem = { dead: '' }; let told = false;
export function typeInto(e) {
  const t = e.target; if (!state.settings.keysOn || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !e.code || !ownKeys()) return false;
  if (!t?.matches?.('textarea[lang=fr],input[type=text][lang=fr]') || t.disabled || t.readOnly) return false;
  const c = stroke(mem, e.code, caps(e, e.code)); if (c === null) return false;
  e.preventDefault(); if (!told) { told = true; toast('The French Canadian keys are on. You can switch them off under “Type like in the exam”.'); }
  if (c) { t.setRangeText(c, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); } return true;
}
export const initTyping = () => document.addEventListener('keydown', typeInto, true);

// ---------- The keyboard as a picture ----------
const row = s => s.split(' ').map(x => { const [code, w] = x.split(':'); return [code, +(w || 1)]; });
const ROWS = ['Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Back:2', 'Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Enter:1.5',
  'Caps:1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Backslash Enter:1.25', 'Shift:1.25 IntlBackslash KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash Shift:2.75', 'None:3.5 Space:7 None:4.5'].map(row);
const NAME = { Back: '⌫', Tab: 'Tab', Caps: 'Caps', Enter: '↵', Shift: 'Shift', None: '' };
// The keys that are somewhere else, or do something else, than on an English keyboard.
const US = { Backquote: '`~', Digit2: '2@', Digit3: '3#', Digit6: '6^', BracketLeft: '[{', BracketRight: ']}', Quote: "'\"", Backslash: '\\|', IntlBackslash: '\\|', Comma: ',<', Period: '.>', Slash: '/?' };
const face = v => v.replace(/^D/, '');
export function board(L = KEYS[layout()], hot = []) {
  const on = c => hot.some(h => h.code === c || (h.shift && c === 'Shift'));
  return `<div class="kb" role="group" aria-label="Keyboard">${ROWS.map(R => `<div>${R.map(([c, w]) => {
    const v = L[c], letter = /^Key/.test(c), moved = v && US[c] && US[c] !== v.join('');
    if (c === 'None') return `<i style="flex:${w}"></i>`;
    return `<button type="button" data-k="${c}" tabindex="-1" style="flex:${w}" class="${v ? '' : 'fn'} ${moved ? 'new' : ''} ${on(c) ? 'hot' : ''}" aria-label="${v ? (c === 'Space' ? 'Space' : esc(face(v[0]))) : c}">${v ? (c === 'Space' ? '' : letter ? v[1] : `${v[1] !== v[0] && v[1].toLowerCase() !== v[0] ? `<small>${esc(face(v[1]))}</small>` : ''}${esc(/^[éèàçù]$/.test(v[0]) ? v[1] : face(v[0]))}`) : NAME[c]}</button>`;
  }).join('')}</div>`).join('')}</div>`;
}

// ---------- What you type ----------
const W = s => s.split('|').map(x => x.split('=').map(y => y.trim()));
export const LESSONS = [
  { name: 'The é key', keys: 'é', tip: 'É stands right of the period, where an English keyboard has the question mark. It is the accent you need most.', say: 'One key, no Shift.', items: W("café=coffee|thé=tea|été=summer|école=school|bébé=baby|année=year|marché=market|métro=subway|fatigué=tired|numéro=number|santé=health|université=university") },
  { name: 'è and à', keys: 'èà', tip: { a: 'È stands right of the semicolon. À is the next one, just left of Enter. On an English keyboard you press the key above Enter for à.', b: 'First press the ` key right of the semicolon. Nothing shows yet. Then press e or a.' }, items: W("mère=mother|père=father|frère=brother|très=very|après=after|problème=problem|première=first|à=to, at|là=there|voilà=here it is|déjà=already|à gauche=on the left") },
  { name: 'The hat: ê, ô, î, û', keys: 'êô', tip: 'The ^ key is right of P. Press it first. Nothing shows yet. Then press the letter. With Shift you get two dots for ë and ï.', tipB: 'The ^ key is right of P. Press it first. Nothing shows yet. Then press the letter. For two dots, as in ë, press Shift and the key right of it.', items: W("être=to be|fête=party|même=same|tête=head|hôtel=hotel|bientôt=soon|hôpital=hospital|août=August|connaître=to know somebody|arrêt=stop|Noël=Christmas|maïs=corn") },
  { name: 'The ç', keys: 'ç', tip: { a: 'Ç has its own key, two to the right of P.', b: 'First press the ¸ key, two to the right of P. Then press c.' }, items: W("ça=that|français=French|garçon=boy|leçon=lesson|reçu=receipt|façon=way|déçu=disappointed|ça va=I am fine|commerçant=shopkeeper|je commençais=I was starting") },
  { name: 'The apostrophe', keys: "'", tip: 'Hold Shift and press the comma. You need it in almost every sentence.', items: W("j'ai=I have|c'est=it is|l'école=the school|d'accord=okay|aujourd'hui=today|j'habite=I live|l'hôpital=the hospital|n'est pas=is not|l'année=the year|qu'est-ce que=what|d'habitude=usually|s'il vous plaît=please") },
  { name: 'Signs, numbers, big letters', keys: '?:À', tip: 'The question mark is Shift and 6. The colon is Shift and the semicolon key. Hold Shift for É, À and Ç too: a French text keeps the accents on big letters.', items: W("Merci !=Thank you!|Combien ?=How much?|Ça va ?=How are you?|À bientôt !=See you soon!|École fermée=School closed|Prix : 45 $=Price: 45 dollars|le 3 août=August 3|14 h 30=2:30 p.m.|Été 2027=Summer 2027|Bonjour, Marie !=Hello, Marie!") },
  { name: 'Sentences for a message', keys: '', tip: 'Now everything together. Look at the text and not at your hands. If you stop, the next key lights up.', items: W("Bonjour Léa, ça va ?=Hi Léa, how are you?|Je t'écris pour t'inviter à ma fête.=I am writing to invite you to my party.|Elle commence à 18 h, après le travail.=It starts at 6 p.m., after work.|Peux-tu apporter un gâteau ?=Can you bring a cake?|J'habite près de l'hôpital.=I live near the hospital.|Je suis désolé, je ne peux pas venir.=I am sorry, I can't come.|À mon avis, c'est une bonne idée.=In my opinion, it is a good idea.|Merci beaucoup et à bientôt !=Thanks a lot and see you soon!") },
  { name: 'A whole message', keys: '', clock: true, tip: 'About 60 words, like the shortest text of the exam. The clock starts with your first key and shows how fast you type.', items: W("Bonjour Karim,=Hello Karim,|J'ai trouvé un appartement près de l'école.=I found an apartment near the school.|Il est petit, mais très clair, et le loyer est de 950 $ par mois.=It is small but very bright, and the rent is 950 dollars a month.|Je déménage le 3 août.=I am moving on August 3.|Est-ce que tu peux m'aider ?=Can you help me?|J'ai besoin d'une voiture et de deux amis.=I need a car and two friends.|Après, je vous invite à manger une pizza chez moi.=Afterwards I invite you for a pizza at my place.|Réponds-moi vite, s'il te plaît !=Answer me quickly, please!|Merci d'avance et à bientôt,=Thanks in advance and see you soon,|Nadia=Nadia") },
];
const id = n => `ty-${n}`, tipOf = x => (typeof x.tip === 'string' ? (layout() === 'b' && x.tipB) || x.tip : x.tip[layout()]);
export const typingDone = () => LESSONS.filter((x, i) => state.zero[id(i + 1)]).length;
const words = s => s.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
// The three texts of the exam have at least 60, 120 and 120 words.
const need = wpm => Math.max(1, Math.round(300 / wpm));

function screenList() {
  const L = layout(), nx = LESSONS.findIndex((x, i) => !state.zero[id(i + 1)]), best = Math.max(0, ...LESSONS.map((x, i) => (x.clock && state.zero[id(i + 1)]?.wpm) || 0));
  render('Type like in the exam', `<section class="lead"><h2>The keyboard of the exam</h2><p>You type your three texts. One centre in Montréal has a French Canadian keyboard on every computer, others have an English one. The letters stand where you know them. Only the accents and a few signs moved.</p></section>
    <a class="btn primary wide startbtn" href="#/typing/${nx < 0 ? LESSONS.length : nx + 1}">${nx < 0 ? 'Type the message again' : nx ? 'Next' : 'Start'}${nx < 0 ? '' : `: ${esc(LESSONS[nx].name)}`}</a>
    ${best ? `<p class="center muted">Your best: <b>${best} words a minute</b>. The three texts need at least 300 words, so about ${need(best)} of the 60 minutes go into typing.</p>` : ''}
    <section class="group"><h3>Your keyboard</h3><div class="tabs2" role="group" aria-label="Kind of keyboard"><button data-l="a" class="${L === 'a' ? 'on' : ''}" aria-pressed="${L === 'a'}">Keys È, À, Ç</button><button data-l="b" class="${L === 'b' ? 'on' : ''}" aria-pressed="${L === 'b'}">Keys ^, \`, ¸</button></div>
      ${board()}<p class="small muted">Two kinds are common. Look at the key right of the semicolon: it shows È or \`. If you don't know what your centre has, learn the first kind. É, ^ and the apostrophe are the same on both. The coloured keys are different from an English keyboard.</p></section>
    <section class="group"><h3>Eight short lessons</h3><ul class="rows list">${LESSONS.map((x, i) => { const d = state.zero[id(i + 1)]; return `<li><a class="zrow" href="#/typing/${i + 1}">${art(x.clock ? 'stopw' : i === 6 ? 'bubble' : 'keys', x.clock ? 'sun' : i % 2 ? 'sand' : 'teal', mark(!!d))}<span class="grow">${esc(x.name)}<span class="small muted sub">${d ? `${d.wpm} words a minute` : `<span lang="fr">${x.items.slice(0, i > 5 ? 1 : 3).map(w => esc(w[0])).join(', ')}</span>`}</span></span></a></li>`; }).join('')}</ul></section>
    <section class="group nophone"><h3>In the whole app</h3><label class="check"><input type="checkbox" id="kon" ${state.settings.keysOn ? 'checked' : ''}><span>Use these keys in every writing box<span class="small muted sub">For a computer with an English keyboard. Press / and you get é, as in the exam.</span></span></label></section>
    <details class="later"><summary>If your centre has an English keyboard</summary><div class="card"><p>The test shows buttons for the special letters on the screen. On Windows you can also hold Alt and type a number on the right side of the keyboard:</p><table class="sc"><tbody>${[['é', 130, 'è', 138], ['à', 133, 'ç', 135], ['ê', 136, 'ô', 147], ['î', 140, 'û', 150], ['ù', 151, 'É', 144]].map(([a, n, b, m]) => `<tr><td lang="fr"><b>${a}</b></td><td>Alt + ${n}</td><td lang="fr"><b>${b}</b></td><td>Alt + ${m}</td></tr>`).join('')}</tbody></table></div></details>
    <p class="small muted">Ask your centre which keyboard it has. Read here: <a href="https://www.concordia.ca/fr/formation-continue/tests-linguistiques/test-tcf.html" target="_blank" rel="noopener">Concordia, about its computers</a>.</p>`, { back: '#/practice', tab: 'practice' });
  document.querySelectorAll('#view [data-l]').forEach(b => b.onclick = () => { state.settings.keys = b.dataset.l; save(); const y = scrollY; screenList(); scrollTo(0, y); });
  $('#kon').onchange = e => { state.settings.keysOn = e.target.checked; save(); };
}

function screenType(n) {
  const X = LESSONS[n - 1], opt = { back: '#/typing', tab: 'practice' }, my = { dead: '' }; let k = -1, at = 0, miss = 0, keys = 0, ms = 0, t0 = 0, shift = false, own = false, timer = 0, busy = false;
  const all = X.items.reduce((a, w) => a + words(w[0]), 0);
  const speed = () => (ms ? Math.max(1, Math.round(X.items.slice(0, k).reduce((a, w) => a + words(w[0]), 0) / (ms / 6e4))) : 0);
  const intro = () => {
    const hot = [...X.keys].flatMap(c => (way(c) || []).slice(0, X.keys.length > 1 && way(c).length > 1 ? 1 : 2));
    render(X.name, `<section class="learncard typo"><h2>${esc(X.name)}</h2>${X.keys ? `<div class="kbig" lang="fr">${[...X.keys].map(c => `<span>${esc(c)}</span>`).join('')}</div>` : art(X.clock ? 'stopw' : 'bubble', 'sun', 'big')}<p>${esc(tipOf(X))}</p>${board(undefined, hot)}
      <p class="small muted phoneonly">Best on a computer. On a phone, tap the keys of the picture, or use your own keyboard and hold down e to get é.</p></section><div class="navrow"><button class="primary grow" id="go">Type them</button></div>`, opt);
    $('#go').onclick = () => { k = 0; item(); };
  };
  // The next key lights up: at once in the first lessons, later only when you stop for a moment.
  const show = () => {
    const s = X.items[k][0], T = $('#tt'); if (!T) return;
    T.innerHTML = [...s].map((c, i) => `<span class="${i < at ? 'ok' : i === at ? 'at' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('').replace(/&nbsp;<\/span>/g, ' </span><wbr>');
    clearTimeout(timer); const light = () => { const w = at < s.length ? way(s[at]) : null, h = w ? [my.dead && w.length > 1 ? w[1] : w[0]] : []; document.querySelectorAll('.kb .hot').forEach(b => b.classList.remove('hot'));
      if (h.length && !own) document.querySelectorAll('.kb [data-k]').forEach(b => { if (b.dataset.k === h[0].code || (h[0].shift && b.dataset.k === 'Shift')) b.classList.add('hot'); }); };
    if (n < 7) light(); else { document.querySelectorAll('.kb .hot').forEach(b => b.classList.remove('hot')); timer = setTimeout(light, 1500); }
    const w = $('#wait'); if (w) w.textContent = my.dead ? `${my.dead} is waiting for its letter` : '';
  };
  const item = () => {
    at = 0; my.dead = ''; t0 = 0; busy = false;
    render(X.name, `<div class="zbar" role="progressbar" aria-label="Line ${k + 1} of ${X.items.length}" aria-valuenow="${k + 1}" aria-valuemax="${X.items.length}"><i style="width:${Math.round(k / X.items.length * 100)}%"></i></div>
      <div class="tword ${X.items[k][0].length > 14 ? 'long' : ''}" id="tt" lang="fr" aria-label="${esc(X.items[k][0])}"></div><p class="muted tmean">${esc(X.items[k][1])}</p><p class="small tnote" id="wait" role="status"></p>
      ${own ? '' : board()}<div class="tfoot"><span class="muted small">${ms ? `${speed()} words a minute` : 'Type what you see'}</span><button class="ghost phoneonly" id="mine">${own ? 'Tap the picture instead' : 'Use my own keyboard'}</button></div><input id="own" class="ownkeys" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type here">`, opt);
    show(); const O = $('#own'); if (own) O.focus({ preventScroll: true });
    O.oninput = () => { const v = O.value; O.value = ''; [...v].forEach(c => feed(c.replace(/[’‘]/, "'").replace(/\u00a0/, ' '))); };
    $('#mine').onclick = () => { own = !own; item(); };
    document.querySelectorAll('.kb [data-k]').forEach(b => b.onclick = () => { const c = b.dataset.k; if (c === 'Shift') { shift = !shift; document.querySelectorAll('.kb [data-k=Shift]').forEach(x => x.classList.toggle('down', shift)); return; } hit(c, shift); shift = false; document.querySelectorAll('.kb .down').forEach(x => x.classList.remove('down')); });
  };
  const hit = (code, sh) => {
    const c = stroke(my, code, sh); if (c === null) return;
    const b = document.querySelector(`.kb [data-k="${code}"]`); if (b) { b.classList.remove('tapped'); void b.offsetWidth; b.classList.add('tapped'); }
    if (c === '') { const w = way(X.items[k][0][at] || ''); if (!t0) t0 = Date.now(); if (!w || w.length < 2 || w[0].code !== code || w[0].shift !== sh && KEYS[layout()][code][0] !== KEYS[layout()][code][1]) { my.dead = ''; wrong(); } show(); return; } feed(c);
  };
  const wrong = () => { miss++; const T = $('#tt'); if (T) { T.classList.remove('no'); void T.offsetWidth; T.classList.add('no'); } };
  const feed = c => {
    if (busy || k < 0 || k >= X.items.length) return; const s = X.items[k][0]; if (!t0) t0 = Date.now();
    if (c !== s[at]) { wrong(); show(); return; }
    at++; keys++; show();
    if (at === s.length) { busy = true; ms += Math.max(400, Date.now() - t0); k++; setTimeout(() => (k < X.items.length ? item() : end()), 260); }
  };
  const onKey = e => {
    if (k < 0 || k >= X.items.length || e.ctrlKey || e.metaKey || e.altKey || !e.code || !ownKeys()) return; if (e.code === 'Backspace' || (KEYS[layout()][e.code] && !busy)) { e.preventDefault(); e.stopImmediatePropagation(); }
    if (KEYS[layout()][e.code] && !e.repeat && !busy) hit(e.code, caps(e, e.code));
  };
  const end = () => {
    clearTimeout(timer); const wpm = Math.max(1, Math.round(all / (ms / 6e4))), old = state.zero[id(n)], pc = Math.round(keys / (keys + miss) * 100);
    state.zero[id(n)] = { date: today(), right: keys, of: keys + miss, wpm: Math.max(wpm, old?.wpm || 0), n: (old?.n || 0) + 1 }; bump('drills'); dayRec(); save(); ding(true);
    render('Well typed', `${fin({ stop: { kind: 'writing' }, right: keys, of: keys + miss, title: miss ? `${pc} of 100 keys right` : 'Every key right!', text: X.clock ? `${wpm} words a minute. The three texts of the exam need at least 300 words, so at this speed typing takes about ${need(wpm)} of the 60 minutes.${wpm < 15 ? ' Type this message once a week and it goes down fast.' : ''}` : `${wpm} words a minute${old?.wpm && wpm > old.wpm ? `. Last time it was ${old.wpm}` : ''}.` })}
      <div class="ends">${LESSONS[n] ? `<a class="btn wide primary startbtn" href="#/typing/${n + 1}">Next: ${esc(LESSONS[n].name)}</a>` : '<a class="btn wide primary startbtn" href="#/writing">Write your own text</a>'}<button class="wide" id="again">Once more</button><a class="btn wide" href="#/typing">All lessons</a></div>`, opt);
    $('#again').onclick = () => screenType(n);
  };
  window.addEventListener('keydown', onKey, true); onLeave(() => { window.removeEventListener('keydown', onKey, true); clearTimeout(timer); hush(); }); intro();
}
export function screenTyping(n) { return LESSONS[n - 1] ? screenType(+n) : screenList(); }
