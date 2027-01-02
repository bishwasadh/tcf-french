# What the finger holds (js/touch.js), with real touches in Chrome: throw a word card, let it fall back, scroll over it, pull the word panel down, and the unseen switch of the light tap.
# Needs the server on port 8000, about 20 seconds. Good result: PASS. It can't show whether an iPhone really taps: that needs a real one.
import json, time
from common import *
bad = []
def ok(name, x):
    print('ok ' if x else 'BAD', name)
    if not x: bad.append(name)
def phone(b, st, iphone=False):
    c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); p = c.new_page(); p.set_default_timeout(6000); p.errs = []
    p.on('pageerror', lambda e: p.errs.append(str(e))); p.add_init_script(MOCK % 20)
    p.add_init_script("localStorage.setItem('tcf-french-hello','1');if(!localStorage.getItem('tcf-french-state-v1'))localStorage.setItem('tcf-french-state-v1',%s)" % json.dumps(json.dumps(st)))
    if iphone: p.add_init_script("Object.defineProperty(navigator,'vibrate',{value:undefined});Object.defineProperty(HTMLInputElement.prototype,'switch',{value:false,writable:true,configurable:true})")
    p.cdp = c.new_cdp_session(p); return p
def drag(p, x, y, dx, dy, steps=8, ms=16, hold=0, look=None):
    t = lambda k, pts: p.cdp.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': pts}); t('touchStart', [{'x': x, 'y': y}])
    for i in range(1, steps + 1): t('touchMove', [{'x': x + dx * i / steps, 'y': y + dy * i / steps}]); time.sleep(ms / 1000)
    r = p.evaluate(look) if look else None
    if hold:
        time.sleep(hold); t('touchMove', [{'x': x + dx + .5, 'y': y + dy}])
    t('touchEnd', []); return r
cards = lambda p: p.evaluate("()=>JSON.parse(localStorage.getItem('tcf-french-state-v1')).cards||{}")
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome')
    p = phone(b, state(12)); p.goto(U + '#/words'); p.wait_for_selector('#show'); time.sleep(1.3)      # the first card is dealt
    word = lambda: p.evaluate("()=>document.querySelector('.flash .big')?.textContent"); mid = lambda: p.evaluate("()=>{const r=document.querySelector('.flash .face').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    ok('a pull to the side never leaves the app', p.evaluate("getComputedStyle(document.documentElement).overscrollBehaviorX") == 'none')      # otherwise Chrome goes back one page, now and then
    n = lambda: len(cards(p)); x, y = mid(); w = word(); drag(p, x, y, 200, 0); time.sleep(.3)
    ok('a closed card is not thrown', p.locator('#show').count() == 1 and n() == 0)
    p.click('#show'); p.wait_for_selector('.rate'); time.sleep(.7); x, y = mid()
    look = "()=>{const f=document.querySelector('.flash .face').getBoundingClientRect(),t=document.querySelector('.throw');return [f.x+f.width/2,t&&t.textContent,t&&+t.style.opacity]}"
    r = drag(p, x, y, 60, 0, hold=.2, look=look); ok('the card stays under the finger', abs(r[0] - x - 50) < 4 and r[1] == 'Good'); time.sleep(.5)
    ok('a short pull falls back', p.locator('.rate').count() == 1 and n() == 0 and abs(mid()[0] - x) < 1)
    drag(p, x, y, 170, 0, steps=12); drag(p, x, y, 0, 0, steps=1); time.sleep(.6); c = cards(p); good = list(c.values())
    ok('thrown to the right is Good', len(good) == 1 and good[0]['reps'] == 1 and p.locator('#show').count() == 1)
    p.click('#show'); p.wait_for_selector('.rate'); time.sleep(.7); x, y = mid()
    p.screenshot(path=S + 'touch-card.png'); r = drag(p, x, y, -100, 0, steps=4, ms=10, look=look); time.sleep(.6); ok('a quick flick to the left is Again', r[1] == 'Again' and n() == 2); p.click('#show'); time.sleep(.7); x, y = mid(); drag(p, x, y, 120, 0, steps=4, ms=10); time.sleep(.35)
    miss = p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).missed||{}).length"); ok('Again puts it into the words you miss', miss == 1)
    p.tap('#show'); time.sleep(.15); ok('the tap right after a throw counts', p.locator('.rate').count() == 1)
    time.sleep(.7); x, y = mid(); s0 = p.evaluate('scrollY'); drag(p, x, y, 0, -200); time.sleep(.6); s1 = p.evaluate('scrollY')
    ok('a finger that goes up scrolls, the card stays', n() == 3 and p.locator('.rate').count() == 1 and (s1 > s0 or p.evaluate('document.body.scrollHeight<=innerHeight+2')))
    p.evaluate('scrollTo(0,0)'); p.click('[data-rate="4"]'); time.sleep(.4); ok('the buttons still work', n() == 4); ok('nothing is left behind', p.locator('.throw,.fx.ghost').count() == 0)
    # the panel with a word's meaning
    p.evaluate("location.hash='#/story/'+'%s'" % json.load(open(ROOT + '/data/v2/stories.json'))['chapters'][0]['id']); time.sleep(.8)
    p.evaluate("()=>{const d=document.createElement('p');d.className='tapfr';d.lang='fr';d.id='T';d.textContent='bonjour maison';document.querySelector('#view').prepend(d);scrollTo(0,0)}")
    def panel(): p.tap('#T', position={'x': 20, 'y': 12}); p.wait_for_selector('.sheet'); time.sleep(.6); r = p.locator('.sheet').bounding_box(); return r['x'] + 60, r['y'] + 30, r
    panel(); ok('while it goes away it is no panel any more, and cannot be pressed', p.evaluate("()=>{document.querySelector('.sheet [data-x]').click();const b=document.querySelector('.sheetbye');return !document.querySelector('.sheet')&&(!b||b.inert&&!b.querySelector('[id]'))}")); time.sleep(.5)
    x, y, r = panel(); p.screenshot(path=S + 'touch-panel.png'); q = drag(p, x, y, 0, 50, hold=.2, look="()=>document.querySelector('.sheet').getBoundingClientRect().y"); time.sleep(.5)
    ok('the panel follows the finger', abs(q - r['y'] - 40) < 4); ok('a short pull goes back', p.locator('.sheet').count() == 1 and abs(p.locator('.sheet').bounding_box()['y'] - r['y']) < 1)
    q = drag(p, x, y, 0, -150, hold=.2, look="()=>document.querySelector('.sheet').getBoundingClientRect().y"); time.sleep(.5); ok('upwards it gives way only a little', 0 < r['y'] - q < 75 and p.locator('.sheet').count() == 1)
    drag(p, x, y, 0, 100, steps=4, ms=10); time.sleep(.6); ok('a quick pull down closes it', p.locator('.sheet,.sheetbye').count() == 0)
    x, y, r = panel(); s = p.locator('.sheet [data-save]').bounding_box(); drag(p, s['x'] + 40, s['y'] + 20, 0, 40, hold=.2); time.sleep(.5)
    ok('a pull that starts on a button does not press it', p.locator('.sheet').count() == 1 and p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).myWords||{}).length") == 0)
    p.tap('.sheet [data-save]'); time.sleep(.5); ok('a tap on it does', p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tcf-french-state-v1')).myWords||{}).length") == 1)
    ok('no light tap offered on Android', p.evaluate("()=>{location.hash='#/settings';return new Promise(r=>setTimeout(()=>r(!document.querySelector('#buzz')),500))}")); ok('no errors', not p.errs); print(p.errs)
    # a made-up iPhone: off at first, then every answer has its switch and is pressed exactly once
    for on in (False, True):
        p = phone(b, state(12, settings={'buzz': True} if on else {}), True); p.goto(U + '#/settings'); p.wait_for_selector('#buzz', state='attached'); ok(f'the switch in Settings says {"on" if on else "off"}', p.evaluate("document.querySelector('#buzz').value") == ('on' if on else 'off'))
        p.evaluate("location.hash='#/listening'"); time.sleep(.8)
        p.wait_for_selector('.choice'); ok('answers have a switch' if on else 'no switch when off', (p.locator('.choice .buzz').count() == p.locator('.choice').count()) if on else p.locator('.buzz').count() == 0)
        p.evaluate("()=>{window.__c=0;const c=document.querySelector('.choice');c.scrollIntoView({block:'center'});c.addEventListener('click',()=>__c++)}"); time.sleep(.3); p.locator('.choice').first.tap(force=True); time.sleep(.3); ok('one tap is one press', p.evaluate('__c') == 1); ok('no errors', not p.errs); print(p.errs)
    b.close()
print('PASS' if not bad else 'FAIL ' + ', '.join(bad))
raise SystemExit(bool(bad))
