// Two meanings for one class name break a page without any error: ".fx" was the first piece of "Build sentences" and later the layer for effects over the whole screen,
// so the piece covered everything (found on 2026-12-25, repaired in 5.64.0). ".says" was a small face and later a speech bubble.
// This test reads the styles and the code. A class that lifts things out of the page (position fixed or absolute) may only be used by the files named here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const css = fs.readdirSync(ROOT).filter(f => f.endsWith('.css')).map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')]);
const js = fs.readdirSync(ROOT + '/js').filter(f => f.endsWith('.js')).map(f => [f.slice(0, -3), fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')]).concat([['index', fs.readFileSync(ROOT + '/index.html', 'utf8')]]);
// Who may use which: class -> files. Put a new use here only after a look at the rule in the styles.
const OWNER = { 
  // the Game, and the light of a voice: read on 2027-01-02, each name has one meaning
  dcase: ['detective'], dstage: ['detective'], chud: ['detective'], cpay: ['detective'], ccam: ['detective'], cbg: ['detective'], cshade: ['detective'], csnow: ['detective'], cdark: ['detective'], dclamp: ['detective'], cfig: ['detective'], clow: ['detective'], cwall: ['detective'], cboard: ['detective'], ccross: ['detective'], cpaper: ['detective'], cred: ['detective'], cblue: ['detective'], cduo: ['detective'], croad: ['detective'], cdash: ['detective'], cthen: ['detective'], cflash: ['detective'], csheet: ['detective'], cdeck: ['detective'], cbigc: ['detective'], clight: ['detective'], cardback: ['detective', 'motion'], vlight: ['glow'], miclight: ['glow'], micring: ['glow'],
  acts: ['people', 'photos'], ava: ['host'], room: ['art'], ofall: ['road'], bank: ['art'], fakebox: ['search'], fauto: ['feed'], feed: ['feed', 'ui'], fhint: ['feed'], fq: ['feed'], fside: ['feed'], fx: ['motion'], gtxt: ['mock'], ownkeys: ['typing'], sheet: ['tap'], sheetbye: ['motion'], snow: ['art', 'road'], tabs: ['app', 'index', 'ui'], turn: ['charts'], throw: ['touch'], buzz: ['touch'], fbar: '*', wash: ['motion'], wave: ['wave', 'art'], vh: '*' };
const lifts = {};
for (const [f, t] of css) for (const m of t.replace(/:(?:not|is|has|where)\([^()]*\)/g, '(x)').matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/(^|;)\s*position:\s*(fixed|absolute)/.test(m[2])) for (const s of m[1].split(',')) { const c = /^\s*(?:[a-z]+)?\.([a-zA-Z][\w-]*)\s*$/.exec(s); if (c) lifts[c[1]] = `${f}: ${m[2].slice(0, 70)}`; }
const uses = {};
for (const [f, t] of js) for (const m of t.matchAll(/class="([^"]*)"|className = (['"`])([^\n]*?)\2|classList\.(?:add|toggle)\((['"])([^'"]*)\4/g)) {
  const raw = m[1] ?? m[3] ?? m[5], words = raw.replace(/\$\{([^}]*)\}/g, (_, e) => ' ' + [...e.matchAll(/'([^']*)'/g)].map(x => x[1]).join(' ') + ' ');
  for (const w of words.split(/\s+/)) if (/^[a-zA-Z][\w-]*$/.test(w)) (uses[w] ||= new Set()).add(f);
}
ok(Object.keys(lifts).length > 10 && lifts.fx, `${Object.keys(lifts).length} classes lift things out of the page`);
for (const c in lifts) { const who = [...(uses[c] || [])], may = OWNER[c]; ok(may === '*' || who.every(f => may?.includes(f)), `.${c} is used by ${who.join(', ') || 'nobody'}${may === '*' || who.every(f => may?.includes(f)) ? '' : `, but it belongs to ${may || 'nobody yet'} (${lifts[c]})`}`); }
ok([...(uses.says || [])].join() === 'host', '.says, the speech bubble, is only made by host.js'); ok(uses.piece && uses.fixpiece, 'the pieces of "Build sentences" have a name of their own');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
