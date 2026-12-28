"""The full mock test: strict clocks, hands-free listening, free order in reading, speaking phases with recording, NCLC results, review with sound, timed practice, merge of two devices."""
from common import *
import common
def page(*a,**k):
    p=common.page(*a,**k); p.route('**/exam-voices.json*',lambda r:r.fulfill(json={})); return p   # the device voice says which line it reads; the clips are tested in exam.py
import time
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
M=json.load(open(ROOT+'/data/mock-1.json')); PTS={'A1':3,'A2':9,'B1':15,'B2':21,'C1':26,'C2':33}
FAST="const N=Date.now.bind(Date);window.__skip=+(localStorage.getItem('__skip')||0);Date.now=()=>N()+__skip;window.jump=s=>{__skip+=s*1000;localStorage.setItem('__skip',__skip)};"
def go(b,h,st=None,**k):
    p=page(b,st or state(99),**k); p.add_init_script(FAST); p.dlg=[]; p.on('dialog',lambda d:(p.dlg.append(d.message),d.accept())); p.goto(U+h); p.wait_for_selector('#view :is(h2,.card)'); return p
S1=lambda p:p.evaluate("JSON.parse(localStorage.getItem('tcf-french-state-v1'))")
def start(p,sec):
    p.click('#newMock'); plain_mock(p); p.click(f'[data-sec={sec}]'); p.wait_for_selector('#go'); p.click('#go'); p.wait_for_selector('#timer')
def shot(p,n): p.wait_for_timeout(500); p.screenshot(path=S+n+'.png',full_page=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    p=go(b,'#/mock'); shot(p,'m1-hub')
    # reading: free order, answers can change, score and level
    p.click('#newMock'); shot(p,'m2-parts'); p.click('[data-sec=reading]'); p.wait_for_selector('#go'); shot(p,'m3-start'); p.click('#go'); p.wait_for_selector('.choice')
    ok('reading: clock starts at 60 minutes',p.inner_text('#timer').strip() in('60:00','59:59'),p.inner_text('#timer')); ok('no level shown in the test',p.locator('.chip').count()==0)
    R=M['reading']; want=0
    for k in range(20):
        a=R[k]['a'] if k%4 else (R[k]['a']+1)%4; want+=PTS[R[k]['lvl']] if k%4 else 0
        p.click(f'[data-ch="{a}"]'); p.click('#nx')
    shot(p,'m4-reading'); p.click('#all summary'); p.click('[data-go="0"]'); ok('reading: can go back, answer kept',p.locator('.choice.sel').count()==1); p.click(f'[data-ch="{R[0]["a"]}"]'); want+=PTS['A1']
    p.reload(); p.wait_for_selector('.choice'); ok('reading: goes on after closing the app',p.locator('.choice.sel').count()==1)
    p.evaluate('jump(3700)'); p.wait_for_url('**/mockreview/**'); p.wait_for_timeout(2200); st=S1(p); m=list(st['mocks'].values())[0]
    ok('reading: ends by itself, score right',m['reading']==want,(m['reading'],want)); ok('gauge shows the final score',p.inner_text('.gs')==str(want),p.inner_text('.gs')); ok('only answered mistakes in the notebook',len([x for x in st['mistakes']])==4,list(st['mistakes']))
    shot(p,'m5-reading-result'); ok('reading review: only the missed ones first',p.locator('.rv').count()==39-16,p.locator('.rv').count()); p.click('[data-all="1"]'); ok('reading review: all 39',p.locator('.rv').count()==39); ok('no errors',not p.errs,p.errs)
    # listening
    p=go(b,'#/mock',ms=60); start(p,'listening'); ok('listening: question hidden first',p.locator('.choice').count()==0); p.wait_for_selector('.choice',timeout=9000); it=M['listening'][0]
    ok('listening: starts by itself, every line read once',[x[1] for x in p.evaluate('__said') if x[1].strip()]==[l[1] for l in it['lines']],p.evaluate('__said')); ok('listening: no way to play again',p.locator('#play').count()==0); shot(p,'m6-listening')
    p.click(f'[data-ch="{it["a"]}"]'); p.evaluate('jump(31)'); p.wait_for_timeout(700); ok('listening: goes on after 30 seconds','Question 2' in p.inner_text('.examhead'),p.inner_text('.examhead')); shot(p,'m6b-get-ready')
    p.wait_for_selector('.choice',timeout=9000); p.click(f'[data-ch="{(M["listening"][1]["a"]+1)%4}"]'); p.click('#nx'); p.wait_for_timeout(100); p.reload(); p.wait_for_selector('#play'); ok('listening: after closing, waits for a tap',p.locator('.choice').count()==0); p.click('#play'); p.wait_for_selector('.choice',timeout=9000)
    p.click('#end'); p.wait_for_url('**/mockreview/**'); m=list(S1(p)['mocks'].values())[0]; ok('listening: selected answer counts',m['lAns'][:3]==[it['a'],(M['listening'][1]['a']+1)%4,None] and m['listening']==3,m)
    p.wait_for_selector('.rv'); ok('review: 38 missed',p.locator('.rv').count()==38); p.evaluate('__said.length=0'); p.click('[data-play="1"]'); p.wait_for_timeout(1500); ok('review: plays the clip again',p.evaluate('__said.map(x=>x[1])')==[l[1] for l in M['listening'][1]['lines']],p.evaluate('__said'))
    ok('review: button is ready again','again' in p.inner_text('[data-play="1"]')); p.click(f'[data-try="1.{M["listening"][1]["a"]}"]'); ok('review: right try opens the answer',p.locator('[data-card="1"] .choice.right').count()==1 and p.locator('[data-card="1"] .lines').count()==1); p.click('[data-words="2"]'); ok('review: words before the answer',p.locator('[data-card="2"] .lines').count()==1 and p.locator('[data-card="2"] .choice.right').count()==0)
    p.evaluate('__said.length=0'); p.click('#chain'); p.wait_for_timeout(4500); said=p.evaluate('__said.map(x=>x[1])'); ok('review: plays all the missed ones',M['listening'][2]['lines'][0][1] in said,said); p.click('#chain'); n=p.evaluate('__said.length'); p.wait_for_timeout(2200); ok('review: stop works',p.evaluate('__said.length')==n); shot(p,'m7-listening-review'); ok('no errors',not p.errs,p.errs)
    # writing
    p=go(b,'#/mock'); start(p,'writing'); p.fill('[data-t="0"]','Bonjour mon ami'); p.click('[data-ac="é"]'); ok('writing: accent key',p.input_value('[data-t="0"]').endswith('é'),p.input_value('[data-t="0"]')); shot(p,'m8-writing'); p.evaluate('jump(3601)'); p.wait_for_url('**/mockscore/**'); m=list(S1(p)['mocks'].values())[0]; ok('writing: handed in when time is up',m['wDone'] and m['wTexts'][0]=='Bonjour mon amié',m); ok('writing: no mark by the app',m.get('writing') is None); shot(p,'m9-writing-result')
    p.fill('#sc','8'); p.click('#sv'); p.wait_for_url('**/mockresult/**'); p.wait_for_timeout(2200); ok('mark becomes NCLC 6',p.inner_text('.gtxt b')=='6',p.inner_text('.gtxt b')); shot(p,'m10-levels'); ok('no errors',not p.errs,p.errs)
    # speaking
    p=go(b,'#/mock'); start(p,'speaking'); p.wait_for_selector('.reclive'); ok('speaking: 2 minutes for task 1',p.inner_text('#timer').strip() in('2:00','1:59')); p.click('#more'); shot(p,'m11-speaking'); p.wait_for_timeout(2300); p.evaluate('jump(121)'); p.wait_for_timeout(900); ok('speaking: then prepares task 2','prepare' in p.inner_text('.examhead') and p.locator('.reclive').count()==0,p.inner_text('.examhead'))
    p.click('#nx'); p.wait_for_selector('.reclive'); ok('speaking: 3:30 to ask',p.inner_text('#timer').strip() in('3:30','3:29'),p.inner_text('#timer')); p.wait_for_timeout(2300); p.click('#nx'); p.wait_for_selector('.reclive'); ok('speaking: 4:30 for task 3',p.inner_text('#timer').strip() in('4:30','4:29')); p.wait_for_timeout(2300); p.click('#nx'); p.wait_for_url('**/mockscore/**'); p.wait_for_timeout(500); ok('speaking: three recordings to hear',p.locator('audio').count()==3,p.locator('audio').count()); shot(p,'m12-speaking-result'); ok('no errors',not p.errs,p.errs)
    # whole test goes from part to part
    p=go(b,'#/mock'); p.click('#whole'); p.click('#go'); p.click('#end'); p.wait_for_url('**/mockstart/**/reading'); ok('whole test: next part follows',True)
    # timed practice
    p=go(b,'#/timed'); ok('timed: six tasks',p.locator('.zrow').count()==6); p.click('[href="#/timed/w/t1"]'); p.click('#ot'); p.click('#go'); p.fill('#txt','Salut Marie, je suis malade.'); p.reload(); p.wait_for_selector('#txt'); ok('timed writing: kept after closing','Marie' in p.input_value('#txt')); shot(p,'m13-timed-writing'); p.evaluate('jump(601)'); p.wait_for_selector('text=Time is up'); ok('timed writing: saved',S1(p)['writings'][-1]['words']==5,S1(p)['writings']); shot(p,'m14-timed-writing-after'); ok('no errors',not p.errs,p.errs)
    p=go(b,'#/timed/s/2'); p.click('#ot'); shot(p,'m15-timed-speaking'); p.click('#go'); p.wait_for_selector('text=prepare'); p.click('#nx'); p.wait_for_selector('.reclive'); p.wait_for_timeout(2300); p.click('#nx'); p.wait_for_selector('audio'); ok('timed speaking: recording to hear',p.locator('audio').count()==1); p.click('#again'); p.click('#go'); p.click('#quit'); p.wait_for_url('**/#/mock'); p.wait_for_timeout(200); ok('timed speaking: exam mode off',p.evaluate("document.body.dataset.mode")==''); ok('no errors',not p.errs,p.errs)
    # a test begun in the old version, and two devices
    old=state(99); old['mocks']={'A1':{'mockId':'mock-1','date':'2026-12-24'}}; old['mocks']['A1']['mockId']=M['id']; now=int(time.time()*1000); old['activeMock']={'aid':'A1','section':'listening','idx':3,'answers':[2,None,1],'start':now,'end':now+9e5,'played':True,'texts':['','','']}
    p=go(b,'#/today',old); p.wait_for_selector('.choice'); ok('old running test goes on','Question 4' in p.inner_text('.examhead'))
    r=p.evaluate("""async()=>{const {merge}=await import('./js/store.js');const a={updatedAt:1,mocks:{x:{listening:300,lAns:[1]}},activeMock:{aid:'x'}},b={updatedAt:2,mocks:{x:{reading:200,rAns:[2],wDone:true}},activeMock:null};const c=merge(a,b),d=merge(b,a);return [c.mocks.x,c.activeMock,d.activeMock]}""")
    ok('two devices: answers of both kept, running test stays',r==[{'reading':200,'rAns':[2],'wDone':True,'listening':300,'lAns':[1]},{'aid':'x'},None],r)
    for w,th in((360,'light'),(1280,'dark')):
        st=state(99,settings={'theme':th,'rate':.9,'newPerDay':10},mocks={'A1':{'mockId':M['id'],'date':'2026-12-24','listening':420,'lAns':[x['a'] for x in M['listening'][:28]],'reading':300,'rAns':[0]*39,'writing':8,'wDone':True,'wTexts':['a','b','c'],'speaking':11,'sDone':True}})
        p=go(b,'#/mockresult/A1',st,w=w); p.wait_for_timeout(2300); shot(p,f'm16-levels-{w}')
        for h in('mock','mockresult/A1','mockreview/A1/listening','mockscore/A1/writing','timed'):
            p.goto(U+'#/'+h); p.wait_for_timeout(400); ok(f'{h} fits {w}',p.evaluate('document.documentElement.scrollWidth<=innerWidth')); 
        p.goto(U+'#/mockreview/A1/listening'); p.wait_for_timeout(2300); p.screenshot(path=S+f'm17-review-{w}.png'); ok('no errors',not p.errs,p.errs)
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
