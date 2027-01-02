// The speech recogniser of the device: how long the app waits for it, and what it says when it fails.
import fs from 'fs';
const src = fs.readFileSync(new URL('../../../js/speech.js', import.meta.url), 'utf8'), code = src.slice(src.indexOf('const HEARFAULT'), src.indexOf('// Open this page in Safari')).replace('export ', '');
let bad = 0; const ok = (x, t) => { if (!x) { bad++; console.log('BAD', t); } else console.log('ok ', t); };
let now = 0, T = [], id = 0; const setT = (f, ms) => { T.push({ id: ++id, at: now + ms, f }); return id; }, clearT = k => { T = T.filter(x => x.id !== k); };
const pass = async ms => { const to = now + ms; for (; ;) { await null; const x = T.filter(t => t.at <= to).sort((a, b) => a.at - b.at)[0]; if (!x) break; now = x.at; clearT(x.id); x.f(); await null; } now = to; for (let k = 0; k < 9; k++) await null; };
let rec; class SR { start() { rec = this; } abort() { this.cut = true; } }
const make = ios => new Function('SR', 'stop', 'setTimeout', 'clearTimeout', 'isIOS', code + '; return listen;')(SR, () => { }, setT, clearT, ios);
const go = async (ios = false) => { const o = {}; make(ios)('fr-CA').then(v => { o.got = v; }, e => { o.bad = e.message; }); await pass(400); return o; };
const words = { results: [[{ transcript: 'bonjour' }]] };
{ const o = await go(); await pass(40000); ok(!o.bad, 'reading the question of the phone for 40 seconds is fine'); rec.onstart(); await pass(5000); rec.onspeechstart(); await pass(20000); ok(!o.bad && !rec.cut, 'a question of 20 seconds is not cut off'); rec.onresult(words); await pass(90000); ok(o.got?.[0] === 'bonjour' && !o.bad && !rec.cut, 'the words arrive'); }
{ const o = await go(); rec.onstart(); await pass(13000); ok(/close the app/.test(o.bad) && rec.cut, 'a deaf microphone ends after 12 seconds'); }
{ const o = await go(); await pass(61000); ok(o.bad, 'and one that never starts ends, too'); }
for (const [e, re] of [['service-not-allowed', /Dictation/], ['not-allowed', /type/], ['network', /internet/], ['no-speech', /Try again/], ['strange', /Try again/]]) { const o = await go(true); rec.onerror({ error: e }); await pass(1); ok(re.test(o.bad) && !o.bad.includes(e + ')'), `${e}: ${o.bad}`); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
