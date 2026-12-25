// Runs the app without a browser: esbuild puts the modules together, jsdom plays the page. No layout, no real sound.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const need = createRequire(path.join(process.env.KIT || path.resolve(import.meta.dirname, '../../../..', 'testkit'), 'x.js')); const { JSDOM, VirtualConsole } = need('jsdom'), { build } = need('esbuild');      // npm i jsdom esbuild, in a folder outside the repo; KIT=that folder
export const ROOT = path.resolve(import.meta.dirname, '../../..');
let code = null;
export async function bundle() { if (code) return code; const r = await build({ entryPoints: [path.join(ROOT, 'js/app.js')], bundle: true, format: 'iife', write: false, logLevel: 'error', target: 'es2022' }); return code = r.outputFiles[0].text; }
export const lessons = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/v2/zero.json'))).lessons;
export const day = n => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
export const state = (n, more = {}) => { const ids = lessons().map(l => l.id); const Z = Object.fromEntries((typeof n === 'number' ? ids.slice(0, n) : n).map(i => [i, { date: '2026-12-20', right: 5, of: 5 }])); return { v: 1, zero: Z, ...more }; };
const cache = new Map(); const read = p => { if (!cache.has(p)) cache.set(p, fs.existsSync(p) ? fs.readFileSync(p) : null); return cache.get(p); };
export async function boot({ st = null, hash = '', w = 390, h = 844, dark = true, noFrench = false, coarse = true, local = {}, ms = 1, early = false, days = 0 } = {}) {
  const js = await bundle(); const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message + (e.detail?.stack ? '\n' + e.detail.stack.split('\n').slice(0, 4).join('\n') : '')); }); vc.on('error', (...a) => errs.push('console: ' + a.join(' ')));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link[^>]+>/g, '');
  const dom = new JSDOM(html, { url: 'http://localhost:8000/' + hash, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }); const W = dom.window; W.__said = []; W.__p = []; W.errs = errs;
  if (st) W.localStorage.setItem('tcf-french-state-v1', JSON.stringify(st)); for (const k in local) W.localStorage.setItem(k, local[k]);
  Object.defineProperty(W, 'innerWidth', { value: w, configurable: true }); Object.defineProperty(W, 'innerHeight', { value: h, configurable: true });
  Object.defineProperty(W.HTMLElement.prototype, 'clientWidth', { get() { return w; }, configurable: true }); Object.defineProperty(W.HTMLElement.prototype, 'innerText', { get() { return this.textContent; }, set(v) { this.textContent = v; }, configurable: true });
  W.__f = []; W.fetch = async u => { W.__f.push(String(u.url || u)); const p = path.join(ROOT, decodeURIComponent(String(u.url || u).replace(/^http:\/\/localhost:8000\//, '').split('?')[0])); const b = read(p); return { ok: !!b, status: b ? 200 : 404, headers: new Map(), json: async () => JSON.parse(b), text: async () => String(b), arrayBuffer: async () => b, clone() { return this; } }; };
  if (days) { const D = W.Date, by = days * 864e5; W.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + by); } static now() { return D.now() + by; } }; }      // another day of the week
  W.matchMedia = q => ({ matches: /dark/.test(q) ? dark : /reduce/.test(q) ? true : /coarse/.test(q) ? coarse : /max-width:\s*(\d+)/.test(q) ? w <= +/max-width:\s*(\d+)/.exec(q)[1] : /min-width:\s*(\d+)/.test(q) ? w >= +/min-width:\s*(\d+)/.exec(q)[1] : false, addEventListener() { }, removeEventListener() { }, addListener() { } });
  const V = noFrench ? [{ lang: 'en-CA', name: 'En', localService: true }] : [{ lang: 'fr-CA', name: 'Amelie', localService: true }, { lang: 'en-CA', name: 'En', localService: true }];
  W.speechSynthesis = { getVoices: () => V, cancel() { }, speak(u) { W.__said.push([u.lang, u.text]); W.setTimeout(() => { u.onstart?.({}); u.onend?.({}); }, ms); }, addEventListener() { }, resume() { } }; W.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  W.Audio = class extends W.EventTarget { constructor(s) { super(); this.src = s || ''; this.paused = true; } play() { this.paused = false; W.__p.push([this.src, this.playbackRate]); W.setTimeout(() => { if (!this.paused) { this.paused = true; this.onended?.({}); this.dispatchEvent(new W.Event('ended')); } }, ms); return Promise.resolve(); } pause() { if (!this.paused) { this.paused = true; this.onpause?.({}); } } load() { } };
  W.IntersectionObserver = class { constructor(f) { this.f = f; } observe(e) { W.setTimeout(() => this.f([{ target: e, isIntersecting: true, intersectionRatio: 1 }], this)); } unobserve() { } disconnect() { } }; W.ResizeObserver = class { observe() { } unobserve() { } disconnect() { } };
  W.scrollTo = () => { }; W.Element.prototype.scrollIntoView = () => { }; W.Element.prototype.scrollTo = () => { }; W.confirm = () => true; W.alert = () => { }; W.HTMLElement.prototype.setPointerCapture = () => { }; W.structuredClone = structuredClone; W.TextEncoder = TextEncoder; W.TextDecoder = TextDecoder;
  if (!W.PointerEvent) W.PointerEvent = class extends W.MouseEvent { };
  W.HTMLCanvasElement.prototype.getContext = () => null; W.navigator.vibrate = () => true;
  W.addEventListener('unhandledrejection', e => errs.push('rejection: ' + e.reason)); W.addEventListener('error', e => errs.push('error: ' + (e.error?.stack || e.message).split('\n').slice(0, 4).join('\n')));
  if (early) W.eval(/<script>([\s\S]*?)<\/script>/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))[1]);      // the lines in index.html that ask for the lessons before the program is there
  W.eval(js);
  const wait = t => new Promise(r => setTimeout(r, t)); const $ = s => W.document.querySelector(s); const $$ = s => [...W.document.querySelectorAll(s)];
  const until = async (f, t = 4000, what = '') => { const a = Date.now(); for (; ;) { const x = typeof f === 'string' ? $(f) : f(); if (x) return x; if (Date.now() - a > t) throw new Error('waited for ' + (what || f)); await wait(4); } };
  await until(() => $('#title').textContent && $('#view').children.length && !/Loading/.test($('#view').textContent) && !$('.boot'), 8000, 'the first screen');
  const go = async x => { W.location.hash = x; await wait(25); }; const text = (s = '#view') => ($(s)?.textContent || '').replace(/\s+/g, ' ').trim(); const click = s => { const e = typeof s === 'string' ? $(s) : s; if (!e) throw new Error('no ' + s); e.click(); };
  const store = () => JSON.parse(W.localStorage.getItem('tcf-french-state-v1') || '{}');
  return { W, $, $$, wait, until, go, text, click, errs, store, close: () => W.close() };
}
