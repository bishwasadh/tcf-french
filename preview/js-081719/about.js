// Talk about yourself (data/v2/about.json, source tools/about-src.txt): speaking task 1, the first two minutes of the exam, are questions about you.
// Twelve topics. One topic = three ways the examiner may ask, then your own answer built sentence by sentence, then saying it without reading, then the examiner asks.
// The answer is made of whole sentences with choices, so it is right French from the start; a choice can also be typed. Nobody marks it.
// Finished topics are kept in state.zero under the topic's id (ab01 ...) with the learner's own choices (say), so they sync. What is not finished waits in localStorage.
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, quizClip } from './speech.js';
import { $, esc, render, onLeave, shuffle, toast, fmtTime } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { rowsHtml, wireRows } from './ladder.js';
import { recordBox } from './recbox.js';
import { saveRound } from './learn.js';
import { stage } from './path.js';
import { ding, hush } from './ding.js';
import { stopPic, mark, voiceMsg, fin, art } from './social.js';
import { stopPicture } from './art.js';
import { icon } from './icons.js';
import { host, examiner } from './host.js';

export const abouts = () => C.v2.about?.topics || [];
export const aboutsDone = () => abouts().filter(t => state.zero[t.id]).length;
export const nextAbout = () => abouts().find(t => !state.zero[t.id]) || null;
export const aboutToday = () => abouts().some(t => state.zero[t.id]?.date === today());
const helps = () => C.v2.about?.help || [];
const LIST = { back: '#/about', tab: 'practice' }, say = (fr, rate = .8) => { stop(); return speak(fr.replace(/…/g, '').replace(/\s+([?!:])/g, ' $1').trim(), { rate }); };
const LISTEN = '<div class="row hearrow"><button class="primary" id="hear">🔊 Listen again</button><button id="slow">🐢 Slower</button></div>';
const all = s => document.querySelectorAll('#view ' + s);

// ---------- The learner's own sentences ----------
// say = { "0": { p: [choice or [French, English] typed by the learner, ...], off: 1 when left out }, ... }: only what differs from the first choices.
const pickOf = (x, m, k) => { const v = m?.p?.[k]; return Array.isArray(v) ? v : x.s[k][v] || x.s[k][0]; };
const fill = (x, m, part) => x[part ? 'en' : 'fr'].replace(/\{(\d)\}/g, (_, n) => pickOf(x, m, n - 1)[part]);
const typed = m => (m?.p || []).some(Array.isArray);
const mineOf = (t, own) => t.lines.map((x, i) => ({ x, i, m: own[i] })).filter(o => !o.m?.off).map(o => ({ ...o, fr: fill(o.x, o.m, 0), en: fill(o.x, o.m, 1), own: typed(o.m) }));
const KEY = id => 'draft-' + id;
const draftOf = id => { try { const d = JSON.parse(localStorage.getItem(KEY(id))); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch { return null; } };
const ownOf = t => draftOf(t.id) || structuredClone(state.zero[t.id]?.say || {});
// Words for "Something else": what the learner types, in English or French, looked up in the word lists.
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').trim();
const ART = /^(?:un|une|le|la|les|des|du) |^l['’]/i;
export function lookFor(q, options) {
  const s = plain(q); if (s.length < 2) return []; const bare = !options.some(o => ART.test(o[0])), hit = [];
  for (const w of C.words) {
    const fr = w.fr.split(/ — |\s*[/(]/)[0].trim(), en = w.en.split(/[;(]/)[0].trim(); if (!fr || /[.!?…]/.test(fr)) continue;
    const e = plain(en).split(/,\s*/).map(x => x.replace(/^(?:to|a|an|the) /, '')), f = plain(fr).replace(ART, '');
    const n = e.includes(s) || f === s ? 3 : e.some(x => x.startsWith(s)) || f.startsWith(s) ? 2 : e.some(x => x.split(' ').includes(s)) ? 1 : 0;
    if (n) hit.push([n - fr.length / 100, bare ? fr.replace(ART, '') : fr, en]);
  }
  const seen = new Set(); return hit.sort((a, b) => b[0] - a[0]).filter(h => !seen.has(h[1]) && seen.add(h[1])).slice(0, 4).map(h => [h[1], h[2]]);
}

// ---------- List ----------
const row = t => { const d = state.zero[t.id]; return `<li data-k="speaking"><a class="zrow" href="#/about/${t.id}">${stopPic({ kind: 'about', id: t.id }, mark(d))}<span class="grow">${esc(t.title_en)}<span class="small muted sub">${d ? `Your answer has ${d.n} sentences` : `<span lang="fr">${esc(t.title)}</span>`}</span></span></a></li>`; };
const link = (href, face, name, sub) => `<li data-k="speaking"><a class="zrow" href="${href}">${art(...face)}<span class="grow">${name}<span class="small muted sub">${sub}</span></span></a></li>`;
function screenList() {
  const L = abouts(), n = aboutsDone(), nx = nextAbout();
  render('Talk about yourself', `<section class="lead"><h2>${n ? `${n} of ${L.length} answers ready` : 'The first two minutes are about you'}</h2><p>The speaking exam starts with questions about your life. You get no time to prepare on the day, but you can guess the questions. Here you make your own answers and learn to say them.</p></section>
    ${nx ? `<a class="btn primary wide startbtn" href="#/about/${nx.id}">${n ? 'Next' : 'Start'}: ${esc(nx.title_en)}</a>` : ''}
    <section class="group" style="margin-top:28px"><h3>Practise it</h3><ul class="rows list">${n ? link('#/about/interview', ['talk', 'teal'], 'The interview', `The examiner asks ${Math.min(5, n + 1)} questions from your topics`) + link('#/about/mine', ['bubble', 'sun'], 'All my answers', 'Read them, hear them, change them') : ''}${link('#/about/help', ['help', 'red'], 'When you don\'t understand', 'Six sentences that save you')}</ul></section>
    <section class="group"><h3>Twelve topics <span class="muted">about 10 minutes each</span></h3><ul class="rows list">${L.map(row).join('')}</ul></section>
    <details class="tip"><summary>Don't learn it like a poem</summary><p>The examiner can stop you and ask something else. Know your ideas and the sentences that carry them, and change a word or two each time you practise.</p></details>
    <p class="small muted">Written for this app. No French teacher has checked it yet.</p>`, { back: '#/practice', tab: 'practice' });
}
function screenHelp() {
  const L = helps(); render('When you don\'t understand', `<section class="lead"><h2>Six sentences that save you</h2><p>You may ask the examiner to repeat. That is normal in a conversation. Say it in French.</p></section>${rowsHtml(L, { one: true })}`, LIST); const halt = wireRows(L); onLeave(halt);
}
function screenMine() {
  const L = abouts().filter(t => state.zero[t.id]); if (!L.length) return screenList();
  const G = L.map(t => ({ t, M: mineOf(t, state.zero[t.id].say || {}) })), rows = G.flatMap(g => g.M.map(m => [m.fr, m.en])); let k = 0;
  render('All my answers', `<section class="lead"><h2>${rows.length} sentences about you</h2><p>Tap a sentence to hear it, or play all of them and repeat.</p></section><div class="cbar"><button class="primary" id="play"></button></div>${speedHtml()}
    ${G.map(({ t, M }) => `<section class="group" style="margin-top:20px"><div class="spread"><h3>${esc(t.title_en)}</h3><a class="btn small" href="#/about/${t.id}">Change</a></div><div class="crows grows">${M.map(m => `<button class="crow one" data-r="${k++}"><span><b lang="fr">${esc(m.fr)}</b>${pronHtml(m.fr, '', m.own)}</span><span>${esc(m.en)}</span></button>`).join('')}</div></section>`).join('')}`, LIST);
  onLeave(wireRows(rows));
}

export function screenAbout(id) {
  if (id === 'help') return screenHelp(); if (id === 'mine') return screenMine(); if (id === 'interview' && aboutsDone()) return interview();
  const t = abouts().find(x => x.id === id); if (!t) return screenList();
  const old = state.zero[t.id], title = t.title_en, N = t.lines.length, STEPS = 1 + 2 + N + 3; let own = ownOf(t), halt = null, off = null, right = 0, asked = 0;
  onLeave(() => { hush(); if (halt) halt(); if (off) off(); stop(); });
  const clear = () => { hush(); if (halt) halt(); halt = null; if (off) off(); off = null; stop(); };
  const top = n => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${n}" aria-valuemax="${STEPS}"><i style="width:${Math.round(n / STEPS * 100)}%"></i></div>`;
  const keep = () => { try { localStorage.setItem(KEY(t.id), JSON.stringify(own)); } catch { } };
  const nav = (go, label, back) => { $('#nx').onclick = () => { clear(); go(); }; if ($('#bk')) $('#bk').onclick = () => { clear(); back(); }; };

  // 1. Three ways the examiner may ask.
  const intro = () => {
    render(title, `${top(0)}<div class="wpic low">${stopPicture({ kind: 'about', id: t.id }, { foot: true })}</div><section class="lead"><h2 lang="fr">${esc(t.title)}</h2><p>The examiner can ask it in different words. All three want to know ${esc(t.want)}.</p></section>${rowsHtml(t.ask, { one: true })}
      <div class="navrow">${old || draftOf(t.id) ? '<button id="bk">My answer</button>' : ''}<button class="primary grow" id="nx">Next</button></div>`, { back: '#/about', tab: 'practice' });
    halt = wireRows(t.ask); nav(() => quiz(0), '', () => answer());
  };
  // 2. What does the examiner want to know? One question of this topic, one of another topic.
  const other = shuffle(abouts().filter(x => x.id !== t.id)), Q = shuffle([[t, shuffle(t.ask)[0]], [other[0], shuffle(other[0].ask)[0]]]);
  const quiz = k => {
    if (k >= Q.length) return build(0);
    const [of, [fr, en]] = Q[k], ear = quizClip(fr), ch = shuffle([of.want, ...shuffle([...new Set([t.want, ...other.map(x => x.want)])].filter(w => w !== of.want)).slice(0, 2)]);
    render(title, `${top(1 + k)}<h2 class="zq">What does the examiner want to know?</h2>${ear ? '' : `<div class="zword" lang="fr">${esc(fr)}</div>`}${ear ? voiceMsg() : '<div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button></div>'}${speedHtml()}<div class="choices">${ch.map((c, i) => `<button class="choice" data-c="${i}"><span>${esc(c[0].toUpperCase() + c.slice(1))}</span></button>`).join('')}</div>`, LIST);
    $('#hear').onclick = () => say(fr); if ($('#slow')) $('#slow').onclick = () => say(fr, .6); say(fr);
    all('[data-c]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.c] === of.want; asked++; if (ok) right++; all('[data-c]').forEach((x, i) => { x.disabled = true; if (ch[i] === of.want) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'You understood' : 'Not quite'}</div><div class="small fbit"><b lang="fr">${esc(fr)}</b> = ${esc(en)}${pronHtml(fr)}</div><div class="row"><button class="primary" id="next">Next</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = () => { clear(); quiz(k + 1); }; $('#next').focus({ preventScroll: true }); ding(ok);
    });
  };
  // 3. Your answer, one sentence at a time: tap what is true for you.
  const build = (i, one = false) => {
    if (i >= N) return answer(); const x = t.lines[i], done = () => (one ? answer() : build(i + 1)); let open = -1;
    const set = (k, v) => { const m = own[i] ||= {}; m.p = x.s.map((_, j) => m.p?.[j] ?? 0); m.p[k] = v; delete m.off; keep(); };
    const draw = (loud = true) => {
      const m = own[i], fr = fill(x, m, 0), en = fill(x, m, 1), parts = x.fr.split(/(\{\d\})/).map(s => (/^\{\d\}$/.test(s) ? `<mark>${esc(pickOf(x, m, s[1] - 1)[0])}</mark>` : esc(s))).join('');
      render(title, `${top(3 + i)}<p class="small muted">${x.more ? 'One longer sentence, if you want' : `Sentence ${i + 1}`}</p><h2 class="zq">${esc(x.goal)}</h2>
        <button class="mysay" id="hear"><span class="play" aria-hidden="true">${icon('sound')}</span><span><b lang="fr">${parts}</b>${pronHtml(fr, '', typed(m))}<span class="mean">${esc(en)}</span></span></button>${speedHtml()}
        ${x.s.map((S, k) => { const v = m?.p?.[k] ?? 0, mine = Array.isArray(v); return `<div class="pickchips" role="group" aria-label="Choose">${S.map((o, j) => `<button data-s="${k}" data-o="${j}" aria-pressed="${v === j}"><b lang="fr">${esc(o[0])}</b>${o[1] !== o[0] ? `<span>${esc(o[1])}</span>` : ''}</button>`).join('')}<button data-s="${k}" data-own aria-pressed="${mine}" aria-expanded="${open === k}">${mine ? `<b lang="fr">${esc(v[0])}</b>` : 'Something else'}</button></div>
          ${open === k ? `<div class="ownbox"><label class="small muted" for="own">Type it in French, or an English word to look for</label><input id="own" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="60" placeholder="${esc(S[0][0])}" value="${mine ? esc(v[0]) : ''}"><div class="pickchips" id="hits"></div><button id="use" class="small">Use what I typed</button></div>` : ''}`; }).join('')}
        <div class="navrow"><button id="no">Leave it out</button><button class="primary grow" id="nx">${one ? 'Done' : 'I say it like this'}</button></div>`, LIST);
      $('#hear').onclick = () => say(fr); if (loud) say(fr);
      all('[data-o]').forEach(b => b.onclick = () => { open = -1; set(+b.dataset.s, +b.dataset.o); draw(); $(`[data-s="${b.dataset.s}"][data-o="${b.dataset.o}"]`)?.focus({ preventScroll: true }); });
      all('[data-own]').forEach(b => b.onclick = () => { open = open === +b.dataset.s ? -1 : +b.dataset.s; draw(false); $('#own')?.focus(); });
      const inp = $('#own'); if (inp) {
        const S = x.s[open], hits = $('#hits'), use = v => { set(open, v); open = -1; draw(); };
        inp.oninput = () => { const H = lookFor(inp.value, S); hits.innerHTML = H.map((h, j) => `<button data-h="${j}"><b lang="fr">${esc(h[0])}</b><span>${esc(h[1])}</span></button>`).join(''); hits.querySelectorAll('[data-h]').forEach(b => b.onclick = () => use(H[+b.dataset.h])); };
        const own1 = () => { const v = inp.value.trim().replace(/[.!?]+$/, ''); if (!v) { toast('Type something first.'); return; } use([v, v]); };
        $('#use').onclick = own1; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); own1(); } };
      }
      $('#nx').onclick = () => { own[i] ||= {}; delete own[i].off; keep(); clear(); done(); };
      $('#no').onclick = () => { if (mineOf(t, own).filter(o => o.i !== i).length < 3) { toast('Keep at least three sentences.'); return; } (own[i] ||= {}).off = 1; keep(); clear(); done(); };
    };
    draw();
  };
  // 4. The whole answer: hear it, change a sentence.
  const answer = () => {
    clear(); const M = mineOf(t, own), rows = M.map(m => [m.fr, m.en]), out = t.lines.map((x, i) => ({ x, i })).filter(o => own[o.i]?.off);
    render('My answer', `${top(3 + N)}<section class="lead"><h2>This is your answer</h2><p>Listen, and say each sentence out loud. The pencil changes a sentence.</p></section><div class="cbar"><button class="primary" id="play"></button></div>${speedHtml()}
      <div class="crows grows mines">${M.map((m, k) => `<div class="minerow"><button class="crow one" data-r="${k}"><span><b lang="fr">${esc(m.fr)}</b>${pronHtml(m.fr, '', m.own)}</span><span>${esc(m.en)}</span></button><button class="ghost" data-e="${m.i}" aria-label="Change this sentence">${icon('pen')}</button></div>`).join('')}</div>
      ${out.length ? `<p class="small muted">Left out: ${out.map(o => `<button class="ghost small" data-e="${o.i}">${esc(o.x.goal)}</button>`).join(' ')}</p>` : ''}
      <div class="navrow"><button class="primary grow" id="nx">Say it without reading</button></div>`, LIST);
    halt = wireRows(rows); all('[data-e]').forEach(b => b.onclick = () => { clear(); const i = +b.dataset.e; if (own[i]) delete own[i].off; build(i, true); }); nav(() => heart());
  };
  // 5. Without reading: the English and the first word, then look. What was not there yet comes back once.
  const heart = () => {
    const S = mineOf(t, own).map(m => ({ m })); let k = 0, knew = 0; const of = S.length;
    const one = () => {
      const s = S[k]; if (!s) { right += knew; asked += of; return exam(0); } const { m } = s, start = m.fr.split(' ').slice(0, m.fr.split(' ').length > 6 ? 2 : 1).join(' ').replace(/,$/, '');
      render('Without reading', `${top(4 + N)}<p class="small muted">${s.again ? 'Once more' : `${k + 1} of ${of}`}</p><h2 class="zq">Say it in French</h2><div class="zen">${esc(m.en)}</div><p class="hintstart" lang="fr">${esc(start)} …</p><div class="navrow"><button class="primary grow" id="show">Show me</button></div>`, LIST);
      $('#show').onclick = () => {
        render('Without reading', `${top(4 + N)}<p class="small muted">${s.again ? 'Once more' : `${k + 1} of ${of}`}</p><h2 class="zq">Did you say something like this?</h2><button class="mysay" id="hear"><span class="play" aria-hidden="true">${icon('sound')}</span><span><b lang="fr">${esc(m.fr)}</b>${pronHtml(m.fr, '', m.own)}<span class="mean">${esc(m.en)}</span></span></button>${speedHtml()}<div class="navrow"><button id="no">Not yet</button><button class="primary grow" id="yes">Yes, I said it</button></div>`, LIST);
        $('#hear').onclick = () => say(m.fr); say(m.fr); $('#yes').onclick = () => { if (!s.again) knew++; stop(); k++; one(); }; $('#no').onclick = () => { if (!s.again) S.push({ m, again: true }); stop(); k++; one(); };
      };
    };
    one();
  };
  // 6. The examiner asks: the big question, then two more that often follow.
  const exam = k => {
    clear(); const M = mineOf(t, own), first = k === 0, [fr, en, a, aEn] = first ? [...shuffle(t.ask)[0], '', ''] : t.more[k - 1];
    render('The examiner asks', `${top(5 + N)}${host(`<b class="small">Question ${k + 1} of ${1 + t.more.length}</b><p>${first ? 'Listen, then answer with your sentences.' : 'One more. Answer in your own words.'}</p>`, { who: examiner(), tint: 'teal' })}${LISTEN}${speedHtml()}
      <details class="tip" id="q"><summary>Read the question</summary><p lang="fr" class="tapfr"><b>${esc(fr)}</b></p><p class="small muted">${esc(en)}</p></details>
      <details class="tip"><summary>${first ? 'Look at my answer' : 'A possible answer'}</summary>${first ? M.map(m => `<p lang="fr" class="tapfr" style="margin:0 0 6px">${esc(m.fr)}</p>`).join('') : `<p lang="fr" class="tapfr"><b>${esc(a)}</b></p>${pronHtml(a)}<p class="small muted">${esc(aEn)}</p><button class="small" id="ha">🔊 Hear it</button>`}</details>
      <div id="rb"></div><div class="navrow"><button class="primary grow" id="nx">I answered</button></div>`, LIST);
    $('#hear').onclick = () => say(fr, .9); $('#slow').onclick = () => say(fr, .65); say(fr, .9); if ($('#ha')) $('#ha').onclick = () => say(a);
    off = recordBox($('#rb'), { kind: 'ask', prompt: fr, max: 120 }); nav(() => (k < t.more.length ? exam(k + 1) : end()));
  };
  const end = () => {
    const n = mineOf(t, own).length, was = state.zero[t.id]; state.zero[t.id] = { date: today(), right, of: asked, n, say: own, times: (was?.times || 0) + 1 }; bump('speaking', n + t.more.length); dayRec(); save(); try { localStorage.removeItem(KEY(t.id)); } catch { }
    const nx = nextAbout(), d = aboutsDone();
    render(title, `${fin({ stop: { kind: 'about', id: t.id }, right: 1, of: 1, title: was ? 'You said it once more' : 'Your answer is ready', text: `${n} sentences about ${esc(t.title_en.toLowerCase().replace(/^your /, 'your '))}. ${d < abouts().length ? `${d} of ${abouts().length} topics done.` : 'All twelve topics are done.'} Say it again tomorrow, without looking first.` })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a><a class="btn wide" href="#/about/interview">The interview</a>${nx ? `<a class="btn wide" href="#/about/${nx.id}">Next: ${esc(nx.title_en)}</a>` : ''}</div>`, LIST);
  };
  intro();
}

// ---------- The interview: questions from the topics that are ready, mixed, by ear, one recording for all of it ----------
function interview() {
  const T = abouts().filter(t => state.zero[t.id]), first = T[0], rest = shuffle(T.slice(1)), S = [{ t: first, q: shuffle(first.ask)[0] }, ...rest.slice(0, 4).map(t => ({ t, q: shuffle(t.ask)[0] }))];
  for (const t of shuffle(T)) if (S.length < Math.min(5, T.length + 1)) S.push({ t, q: shuffle(t.more)[0], more: true });
  let i = 0, off = null, tick = null, t0 = 0; onLeave(() => { clearInterval(tick); stop(); if (off) off(); });
  const intro = () => {
    render('The interview', `<div class="wpic low">${stopPicture({ kind: 'about', id: 'all' }, { foot: true })}</div><section class="lead"><h2>${S.length} questions about you</h2><p>You hear each question. Answer out loud with two to four sentences, then tap Next question. In the exam this part takes about two minutes.</p></section><div class="navrow"><button class="primary grow" id="nx">Start</button></div>`, LIST);
    $('#nx').onclick = run;
  };
  // The page stays the same from the first to the last question, so one recording can go on.
  const run = () => {
    render('The interview', `<p class="small muted"><span class="timer" id="ck">0:00</span> of about 2:00</p><div id="qq"></div>${speedHtml()}<div id="rb"></div><div class="navrow"><button class="primary grow" id="nx"></button></div>`, LIST);
    t0 = Date.now(); tick = setInterval(() => { const c = $('#ck'); if (c) c.textContent = fmtTime((Date.now() - t0) / 1000); }, 500); off = recordBox($('#rb'), { kind: 'ask', prompt: S.map(s => s.q[0]).join(' '), max: 300 });
    const draw = () => {
      const s = S[i], M = s.more ? [] : mineOf(s.t, state.zero[s.t.id].say || {});
      $('#qq').innerHTML = `${host(`<b class="small">Question ${i + 1} of ${S.length}</b><p>${i ? 'And this one?' : 'Listen, then answer out loud.'}</p>`, { who: examiner(), tint: 'teal' })}${LISTEN}<details class="tip"><summary>Read the question</summary><p lang="fr" class="tapfr"><b>${esc(s.q[0])}</b></p><p class="small muted">${esc(s.q[1])}</p></details><details class="tip"><summary>${s.more ? 'A possible answer' : 'Look at my answer'}</summary>${s.more ? `<p lang="fr" class="tapfr">${esc(s.q[2])}</p>` : M.map(m => `<p lang="fr" class="tapfr" style="margin:0 0 6px">${esc(m.fr)}</p>`).join('')}</details>`;
      $('#nx').textContent = i + 1 < S.length ? 'Next question' : 'Finish'; $('#hear').onclick = () => say(s.q[0], .95); $('#slow').onclick = () => say(s.q[0], .7); say(s.q[0], .95);
      $('#nx').onclick = () => { stop(); i++; if (i < S.length) draw(); else done(); };
    };
    draw();
  };
  const done = () => {
    const secs = Math.round((Date.now() - t0) / 1000); clearInterval(tick); if (off) off(); off = null; saveRound('about', S.length, S.length, { id: 'interview', secs }); bump('speaking', S.length); dayRec(); save();
    render('The interview', `${fin({ stop: { kind: 'about', id: 'all' }, title: `${S.length} questions answered`, text: `It took ${fmtTime(secs)}. ${secs < 60 ? 'Next time, add a reason or an example to each answer.' : 'That is close to the length in the exam.'}` })}
      <h3>The questions</h3><ul class="rows list">${S.map(s => `<li><a class="zrow" href="#/about/${s.t.id}">${stopPic({ kind: 'about', id: s.t.id })}<span class="grow"><b lang="fr">${esc(s.q[0])}</b><span class="small muted sub">${esc(s.q[1])}</span></span></a></li>`).join('')}</ul>
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${stage() < 2 ? '' : '<a class="btn wide" href="#/timed/s/1">With the exam clock</a>'}</div>`, LIST);
  };
  intro();
}
