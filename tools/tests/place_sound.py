# The quiet sounds of the places (js/around.js): they come with the voice in a scene and a talk, they go when it ends, and they are never in a test, in "Like in the exam" or when switched off.
from common import *
bad=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'BAD ',n,x)
    if not c:bad.append(n)
SPY="(()=>{window.G=[];const o=AudioContext.prototype.createGain;AudioContext.prototype.createGain=function(){const g=o.call(this);G.push(g);return g}})()"
LOUD="Math.max(0,...G.map(g=>g.gain.value))"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,state(20),mock=False);p.add_init_script(SPY);p.goto(U)
    def go(h):p.evaluate('h=>{location.hash=h;window.__around=[]}',h);p.wait_for_timeout(1300)
    def heard(ms=6000):
        try:p.wait_for_function('window.__around?.length',timeout=ms);return p.evaluate('__around')
        except Exception:return []
    go('#/scene/s06');ok('silence before anybody speaks',not p.evaluate('__around.length'));p.click('#play');ok('the café',heard()==['talk']);p.wait_for_timeout(1500);v=p.evaluate(LOUD);ok('softly',.3<v<.6,v)
    go('#/today');p.wait_for_timeout(2500);ok('gone with the page',p.evaluate(LOUD)<.03,p.evaluate(LOUD))
    go('#/talk/r25');p.click('#go');ok('a talk in the park',heard()==['park'])
    go('#/talk/r23');p.click('#ex');p.wait_for_timeout(300);p.click('#go');ok('none in "Like in the exam"',heard(4000)==[])
    p.evaluate("()=>import('./js/store.js').then(m=>{m.state.settings.around=false})");go('#/scene/s08');p.click('#play');ok('none when switched off',heard(4000)==[])
    ok('no errors',not p.errs,p.errs[:2]);b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
