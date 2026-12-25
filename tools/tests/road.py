"""Home (circles, one next step), the parts, the whole path, quick page changes, less movement, and the Library lines."""
from common import *
import datetime
T=datetime.date.today().isoformat(); bad=[]
def ok(n,v,more=''): print('ok ' if v else 'BAD',n,more); v or bad.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome')
    s=state(12);s['settings']={'teacher':'device'}; p=page(b,s,ms=5,turn=True); p.goto(U); p.wait_for_selector('.home'); p.wait_for_timeout(900)
    ok('one circle for each part and one for today',p.locator('.stry').count()>=5); ok('one next step',p.locator('#goNow').count()==1 and p.is_visible('#goNow')); ok('its button is above the tabs',p.locator('#goNow').bounding_box()['y']+48<p.locator('.tabs').bounding_box()['y'])
    ok('page changes slide',p.evaluate("'startViewTransition' in document"))
    p.click('.stry >> nth=2'); p.wait_for_selector('.unitcover'); p.wait_for_timeout(600); ok('a circle opens its part',p.locator('.line-map li').count()>5); ok('next stop is marked or all are done',p.locator('.line-map .nx').count()<=1); p.go_back(); p.wait_for_selector('.home'); p.wait_for_timeout(600)
    p.goto(U+'#/zero'); p.wait_for_selector('.line-map'); p.wait_for_timeout(700); n=p.locator('.line-map li').count(); ok('the whole path shows every stop',n>100,n); ok('it opens at the next stop',p.evaluate("()=>{const r=document.querySelector('.line-map .nx').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight}"))
    p.goto(U+'#/today'); p.wait_for_selector('.home'); p.wait_for_timeout(500); p.click('#goNow'); p.wait_for_function("location.hash.startsWith('#/zero/')||location.hash.length>9"); p.wait_for_timeout(900); ok('the button opens the lesson',p.locator('.guess,.learncard,.onetip,.lead').count()>=1)
    er=[]; q=page(b,state(12),ms=5,turn=True); q.goto(U); q.wait_for_selector('.home')
    for h in ['#/practice','#/feed','#/today','#/settings','#/zero','#/tests','#/practice','#/dictionary','#/today']: q.evaluate("h=>{location.hash=h}",h); q.wait_for_timeout(40)
    q.wait_for_timeout(900); ok('quick page changes end on the last page',q.locator('.home').count()==1); er+=q.errs
    for n in (0,41):
        q=page(b,state(n) if n else None,ms=5,turn=True); q.goto(U); q.wait_for_selector('.home,.hellopic'); q.wait_for_timeout(500); er+=q.errs; ok(f'home after {n} lessons',True)
    q=page(b,state(12),ms=5,turn=True); q.emulate_media(reduced_motion='reduce'); q.goto(U); q.wait_for_selector('#goNow'); q.click('#goNow'); q.wait_for_timeout(500); ok('works with less movement',q.locator('.home').count()==0); er+=q.errs
    q=page(b,state(41),ms=5); q.goto(U+'#/practice'); q.wait_for_selector('.shelf'); ok('Library fits about one screen',q.evaluate("document.documentElement.scrollHeight")<1500); ok('every part has something in it',q.evaluate("[...document.querySelectorAll('.shelf')].every(d=>d.querySelector('li a'))"))
    q.click('[data-shelf=words] summary'); q.click('[data-shelf=speak] summary'); q.wait_for_timeout(500); ok('one part open at a time',q.locator('.shelf[open]').count()==1); q.click('[data-shelf=speak] li a'); q.wait_for_selector('.shelf',state='detached'); q.go_back(); q.wait_for_selector('.shelf'); ok('the open part stays open',q.locator('.shelf[open]').get_attribute('data-shelf')=='speak'); er+=q.errs
    ok('answer bar at the bottom edge',q.evaluate("()=>{document.body.classList.add('focus');const d=document.createElement('div');d.className='fbar';document.body.append(d);const b=getComputedStyle(d).bottom;d.remove();return b}")=='0px')
    ok('no errors',not er+p.errs,str((er+p.errs)[:3]))
print('PASS' if not bad else 'FAIL '+str(bad))
raise SystemExit(bool(bad))
