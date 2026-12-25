"""Writing: 30 topics, a plan and an example for each, and the comparison after saving."""
from common import *
X=json.load(open(ROOT+'/data/v2/writing-examples.json')); Y=json.load(open(ROOT+'/data/v2/writing-simple.json'))['texts']; bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x if not c else ''); c or bad.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(99),ms=2); p.emulate_media(reduced_motion='reduce'); p.goto(U+'#/writing/t1/t1-8'); p.wait_for_selector('#txt')
    ok('new topic opens',X['topics'][1]['fr'] in p.inner_text('#view')); ok('twenty topics',p.locator('#topics').inner_text().endswith('20 in all')); p.wait_for_timeout(300); p.screenshot(path=S+'writing.png',full_page=True)
    p.fill('#txt','Bonjour, je ne peux pas venir au cours de lundi parce que je travaille tard ce soir.'); p.click('#save'); p.wait_for_selector('[data-simple] button'); ok('simple example after saving',Y['t1-8']['fr'][1] in p.inner_text('#view') and Y['t1-8']['en'][1] not in p.inner_text('#view')); p.click('[data-simple] button'); ok('and its English',Y['t1-8']['en'][1] in p.inner_text('#view')); p.locator('details',has_text='A richer example').locator('summary').click(); p.wait_for_timeout(400); ok('example after saving',X['examples']['t1-8']['text'].split('\n')[1] in p.inner_text('#view') and 'je travaille tard' in p.inner_text('#view')); p.wait_for_timeout(300); p.screenshot(path=S+'writing-after.png',full_page=True)
    ok('text is kept',p.evaluate("()=>JSON.parse(localStorage.getItem('tcf-french-state-v1')).writings.at(-1).prompt")=='t1-8')
    for i in X['examples']:
        p.goto(U+f"#/writing/{i.split('-')[0]}/{i}"); p.wait_for_selector('#txt'); t=p.evaluate("()=>document.querySelector('#view').textContent.replace(/[\u00a0\u202f]/g,' ')"); ok(i,X['examples'][i]['text'].split('\n')[1] in t and X['examples'][i]['plan'][0] in t)
    ok('no page errors',not p.errs,p.errs[:3])
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
