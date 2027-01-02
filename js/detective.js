// The Game (owner, 2026-12-30): a detective story in French. #/game = the cases and the notebook, #/case/c1 = one case, which fills the phone.
// The cases stand in data/v2/cases.json, their voices, lips and pictures in data/v2/case-media.json (tools/voices/case_clips.py, tools/pictures/case.py).
// The pause button stops everything at any moment: movement, voice, noises and the clock. All of it hangs on one clock of the game (G.t), which stands still then. While it stands still,
// every word on the screen is there with how to say it, and a tap says it slowly. A tap on any French word does the same.
// Nothing is closed, and nobody loses: a wrong answer is explained and costs a few seconds. When the clock is at zero, the train waits.
import { state, save, today, dayRec, bump } from './store.js';
import { $, esc, render, onLeave, shuffle, fmtTime } from './ui.js';
import { speak, stop, atPace, heard, guardSound, SLOW, SILENCE, isIOS } from './speech.js';
import { watch } from './wave.js';
import { dealt } from './motion.js';
import { loud } from './people.js';
import { pronHtml, speedHtml, numFr } from './say.js';
import { lookup } from './tap.js';
import { ding, hush, fanfare } from './ding.js';
import { markMissed, markKnown, missedOpen } from './learn.js';
import { noise, under, quiet, hold } from './noises.js';
import { drive } from './chase.js';

let D = null, M = null, G = null;
const load = async () => { if (!D || !M) [D, M] = await Promise.all(['cases', 'case-media'].map(f => fetch(`data/v2/${f}.json`, { signal: AbortSignal.timeout?.(40000) }).then(r => { if (!r.ok) throw new Error('Could not load the game'); return r.json(); }))); };
const pic = n => M.pics.dir + n, STILL = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const I = { x: '<path d="M6 6l12 12M18 6 6 18"/>', snd: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', train: '<rect x="5.500" y="4" width="13" height="12.500" rx="3"/><path d="M5.500 11h13M8.500 20l1.500-3M15.500 20 14 17"/>', pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3.400"/>', play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', L: '<path d="M19 20v-6a4 4 0 0 0-4-4H5M9.500 5.500 5 10l4.500 4.500"/>', S: '<path d="M12 20V4.500M6.500 10 12 4.500l5.500 5.500"/>', R: '<path d="M5 20v-6a4 4 0 0 1 4-4h10M14.500 5.500 19 10l-4.500 4.500"/>', book: '<path d="M6 4h11a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 17 20H6zM6 4v16M9.500 9h5.500M9.500 13h4"/>' };
const ic = n => `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const cut = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).map(w => w.replace(/^[«"(]+|[»".,!?:;)…]+$/g, ''));
// A French line: every word can be tapped. The marks stay beside their word.
const words = s => `<span lang="fr" class="cw">${s.split(/\s+(?![!?:;»])/).map(w => (/[\p{L}\d]/u.test(w) ? `<button type="button" data-cw="${esc(cut(w)[0])}">${esc(w)}</button>` : esc(w))).join(' ')}</span>`;
const line = ([fr, en], cls = '') => `<div class="cline ${cls}"><b>${words(fr)}</b>${pronHtml(fr)}<span class="dcen">${esc(en)}</span></div>`;
const num = w => (/^\d+$/.test(w) ? numFr(+w) : w);
const mine = () => (state.settings.teacher === 'm' ? 'm' : 'w');

// ---------- The Game page ----------
const doneOf = id => state.cases?.[id];
const half = id => { try { const h = JSON.parse(localStorage.getItem('tcf-french-case-' + id)); return h?.i > 0 ? h : null; } catch { return null; } };
const keepHalf = (id, v) => { try { v ? localStorage.setItem('tcf-french-case-' + id, JSON.stringify(v)) : localStorage.removeItem('tcf-french-case-' + id); } catch { } };
export async function screenGame() {
  const at = location.hash; if (!D || !M) { render('Game', '<p class="muted">Loading…</p>'); await load(); if (location.hash !== at) return; }
  onLeave(stop); const L = missedOpen().slice(0, 24), next = D.cases.find(c => half(c.id)) || D.cases.find(c => !doneOf(c.id)) || D.cases[0];
  const card = c => { const d = doneOf(c.id), h = half(c.id); return `<a class="cposter ${c === next ? 'big' : ''}" href="#/case/${c.id}" style="--city:url('${pic(M.pics.bg.on)}')"><img class="cshade" src="${pic(M.pics.shade[c.shade])}" alt=""><span class="cptext"><small>Case ${c.n} · ${c.lvl}</small><b lang="fr">${esc(c.fr)}</b><span>${esc(c.en)}</span><em>${h ? 'Go on with the case' : d ? `Solved with ${fmtTime(d.left)} left. Play again` : 'Take the case'}</em></span></a>`; };
  render('Game', `<div class="cposters">${[next, ...D.cases.filter(c => c !== next)].map(card).join('')}</div>
    <p class="muted cabout">Listen to people, ask them questions in French and find out who did it. You can pause at any moment and look at how to say each word.</p>
    <section class="cbook"><h2>Your notebook</h2>${L.length ? `<p class="muted">Words you missed. Tap one to hear it slowly.</p>${speedHtml({ voice: false })}<div class="cnotes">${L.map(m => `<button type="button" class="dcnote" data-note="${esc(m.fr)}"><b lang="fr">${esc(m.fr)}</b>${pronHtml(m.fr, m.pron)}<small>${esc(m.en)}</small></button>`).join('')}</div><a class="btn primary wide" href="#/missed">Practise these words</a>` : '<p class="muted">Nothing here yet. When you miss a word in a case, or tap “Keep” on one, it comes here.</p>'}</section>`);
  document.querySelectorAll('[data-note]').forEach(b => b.onclick = () => { const m = state.missed[b.dataset.note]; stop(); speak(m?.say || b.dataset.note, { rate: SLOW }); });
}

// ---------- One case ----------
export async function screenCase(id) {
  const at = location.hash; if (!D || !M) { render('Case', '<p class="muted">Loading…</p>', { back: '#/game' }); await load(); if (location.hash !== at) return; }
  const c = D.cases.find(x => x.id === id); if (!c) { location.hash = '#/game'; return; }
  const h = half(id);
  G?.end(); G = game(c, h?.i < c.steps.length ? h : null); onLeave(() => { G?.end(); G = null; });
}

const player = watch(new Audio()); player.preload = 'auto';
// An iPhone only lets a player start by itself after a tap has started it once. The people speak some seconds after the tap: without this the first line came in the phone's voice.
if (isIOS) { const first = e => { if (!e.isTrusted || !e.target.closest?.('a[href^="#/case/"],#case')) return; document.removeEventListener('click', first, true); if (player.paused) { player.src = SILENCE; player.play().catch(() => { }); } }; document.addEventListener('click', first, true); }
function game(c, saved) {
  render('Case ' + c.n, `<div class="dcase" id="case"><div class="dstage" id="stage"></div><div class="chud"><button type="button" class="cround" id="cx" aria-label="Leave the case">${ic('x')}</button><span class="cclock" id="cclock" role="timer" hidden>${ic('train')}<b></b></span><button type="button" class="cround" id="cpause" aria-label="Pause">${ic('pause')}</button></div><div class="cflash" id="cflash" aria-hidden="true"></div></div>`, { back: '#/game' });
  const root = $('#case'), stage = $('#stage'), clock = $('#cclock'), S = { t: 0, left: saved?.left ?? c.time, i: saved?.i ?? -1, held: false, run: false, right: saved?.right || 0, of: saved?.of || 0, missed: saved?.missed || [] };
  let free = null, gone = false, last = 0, timers = [], frames = [], scene = 0, lines = [], talk = null, raf = 0, secs = -1, answered = new Set(saved?.answered || []);

  // The clock of the game. Everything that waits, waits here.
  const wait = ms => { const me = scene; return new Promise(ok => timers.push({ at: S.t + ms, go: () => me === scene && ok() })); };
  const tick = now => {
    if (gone) return; raf = requestAnimationFrame(tick); const ms = Math.min(100, now - (last || now)); last = now; if (S.held) return;
    S.t += ms; if (timers.length) { const due = timers.filter(x => x.at <= S.t); if (due.length) { timers = timers.filter(x => x.at > S.t); due.forEach(x => x.go()); } }
    if (S.run && S.left > 0) S.left = Math.max(0, S.left - ms / 1000); showClock(); for (const f of frames) f(S.t, ms);
  };
  const showClock = () => { const s = Math.ceil(S.left); if (s === secs) return; secs = s; clock.lastElementChild.textContent = s ? fmtTime(s) : 'The train waits'; clock.classList.toggle('hot', s < 31 && s > 0); if (s < 31 && s > 0 && S.run) noise('tick'); };
  const pay = n => { S.left = Math.max(0, S.left - n); const e = document.createElement('i'); e.className = 'cpay'; e.textContent = `−${n} s`; clock.append(e); e.onanimationend = () => e.remove(); };

  // ---- voices: the recorded clip of this person, or the voice of the phone ----
  function hushVoice() { const x = talk; talk = null; if (x) { x.off = true; if (x.clip) player.pause(); else stop(); x.res(false); } quiet(false); mark(); }
  const mark = () => stage.querySelectorAll('[data-say]').forEach(b => b.classList.toggle('on', !!talk && (b.dataset.say === talk.fr || !!b.dataset.all?.split('¦').includes(talk.fr))));
  function say(fr, who) {
    hushVoice(); hush(); stop(); const p = D.people[who], v = p?.v || who, f = M.voice?.files?.[`${v}${!p?.tone || p.tone === 1 ? '' : p.tone}|${fr}`]; heard(() => say(fr, who)); quiet(true);
    return new Promise(ok => {
      const me = talk = { fr, who, clip: f || '', off: false, at: 0, from: 0, res: ok }, fin = () => { if (me.off) return; me.off = true; if (talk === me) talk = null; quiet(false); mark(); ok(true); };
      me.own = async () => { me.clip = ''; me.from = 0; await speak(fr, { who: v }); if (!me.off && !S.held) fin(); }; mark();
      if (!f) { if (!S.held) me.own(); return; }
      player.onended = fin; player.onerror = () => { if (!me.off) me.own(); }; free?.(); free = guardSound(player, () => { if (me.off || S.held || !me.clip) return; player.pause(); me.own(); }, () => { if (!me.off && !S.held && me.clip) pause(); });      // a call pauses the game
      player.src = M.voice.dir + f; atPace(player, 1); me.play = () => { atPace(player, 1); player.play().catch(e => { if (!me.off && !S.held && e?.name !== 'AbortError') me.own(); }); }; if (!S.held) me.play();
    });
  }
  // Which mouth is right now? One letter for 40 ms of the clip, '_' = closed.
  const BABBLE = 'TAKEPOSITUJE';
  const lips = who => { const x = talk; if (!x || x.off || x.who !== who || S.held) return x && x.who === who ? x.lip || '_' : '_'; if (!x.clip) return x.lip = document.body.classList.contains('sounding') ? BABBLE[Math.floor(S.t / 95) % 12 * 7 % 12] : '_';
    if (player.currentTime !== x.from) { x.from = player.currentTime; x.at = S.t; } if (player.paused || !player.currentTime) return x.lip = '_'; const t = x.from + Math.min(.3, (S.t - x.at) / 1000) * player.playbackRate, m = M.mouths?.[x.clip]; return x.lip = m ? m[Math.floor(t * 25)] || '_' : BABBLE[Math.floor(t * 10) % 12 * 7 % 12]; };

  // ---- people ----
  const fig = (who, light = 'night', cls = '') => { const q = M.pics.who[`${who}.${light}`]; return q ? `<div class="cfig ${cls}" data-fig="${who}.${light}" style="--r:${(q.w / q.h).toFixed(4)}"><canvas width="${q.w}" height="${q.h}" role="img" aria-label="${esc(D.people[who].name)}"></canvas><span class="clight" aria-hidden="true"></span></div>` : ''; };
  const image = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.decoding = 'async'; i.src = src; });
  const SHAPES = 'PFSTJKAEIOU';
  function wake() {
    stage.querySelectorAll('[data-fig]').forEach(async (el, k) => {
      const [who] = el.dataset.fig.split('.'), q = M.pics.who[el.dataset.fig], g = el.firstChild.getContext?.('2d'), [a, m, e] = await Promise.all([q.img, q.mouth[0], q.eyes[0]].map(f => image(pic(f)))); if (!a || !g || !el.isConnected) return;
      let was = '', shut = 1600 + 900 * k; el.classList.add('in');
      const draw = t => { let c = STILL() ? '_' : lips(who), b = t - shut; if (b > 170) { shut = t + 1900 + Math.random() * 3600; b = -1; } const eye = STILL() || b < 0 ? -1 : b > 45 && b < 120 ? 1 : 0, now = c + eye; if (now === was) return; was = now;
        g.clearRect(0, 0, q.w, q.h); g.drawImage(a, 0, 0); const i = SHAPES.indexOf(c); if (i >= 0 && m) { const [, x, y, w, h] = q.mouth; g.drawImage(m, i % 4 * w, (i >> 2) * h, w, h, x, y, w, h); } if (eye >= 0 && e) { const [, x, y, w, h] = q.eyes; g.drawImage(e, eye * w, 0, w, h, x, y, w, h); } };
      const L = el.querySelector('.clight'); let lit = 0, put = 0;      // the light behind the one who speaks: it follows the lips, so it follows the voice
      const shine = (t, ms) => { const x = talk, on = x && !x.off && x.who === who && !STILL(); lit += ((on ? .3 + .7 * loud(lips(who)) : 0) - lit) * Math.min(1, ms / (on ? 75 : 200)); if (Math.abs(lit - put) < .015 && (put || lit < .015)) return; put = lit < .015 ? 0 : lit; L.style.opacity = put.toFixed(3); L.style.transform = `scale(${(.9 + .14 * put).toFixed(3)})`; };
      draw(S.t); const f = (t, ms) => { if (el.isConnected) { draw(t); shine(t, ms); } }; frames.push(f);
    });
    const s = stage.querySelector('.csnow'); if (s) snow(s);
  }
  function snow(cv) {
    const g = cv.getContext?.('2d'); if (!g || STILL()) return; const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, F = [...Array(110)].map(() => ({ x: Math.random() * w, y: Math.random() * h, v: 26 + Math.random() * 70, r: .7 + Math.random() * 1.8, w: Math.random() * 6, o: .3 + Math.random() * .6 }));
    frames.push(t => { if (!cv.isConnected) return; const s = t / 1000; g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; for (const f of F) { const y = (f.y + s * f.v) % h; g.globalAlpha = f.o * Math.min(1, (h - y) / 90); g.beginPath(); g.arc(((f.x + Math.sin(s * .8 + f.w) * 12 + s * 12) % (w + 20)) - 10, y, f.r, 0, 7); g.fill(); } });
  }

  // ---- pause and play ----
  let sheet = null, froze = [];
  function pause(word = '') {
    if (gone || sheet) { if (sheet && word) pickWord(word); return; } S.held = true; hold(true); hush(); root.classList.add('held');
    froze = stage.getAnimations ? [...stage.getAnimations({ subtree: true }), ...clock.getAnimations({ subtree: true })].filter(a => a.playState === 'running') : []; froze.forEach(a => a.pause());
    if (talk) { if (talk.clip) player.pause(); else stop(); }
    const L = lines.length ? lines : [[c.fr, c.en]]; sheet = document.createElement('div'); sheet.className = 'csheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Paused');
    sheet.innerHTML = `<div class="csin"><div class="cstop"><h2>Paused</h2><button type="button" class="cgo" id="cplay">${ic('play')}Play</button></div><p class="cstip">Tap a word to hear it slowly.</p>${speedHtml({ voice: false })}<div class="cpick" id="cpick" role="status" hidden></div>
      ${L.map((l, k) => `<section class="csline"><button type="button" class="cround red" data-cl="${k}" aria-label="Hear the whole line">${ic('snd')}</button><div><b lang="fr">${esc(l[0])}</b><span class="dcen">${esc(l[1])}</span></div><div class="ctiles">${cut(l[0]).map(w => `<button type="button" class="dctile" data-cp="${esc(w)}"><b lang="fr">${esc(w)}</b>${pronHtml(num(w))}</button>`).join('')}</div></section>`).join('')}</div>`;
    root.append(sheet); sheet.querySelector('#cplay').onclick = play; sheet.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => pickWord(b.dataset.cp, b)); sheet.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { stop(); speak(L[b.dataset.cl][0], { rate: .75, who: D.people[L[b.dataset.cl][2]]?.v || L[b.dataset.cl][2] }); });
    const b = $('#cpause'); b.innerHTML = ic('play'); b.setAttribute('aria-label', 'Play'); if (word) pickWord(word); else sheet.querySelector('#cplay').focus({ preventScroll: true });
  }
  function pickWord(w, b = [...sheet.querySelectorAll('[data-cp]')].find(x => x.dataset.cp === w)) {
    sheet.querySelectorAll('.dctile.on').forEach(x => x.classList.remove('on')); b?.classList.add('on'); const p = sheet.querySelector('#cpick'), en = D.w[w.toLowerCase()] || (lookup(w).en || '').split(/[;(]/)[0].trim(), kept = state.missed[w.toLowerCase()] && !state.missed[w.toLowerCase()].done;
    p.hidden = false; p.innerHTML = `<div><b lang="fr">${esc(w)}</b>${pronHtml(num(w))}<span class="dcen">${esc(en)}</span></div>${en ? `<button type="button" id="ckeep" ${kept ? 'disabled' : ''}>${ic('book')}${kept ? 'Kept' : 'Keep'}</button>` : ''}`;
    if (en) p.querySelector('#ckeep').onclick = e => { markMissed({ fr: w.toLowerCase(), en }); save(); const k = e.currentTarget; k.disabled = true; k.innerHTML = ic('book') + 'Kept'; };
    if (!b) p.scrollIntoView?.({ block: 'nearest' }); else if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'center' }); stop(); speak(num(w), { rate: SLOW });
  }
  function play() {
    if (!sheet) return; stop(); sheet.remove(); sheet = null; S.held = false; last = 0; hold(false); root.classList.remove('held'); froze.forEach(a => { try { a.play(); } catch { } }); froze = [];
    const b = $('#cpause'); b.innerHTML = ic('pause'); b.setAttribute('aria-label', 'Pause'); b.focus({ preventScroll: true }); if (talk && !talk.off) { const x = talk; if (x.clip) { heard(() => say(x.fr, x.who)); x.play(); } else x.own(); }
  }

  // ---- building stones of a scene ----
  const bubble = (l, who, cls = '', all = null) => `<button type="button" class="cbub ${cls}" data-say="${esc(l[0])}" data-who="${who}" ${all ? `data-all="${esc(all.map(x => x[0]).join('¦'))}"` : ''} aria-label="Hear it again"><span class="cround red">${ic('snd')}</span><span class="cwave" aria-hidden="true">${[8, 16, 24, 30, 20, 12, 18, 28, 22, 14, 26, 16, 8, 14, 22, 12, 20, 10].map((h, i) => `<i style="--h:${h}px;--d:${-(i * 137 % 600)}ms"></i>`).join('')}</span></button>`;
  const slider = () => speedHtml({ voice: false });
  const pass = () => `<div class="cpass"><button type="button" id="cback">Back</button><button type="button" id="cskip">Skip</button></div>`;
  const place = (at, who, light, extra = '') => `<div class="ccam"><img class="cbg" src="${pic(M.pics.bg[at])}" alt=""></div>${at === 'street' ? '<div class="dclamp" aria-hidden="true"></div>' : ''}${who}${extra}${/street|police/.test(at) ? '<canvas class="csnow" aria-hidden="true"></canvas>' : ''}<div class="cdark"></div>`;
  function set(html, step = '') { scene++; hushVoice(); timers = []; frames = []; lines = []; stage.className = 'dstage s-' + step; stage.innerHTML = html; if (!STILL()) { stage.classList.remove('new'); void stage.offsetWidth; stage.classList.add('new'); } wake(); return scene; }
  const low = html => { const l = stage.querySelector('.clow'); l.innerHTML = html; l.scrollTop = 0; wire(); };
  function wire() { const b = stage.querySelector('#cback'), s = stage.querySelector('#cskip'); if (b) b.onclick = () => go(S.i - 1); if (s) s.onclick = () => go(S.i + 1); mark(); }
  const opts = (list, right, done) => { const box = stage.querySelector('.copts'); box.innerHTML = list.map(o => `<button type="button" class="copt" data-o="${o.k}">${o.html}</button>`).join(''); box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.disabled) return; box.querySelectorAll('.copt').forEach(x => { x.disabled = true; if (+x.dataset.o === right) x.classList.add('right'); }); const ok = +b.dataset.o === right; if (!ok) b.classList.add('wrong'); done(ok, +b.dataset.o); }); };
  // The first answer to a question counts, also when you go back to it.
  function score(ok, key, n = 0, cost = 15) { S.run = false; const id = `${S.i}.${n}`, first = !answered.has(id); if (first) { answered.add(id); S.of++; if (ok) S.right++; } if (key) { if (ok) markKnown(key[0]); else { markMissed({ fr: key[0], en: key[1] }); if (!S.missed.some(m => m[0] === key[0])) S.missed.push(key); } save(); } ding(ok); if (!ok) pay(cost); }
  const tell = (ok, html) => `<p class="ctell ${ok ? 'good' : 'bad'}" role="status">${html}</p>`, nextBtn = (t = 'Go on') => `<button type="button" class="cgo wide" id="cnext">${t}</button>`;
  const after = f => { const b = stage.querySelector('#cnext'); b.onclick = f; b.focus({ preventScroll: true }); };
  const he = who => (D.people[who]?.v === 'w' ? ['She', 'her'] : ['He', 'him']);

  // ---- the scenes ----
  const PLAY = {
    talk(s) {
      const me = set(`${place(s.at, fig(s.who))}<div class="clow"></div>`, 'talk'); lines = s.lines.map(l => [...l, s.who]);
      low(`<p class="dcwho"><b>${esc(D.people[s.who].name)}</b> ${esc(s.note)}</p>${bubble(s.lines[0], s.who)}${slider()}<h2>${esc(s.q)}</h2><div class="copts"></div>${pass()}`);
      opts(shuffle(s.a.map((a, k) => ({ k, html: esc(a) }))), 0, ok => { score(ok, s.key); wait(650).then(() => { low(`<p class="dcwho"><b>${esc(D.people[s.who].name)}</b> said</p>${bubble(s.lines[0], s.who)}${slider()}${tell(ok, ok ? `Yes: ${esc(s.a[0].toLowerCase())}.` : `Not quite. <b lang="fr">${esc(s.key[0])}</b> means ${esc(s.key[1])}.`)}${s.lines.map(l => line(l)).join('')}${nextBtn()}`); after(() => go(S.i + 1)); if (!ok) say(s.lines[0][0], s.who); }); });
      speakAll(s.lines, s.who, me, 900);
    },
    ask(s) {
      const me = set(`${place(s.at, fig(s.who))}<div class="clow"></div>`, 'ask'); lines = s.o.map(l => [...l, mine()]); const P = he(s.who);
      low(`<p class="dcwho">Your turn. ${esc(s.goal)}.</p><div class="copts fr"></div>${slider()}${pass()}`);
      opts(shuffle(s.o.map((o, k) => ({ k, html: `<b lang="fr">${esc(o[0])}</b>${pronHtml(o[0])}` }))), 0, async (ok, k) => {
        score(ok, null); lines = [[...s.o[0], mine()], ...s.lines.map(l => [...l, s.who])]; await wait(700);
        low(`${ok ? '' : tell(false, `That one means “${esc(s.o[k][1])}” Ask ${P[1]} this:`)}<div class="cmine"><small>You</small>${line(s.o[0])}</div>${slider()}<div class="crep"></div>`);
        await say(s.o[0][0], mine()); if (me !== scene) return; await wait(350); const r = stage.querySelector('.crep'); r.innerHTML = `<p class="dcwho"><b>${esc(D.people[s.who].name)}</b></p>${bubble(s.lines[0], s.who)}`; mark(); const over = say(s.lines[0][0], s.who); await wait(900);
        r.insertAdjacentHTML('beforeend', s.lines.map(l => line(l)).join('') + nextBtn()); after(() => go(S.i + 1)); { const l = stage.querySelector('.clow'); l.scrollTo?.({ top: l.scrollHeight, behavior: STILL() ? 'auto' : 'smooth' }); } await over;
      });
    },
    board(s) {
      const before = new Set(c.steps.slice(0, S.i).filter(x => x.t === 'board').flatMap(x => x.out)), left = new Set(s.out), faces = M.pics[c.photo || 'mug'], here = c.board.filter(n => !before.has(n)), moves = !STILL() && !!stage.animate;
      const me = set(`<div class="cwall"></div><div class="cboard ${c.tags ? 'tagged' : ''}"><h1>Who doesn't fit?</h1><div class="cfaces ${here.length < 5 ? 'pairs' : ''}">${here.map((n, i) => `<button type="button" class="cpol" data-n="${n}" style="--r:${[-2.5, 1.6, -1.4, 1.8, -1.8, 2.4][i]}deg;"><u></u><img src="${pic(faces[n])}" alt=""><b>${esc(D.people[n].name)}</b>${(c.tags?.[n] || '').split('|').filter(Boolean).map(t => `<small lang="fr">${esc(t)}</small>`).join('')}<svg class="ccross" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M12 14C38 42 62 66 90 88"/><path pathLength="1" d="M88 12C64 40 38 62 10 90"/></svg></button>`).join('')}</div></div>${moves ? '<div class="cdeck" aria-hidden="true"><span class="cardback"></span><span class="cardback"></span><span class="cardback"></span></div>' : ''}<div class="clow"></div>`, 'board'), cards = [...stage.querySelectorAll('.cpol')];
      lines = [[...s.clue, mine()], ...(c.tags ? c.board.flatMap(n => c.tags[n].split('|')).filter((t, i, L) => L.indexOf(t) === i).map(t => [t, '', mine()]) : [])];
      const n = () => `Tap ${left.size === 1 ? 'one more person' : `the ${left.size} people`} to cross out.`;
      low(`<div class="cclue"><button type="button" class="cround red" data-say="${esc(s.clue[0])}" data-who="${mine()}" aria-label="Hear the clue">${ic('snd')}</button><div>${line(s.clue)}</div></div>${slider()}<p class="dcwho" id="chow" role="status">${n()}</p>${pass()}`);
      let slips = 0; const landed = moves ? deal(cards) : 0;
      cards.forEach(b => b.onclick = () => { const w = b.dataset.n; if (b.classList.contains('out')) return;
        if (left.delete(w)) { b.classList.add('out'); noise('pen'); if (left.size) return void (stage.querySelector('#chow').textContent = n()); S.run = false; score(!slips, s.key); stage.querySelectorAll('.cpol').forEach(x => { x.disabled = true; if (!x.classList.contains('out')) x.classList.add('kept'); });
          const rest = here.length - s.out.length, box = stage.querySelector('#chow'); box.innerHTML = `<b>${rest === 1 ? 'One person left.' : `${rest} people left.`}</b>`; stage.querySelector('.cpass').outerHTML = nextBtn(rest === 2 ? 'Two left. Go on' : 'Go on'); after(() => go(S.i + 1)); if (moves) wait(650).then(() => sweep(cards, rest)); else if (rest === 2) stage.querySelector('.cboard h1').textContent = LAST; return; }
        slips++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); ding(false); pay(10); stage.querySelector('#chow').innerHTML = `<span class="dbad"><b>${esc(D.people[w].name)}</b> ${esc(s.why[w] || s.why['*'])}</span>`; });
      if (!moves) return void wait(before.size ? 500 : 1100).then(() => me === scene && say(s.clue[0], mine())); wait(landed).then(() => bigClue(s.clue, me));
    },
    note(s) {
      const me = set(`<div class="cwall"></div><div class="cpaper ${s.look || ''}"><div class="cpin" aria-hidden="true"></div>${s.lines.map((l, k) => `<p style="--i:${k}"><button type="button" class="cround red" data-say="${esc(l[0])}" data-who="${s.v}" aria-label="Hear this line">${ic('snd')}</button>${words(l[0])}</p>`).join('')}</div><div class="clow"></div>`, 'note'); lines = s.lines.map(l => [...l, s.v]); noise('paper');
      const ask = k => { const q = s.qs[k]; if (!q) return go(S.i + 1); S.run = true; low(`${slider()}<h2>${esc(q.q)}</h2><div class="copts"></div>${pass()}`);
        opts(shuffle(q.a.map((a, j) => ({ k: j, html: esc(a) }))), 0, ok => { score(ok, q.key, k); wait(650).then(() => { low(`${slider()}${s.lines.map(l => `<p class="dcmean"><b lang="fr">${esc(l[0])}</b> ${esc(l[1])}</p>`).join('')}${tell(ok, `${ok ? 'Yes.' : 'Not quite.'} <b lang="fr">${esc(q.key[0])}</b> means ${esc(q.key[1])}.`)}${nextBtn()}`); after(() => ask(k + 1)); }); }); };
      ask(0); speakAll(s.lines, s.v, me, 900);
    },
    tiles(s) {
      const me = set(`${place('police', '<div class="cred" aria-hidden="true"></div><div class="cblue" aria-hidden="true"></div>')}<div class="clow tall"></div>`, 'tiles'), T = s.fr.replace(/[.!?]$/, '').split(/\s+/), bag = shuffle(T.map((w, k) => ({ w, k }))); let put = []; lines = [[s.fr, s.en, mine()]];
      const draw = () => { low(`<p class="dcwho">On the radio. ${esc(s.goal)}.</p><div class="cput" aria-label="Your sentence">${put.map((x, i) => `<button type="button" data-p="${i}" lang="fr">${esc(x.w)}</button>`).join('') || '<span>Tap the words in the right order</span>'}</div><div class="cbag">${bag.map((x, i) => `<button type="button" data-b="${i}" lang="fr" ${put.includes(x) ? 'disabled' : ''}>${esc(x.w.toLowerCase() === 'le' || x.w.toLowerCase() === 'elle' ? x.w.toLowerCase() : x.w)}</button>`).join('')}</div>${slider()}${pass()}`);
        stage.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { put.push(bag[b.dataset.b]); noise('tap'); if (put.length === T.length) check(); else draw(); }); stage.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { put.splice(b.dataset.p, 1); noise('tap'); draw(); }); };
      const check = () => { const ok = put.map(x => x.w.toLowerCase()).join(' ') === T.join(' ').toLowerCase(); score(ok, ok ? null : [s.fr.replace(/\.$/, ''), s.en.replace(/\.$/, '')]); low(`<p class="dcwho">${ok ? 'The police heard you.' : 'Not in this order. Say it like this:'}</p><div class="cmine"><small>You</small>${line([s.fr, s.en])}</div>${bubble([s.fr], mine())}${slider()}${nextBtn()}`); after(() => go(S.i + 1)); wait(ok ? 600 : 800).then(() => me === scene && say(s.fr, mine())); };
      draw();
    },
    duo(s) {
      const me = set(`${place(s.at, `<div class="cduo">${s.who.map((w, k) => `<button type="button" class="dcone" data-one="${k}" aria-label="${esc(D.people[w].name)}">${fig(w)}<b>${esc(D.people[w].name)}</b></button>`).join('')}</div>`)}<div class="clow"></div>`, 'duo'); lines = s.lines.map((l, k) => [...l, s.who[k]]);
      low(`<div class="ctwo">${s.lines.map((l, k) => bubble(l, s.who[k], 'small')).join('')}</div>${slider()}<h2>One of them did it. Tap the person.</h2>${pass()}`);
      stage.querySelectorAll('.dcone').forEach(b => b.onclick = () => { if (b.disabled) return; const ok = +b.dataset.one === s.right; stage.querySelectorAll('.dcone').forEach(x => { x.disabled = true; x.classList.add(+x.dataset.one === s.right ? 'right' : 'dim'); }); score(ok, s.key);
        low(`${tell(ok, `${ok ? 'Yes!' : 'Not quite.'} ${esc(s.why)}`)}${slider()}${s.lines.map((l, k) => `<p class="dcwho"><b>${esc(D.people[s.who[k]].name)}</b></p>${line(l)}`).join('')}${nextBtn()}`); after(() => go(S.i + 1)); if (!ok) say(s.lines[s.right][0], s.who[s.right]); });
      (async () => { await wait(800); for (const k of [0, 1]) { if (me !== scene || S.run === false) return; const o = stage.querySelector(`[data-one="${k}"]`); o?.classList.add('talks'); const ok = await say(s.lines[k][0], s.who[k]); o?.classList.remove('talks'); if (!ok || me !== scene) return; await wait(450); } })();
    },
    chase(s) {
      const me = set(`<canvas class="croad" role="img" aria-label="A street at night. You follow a car."></canvas><div class="cdash" aria-hidden="true"></div><div class="clow"></div>`, 'chase'); let car = null; under(true, [49, 73.4, 98, 116.5]); noise('siren');
      const cv = stage.querySelector('.croad'), T = s.turns; let gap = .75; image(pic(M.pics.bg.on)).then(b => { if (me !== scene) return; car = drive(cv, { back: b, still: STILL() }); car.gap(gap); let n = 0; if (STILL()) car.frame(16); frames.push((t, ms) => { if (cv.isConnected) car.frame(ms); else if (!n++) car.done(); }); });
      const near = `<div class="cnear"><span>Far</span><i><u></u></i><span>Near</span></div>`, meter = () => { const u = stage.querySelector('.cnear u'); if (u) u.style.width = Math.round((1 - gap) * 100) + '%'; car?.gap(gap); };
      const turn = async k => {
        const q = T[k]; if (!q) { gap = 0; meter(); noise('boom'); low(`<h1 class="chit">${D.people[c.steps[S.i + 1]?.who]?.v === 'w' ? 'You stopped her!' : 'You stopped him!'}</h1>${nextBtn()}`); return after(() => go(S.i + 1)); }
        lines = [[q[0], q[1], s.v]]; S.run = true; low(`${near}<div class="crow1">${bubble(q, s.v, 'small')}<p class="dcwho">${k + 1} of ${T.length}</p></div><div class="carrows">${[['L', 'Left'], ['S', 'Straight'], ['R', 'Right']].map(([d, n]) => `<button type="button" data-d="${d}" aria-label="${n}">${ic(d)}</button>`).join('')}</div><div class="dcsaid" role="status"></div>${slider()}${pass()}`); meter();
        stage.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (b.disabled) return; const ok = b.dataset.d === q[2], way = { L: ['à gauche', 'to the left'], S: ['tout droit', 'straight on'], R: ['à droite', 'to the right'] }[q[2]]; stage.querySelectorAll('[data-d]').forEach(x => { x.disabled = true; if (x.dataset.d === q[2]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
          score(ok, way, k, 10); gap = Math.max(.08, Math.min(1, ok ? gap - .7 / T.length : gap + .08)); meter(); noise('turn'); car?.turn(q[2]); const box = stage.querySelector('.dcsaid'); box.innerHTML = (ok ? '' : tell(false, `<b lang="fr">${way[0]}</b> means ${way[1]}.`)) + line(q); const p = stage.querySelector('.cpass');
          if (!ok) { p.outerHTML = nextBtn(); after(() => turn(k + 1)); return; } p.remove(); await wait(2300); turn(k + 1); });
        await wait(k ? 250 : 500); if (stage.querySelector('[data-d]')?.disabled) return; say(q[0], s.v);
      };
      lines = [[...s.say, s.v]]; low(`<p class="dcwho">Listen to where to go, then tap the arrow.</p>${bubble(s.say, s.v)}${slider()}${line(s.say)}${nextBtn('Drive')}${pass()}`); after(() => turn(0)); wait(500).then(() => say(s.say[0], s.v));
    },
    catch(s) {
      const w = D.people[s.who].v === 'w', me = set(`${place('police', `<div class="cred" aria-hidden="true"></div><div class="cblue" aria-hidden="true"></div><img class="cthen" src="${s.shade ? pic(M.pics.shade[s.shade]) : ''}" alt="" ${s.shade ? '' : 'hidden'}>${fig(s.who, 'police')}`)}<div class="clow"></div>`, 'catch'); lines = [[w ? "C'est elle !" : "C'est lui !", w ? "It's her!" : "It's him!", mine()], ...s.lines.map(l => [...l, s.who])]; S.run = false; noise('boom'); flash(); under(true, [49, 73.4, 98, 116.5]);
      low(`<h1 class="chit" lang="fr">${lines[0][0]}</h1><p class="cgold">${lines[0][1]} ${S.left > 0 ? `${fmtTime(S.left)} left.` : ''}</p>${bubble(s.lines[0], s.who, '', s.lines)}${slider()}<h2>${esc(s.q)}</h2><div class="copts"></div>${pass()}`);
      opts(shuffle(s.a.map((a, k) => ({ k, html: esc(a) }))), 0, ok => { score(ok, s.key); wait(650).then(() => { low(`${bubble(s.lines[0], s.who, '', s.lines)}${slider()}${tell(ok, `${ok ? 'Yes.' : 'Not quite.'} <b lang="fr">${esc(s.key[0])}</b> means ${esc(s.key[1])}.`)}${s.lines.map(l => line(l)).join('')}${nextBtn()}`); after(() => twist(s)); }); });
      speakAll(s.lines, s.who, me, 1500);
    },
  };
  // ---- the cards on the wall ----
  const LAST = 'Two left. Who did it?';
  // The people are dealt from a pile at the bottom, one by one, and turn over in the air. Says how long that takes.
  function deal(L) {
    const d = stage.querySelector('.cdeck'), D = stage.getBoundingClientRect(), x = D.x + D.width / 2, y = D.y + d.offsetTop + d.offsetHeight / 2;
    L.forEach((b, i) => { const r = b.getBoundingClientRect(), turn = parseFloat(b.style.getPropertyValue('--r')); dealt(b, { x: x - r.x - r.width / 2, y: y - r.y - r.height / 2, s: d.offsetWidth / r.width, end: turn, arc: 46, ms: 560, delay: 220 + i * 95, cls: 'red' }); wait(220 + i * 95).then(() => noise('deal')); wait(220 + i * 95 + 480).then(() => noise('snap')); });
    return 220 + L.length * 95 + 300;
  }
  // The clue is the next card of the pile: big in the middle while it is said, then it goes to its place below. A tap sends it there at once.
  function bigClue(q, me) {
    const strip = stage.querySelector('.cclue'), deck = stage.querySelector('.cdeck'); if (!strip || me !== scene) return; const b = document.createElement('div'); let gone = false; b.className = 'cbigc'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = `<small>New clue</small><b lang="fr">${esc(q[0])}</b><span>${esc(q[1])}</span>`; stage.append(b); strip.style.opacity = 0;
    const r = b.getBoundingClientRect(), d = deck.getBoundingClientRect(); dealt(b, { y: d.y + d.height / 2 - r.y - r.height / 2, s: .4, end: -2, arc: 30, ms: 600, cls: 'red' }); noise('deal'); deck.animate([{ transform: 'none' }, { transform: 'translateY(260px)' }], { duration: 360, delay: 200, easing: 'ease-in', fill: 'forwards' });
    const settle = () => { if (gone || me !== scene) return; gone = true; b.style.pointerEvents = 'none'; const t = strip.getBoundingClientRect(), o = { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' };
      b.animate([{ transform: 'rotate(-2deg)', opacity: 1 }, { opacity: 1, offset: .7 }, { transform: `translate(0,${(t.y + t.height / 2 - r.y - r.height / 2).toFixed(1)}px) scale(${(t.width / r.width).toFixed(3)},${(t.height / r.height).toFixed(3)})`, opacity: 0 }], o); strip.style.opacity = ''; strip.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], o); wait(440).then(() => b.remove()); };
    b.onclick = settle; wait(450).then(() => { noise('snap'); say(q[0], mine()); }); wait(2500).then(settle);
  }
  // The crossed-out people fly off the wall, the others move together. The last two get big.
  function sweep(L, rest) {
    const out = L.filter(b => b.classList.contains('out')), stay = L.filter(b => !out.includes(b)), box = stage.querySelector('.cfaces'), mid = stage.getBoundingClientRect(); noise('slide');
    out.forEach((b, i) => { const r = b.getBoundingClientRect(), d = r.x + r.width / 2 < mid.x + mid.width / 2 ? -1 : 1; b.animate([{ transform: `rotate(${b.style.getPropertyValue('--r')})`, opacity: 1 }, { transform: `translate(${d * mid.width * .7}px,${mid.height * .35}px) rotate(${d * 60}deg)`, opacity: 0 }], { duration: 480, delay: i * 90, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }); });
    wait(480 + out.length * 90).then(() => { const was = stay.map(b => b.getBoundingClientRect()); out.forEach(b => { b.hidden = true; }); box.classList.add('pairs'); if (rest === 2) { box.classList.add('last'); stage.querySelector('.cboard h1').textContent = LAST; noise('boom'); }
      stay.forEach((b, i) => { const n = b.getBoundingClientRect(), a = was[i], t = `rotate(${b.style.getPropertyValue('--r')})`; b.animate([{ transform: `translate(${a.x + a.width / 2 - n.x - n.width / 2}px,${a.y + a.height / 2 - n.y - n.height / 2}px) scale(${a.width / n.width}) ${t}` }, { transform: `translate(0,0) scale(1) ${t}` }], { duration: 520, easing: 'cubic-bezier(.3,1.3,.5,1)' }); }); });
  }
  const row = async (L, who) => { const me = scene; for (const fr of L) if (!await say(fr, who) || me !== scene) return; };
  // The last picture: somebody else is there.
  async function twist(s) {
    const who = s.hero || s.shade, me = set(`${s.hero ? place('street', fig(s.hero)) : `<div class="ccam"><img class="cbg" src="${pic(M.pics.bg.on)}" alt=""></div><img class="cshade" src="${pic(M.pics.shade[s.shade])}" alt=""><canvas class="csnow" aria-hidden="true"></canvas><div class="cdark"></div>`}<div class="clow"></div>`, 'twist'); lines = [[...s.last, who]]; S.run = false; noise('boom');
    low(`<p class="dcwho">${s.hero ? `<b>${esc(D.people[who].name)}</b>` : 'Somebody is watching from the dark.'}</p>${bubble(s.last, who)}${slider()}${line(s.last)}${nextBtn('Close the case')}`); after(end); await wait(1100); if (me === scene) say(s.last[0], who);
  }
  function end() {
    const best = state.cases?.[c.id], left = Math.round(S.left), after1 = D.cases[c.n]; state.cases ||= {}; state.cases[c.id] = { date: today(), at: Date.now(), n: (best?.n || 0) + 1, right: Math.max(S.right, best?.right || 0), of: S.of || best?.of || 0, left: Math.max(left, best?.left || 0) };
    dayRec(); bump('prac'); save(); keepHalf(c.id, null); under(false); fanfare();
    set(`<div class="ccam"><img class="cbg" src="${pic(M.pics.bg.on)}" alt=""></div><canvas class="csnow" aria-hidden="true"></canvas><div class="cdark"></div><div class="clow tall"></div>`, 'end'); lines = S.missed.map(m => [m[0], m[1], mine()]); clock.hidden = true;
    low(`<h1 class="chit">Case closed</h1><p class="cgold">${left > 0 ? `You had ${fmtTime(left)} left.` : 'The train waited for you.'} ${S.of ? `You understood ${S.right} of ${S.of} clues.` : ''}</p>
      ${S.missed.length ? `<h2>In your notebook</h2>${slider()}<div class="cnotes">${S.missed.map(m => `<button type="button" class="dcnote" data-say="${esc(m[0])}" data-who="${mine()}"><b lang="fr">${esc(m[0])}</b>${pronHtml(m[0])}<small>${esc(m[1])}</small></button>`).join('')}</div>` : ''}
      ${after1 ? `<a class="cgo wide" href="#/case/${after1.id}">Case ${after1.n}: ${esc(after1.en)}</a>` : ''}<div class="cpass"><button type="button" id="cagain">Play again</button><a href="#/game">All cases</a></div>`);
    stage.querySelector('#cagain').onclick = () => { S.left = c.time; S.right = S.of = 0; S.missed = []; answered = new Set(); go(0); };
  }
  const flash = () => { if (STILL()) return; const f = $('#cflash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };
  async function speakAll(L, who, me, first) { await wait(first); for (const [k, l] of L.entries()) { if (me !== scene || (!S.run && k)) return; if (stage.classList.contains('s-note')) stage.querySelectorAll('.cpaper p').forEach((p, j) => p.classList.toggle('on', j === k)); if (!await say(l[0], who) || me !== scene) break; await wait(450); } stage.querySelectorAll('.cpaper p.on').forEach(p => p.classList.remove('on')); }
  function cover() {
    set(`<div class="ccam cover"><img class="cbg" src="${pic(M.pics.bg.off)}" alt=""><img class="cbg con" src="${pic(M.pics.bg.on)}" alt=""></div><img class="cshade" src="${pic(M.pics.shade[c.shade])}" alt=""><canvas class="csnow" aria-hidden="true"></canvas><div class="cdark"></div><div class="clow"></div>`, 'cover'); clock.hidden = true; S.run = false;
    low(`<p class="cgold up">Case ${c.n}</p><h1 class="ctitle" lang="fr">${c.fr.split(/ (?=\S+ \S+ ?\?$|dans |pour )/).map((x, i) => `<span style="--i:${i}">${esc(x)}</span>`).join(' ')}</h1><p class="cgold up">${esc(c.en)}</p><p class="cintro up">${esc(c.intro)}</p><button type="button" class="cgo wide up" id="cnext">Take the case</button>`);
    stage.querySelector('#cnext').onclick = () => { noise('tap'); go(0); }; wait(1100).then(() => noise('boom')); wait(1550).then(() => noise('boom'));
  }
  function go(i) {
    if (i < 0) { S.i = -1; return cover(); } S.i = i; const s = c.steps[i]; if (!s) return end(); keepHalf(c.id, { i, left: S.left, right: S.right, of: S.of, missed: S.missed, answered: [...answered] });
    clock.hidden = false; S.run = true; if (s.t !== 'chase' && s.t !== 'catch') under(true); if (i) noise('slide'); PLAY[s.t](s);
  }

  root.addEventListener('click', e => { const w = e.target.closest('[data-cw]'); if (w) { e.stopPropagation(); return pause(w.dataset.cw); } const b = e.target.closest('[data-say]'); if (b && !S.held) row(b.dataset.all ? b.dataset.all.split('¦') : [b.dataset.say], b.dataset.who); });
  $('#cpause').onclick = () => (S.held ? play() : pause()); $('#cx').onclick = () => { location.hash = '#/game'; };
  const hide = () => { if (document.hidden) pause(); }, key = e => { if (e.target.matches?.('input,textarea')) return; if (e.key === 'Escape' || e.key === 'p') { e.preventDefault(); S.held ? play() : pause(); } }; document.addEventListener('visibilitychange', hide); document.addEventListener('keydown', key);
  raf = requestAnimationFrame(tick); S.i >= 0 ? go(S.i) : cover();
  return { end() { if (gone) return; gone = true; free?.(); hushVoice(); scene++; cancelAnimationFrame(raf); under(false); hold(false); stop(); document.removeEventListener('visibilitychange', hide); document.removeEventListener('keydown', key); } };
}
