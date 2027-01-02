"""The boxes to write in: they grow with the text, and in the mock test the accent letters stand at the text that is being written, without moving it. A hint uses the width of the screen. About 12 seconds. python3 boxes.py"""
from common import *
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
T='Bonjour Paul, je suis content de te voir. '
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(46)); p.on('dialog',lambda d:d.accept())
    p.goto(U+'#/writing/t1/t1-4'); t=p.locator('#txt'); t.wait_for(); h=lambda l:l.bounding_box()['height']
    a=h(t); t.fill(T*8); m=h(t); t.fill(T*60); z=h(t); ok('the box grows with the text, up to half the screen',160<a<m<z<=844*.5,(a,m,z))
    p.evaluate("()=>import('/js/ui.js').then(m=>m.toast('Saved on this device ✓'))"); k=p.locator('#toast').bounding_box(); ok('a short hint stands on one line',k['height']<56,k)
    p.goto(U+'#/mock'); p.wait_for_selector('#newMock'); p.click('#newMock'); p.click('[data-sec=writing]'); p.locator('#view #go').click(); p.wait_for_selector('[data-t]')
    for i in (1,2,0):
        l=p.locator(f'[data-t="{i}"]'); l.scroll_into_view_if_needed(); y=l.bounding_box()['y']; l.click(); p.wait_for_timeout(150); d=l.bounding_box()['y']-y
        p.keyboard.type('Cher '); p.locator('.accents [data-ac="é"]').click()
        ok(f'task {i+1}: the letters stand above it and write into it, and it did not move',abs(d)<3 and l.input_value()=='Cher é' and p.evaluate("i=>document.querySelector(`[data-t='${i}']`).previousElementSibling.matches('.accents')",str(i)),(d,l.input_value()))
    ok('no errors',not p.errs,p.errs[:2]); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
