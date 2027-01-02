"""Short practice (js/practice.js): plays every new screen, at a few progress stages, and checks that old progress survives."""
from common import *
Z=json.load(open(ROOT+'/data/v2/zero.json'))['lessons'];F=json.load(open(ROOT+'/data/v2/first-texts.json'))['texts']
KEY='tcf-french-state-v1';get=lambda p:json.loads(p.evaluate("localStorage['%s']"%KEY))
def go(p,r):p.goto(U+'#/today');p.wait_for_selector('.home,.now,.lead');p.goto(U+'#/'+r);p.wait_for_timeout(150)
bad=[]
def check(name,ok,info=''):print(('ok  ' if ok else 'BAD ')+name,info if not ok else '');ok or bad.append(name)
def width(p,name):
    o=p.evaluate("document.documentElement.scrollWidth-innerWidth");check(name+' fits the screen',o<=0,o)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    done=[l['id'] for l in Z]
    old=state(46,cards={'z01-1':{'due':'2027-01-20T00:00:00.000Z','stability':9,'difficulty':5,'elapsed_days':1,'scheduled_days':9,'reps':3,'lapses':0,'state':2,'last_review':'2026-12-20T00:00:00.000Z','learning_steps':0}},
        build={'b01':{'date':'2026-12-20','right':5,'of':6},'b07':{'date':'2026-12-20','right':5,'of':6}},scenes={'s01':{'date':'2026-12-20','right':2,'of':2}},writings=[{'id':'w1','date':'2026-12-20','task':'t1','prompt':'t1-1','text':'Bonjour','words':1}],createdAt='2026-12-01',settings={'theme':'auto','rate':.9,'newPerDay':10,'teacher':'device'})
    # 1. old saved progress opens unchanged
    p=page(b,old,ms=5);p.goto(U);p.wait_for_selector('.home');p.evaluate("()=>{location.hash='#/practice'}");p.wait_for_timeout(200)
    s=get(p) ;check('old progress kept',len(s['zero'])==46 and s['build']['b01']['right']==5 and s['writings'][0]['id']=='w1' and 'z01-1' in s['cards'])
    # 2. listen and answer: wrong once, then right
    go(p,'answer');n=0;wrong=None
    for _ in range(30):
        if p.locator('.bigicon').count():break
        c=p.locator('.choice');check('  4 different choices',c.count()>=3 and len(set(c.all_inner_texts()))==c.count(),c.all_inner_texts()) if not n else None
        said=p.evaluate("__said.at(-1)[1]");c.nth(0).click();n+=1
        if p.locator('.fbar.badf').count() and not wrong:wrong=said
        check('  right answer shown',p.locator('.choice.right').count()==1) if n==1 else None
        p.click('#next')
    s=get(p);r=[x for x in s['rounds'].values() if x['k']=='answer'];check('answer round saved',len(r)==1 and r[0]['of']==8,r);check('missed word listed',not wrong or len(s['missed'])>0,wrong);check('counts for today',list(s['days'].values())[-1]['counts'].get('prac')==1)
    p.screenshot(path=S+'p_answer_end.png')
    # 3. dictation: first wrong, the rest right; missing accents are fine
    for mode in('words','sentences'):
        go(p,'dictation/'+mode);k=0
        for _ in range(20):
            if p.locator('.bigicon').count():break
            t=p.evaluate("__said.at(-1)[1]");import unicodedata
            plain=''.join(ch for ch in unicodedata.normalize('NFD',t) if not unicodedata.combining(ch))
            p.fill('#ty','zzz' if not k else plain)
            if not k:p.click('#hb');check('  hint shown',p.locator('#hint p').count()==1)
            p.click('#ck');ok=p.locator('.fbar.good').count();check('  dictation '+t,bool(ok)==bool(k),t) if bool(ok)!=bool(k) else None
            if k==1:p.screenshot(path=S+'p_dict.png')
            k+=1;p.click('#next')
        check('dictation '+mode+' ends',p.locator('.bigicon').count()==1,k)
    # 4. every sound pair group
    go(p,'pairs');ids=p.evaluate("[...document.querySelectorAll('a.zrow[href^=\"#/pairs/\"]')].map(a=>a.getAttribute('href').slice(2))");check('9 pair groups',len(ids)==9,ids);p.screenshot(path=S+'p_pairs.png',full_page=True)
    for g in ids:
        go(p,g);width(p,g)if g.endswith('end') else None
        if g.endswith('anon'):p.screenshot(path=S+'p_pair_compare.png')
        while p.locator('[data-s]').count():p.click('#nx');p.wait_for_timeout(20)
        for k in range(20):
            if p.locator('.bigicon').count():break
            p.locator('[data-c]').nth(0).click()
            if k==0 and g.endswith('anon'):p.screenshot(path=S+'p_pair_quiz.png')
            p.click('#next')
        if not p.locator('.bigicon').count():check(g+' ends',False)
    s=get(p);check('pair scores saved per group',len({x.get('g') for x in s['rounds'].values() if x['k']=='pairs'})==9)
    # 5. words you miss: known on two different days, then gone
    n0=len([m for m in s['missed'].values() if not m['done']]);go(p,'missed');fr=p.locator('.zword').inner_text();p.click('#sh');p.screenshot(path=S+'p_missed.png');p.click('#yes');s=get(p);m=next(x for x in s['missed'].values() if x['ok']);check('known once, still on the list',not m['done'] and n0>0)
    p.evaluate("k=>{const s=JSON.parse(localStorage[k]);for(const m of Object.values(s.missed)){m.okDay='2026-01-01';m.ok=1}localStorage[k]=JSON.stringify(s)}",KEY);p.reload();go(p,'missed');p.click('#sh');p.click('#yes');check('gone after two days',any(x['done'] for x in get(p)['missed'].values()))
    # 6. first texts, all of them
    for t in F:
        go(p,'firsttext/'+t['id']);p.locator('[data-ins]').first.click();p.locator('[data-ins]').nth(1).click();v=p.input_value('#txt');check('  sentence inserted',t['use'][0][0] in v and t['use'][1][0] in v,v)
        p.fill('#txt',t['model'])
        if t['id']=='f2':p.screenshot(path=S+'p_text.png',full_page=True)
        w=len(t['model'].replace(' !','').replace(' ?','').split());check(f"  {t['id']} example is long enough ({w} of {t['min']})",w>=t['min'])
        p.click('#save');check('  saved',p.locator('text=Your text is saved').count()==1)
        if t['id']=='f2':p.screenshot(path=S+'p_text2.png',full_page=True)
    s=get(p);check('texts saved, old one kept',len(s['writings'])==8 and s['writings'][0]['id']=='w1')
    # 7. repeat, questions with recording, writing topic
    go(p,'repeat');p.screenshot(path=S+'p_repeat.png',full_page=True);p.click('#sRec');p.wait_for_timeout(1200);p.click('#sRec');p.wait_for_selector('#sBoth');p.click('#nx');check('repeat counted',list(get(p)['days'].values())[-1]['counts'].get('speaking')==1)
    check('no % score',p.locator('.sim').count()==0)
    go(p,'questions');p.screenshot(path=S+'p_quest.png',full_page=True);p.click('[data-rec]');p.wait_for_timeout(2600);p.click('[data-stop]');p.wait_for_selector('#rb audio');check('answer recorded',True);p.click('#nx');go(p,'questions/'+'x'+'/task3');check('task 3 has a topic list',p.locator('#tp').count()==1);go(p,'record');p.wait_for_timeout(200);check('weekly list has only weekly ones',p.locator('audio').count()==0)
    go(p,'writing/t1');p.click('#topics');p.wait_for_selector('.rows a[href="#/writing/t1/t1-4"]');p.click('.rows a[href="#/writing/t1/t1-4"]');p.wait_for_timeout(150);check('writing topic changes',p.url.endswith('/t1/t1-4'),p.url)
    go(p,'speaking');check('speaking phrases open',p.locator('#sp').count()==1)
    # 8. short timed test: finish, resume after reload, time runs out
    go(p,'quicktest');p.screenshot(path=S+'p_test0.png');p.click('#go');p.wait_for_selector('#timer');check('question hidden before the sound',not p.locator('[data-c]').first.is_visible());p.click('#play');p.locator('[data-c]').nth(1).click();p.click('#nx');p.click('#play');check('plays once',p.locator('#play').is_disabled());p.screenshot(path=S+'p_test1.png')
    p.reload();p.wait_for_selector('#timer');check('test goes on after a reload',p.locator('#title').inner_text()=='Question 2 of 12' and p.locator('#play').is_disabled())
    for _ in range(11):
        if p.locator('#play').count() and p.locator('#play').is_enabled():p.click('#play')
        p.locator('[data-c]').nth(0).click();p.click('#nx')
    check('test result',p.locator('text=Look at the answers').count()==1);p.screenshot(path=S+'p_test2.png')
    go(p,'quicktest');p.click('#go');p.evaluate("()=>{const r=JSON.parse(localStorage['quicktest-run']);r.end=Date.now()+3000;localStorage['quicktest-run']=JSON.stringify(r)}");p.reload();p.wait_for_selector('text=Look at the answers',timeout=9000);check('time runs out',True)
    go(p,'quicktest');p.click('#go');p.evaluate("()=>{const r=JSON.parse(localStorage['quicktest-run']);r.end=Date.now()-60000;r.ans=[0,1,2];localStorage['quicktest-run']=JSON.stringify(r)}");p.reload();p.wait_for_selector('text=Look at the answers',timeout=9000);check('time ran out while the app was closed: the answers count',p.evaluate("()=>!localStorage['quicktest-run']"))
    check('all three tests saved',len([x for x in get(p)['rounds'].values() if x['k']=='test'])==3)
    go(p,'mock');p.click('#newMock');p.on('dialog',lambda d:d.accept());p.click('[data-sec=speaking]');p.click('#go');p.wait_for_selector('.reclive');check('mock speaking records',True);p.click('#end')
    go(p,'progress');p.screenshot(path=S+'p_progress.png',full_page=True);width(p,'progress');go(p,'practice');p.screenshot(path=S+'p_practice41.png',full_page=True)
    check('no errors',not p.errs,p.errs[:5])
    # 9. two devices: nothing gets lost
    r=p.evaluate("""async()=>{const {merge}=await import('./js/store.js');const a={v:1,updatedAt:5,missed:{x:{fr:'x',done:true,at:9}},rounds:{a:{k:'answer',at:1}},zero:{z01:{date:'2026-12-20'}}},b={v:1,updatedAt:9,missed:{x:{fr:'x',done:false,at:2},y:{fr:'y',at:1}},rounds:{b:{k:'test',at:2}},zero:{z02:{date:'2026-12-20'}}};
      const o=merge(structuredClone(a),b),q=merge({v:1,updatedAt:1,zero:{z01:{date:'2026-12-20'}}},{v:1,updatedAt:2});return [o.missed.x.done,Object.keys(o.missed).length,Object.keys(o.rounds).length,Object.keys(o.zero).length,!!q.zero.z01]}""");check('merge',r==[True,2,2,2,True],r)
    # 10. stages: brand new, after lesson 1, after 5, full plan; light and dark, small and large
    for name,st in[('new',state(0)),('l1',state(1)),('l5',state(5)),('l20',state(20)),('full',{'v':1,'path':'some'})]:
        for w,dark in((360,False),(1280,True)):
            q=page(b,st,w=w,dark=dark,ms=5);q.goto(U);q.wait_for_selector('.home')
            for r in 'today practice answer dictation pairs pairs/first missed firsttext repeat questions quicktest progress'.split():
                go(q,r);o=q.evaluate("[document.documentElement.scrollWidth-innerWidth,document.querySelector('#view').textContent.trim().length,(document.body.innerText.match(/[\\u{1F300}-\\u{1FAFF}\\u{2300}-\\u{23FF}\\u{26A0}]|undefined|NaN|lesson 0/gu)||[]).join(' ')]")
                if o[0]>0 or o[1]<20 or o[2] or q.errs:check(f'{name} {w} {r}',False,[o,q.errs[:2]]);q.errs.clear()
                if (w==360 and r in('today','practice','progress')) or r=='pairs/first':q.screenshot(path=S+f'q_{name}_{w}_{r.replace("/","-")}.png',full_page=True)
            q.context.close()
    print('stages done')
    # Three stops on the road make a full day: home, progress and the flame must agree.
    T=p.evaluate("(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()");st=state(14)
    st['build']={'b01':{'date':T,'right':5,'of':5}};st['scenes']={k:{'date':T,'right':2,'of':2} for k in('s01','s02')};st['days']={T:{'blocks':{},'counts':{'build':1,'scenes':2}}}
    p=page(b,st);p.goto(U);p.wait_for_selector('.home');p.wait_for_timeout(200);check('three stops give the flame','1' in p.locator('#streak').inner_text(),p.locator('#streak').inner_text())
    st['scenes'].pop('s02');p=page(b,st);p.goto(U);p.wait_for_selector('.home');p.wait_for_timeout(200);check('two stops do not',p.locator('#streak').inner_text()=='',p.locator('#streak').inner_text())
    # After an answer the bar at the bottom must not hide the right one.
    p=page(b,state(46));p.goto(U+'#/reading');p.wait_for_selector('[data-ch]');p.locator('[data-ch="0"]').click();p.click('#check');p.wait_for_timeout(600)
    check('right answer is above the bar',p.evaluate("()=>document.querySelector('.choice.right').getBoundingClientRect().bottom<document.querySelector('.fbar').getBoundingClientRect().top"))
print('BAD '+str(len(bad)) if bad else 'PASS'); raise SystemExit(bool(bad))
