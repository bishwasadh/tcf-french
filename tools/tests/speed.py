"""The sound speed slider: on every screen with sound, changes every kind of sound, is remembered, and leaves the tests at exam speed.
Every other test also stops when a French sound plays on a screen without the slider (SLIDER in common.py)."""
from common import *
SPY="window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/^data:/.test(this.src)){window.__a=this;__p.push(['clip',+this.playbackRate.toFixed(2),this.preservesPitch,this.src])}return o.call(this)};const sp=speechSynthesis.speak;speechSynthesis.speak=function(u){if(!/^en/.test(u.lang||'')&&u.text.trim())__p.push(['voice',+(u.rate).toFixed(2),true,u.text]);return sp.call(speechSynthesis,u)}"
M=json.load(open(ROOT+'/data/mock-1.json')); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
full=state(99,path='some',stage2At='2026-12-01',placement={'date':'2026-12-20','listening':200,'reading':200,'writing':5,'speaking':5},settings={'theme':'auto','rate':.9,'newPerDay':10},
  missed={'bonjour':{'fr':'bonjour','en':'hello','n':1,'ok':0,'at':1}},mocks={'A1':{'mockId':M['id'],'date':'2026-12-24','listening':200,'lAns':[0]*39,'reading':300,'rAns':[0]*39,'sDone':True,'sRecs':[None]*3}})
# screen, steps to get to its sound, what makes the sound
GO=[('#/zero/z09','card','#hear'),('#/zero/z09','card','#slow'),('#/words','','#hear'),('#/wordlist/housing','','[data-word]'),('#/listening','','#play'),('#/speaking','','#hear'),('#/build/b01','#nx','#hear'),('#/scene/s01','','[data-l]'),('#/challenge','','[data-say]'),
 ('#/answer','','#hear'),('#/dictation','','#hear'),('#/pairs/first','','[data-s]'),('#/pairs/u','','[data-s]'),('#/missed','','#hear'),('#/word/maison','','#hear'),('#/word/maison','','[data-hear]'),('#/story/s01','','[data-l]'),('#/talk/r01','#go','[data-l]'),
 ('#/charts/alphabet','','.ctile'),('#/charts/vowels','','.ctile'),('#/charts/articles','','.crow'),('#/lesson/g01','#nx','[data-r]'),('#/drill/numbers','','#hear'),('#/drill/sounds','','#hear'),('#/repeat','','#hear'),('#/questions','','#hear'),('#/mockreview/A1/listening','','[data-play]'),('#/timed/s/1','','#hear')]
LOAD="!document.querySelector('.boot')&&document.querySelector('#view').children.length>0"
SET="v=>{const r=document.querySelector('[data-pace]');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}"
def opened(b,h,pre='',w=390,st=full,turn=0):
    p=page(b,st,w=w,ms=30); p.set_default_timeout(9000); p.add_init_script(SPY); p.emulate_media(reduced_motion='reduce'); p.goto(U+h); p.wait_for_function(LOAD); p.wait_for_timeout(350)
    if pre=='card': to_card(p)
    elif pre: p.click(pre)
    p.wait_for_timeout(250); return p
def job(kind):
    global bad; bad=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
        if isinstance(kind,int):
            for h,pre,btn in GO[kind::3]:
                p=opened(b,h,pre); one=[]
                box=p.locator('[data-pace]').first.bounding_box(); wide=p.evaluate('document.documentElement.scrollWidth-innerWidth')
                for v in (1,.6):
                    p.evaluate(SET,v); p.wait_for_timeout(120); p.evaluate("async()=>{(await import('./js/speech.js')).stop();await new Promise(r=>setTimeout(r,120));__p.length=0;document.querySelectorAll('[data-play].primary').forEach(b=>/Stop/.test(b.textContent)&&b.click())}")
                    p.evaluate("s=>[...document.querySelectorAll(s)].find(e=>!e.disabled&&e.getClientRects().length).click()",btn); p.wait_for_timeout(300); one.append({x[3]:x for x in p.evaluate('__p')[::-1]})
                same=[k for k in one[0] if k in one[1]] or [None]; a,c=(one[0].get(same[0]),one[1].get(same[0])); ok(f'{h} {btn}: 0.6 on the slider is heard',a and c and abs(c[1]-max(.5 if a[0]=='clip' else 0,a[1]*.6))<.02 and c[2],one)
                ok(f'{h}: slider fits, high enough for a thumb',box and box['height']>=44 and box['x']>=0 and box['x']+box['width']<=390 and box['width']>=110 and wide<=0,(box,wide)); ok(f'{h}: no errors',not p.errs,p.errs[:3]); p.context.close()
        if kind=='use':
            # dragged with a finger or the mouse, while a sound plays
            p=opened(b,'#/mockreview/A1/listening'); p.evaluate('scrollTo(0,1100)'); p.evaluate("()=>document.querySelector('[data-play=\"3\"]').click()"); p.wait_for_function('window.__a&&!__a.paused'); n=p.evaluate('__p.length'); x=p.locator('[data-pace]').bounding_box(); y=x['y']+24; at=lambda v:x['x']+27+(v-.5)/.8*(x['width']-54)
            ok('the slider stays on top of a long page',55<x['y']<80,x); p.screenshot(path=S+'speed-sticky.png'); p.mouse.move(at(1),y); p.mouse.down(); p.mouse.move(at(.7),y,steps=6); ok('a sound that is playing gets slower at once',abs(p.evaluate('__a.playbackRate')-.7)<.01 and p.evaluate('!__a.paused'),p.evaluate('__a.playbackRate')); p.mouse.up(); p.wait_for_timeout(150)
            ok('it does not start again',p.evaluate('__p.length')==n,p.evaluate('__p')); ok('the number moves with it',p.inner_text('.slide output')=='0.7×'); ok('kept',p.evaluate("JSON.parse(localStorage['tcf-french-state-v1']).settings.pace")==.7)
            p.goto(U+'#/words'); p.reload(); p.wait_for_function(LOAD); p.wait_for_selector('#hear'); ok('same speed on the next screen and after a restart',p.input_value('[data-pace]')=='0.7')
            p.evaluate('__p.length=0'); p.click('[data-step="-0.1"]'); p.wait_for_timeout(200); e=p.evaluate('__p'); ok('Slow makes one step and the word is said again',p.input_value('[data-pace]')=='0.6' and e and e[0][1]==.6,e)
            for _ in range(3): p.click('[data-step="-0.1"]')
            ok('it stops at 0.5',p.input_value('[data-pace]')=='0.5'); x=p.locator('[data-pace]').bounding_box(); p.mouse.click(x['x']+x['width']-10,x['y']+24); p.wait_for_timeout(100); ok('and at 1.3',p.input_value('[data-pace]')=='1.3',p.input_value('[data-pace]')); p.keyboard.press('Space'); ok('Space still turns the card afterwards',p.locator('[data-rate]').count()==4); ok('no errors',not p.errs,p.errs); p.context.close()
            # the phone's own voice cannot change in the middle: the line starts again, once
            p=opened(b,'#/zero/z09','card',st={**full,'settings':{**full['settings'],'teacher':'device'}}); r=p.evaluate("""async()=>{const s=await import('./js/speech.js');s.stop();await new Promise(r=>setTimeout(r,100));const y=speechSynthesis;let live=null;y.speak=u=>{live=u;__p.push(['voice',+u.rate.toFixed(2)])};y.cancel=()=>{const u=live;live=null;u?.onerror?.({})};__p.length=0;let done=0;s.speak('Bonjour',{rate:1}).then(x=>{done++;window.__r=x});await new Promise(r=>setTimeout(r,30));
              const R=document.querySelector('[data-pace]');R.value=.5;R.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,30));const mid=done;live.onend({});await new Promise(r=>setTimeout(r,30));return [__p.map(x=>x[1]),mid,done,window.__r]}"""); ok('device voice: the same line again at the new speed',r==[[1,.5],0,1,True],r); p.context.close()
            # the hello page of a new device
            p=page(b,None,ms=30); p.add_init_script("localStorage.removeItem('tcf-french-hello')"); p.add_init_script(SPY); p.goto(U); p.wait_for_selector('#hiHear'); p.evaluate(SET,.6); p.wait_for_timeout(250); e=p.evaluate('__p'); ok('hello page: slider says the first word',e and e[0][1]==.6 and not p.errs,(e,p.errs)); p.set_viewport_size({'width':390,'height':700}); p.wait_for_timeout(200); p.screenshot(path=S+'speed-hello.png'); p.context.close()
            # before anything was played: a sample word
            p=opened(b,'#/settings'); p.evaluate(SET,.8); p.wait_for_timeout(200); e=p.evaluate('__p'); ok('settings: you hear a sample',len(e)==1 and e[0][1]==.8,e); p.context.close()
            p=opened(b,'#/words'); p.evaluate("()=>document.querySelector('.speed').remove()"); p.click('#hear'); p.wait_for_timeout(200); ok('the tests notice a sound without a slider',any('NO SLIDER' in e for e in p.errs),p.errs); p.context.close()
            # a list that plays by itself goes on
            p=opened(b,'#/charts/alphabet'); p.click('#play'); p.wait_for_selector('.turn.on',timeout=9000); n=p.evaluate('__p.length'); p.evaluate(SET,.8); p.wait_for_timeout(150); ok('Play all goes on',p.evaluate('__p.length')==n and p.locator('#grid.playing').count()==1); p.wait_for_function('n=>__p.length>n',arg=n,timeout=9000); ok('with the new speed',p.evaluate('__p.at(-1)[1]')==.8); p.context.close()
            # the word sheet
            p=opened(b,'#/story/s01'); p.goto(U+'#/speaking'); p.wait_for_selector('.zword.tapfr'); p.wait_for_timeout(300); x=p.locator('.zword.tapfr').bounding_box(); p.mouse.click(x['x']+30,x['y']+20); p.wait_for_selector('.sheet'); p.evaluate('__p.length=0'); p.click('.sheet [data-step="-0.1"]'); p.wait_for_timeout(200); ok('word sheet: slider says the word again',len(p.evaluate('__p'))==1 and p.locator('.sheet').count()==1,p.evaluate('__p')); p.context.close()
            # the learner's own recordings
            p=opened(b,'#/questions'); p.evaluate(SET,.7); p.click('[data-rec]'); p.wait_for_timeout(2600); p.click('[data-stop]'); p.wait_for_selector('#rb audio'); p.evaluate("()=>document.querySelector('#rb audio').play()"); p.wait_for_timeout(200); ok('own recording follows the slider',abs(p.evaluate("document.querySelector('#rb audio').playbackRate")-.7)<.01); ok('no errors ',not p.errs,p.errs); p.context.close()
            # an older version kept a second speed for listening questions
            p=opened(b,'#/listening',st={**full,'settings':{'theme':'auto','rate':.7,'newPerDay':10}}); ok('old listening speed moves to the slider',p.input_value('[data-pace]')=='0.8' and p.locator('#rate').count()==0,p.input_value('[data-pace]')); p.click('#play'); p.wait_for_function('__p.length'); ok('and is used',abs(p.evaluate('__p[0][1]')-.8)<.01,p.evaluate('__p[0]')); p.context.close()
        if kind=='tests':
            slow={**full,'settings':{**full['settings'],'pace':.5}}
            p=opened(b,'#/quicktest',st=slow); p.click('#go'); p.wait_for_selector('#play'); p.wait_for_timeout(200); p.click('#play'); p.wait_for_timeout(500); e=p.evaluate('__p'); ok('short test: exam speed, no slider',e and e[0][1]==1 and p.locator('[data-pace]').count()==0,e); p.context.close()
            p=opened(b,'#/placement',st=slow); p.click('#go'); p.wait_for_selector('#play'); p.click('#play'); p.wait_for_timeout(500); e=p.evaluate('__p'); ok('starting test: its own speed, no slider',e and e[0][1]==.9 and p.locator('[data-pace]').count()==0,e); p.context.close()
            p=opened(b,'#/mockstart/A2/listening',st={**slow,'mocks':{'A2':{'mockId':M['id'],'date':'2026-12-25'}}}); p.click('#go'); p.wait_for_function("window.__p.length>0",timeout=9000); e=p.evaluate('__p'); ok('mock test: exam speed, no slider',e[0][1]==1 and p.locator('[data-pace]').count()==0,e); p.context.close()
            p=opened(b,'#/mockstart/A2/speaking',st={**slow,'mocks':{'A2':{'mockId':M['id'],'date':'2026-12-25'}}}); p.click('#go'); p.wait_for_selector('#hear'); p.click('#hear'); p.wait_for_timeout(300); e=p.evaluate('__p'); ok('mock speaking: exam speed, no slider',e and e[0][1]>.85 and p.locator('[data-pace]').count()==0,e); p.context.close()
            for w,h in ((360,640),(1280,800)):
                for r in ('#/zero/z09','#/feed','#/story/s01','#/tricky','#/wordlist/housing','#/scene/s01','#/mockreview/A1/listening'):
                    p=opened(b,r,'card' if 'zero' in r else '#go' if 'tricky' in r else '',w=w); p.set_viewport_size({'width':w,'height':h}); p.wait_for_timeout(200); x=p.locator('[data-pace]').first.bounding_box(); ok(f'{r} fits {w}',x['width']>=100 and x['x']+x['width']<=w and p.evaluate('document.documentElement.scrollWidth-innerWidth')<=0,x); p.screenshot(path=S+f'speed-{w}-{r.split("/")[1]}.png'); p.context.close()
        b.close()
    return bad
if __name__=='__main__':
    import concurrent.futures as cf
    with cf.ProcessPoolExecutor(5) as ex: bad=[x for r in ex.map(job,[0,1,2,'use','tests']) for x in r]
    print('PASS' if not bad else 'FAIL %s'%bad)
    raise SystemExit(bool(bad))
