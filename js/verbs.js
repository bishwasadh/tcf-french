// The verbs (#/verbs): 65 verbs that carry most of what you say, each in seven times. Source tools/verbs-src.txt, forms in js/verbforms.js.
// A verb page shows one time at a time: six forms with their sound, how the time is made, which forms sound the same, and one sentence.
// "Practise" asks eight short questions about what was just shown: pick the form, say what it means, fill a sentence, then type two.
// Progress is kept in state.zero under "vb-<verb>-<time>", so it syncs. A wrong form counts in the drill "Verbs" too, and comes back there.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop, hasClip, norm } from './speech.js';
import { $, esc, render, onLeave, shuffle, pick, toast, accentBar, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml, barSpeed } from './say.js';
import { TIMES, ENDS, SUBJ, core, spell, twoWays, shown, withSubj, english } from './verbforms.js';
import { wordThumb, wordPicture, wordArt, picture, thumb } from './art.js';
import { mark, fin, pic } from './social.js';
import { ding, hush } from './ding.js';

export const verbs = () => C.v2.verbs?.verbs || [];
const groups = () => C.v2.verbs?.groups || [], key = (id, t) => `vb-${id}-${t}`;
export const verbTime = (id, t) => state.zero[key(id, t)];
export const timesDone = id => TIMES.filter(([t]) => verbTime(id, t)).length;
export const verbsStarted = () => verbs().filter(v => timesDone(v.id)).length;
const plain = t => TIMES.find(x => x[0] === t);
// What comes next: "Now" of the first verbs, then their past, then more verbs. Everything can be opened at any time.
const WAIT = { present: 0, passe_compose: 2.5, futur_proche: 3.5, imparfait: 4.5, conditionnel: 5.5, futur: 7, subjonctif: 9 };
export const nextVerb = () => verbs().flatMap((v, i) => TIMES.map(([t]) => ({ v, t, at: groups().findIndex(g => g.id === v.g) + WAIT[t] + i / 1e3 }))).filter(x => !verbTime(x.v.id, x.t)).sort((a, b) => a.at - b.at)[0] || null;

export const verbToday = () => Object.entries(state.zero).some(([k, z]) => k.startsWith('vb-') && z.date === today());
export const verbTitle = n => `${n.v.inf}, ${plain(n.t)[1]}`;

// The sentences, and the sound of the forms that no other page uses, are read when they are needed.
let lines = null;
const load = async () => { if (lines) return lines; const d = await (await fetch('data/v2/verb-lines.json', { signal: AbortSignal.timeout?.(40000) })).json(); if (C.v2.phon) for (const [w, x] of Object.entries(d.w)) C.v2.phon.w[w] ||= x; return (lines = d.lines); };

const FACE = { big: ['key', 'sun'], can: ['hand', 'teal'], er: ['talk', 'leaf'], erplus: ['pen', 'pink'], go: ['train', 'blue'], take: ['bags', 'sand'], ir: ['target', 'red'], re: ['phone', 'teal'], se: ['bed', 'blue'], more: ['books', 'leaf'] };
const word = v => ({ fr: v.inf, en: v.en }), face = v => wordThumb(word(v)) || thumb(...(FACE[v.g] || ['blocks', 'leaf']));
const about = v => `${esc(v.en)} <span lang="ne">${state.settings.mean === 'en' ? '' : esc(v.ne)}</span>`;

function screenList() {
  const V = verbs(), n = nextVerb(), some = verbsStarted();
  render('Verbs', `<section class="lead"><h2>${some ? `${some} of ${V.length} verbs started` : `${V.length} verbs carry most of what you say`}</h2><p>One verb, one time, two minutes. First you see the six forms and how they sound, then you try them.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/verb/${n.v.id}/${n.t}"><span>${some ? 'Next' : 'Start'}: <span lang="fr">${esc(n.v.inf)}</span>, ${plain(n.t)[1]}</span></a>` : ''}
    ${groups().map(g => { const M = V.filter(v => v.g === g.id); return `<section class="group"><h3>${esc(g.name)} <span class="muted">${M.length}</span></h3><p class="small muted vtip">${esc(g.tip)}</p><ul class="rows list">${M.map(v => { const d = timesDone(v.id);
      return `<li><a class="zrow" href="#/verb/${v.id}">${pic(face(v), mark(d === TIMES.length))}<span class="grow"><span lang="fr">${esc(v.inf)}</span><span class="small muted sub">${about(v)}${d ? ` <b class="vdone">${d} of ${TIMES.length}</b>` : ''}</span></span></a></li>`; }).join('')}</ul></section>`; }).join('')}
    <ul class="rows list"><li><a class="zrow" href="#/drill/verbs">${pic(thumb('again', 'leaf'))}<span class="grow">Mixed verbs<span class="small muted sub">Type ten forms, 3 minutes</span></span></a></li></ul>`, { back: '#/practice', tab: 'practice' });
}

// ---------- How a time is made ----------
const b = s => `<b lang="fr">${esc(s)}</b>`, list = L => L.join(', ');
const PRES = [[/er$/, 'er', ['e', 'es', 'e', 'ons', 'ez', 'ent']], [/ir$/, 'ir', ['is', 'is', 'it', 'issons', 'issez', 'issent']], [/ir$/, 'ir', ['e', 'es', 'e', 'ons', 'ez', 'ent']], [/re$/, 're', ['s', 's', '', 'ons', 'ez', 'ent']]];
const pattern = v => PRES.find(([re, , E]) => re.test(core(v)) && v.pres.every((f, p) => f === core(v).slice(0, -2) + E[p]));
function how(v, t) {
  const c = core(v), nous = v.pres[3];
  if (t === 'present') {
    const x = pattern(v); if (x) return `Take off ${b('-' + x[1])}, then add ${b(list(x[2].map(e => e || 'nothing')))}.`;
    return /er$/.test(c) && PRES[0][2].every((e, p) => v.pres[p].endsWith(e)) ? `The ends are the usual ones: ${b(list(PRES[0][2]))}. Look at the letter that changes in the middle.` : 'This one has its own forms. Say them out loud a few times, two by two.';
  }
  if (t === 'passe_compose') return v.aux === 'a' ? `${b('avoir')} in the present, then ${b(v.pp)}. The second word never changes here.` : `${v.se ? 'The small word, then ' : ''}${b('être')} in the present, then ${b(v.pp)}. The end follows the person: ${b(`elle ${spell(v, t, 2)[1]}, ils ${spell(v, t, 5)[0]}`)}.`;
  if (t === 'imparfait') return nous.endsWith('ons') ? `Take ${b(`nous ${v.se ? 'nous ' : ''}${nous}`)}, take off ${b('-ons')}, then add ${b(list(ENDS.imparfait))}.` : `It starts with ${b(v.imp + '-')}. Then add ${b(list(ENDS.imparfait))}.`;
  if (t === 'futur_proche') return `${b('aller')} in the present, then ${b(v.inf)}. The easiest way to talk about a plan.`;
  if (t === 'futur') return `It starts with ${b(v.fut + '-')}${v.fut === c.replace(/e$/, '') ? '' : ', which you learn by heart'}. The ends are like ${b('avoir')}: ${b(list(ENDS.futur))}.`;
  if (t === 'conditionnel') return `The same start as Will, ${b(v.fut + '-')}, with the ends of Used to: ${b(list(ENDS.conditionnel))}.`;
  return `It comes after ${b('il faut que')}, ${b('je veux que')} or ${b('je suis content que')}.${v.subj.slice(0, 3).every((f, p) => f === v.pres[p]) ? ' With je, tu, il and ils it looks the same as Now.' : ''}`;
}
const WHEN = { present: 'What is true now, or happens every day.', passe_compose: 'Something that happened and is over.', imparfait: 'How things were, or what somebody did again and again.', futur_proche: 'What is about to happen, or a plan.', futur: 'Later, a promise, or a rule. You see it a lot in texts.', conditionnel: 'Polite questions, wishes, and what you would do.', subjonctif: 'What has to happen, or how you feel about it.' };

// Which forms sound the same, from their sound lines: parle, parles, parlent.
const WHO = ['je', 'tu', 'il', 'nous', 'vous', 'ils'], and = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1));
function same(v, t) {
  if (t === 'passe_compose' || t === 'futur_proche') return '';
  const by = {}; WHO.forEach((w, p) => { const f = v.se ? spell(v, t, p)[0].replace(/^(?:me |te |se |nous |vous |[mts]')/, '') : spell(v, t, p)[0], s = C.v2.phon?.w?.[f]?.join(); if (s) (by[s] ||= []).push(w); });
  const G = Object.values(by).filter(L => L.length > 1); if (!G.length) return '';
  return `<p class="small vsame">🔊 You hear the same word with ${G.map(L => `<b lang="fr">${and(L)}</b>`).join(', and with ')}. Only the spelling is different.</p>`;
}
// The part that changes is in colour: the end, or the helping verb.
function formHtml(v, t, p) {
  const f = shown(v, t, p); let n = 0;
  if (t === 'passe_compose' || t === 'futur_proche') { const i = f.lastIndexOf(' ', t === 'futur_proche' && v.se ? f.lastIndexOf(core(v)) - 2 : undefined), h = f.slice(0, i); return `<b class="vend">${esc(h)}</b>${esc(f.slice(i))}`; }
  if (ENDS[t]) n = ENDS[t][p].length; else if (t === 'present') { const x = pattern(v); n = x ? x[2][p].length : /er$/.test(core(v)) && PRES[0][2].every((e, k) => v.pres[k].endsWith(e)) ? PRES[0][2][p].length : 0; }
  return n ? `${esc(f.slice(0, -n))}<b class="vend">${esc(f.slice(-n))}</b>` : esc(f);
}
const ROWS = ['je', 'tu', 'il, elle, on', 'nous', 'vous', 'ils, elles'], QUE = ['que je', 'que tu', "qu'il, qu'elle, qu'on", 'que nous', 'que vous', "qu'ils, qu'elles"];
const subj = (v, t, p) => { const w = (t === 'subjonctif' ? QUE : ROWS)[p]; return p === 0 && /^[aeiouyhàâéèêëîïôûœ]/.test(spell(v, t, 0)[0]) ? w.replace('je', "j'") : w; };
const said = (v, t, p) => withSubj(spell(v, t, p)[0], p, WHO[p]);
const sentence = S => S[0] + S[1] + S[2];

function screenVerb(v, t) {
  const S = lines[v.id][TIMES.findIndex(x => x[0] === t)], [, name, fr, rule] = plain(t), P = wordPicture(word(v), null, { foot: true }) || picture([['flat', (FACE[v.g] || [])[1] || 'leaf'], [(FACE[v.g] || ['blocks'])[0], 200, 152, 1.9]], { foot: true });
  render('Verbs', `<section class="learncard wordcard vcard"><div class="wpic low">${P}</div><div class="zword" lang="fr">${esc(v.inf)}</div>${pronHtml(v.inf)}<div class="zen">${esc(v.en)}${state.settings.mean === 'en' ? '' : `<span class="nemean" lang="ne">${esc(v.ne)}</span>`}</div></section>
    <div class="tabs2 vtimes" role="group" aria-label="Time">${TIMES.map(([k, n]) => `<a href="#/verb/${v.id}/${k}" class="${k === t ? 'on' : ''}" ${k === t ? 'aria-current="true"' : ''}>${n}${verbTime(v.id, k) ? '<span class="vok" aria-label="done"> ✓</span>' : ''}</a>`).join('')}</div>
    <h2 class="zq">${name} <span class="muted small" lang="fr">${fr}</span></h2><p class="muted">${WHEN[t]}</p>
    <ul class="vtab">${ROWS.map((w, p) => `<li><button data-p="${p}"><span class="vwho" lang="fr">${esc(subj(v, t, p))}</span><span class="vform" lang="fr">${formHtml(v, t, p)}</span>${pronHtml(spell(v, t, p)[0])}</button></li>`).join('')}</ul>
    ${speedHtml({ replay: '.vtab button' })}${same(v, t)}
    <div class="note vhow">${how(v, t)}${twoWays(v, t) ? ` You also see ${b(said(v, t, 0).replace('aie', 'aye'))}. Both are right.` : ''} <a href="#/lesson/${rule}">Read the rule</a></div>
    <div class="wex"><button class="ghost" id="ex" aria-label="Listen to the sentence">🔊</button><div><span lang="fr" class="tapfr">${esc(S[0])}<mark class="ev">${esc(S[1])}</mark>${esc(S[2])}</span><div class="muted small">${esc(S[3])}</div></div></div>
    <div class="navrow"><a class="btn primary grow startbtn" href="#/verb/${v.id}/${t}/go">Practise ${esc(name === 'After que' ? 'it' : `“${name}”`)}</a></div>`, { back: '#/verbs', tab: 'practice' });
  onLeave(stop); document.querySelectorAll('#view [data-p]').forEach(x => x.onclick = () => { stop(); speak(said(v, t, +x.dataset.p), { rate: .8 }); }); $('#ex').onclick = () => { stop(); speak(sentence(S), { rate: .85 }); };
}

// ---------- Eight questions ----------
const uniq = L => [...new Set(L)];
// Wrong forms: other persons of the same time first, then the same person in another time, and for the past the wrong helping verb.
function wrongForms(v, t, p, right) {
  const all = q => (t === 'passe_compose' ? spell(v, t, q).at(right.endsWith('es') ? -1 : 0) : spell(v, t, q)[0]);
  const near = shuffle([0, 1, 2, 3, 4, 5].filter(q => q !== p).map(all)), far = shuffle(TIMES.filter(x => x[0] !== t).map(x => spell(v, x[0], p)[0])), ok = f => !spell(v, t, p).includes(f);
  const trap = t !== 'passe_compose' || v.se ? [] : [`${'ai as a avons avez ont suis es est sommes êtes sont'.split(' ')[p + (v.aux === 'a' ? 6 : 0)]} ${v.pp}`];
  return uniq([...trap, ...near.slice(0, 2), ...far.slice(0, 1), ...near, ...far]).filter(f => f !== right && ok(f)).slice(0, 3);
}
const gap = '<span class="blank">&nbsp;</span>', EWHO = ['I', 'you', 'he', 'we', 'you', 'they'], parts = s => s.split(', ');
export function questions(v, t, S) {
  const name = plain(t)[1], Q = [], P = shuffle([0, 1, 2, 3, 4, 5]), who = p => withSubj('', p, t === 'subjonctif' ? QUE[p].split(',')[0] : ROWS[p].split(',')[0]).trim();
  const lead = (p, f) => (p === 0 && /^[aeiouyhàâéèêëîïôûœ]/.test(f) ? who(0).replace(/je$/, "j'") : who(p) + ' ');
  const en = p => english(v, t, EWHO[p]).split(',')[0];
  // pick the form
  for (const p of P.slice(0, 3)) { const f = spell(v, t, p)[0]; Q.push({ small: `${name}. Which form fits?`, big: `<span lang="fr">${esc(lead(p, f))}${gap}</span>`, sub: en(p), ch: [f, ...wrongForms(v, t, p, f)], fr: true, say: lead(p, f) + f, full: `<b lang="fr">${esc(lead(p, f) + f)}</b> ${esc(en(p))}` }); }
  // what does it mean: for "Now" who does it, for the others when it is
  const M = t === 'present' ? shuffle([0, 3, 5, pick([1, 4])]) : shuffle([0, 2, 3, 5]);
  for (const p of M.slice(0, 2)) {
    const f = spell(v, t, p)[0], right = t === 'present' ? english(v, t, EWHO[p]).split(',')[0] : english(v, t, EWHO[p]);
    const clash = { passe_compose: 'imparfait', imparfait: 'passe_compose', present: 'subjonctif', subjonctif: 'present' }[t];
    const ch = t === 'present' ? M.filter(q => q !== p).map(q => english(v, t, EWHO[q]).split(',')[0]) : shuffle(TIMES.filter(x => x[0] !== t && x[0] !== clash && x[0] !== 'subjonctif')).map(x => english(v, x[0], EWHO[p]));
    Q.push({ small: 'What does it mean?', big: `<span lang="fr">${esc(lead(p, f) + f)}</span>`, sub: '', ch: [right, ...uniq(ch).filter(x => !parts(x).some(y => parts(right).includes(y))).slice(0, 3)], say: lead(p, f) + f, hear: true, full: `<b lang="fr">${esc(lead(p, f) + f)}</b> ${esc(right)}` });
  }
  // the sentence of the page, with a gap
  { const f = S[1][0].toLowerCase() + S[1].slice(1); Q.push({ small: 'Which form fits in the sentence?', big: `<span lang="fr">${esc(S[0])}${gap}${esc(S[2])}</span>`, long: true, sub: S[3], ch: [f, ...wrongForms(v, t, S[4], f)], fr: true, say: sentence(S), full: `<b lang="fr">${esc(sentence(S))}</b>` }); }
  // type it
  for (const p of P.slice(3, 5)) { const L = spell(v, t, p); Q.push({ small: `${name}. Type the form.`, big: `<span lang="fr">${esc(lead(p, L[0]))}${gap}</span> <span class="muted small" lang="fr">(${esc(v.inf)})</span>`, sub: en(p), type: L, say: lead(p, L[0]) + L[0], full: `<b lang="fr">${esc(lead(p, L[0]) + (p === 2 || p === 5 ? L[0] : shown(v, t, p)))}</b>` }); }
  return Q.map(q => ({ ...q, right: q.ch?.[0], ch: q.ch && shuffle(q.ch) }));
}
// "nous parlons" and "parlons" are both fine, and so is a missing accent, which is pointed out.
const bareOf = s => s.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').replace(/^(?:que |qu')?(?:je |j'|tu |il |elle |on |ils |elles )/, '');
const cut = (s, L) => { const x = bareOf(s); return L.some(f => x === f || norm(x) === norm(f)) ? x : x.replace(/^(?:que )?(?:nous|vous) /, ''); };
export const check = (s, L) => { const x = cut(s, L); return { ok: L.some(f => norm(x) === norm(f)), exact: L.includes(x) }; };

function screenGo(v, t) {
  const S = lines[v.id][TIMES.findIndex(x => x[0] === t)], Q = questions(v, t, S), opt = { back: `#/verb/${v.id}/${t}`, tab: 'practice' }, name = plain(t)[1]; let i = 0; const T = tally();
  onLeave(() => { hush(); stop(); });
  const draw = (picked = null, typed = '') => {
    if (i >= Q.length) return end(); const q = Q[i], done = picked !== null;
    const big = done ? q.big.replace(gap, `<span class="blank full">${esc(q.type ? q.type[0] : q.right)}</span>`) : q.big;
    const listen = `<div class="row" ${done || q.hear ? '' : 'hidden'}><button class="ghost" id="hear">🔊 Listen</button></div>`;      // where it comes only after the answer, it stands under the choices, so that nothing moves
    render(`${v.inf}, ${name}`, `<div class="zbar" role="progressbar" aria-label="Question ${i + 1} of ${Q.length}" aria-valuenow="${i + 1}" aria-valuemax="${Q.length}"><i style="width:${Math.round((i + (done ? 1 : .2)) / Q.length * 100)}%"></i></div>
      <p class="small muted">${q.small}</p><h2 class="zq ${q.long ? 'gapq' : 'vask'}">${big}</h2>${q.sub ? `<p class="muted">${esc(q.sub)}</p>` : ''}
      ${q.hear ? listen : ''}
      ${q.type ? `<input type="text" id="ans" enterkeyhint="go" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer" value="${esc(typed)}" ${done ? 'disabled' : ''}>${done ? '' : accentBar('ans') + '<button class="primary wide" id="check" style="margin-top:10px">Check</button>'}`
        : `<div class="choices">${q.ch.map((c, k) => `<button class="choice ${done ? (c === q.right ? 'right' : k === picked ? 'wrong' : '') : ''}" data-i="${k}" ${q.fr ? 'lang="fr"' : ''} ${done ? 'disabled' : ''}><span>${esc(c)}</span></button>`).join('')}</div>`}${q.hear ? '' : listen}${done ? '' : SKIP}`, opt); onSkip(() => { T.pass(q); hush(); stop(); i++; draw(); }); if (!done) onBack(i ? () => { hush(); stop(); i--; draw(); } : null);
    const say = () => { stop(); speak(q.say, { rate: .85 }); }; $('#hear').onclick = say; if (done) return;
    const answer = (ok, k, text = '', note = '') => {
      if (T.first(q, ok)) { bump('drills'); save(); } draw(k, text); ding(ok); if (hasClip(q.say)) setTimeout(() => document.querySelector('.fbar') && say(), 350);
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'Right' : 'Not quite'}</div><p class="small">${note}${q.full}</p>${hasClip(q.say) ? barSpeed() : ''}<div class="row"><button class="primary" id="next">${i + 1 < Q.length ? 'Next' : 'See how it went'}</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = () => { hush(); stop(); i++; draw(); }; $('#next').focus({ preventScroll: true });
    };
    if (q.type) {
      const go = () => { const x = $('#ans').value; if (!x.trim()) return toast('Type your answer first.'); const r = check(x, q.type); answer(r.ok, 0, x, r.ok && !r.exact ? 'Watch the accents and the spelling. ' : ''); };
      $('#check').onclick = go; $('#ans').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; $('#ans').focus({ preventScroll: true });
    } else document.querySelectorAll('#view [data-i]').forEach(x => x.onclick = () => { stop(); answer(q.ch[+x.dataset.i] === q.right, +x.dataset.i); });
  };
  const end = () => {
    const { right, skipped } = T.sum(), k = key(v.id, t), old = state.zero[k], W = state.drills.wrong ||= {}, w = `v:${v.id}:${t}`;      // what went wrong comes back in the drill
    if (right + skipped < Q.length) W[w] = Math.min(3, (W[w] || 0) + 1); else if (W[w] && !skipped && !--W[w]) delete W[w];
    state.zero[k] = { date: today(), ...keepBest(old, right, Q.length, skipped), n: (old?.n || 0) + 1 }; dayRec(); save(); const n = nextVerb();
    render('Verb practised', `${fin({ stop: { kind: 'words' }, right, of: Q.length, skipped, title: right === Q.length ? 'All right!' : `${right} of ${Q.length} right`, text: right > 5 ? 'The drill Mixed verbs brings this one back now and then.' : 'Look at the six forms once more, then try again. The second time is much easier.' })}
      <div class="ends">${n ? `<a class="btn wide primary startbtn" href="#/verb/${n.v.id}/${n.t}"><span>Next: <span lang="fr">${esc(n.v.inf)}</span>, ${plain(n.t)[1]}</span></a>` : ''}<a class="btn wide" href="#/verb/${v.id}/${t}">See the six forms again</a><a class="btn wide" href="#/today">Back to your path</a></div>`, opt);
  };
  draw();
}

export async function screenVerbs(id, t, go) {
  const v = verbs().find(x => x.id === id); if (!v) return screenList(); const at = location.hash;
  if (!plain(t)) t = TIMES.find(([k]) => !verbTime(id, k))?.[0] || 'present';
  if (!lines) { try { await load(); } catch { return render('Verbs', '<div class="note">This verb could not be opened. Connect to the internet once and try again.</div>', { back: '#/verbs', tab: 'practice' }); } if (location.hash !== at) return; }
  return go ? screenGo(v, t) : screenVerb(v, t);
}
