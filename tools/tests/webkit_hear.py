"""The speech checker in the real WebKit engine (the one inside Safari): it loads, opens what an iPhone records (mp4, aac) and understands it. Half a minute.
Needs the same packages as webkit_sound.py, ffmpeg, and python3 -m http.server 8000 from the repo. xvfb-run -a dbus-run-session -- python3 webkit_hear.py
First run 2027-01-02: 246 words, 244 clear, the same as in Chrome; 91 seconds of speech took 25 s (Chrome 14 s)."""
import base64, glob, json, os, subprocess, sys, tempfile
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = tempfile.mkdtemp(); bad = []
def ok(n, c, x=''): print('ok  ' if c else 'FAIL', n, x); c or bad.append(n)
os.environ.setdefault('WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS', '1')      # only for a test machine that runs as root
V = json.load(open(ROOT + '/data/v2/voices.json'))['w']; L = [(t, f) for t, f in V['files'].items() if 7 <= len(t.split()) <= 12 and not any(c.isdigit() for c in t)][5:400:40]
open(T + '/l.txt', 'w').write(''.join(f"file '{ROOT}/data/voice/w/{f}'\n" for _, f in L))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/l.txt', '-ar', '48000', '-ac', '1', '-c:a', 'aac', T + '/a.m4a'], check=True)
o = Options(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.*/MiniBrowser')[0]; o.add_argument('--automation')
d = webdriver.WebKitGTK(options=o, service=Service('/usr/bin/WebKitWebDriver')); d.set_script_timeout(120)
js = lambda body, *a: d.execute_async_script("const done=arguments[arguments.length-1],A=arguments;(async()=>{" + body + "})().then(done,e=>done('error: '+e))", *a)
try:
    d.get('http://localhost:8000/404.html'); r = js("const H=await import('/js/hear.js');if(!H.canHear)return 'not possible here';await H.getHear(()=>{});return await H.hearReady()"); ok('the speech checker loads', r is True, r)
    r = js("const H=await import('/js/hear.js'),M=await import('/js/sounds-like.js');M.setHeardWords(await (await fetch('/data/v2/heard.json')).json());const t=performance.now(),r=await H.hear(new Blob([Uint8Array.from(atob(A[0]),c=>c.charCodeAt(0))],{type:'audio/mp4'})),c=M.compare(A[1],r.words);return [c.filter(w=>w.ok==='yes').length/c.length,c.length,r.secs,(performance.now()-t)/1000]", base64.b64encode(open(T + '/a.m4a', 'rb').read()).decode(), ' '.join(t for t, _ in L))
    good = isinstance(r, list); ok('it understands a recording', good and r[0] > .94, f'{r[1]} words, {r[0]:.1%} clear, {r[2]:.0f} s of speech in {r[3]:.0f} s' if good else r)
finally: d.quit()
print('PASS' if not bad else 'PROBLEMS: ' + ', '.join(bad)); sys.exit(1 if bad else 0)
