# The speech checker by itself (js/hear.js, js/hear-worker.js), in real Chrome: the old one is replaced, a download that breaks goes on, a long answer keeps its order and times.
# Needs the server on port 8000 and ffmpeg, about a minute. Good result: PASS.   python3 checker.py
import base64, json, subprocess, time
from common import *
bad = []
def ok(name, x, more=''):
    print('ok ' if x else 'BAD', name, more)
    if not x: bad.append(name)
V = json.load(open(os.path.join(ROOT, 'data/v2/voices.json')))['w']; L = [(t, f) for t, f in V['files'].items() if 7 <= len(t.split()) <= 12 and not any(c.isdigit() for c in t)][5:400:12]
open(S + 'l.txt', 'w').write(''.join(f"file '{os.path.join(ROOT, V['dir'].strip('/') if V['dir'].startswith('data') else 'data/voice/w', f)}'\n" for _, f in L))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', S + 'l.txt', '-ar', '48000', '-ac', '1', '-c:a', 'aac', S + 'long.m4a'], check=True); B = base64.b64encode(open(S + 'long.m4a', 'rb').read()).decode()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome'); p = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block').new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.add_init_script("localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',%s)" % json.dumps(json.dumps(state(46)))); p.goto(U + '#/settings'); p.wait_for_selector('[data-pane=hear]')
    p.evaluate("caches.open('tcf-hear-1').then(c=>c.put('/x',new Response('old')))"); p.reload(); p.wait_for_selector('[data-pane=hear]'); p.click('[data-pane=hear] > summary'); p.wait_for_selector('#hearBox [data-get]')
    ok('whoever has the old one reads that a better one is there', 'better speech checker' in p.inner_text('#hearBox')); p.screenshot(path=S + 'checker-old.png')
    n = []; stop = lambda r: r.abort() if len(n) > 1 else (n.append(1), r.continue_())[1]
    p.route('**/data/hear2/model-*', stop); p.click('#hearBox [data-get]'); p.wait_for_function("/stopped/.test(document.querySelector('#hearBox [data-st]').textContent)", timeout=60000); ok('a broken download says so', True)
    ok('the old one is still there', p.evaluate("caches.has('tcf-hear-1')")); p.unroute('**/data/hear2/model-*'); p.click('#hearBox [data-get]'); p.wait_for_selector('#hearBox [data-try]', timeout=60000); ok('it goes on and arrives', True); ok('then the old one is gone', not p.evaluate("caches.has('tcf-hear-1')"))
    t = time.time(); r = p.evaluate("async b=>{const H=await import('/js/hear.js'),parts=[];const r=await H.hear(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'audio/mp4'}),x=>parts.push(x));return {...r,parts}}", B); t = time.time() - t
    C = p.evaluate("async ([a,h])=>{const M=await import('/js/sounds-like.js');M.setHeardWords(await (await fetch('/data/v2/heard.json')).json());return M.compare(a,h).map(w=>w.ok)}", [' '.join(x for x, _ in L), r['words']]); good = C.count('yes') / len(C)
    ok('a long answer is understood', good > .94, f"{len(C)} words, {good:.1%} clear, {r['secs']:.0f} s of speech in {t:.0f} s"); W = r['words']
    ok('the times go up and stay inside', all(x['t'] <= y['t'] + .01 for x, y in zip(W, W[1:])) and W[0]['t'] >= 0 and W[-1]['end'] <= r['secs'] + .3); ok('every word says how sure', all(0 <= w['p'] <= 1 for w in W) and sum(w['p'] < .85 for w in W) / len(W) < .12, f"{sum(w['p'] < .85 for w in W)} unsure"); ok('the bar moves', len(r['parts']) > 5 and r['parts'] == sorted(r['parts']) and r['parts'][-1] == 1)
    ok('no errors', not errs, str(errs[:2])); b.close()
print('FAIL: ' + ', '.join(bad) if bad else 'PASS')
raise SystemExit(bool(bad))
