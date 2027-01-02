"""The app is stored on the phone over a weak line: files that fail get more tries, and a try that was cut off goes on where it stopped. Own server, about 25 seconds. python3 install_weak.py"""
import collections,http.server,re,socketserver,sys,threading,time
from common import ROOT,sync_playwright
bad=[]; LOG=[]; HITS=collections.Counter(); MODE={'fail':'some','left':10**9}
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory=ROOT)
    def log_message(s,*a): pass
    def do_GET(s):
        if '?v=tcf' in s.path:
            LOG.append(s.path); HITS[s.path]+=1; n=sum(map(ord,s.path))
            if MODE['left']<=0 or (MODE['fail']=='some' and HITS[s.path]==1 and n%7==0): s.close_connection=True; s.connection.close(); return
            MODE['left']-=1
        if MODE.get('slow') and '/data/' in s.path: time.sleep(sum(map(ord,s.path))%20*.1)
        try: super().do_GET()
        except (BrokenPipeError,ConnectionResetError,ValueError): pass
class Srv(socketserver.ThreadingMixIn,http.server.HTTPServer):
    daemon_threads=True; request_queue_size=300
    def handle_error(s,*a): pass
def serve():
    v=Srv(('127.0.0.1',0),H); threading.Thread(target=v.serve_forever,daemon=True).start(); return f'http://127.0.0.1:{v.server_port}/'
N="async()=>{const k=(await caches.keys()).find(k=>k.startsWith('tcf-french-v'));return k?(await(await caches.open(k)).keys()).length:0}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    def go(U): c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); p.add_init_script("localStorage['tcf-french-hello']='1'"); p.goto(U); return p
    p=go(serve()); p.wait_for_function("navigator.serviceWorker.controller",timeout=40000); twice=sum(v>1 for v in HITS.values()); ok(f'{twice} files failed once, and the app is stored all the same',twice>10 and p.evaluate(N)>200,(twice,p.evaluate(N))); p.context.close()
    LOG.clear(); HITS.clear(); MODE.update(fail='',left=120); p=go(serve()); p.wait_for_timeout(9000); first=p.evaluate(N); ok('the line breaks after 120 files: not ready yet',not p.evaluate("!!navigator.serviceWorker.controller") and first>60,first)
    LOG.clear(); MODE['left']=10**9; p.reload(); p.wait_for_function("navigator.serviceWorker.controller",timeout=40000); ok(f'the next visit loads only the rest ({len(LOG)} of {first+len(LOG)})',len(LOG)<150 and p.evaluate(N)>200,(len(LOG),first))
    MODE['slow']=1; c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); p.add_init_script("window.said=[];new MutationObserver(()=>{const t=document.querySelector('.boot p')?.textContent;if(t&&t!==said.at(-1))said.push(t)}).observe(document,{childList:true,subtree:true,characterData:true})"); p.goto(serve()); p.wait_for_selector('.boot',state='detached',timeout=20000)
    said=p.evaluate('said'); n=[int(m[1]) for t in said if (m:=re.search(r', (\d+)%$',t))]; ok(f'a slow first start counts up ({n[:1]} to {n[-1:]})',len(n)>8 and n==sorted(n) and n[-1]>90,said); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
