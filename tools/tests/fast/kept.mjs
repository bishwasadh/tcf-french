// Nothing may get lost: compares the content and the pages of this folder with another version of the app.
// Run before every release: node tools/tests/fast/kept.mjs origin/main      (any commit or branch; good result: PASS)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '../../..'), OLD = process.argv[2] || 'origin/main';
const git = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${OLD}:${f}`], { maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch { return null; } };
const now = f => { const p = path.join(ROOT, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
function inventory(get) {
  const J = f => { const s = get(f); return s ? JSON.parse(s) : null; }, man = J('data/manifest.json'), out = {}; const put = (k, L) => { out[k] = new Set(L); };
  const v = n => J(man.v2[n] || man.later?.[n] || 'none') || {};
  const many = k => man[k].flatMap(f => J(f).items), mocks = man.mocks.map(J);
  put('listening questions', many('listening').map(x => x.id + ' ' + x.q)); put('reading questions', many('reading').map(x => x.id + ' ' + x.q));
  put('mock test questions', mocks.flatMap(m => [...m.listening, ...m.reading].map(x => x.id + ' ' + x.q))); put('mock test tasks', mocks.flatMap(m => [...m.writing, ...m.speaking].map(x => m.id + ' ' + (x.fr || x.prompt || JSON.stringify(x)))));
  put('word cards', J(man.words).words.map(w => w.id + ' ' + w.fr)); put('speaking phrases', J(man.speaking).tasks.flatMap(t => (t.phrases || []).map(p => p.id + ' ' + p.fr))); put('writing topics', J(man.writing).tasks.flatMap(t => t.prompts.map(p => p.id)));
  const Z = v('zero').lessons || [], M = v('middle').lessons || [];
  put('lessons', [...Z, ...M].map(l => l.id)); put('lesson words', [...Z, ...M].flatMap(l => l.items.map(i => l.id + ' ' + i.fr))); put('lesson questions', Z.flatMap(l => l.quiz.map(q => l.id + ' ' + q.q)));
  put('grammar lessons', (v('grammar').lessons || []).map(l => l.id)); put('grammar questions', (v('grammar').lessons || []).flatMap(l => (l.check || []).map((q, k) => l.id + ' ' + k)));
  for (const [n, k] of [['scenes', 'scenes'], ['blocks', 'blocks'], ['stories', 'chapters'], ['talks', 'talks'], ['first-texts', 'texts'], ['question-bank', 'topics'], ['links', 'links'], ['shadowing', 'items'], ['ask', 'sets'], ['long', 'texts'], ['write', 'guides'], ['about', 'topics'], ['recordings', 'items'], ['opinion', 'topics'], ['core-words', 'words'], ['ladder', 'climbs'], ['readsteps', 'steps'], ['firstear', 'sets'], ['examfr', 'lessons'], ['almost', 'lessons'], ['themes', 'themes'], ['verbs', 'verbs']]) put(n, (v(n)[k] || []).map(x => x.id));
  put('typical mistakes', (v('repair').groups || []).flatMap(g => g.items.map(x => x.id)));
  put('sentences to change', (v('change')?.items || []).flatMap(x => x.to.map(c => x.id + ':' + c[0])));
  put('better sentences', (v('join').parts || []).flatMap(p => p.items.map(x => x.id)));
  put('sentence pieces', (v('blocks').blocks || []).flatMap(b => b.f.flatMap(f => b.p.map(p => f[0].replace('{}', p[0]))))); put('sound pairs', (v('sounds').pairs || []).map(p => p.a + '/' + p.b)); put('repeat sentences', Object.values(v('repeat')).filter(Array.isArray).flat().map(x => x.id || x.fr));
  put('dictionary words', (v('dict').rows || []).map(r => r[0])); put('voice clips', ['w', 'm'].flatMap(k => Object.keys(v('voices')[k]?.files || {}).map(t => k + ' ' + t))); put('exam voices', Object.keys(v('exam-voices').items || {}));
  const app = get('js/app.js'); put('pages', [...app.slice(app.indexOf('const routes = {'), app.indexOf('function route()')).matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*(?:screen|\(\)|id|n =>|DR|V2|Z)/gm)].map(m => m[1]));
  const sea = get('js/search.js'); put('pages in the search', [...sea.slice(sea.indexOf('const PAGES'), sea.indexOf('];', sea.indexOf('const PAGES'))).matchAll(/^\s*\['[^']+',\s*'[^']*',\s*'([^']+)'/gm)].map(m => m[1])); put('saved kinds of progress', [...get('js/store.js').matchAll(/^    (\w+): [\[{n]/gm)].map(m => m[1]));
  return out;
}
const a = inventory(git), b = inventory(now); let bad = 0;
for (const k in a) { const gone = [...a[k]].filter(x => !b[k]?.has(x)), more = [...(b[k] || [])].filter(x => !a[k].has(x)); if (gone.length) bad++; console.log(`${gone.length ? 'BAD' : 'ok '} ${k}: ${a[k].size} before, ${b[k]?.size || 0} now${more.length ? `, ${more.length} new` : ''}${gone.length ? `, GONE ${gone.length}: ${gone.slice(0, 5).join(' · ')}` : ''}`); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
