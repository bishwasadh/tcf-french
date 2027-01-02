"""Sound that does not wait for ever: weak internet, a clip that never comes, a phone call in the middle. Real service worker, own servers, about a minute. python3 steady.py"""
import http.server,threading,time,json,sys,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
def serve(wait):
    class H(http.server.SimpleHTTPRequestHandler):
        protocol_version='HTTP/1.1'
        def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
        def log_message(s,*a): pass
        def do_GET(s):
            if '/data/voice/' in s.path: time.sleep(wait)
            try: super().do_GET()
            except (BrokenPipeError,ConnectionResetError): pass
    v=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); return f'http://localhost:{v.server_port}/'
HOOK="""(()=>{window.__ev=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/^data:/.test(this.src)){window.__pl=this;if(!this.__h){this.__h=1;this.addEventListener('playing',()=>__ev.push(['playing',performance.now()]))}__ev.push(['play',performance.now(),this.src.split('/').pop()])}return P.call(this)};
const V=[{lang:'fr-CA',name:'Amelie',localService:true}];const sy={getVoices:()=>V,cancel(){},speak(u){if(u.text.trim())__ev.push(['device',performance.now(),u.text]);setTimeout(()=>u.onend&&u.onend({}),200)},addEventListener(){}};Object.defineProperty(window,'speechSynthesis',{value:sy,configurable:true});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};})()"""
ids=[l['id'] for l in json.load(open(ROOT+'/data/v2/zero.json'))['lessons']]
ST=json.dumps({'v':1,'zero':{i:{'date':'2026-12-20','right':5,'of':5} for i in ids[:6]}})
def page(b,U,h,full=False):
    c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('dialog',lambda d:d.accept())
    p.add_init_script(HOOK); p.add_init_script("localStorage.setItem('tcf-french-hello','1');if(!localStorage.getItem('tcf-french-state-v1'))localStorage.setItem('tcf-french-state-v1',%s)"%json.dumps(ST))
    p.goto(U); p.wait_for_function('navigator.serviceWorker.controller',timeout=60000); p.goto(U+h); p.wait_for_function("!document.querySelector('#view .boot')"); return p
HAVE="document.querySelector('#nx')||document.querySelector('#next')||document.querySelector('#skq')"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    # 1. every clip takes 1.5 seconds: once the lesson is open for a while, each new word is heard at once
    p=page(b,serve(1.5),'#/zero/'+ids[7]); p.wait_for_timeout(9000); late=[]; n=0
    for _ in range(12):
        p.evaluate(f"__ev.length=0;__t=performance.now();({HAVE}).click()"); p.wait_for_timeout(900)
        for f,w in p.evaluate("__ev.filter(e=>e[0]=='play').map((e,i)=>{const s=__ev.find(x=>x[0]=='playing'&&x[1]>=e[1]);return [e[2],s?s[1]-e[1]:9999]})"):
            n+=1
            if w>400: late.append((f,round(w)))
    ok(f'weak internet: {n} sounds at once',n>4 and not late,late); ok('no errors',not p.errs,p.errs); p.context.close()
    # 2. a clip that never comes: the device's voice says it, and a line says why
    p=page(b,serve(60),'#/zero/'+ids[7]); p.wait_for_function("__ev.some(e=>e[0]=='device')",timeout=14000); ok('a clip that never comes: another voice says it',True); ok('and the app says why','Weak internet' in p.inner_text('#toast'),p.inner_text('#toast')); p.context.close()
    # 3. a phone call in the mock test: the test waits, and the recording can start again
    U=serve(0); p=page(b,U,'#/mock'); p.click('#newMock'); p.evaluate("()=>{const k='tcf-french-state-v1',s=JSON.parse(localStorage.getItem(k));for(const m of Object.values(s.mocks))m.first=null;localStorage.setItem(k,JSON.stringify(s))}"); p.reload()
    p.click('[data-sec=listening]'); p.click('#go'); p.wait_for_function("window.__pl&&!__pl.paused&&__pl.currentTime>.3",timeout=15000); p.evaluate('__pl.pause()'); p.wait_for_timeout(900)
    ok('a call in the mock test: it waits','waiting' in p.inner_text('#view') and p.is_enabled('#play'),p.inner_text('#view')[:200]); p.evaluate('__ev.length=0'); p.click('#play'); p.wait_for_timeout(1200); ok('and goes on with a tap',p.evaluate("__ev.some(e=>e[0]=='playing')")); ok('no errors',not p.errs,p.errs); p.context.close()
    # 4. a call in the Game: the case stands still
    p=page(b,U,'#/game'); p.click('a[href^="#/case/"]')
    p.click('#cnext'); p.wait_for_function("window.__pl&&!__pl.paused&&__pl.currentTime>.1",timeout=15000); p.evaluate('__pl.pause()'); p.wait_for_timeout(1000); ok('a call in the Game: it pauses',p.locator('.dcase.held').count()==1); ok('no errors',not p.errs,p.errs); p.context.close()
    # 5. the storage of the phone is full: the voices still play
    p=page(b,U,'#/practice'); w=p.context.service_workers[0]; w.evaluate("()=>{Cache.prototype.put=async()=>{throw new DOMException('full','QuotaExceededError')}}"); r=p.evaluate("async()=>{const v=await(await fetch('data/v2/voices.json')).json(),f=Object.values(v.w.files)[50];const r=await fetch(v.w.dir+f);return [r.status,(await r.arrayBuffer()).byteLength>1000]}"); ok('storage full: a voice still plays',r==[200,True],r)
    r=p.evaluate("async()=>{const R=await import('./js/recorder.js'),m=await R.openMic(),x=await R.start(m);await new Promise(r=>setTimeout(r,1500));m.getTracks().forEach(t=>t.stop());await new Promise(r=>setTimeout(r,400));const o=await Promise.race([x.stop().catch(e=>({blob:{size:0},e:String(e)})),new Promise(r=>setTimeout(()=>r({blob:{size:-1}}),2000))]);return o.blob.size}"); ok('a call while you record: what you said is kept',r>500,r); p.context.close()
    # a real person's recording that never comes, two voices at once, and leaving the page while your own voice plays
    p=page(b,U,'#/zero/'+ids[7],); p.route('**/upload.wikimedia.org/**',lambda r:r.fulfill(path=ROOT+'/data/voice/w/'+sorted(os.listdir(ROOT+'/data/voice/w'))[5],content_type='audio/mpeg')); p.wait_for_selector('#real'); p.evaluate("()=>{const s=HTMLMediaElement.prototype.play;window.__all=new Set();HTMLMediaElement.prototype.play=function(){__all.add(this);return s.call(this)}}")
    N="[...__all].filter(a=>!a.paused).length"; p.click('#real'); p.wait_for_timeout(250); one=p.evaluate(N); p.click('#hear'); p.wait_for_timeout(200); ok('a real person, then the app\'s voice: never both at once',one==1 and p.evaluate(N)==1,(one,p.evaluate(N)))
    p.goto(U+'#/speaking'); p.wait_for_selector('#sRec'); p.evaluate("()=>{window.__all=window.__all||new Set()}"); p.click('#sRec'); p.wait_for_timeout(3000); p.click('#sRec'); p.wait_for_timeout(500); mine=p.evaluate(N); p.evaluate("location.hash='#/tests'"); p.wait_for_timeout(500); p.evaluate('__ev.length=0'); p.wait_for_timeout(3000); ok('your own voice stops with the page, and nothing speaks after it',mine==1 and p.evaluate(N)==0 and not p.evaluate("__ev.length"),(mine,p.evaluate(N),p.evaluate('__ev'))); ok('no errors',not p.errs,p.errs); p.context.close()
    # a finger that taps twice by accident passes one screen, not two; two taps on purpose pass two
    for gap,want in ((130,1),(600,2)):
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); p=c.new_page(); p.add_init_script("localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',%s)"%json.dumps(ST)); p.goto(U+'#/zero/'+ids[7]); p.wait_for_selector('#nx'); p.wait_for_timeout(700)
        q=p.locator('#nx').bounding_box(); x,y=q['x']+q['width']/2,q['y']+q['height']/2; AT="+document.querySelector('.zbar').getAttribute('aria-valuenow')"; was=p.evaluate(AT); p.touchscreen.tap(x,y); p.wait_for_timeout(gap); p.touchscreen.tap(x,y); p.wait_for_timeout(400); ok(f'two taps, {gap} ms apart: {want} on',p.evaluate(AT)-was==want,p.evaluate(AT)-was); c.close()
    # 6. the app sleeps on the first page and wakes up the next day: the page is today's, and it asks for a new version
    p=page(b,U,'#/today'); p.evaluate("()=>{window.__asked=0;const u=ServiceWorkerRegistration.prototype.update;ServiceWorkerRegistration.prototype.update=function(){__asked++;return u.call(this)};document.querySelector('#view').firstElementChild.id='old'}")
    p.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); ok('the same day: nothing changes',p.locator('#old').count()==1 and p.evaluate('__asked')==0)
    p.clock.set_system_time(time.time()+86400); p.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); p.wait_for_timeout(300); ok('the next day: the first page is new',p.locator('#old').count()==0); ok('and it asks for a new version',p.evaluate('__asked')==1); ok('no errors',not p.errs,p.errs); p.context.close()
    # a file that fails or never comes: the page says so, and the next try works
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block');p=c.new_page();p.add_init_script("localStorage.setItem('tcf-french-hello','1')");p.goto(U+'#/today');p.wait_for_selector('#view *');p.route('**/cases.json*',lambda r:r.abort());p.evaluate("location.hash='#/game'");p.wait_for_selector('[data-retry]');ok('a file did not arrive: try again, not a new version',p.locator('[data-newest]').count()==0);p.unroute('**/cases.json*');p.locator('[data-retry]').click();p.wait_for_selector('#view a[href^="#/case/"]');ok('and the next try opens the page',True)
    p.route('**/dict.json*',lambda r:None);p.evaluate("location.hash='#/word/bonjour'");p.wait_for_timeout(1000);ok('a file that hangs: Loading, not the page before','Loading' in p.locator('#view').inner_text(),p.locator('#view').inner_text()[:80]);p.wait_for_selector('[data-retry]',timeout=14000);ok('and after a while: try again',True);p.unroute('**/dict.json*');p.route('**/cases.json*',lambda r:None);p.reload();p.wait_for_selector('#view *');p.evaluate("(()=>{const o=AbortSignal.timeout;AbortSignal.timeout=()=>o.call(AbortSignal,1500);location.hash='#/game'})()");p.wait_for_selector('#view [role=alert]');ok('a file that never comes: try again, not a new version',p.locator('[data-retry]').count()==1 and p.locator('[data-newest]').count()==0,p.locator('#view').inner_text()[:120]);c.close()
    b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
