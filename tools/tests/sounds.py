from common import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,ms=20);p.add_init_script("window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push([this.src.split('/').pop(),this.playbackRate]);return o.call(this)}")
    p.goto(U+'#/zero/n01');p.wait_for_selector('#nx');p.click('#nx');p.wait_for_timeout(300);p.click('#nx');p.wait_for_timeout(4200)
    print(p.evaluate('__p'),'device voice used:',p.evaluate('__said.length'))
    p.evaluate("()=>{const r=document.querySelector('[data-pace]');r.value=.5;r.dispatchEvent(new Event('change',{bubbles:true}))}");p.wait_for_timeout(300);print(p.evaluate('__p.at(-1)'),p.evaluate("JSON.parse(localStorage['tcf-french-state-v1']).settings.pace"))
    p.click('#ex');p.wait_for_timeout(200);print(p.evaluate('__p.at(-1)'),p.errs);p.screenshot(path=S+'e1.png')
    p.goto(U+'#/settings');p.wait_for_timeout(300);print(p.locator('[data-pace]').count(),p.errs)
