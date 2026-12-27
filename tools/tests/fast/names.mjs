// No file may use a name that it forgot to import. Such a line only fails on the day it runs: until 5.76.0 the home screen of the full plan broke after the first
// finished role-play, because js/talks.js used today() without importing it.
// How: esbuild shortens every name that belongs to the program. A long name that is left is a global of the browser, or one that nobody has written.
import { createRequire } from 'node:module'; import path from 'node:path'; import { ROOT } from './kit.mjs';
const need = createRequire(path.join(process.env.KIT || path.resolve(import.meta.dirname, '../../../..', 'testkit'), 'x.js')), { build } = need('esbuild');
const KEY = new Set('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof new return super switch this throw try typeof var void while with yield let static async await of get set null true false undefined arguments meta target'.split(' '));
const WEB = new Set(`window document navigator location history localStorage sessionStorage indexedDB console fetch caches self globalThis performance crypto speechSynthesis innerWidth innerHeight scrollTo scrollBy scrollY devicePixelRatio visualViewport screen
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback queueMicrotask structuredClone addEventListener removeEventListener dispatchEvent matchMedia getComputedStyle getSelection confirm alert prompt open close print atob btoa
  Object Array String Number Boolean Symbol BigInt Math JSON Date RegExp Map Set WeakMap WeakSet WeakRef Promise Proxy Reflect Intl Error TypeError RangeError SyntaxError DOMException Function Infinity NaN isNaN isFinite parseInt parseFloat encodeURIComponent decodeURIComponent encodeURI decodeURI
  ArrayBuffer SharedArrayBuffer DataView Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array BigInt64Array BigUint64Array TextEncoder TextDecoder Blob File FileReader FormData Headers Request Response URL URLSearchParams AbortController AbortSignal ReadableStream CompressionStream DecompressionStream
  Audio Image AudioContext OfflineAudioContext MediaRecorder SpeechSynthesisUtterance SpeechRecognition webkitSpeechRecognition Worker WebAssembly Notification BroadcastChannel ServiceWorkerRegistration MutationObserver IntersectionObserver ResizeObserver Node NodeFilter Element HTMLElement HTMLInputElement DOMMatrix SVGElement Event CustomEvent MouseEvent PointerEvent KeyboardEvent DOMParser Range CSS Animation KeyframeEffect ViewTransition importScripts process Buffer require module exports eval`.split(/\s+/));
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };

// The names in a piece of code that stand alone: no strings, no text of templates, no patterns, no .property, no key:
export function loose(code) {
  const out = new Map(); let i = 0, last = ''; const stack = [], n = code.length;       // stack: the { that belong to ${ of a template
  const add = (w, at) => { let j = at + w.length; while (/\s/.test(code[j])) j++; if (last === '.' || last === '?.' || (code[j] === ':' && (last === '{' || last === ',')) || KEY.has(w)) return; if (code[j] === '(' && (last === '{' || last === ',' || last === '}' || last === ';') && method(j)) return; if (!out.has(w)) out.set(w, code.slice(Math.max(0, at - 60), at + 50).replace(/\s+/g, ' ')); };
  const method = j => { let d = 0; for (; j < n; j++) { if (code[j] === '(') d++; else if (code[j] === ')' && !--d) break; } return /^\)\s*\{/.test(code.slice(j, j + 6)); };
  const text = () => { for (; i < n; i++) { if (code[i] === '\\') { i++; continue; } if (code[i] === '`') { i++; last = 'x'; return; } if (code[i] === '$' && code[i + 1] === '{') { i += 2; stack.push(0); last = '{'; return; } } };
  while (i < n) {
    const c = code[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '"' || c === "'") { const q = c; for (i++; code[i] !== q; i++) if (code[i] === '\\') i++; i++; last = 'x'; continue; }
    if (c === '`') { i++; text(); continue; }
    if (c === '/' && code[i + 1] === '/') { while (i < n && code[i] !== '\n') i++; continue; }
    if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
    if (c === '/' && !/^(?:x|\)|\]|\})$/.test(last)) { let set = false; for (i++; set || code[i] !== '/'; i++) { if (code[i] === '\\') i++; else if (code[i] === '[') set = true; else if (code[i] === ']') set = false; } i++; while (/[a-z]/.test(code[i])) i++; last = 'x'; continue; }
    if (/[\p{L}_$]/u.test(c)) { const w = /^[\p{L}\p{N}_$]+/u.exec(code.slice(i, i + 80))[0]; add(w, i); i += w.length; last = KEY.has(w) && !/^(?:this|super|null|true|false|undefined|arguments)$/.test(w) ? 'k' : 'x'; continue; }
    if (/\d/.test(c)) { i += /^(?:0x[\da-f]+|[\d.]+(?:e[+-]?\d+)?n?)/i.exec(code.slice(i, i + 40))[0].length; last = 'x'; continue; }
    if (c === '{') { if (stack.length) stack[stack.length - 1]++; last = '{'; i++; continue; }
    if (c === '}') { if (stack.length && !stack[stack.length - 1]) { stack.pop(); i++; text(); continue; } if (stack.length) stack[stack.length - 1]--; last = '}'; i++; continue; }
    if (code.startsWith('?.', i)) { last = '?.'; i += 2; continue; }
    if (code.startsWith('...', i)) { last = '...'; i += 3; continue; }
    last = c; i++;
  }
  return out;
}
const found = code => [...loose(code)].filter(([w]) => w.length > 3 && !WEB.has(w) && !/^__/.test(w));
const small = async src => (await build({ stdin: { contents: src, loader: 'js' }, bundle: true, minifyIdentifiers: true, charset: 'utf8', format: 'iife', write: false, logLevel: 'error', target: 'es2022' })).outputFiles[0].text;

// 1. The check finds what it should, and nothing else
{ const code = await small('import { strange } from "data:text/javascript,export const strange = 1"; const own = { today: 1, later() { return own.today; } }; const word = `a ${own.later(`b ${missing(strange)}`)} notme`; if (/alsonotme[/]x/.test(word)) console.log(word, "nor me", forgotten ? 1 : 2); label: for (;;) break label;'); const f = found(code).map(x => x[0]); ok(f.sort().join() === 'forgotten,missing', 'the check finds two forgotten names', f.join()); }
// 2. The app, and the service worker
const app = (await build({ entryPoints: [path.join(ROOT, 'js/app.js')], bundle: true, minifyIdentifiers: true, charset: 'utf8', format: 'iife', write: false, logLevel: 'error', target: 'es2022', external: ['../vendor/*', './vendor/*'] })).outputFiles[0].text, A = found(app);
ok(app.length > 1e6 && !A.length, `${Math.round(app.length / 1000)} KB of the app use no forgotten name`, A.map(([w, near]) => `\n  ${w}: … ${near}`).join(''));
const sw = (await build({ entryPoints: [path.join(ROOT, 'sw.js')], bundle: true, minifyIdentifiers: true, charset: 'utf8', format: 'iife', write: false, logLevel: 'error', target: 'es2022' })).outputFiles[0].text, S = found(sw); ok(!S.length, 'the service worker neither', S.map(x => x[0]).join());
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
