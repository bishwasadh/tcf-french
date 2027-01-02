// The app with a fault made on purpose. 1. The program does not start at all: index.html itself shows a plain line and a button that gets the newest version.
// 2. One page has a fault: that page says so, and the rest of the app works. Saved progress is never touched, and only the app's own files are thrown away.
import { boot, state, ROOT, bundle } from './kit.mjs';
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const { JSDOM, VirtualConsole } = createRequire(path.join(process.env.KIT || path.resolve(ROOT, '../testkit'), 'x.js'))('jsdom');
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); }; const wait = t => new Promise(r => setTimeout(r, t));
const html = fs.readFileSync(ROOT + '/index.html', 'utf8'), scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]), rescue = scripts.find(s => /data-newest/.test(s)); ok(rescue && scripts.length === 3, 'the help stands in index.html, outside the program');
ok(html.indexOf(rescue) < html.indexOf('type="module"'), 'and before the program');

// ---------- 1. Nothing starts ----------
const saved = JSON.stringify(state(7, { writings: [{ id: 'a', text: 'Bonjour à tous' }] }));
// sw: 'none' | 'same' (no newer version) | 'newer'; net: is there a connection?
async function stuck({ sw = 'same', net = true, how = 'throw', wait: ms = 1500 } = {}) {
  const log = { reload: 0, asked: [], gone: [], unregistered: 0, updated: 0 }, vc = new VirtualConsole(); vc.on('jsdomError', e => { if (/navigation/.test(e.message)) log.reload++; });
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<link[^>]+stylesheet[^>]+>/g, m => m.replace('rel="stylesheet"', 'rel="stylesheet" media="none"')), { url: 'http://localhost:8000/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }), W = dom.window;
  W.localStorage.setItem('tcf-french-state-v1', saved); const T = new W.EventTarget(), worker = new W.EventTarget(); worker.state = 'installing';
  const reg = { installing: null, waiting: null, async update() { log.updated++; if (sw === 'newer') { reg.installing = worker; W.setTimeout(() => { worker.state = 'activated'; worker.dispatchEvent(new W.Event('statechange')); }, 60); } }, async unregister() { log.unregistered++; } };
  if (sw !== 'none') { T.getRegistration = async () => reg; Object.defineProperty(W.navigator, 'serviceWorker', { value: T, configurable: true }); }
  const boxes = ['tcf-french-v5.0.0', 'tcf-french-v5.1.0', 'tcf-voice', 'tcf-hear-1']; W.caches = { keys: async () => boxes.filter(k => !log.gone.includes(k)), delete: async k => { log.gone.push(k); return true; } };
  W.fetch = async (u, o = {}) => { log.asked.push([String(u), o.method || 'GET', o.cache]); if (!net) throw new Error('offline'); return { ok: true, status: 200 }; };
  W.eval(rescue); const $ = s => W.document.querySelector(s);
  if (how === 'throw') W.dispatchEvent(new W.ErrorEvent('error', { message: "SyntaxError: The requested module './store.js' does not provide an export named 'today'" }));
  if (how === 'reject') { const e = new W.Event('unhandledrejection'); e.reason = new Error('today is not defined'); W.dispatchEvent(e); }
  if (how === 'picture') { const i = W.document.createElement('img'); W.document.body.append(i); i.dispatchEvent(new W.Event('error')); }
  if (how === 'script') { const s = W.document.createElement('script'); s.type = 'text/plain'; W.document.body.append(s); s.dispatchEvent(new W.Event('error')); }
  await wait(ms); return { W, $, log, T, close: () => W.close(), kept: () => W.localStorage.getItem('tcf-french-state-v1') === saved };
}
for (const how of ['throw', 'reject', 'script']) {
  const s = await stuck({ how }); ok(s.$('#stuck') && !s.$('.boot') && /could not open/.test(s.$('#stuck').textContent) && /progress is safe/.test(s.$('#stuck').textContent) && s.$('[data-newest]'), `${how}: a plain line and a button`, s.$('#view').textContent);
  if (how === 'throw') ok(s.log.updated === 1 && !s.log.reload && !s.log.gone.length, 'it looks for a newer version by itself, and changes nothing before you tap'); s.close();
}
{ const s = await stuck({ how: 'picture' }); ok(s.$('.boot') && !s.$('#stuck'), 'a picture that does not load is no fault of the start'); s.close(); }
{ const s = await stuck({ how: 'none' }); ok(s.$('.boot') && !s.$('#stuck'), 'a slow start: nothing is said at first'); s.close(); }
{ const s = await stuck({ sw: 'same' }); s.$('[data-newest]').click(); await wait(80);
  ok(s.log.gone.join() === 'tcf-french-v5.0.0,tcf-french-v5.1.0' && s.log.unregistered === 1, 'same version: the files of the app are thrown away, the voices stay', s.log.gone.join()); ok(s.log.asked.some(a => a[0] === 'js/app.js' && a[2] === 'reload') && s.log.asked.filter(a => a[2] === 'reload').length > 60, 'all files are asked for again, not from an old copy'); ok(s.log.reload === 1 && s.kept(), 'the app starts again, and the progress is as before', JSON.stringify(s.log.reload)); ok(s.log.asked[0][1] === 'HEAD', 'the first question goes to the internet, not to the saved copy'); s.close(); }
{ const s = await stuck({ sw: 'newer' }); s.$('[data-newest]').click(); await wait(150); ok(s.log.reload === 1 && !s.log.gone.length && !s.log.unregistered && s.kept(), 'a newer version: it waits until it is complete, then starts it', JSON.stringify(s.log)); s.close(); }
{ const s = await stuck({ net: false }); const b = s.$('[data-newest]'); b.click(); await wait(60); ok(/No connection/.test(s.$('.newsay').textContent) && !b.disabled && b.textContent === 'Get the newest version' && !s.log.gone.length && !s.log.reload, 'without internet: it says so and throws nothing away', s.$('.newsay')?.textContent); s.close(); }
{ const s = await stuck({ sw: 'none' }); s.$('[data-newest]').click(); await wait(60); ok(s.log.reload === 1 && s.kept(), 'a browser without saved files: it loads again'); s.close(); }
{ const s = await stuck(); s.T.dispatchEvent(new s.W.Event('controllerchange')); ok(s.log.reload === 1, 'a repair that arrives while the app is stuck starts at once'); s.close(); }
{ const s = await stuck({ how: 'none', wait: 50 }); s.T.dispatchEvent(new s.W.Event('controllerchange')); ok(!s.log.reload, 'and a normal start is left alone'); s.close(); }

// ---------- 2. One page with a fault ----------
{ const p = await boot({ st: state(46) }), { $ } = p; ok(!$('#stuck'), 'no fault, no note'); p.close(); }
{ const js = await bundle(), at = js.indexOf('function screenToday('), at2 = js.indexOf('function screenProgress('); ok(at > 0 && at2 > 0, 'the two pages are found');
  const cut = (s, name, line) => s.replace(new RegExp(`function ${name}\\(([^)]*)\\) \\{`), `function ${name}($1) { ${line}`);
  const broken = cut(cut(js, 'screenToday', "throw new Error('home made to fail');"), 'screenProgress', "setTimeout(() => 0); document.querySelector('#view').innerHTML = '<p id=\"half\">Half a page</p>'; throw new Error('progress made to fail');"); ok(broken !== js, 'a copy with two faults');
  const p = await boot({ st: state(46, { writings: [{ id: 'a', task: 't1', prompt: 't1-1', text: 'Bonjour', words: 1, date: '2026-12-20' }] }), code: broken }), { $, go, text } = p;
  ok(/This page could not open/.test(text()) && $('[data-newest]') && $('#view a[href="#/practice"]') && !$('.boot'), 'the home screen says what is wrong, with a way out', text()); await wait(20); ok(p.errs.some(e => /home made to fail/.test(e)), 'and the fault still counts as one', p.errs.join());
  await go('#/practice'); ok(!$('#stuck') && p.$$('#view a').length > 10, 'the Library works'); await go('#/exam'); ok(/plain words/.test(text()), 'and the exam page'); await go('#/progress'); ok($('#half') && /Something on this page/.test($('#stuck').textContent), 'half a page stays, with a note', text());
  const s = p.store(); ok(s.writings?.length === 1 && s.writings[0].text === 'Bonjour' && Object.keys(s.zero).length === 46, 'saved work is untouched'); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
