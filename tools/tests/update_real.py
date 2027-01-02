"""An update in a real browser: install this version, publish a next one with two changed files, and see that only those are loaded, that the app then runs the new one, also with no internet, and that progress stays."""
import http.server,json,os,re,shutil,socketserver,subprocess,sys,tempfile,threading
from common import ROOT,state,sync_playwright
KEY='tcf-french-state-v1'
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
D=tempfile.mkdtemp(); T=D+'/app'; shutil.copytree(ROOT,T,ignore=shutil.ignore_patterns('.git','preview','voice','hear','__pycache__')); LOG=[]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory=T)
    def do_GET(s): LOG.append(s.path); super().do_GET()
    def log_message(s,*a): pass
class Srv(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; request_queue_size=200
srv=Srv(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/'
def edit(f,fn): p=f'{T}/{f}'; s=open(p,encoding='utf-8').read(); t=fn(s); assert s!=t,f; open(p,'w',encoding='utf-8').write(t)
V=re.search(r"tcf-french-v([\d.]+)",open(T+'/sw.js',encoding='utf-8').read())[1]; NEW='99.0.0'
CACHED="async()=>(await caches.keys()).filter(k=>k.startsWith('tcf-french-v'))"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
    p.add_init_script("if(!localStorage['%s']){localStorage['tcf-french-hello']='1';localStorage['%s']=%s}"%(KEY,KEY,json.dumps(json.dumps(state(5)))))
    p.goto(U); p.wait_for_function("navigator.serviceWorker.controller",timeout=60000); first=sum('?v=' in x for x in LOG); ok('the first time every file is loaded',first>150,first); ok('this version is saved',p.evaluate(CACHED)==['tcf-french-v'+V],p.evaluate(CACHED))
    edit('sw.js',lambda s:s.replace('tcf-french-v'+V,'tcf-french-v'+NEW)); edit('js/app.js',lambda s:s.replace(f"VERSION = '{V}'",f"VERSION = '{NEW}'")); edit('look.css',lambda s:s+'\n:root{--test-update:1}\n')
    subprocess.run([sys.executable,T+'/tools/stamp.py'],check=True,stdout=subprocess.DEVNULL); LOG.clear()
    p.evaluate("async()=>{window.mark=1;await (await navigator.serviceWorker.getRegistration()).update()}");
    for _ in range(120):      # wait until the new version has taken over and the old copy is gone
        try:
            if p.evaluate(CACHED)==['tcf-french-v'+NEW] and p.evaluate("window.mark===undefined"): break
        except Exception: pass      # the page is just starting again
        p.wait_for_timeout(500)
    got=sorted({x.split('?')[0] for x in LOG if '?v=' in x}); ok('the update loads only what has changed',got==['/data/files.json','/js/app.js','/look.css'],got)
    ok('the open app starts the new version by itself, also on the very first day',p.evaluate("window.mark===undefined"))
    srv.shutdown(); srv.server_close(); p.wait_for_timeout(1500); p.goto(U+'#/settings'); p.reload(); p.wait_for_selector('#view h2, #view h3',timeout=20000)
    ok('the new version runs without internet',NEW in p.inner_text('body') and p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--test-update').trim()")=='1',p.inner_text('body')[-300:]); ok('progress stays',len(p.evaluate("JSON.parse(localStorage['%s']).zero"%KEY))==5); ok('no page errors',not errs,errs); b.close()
shutil.rmtree(D); print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
