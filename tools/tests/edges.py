"""No words at the very edge of the screen, on every kind of page and in the results of a search; in a talk nothing lies over the faces. About 40 seconds. python3 edges.py"""
import os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"readable.py")).read();ns={};exec(src[src.index('START = '):src.index('LOOK =')],ns)
from common import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); p=page(b,state(46),w=390); p.goto(U+'#/today'); p.wait_for_timeout(1500); seen=set(); bad=[]
    for h in ns['START']+['search','dictionary']:
        p.evaluate("h=>{document.querySelector('.fbar')?.remove();location.hash='#/'+h}",h); p.wait_for_timeout(350)
        if h in('search','dictionary'): p.fill('#view input','manger'); p.wait_for_timeout(500)
        for x in p.evaluate("""()=>{const o=[],T=document.createTreeWalker(document.querySelector('#view'),NodeFilter.SHOW_TEXT);for(let n;n=T.nextNode();){if(!n.data.trim())continue;const e=n.parentElement;let sc=false;for(let x=e;x;x=x.parentElement)if(x.scrollWidth>x.clientWidth+1&&/auto|scroll/.test(getComputedStyle(x).overflowX))sc=true;if(sc||e.closest('svg,.vh,[aria-hidden=true],[hidden]'))continue;const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();if(q.width&&(q.left<10||q.right>innerWidth-8))o.push((e.className||e.tagName)+' '+Math.round(q.left)+'-'+Math.round(q.right)+' '+n.data.trim().slice(0,24))}return o.slice(0,3)}"""):
            k=x.split(' ')[0]
            if k not in seen and 'Real person' not in x: seen.add(k); bad.append(x); print('FAIL',h,x)
    for w,hh in ((390,844),(375,667)):
        q=page(b,state(46),w=w,h=hh); q.goto(U+'#/talk/r01'); q.wait_for_selector('#go'); q.wait_for_timeout(600); q.click('#go'); q.wait_for_timeout(500)
        for _ in range(3): q.click('#hp'); q.wait_for_timeout(150); q.click('#uq'); q.wait_for_timeout(700)
        c=q.evaluate("()=>{const r=document.querySelector('#view .wpic').getBoundingClientRect(),y=Math.max(r.top,60)+20;if(r.bottom<100)return 'away';return document.elementFromPoint(innerWidth/2,Math.min(y+60,r.bottom-10)).closest('.wpic')?'free':'covered'}"); print(w,'talk:',c)
        if c=='covered' or q.errs: bad.append('talk')
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
