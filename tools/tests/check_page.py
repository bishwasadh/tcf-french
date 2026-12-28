"""check.html, the page for a person who speaks French or Nepali: all three parts, back, the text at the end."""
from common import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else '/usr/bin/google-chrome')
    p=b.new_page(viewport={'width':430,'height':932}); errs=[]; p.on('pageerror',lambda e:errs.append(str(e))); p.on('response',lambda r:errs.append(r.url) if r.status==404 else None)
    p.goto(U+'check.html'); p.wait_for_selector('[data-p]'); p.wait_for_timeout(300); p.screenshot(path=S+'a.png')
    for k in ('sons','phrases','nepali'):
        p.goto(U+'check.html?'+k); p.wait_for_selector('[data-r]'); p.wait_for_timeout(300); p.screenshot(path=S+k+'.png')
        for n in range(20):
            if n==5: p.click('#b'); p.click('[data-r=ok]')
            p.click('[data-r=%s]'%('bad' if n==0 else 'odd' if n==1 else 'ok'))
        p.fill('#note','test'); t=p.inner_text('#out'); assert '18 good, 1 odd, 1 wrong' in t and 'Comment: test' in t,t
    p.screenshot(path=S+'end.png'); assert not errs,errs; print('PASS'); b.close()
