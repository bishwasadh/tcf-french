"""Back from a lesson: the long list stands where it was, its folds are open again, and the course goes to the next lesson only when you were near it. Needs python3 -m http.server 8000 from the repo. python3 comeback_place.py"""
import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8000/'; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
ids=[l['id'] for l in json.load(open('data/v2/zero.json'))['lessons']]
ST=json.dumps({'v':1,'zero':{i:{'date':'2026-12-20','right':5,'of':5} for i in ids[:30]}})
TAP="()=>{const a=[...document.querySelectorAll('#view a[href^=\"#/\"]')].find(a=>{const r=a.getBoundingClientRect();return r.top>150&&r.bottom<750&&a.getClientRects().length});a.click();return a.getAttribute('href')}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();p.add_init_script("if(!localStorage.getItem('tcf-french-hello')){localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',%s)}"%json.dumps(ST));p.goto(U+'#/today');p.wait_for_selector('#view *')
    def go(h): p.evaluate("h=>location.hash=h",h);p.wait_for_timeout(700)
    for h in ('#/grammar','#/middle','#/zero'):
        go(h);p.evaluate("scrollTo(0,%s)"%('document.documentElement.scrollHeight-2000' if h=='#/zero' else 1200));p.wait_for_timeout(150);y=p.evaluate('scrollY');a=p.evaluate(TAP);p.wait_for_timeout(700)
        if h=='#/zero': p.go_back()
        else: p.locator('.top a,.top button').first.click()
        p.wait_for_timeout(800);ok(f'{h}: the same place after {a}',abs(p.evaluate('scrollY')-y)<5,(y,p.evaluate('scrollY')))
    go('#/today');go('#/zero');n=p.evaluate("document.querySelector('.line-map .nx').getBoundingClientRect().top");ok('the course opens at the next lesson',0<n<844,n)
    go('#/ear');p.locator('#view .shelf summary').nth(1).click();p.wait_for_timeout(300);y=p.evaluate('scrollY');p.locator('#view .shelf[open] a').nth(1).click();p.wait_for_timeout(700);p.locator('.top a,.top button').first.click();p.wait_for_timeout(800);ok('the fold is open again',p.evaluate("[...document.querySelectorAll('#view .shelf')].map(x=>x.open).indexOf(true)")==1);b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
