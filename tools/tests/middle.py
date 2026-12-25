"""The everyday lessons (after the beginner course): today's plan offers one, a whole lesson works, its words become cards, no lesson crashes."""
from common import *
L=json.load(open(ROOT+'/data/v2/middle.json'))['lessons']; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
J=lambda p,s:p.evaluate('s=>document.querySelector(s).click()',s)   # no waiting for the animations
def walk(p,l,shots=False):
    "Goes through one lesson and gives the right answers. Returns the kinds of steps seen."
    R={q['q']:q['ch'][0] for q in l['talk']['quiz']+l['text']['quiz']}; fr={i['fr']:i for i in l['items']}; seen=[]
    right=lambda:p.evaluate("()=>{const x=JSON.parse(localStorage.getItem('tcf-french-place'));return x.S[x.i].q.right}")
    for n in range(120):
        p.wait_for_timeout(5)
        if p.locator('.ends').count(): return seen
        if p.locator('#next').count(): J(p,'#next'); continue
        t=p.evaluate("()=>document.querySelector('.onetip')?'tip':document.querySelector('.chat')?'read':document.querySelector('#en')?'text':document.querySelector('#sk')?'try':document.querySelector('.learncard')?'learn':document.querySelector('#ty')?'type':document.querySelector('.tiles')?'tiles':document.querySelector('.choice')?'q':document.querySelector('#play')?'talk':'?'")
        if t not in seen and shots: p.wait_for_timeout(350); p.screenshot(path=S+f'middle-{t}.png')
        seen.append(t)
        if t=='text' and shots: p.click('#en'); p.wait_for_timeout(200); p.screenshot(path=S+'middle-text-en.png',full_page=True)
        if t=='talk': ok(l['id']+' words are hidden at first',l['talk']['lines'][1][1] not in p.inner_text('#view')) 
        if t in('tip','read','text','learn','talk'): J(p,'#nx')
        elif t=='try': p.click('#sk')
        elif t=='type': p.fill('#ty',right()); p.click('#ck')
        elif t=='tiles':
            for w in right().split(): p.locator('[data-t]').get_by_text(w,exact=True).first.click()
            p.click('#ck')
        elif t=='q':
            q=p.inner_text('h2.zq').replace('\xa0',' ').replace('\u202f',' '); c=[x.inner_text().replace('\xa0',' ').replace('\u202f',' ') for x in p.locator('.choice').all()]
            if q in R:
                seen.append('about'); p.locator('.choice').nth(c.index(R[q])).evaluate('e=>e.click()'); ok(l['id']+' right answer counts',p.locator('.fbar.good').count()==1,q)
                if shots and 'shot' not in seen: seen.append('shot'); p.wait_for_timeout(300); p.screenshot(path=S+'middle-q.png')
            else: p.locator('.choice').nth(c.index(right())).evaluate('e=>e.click()')
        else: ok(l['id']+' known step',False,p.inner_text('#view')[:200]); return seen
    ok(l['id']+' ends',False); return seen
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(99),ms=2); p.emulate_media(reduced_motion='reduce')
    p.goto(U+'#/today'); p.wait_for_selector('.home'); ok('the plan offers the first lesson',L[0]['title'] in p.inner_text('.home'),p.inner_text('.home')); p.wait_for_timeout(600); p.screenshot(path=S+'middle-home.png')
    p.goto(U+'#/middle/m01'); s=walk(p,L[0],True); ok('every kind of step was shown',{'tip','learn','q','talk','read','text','try','about'}<=set(s),set(s)); p.wait_for_timeout(300); p.screenshot(path=S+'middle-end.png',full_page=True)
    ok('saved',p.evaluate("()=>!!JSON.parse(localStorage.getItem('tcf-french-state-v1')).zero.m01"))
    r=p.evaluate("async()=>{const {C}=await import('./js/content.js');return C.words.filter(w=>w.zl==='m01').map(w=>w.fr)}"); ok('its words are cards, its sentences are not','fermé' in r and len(r)==9,r)
    p.goto(U+'#/today'); p.wait_for_selector('.home'); ok('no second lesson is pushed today','Lesson: '+L[1]['title'] not in p.inner_text('.home'))
    p.goto(U+'#/middle'); p.wait_for_selector('.line-map'); ok('list of all lessons',p.locator('.line-map li').count()==len(L)); p.wait_for_timeout(300); p.screenshot(path=S+'middle-list.png')
    p.goto(U+'#/zero'); p.wait_for_selector('.line-map'); ok('on the whole road',L[-1]['title'] in p.inner_text('#view'))
    for l in L[1:]: p.goto(U+'#/middle/'+l['id']); walk(p,l)
    ok('all lessons done',p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).zero).filter(k=>k[0]==='m').length")==len(L))
    p.goto(U+'#/today'); p.wait_for_selector('.home'); ok('a story chapter is in the plan after the lessons',"Story" in p.inner_text('.home'))
    X=json.load(open(ROOT+'/data/v2/stories.json'))['chapters']; p.goto(U+'#/story'); p.wait_for_selector('.line-map'); ok('list of chapters',p.locator('.line-map li').count()==len(X)); p.wait_for_timeout(300); p.screenshot(path=S+'story-list.png')
    for c in X:
        p.goto(U+'#/story/'+c['id']); p.wait_for_selector('.story')
        if c is X[1]: p.wait_for_timeout(300); p.screenshot(path=S+'story-read.png',full_page=True); p.click('#hd'); ok('text can be hidden',p.locator('.story').count()==0); p.click('#hd'); p.click('#en'); ok('English shows',c['en'][0] in p.inner_text('.story')); n=p.evaluate('__said.length'); own=[]; p.on('request',lambda r:'/voice/exam/' in r.url and own.append(r.url)); p.click('#play'); p.wait_for_timeout(400); ok('it is read aloud',len(own)>0 or p.evaluate('__said.length')>n)      # our own clip, or the device voice where one is missing
        J(p,'#nx')
        for q in c['quiz']: p.locator('.choice').get_by_text(q['ch'][0],exact=True).click(); p.click('#nx')
        ok(c['id']+' finished','2 of 2' in p.inner_text('#view'))
    ok('chapters saved',p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).zero).filter(k=>/^s\\d/.test(k)).length")==len(X))
    q=page(b,state(3)); q.goto(U+'#/today'); q.wait_for_selector('.home'); ok('not in the plan during the beginner course',L[0]['title'] not in q.inner_text('.home'))
    ok('no page errors',not p.errs+q.errs,(p.errs+q.errs)[:5])
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
