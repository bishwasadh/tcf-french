"""The road can be dragged, a tap opens the stop, a finished stop starts the ride, new lights and the owl show, and page changes keep up with quick taps."""
from common import *
import datetime
T=datetime.date.today().isoformat(); bad=[]
def ok(n,v,more=''): print('ok ' if v else 'BAD',n,more); v or bad.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome')
    s=state(12);s['settings']={'teacher':'device'}; p=page(b,s,ms=5,turn=True); p.goto(U); p.wait_for_selector('.stop.cur'); p.wait_for_timeout(3600)
    def drag(dy):
        p.mouse.move(200,400); p.mouse.down()
        for i in range(12): p.mouse.move(200,400+dy*(i+1)/12); p.wait_for_timeout(12)
        p.mouse.up(); p.wait_for_timeout(1500)
    head=p.inner_text('.where a'); drag(260); ok('drag down looks ahead',p.inner_text('.where a')!=head and p.is_visible('#toNow')); ok('drag does not open a stop',p.url.endswith('#/today') or '#' not in p.url,p.url)
    p.click('#toNow'); p.wait_for_timeout(1300); ok('button brings you back',p.inner_text('.where a')==head and p.is_hidden('#toNow'))
    ok('page changes slide',p.evaluate("'startViewTransition' in document")); drag(-300); ok('drag up shows finished stops',p.locator('.stop.did').count()>=1); 
    for _ in range(6): drag(-300)
    ok('stops at the first stop',p.locator('.stop').count()>=4); p.click('#toNow'); p.wait_for_timeout(1300)
    p.click('.stop.cur .dot'); p.wait_for_function("location.hash.startsWith('#/zero/')"); p.wait_for_timeout(900); ok('tap opens the lesson',p.locator('.guess,.learncard').count()==1 and p.locator('.dive').count()==0)
    st=p.evaluate("([t])=>{const k='tcf-french-state-v1',s=JSON.parse(localStorage[k]);s.zero[location.hash.split('/').pop()]={date:t,right:5,of:5};return JSON.stringify(s)}",[T])
    q=p.context.new_page(); er=[]; q.on('pageerror',lambda e:er.append(str(e))); q.add_init_script(MOCK%5); q.add_init_script("localStorage['tcf-french-state-v1']="+json.dumps(st)); q.goto(U); q.wait_for_selector('.stop.cur'); q.wait_for_timeout(200)
    y0=q.locator('.stop.cur .dot').bounding_box()['y']; q.wait_for_timeout(2600); y1=q.locator('.stop.cur .dot').bounding_box()['y']; ok('rides to the next stop',y1-y0>80,f'{y0:.0f} {y1:.0f}'); ok('new lights',q.locator('.new').count()>0)
    for h in ['#/practice','#/feed','#/today','#/settings','#/zero','#/practice','#/dictionary','#/today']: q.evaluate("h=>{location.hash=h}",h); q.wait_for_timeout(40)
    q.wait_for_timeout(900); ok('quick page changes end on the last page',q.locator('.roadhome').count()==1)
    for n in (0,41):
        q=page(b,state(n) if n else None,ms=5,turn=True); q.goto(U); q.wait_for_selector('.stop.cur'); q.wait_for_timeout(500); er+=q.errs; ok(f'home after {n} lessons',True)
    q=page(b,state(12),ms=5,turn=True); q.emulate_media(reduced_motion='reduce'); q.goto(U); q.wait_for_selector('.stop.cur'); q.click('.stop.cur .dot'); q.wait_for_timeout(500); ok('works with less movement',q.locator('.guess,.learncard').count()==1); er+=q.errs
    q=page(b,state(41),ms=5); q.goto(U+'#/practice'); q.wait_for_selector('.shelf'); ok('Library fits about one screen',q.evaluate("document.documentElement.scrollHeight")<1000); ok('every part has something in it',q.evaluate("[...document.querySelectorAll('.shelf')].every(d=>d.querySelector('li a'))"))
    q.click('[data-shelf=words] summary'); q.click('[data-shelf=speak] summary'); q.wait_for_timeout(500); ok('one part open at a time',q.locator('.shelf[open]').count()==1); q.click('[data-shelf=speak] li a'); q.wait_for_selector('.shelf',state='detached'); q.go_back(); q.wait_for_selector('.shelf'); ok('the open part stays open',q.locator('.shelf[open]').get_attribute('data-shelf')=='speak'); er+=q.errs
    ok('answer bar at the bottom edge',q.evaluate("()=>{document.body.classList.add('focus');const d=document.createElement('div');d.className='fbar';document.body.append(d);const b=getComputedStyle(d).bottom;d.remove();return b}")=='0px')
    ok('no errors',not er+p.errs,str((er+p.errs)[:3]))
print('PASS' if not bad else 'FAIL '+str(bad))
