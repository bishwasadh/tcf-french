# Easy to read and to tap: opens one page of every kind on the smallest iPhone, by day and in the evening, and looks for text that is too pale, words that are cut off, a page that slides sideways,
# buttons that are too small for a finger and buttons without a name. `python3 readable.py all` shows every place, without it the first of each kind.
# `python3 readable.py more` does the same with "Increase Contrast" switched on in the phone.
from common import *
import sys, re

START = ['today', 'practice', 'tests', 'progress', 'settings', 'wordlist', 'charts/alphabet', 'charts/vowels', 'charts/articles', 'library', 'feed', 'road', 'exam', 'mistakes', 'quicktest', 'mock', 'placement', 'challenge', 'search', 'tricky', 'timed', 'record', 'real', 'game', 'case/c1', 'learners', 'learners/runal17', 'missed',
         'answer', 'dictation', 'repeat', 'listening', 'reading', 'writing', 'speaking', 'cards', 'words', 'repair/mix', 'join/mix', 'sets/co01/1', 'word/bonjour', 'drill/gender', 'drill/verbs', 'drill/numbers', 'drill/linking', 'help', 'zero/z05', 'zero/z20', 'middle/m02', 'verb/etre/present/go', 'talks', 'opinion/help']
LOOK = r"""()=>{
 const out=[], vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.05&&!e.closest('[hidden],[aria-hidden=true],.vh')};
 const say=e=>(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).join('.'):'')||e.tagName.toLowerCase(), words=e=>(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,40);
 const C=document.createElement('canvas').getContext('2d',{willReadFrequently:true}); C.canvas.width=C.canvas.height=1;
 const rgb=c=>{C.clearRect(0,0,1,1);C.fillStyle=c;C.fillRect(0,0,1,1);const d=C.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
 const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const back=e=>{let st=[],img=false;for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none')img=true;const c=rgb(s.backgroundColor);if(c[3]>0)st.push(c);if(c[3]>.99)break}let b=[255,255,255];if(!st.length||st.at(-1)[3]<.99)b=rgb(getComputedStyle(document.documentElement).backgroundColor).slice(0,3);for(const c of st.reverse())b=b.map((v,i)=>v*(1-c[3])+c[i]*c[3]);return[b,img]};
 if(document.documentElement.scrollWidth>innerWidth+1)out.push(['SIDEWAYS',document.documentElement.scrollWidth-innerWidth+' px','','']);
 const T=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),seen=new Set();
 for(let n;(n=T.nextNode());){const e=n.parentElement;if(!n.data.trim()||!e||seen.has(e)||e.closest('svg,script,style,option')||!vis(e))continue;seen.add(e);
  const s=getComputedStyle(e),[b,img]=back(e);let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;
  if(!img&&!e.closest(':disabled,[aria-disabled=true]')){let c=rgb(s.color);const a=c[3]*op,m=b.map((v,i)=>v*(1-a)+c[i]*a),L=[lum(m),lum(b)].sort((x,y)=>y-x),k=(L[0]+.05)/(L[1]+.05),px=parseFloat(s.fontSize),big=px>=24||(px>=18.6&&+s.fontWeight>=700);
   const art=()=>{e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect(),S=document.elementsFromPoint(q.x+q.width/2,q.y+q.height/2),at=S.findIndex(x=>e===x||e.contains(x));return at<0||S.slice(at).some(x=>x.closest('svg,img,canvas,[aria-hidden=true]')||getComputedStyle(x).position==='absolute')};      // text on a picture: a person has to look
   if(!location.hash.startsWith('#/feed')&&k<(big?3:4.5)-.05&&!art())out.push(['PALE',say(e),k.toFixed(1),words(e)])}
  if(parseFloat(s.fontSize)<11&&!e.closest('.kb'))out.push(['TINY',say(e),s.fontSize,words(e)]);
  if(e.id!=='title'&&(s.overflowX==='hidden'||s.overflowX==='clip')&&e.scrollWidth>e.clientWidth+1)if(!e.closest('.kb'))out.push(['CUT',say(e),e.scrollWidth-e.clientWidth+' px',words(e)]);
  const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();let sc=false;for(let x=e;x;x=x.parentElement)if(/auto|scroll/.test(getComputedStyle(x).overflowX)&&x.scrollWidth>x.clientWidth+1)sc=true;if(!sc&&(q.right>innerWidth+1||q.left<-1)&&q.width<4000)out.push(['OUTSIDE',say(e),Math.round(q.right-innerWidth)+' px',words(e)]);
 }
 for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')){if(!vis(e)||getComputedStyle(e).display==='inline'||e.closest('.kb,.mk'))continue;const r=e.getBoundingClientRect(),l=e.closest('label'),R=l?l.getBoundingClientRect():r;
  if(R.height<36||R.width<32)out.push(['SMALL',say(e),Math.round(R.width)+'x'+Math.round(R.height),words(e)]);
  if(!(e.textContent.trim()||e.getAttribute('aria-label')||e.title||e.labels?.length||e.placeholder||e.getAttribute('aria-labelledby')||e.querySelector('[aria-label],title')))out.push(['NO NAME',say(e),'',e.outerHTML.slice(0,70)]);}
 return out}"""
KIND = lambda h: '/'.join(h.split('/')[:1]) + ('/x' if '/' in h else '')
full = 'all' in sys.argv; more = 'more' in sys.argv; found = {}; n = 0; errs = []
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w, dark in ((320, False), (390, True)):
        p = page(b, state(46), ms=5, w=w, h=640, dark=dark); more and p.emulate_media(contrast='more'); todo = list(START); did = set(); p.goto(U + '#/today'); p.wait_for_timeout(2500)      # the first picture comes in slowly
        while todo:
            h = todo.pop(0); k = h if h in START else KIND(h)
            if k in did: continue
            did.add(k); n += 1; p.evaluate("h=>{document.querySelector('.fbar')?.remove();location.hash='#/'+h}", h); p.wait_for_timeout(450)
            for step in (0, 1):
                for kind, who, much, txt in p.evaluate(LOOK): found.setdefault((kind, re.sub(r'\d+', '0', who), 'evening' if dark else 'day'), []).append((h, much, txt))
                if step or not p.evaluate("()=>{const c=document.querySelector('#view .choice:not(:disabled)');if(!c)return false;c.click();return true}"): break
                p.wait_for_timeout(500)      # the same page with an answer and its bar
            todo += [x for x in p.evaluate("()=>[...document.querySelectorAll('#view a[href^=\"#/\"]')].map(a=>a.getAttribute('href').slice(2))") if KIND(x) not in did]
        errs += p.errs; p.close()
for (kind, who, when), L in sorted(found.items()):
    print('BAD ', kind, when, who, f'{len(L)}x', *(L if full else L[:1]))
print(n, 'pages', errs[:3] or ''); print(f'FAIL {len(found)}' if found or errs else 'PASS')
raise SystemExit(bool(found or errs))
