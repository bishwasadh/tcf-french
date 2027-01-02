"""Every kind of page in the real WebKit engine (the one inside Safari): errors, pale or cut text, pages that slide sideways, small buttons. The same checks as readable.py.
Packages as in webkit_sound.py, and python3 -m http.server 8000 from the repo. About three minutes, or a third of it in three parts at once:
for i in 0 1 2; do xvfb-run -a dbus-run-session -- python3 webkit_walk.py $i 3 2>/dev/null & done; wait"""
import json,sys,os,glob,time
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
src=open(HERE+'/readable.py').read(); ns={}
exec(src[src.index('START = '):src.index('KIND =')],ns); START,LOOK=ns['START'],ns['LOOK']
import common
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
os.environ['WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS']='1'
part,of=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1)
o=Options();o.binary_location=glob.glob('/usr/lib/*/webkit2gtk-4.*/MiniBrowser')[0];o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver',port=4700+part));d.set_window_size(430,930)
KIND=lambda h:'/'.join(h.split('/')[:1])+('/x' if '/' in h else '')
out={};n=0
try:
    d.get('http://localhost:8000/404.html');d.execute_script("localStorage.clear();localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',arguments[0])",json.dumps(common.state(46)))
    d.get('http://localhost:8000/#/today');time.sleep(2.5)
    d.execute_script("window.__e=[];addEventListener('error',e=>__e.push(e.message||'resource '+(e.target.src||e.target.href)),true);addEventListener('unhandledrejection',e=>__e.push('reject '+e.reason))")
    if part==0: print(d.execute_script('return [navigator.userAgent,innerWidth,innerHeight]'))
    todo=list(START);did=set();t0=time.time()
    while todo and time.time()-t0<400:
        h=todo.pop(0);k=h if h in START else KIND(h)
        if k in did: continue
        did.add(k)
        mine=sum(map(ord,k))%of==part
        d.execute_script("document.querySelector('.fbar')?.remove();location.hash='#/'+arguments[0]",h);time.sleep(.45 if mine else .3)
        todo+=d.execute_script("return [...document.querySelectorAll('#view a[href^=\"#/\"]')].map(a=>a.getAttribute('href').slice(2))")
        if not mine: continue
        n+=1
        for step in (0,1):
            for e in d.execute_script('return __e.splice(0)'): out.setdefault('ERROR '+e[:150],h)
            for x in d.execute_script('return ('+LOOK+')()'): out.setdefault(' '.join(map(str,x[:3]))+' | '+x[3][:40],h)
            if step==0 and not d.execute_script("const b=document.querySelector('#view #go,#view #start,#view .primary');if(!b)return false;b.click();return true"): break
            time.sleep(.5)
finally: d.quit()
print('PASS' if n and not out else 'LOOK AT THESE',n,'pages'); [print(' ',h,'::',k) for k,h in out.items()]
raise SystemExit(bool(out) or not n)
