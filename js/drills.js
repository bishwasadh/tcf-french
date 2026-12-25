// Drills: le/la gender, verbs × 4 tenses, numbers (generated here), hard sounds (minimal pairs), linking words.
import { thumb, picture, wordArt, wordPicture, tintOf } from './art.js';
import { finTop, voiceMsg } from './social.js';
import { host, teacher } from './host.js';
import { ding } from './ding.js';
import { state, save, today, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, norm } from './speech.js';
import { $, esc, render, toast, shuffle, pick, onLeave, block } from './ui.js';
import { speedHtml } from './say.js';
import { TIMES, spell } from './verbforms.js';

// ---------- French numbers in words (0–9999), for the number drill ----------
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function below100(n) {
  if (n < 20) return U[n];
  const t = Math.floor(n / 10), u = n % 10;
  if (t < 7) return T[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + U[u]);
  if (t === 7) return 'soixante' + (u === 1 ? ' et onze' : '-' + U[10 + u]);
  if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + U[u];
  return 'quatre-vingt-' + U[10 + u];
}
export function numFr(n) {
  if (n < 100) return below100(n);
  if (n < 1000) {
    const h = Math.floor(n / 100), r = n % 100;
    const head = h === 1 ? 'cent' : U[h] + ' cent' + (r === 0 ? 's' : '');
    return r ? head + ' ' + below100(r) : head;
  }
  const k = Math.floor(n / 1000), r = n % 1000;
  const head = k === 1 ? 'mille' : numFr(k) + ' mille';
  return r ? head + ' ' + numFr(r) : head;
}
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const p2 = n => String(n).padStart(2, '0');
const digits = s => String(s).replace(/\D/g, '');
const pairFr = n => n < 10 ? 'zéro ' + U[n] : numFr(n);

function numberQ() {
  const kind = pick(['price', 'price', 'time', 'date', 'phone', 'number', 'number']);
  if (kind === 'price') {
    const d = pick([rnd(1, 20), rnd(20, 99), rnd(70, 99), rnd(100, 450)]), c = pick([0, 25, 50, 75, 99, 95, rnd(1, 98)]);
    const show = `${d},${p2(c)} $`;
    return { kind: 'Price', say: `${numFr(d)} dollar${d > 1 ? 's' : ''}${c ? ' ' + numFr(c) : ''}`, hint: 'Type the price, e.g. 12.50', show,
      ok: v => { const x = digits(v); return x === `${d}${p2(c)}` || (!c && x === String(d)); } };
  }
  if (kind === 'time') {
    const h = rnd(1, 23), m = pick([0, 15, 30, 45, rnd(1, 59)]);
    return { kind: 'Time', say: `${h === 1 ? 'une' : numFr(h)} heure${h > 1 ? 's' : ''}${m ? ' ' + numFr(m) : ''}`, hint: 'Type the time, e.g. 14:30', show: `${h} h ${p2(m)}`,
      ok: v => { const x = digits(v); return x === `${h}${p2(m)}` || x === `${p2(h)}${p2(m)}` || (!m && x === String(h)); } };
  }
  if (kind === 'date') {
    const mo = rnd(0, 11), d = rnd(1, DAYS_IN[mo]);
    return { kind: 'Date', say: `le ${d === 1 ? 'premier' : numFr(d)} ${MONTHS[mo]}`, hint: 'Type day and month, e.g. 3 mars or 3/3', show: `le ${d} ${MONTHS[mo]}`,
      ok: v => { const n = norm(v); const nums = n.match(/\d+/g) || []; if (Number(nums[0]) !== d) return false; return n.includes(norm(MONTHS[mo])) || Number(nums[1]) === mo + 1; } };
  }
  if (kind === 'phone') {
    const area = pick([514, 438, 450, 418, 819, 613, 416, 647, 905, 289]), a = rnd(200, 989), b = rnd(0, 99), c = rnd(0, 99);
    const sd = n => String(n).split('').map(x => U[x]).join(' ');
    return { kind: 'Phone number', say: `${sd(area)}, ${sd(a)}, ${pairFr(b)}, ${pairFr(c)}`, hint: 'Type the 10 digits', show: `${area} ${a}-${p2(b)}${p2(c)}`,
      ok: v => digits(v) === `${area}${a}${p2(b)}${p2(c)}` };
  }
  const n = pick([rnd(60, 99), rnd(60, 99), rnd(100, 999), rnd(1000, 2030)]);
  return { kind: 'Number', say: numFr(n), hint: 'Type the number', show: String(n), ok: v => digits(v) === String(n) };
}

// ---------- Rounds: each question is {title, prompt, say?, choices?, a?, ok?(text), reveal, key} ----------
const ROUND = 10;
const wrongW = k => (state.drills.wrong || {})[k] || 0;
const weighted = (items, keyOf) => shuffle(items).sort((x, y) => wrongW(keyOf(y)) - wrongW(keyOf(x)));

function genderRound() {
  const N = C.v2.gender?.nouns || [];
  return weighted(N, n => 'g:' + n.id).slice(0, ROUND).map(n => {
    const vowel = /^[aeiouhâéèêîôûœ]/i.test(n.noun);
    const art = n.g === 'm' ? (vowel ? "l'" : 'le') : (vowel ? "l'" : 'la');
    return { key: 'g:' + n.id, title: 'Masculine or feminine?', pic: { fr: n.noun, en: n.en, g: n.g }, prompt: `<div class="zword" lang="fr">${esc(n.noun)}</div><div class="zen">${esc(n.en)}</div>`,
      say: n.noun, choices: ['un, le', 'une, la'], under: ['masculine', 'feminine'], chLang: 'fr', a: n.g === 'm' ? 0 : 1,
      reveal: `<b lang="fr">${n.g === 'm' ? 'un' : 'une'} ${esc(n.noun)}</b> · <span lang="fr">${esc(art)}${art.endsWith("'") ? '' : ' '}${esc(n.noun)}</span>${n.rule ? `<div class="small muted">${esc(n.rule)}</div>` : ''}` };
  });
}
const TENSES = { present: 'présent', passe_compose: 'passé composé', futur_proche: 'futur proche', conditionnel: 'conditionnel', imparfait: 'imparfait', futur: 'futur simple' };
const VT = { present: 'teal', passe_compose: 'sand', futur_proche: 'leaf', conditionnel: 'pink', imparfait: 'blue', futur: 'sun' };
// The verbs asked here: the ones practised on the verb pages (verbs.js), and always the first ones. "All" asks four times, and every other time that was practised.
const EARLY = new Set('prendre venir dire mettre voir partir comprendre'.split(' ')), met = (v, t) => state.zero[`vb-${v.id}-${t}`];
const PRON = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'];
// "il est allé / elle est allée", "nous sommes allé(e)s" → every accepted spelling
const expand = f => { const m = f.match(/\(([^)]*)\)/); if (!m) return [f]; return [...expand(f.replace(m[0], '')), ...expand(f.replace(m[0], m[1]))]; };
const alts = form => form.split(/\s+\/\s+/).flatMap(f => expand(f.replace(/\s+\(/g, '(')));
const exactStrip = s => s.trim().toLowerCase().replace(/’/g, "'").replace(/^(je |j'|tu |il\/elle |il |elle |on |nous |vous |ils\/elles |ils |elles )/, '');
const stripPron = s => norm(s).replace(/^(je|j|tu|il elle|il|elle|on|nous|vous|ils elles|ils|elles) /, '');
function verbRound(tense) {
  const all = C.v2.verbs?.verbs || []; if (!all.length) return [];
  const V = all.filter(v => ['big', 'can', 'er'].includes(v.g) || EARLY.has(v.id) || TIMES.some(([t]) => met(v, t))), T = v => Object.keys(TENSES).filter((t, k) => k < 4 || met(v, t));
  // Two of the ten are forms that went wrong before.
  const back = shuffle(V.flatMap(v => T(v).filter(t => wrongW(`v:${v.id}:${t}`) && (!tense || tense === 'all' || t === tense)).map(t => [v, t]))).slice(0, 2);
  return Array.from({ length: ROUND }, (_, k) => {
    const [v, t] = back[k - 4] || (x => [x, tense && tense !== 'all' ? tense : pick(T(x))])(pick(V)), p = rnd(0, 5);
    const form = v[t][p], every = () => [...alts(form), ...spell(v, t, p)];
    return { key: `v:${v.id}:${t}`, title: 'Put the verb in the right form', who: ['p1', 'p4', 'p7', 'p8', 'p5', 'p3'][p], tint: VT[t], prompt: `<small>${esc(TENSES[t])}</small><div class="zword" lang="fr">${esc(PRON[p])} · ${esc(v.inf)}</div><p>${esc(v.en)}</p>`, tell: true,
      hint: 'With or without the pronoun',
      ok: x => every().some(f => stripPron(x) === stripPron(f) || norm(x) === norm(f)),
      exact: x => every().some(f => exactStrip(x) === exactStrip(f)),
      say: form, reveal: `<b lang="fr">${esc(form)}</b>${v.note ? `<div class="small muted">${esc(v.note)}</div>` : ''}<div class="small"><a href="#/verb/${v.id}/${t}">See the six forms</a></div>` };
  });
}
function soundsRound() {
  const P = C.v2.sounds?.pairs || [];
  return weighted(P, p => 's:' + p.id).slice(0, ROUND).map(p => {
    const t = Math.random() < .5 ? 0 : 1, words = [p.a, p.b];
    return { key: 's:' + p.id, title: 'Which word do you hear?', prompt: `<p class="muted">${esc(p.sound.replace(/\//g, ' or '))}</p>`, two: true, say: words[t], autoplay: true,
      choices: words, a: t, chLang: 'fr', reveal: `You heard <b lang="fr">${esc(words[t])}</b>. <span class="small muted">${esc(p.hint)}</span>` };
  });
}
function linkingRound() {
  const W = C.v2.linking?.words || [];
  if (W.length < 4) return [];
  return shuffle(W).slice(0, ROUND).map(w => {
    const others = shuffle(W.filter(x => x.fr !== w.fr)).slice(0, 3);
    const re = new RegExp(`(^|[^\\p{L}])(${w.fr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|$)`, 'iu');
    if (re.test(w.ex)) {
      const ch = shuffle([w, ...others]);
      return { key: 'l:' + w.fr, title: 'Fill the gap', who: teacher(), tint: 'sun', long: true, tell: true, prompt: `<div class="zword" lang="fr">${esc(w.ex.replace(re, '$1_____'))}</div><p>${esc(w.exEn)}</p>`,
        choices: ch.map(x => x.fr), a: ch.indexOf(w), chLang: 'fr', say: w.ex, reveal: `<b lang="fr">${esc(w.fr)}</b> = ${esc(w.en)} (${esc(w.use)})` };
    }
    const ch = shuffle([w, ...others]);
    return { key: 'l:' + w.fr, title: 'What does it mean?', who: teacher(), tint: 'teal', prompt: `<div class="zword" lang="fr">${esc(w.fr)}</div>`, choices: ch.map(x => x.en), a: ch.indexOf(w), say: w.fr,
      reveal: `<b lang="fr">${esc(w.fr)}</b> = ${esc(w.en)} (${esc(w.use)})<div lang="fr" class="small tapfr">${esc(w.ex)}</div><div class="small muted">${esc(w.exEn)}</div>` };
  });
}
function numbersRound() {
  return Array.from({ length: ROUND }, () => { const q = numberQ(); return { key: null, title: 'Type what you hear', prompt: `<p class="muted">${esc(q.kind)}</p>`, say: q.say, autoplay: true, hint: q.hint, ok: q.ok, reveal: `<b>${esc(q.show)}</b><div class="small muted" lang="fr">${esc(q.say)}</div>` }; });
}

// Mixed grammar: one question from each of ten lessons that are done, the wrong ones and the oldest lessons first. Nobody says which rule it is, like in real life.
function mixRound() {
  const L = C.v2.grammar?.lessons || [], G = state.grammar, done = L.filter(l => G[l.id]), from = done.length >= 5 ? done : [...done, ...L.filter(l => !G[l.id]).slice(0, 5 - done.length)];
  const age = l => (G[l.id] ? G[l.id].date + (G[l.id].right < G[l.id].of ? '0' : '1') : '9');
  const all = from.flatMap(l => l.check.map((q, k) => ({ l, q, key: `m:${l.id}:${k}` }))), left = shuffle(all).sort((a, b) => wrongW(b.key) - wrongW(a.key) || (age(a.l) < age(b.l) ? -1 : age(a.l) > age(b.l) ? 1 : 0)), out = [], n = {};
  for (let most = 1; out.length < ROUND && most < 5; most++) for (const x of left) if (out.length < ROUND && !out.includes(x) && (n[x.l.id] || 0) < most) { out.push(x); n[x.l.id] = (n[x.l.id] || 0) + 1; }
  return shuffle(out).map(({ l, q, key }) => {
    const ch = shuffle(q.ch), right = q.ch[q.a], gap = q.q.includes('___');
    return { key, title: gap ? 'Fill the gap' : 'Choose the right one', who: teacher(), tint: 'leaf', long: true, prompt: `<div class="zword" ${gap ? 'lang="fr"' : ''}>${esc(q.q.replace('___', '_____'))}</div>`, choices: ch, a: ch.indexOf(right), chLang: 'fr',
      reveal: `<b lang="fr">${esc(right)}</b><div class="small"><a href="#/lesson/${l.id}">Read the rule again: ${esc(l.title_en)}</a></div>` };
  });
}

export const DRILLS = {
  mix: { short: 'Mixed grammar', name: 'Mixed grammar, from the lessons you did', ico: '🧩', make: mixRound, need: 'grammar' },
  gender: { short: 'Gender', name: 'le or la? (gender)', ico: '⚥', make: genderRound, need: 'gender' },
  verbs: { short: 'Verbs', name: 'Mixed verbs', ico: '🔤', make: verbRound, need: 'verbs' },
  numbers: { short: 'Numbers', name: 'Numbers: prices, times, dates, phones', ico: '🔢', make: numbersRound },
  sounds: { short: 'Hard sounds', name: 'Hard sounds (u/ou, an/on/in…)', ico: '👂', make: soundsRound, need: 'sounds' },
  linking: { short: 'Linking words', name: 'Linking words', ico: '🔗', make: linkingRound, need: 'linking' },
};

const FACE = { mix: ['puzzle', 'red'], gender: ['tile', 'pink', { t: 'le' }], verbs: ['blocks', 'leaf'], numbers: ['num', 'blue', { n: '1 2' }], sounds: ['ear', 'sun'], linking: ['tile', 'teal', { t: 'et' }] };
export function screenDrills() {
  const st = k => { const d = state.drills[k]; return d ? `${d.ok}/${d.n} right so far` : 'not started'; };
  const html = `<section class="lead"><h2>Quick rounds of ${ROUND}</h2><p>One thing at a time, until you don't have to think. Wrong answers come back more often.</p></section><ul class="rows">` + Object.entries(DRILLS).map(([k, d]) => {
    const ready = !d.need || C.v2[d.need];
    return ready ? `<li><a class="zrow" href="#/drill/${k}"><span class="thumb">${thumb(...FACE[k])}</span><span class="grow">${esc(d.name)}<span class="small muted sub">${st(k)}</span></span></a></li>` : `<div class="block done"><span class="ico">${d.ico}</span><span class="grow"><b>${esc(d.name)}</b><span class="small muted">Content coming soon</span></span></div>`;
  }).join('') + '</ul>';
  render('Drills', html, { back: '#/practice', tab: 'practice' });
}

export function screenDrill(kind, opt) {
  const D = DRILLS[kind]; if (!D) { location.hash = '#/drills'; return; }
  let qs = D.make(opt), i = 0, right = 0, answered = false, val = '', picked = null, good = false, note = '';
  if (!qs.length) { render(D.name, `<div class="card muted">Content for this drill isn't here yet.</div>`, { back: '#/drills' }); return; }
  const rate = () => state.settings.rate;
  const draw = () => {
    if (i >= qs.length) {
      render(D.short, `<section class="fin">${finTop({ picture: `<span class="thumb">${thumb(...FACE[kind])}</span>`, right, of: qs.length, title: right === qs.length ? 'All right!' : `${right} of ${qs.length} right`, text: right === qs.length ? 'Parfait !' : right >= qs.length * .7 ? 'Bien joué ! The ones you missed come back more often.' : 'The ones you missed come back more often, so it gets easier.' })}</section>
        <div class="navrow"><a class="btn grow" href="#/drills">All drills</a><button class="primary grow" id="again">Another round</button></div>`, { back: '#/drills', tab: 'practice' });
      $('#again').onclick = () => { qs = D.make(opt); i = 0; right = 0; draw(); };
      return;
    }
    const q = qs[i];
    const tenseBar = kind === 'verbs' ? `<div class="tabs2">${[['all', 'All'], ...Object.entries(TENSES)].map(([k, n]) => `<button class="${(opt || 'all') === k ? 'on' : ''}" data-tense="${k}">${esc(n)}</button>`).join('')}</div>` : '';
    const word = q.pic && (wordPicture(q.pic, null, { foot: true }) || picture([['flat', tintOf(q.pic.fr)]], { foot: true }));
    const top = q.pic ? `<section class="learncard dq"><div class="wpic low${wordArt(q.pic) ? '' : ' bare'}">${word}</div>${q.prompt}</section>` : q.who ? host(answered ? q.prompt.replace('_____', `<mark class="filled">${esc(q.choices?.[q.a])}</mark>`) : q.prompt, { who: q.who, tint: q.tint, long: q.long, still: answered }) : '';
    const hear = !q.say ? '' : q.autoplay ? voiceMsg() + speedHtml() : `<div class="row hearrow"><button id="hear">🔊 ${q.tell && !answered ? 'Hear the answer' : 'Hear it'}</button></div>${speedHtml()}`;
    render(D.short, `<div class="zbar" role="progressbar" aria-label="Question ${i + 1} of ${qs.length}" aria-valuenow="${i + 1}" aria-valuemax="${qs.length}"><i style="width:${Math.round((i + (answered ? 1 : .15)) / qs.length * 100)}%"></i></div>${tenseBar}
      ${top}<h2 class="zq">${esc(q.title)}</h2>${top ? '' : q.prompt}${q.autoplay ? hear : ''}
      ${q.choices ? `<div class="choices ${q.under || q.two ? 'two' : ''}">${q.choices.map((c, k) => {
        let cls = answered ? (k === q.a ? 'right' : k === picked ? 'wrong' : '') : '';
        return `<button class="choice ${cls}" data-ch="${k}" ${answered ? 'disabled' : ''}><span ${q.chLang ? `lang="${q.chLang}"` : ''}>${esc(c)}</span>${q.under ? `<small>${q.under[k]}</small>` : ''}</button>`;
      }).join('')}</div>`
      : `<input type="text" id="ans" lang="fr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(q.hint || '')}" value="${esc(val)}" ${answered ? 'disabled' : ''}>
         ${answered ? '' : `<button class="primary wide" id="check" style="margin-top:8px">Check</button>`}`}
      ${answered ? `<div class="${good ? 'goodnote' : 'note'} dans">${good ? '✓ Right. ' : '✗ '}${note}${q.reveal}</div><button class="primary wide" id="next">${i + 1 < qs.length ? 'Next' : 'See how it went'}</button>` : ''}${q.autoplay ? '' : hear}`, { back: '#/drills', tab: 'practice' });
    view().querySelectorAll('[data-tense]').forEach(b => b.onclick = () => { location.hash = '#/drill/verbs/' + b.dataset.tense; });
    const h = $('#hear'); if (h) h.onclick = () => speak(q.say, { rate: rate() });
    const sl = $('#slow'); if (sl) sl.onclick = () => speak(q.say, { rate: 0.65 });
    const finish = ok => {
      answered = true; good = ok; ding(ok); if (ok) right++;
      const d = state.drills[kind] ||= { n: 0, ok: 0 }; d.n++; if (ok) d.ok++; d.date = today();
      if (q.key) { const w = state.drills.wrong ||= {}; if (ok) { if (w[q.key]) w[q.key]--; if (!w[q.key]) delete w[q.key]; } else w[q.key] = (w[q.key] || 0) + 1; }
      bump('drills'); save(); draw();
    };
    view().querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { picked = Number(b.dataset.ch); finish(picked === q.a); });
    const ck = $('#check');
    if (ck) {
      const go = () => { val = $('#ans').value; if (!val.trim()) { toast('Type your answer first.'); return; } const ok = q.ok(val); note = ok && q.exact && !q.exact(val) ? 'Watch the accents and spelling: ' : ''; finish(ok); };
      ck.onclick = go; $('#ans').onkeydown = e => { if (e.key === 'Enter') go(); }; $('#ans').focus();
    }
    const nx = $('#next'); if (nx) nx.onclick = () => { stop(); i++; answered = false; val = ''; picked = null; note = ''; draw(); if (qs[i]?.autoplay) speak(qs[i].say, { rate: rate() }); };
  };
  onLeave(stop);
  draw();
  if (qs[0].autoplay) speak(qs[0].say, { rate: rate() });
}
const view = () => $('#view');
