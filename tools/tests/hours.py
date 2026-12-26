"""Exam words as new cards after the beginner course, and the study clock on Progress."""
from common import *
X=json.load(open(ROOT+'/data/v2/exam-words.json')); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
SEC="()=>Object.values(JSON.parse(localStorage.getItem('tcf-french-state-v1')).days||{}).reduce((a,d)=>a+(d.counts.sec||0),0)"
DUE={'due':'2099-01-01T00:00:00.000Z','stability':9,'difficulty':5,'elapsed_days':0,'scheduled_days':9,'reps':3,'lapses':0,'state':2,'last_review':'2026-12-20T00:00:00.000Z'}
def ids(p): return p.evaluate("async()=>{const {C}=await import('./js/content.js');return C.words.map(w=>[w.id,w.pack,w.fr])}")
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(99),ms=2); p.goto(U+'#/words'); p.wait_for_selector('#hear'); W=ids(p)
    ok('all exam words are cards',sum(w[1].startswith('exam') for w in W)==len(X['words'])); ok('no French word twice',len({w[2] for w in W})==len(W),[w for w in W if [v[2] for v in W].count(w[2])>1][:5]); ok('other cards come first','Exam words' not in p.inner_text('#view'))
    old={w[0]:DUE for w in W if not w[1].startswith('exam')}
    q=page(b,state(99,cards=old),ms=2); q.goto(U+'#/words'); q.wait_for_selector('#hear'); ok('then the exam words','Exam words 1' in q.inner_text('#view') and X['words'][0]['fr'] in q.inner_text('#view'),q.inner_text('#view')); ok('shown first, with meaning and example',X['words'][0]['exEn'] in q.inner_text('#view') and q.locator('#got').count()==1); q.wait_for_timeout(300); q.screenshot(path=S+'exam-word.png')
    while q.locator('#got').count(): q.click('#got')
    q.click('#show'); q.click('[data-rate="3"]'); ok('and the answer is saved',X['words'][0]['id'] in q.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).cards)"))
    z=page(b,state(8),ms=2); z.goto(U+'#/words'); z.wait_for_selector('#hear'); z.wait_for_timeout(100); ok('not during the beginner course','Exam words' not in z.inner_text('#view'))
    # The clock: counts while you use the app, stops two minutes after the last touch.
    c=page(b,state(99),ms=2); c.clock.install(); c.goto(U+'#/settings'); c.wait_for_selector('#view h2, #view h3'); c.mouse.click(5,5); c.clock.run_for(60000); a=c.evaluate(SEC); ok('one minute is counted',50<=a<=70,a)
    c.clock.run_for(600000); a=c.evaluate(SEC); ok('stops when nothing happens',100<=a<=140,a); c.mouse.click(5,5); c.clock.run_for(60000); a2=c.evaluate(SEC); ok('goes on after a touch',a2-a>=50,(a,a2))
    c.evaluate("()=>{const k='tcf-french-state-v1',s=JSON.parse(localStorage[k]);s.zero.other={date:'2026-12-24',right:1,of:1};localStorage[k]=JSON.stringify(s)}"); c.clock.run_for(60000)
    ok('never writes over another page',c.evaluate("()=>!!JSON.parse(localStorage['tcf-french-state-v1']).zero.other"))
    days={f'2026-11-{d:02d}':{'blocks':{},'counts':{'sec':3600}} for d in range(1,29)}
    h=page(b,state(99,days=days,createdAt='2026-11-01'),ms=2); h.goto(U+'#/progress'); h.wait_for_selector('.hours'); h.click('.hours summary'); h.wait_for_timeout(400); t=h.inner_text('.hours').replace('\xa0',' '); ok('hours shown','28 h' in t and '500 to 600' in t and 'more month' in t,t); h.locator('.hours').scroll_into_view_if_needed(); h.wait_for_timeout(300); h.screenshot(path=S+'hours.png')
    days={__import__('datetime').date.today().isoformat():{'blocks':{},'counts':{'sec':600}}}
    n=page(b,state(99,days=days),ms=2); n.goto(U+'#/progress'); n.wait_for_selector('.hours'); ok('time alone is not practice',n.locator('.week .some').count()==0 and '10 min' in n.inner_text('.hours')); ok('no page errors',not (p.errs+q.errs+c.errs+h.errs+n.errs),(p.errs+q.errs+c.errs+h.errs+n.errs)[:3])
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
