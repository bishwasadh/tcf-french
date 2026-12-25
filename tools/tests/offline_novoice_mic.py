from common import *
import time
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    n=page(b,state(20),mock=False);n.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(){},addEventListener(){}}});window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push(this.src);return o.call(this)}")
    n.goto(U+'#/build/b01');n.wait_for_selector('#nx');n.click('#nx');n.wait_for_timeout(300);n.click('#hear');n.wait_for_timeout(300);print('clips',n.evaluate('__p.length'),n.errs)
    # offline
    c=b.new_context(viewport={'width':390,'height':844});p=c.new_page();p.add_init_script(MOCK%5);p.goto(U);p.wait_for_function("navigator.serviceWorker.controller",timeout=60000);p.wait_for_timeout(1500);c.set_offline(True);p.goto(U+'#/feed');p.reload();p.wait_for_selector('.fcard',timeout=15000);p.wait_for_timeout(300);print('offline ok',p.evaluate("document.fonts.check('17px Figtree')"));c.set_offline(False)
    # mic: record panel
    c=b.new_context(viewport={'width':390,'height':844},permissions=['microphone']);b2=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    p=page(b2,state(20),ms=5);p.goto(U+'#/challenge');p.wait_for_selector('#go');p.click('#go');p.wait_for_timeout(3200);p.click('#st');p.wait_for_selector('audio',timeout=5000);print('challenge rec ok');p.screenshot(path=S+'d1.png',full_page=True)
    p.goto(U+'#/record');p.wait_for_timeout(300);print('weekly list clean',p.locator('audio').count())
    p.goto(U+'#/scene/s03');p.wait_for_selector('.chat');p.click('#nx')
    for _ in range(2):p.click('.choice');p.click('#nx')
    while not p.locator('#sRec').count():p.click('#nx')
    p.click('#sRec');p.wait_for_timeout(1300);p.click('#sRec');p.wait_for_selector('#sBoth');p.wait_for_timeout(300);p.screenshot(path=S+'d2.png');print('panel ok',p.errs)
    p.click('#sBoth') ; q=page(b,state(6),ms=5);q.goto(U+'#/zero/z09');to_card(q)
    q.goto(U+'#/road');q.wait_for_timeout(300);q.screenshot(path=S+'d3.png',full_page=True)
    q=page(b,state(20),ms=5);q.goto(U+'#/feed');q.wait_for_timeout(300)
    for i in range(1,40):
        q.wait_for_selector(f'[data-i="{i}"]',timeout=8000);q.evaluate("i=>document.querySelector(`[data-i=\"${i}\"]`).scrollIntoView()",i);q.wait_for_timeout(120)
        k=q.evaluate("i=>{const c=document.querySelector(`[data-i=\"${i}\"]`);return c.querySelector('.fch')?'quiz':c.querySelector('.fsum')?'build':c.querySelector('.fk')?.textContent.includes('Canada')?'qc':''}",i)
        if k and not os.path.exists(S+f'f_{k}.png'):q.wait_for_timeout(1900);q.screenshot(path=S+f'f_{k}.png')
