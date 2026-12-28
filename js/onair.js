// The picture above a recording: the people who speak, one bar for each sentence, and round buttons.
// Whoever is speaking moves their mouth, and their circle opens up; the bar of that sentence fills while it plays.
import { icon } from './icons.js';
import { esc } from './ui.js';
import { talker, standing, TINT, hash, roomFor } from './art.js';
import { manFirst } from './cast.js';

const WOMEN = ['p2', 'p4', 'p8', 'p5'], MEN = ['p7', 'p1', 'p3', 'p6'], TONE = ['teal', 'sun', 'leaf', 'pink', 'blue', 'red', 'sand'];
// The two people of a recording: always the same faces for the same question.
function people(it) {
  const names = [...new Set(it.lines.map(l => l[0]))], h = hash(it.rec || it.id), man = !!it.man || manFirst(it.id);
  return names.slice(0, 2).map((sp, k) => { const m = k ? !man : man, L = m ? MEN : WOMEN; return { sp, face: names[0] === 'N' ? null : L[(h >>> (k * 2)) % 4] }; });
}
export const firstFace = it => people(it)[0].face || 'p5';
let live = { id: '', i: -1, t: 0, d: 0 }, seen = '';
const secs = text => .5 + text.length * .068;      // about how long a sentence takes at normal speed: the bar only shows that it moves on

// mode: '' = play, stop, one sentence back or on · 'one' = only a play button · 'once' = plays one time
export function airHtml(it, { mode = '', playing = false, cur = -1, heard = false, label = '' } = {}) {
  const P = people(it), [c, c2, c3] = TINT[TONE[hash(it.id) % TONE.length]], fresh = seen !== it.id; seen = it.id;
  const now = playing && live.id === it.id ? live.i : -1, past = Math.max(cur, now), gone = now >= 0 ? (performance.now() - live.t) / 1000 : 0;
  const who = p => (p ? `<span class="spk ${now >= 0 && it.lines[now][0] === p.sp ? 'on' : ''}" data-sp="${esc(p.sp)}"><span class="pface">${p.face ? talker(p.face) : standing('radio')}</span>${p.face ? `<b>${esc(p.sp)}</b>` : ''}</span>` : '<span></span>');
  const eq = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', once = mode === 'once';
  const name = label || (once ? (heard ? 'Played once' : 'Play, once only') : 'Play');
  return `<div class="air ${playing ? 'playing' : ''} ${fresh ? 'fresh' : ''} ${once ? 'once' : ''}" data-air="${esc(it.id)}" style="--c:${c};--c2:${c2};--c3:${c3}">${roomFor(it.id)}
    <div class="duo">${who(P[0])}${eq}<button id="play" class="disc" data-item="${esc(it.id)}" aria-label="${esc(playing && !once ? 'Stop' : name)}" ${once && (heard || playing) ? 'disabled' : ''}>${icon(once && heard ? 'check' : playing && !once ? 'pause' : 'play')}</button>${eq}${who(P[1])}</div>
    ${once || label ? `<p class="cap">${esc(name)}</p>` : ''}
    <div class="segs">${mode ? '' : `<button id="prev" title="Back one sentence" aria-label="Back one sentence">${icon('back1')}</button>`}<span class="bars">${it.lines.map((l, i) => `<i class="${i === now ? 'run' : i < past || (heard && !playing) ? 'full' : ''}" ${i === now ? `style="--d:${live.d}s;--o:-${gone.toFixed(2)}s"` : ''}></i>`).join('')}</span>${mode ? '' : `<button id="again" title="Replay this sentence" aria-label="Replay this sentence">${icon('loop')}</button><button id="nextL" title="Forward one sentence" aria-label="Forward one sentence">${icon('fwd1')}</button>`}</div>
  </div>`;
}
const box = it => { const a = document.querySelector('#view .air'); return a?.dataset.air === it.id ? a : null; };
// Sentence i starts now. -1 = the recording is over.
export function airLine(it, i, rate = 1) {
  const pace = Number(document.querySelector('#view [data-pace]')?.value) || 1; if (i >= 0) live = { id: it.id, i, t: performance.now(), d: +(secs(it.lines[i][1]) / rate / pace).toFixed(2) };
  const a = box(it); if (!a) return;
  a.querySelectorAll('.spk').forEach(s => s.classList.toggle('on', i >= 0 && s.dataset.sp === it.lines[i][0]));
  a.querySelectorAll('.bars i').forEach((b, k) => { b.className = i < 0 || k < i ? 'full' : ''; if (k === i) { b.style.cssText = `--d:${live.d}s;--o:0s`; b.className = 'run'; } });
}
// The recording starts or stops: the button changes and the people come to rest.
export function airOn(it, on) {
  if (!on) live.i = -1; const a = box(it); if (!a) return; a.classList.toggle('playing', on); a.classList.remove('fresh');
  if (!on) a.querySelectorAll('.spk').forEach(s => s.classList.remove('on')), a.querySelectorAll('.bars i.run').forEach(b => { b.className = ''; });
  const p = a.querySelector('#play'); if (a.classList.contains('once') || !p) return; p.innerHTML = icon(on ? 'pause' : 'play'); p.setAttribute('aria-label', on ? 'Stop' : a.querySelector('.cap')?.textContent || 'Play');
}
