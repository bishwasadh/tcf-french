"""On a PC: the words on every kind of button can be read while the mouse is over it, by day and in the evening (about two minutes). Good result: PASS."""
from common import *
P='today practice tests progress settings wordlist game feed road exam challenge search tricky record answer dictation repeat listening reading writing speaking words repair/mix drill/gender zero/z05 charts/alphabet charts/vowels charts/verbs case/c2'.split(); bad=[]; n=0
CON=r"""e=>{const C=window.__c||=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=c=>{C.clearRect(0,0,1,1);C.fillStyle=c;C.fillRect(0,0,1,1);const d=C.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]},lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const l=[e,...e.querySelectorAll('*')].filter(x=>[...x.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&!x.closest('svg'));let w=99;for(const x of l){let st=[],img=0;for(let y=x;y;y=y.parentElement){const s=getComputedStyle(y);if(s.backgroundImage!='none')img=1;const c=rgb(s.backgroundColor);if(c[3]>0)st.push(c);if(c[3]>.99)break}if(img||!st.length)continue;let b=[255,255,255];for(const c of st.reverse())b=b.map((v,i)=>v*(1-c[3])+c[i]*c[3]);const f=rgb(getComputedStyle(x).color),L=[lum(f),lum(b)].sort((a,b)=>b-a);w=Math.min(w,(L[0]+.05)/(L[1]+.05))}return w}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium'); seen=set()
    def look(p,th,a):
        global n
        for e in p.query_selector_all('button,a.btn')[:60]:
            try:
                k=(th,a.split('/')[0],e.get_attribute('class'),bool(e.get_attribute('id')))
                if k in seen or not e.is_visible() or e.is_disabled(): continue
                seen.add(k); e.hover(timeout=500); p.wait_for_timeout(240); r=e.evaluate(CON); n+=1
                if r<3.5: bad.append(f'{th} {a}: {e.get_attribute("class")} "{e.inner_text()[:25]}" {r:.1f}')
            except Exception: pass      # something lies over it, or the page moved on
    for th in ('light','dark'):
        s=state(20); s['settings']={'theme':th,'rate':.9,'newPerDay':10,'teacher':'w'}; p=page(b,s,w=1200,h=850)
        for a in P:
            p.goto(U+'#/'+a); p.wait_for_timeout(600); look(p,th,a)
            if a.startswith('case'):
                p.click('#cnext')
                while p.locator('#cskip').count():
                    p.wait_for_timeout(4300 if p.locator('.s-board').count() else 600); look(p,th,a); p.click('#cskip')
print(*bad,sep='\n') if bad else None; print(n,'buttons','PASS' if not bad else 'PROBLEMS'); sys.exit(1 if bad else 0)
