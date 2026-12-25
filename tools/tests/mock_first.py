"""The start of a mock test: two pictures and two questions whose answers are only heard. Played with the real clips, with a break at the third one."""
from common import *
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
F={s['id']:s for s in json.load(open(ROOT+'/data/v2/firstear.json'))['sets']}
S1=lambda p:list(p.evaluate("JSON.parse(localStorage.getItem('tcf-french-state-v1'))")['mocks'].values())[0]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    p=page(b,state(99),ms=60); p.set_default_timeout(20000); p.on('dialog',lambda d:d.accept()); p.goto(U+'#/mock'); p.click('#newMock'); p.click('[data-sec=listening]'); p.click('#go'); p.wait_for_selector('.arow')
    C=S1(p)['first']; ok('four questions are chosen',len(C)==4,C); Q=[(F[c[:4]]['q'][int(c[5])],c.split(':')[1]) for c in C]
    ok('two pictures, then two questions',['pic' in q for q,_ in Q]==[True,True,False,False],C)
    for k,(q,code) in enumerate(Q):
        p.wait_for_function(f"document.querySelector('#view').textContent.includes('{k+1} of 39')||document.querySelectorAll('.arow').length===4"); p.wait_for_selector('.arow .choice:not([disabled])')
        t=p.inner_text('#view'); ok(f'question {k+1}: no answer is written',not any(s in t for s in q['s']),t[:300]); ok(f'question {k+1}: nothing wider than the phone',p.evaluate('document.documentElement.scrollWidth-innerWidth')<=0)
        ok(f'question {k+1}: all four letters are above the bar',p.locator('.arow').last.bounding_box()['y']+p.locator('.arow').last.bounding_box()['height']<=844,p.locator('.arow').last.bounding_box()); p.wait_for_timeout(300); p.screenshot(path=S+f'mf{k+1}.png')
        right=code[:4].index('0'); p.click(f'.arow [data-ch="{right if k!=1 else (right+1)%4}"]')
        if k==2: p.reload(); p.wait_for_timeout(1500); ok('after a break the same four come back',S1(p)['first']==C); p.screenshot(path=S+'mf_break.png'); print(p.inner_text('#view')[:200].replace('\n',' | ')); break
        before=p.inner_html('#view'); p.wait_for_function("x=>document.querySelector('#view').innerHTML!==x&&!document.querySelector('.choice.sel')",arg=before,timeout=60000)
    ok('no page errors',not p.errs,p.errs); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
