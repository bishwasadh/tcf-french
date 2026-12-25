"""The woman / man choice: right clip plays, choice is kept, speed slider still works, device voice is the fallback, clips play offline."""
from common import *
SPY="window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push([new URL(this.src).pathname.split('/').slice(-2).join('/'),+this.playbackRate.toFixed(2)]);return o.call(this)}"
V=json.load(open(ROOT+'/data/v2/voices.json')); bad=[]
import json,os;_V=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/v2/voices.json'),encoding='utf-8'));LONG={v:v+'/'+_V[v]['files']['~~a'] for v in 'wm'}   # lesson 1 plays the long sounds
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x); c or bad.append(n)
last=lambda p:p.evaluate('__p.at(-1)')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b);p.add_init_script(SPY);p.goto(U+'#/zero/n01');to_card(p);p.wait_for_timeout(4000)
    ok('woman first, sound a twice',p.evaluate('__p')==[[LONG['w'],1.0]]*2,p.evaluate('__p'))
    p.click('[data-voices]');p.click('[data-teacher=m]');p.wait_for_timeout(300);ok('man plays after tap',last(p)[0]==LONG['m'],last(p))
    ok('man button marked',p.get_attribute('[data-teacher=m]','aria-pressed')=='true' and p.get_attribute('[data-teacher=w]','aria-pressed')=='false');p.wait_for_timeout(3500)   # quiet again: a sound that is still playing only changes its speed
    p.evaluate("()=>{const r=document.querySelector('[data-pace]');r.value=.6;r.dispatchEvent(new Event('change',{bubbles:true}))}");p.wait_for_timeout(300);ok('slider slows the man',last(p)==[LONG['m'],.6],last(p))
    ok('device voice not used',p.evaluate('__said.length')==0);p.screenshot(path=S+'teacher.png')
    r=p.evaluate("""async()=>{const s=await import('./js/speech.js');const n=__said.length;s.setPace(1);const a=await s.speak('Bonjour !',{rate:.85});const f=__p.at(-1)[0];const c=__said.length;
      const u=await s.speak('une phrase sans clip');const d=__said.length;const q=s.speak('ami');await new Promise(r=>setTimeout(r,100));s.stop();const st=await Promise.race([q,new Promise(r=>setTimeout(()=>r('hang'),2000))]);
      const np=__p.length;await s.speak('ami',{accent:'fr'});return {a,f,used:c-n,u,fall:d-c,st,frClip:__p.length-np}}""")
    ok('"Bonjour !" uses the clip',r['a'] is True and r['f']=='m/'+V['m']['files']['bonjour'] and r['used']==0,r);ok('no clip: device voice',r['u'] is True and r['fall']==1);ok('stop ends the clip',r['st'] is False);ok('France accent keeps the device voice',r['frClip']==0)
    Z=[i['say'] for l in json.load(open(ROOT+'/data/v2/zero.json'))['lessons'] if l.get('kind')=='letter' for i in l['items']]
    r=p.evaluate("""async Z=>{const s=await import('./js/speech.js');const bad=[],n=__said.length;for(const v of ['w','m']){s.setTeacher(v);for(const t of new Set(Z)){const k=__p.length;s.speakSound(t);await new Promise(r=>setTimeout(r,15));const u=__p.at(-1)?.[0]||'';s.stop();if(__p.length===k||!u.startsWith(v+'/')&&!(v==='w'&&t==='an'))bad.push(v+' '+t+' '+u)}}return [bad,__said.length-n]}""",Z)
    ok('every letter and sound has a clip of the chosen person',r==[[],0],r)   # the woman has no clear 'an' yet: the man says it
    p.reload();p.goto(U+'#/settings');p.click('[data-pane=sound] > summary');p.wait_for_selector('#teach');ok('choice is kept',p.input_value('#teach')=='m');p.screenshot(path=S+'settings.png',full_page=True)
    p.select_option('#teach','device');r=p.evaluate("async()=>{const s=await import('./js/speech.js');const n=__p.length,m=__said.length;await s.speak('ami');return [__p.length-n,__said.length-m]}");ok('device choice',r==[0,1],r);ok('no page errors',not p.errs,p.errs)
    c=b.new_context();p=c.new_page();p.goto(U);p.evaluate("navigator.serviceWorker.ready.then(()=>1)");p.wait_for_timeout(1500);p.reload();u=V['w']['dir']+V['w']['files']['ami']
    p.evaluate("u=>fetch(u).then(r=>r.arrayBuffer()).then(b=>b.byteLength)",u);c.set_offline(True)
    r=p.evaluate("async u=>{const x=await fetch(u,{headers:{Range:'bytes=0-1'}});const l=(await x.arrayBuffer()).byteLength;const a=new Audio(u);const e=await new Promise(r=>{a.onended=()=>r('played');a.onerror=()=>r('error');a.play().catch(z=>r(z.name))});return [x.status,l,e]}",u);ok('offline: part of file and playback',r==[206,2,'played'],r)
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
