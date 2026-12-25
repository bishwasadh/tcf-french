"""Two-way talks: own questions are understood, help works, the app asks back, the result is kept."""
from common import *
T=json.load(open(ROOT+'/data/v2/talks.json'))['talks']; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(99),ms=2); p.emulate_media(reduced_motion='reduce')
    p.goto(U+'#/talk'); p.wait_for_selector('.zrow'); ok('list',p.locator('a.zrow').count()==len(T)); p.screenshot(path=S+'talk-list.png')
    def ask(q): p.fill('#say',q); p.click('#send'); p.wait_for_timeout(60)
    got=lambda: p.locator('.finds .got').count()
    for t in T:
        p.goto(U+'#/talk/'+t['id']); p.click('#go'); p.wait_for_selector('#say')
        if t is T[0]:
            ask('blabla xyz'); ok('does not understand nonsense',got()==0 and t['lines'][10][1] in p.inner_text('#log')); ask("C'est combien par mois ?"); ok('own words are understood',got()==1 and t['goals'][0]['a'] in p.inner_text('#log')); 
            ask('Pouvez-vous répéter ?'); ok('says it again',p.inner_text('#log').count(t['goals'][0]['a'])==2 and got()==1); p.click('#hp'); p.wait_for_timeout(200); p.wait_for_timeout(300); p.screenshot(path=S+'talk.png'); p.click('#uq'); p.wait_for_timeout(60); ok('help asks for you',got()==2)
        for g in t['goals'][(2 if t is T[0] else 0):]: ask(g['q'])
        p.wait_for_selector('#skip'); ok(t['id']+' asks back',t['ask'][0][0] in p.inner_text('#log').replace('\xa0',' ').replace('\u202f',' ')); ask('Nous sommes deux.'); p.click('#skip'); p.click('#fin'); p.wait_for_selector('.ends')
        ok(t['id']+' result',('5 with your own questions, 1 with help' if t is T[0] else 'All with your own') in p.inner_text('#view'),p.inner_text('#view')[:200])
    p.screenshot(path=S+'talk-end.png'); p.goto(U+'#/talk'); p.wait_for_selector('.zrow'); ok('kept',p.locator('.thumb.ok').count()==len(T)); ok('no page errors',not p.errs,p.errs[:4])
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
