"""Keep saying it: the sound comes again and again with a pause, and stops with a tap, elsewhere on the page and on the next screen. And the small pieces of a word."""
from common import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else '/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,state(46,settings={'teacher':'w','rate':.9}),ms=600,w=430,h=932)
    p.add_init_script("window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push(this.src.split('/').pop());return o.call(this)}")
    n=lambda:p.evaluate('__p.length+__said.length'); on=lambda:p.get_attribute('#loop','aria-pressed')=='true'
    p.goto(U+'#/word/pourboire'); p.wait_for_selector('#loop'); assert 'boire' in p.inner_text('.pieces'),p.inner_text('.pieces')
    p.screenshot(path=S+'loop1.png'); p.click('#loop'); p.wait_for_selector('#loop.gap'); assert 'Your turn' in p.inner_text('#loop'); p.screenshot(path=S+'loop2.png'); p.wait_for_function('__p.length+__said.length>=3')
    p.click('#slow'); assert on(); p.click('#loop'); assert not on() and 'Keep saying' in p.inner_text('#loop'); k=n(); p.wait_for_timeout(3500); assert n()==k,'goes on after the stop'; print('stop ok')
    p.click('#loop'); p.wait_for_selector('#loop.gap'); p.click('.pieces'); assert not on(); print('a tap elsewhere ok')
    p.click('#loop'); p.wait_for_selector('#loop.gap'); p.goto(U+'#/library'); k=n(); p.wait_for_timeout(3500); assert n()==k; print('next screen ok')
    # every repeat is the same clip, never the voice of the device: an iPhone keeps that one silent without a tap (owner, 2026-12-31)
    for h in ('#/word/bonjour','#/speaking','#/repeat/A1','#/zero/z06'):
        p.goto(U+h)
        while not p.locator('#loop').count(): p.locator('#nx,#next,[data-g]').first.click(); p.wait_for_timeout(200)
        p.wait_for_timeout(2500); p.evaluate('()=>{__p.length=0;__said.length=0}'); p.click('#loop'); p.wait_for_function('__p.length+__said.length>=3',timeout=30000); r=p.evaluate('[__p.slice(0,3),__said]'); p.click('#loop'); assert len(set(r[0]))==1 and len(r[0])==3 and not r[1],(h,r); print('the same clip every time',h)
    p.goto(U+'#/ask'); p.wait_for_timeout(500)
    p.goto(U+'#/sets/co20/1'); p.wait_for_selector('.mword'); p.wait_for_timeout(500); p.screenshot(path=S+'pieces1.png',full_page=True)
    assert not p.errs,p.errs; print('PASS'); b.close()
