"""The phone closed the app in the background: it opens again on the same page (Home Screen app only), and the whole text of a guided writing is still there. Own server, about 20 seconds. python3 reopen.py"""
import http.server,threading,sys,os,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); U=f'http://localhost:{v.server_port}/'
HIDE="Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for home in (True,False):
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');c.add_init_script("localStorage.setItem('tcf-french-hello','1');"+("Object.defineProperty(navigator,'standalone',{value:true})" if home else ''));n='Home Screen: ' if home else 'browser: '
        def close(at,y=0):
            p=c.new_page();p.goto(U+'#/today');p.wait_for_selector('#view *');p.evaluate("g=>location.hash=g",at);p.wait_for_timeout(700);y and p.evaluate("y=>scrollTo(0,y)",y);p.wait_for_timeout(200);p.evaluate(HIDE);p.close()
        def start(url='#/today'):
            p=c.new_page();p.goto(U+url);p.wait_for_selector('#view *');p.wait_for_timeout(900);return p
        close('#/tables',600);p=start()
        if not home: ok(n+'starts at the first page',p.evaluate('location.hash')=='#/today');c.close();continue
        ok(n+'opens where it was',p.evaluate('location.hash')=='#/tables',p.evaluate('location.hash'));ok(n+'at the same height',p.evaluate('scrollY')>300,p.evaluate('scrollY'))
        p.go_back();p.wait_for_timeout(500);ok(n+'back goes to the first page',p.evaluate('location.hash')=='#/today');p.close()
        p=start();ok(n+'only once',p.evaluate('location.hash')=='#/today');p.close()
        close('#/tables');p=start('#/grammar');ok(n+'an address that was asked for wins',p.evaluate('location.hash')=='#/grammar');p.close()
        close('#/tables');p=c.new_page();p.goto(U+'404.html');p.evaluate("()=>{const k='tcf-french-page',x=JSON.parse(localStorage.getItem(k));x.at-=46*60000;localStorage.setItem(k,JSON.stringify(x))}");p.close();p=start();ok(n+'after 45 minutes the day starts at the first page',p.evaluate('location.hash')=='#/today');p.close();c.close()
    # the whole text
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');c.add_init_script("localStorage.setItem('tcf-french-hello','1')");p=c.new_page();p.goto(U+'#/write');p.wait_for_selector('#view a[href^="#/write/"]');h=p.locator('#view a[href^="#/write/"]').first.get_attribute('href')
    def whole(p):
        for _ in range(40):
            if p.locator('textarea.tall').count(): return True
            q=p.locator('#skip,#nx,#next').first
            ta=p.locator('#txt')
            if ta.count() and not ta.input_value().strip(): ta.fill('Bonjour, je cherche un appartement.')
            n=p.locator('.fbar #next'); w=p.locator('#view [data-skip],#view .skip'); ch=p.locator('#view .choice:enabled'); pl=p.locator('#view [data-p]:enabled')
            (n if n.count() else pl if pl.count() else p.locator('#nx') if p.locator('#nx:enabled').count() else w if w.count() else ch).first.click();p.wait_for_timeout(120)
        return False
    p.goto(U+h);p.wait_for_timeout(600);ok('the whole text is reached',whole(p));p.locator('textarea.tall').press_sequentially(' Merci !');p.wait_for_timeout(150);t=p.locator('textarea.tall').input_value();p.close()
    p=c.new_page();p.goto(U+h);p.wait_for_timeout(600);whole(p);ok('what was changed in the whole text is still there',p.locator('textarea.tall').input_value().replace('\u00a0',' ')==t and 'Merci' in t,(t,p.locator('textarea.tall').input_value()))
    # the chosen look is there before the program is
    for scheme,theme,want in (('light','dark','rgb(12, 21, 24)'),('dark','light','rgb(255, 255, 255)'),('dark','auto','rgb(12, 21, 24)')):
        c=b.new_context(viewport={'width':390,'height':844},color_scheme=scheme,service_workers='block');q=c.new_page();q.add_init_script("localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',JSON.stringify({v:1,settings:{theme:'%s'}}))"%theme);c.route('**/js/app.js*',lambda r:None);q.goto(U,wait_until='commit');q.wait_for_selector('.boot');q.wait_for_timeout(300)
        g=q.evaluate("[getComputedStyle(document.body).backgroundColor,document.querySelector('meta[name=theme-color]').content]");ok(f'{theme} on a {scheme} phone: right from the start',g[0]==want and (g[1]=='#0c1518')==(want!='rgb(255, 255, 255)'),g);c.close()
    b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
