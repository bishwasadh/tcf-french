"""Dealt cards, the light of a voice and the livelier Progress page, in a real browser (about a minute). Good result: PASS.
The cards can be tapped at once, the pause stops them in the air, nothing is left over, the last two stay, and with "Reduce Motion" everything is simply there."""
import datetime
from common import *
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
T=datetime.date.today(); day=lambda k:(T-datetime.timedelta(days=k)).isoformat()
CASES=json.load(open(ROOT+'/data/v2/cases.json'))['cases']
def board(p,c,nth=0):
    p.goto(U+f'#/case/{c["id"]}'); p.wait_for_selector('.dstage #cnext'); p.click('.dstage #cnext')
    for _ in range(9):
        if p.locator('.s-board').count(): return [s for s in c['steps'] if s['t']=='board']
        p.click('#cskip')
def rects(p): return p.evaluate("()=>[...document.querySelectorAll('.cpol')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y)]})")
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    E=[]
    # the Game
    p=page(b,state(3)); E.append(p); B=board(p,CASES[0]); p.wait_for_timeout(450); p.click('#cpause'); p.wait_for_timeout(120); a=rects(p); p.wait_for_timeout(700); ok('the pause stops the cards in the air',a==rects(p) and p.locator('.cpol .cardback').count()>0); p.click('#cplay'); p.wait_for_selector('.cbigc',timeout=4000); p.wait_for_timeout(700); p.locator('.cbigc').click(); p.wait_for_timeout(600)
    ok('a tap sends the clue to its place',p.locator('.cbigc').count()==0 and p.evaluate("()=>getComputedStyle(document.querySelector('.cclue')).opacity")=='1'); ok('no back of a card is left',p.locator('.cpol .cardback').count()==0)
    for n in B[0]['out']: p.click(f'[data-n="{n}"]')
    p.wait_for_timeout(2000); ok('four stay on the wall',p.locator('.cpol:visible').count()==4); p.click('#cnext')
    while not p.locator('.s-board').count(): p.click('#cskip')
    ok('only they are dealt again',p.locator('.cpol').count()==4); p.wait_for_timeout(4200)
    for n in B[1]['out']: p.click(f'[data-n="{n}"]')
    p.wait_for_timeout(2000); ok('the last two',p.locator('.cpol:visible').count()==2 and 'Two left' in p.inner_text('.cboard'))
    # every card with all its words can be read above the clue, on a small phone too
    COVER="()=>[Math.max(...[...document.querySelectorAll('.cpol')].map(e=>e.getBoundingClientRect().bottom)),document.querySelector('.cclue').getBoundingClientRect().top]"
    for w,h,k in ((375,667,2),(430,932,2),(390,780,2),(320,568,1),(320,568,2),(375,647,1)):
        q=page(b,state(3),w=w,h=h); E.append(q); board(q,CASES[k]); q.wait_for_timeout(4600); r=q.evaluate(COVER); ok(f'case {k+1}: the clue covers no card at {w}x{h}',r[0]<=r[1]+1,r); q.screenshot(path=S+f'board-{k+1}-{w}.png')
        if w==320:   # every wrong person can really be tapped there
            for n in [s for s in CASES[k]['steps'] if s['t']=='board'][0]['out']: q.click(f'[data-n="{n}"]',timeout=3000)
            ok(f'case {k+1}: both people can be tapped on the smallest phone',q.locator('.cpol.out').count()==2)
    c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block'); m=c.new_page(); m.errs=[]; m.on('pageerror',lambda e:m.errs.append(str(e))); m.add_init_script(MOCK%20); m.add_init_script("localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',%s)"%json.dumps(json.dumps(state(8)))); E.append(m)
    board(m,CASES[0]); m.wait_for_timeout(300); ok('Reduce Motion: all cards are there at once, nothing flies',m.locator('.cpol:visible').count()==6 and m.locator('.cardback,.cbigc').count()==0); m.goto(U+'#/words'); m.wait_for_selector('#hear'); m.wait_for_timeout(200); ok('Reduce Motion: the word card too',m.locator('.cardback').count()==0 and m.locator('.face').is_visible())
    # word cards: quick fingers
    p=page(b,state(8)); E.append(p); p.goto(U+'#/words'); p.wait_for_selector('#show,#got'); p.locator('#show,#got').first.click(); p.wait_for_timeout(1500); ok('the first card can be tapped while it is dealt, nothing is left over',p.locator('.cardback,.fx.ghost').count()==0 and p.locator('.zen,#show,#got').count()>0)
    for _ in range(12):
        x=p.locator('#got,#show,[data-rate="3"]'); x.first.click()
    p.wait_for_timeout(1000); ok('twelve quick taps leave nothing behind',p.locator('.cardback,.fx.ghost').count()==0); p.click('#hear'); p.wait_for_timeout(250); lit=p.locator('.vlight').count(); p.wait_for_timeout(2500); ok('the light comes with the voice and goes with it',lit==1 and p.locator('.vlight').count()==0,(lit,p.locator('.vlight').count()))
    # your own voice
    p=page(b,state(8)); E.append(p); p.goto(U+'#/challenge'); p.wait_for_selector('#go'); p.click('#go'); p.wait_for_timeout(1800); ok('the microphone is heard',p.inner_text('.micsay') in ('I hear you','Take your time'),p.locator('.micsay').all_inner_texts()); p.click('#st'); p.wait_for_timeout(300); ok('the light goes out',p.locator('.miclight,.micsay,.micring').count()==0)
    # Progress
    p=page(b,state(20,days={day(0):{'blocks':{},'counts':{'sec':600,'speaking':10,'reading':5}},day(4):{'blocks':{},'counts':{'sec':1560,'writing':9}},day(9):{'blocks':{},'counts':{'sec':300,'speaking':50}}},rounds={'answer-1':{'k':'answer','date':day(1),'at':1,'r':6,'of':10}})); E.append(p); p.goto(U+'#/progress'); p.wait_for_selector('.four'); p.wait_for_timeout(1800); t=p.locator('.four a').all_inner_texts(); f=lambda i:t[i].split()
    ok('four rings count the last seven days',[x[0] for x in map(f,range(4))]==['33%','25%','100%','50%'] and '60% right' in t[0].replace('\n',' '),t); ok('today first','10 min' in p.inner_text('.colsay')); B=p.locator('.cols'); B.scroll_into_view_if_needed(); p.wait_for_timeout(900); r=B.bounding_box(); p.mouse.click(r['x']+r['width']*9.5/14,r['y']+60); ok('a tap on a bar says the day','26 min' in p.inner_text('.colsay') and (T-datetime.timedelta(days=4)).strftime('%A') in p.inner_text('.colsay'),p.inner_text('.colsay'))
    n=page(b); E.append(n); n.goto(U+'#/progress'); n.wait_for_selector('.four'); n.wait_for_timeout(400); ok('with no progress: empty rings, still open',n.locator('.four a').count()==4 and n.locator('.four .arc').count()==0)
    ok('no page errors',not sum([x.errs for x in E],[]),sum([x.errs for x in E],[])[:4])
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
