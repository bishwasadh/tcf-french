// Hands-free lessons (listen, think, hear the answer) and the daily one-minute challenge.
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, speakEn, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, fmtTime, niceDay, toast } from './ui.js';
import { sayText } from './tap.js';
import { pronHtml, speedHtml } from './say.js';
import * as REC from './recorder.js';
import { wordLessons, nextEar, lessonDone } from './learn.js';
import { stage } from './path.js';
import { finishHtml } from './road.js';
import { stopPic, mark, fin, art } from './social.js';
import { host } from './host.js';
import { answerHtml, wireAnswers } from './v2.js';

const view = () => $('#view');
// New word: French, English, French slowly, French. Then it comes back after 1, 3 and 6 other words: "How do you say …?", time to think, answer twice.
export function buildCues(items) {
  const Q = []; const back = [];
  const flush = n => { for (let k = 0; k < back.length; k++) if (back[k].at <= n) { Q.push({ ask: back[k].it }); back.splice(k--, 1); } };
  items.forEach((it, n) => { Q.push({ teach: it }); back.push({ it, at: n + 1 }, { it, at: n + 3 }, { it, at: n + 6 }); flush(n); });
  shuffle(back.filter((x, k) => back.findIndex(y => y.it === x.it) === k)).forEach(x => Q.push({ ask: x.it }));
  return Q.filter((c, k) => !(c.ask && Q[k - 1] && (Q[k - 1].ask || Q[k - 1].teach) === c.ask && Q.length > 4));
}
export function screenEar(id) {
  const L = wordLessons(), known = L.filter(l => lessonDone(l.id));
  const l = id === 'mix' ? { id: 'mix', title: 'Mixed review', items: shuffle((known.length ? known : L.slice(0, 3)).slice(-6).flatMap(x => x.items)).slice(0, 12) } : L.find(x => x.id === id);
  if (!l || !l.items.length) {
    const nx = nextEar() || L.find(x => !state.ear[x.id]);
    render('Listen without looking', `<section class="lead"><h2>Lessons for your ears</h2><p>For walking, cooking or the bus. You hear the French word and its meaning. Later the app asks “How do you say hello?”, waits, and gives the answer. You can answer out loud or in your head.</p>${nx ? `<a class="btn primary wide startbtn" href="#/ear/${nx.id}">${esc(nx.title)}</a>` : '<a class="btn primary wide startbtn" href="#/ear/mix">Mixed review</a>'}</section>
      <ul class="rows"><li><a class="zrow" href="#/ear/mix">${art('again', 'sun')}<span class="grow">Mixed review<span class="small muted sub">12 words from your latest lessons</span></span></a></li>${L.map(x => `<li><a class="zrow" href="#/ear/${x.id}">${stopPic({ kind: 'lesson', id: x.id }, mark(state.ear[x.id]))}<span class="grow">${esc(x.title)}</span></a></li>`).join('')}</ul>`, { back: '#/practice', tab: 'practice' }); return;
  }
  const Q = buildCues(l.items); let i = 0, on = false, run = 0, lock = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const wake = async v => { try { if (v) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { } };
  const show = (it, ask) => { const f = $('#eFr'); if (!f) return; f.innerHTML = ask ? '<span class="muted">…</span>' : esc(it.fr); $('#eEn').textContent = it.en; $('#ePr').innerHTML = ask ? '' : pronHtml(it.fr, it.pron); $('#eBar').style.width = Math.round((i + 1) / Q.length * 100) + '%'; $('#eSt').textContent = ask ? 'How do you say it?' : ''; };
  const go = async () => {
    const me = ++run; on = true; wake(true); btn();
    while (on && me === run && i < Q.length) {
      const c = Q[i], it = c.teach || c.ask, t = it.say || sayText(it.fr), en = it.en.replace(/\(.*?\)/g, '').trim(); const ok = () => on && me === run;
      if (c.teach) { show(it); await speak(t, { rate: .85 }); if (!ok()) return; await wait(350); await speakEn(en); if (!ok()) return; await wait(350); await speak(t, { rate: .55 }); if (!ok()) return; await wait(500); await speak(t, { rate: .85 }); }
      else { show(it, true); await speakEn('How do you say: ' + en + '?'); if (!ok()) return; await wait(3200); if (!ok()) return; show(it); await speak(t, { rate: .85 }); if (!ok()) return; await wait(900); await speak(t, { rate: .85 }); }
      if (!ok()) return; await wait(700); if (!ok()) return; i++;
    }
    if (me === run && i >= Q.length) done();
  };
  const halt = () => { on = false; run++; stop(); wake(false); btn(); };
  const btn = () => { const b = $('#ePlay'); if (b) b.classList.toggle('playing', on), b.innerHTML = on ? '<svg class="i" viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/></svg> Pause' : '▶ Play'; };
  const done = () => {
    halt(); if (l.id !== 'mix') state.ear[l.id] = { date: today(), n: (state.ear[l.id]?.n || 0) + 1 }; dayRec(); bump('ear'); save(); const nx = nextEar();
    render(l.title, `${fin({ stop: { kind: 'ear', id: l.id }, title: 'Finished', text: `You heard ${l.items.length} words, several times each.` })}${stage() === 0 ? finishHtml() : `${nx ? `<a class="btn primary wide startbtn" href="#/ear/${nx.id}">Next: ${esc(nx.title)}</a>` : ''}<a class="btn wide" style="margin-top:8px" href="#/today">Back to your path</a>`}`, { back: '#/ear', tab: 'practice' });
  };
  render(l.title, `<div class="zbar"><i id="eBar" style="width:0"></i></div><section class="earcard"><p id="eSt" class="muted"></p><div class="zword" id="eFr" lang="fr">${esc(l.title)}</div><div class="zen" id="eEn">${l.items.length} words, about ${Math.max(3, Math.round(Q.length * 9 / 60))} minutes</div><div id="ePr"></div></section>
    <div class="earbtns"><button id="eBack" aria-label="Back one">⏮</button><button class="primary" id="ePlay">▶ Play</button><button id="eFwd" aria-label="Skip">⏭</button></div>${speedHtml()}
    <p class="small muted center">Keep this screen open. The sound stops when the phone locks, so the app keeps the screen on while it plays.</p>`, { back: '#/ear', tab: 'practice' });
  $('#ePlay').onclick = () => (on ? halt() : go()); const jump = d => { const was = on; halt(); i = Math.max(0, Math.min(Q.length - 1, i + d)); const c = Q[i]; show(c.teach || c.ask, !!c.ask); if (was) go(); };
  $('#eBack').onclick = () => jump(-1); $('#eFwd').onclick = () => jump(1);
  onLeave(halt);
}

// ---------- One minute a day ----------
const EASY = [
  ['Say hello and tell me your name.', [['Bonjour !', 'Hello!'], ["Je m'appelle …", 'My name is …'], ['Enchanté !', 'Nice to meet you!']], 'z18'],
  ['Say where you live and where you work or study.', [["J'habite à …", 'I live in …'], ['Je travaille à …', 'I work in …'], ['Je suis étudiant.', "I'm a student."]], 'z18'],
  ['Say how you are today.', [['Ça va bien.', "I'm fine."], ['Je suis fatigué.', "I'm tired."], ['Je suis content.', "I'm happy."]], 'z18'],
  ['Talk about your family.', [["J'ai un frère.", 'I have a brother.'], ["J'ai une sœur.", 'I have a sister.'], ['Ma mère habite à …', 'My mother lives in …']], 'z19'],
  ['Say what day it is, and what day you like.', [["Aujourd'hui, c'est lundi.", 'Today is Monday.'], ["J'aime le samedi.", 'I like Saturdays.'], ['Le dimanche, je suis à la maison.', "On Sundays I'm at home."]], 'z21'],
  ['Count as far as you can.', [['un, deux, trois', 'one, two, three'], ['dix, onze, douze', 'ten, eleven, twelve'], ['vingt, vingt et un', 'twenty, twenty-one']], 'z23'],
  ['Order something in a café.', [['Bonjour, je voudrais un café.', 'Hello, I would like a coffee.'], ["C'est combien ?", 'How much is it?'], ['Merci, bonne journée !', 'Thank you, have a good day!']], 'z27'],
  ['Describe something you can see right now.', [["C'est petit.", "It's small."], ["C'est rouge.", "It's red."], ["C'est très beau.", "It's very beautiful."]], 'z28'],
  ['Say what you like and what you don\'t like.', [["J'aime le café.", 'I like coffee.'], ["Je n'aime pas la neige.", "I don't like snow."], ["J'aime marcher.", 'I like walking.']], 'z32'],
  ['Say what you are going to do tomorrow.', [['Demain, je vais travailler.', 'Tomorrow I am going to work.'], ['Je vais étudier.', 'I am going to study.'], ['Je vais rester à la maison.', 'I am going to stay home.']], 'z34'],
  ['Talk about today\'s weather.', [['Il fait froid.', "It's cold."], ['Il neige.', "It's snowing."], ['Demain, il va faire beau.', "Tomorrow it's going to be nice."]], 'z36'],
  ['Describe your home.', [["J'habite dans un appartement.", 'I live in an apartment.'], ['Il y a une cuisine.', 'There is a kitchen.'], ["C'est un peu petit.", "It's a bit small."]], 'z35'],
];
const day = () => Math.floor(new Date(today() + 'T12:00').getTime() / 864e5);
export function todaysChallenge() {
  if (stage() === 2 && C.v2['question-bank']) { const q = C.v2['question-bank'].topics.flatMap(t => t.task3.map(x => ({ q: x, topic: t.en || t.topic }))); const x = q[day() % q.length]; return { fr: x.q, topic: x.topic, help: [['Je pense que …', 'I think that …'], ['Par exemple, …', 'For example, …'], ["D'un autre côté, …", 'On the other hand, …']] }; }
  const k = EASY.filter(x => lessonDone(x[2])), o = k.length ? k : EASY.slice(0, 1); const x = o[day() % o.length]; return x && { q: x[0], help: x[1] };
}
export async function screenChallenge() {
  const c = todaysChallenge(); const opt = { back: '#/practice', tab: 'practice' };
  let rec = null, t0, tick, recs = [], msg = ''; const urls = []; const url = r => { const u = URL.createObjectURL(r.blob); urls.push(u); return u; };
  onLeave(() => { clearInterval(tick); if (rec) rec.stop().catch(() => { }); urls.forEach(u => URL.revokeObjectURL(u)); stop(); });
  const load = async () => { try { recs = (await REC.allRecs()).filter(r => r.kind === 'day'); } catch { recs = []; } };
  const draw = () => {
    const last = recs[recs.length - 1], first = recs[0];
    render('One minute a day', `${host(`${c.topic ? `<small>${esc(c.topic)}</small>` : ''}<div class="zword${c.fr ? ' tapfr" lang="fr' : ''}">${esc(c.q || c.fr)}</div>`, { tint: 'sun', long: (c.q || c.fr).length > 30 })}
      <p class="muted">Talk for up to one minute. Short sentences are fine, and so are pauses.</p>
      ${!REC.canRecord ? '<div class="note">This browser cannot record here. You can still say it out loud.</div>' : rec ? '<button class="recbtn live" id="st"><span class="dot"></span><b id="ck">0:00</b>Stop and save</button><span class="tline run" style="--d:60s"><i></i></span>' : `<button class="recbtn" id="go"><span class="dot"></span>${last?.date === today() ? 'Record again' : 'Start talking'}</button>`}
      ${msg ? `<div class="note">${esc(msg)}</div>` : ''}
      <section class="group"><h3>Sentences you can use</h3><ul class="rows">${c.help.map(([f, e]) => `<li><button class="zrow plain" data-say="${esc(f.replace('…', ''))}"><span class="znum">🔊</span><span class="grow"><b lang="fr">${esc(f)}</b><span class="small muted sub">${esc(e)}</span></span></button></li>`).join('')}</ul>${speedHtml()}</section>${c.fr ? answerHtml(c.fr) : ''}
      ${last ? `<section class="group"><h3>Your recordings</h3><p class="small muted">Latest, ${niceDay(last.date)}, ${fmtTime(last.secs)}</p><audio controls preload="none" src="${url(last)}"></audio>${first !== last ? `<p class="small muted">Your first one, ${niceDay(first.date)}, ${fmtTime(first.secs)}</p><audio controls preload="none" src="${url(first)}"></audio>` : ''}<button class="small" id="dl">Delete the latest</button><p class="small muted">Recordings stay on this device only.</p></section>` : ''}`, opt);
    view().querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { rate: .75 })); wireAnswers();
    if ($('#go')) $('#go').onclick = async () => { msg = ''; stop(); try { rec = await REC.start(); t0 = Date.now(); draw(); tick = setInterval(() => { const s = (Date.now() - t0) / 1000; const k = $('#ck'); if (k) k.textContent = fmtTime(s); if (s >= 60) $('#st')?.click(); }, 500); } catch (e) { rec = null; msg = e.name === 'NotAllowedError' ? 'The microphone is blocked for this site. Allow it in your browser settings.' : 'The microphone did not start.'; draw(); } };
    if ($('#st')) $('#st').onclick = async () => { clearInterval(tick); const x = rec; rec = null; const r = await x.stop(); if (r.secs < 2) { toast('Too short, not saved.'); draw(); return; }
      try { await REC.putRec({ id: 'd' + Date.now().toString(36), kind: 'day', date: today(), week: 0, prompt: c.q || c.fr, blob: r.blob, mime: r.mime, secs: r.secs }); toast('Saved on this device'); } catch { toast('Could not save the recording.'); }
      dayRec(); bump('challenge'); bump('speaking'); save(); await load(); draw(); };
    if ($('#dl')) $('#dl').onclick = async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(last.id); await load(); draw(); };
  };
  await load(); draw();
}
