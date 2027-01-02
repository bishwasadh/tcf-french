"""The iPhone's rule for sound, imitated: only a player that a tap has started may play by itself later, and the device's voice is silent without a tap. "Keep saying" must be heard every time (owner, 2026-12-31). Own server, about half a minute. python3 iphone_sound.py"""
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
ids=[l['id'] for l in json.load(open(ROOT+'/data/v2/zero.json'))['lessons']]
ST=json.dumps({'v':1,'zero':{i:{'date':'2026-12-20','right':5,'of':5} for i in ids[:6]}})
IOS="""(()=>{let g=0;for(const e of ['pointerup','touchend','click'])addEventListener(e,x=>{if(x.isTrusted){g=1;setTimeout(()=>g=0,0)}},true);window.__log=[];const ok=new WeakSet(),P=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const s=this.src.slice(0,5)=='data:'?'data':this.src.split('/').pop().slice(0,14);if(g)ok.add(this);if(!ok.has(this)){__log.push('BLOCKED '+s);return Promise.reject(new DOMException('x','NotAllowedError'))}const a=this;if(!a.__h){a.__h=1;a.addEventListener('playing',()=>__log.push('sound '+a.src.split('/').pop().slice(0,14)));a.addEventListener('ended',()=>__log.push('end'))}return P.call(this)};
let spoke=false;const V=[{lang:'fr-CA',name:'Amelie',localService:true}];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,speaking:false,pending:false,cancel(){this.speaking=false;window.__eat=1;setTimeout(()=>window.__eat=0,20)},speak(u){if(g)spoke=true;if(!u.text.trim())return;if(window.__eat){__log.push('SWALLOWED '+u.text);return}__log.push((spoke?'device ':'device SILENT ')+u.text);this.speaking=true;if(spoke)setTimeout(()=>{this.speaking=false;u.onend&&u.onend({})},500)},addEventListener(){}},configurable:true});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
new MutationObserver(L=>{const b=document.querySelector('#loop');if(b&&b.innerText!==window.__t){window.__t=b.innerText;__log.push('['+b.innerText.trim()+']')}}).observe(document,{subtree:true,childList:true})})()"""
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
def J(f): return json.load(open(f'{ROOT}/data/v2/{f}.json'))
P=['zero/'+ids[1],'zero/'+ids[7],'zero/'+ids[20],'word/bonjour','word/pourboire','speaking','repeat/A1','ask/'+J('ask')['sets'][0]['id'],'build/'+J('blocks')['blocks'][0]['id']]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']); U=serve(0); ps=[]
    for g in P:
        c=b.new_context(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();p.add_init_script(IOS);p.add_init_script("localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',%s)"%json.dumps(ST));p.goto(U+'#/'+g)
        for _ in range(12):
            p.wait_for_timeout(500)
            if p.locator('#loop').count(): break
            q=p.locator('[data-g],#nx,#next').first
            if q.count(): q.tap()
        if not p.locator('#loop').count(): ok(g+': the button is there',False); continue
        p.wait_for_timeout(700);p.evaluate('__log.length=0');p.locator('#loop').tap();ps.append((g,p))
    ps[0][1].wait_for_timeout(11000)
    for g,p in ps:
        L=p.evaluate('__log'); T=[x for x in L if x[0]=='[']; heard=sum(x.startswith(('sound','device ')) for x in L); ok(g+': heard every time',heard>=2 and T.count('[Your turn]')>=2 and heard>=T.count('[Your turn]') and not any('SILENT' in x or 'BLOCKED' in x for x in L),L)
    # The device's voice, interrupted by the next line: until Safari 27 cancel() also swallowed the line given right after it.
    g,p=ps[0];p.evaluate('import("/js/speech.js").then(s=>{s.stop();window.__sp=s})');p.wait_for_timeout(300);p.touchscreen.tap(195,4)
    p.evaluate("()=>{__log.length=0;__sp.speak('Zut alors, un essai.');setTimeout(()=>{__sp.stop();__sp.speak('Encore un essai.')},150)}");p.wait_for_timeout(900);L=p.evaluate('__log');ok('the next line of the device voice is not swallowed','device Encore un essai.' in L and not any('SWALLOWED' in x for x in L),L)
    # The Game: the first person speaks some seconds after the tap, with the recorded voice
    c=b.new_context(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();p.add_init_script(IOS);p.add_init_script("localStorage.setItem('tcf-french-hello','1')");p.goto(U+'#/case/c1');p.locator('#cnext').tap();p.wait_for_timeout(6000);L=p.evaluate('__log');ok('the Game: the first line is heard in the recorded voice',sum(x.startswith('sound') for x in L)>=1 and not any('BLOCKED' in x or 'device' in x for x in L),L)
    b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
