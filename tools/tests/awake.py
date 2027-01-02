"""The screen stays on while a voice speaks (and goes dark again afterwards), also after another app was open; a lesson for the ears goes on where it stopped. Own server, about 45 seconds. python3 awake.py"""
import http.server,threading,sys,os,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); U=f'http://localhost:{v.server_port}/'
SPY="""localStorage.setItem('tcf-french-hello','1');window.__lock=0;Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{if(document.hidden)throw new DOMException('x','NotAllowedError');__lock++;let on=1;return{addEventListener(){},release:async()=>{if(on){on=0;__lock--}}}}}})"""
SEE=lambda h:f"Object.defineProperty(document,'hidden',{{get:()=>{h},configurable:true}});document.dispatchEvent(new Event('visibilitychange'))"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');c.add_init_script(SPY);L=lambda p:p.evaluate('__lock')
    q=c.new_page();q.goto(U+'#/word/bonjour');q.wait_for_selector('#view *');q.wait_for_timeout(500);before=L(q);q.evaluate("import('/js/speech.js').then(s=>s.speak('bonjour'))");q.wait_for_timeout(500);ok('a voice keeps the screen on',L(q)==1,(before,L(q)))
    q.evaluate(SEE('true'));q.wait_for_timeout(100);ok('not while another app is open',L(q)==0);q.evaluate(SEE('false'));q.wait_for_timeout(100);ok('and again after coming back',L(q)==1)
    # a lesson for the ears, meanwhile the word page gets quiet
    for n,i in (('words',0),('a conversation',1)):
        p=c.new_page();p.goto(U+'#/ear');p.wait_for_selector('#view a[href^="#/ear/"]')
        i=p.evaluate("k=>[...document.querySelectorAll('#view .shelf')][k].querySelector('a').getAttribute('href').slice(6)",i)
        p.goto(U+'#/ear/'+i);p.wait_for_function("document.querySelector('#eNote')?.textContent",timeout=20000);p.wait_for_timeout(300)
        for _ in range(5): p.locator('#eFwd').click();p.wait_for_timeout(60)
        was=p.evaluate("[document.querySelector('#eEn').textContent,document.querySelector('#eBar').style.width]");p.close();p=c.new_page();p.goto(U+'#/ear/'+i);p.wait_for_function("document.querySelector('#ePlay')?.textContent.includes('Carry on')",timeout=20000);now=p.evaluate("[document.querySelector('#eEn').textContent,document.querySelector('#eBar').style.width]");ok(n+': the same step again',now==was,(was,now));ok(n+': it says so',p.locator('#eSt').inner_text().startswith('You stopped at step 6'),p.locator('#eSt').inner_text())
        p.locator('#ePlay').click();p.wait_for_timeout(1200);w=p.evaluate("parseFloat(document.querySelector('#eBar').style.width)");ok(n+': it plays from there',w>=float(was[1][:-1]) and 'Pause' in p.locator('#ePlay').inner_text(),w);ok(n+': the phone may be locked, so the screen is left alone',L(p)==0,L(p));p.close()
    q.wait_for_timeout(max(0,21000-int(q.evaluate('performance.now()'))+4000));ok('the screen may go dark when it is quiet',L(q)==0,L(q));b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
