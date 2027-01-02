"""Nothing of the Home Screen app opens a page without a way back: the backup goes to the share sheet on an iPhone (a file on a PC), and the lists of the thanks page open under their links. python3 noway.py"""
import functools,http.server,json,sys,threading
from common import ROOT,sync_playwright
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); U=f'http://localhost:{v.server_port}/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for ua in (UA,None):
        c=b.new_context(user_agent=ua,viewport={'width':390,'height':844},service_workers='block'); p=c.new_page(); err=[]; got=[]; p.on('pageerror',lambda e:err.append(str(e))); p.on('download',lambda d:got.append(d.suggested_filename))
        p.add_init_script("localStorage['tcf-french-hello']='1';navigator.canShare=()=>true;navigator.share=async d=>{window.__f=[d.files[0].name,JSON.parse(await d.files[0].text()).v]}"); p.goto(U+'#/settings'); p.wait_for_selector('#bk',state='attached'); p.evaluate("document.querySelector('#bk').click()"); p.wait_for_timeout(700); f=p.evaluate('window.__f||null')
        ok('iPhone: the backup goes to the share sheet' if ua else 'PC: the backup is a file',(f and f[0].endswith('.json') and f[1]==1 and not got) if ua else (not f and len(got)==1 and got[0].endswith('.json')),(f,got))
        p.evaluate("location.hash='#/credits'"); p.wait_for_selector('a[data-here]')
        for k in (0,1): p.locator('a[data-here]').nth(k).click(); p.wait_for_selector(f'.here >> nth={k}')
        ok('the lists open under their links',p.evaluate("location.hash")=='#/credits' and p.locator('.here li').count()>300 and 'GNU' in p.inner_text('.here >> nth=0') and p.evaluate("document.documentElement.scrollWidth<=innerWidth"),p.locator('.here li').count()); p.locator('a[data-here]').first.click(); ok('and close again',p.locator('.here').count()==1); ok('no page errors',not err,err); c.close()
    b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
