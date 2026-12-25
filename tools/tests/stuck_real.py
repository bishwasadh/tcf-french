"""A broken release in a real browser, with the real service worker: the app says that it could not open, and the way out works.
1. A broken version arrives, then a repaired one: the button gets it. 2. The repair is there before the learner taps: it starts by itself. 3. No internet: it says so and keeps everything.
4. The saved files themselves are damaged and there is no newer version: the button loads them again. Progress and the voices stay every time. Needs no server."""
import http.server,json,os,re,shutil,socketserver,subprocess,sys,tempfile,threading
from common import ROOT,state,sync_playwright
KEY='tcf-french-state-v1'; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
D=tempfile.mkdtemp(); SRC=D+'/src'; T=D+'/app'; shutil.copytree(ROOT,SRC,ignore=shutil.ignore_patterns('.git','preview','voice','hear','__pycache__'))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory=T)
    def log_message(s,*a): pass
class Srv(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; request_queue_size=200
def edit(f,fn): p=f'{T}/{f}'; s=open(p,encoding='utf-8').read(); t=fn(s); assert s!=t,f; open(p,'w',encoding='utf-8').write(t)
V=re.search(r"tcf-french-v([\d.]+)",open(SRC+'/sw.js',encoding='utf-8').read())[1]
BREAK=lambda s:s.replace("from './store.js'","from './store-is-gone.js'",1)      # the program cannot start
def publish(v,broken=False):
    shutil.rmtree(T,ignore_errors=True); shutil.copytree(SRC,T)
    if v!=V: edit('sw.js',lambda s:s.replace('tcf-french-v'+V,'tcf-french-v'+v)); edit('js/app.js',lambda s:s.replace(f"VERSION = '{V}'",f"VERSION = '{v}'"))
    if broken: edit('js/app.js',BREAK)
    subprocess.run([sys.executable,T+'/tools/stamp.py'],check=True,stdout=subprocess.DEVNULL)
BOXES="async()=>(await caches.keys()).filter(k=>k.startsWith('tcf-french-v')).join()"
def until(p,v):
    for _ in range(120):
        try:
            if p.evaluate(BOXES)=='tcf-french-v'+v: return True
        except Exception: pass      # the page is loading again
        p.wait_for_timeout(500)
    return False
def runs(p,name):
    try: p.wait_for_selector('#view .startbtn, #view h2:not(#stuck h2)',timeout=60000)
    except Exception: pass
    s=p.evaluate("k=>[!!document.querySelector('#stuck'),!!document.querySelector('#view .boot'),Object.keys(JSON.parse(localStorage[k]||'{}').zero||{}).length]",KEY); ok(name+': the app runs',not s[0] and not s[1],s); ok(name+': progress is there',s[2]==5,s)
    ok(name+': the saved voices are there',p.evaluate("async()=>!!(await (await caches.open('tcf-voice')).match('/data/voice/test.mp3'))"))
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    def start():
        publish(V); srv=Srv(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page()
        p.add_init_script("if(!localStorage['%s']){localStorage['tcf-french-hello']='1';localStorage['%s']=%s}"%(KEY,KEY,json.dumps(json.dumps(state(5)))))
        p.goto(f'http://127.0.0.1:{srv.server_port}/'); p.wait_for_function('navigator.serviceWorker.controller',timeout=60000); p.evaluate("async()=>{await (await caches.open('tcf-voice')).put('/data/voice/test.mp3',new Response('x'))}"); return srv,c,p
    def broken(p): 
        publish('99.0.0',True); p.evaluate('async()=>{await (await navigator.serviceWorker.getRegistration()).update()}'); ok('the broken version is on the device',until(p,'99.0.0')); p.reload()
        try: p.wait_for_selector('#stuck',timeout=20000)
        except Exception: pass
        ok('it says that it could not open',p.locator('#stuck').count()==1 and 'could not open' in p.inner_text('#stuck'),p.inner_text('#view')[:200])
    srv,c,p=start(); broken(p); p.screenshot(path='/tmp/tcf-shots/stuck.png')
    c.set_offline(True); srv.shutdown(); port=srv.server_port; srv.server_close(); p.click('[data-newest]'); p.wait_for_timeout(1500); t=p.inner_text('#stuck'); ok('no internet: it says so','No connection' in t,t); ok('and throws nothing away',p.evaluate(BOXES)=='tcf-french-v99.0.0')
    srv=Srv(('127.0.0.1',port),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); c.set_offline(False); publish('99.0.1'); p.click('[data-newest]'); ok('the button gets the repaired version',until(p,'99.0.1')); p.wait_for_timeout(3000); runs(p,'after the button'); c.close(); srv.shutdown()
    srv,c,p=start(); publish('99.0.0',True); p.evaluate('async()=>{await (await navigator.serviceWorker.getRegistration()).update()}'); until(p,'99.0.0'); publish('99.0.1'); p.reload(); ok('a repair that is there comes without a tap',until(p,'99.0.1')); p.wait_for_timeout(3000); runs(p,'by itself'); c.close(); srv.shutdown()
    srv,c,p=start(); p.evaluate("async()=>{const c=await caches.open((await caches.keys()).find(k=>k.startsWith('tcf-french-v')));await c.put('js/app.js',new Response('import {x} from \"./nothing.js\"',{headers:{'Content-Type':'text/javascript'}}))}"); p.reload(); p.wait_for_selector('#stuck',timeout=20000)
    p.click('[data-newest]'); p.wait_for_timeout(6000); runs(p,'damaged files'); c.close(); srv.shutdown(); b.close()
shutil.rmtree(D); print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
