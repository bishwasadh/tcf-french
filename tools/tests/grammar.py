"""Grammar lessons (js/grammar.js): plays every lesson, all right, plus one with mistakes. Good result: PASS.
Quicker in parts, at the same time: for n in 1 2 3 4; do python3 grammar.py $n/4 & done; wait"""
from common import *
import re
G=json.load(open(ROOT+'/data/v2/grammar.json'))['lessons'];N,OF=[int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '1/1').split('/')];KEY='tcf-french-state-v1';bad=[];BY={l['id']:l for l in G}
def need(ok,what):
    if not ok:bad.append(what);print('BAD',what)
def fits(p,w):
    o=p.evaluate("document.documentElement.scrollWidth-innerWidth");need(o<=0,f'{w} is {o}px too wide')
def play(p,l,wrong=0,shots=False,w=''):
    p.goto(U+'#/lesson/'+l['id']);p.wait_for_selector('.gwhy, .choice');n=0;first=0          # a lesson can start with questions from earlier ones
    for _ in range(40):
        if p.locator('.bigicon').count():return first
        fits(p,l['id']+w)
        if shots:p.screenshot(path=S+f"g_{l['id']}_{n}{w}.png",full_page=True)
        n+=1
        if p.locator('.choice').count():
            t=p.locator('h2.zq').text_content().replace('\xa0',' ');c=p.locator('.choice');T=[y.replace('\xa0',' ') for y in c.all_text_contents()];need(len(set(T))==3,l['id']+' choices '+str(T))
            back='From your earlier lessons' in p.locator('body').inner_text();q=next((q for g in ([l] if not back else G) for q in g['check'] if q['q']==t and set(q['ch'])==set(T)),None)
            if q:r=q['ch'][q['a']]
            else:
                try:p.wait_for_function("()=>document.querySelector('.zword')||__said.length",timeout=4000)
                except Exception:continue          # read in the middle of a page change: read the page again (a page that stays silent ends as 'never ends')
                fr=p.evaluate("()=>document.querySelector('.zword')?.textContent||__said.at(-1)[1]");r=next(e[1] for e in l['examples'] if e[0]==fr)
            if first<wrong and not back:first+=1;r=next(x for x in T if x!=r)
            c.nth(T.index(r)).click()
            need(p.locator('.choice.right').count()==1,l['id']+' no right answer shown')
            if shots:p.screenshot(path=S+f"g_{l['id']}_{n}b{w}.png")
            p.evaluate('__said.length=0');p.click('#next')
        elif p.locator('.tiles').count():
            en=p.locator('.askline').text_content();fr=next(e[0] for e in l['examples'] if e[1]==en)
            for x in re.sub(r'\s*[.!?]+\s*$','',fr).split():p.locator('.tiles button:not([disabled])').get_by_text(x,exact=True).first.click()
            p.click('#ck');need(p.locator('.fbar.good').count()==1,l['id']+' order: '+fr);p.click('#next')
        else:p.evaluate('__said.length=0');p.click('#nx')
    need(False,l['id']+' never ends')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');get=lambda p:json.loads(p.evaluate("localStorage['%s']"%KEY))
    quick=lambda x:(x.emulate_media(reduced_motion='reduce'),x)[1]
    p=quick(page(b,state(41,grammar={'g01':{'date':'2026-12-20','right':3,'of':3}},settings={'teacher':'device'}),ms=5));p.goto(U+'#/grammar');p.wait_for_selector('.now');p.screenshot(path=S+'g_list.png');fits(p,'list')
    need(p.locator('.zrow[href^="#/lesson/"]').count()==len(G),'list is not complete');need(p.locator('.thumb.ok').count()==1,'old progress lost')
    MINE=G[N-1::OF]
    for l in MINE:play(p,l,shots=l['id'] in('g63','g14','g87'))
    s=get(p)['grammar'];need(len(s)==len({'g01',*(l['id'] for l in MINE)}),'not all saved');need(all(v['right']==v['of'] for v in s.values()),'score: '+str([k for k,v in s.items() if v['right']!=v['of']]))
    if N>1:need(not p.errs,p.errs);b.close();print('PASS' if not bad else ('PROBLEMS',len(bad)));sys.exit(bool(bad))
    play(p,BY['g64'],wrong=1);g=get(p)['grammar']['g64'];need(g['right']==g['of']-1,'one mistake: '+str(g))
    p.goto(U+'#/lesson/g05');p.wait_for_selector('.gwhy');p.click('#nx');p.evaluate('__said.length=0');p.click('#play');p.wait_for_timeout(3200);n=p.evaluate('__said.length');need(2<=n<=3,f'play all said {n}');p.click('#play');p.wait_for_timeout(1700);need(p.evaluate('__said.length')==n,'stop does not stop')
    need(not p.errs,p.errs)
    q=page(b,state(['n01','z02','z03','z04','z01','z05','z06','z07','z08']+['z%02d'%k for k in range(9,20)],settings={'teacher':'device'}),w=320,h=600);q.goto(U+'#/zero');q.wait_for_selector('.line-map');need(q.locator('a[href="#/lesson/g63"]').count()==1,'not on the road');play(q,BY['g63'],shots=True,w='_small');q.screenshot(path=S+'g_end_small.png');q.goto(U+'#/today');q.wait_for_timeout(500);q.screenshot(path=S+'g_road.png');need(not q.errs,q.errs)
    r=page(b,state(41,settings={'theme':'light','teacher':'device'}));play(r,BY['g15'],shots=True,w='_light');need(not r.errs,r.errs);b.close()
print('PASS' if not bad else ('PROBLEMS',len(bad)))
raise SystemExit(bool(bad))
