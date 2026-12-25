"""Daily drill for tricky letters, with real sound: one thing per screen, one button, sound repeats by itself, asks, remembers what felt hard."""
from common import *
import re,time
bad=[]
def ok(n,v,more=''): print('ok ' if v else 'BAD',n,more,flush=True); v or bad.append(n)
SPY="window.__e=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__e.push(this.src.split('/').slice(-2).join('/')+' '+ +this.playbackRate.toFixed(2));return P.call(this)}"
VO=json.load(open(ROOT+'/data/v2/voices.json')); SKIP=re.findall(r"'([0-9a-f]{10})'",open(ROOT+'/js/charts.js',encoding='utf-8').read())
LONG=[k for k in ('a','é','i','u','gé','ji','ache','erre','ku') if VO['m']['files'].get('~~'+k,'')[:10] not in SKIP+['']]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,state(4,settings={'teacher':'m'}),w=430,h=780); p.add_init_script(SPY); p.goto(U+'#/tricky'); p.wait_for_selector('#go'); p.wait_for_timeout(400); p.screenshot(path=S+'tricky-0.png')
    ok('start page shows one button',p.locator('#view button:visible').count()==1); ok('no settings on the start page',p.locator('.dset').count()==0)
    p.click('#go'); n=0; wrong=False; tall=[]; many=[]
    # first screen: left alone, the sound repeats three times and rests; a tap brings it back
    p.wait_for_function("document.querySelector('#turn')?.innerText.includes('Hear it again')",timeout=20000); ok('part repeats 3 times, then rests',p.evaluate('__e.length')==3,str(p.evaluate('__e'))); p.screenshot(path=S+'tricky-rest.png'); p.click('#turn'); p.wait_for_timeout(300); ok('tap brings the sound back',p.evaluate('__e.length')==4)
    p.wait_for_function("document.querySelector('#turn')?.innerText.includes('Hear it again')",timeout=20000); p.evaluate('__e.length=0'); p.click('[data-step="0.1"]'); p.wait_for_timeout(300); p.click('.dset [data-teacher=w]'); p.wait_for_timeout(400); e=p.evaluate('__e'); ok('voice and speed change on the letter screen, heard at once',e[0]=='m/p-zh.mp3 0.77' and e[-1]=='w/p-zh.mp3 0.77',str(e)); p.click('.dset [data-teacher=m]'); p.click('[data-step="-0.1"]')
    p.click('#nx'); p.evaluate('__e.length=0'); p.wait_for_function('__e.length>=5',timeout=25000); e=p.evaluate('__e'); ok('joined: parts once, then only the letter',[x.split('/')[1].split('.')[0] for x in e][2]==[x.split('/')[1].split('.')[0] for x in e][4]==[x.split('/')[1].split('.')[0] for x in e][3],str(e)); p.click('#nx')
    allE=set(e); n=2
    while not p.locator('.dhard').count() and n<60:
        p.wait_for_timeout(700); n+=1; p.screenshot(path=S+f'tricky-s{n:02}.png'); allE|=set(p.evaluate('__e')); tall.append(p.evaluate('document.documentElement.scrollHeight-innerHeight'))
        if p.locator('.dpick').count():
            name=p.evaluate("__e.at(-1)").split('/')[1][0].upper(); k=name if wrong else [x for x in p.locator('.dpick button').evaluate_all('l=>l.map(x=>x.dataset.k)') if x!=name][0]; wrong=True
            p.click(f'.dpick [data-k={k}]'); p.wait_for_function("!document.querySelector('.dpick button:disabled')",timeout=9000)
        else: many.append(p.locator('#view button:visible:not(.dset button)').count()); p.click('#nx')
    ok('ends after 21 screens',n==21,str(n)); ok('nothing to scroll',max(tall)<=0,str(tall)); ok('only Next, and the sound itself',max(many)<=2,str(many)); ok('ear check','5 of 6' in p.inner_text('#view'),p.inner_text('.guess')[:60])
    ok('the man: real sounds at 0.7, the long ones at their own speed',all(x.startswith('m/') and x.endswith(' 1' if len(x.split('/')[1].split('.')[0])==10 else ' 0.7') for x in allE) and sum(len(x.split('/')[1].split('.')[0])==10 for x in allE)>=min(4,len(LONG)),str(sorted(allE)))
    p.click('[data-h=Q]'); p.screenshot(path=S+'tricky-end.png')
    p.goto(U+'#/charts'); p.wait_for_timeout(300); p.goto(U+'#/tricky'); p.click('#go'); p.wait_for_timeout(300); p.goto(U+'#/charts'); p.evaluate('__e.length=0'); p.wait_for_timeout(2500); ok('silent after leaving',p.evaluate('__e.length')==0)
    r=p.evaluate("async()=>{const m=await import('./js/tricky.js');const {state}=await import('./js/store.js');return [m.trickyDone(),Object.values(state.rounds).filter(x=>x.k==='tricky')]}"); ok('saved, with Q as hard',r[0] and r[1][0]['hard']==['Q'],str(r))
    # smallest iPhone: every screen still fits
    q=page(b,state(4),w=375,h=620); q.goto(U+'#/tricky'); q.click('#go'); over=[]
    while q.locator('#nx').count() or q.locator('.dpick').count():
        q.wait_for_timeout(150); over.append(q.evaluate('document.documentElement.scrollHeight-innerHeight'))
        if q.locator('#nx').count(): q.click('#nx')
        else: q.locator('.dpick button').first.click(); q.wait_for_function("!document.querySelector('.dpick button:disabled')",timeout=9000)
    ok('fits a small phone',max(over)<=0,str(over)); ok('no errors',p.errs==q.errs==[],str((p.errs+q.errs)[:3]))
print('PASS' if not bad else 'FAIL '+str(bad))
raise SystemExit(bool(bad))
