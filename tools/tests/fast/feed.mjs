// The Feed: a word shows its meaning after a moment, a question keeps its picture (it is the answer) until you have answered.   node tools/tests/fast/feed.mjs
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const p = await boot({ st: state(20, { settings: { theme: 'auto', rate: .9 } }) });
let see; p.W.IntersectionObserver = class { constructor(f) { see = c => f([{ target: c, isIntersecting: true, intersectionRatio: 1 }]); } observe() { } unobserve() { } disconnect() { } };      // the test says which card is on the screen
const hid = c => [...c.querySelectorAll('.hid')], isAsk = c => !!c.querySelector('[data-a]'), any = c => hid(c).some(x => x.classList.contains('on'));
const find = async ask => { for (let n = 0; n < 60; n++) { await p.go('#/today'); await p.go('#/feed'); const c = p.$$('.fcard').find(x => isAsk(x) === ask && hid(x).length); if (c) return c; } return null; };
const w = await find(false); ok(w, 'a word'); see(w); ok(!any(w), 'first you think'); await p.wait(1900); ok(hid(w).every(x => x.classList.contains('on')), 'then its meaning comes by itself');
const q = await find(true); ok(q, 'a question with a picture'); see(q); await p.wait(1900); ok(!any(q), 'it keeps the picture, which is the answer');
q.querySelector('.fin').click(); ok(!any(q), 'also when you tap beside the answers'); q.querySelector('[data-a="1"]').click(); ok(any(q), 'and shows it with the answer');
ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); console.log(bad ? `BAD ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
