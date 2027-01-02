"""The Feed on short phones: no answer and no word lies under the tabs, "Hands-free", "Swipe up" or the round buttons (about a minute). Good result: PASS."""
from common import *
bad=[]
JS=r"""()=>{const box=e=>e.getBoundingClientRect(),f=document.querySelector('.feed'),F=box(f),c=[...document.querySelectorAll('.fcard')].find(e=>Math.abs(box(e).top-F.top)<9);if(!c)return ['no card'];
const over=[...document.querySelectorAll('.fauto,.subs,.feed~.speed'),...c.querySelectorAll('.fhint')],o=[];
for(const e of c.querySelectorAll('.fch button,.ffr,.pron,.fen,.fnote,.fk,.fsum span,.fbig,.fpic,.fq')){const A=box(e);if(!A.height)continue;for(const b of over){const B=box(b);if(!B.width)continue;const x=Math.min(A.right,B.right)-Math.max(A.left,B.left),y=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(x>4&&y>4)o.push((e.className||e.tagName)+' "'+e.textContent.trim().slice(0,22)+'" under '+(b.id||b.className)+' by '+Math.round(y)+' px')}}
return o}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium'); n=0
    for w,h in ((375,667),(320,568),(390,780),(667,375)):
        p=page(b,state(20),w=w,h=h); p.goto(U+'#/feed'); p.wait_for_selector('.fcard'); p.wait_for_timeout(600); m=0
        for i in range(90):
            r=p.evaluate(JS); n+=1; m+=bool(r)
            for x in r: bad.append(f'{w}x{h} {x}')
            p.evaluate("()=>{const f=document.querySelector('.feed');f.scrollBy({top:f.clientHeight,behavior:'instant'})}"); p.wait_for_timeout(160)
        print('ok  ' if not m else 'FAIL',f'{w}x{h}: {m} of 90 cards are covered'); bad+=p.errs
print(*bad[:12],sep='\n') if bad else None; print(n,'cards','PASS' if not bad else 'PROBLEMS'); sys.exit(1 if bad else 0)
