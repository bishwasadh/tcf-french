"""Recordings: kept when the page is left, when a call ends the microphone and, on an iPhone, when another app opens; one microphone for two quick taps; the screen stays on. Own server, about half a minute. python3 recording.py"""
import http.server,threading,sys,os,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); U=f'http://localhost:{v.server_port}/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
SPY="""(()=>{localStorage.setItem('tcf-french-hello','1');window.__mics=[];window.__lock=0;const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{await new Promise(r=>setTimeout(r,300));const s=await g(c);__mics.push(s);return s};
Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{__lock++;return{release:async()=>{__lock--}}}}});})()"""
N="async k=>{const R=await import('/js/recorder.js');return (await R.allRecs()).filter(r=>(r.kind||'')===k&&r.blob.size>500).length}"; OPEN="__mics.filter(s=>s.getTracks().some(t=>t.readyState==='live')).length"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'])
    for page,go,kind in (('record','#rec',''),('challenge','#go','day'),('questions','[data-rec]','ask')):
        c=b.new_context(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();p.set_default_timeout(8000);err=[];p.on('pageerror',lambda e:err.append(str(e)))
        p.add_init_script(SPY);p.goto(U+'#/'+page);p.wait_for_selector(go)
        p.evaluate("s=>{const b=document.querySelector(s);b.click();b.click()}",go);p.wait_for_timeout(5800)
        ok(page+': two quick taps open one microphone',p.evaluate('__mics.length')==1,p.evaluate('__mics.length'));ok(page+': the screen stays on',p.evaluate('__lock')==1)
        p.evaluate("location.hash='#/practice'");p.wait_for_timeout(900)
        ok(page+': kept when the page is left',p.evaluate(N,kind)==1,p.evaluate(N,kind));ok(page+': microphone and screen are free again',p.evaluate(OPEN)==0 and p.evaluate('__lock')==0,(p.evaluate(OPEN),p.evaluate('__lock')));ok(page+': the new page stays',p.evaluate('location.hash')=='#/practice' and not p.locator('.recbtn').count())
        p.evaluate("g=>location.hash='#/'+g",page);p.wait_for_selector(go);p.locator(go).first.click();p.wait_for_timeout(3600);p.evaluate("__mics.at(-1).getTracks().forEach(t=>t.stop())" if page=='record' else "Object.defineProperty(document,'hidden',{get:()=>true});document.dispatchEvent(new Event('visibilitychange'))");p.wait_for_timeout(900)
        ok(page+(': kept when a call ends the microphone' if page=='record' else ': kept when another app opens'),p.evaluate(N,kind)==2,p.evaluate(N,kind));ok(page+': ready for the next one',p.locator(go).count()>=1)
        # leave while the phone still asks for the microphone
        p.evaluate("()=>{delete document.hidden}");p.locator(go).first.click();p.wait_for_timeout(60);p.evaluate("location.hash='#/practice'");p.wait_for_timeout(900);ok(page+': left before it started: no microphone stays open',p.evaluate(OPEN)==0 and p.evaluate('__lock')==0,p.evaluate(OPEN));ok(page+': no errors',not err,err);c.close()
    # the microphone does not start: the page says why, and what to do on this device
    for page,go in (('record','#rec'),('challenge','#go'),('questions','[data-rec]')):
        for name,say in (('NotAllowedError','Website Settings'),('NotFoundError','No microphone was found'),('NotReadableError','Another app is using'),('TypeError','did not start')):
            c=b.new_context(viewport={'width':390,'height':844},user_agent=UA,service_workers='block');p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.add_init_script("localStorage.setItem('tcf-french-hello','1');navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','%s')}"%name);p.goto(U+'#/'+page);p.locator(go).first.click();p.wait_for_timeout(300)
            t=p.inner_text('#view');ok(f'{page}, {name}: clear words',say in t and p.locator(go).first.is_enabled() and not err,(t[-200:],err));c.close()
    c=b.new_context(service_workers='block');p=c.new_page();p.add_init_script("localStorage.setItem('tcf-french-hello','1');window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){queueMicrotask(()=>this.onstart?.())}abort(){}};const T=setTimeout;window.setTimeout=(f,t,...a)=>T(f,t===12000?200:t,...a)");p.goto(U)
    ok('a phone that hears nothing any more: the app does not wait for ever','close the app' in p.evaluate("async()=>{const S=await import('/js/speech.js');return Promise.race([S.listen().then(()=>'',e=>e.message),new Promise(r=>setTimeout(()=>r('still waiting'),3000))])}"));c.close()
    b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
