"""The lessons for the ears as one long recording (js/track.js), in a real browser with real sound files: python3 ear.py   Good result: PASS"""
from common import *
import subprocess, base64
bad=[]
def ok(c,w,x=''):
    print('ok ' if c else 'BAD',w,'' if c else x)
    if not c:bad.append(w)
HOOK="(()=>{const o=URL.createObjectURL;window.__b=[];URL.createObjectURL=b=>{const u=o.call(URL,b);__b.push(b);return u};const A=Audio;window.__a=[];window.Audio=function(s){const a=new A(s);__a.push(a);return a}})()"
STATE="()=>{const a=__a.find(x=>/^blob/.test(x.src));return a?{t:a.currentTime,d:a.duration,p:a.paused,fr:document.querySelector('#eFr')?.textContent,st:document.querySelector('#eSt')?.textContent,ex:document.querySelector('#eEx')?.textContent}:null}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=next(x for x in (os.environ.get('CHROME') or '','/usr/bin/google-chrome','/opt/pw-browsers/chromium') if os.path.exists(x)),args=['--autoplay-policy=no-user-gesture-required'])
    for id in (sys.argv[1:] or ['z05','co01-1','s01']):
        p=b.new_context(viewport={'width':430,'height':932},service_workers='block').new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)));p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
        p.add_init_script(HOOK);p.add_init_script("localStorage.setItem('tcf-french-hello','1')");p.goto(U+'#/ear/'+id);p.wait_for_selector('#ePlay');p.wait_for_function("()=>/lock your phone/.test(document.querySelector('#eNote').textContent)",timeout=20000)
        n=p.evaluate("()=>__b.filter(b=>/mpeg/.test(b.type)).length");ok(n>0,id+' the recording is made')
        raw=base64.b64decode(p.evaluate("async()=>{const b=__b.filter(b=>/mpeg/.test(b.type)).at(-1),u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}"));f=f'/tmp/ear-{id}.mp3';open(f,'wb').write(raw)
        r=subprocess.run(['ffmpeg','-v','warning','-i',f,'-f','null','-'],capture_output=True,text=True).stderr.replace('Estimating duration from bitrate, this may be inaccurate','');ok('rror' not in r and 'nvalid' not in r,id+' every frame can be read',r[:300])
        p.click('#ePlay');p.wait_for_timeout(1500);s=p.evaluate(STATE);ok(s and not s['p'] and s['t']>.5,id+' it plays',s);print('   ',round(s['d']),'s',len(raw)//1000,'KB',s['fr'])
        p.click('#eFwd');p.wait_for_timeout(500);t=p.evaluate(STATE);ok(t['t']>s['t']+2 and t['fr']!=s['fr'],id+' the next step',[s,t]);p.click('#eBack');p.wait_for_timeout(500);t=p.evaluate(STATE);ok(t['t']<3,id+' and back',t)
        if not id.startswith('s'):      # a question: first only the English, the French comes after the time to think
            asks=not (id[0]=='s' and id[1].isdigit() or id.startswith(('lh','sc-')) or id.endswith(('-talk','-text')))      # conversations and stories have no questions
            if asks:
                for _ in range(60):
                    p.click('#eFwd');p.wait_for_timeout(120);t=p.evaluate(STATE)
                    if 'say' in (t['st'] or ''):break
                ok(t['fr'].strip()=='…' and not t['ex'],id+' a question shows no answer',t);p.wait_for_function("()=>document.querySelector('#eFr').textContent.trim()!=='…'",timeout=9000);ok(True,id+' then the answer')
        p.screenshot(path=S+f'ear-{id}.png');p.click('#ePlay');p.wait_for_timeout(200);ok(p.evaluate(STATE)['p'],id+' pause')
        # to the end, with the screen off: the next lesson starts by itself
        p.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});const a=__a.find(x=>/^blob/.test(x.src));a.currentTime=a.duration-6}");p.click('#ePlay');h=p.inner_text('#title')
        try:p.wait_for_function("h=>document.querySelector('#title').textContent!==h",arg=h,timeout=25000);p.wait_for_timeout(1200);s=p.evaluate(STATE);ok(not s['p'] and s['t']<8,id+' locked: the next lesson plays: '+p.inner_text('#title'),s)
        except Exception as e:ok(False,id+' locked: the next lesson',str(e)[:200])
        ok(id in p.evaluate("()=>JSON.parse(localStorage.getItem('tcf-french-state-v1')).ear"),id+' is marked as heard')
        p.evaluate("()=>{delete document.hidden;const a=__a.find(x=>/^blob/.test(x.src));a.currentTime=a.duration-3}")
        try:p.wait_for_selector('.fin',timeout=9000);ok(True,id+' with the screen on: the last page')
        except Exception:ok(False,id+' last page')
        ok(not p.errs,id+' no errors',p.errs[:3]);p.close()
print('BAD '+str(len(bad)) if bad else 'PASS')
raise SystemExit(bool(bad))
