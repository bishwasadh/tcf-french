# After a wrong answer on a small phone: is the right answer in view, above the bar? And do the choices of the verbs and the word sets stay where they are?
from common import *

PAGES = ['#/lesson/g01', '#/repair/tm01', '#/join/jn04', '#/examfr/xf1', '#/almost/kn01', '#/ladder/c01', '#/recordings/lh01', '#/long/lr01', '#/pairs/first', '#/sets/co01/1', '#/answer', '#/theme/travel', '#/opinion/op01', '#/about/ab01',
         '#/verb/etre/present/go', '#/zero/z05', '#/middle/m02', '#/firstear/fe01', '#/reading']
CHOICES = "[...document.querySelectorAll('.choice:not(:disabled),.pairbtn[data-c]')].filter(x=>x.offsetParent)"
SEE = "()=>{const b=document.querySelector('.fbar'),r=[...document.querySelectorAll('.choice.right,.pairbtn.right')].at(-1);return b&&r?Math.round(b.getBoundingClientRect().top-r.getBoundingClientRect().bottom):null}"
FIRST = "()=>Math.round(document.querySelector('.choice').getBoundingClientRect().top+scrollY)"
bad = []
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for h in (600, 700):
        for url in PAGES:
            p = page(b, state(46), ms=5, h=h); p.goto(U + url); p.wait_for_timeout(600); n = 0; low = 999; jump = 0
            for g in range(40):
                if n == 3 or p.evaluate("()=>!!document.querySelector('.fin')"): break
                if p.evaluate(f"()=>{CHOICES}.length>0"):
                    p.wait_for_timeout(450); at = p.evaluate(FIRST) if 'verb' in url or 'sets' in url else None
                    p.evaluate(f"()=>{{{CHOICES}.at(-1).click();const c=document.querySelector('#check');if(c)c.click()}}"); p.wait_for_timeout(1100); x = p.evaluate(SEE)
                    if x is not None: n += 1; low = min(low, x)
                    if at is not None: jump = max(jump, abs(p.evaluate(FIRST) - at))
                p.evaluate("()=>(document.querySelector('#next')||document.querySelector('#skq')||document.querySelector('#nx'))?.click()"); p.wait_for_timeout(200)
            good = n and low >= 0 and jump < 4 and not p.errs
            if not good: bad.append(url)
            print('ok  ' if good else 'BAD ', h, url, f'{n} answers, {low} px above the bar' + (f', moved {jump} px' if jump else ''), p.errs or ''); p.close()
print('FAIL ' + str(bad) if bad else 'PASS')
raise SystemExit(bool(bad))
