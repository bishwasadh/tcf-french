// node panes.mjs   The Profile page: a short list, every setting still there, each line says how it is set, and an open line stays open.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, w, x = '') => { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); };
const p = await boot({ st: state(9, { settings: { rate: .9, newPerDay: 8, theme: 'dark', teacher: 'm', pace: .7 } }), hash: '#/settings' }); await p.wait(40);
const pane = id => p.$(`[data-pane="${id}"]`), sub = id => pane(id).querySelector('.sub').textContent, set = (id, v) => { p.$(id).value = v; p.$(id).dispatchEvent(new p.W.Event('change', { bubbles: true })); };
const L = p.$$('.pane'); ok(L.length >= 6 && L.every(d => d.querySelector('summary :is(svg,img.art)') && d.querySelector('.sub').textContent.trim()), 'a list with a picture and a line each', L.length);
ok(!p.$('#view .card h2'), 'no long boxes any more', p.$('#view .card h2')?.textContent);
const IDS = 'pathSel enh dayMin npd pron mean theme acc dings testv bk rs copies upd forClaude'.split(' '), gone = IDS.filter(i => !p.$('#' + i)); ok(!gone.length && p.$('.pane [data-pace]'), 'every setting is still there', gone);
ok(/2 hours a day, 8 new words/.test(sub('learn')) && /speed 0\.7×/.test(sub('sound')) && sub('look') === 'Dark', 'each line says how it is set', [sub('learn'), sub('sound'), sub('look')]);
set('#npd', '12'); set('#theme', 'light'); await p.wait(10); ok(/12 new words/.test(sub('learn')) && sub('look') === 'Light' && p.store().settings.newPerDay === 12, 'and changes with it', [sub('learn'), sub('look')]);
pane('learn').open = true; pane('learn').dispatchEvent(new p.W.Event('toggle')); set('#enh', 'lots'); await p.wait(10); ok(pane('learn').open && !pane('look').open && p.$('#enh').value === 'lots', 'an open line stays open after a choice');
pane('learn').open = false; pane('learn').dispatchEvent(new p.W.Event('toggle')); await p.go('#/today'); await p.go('#/settings'); ok(!pane('learn').open, 'and a closed one stays closed');
ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
