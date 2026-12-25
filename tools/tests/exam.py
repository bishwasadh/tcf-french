"""Exam listening: each line plays its own clip, the question comes after the sound (mock, short test, placement), the device voice is the fallback."""
from common import *
SPY="window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push([new URL(this.src).pathname.split('/').pop(),+this.playbackRate.toFixed(2)]);return o.call(this)}"
V=json.load(open(ROOT+'/data/v2/voices.json')); W=[V['w']['files'][k] for k in ('bonjour','ami')]; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x); c or bad.append(n)
M=json.load(open(ROOT+'/data/mock-1.json')); P=json.load(open(ROOT+'/data/placement.json')); L=json.load(open(ROOT+'/data/listening-1.json'))['items']
two=next(x for x in L if len(x['lines'])==2)
# Known short clips stand in for the exam clips, so the test does not depend on how long the real ones are.
fake={x['id']:[W[i%2] for i in range(len(x['lines']))] for x in M['listening']+P['listening']+L}; fake[two['id']]=[W[0],None]
def go(b,h,st=None,mapped=True):
    p=page(b,st,ms=300); p.add_init_script(SPY); p.on('dialog',lambda d:d.accept())
    p.route('**/exam-voices.json*',lambda r:r.fulfill(json={'dir':'data/voice/w/','items':fake if mapped else {}}))
    p.goto(U+h); return p
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    start=lambda p:(p.click('#newMock'),plain_mock(p),p.click('[data-sec=listening]'),p.click('#go'),p.wait_for_selector('#now'))
    p=go(b,'#/mock',state(99)); start(p); it=M['listening'][0]; clips=lambda:[x for x in p.evaluate('__p') if x[0].endswith('.mp3')]
    ok('mock: question hidden before the sound',p.locator('.choice').count()==0 and not p.get_by_text(it['q'],exact=True).is_visible()); p.screenshot(path=S+'exam-before.png')
    p.wait_for_selector('.choice',timeout=15000); n=len(it['lines']); ok('mock: starts by itself, one clip per line at normal speed',clips()==[[W[i%2],1] for i in range(n)],clips())
    ok('mock: device voice not used',not [x for x in p.evaluate('__said') if x[1].strip()]); ok('mock: only once',p.locator('#play').count()==0); p.screenshot(path=S+'exam-after.png')
    p.click('[data-ch="0"]'); p.click('#nx'); ok('mock: next question hidden again',p.locator('.choice').count()==0)
    p.wait_for_selector('#now.on'); p.reload(); p.wait_for_selector('.choice'); ok('mock: closed during the sound, question shows, no second play',p.locator('#play').count()==0)
    ok('no page errors',not p.errs,p.errs)
    p=go(b,'#/mock',state(99),False); start(p); p.wait_for_selector('.choice',timeout=20000)
    ok('no clips: device voice reads every line',[x[1] for x in p.evaluate('__said') if x[1].strip()]==[l[1] for l in it['lines']],p.evaluate('__said'))
    p=go(b,'#/quicktest',state(99)); p.click('#go'); vis=lambda s:p.locator(s).first.is_visible(); ok('short test: hidden before',not p.locator('.choice').first.is_visible())
    p.click('#play'); p.wait_for_selector('.choice',timeout=20000); ok('short test: shown after',p.locator('.choice').first.is_visible()); ok('no page errors, short test',not p.errs,p.errs)
    p=go(b,'#/placement'); p.wait_for_timeout(500)
    if p.locator('#play').count()==0: p.locator('#view button.primary, main button.primary').first.click()
    p.wait_for_selector('#play'); ok('placement: hidden before',p.locator('.choice').count()==0); p.click('#play'); p.wait_for_selector('.choice',timeout=20000)
    p.click('[data-ch="1"]'); p.click('#play'); p.wait_for_timeout(100); ok('placement: can play again, answer kept',p.locator('.choice.sel').count()==1); p.wait_for_function("!document.querySelector('#play').disabled"); p.click('#nx'); p.wait_for_timeout(200); ok('placement: goes on',p.locator('.choice').count()==0); ok('no page errors, placement',not p.errs,p.errs)
    r=p.evaluate("""async id=>{const s=await import('./js/speech.js');const {C}=await import('./js/content.js');const it=C.byId[id];const a=__p.length,d=__said.length;const x=await s.playLines(it,0,1,{rate:.8});
      const out=[x,__p.slice(a),__said.length-d];const q=s.playLines(it,0,1,{rate:1});await new Promise(r=>setTimeout(r,50));s.stop();return [...out,await q]}""",two['id'])
    ok('one missing clip: only that line uses the device voice; slower speed; stop works',r==[True,[[W[0],.8]],1,False],r)
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
