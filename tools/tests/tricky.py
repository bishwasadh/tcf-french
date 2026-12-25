"""Daily drill for tricky letters, with real sound: runs by itself, asks, finishes, remembers what felt hard. About 3 minutes."""
from common import *
import time
bad=[]
def ok(n,v,more=''): print('ok ' if v else 'BAD',n,more,flush=True); v or bad.append(n)
SPY="window.__e=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__e.push(this.src.split('/').slice(-2).join('/')+' '+this.playbackRate);return P.call(this)}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,state(4,settings={'teacher':'m'}),w=430,h=932); p.add_init_script(SPY); p.goto(U+'#/tricky'); p.wait_for_selector('#go'); p.wait_for_timeout(400); p.screenshot(path=S+'tricky-0.png')
    t0=time.time(); p.click('#go'); p.wait_for_timeout(1700); p.screenshot(path=S+'tricky-1.png'); shots=set(); wrong=False
    while not p.locator('.dhard').count() and time.time()-t0<200:
        if p.locator('.dpick button:not(:disabled)').count()==2:
            name=p.evaluate("__e.at(-1)").split('/')[1][0].upper()
            if len(shots)==0: p.screenshot(path=S+'tricky-ask.png'); shots.add('ask')
            k=name if wrong else [x for x in p.locator('.dpick button').evaluate_all('l=>l.map(x=>x.dataset.k)') if x!=name][0]; wrong=True
            p.click(f'.dpick [data-k={k}]')
        l=p.locator('.dmouth.close'); 
        if l.count() and 'mouth' not in shots: shots.add('mouth'); p.wait_for_timeout(900); p.screenshot(path=S+'tricky-mouth.png')
        p.wait_for_timeout(150)
    secs=time.time()-t0; ok('takes about two minutes',90<secs<165,f'{secs:.0f} s'); ok('ear check','5 of 6' in p.inner_text('#view'),p.inner_text('.lead')[:70])
    e=p.evaluate('__e'); ok('sounds are the man at 0.7',all(x.startswith('m/') and x.endswith(' 0.7') for x in e),str(sorted(set(e))))
    p.click('[data-h=Q]'); p.screenshot(path=S+'tricky-end.png'); p.click('#more'); p.wait_for_timeout(300)
    for _ in range(4): p.click('#skip'); p.wait_for_timeout(120)
    p.click('#keep'); p.evaluate('__e.length=0'); p.wait_for_timeout(9000); n=p.evaluate('__e.length'); ok('keeps saying it',n>=4 and p.locator('.dpick').count()==0,str(n)); p.click('#keep'); p.wait_for_selector('.dpick',timeout=6000)
    p.goto(U+'#/tricky'); p.wait_for_timeout(300); p.goto(U+'#/charts'); p.evaluate('__e.length=0'); p.wait_for_timeout(2500); ok('silent after leaving',p.evaluate('__e.length')==0)
    r=p.evaluate("async()=>{const m=await import('./js/tricky.js');const {state}=await import('./js/store.js');return [m.trickyDone(),Object.values(state.rounds).filter(x=>x.k==='tricky')]}"); ok('saved, with Q as hard',r[0] and r[1][0]['hard']==['Q'],str(r)); ok('no errors',p.errs==[],str(p.errs[:3]))
print('PASS' if not bad else 'FAIL '+str(bad))
