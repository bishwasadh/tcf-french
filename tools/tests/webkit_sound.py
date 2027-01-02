"""The sound rules of the real WebKit engine (the one inside Safari): what may play after a tap, and later by itself. Needs Ubuntu packages webkit2gtk-driver xvfb gstreamer1.0-plugins-good gstreamer1.0-libav dbus-x11 and selenium,
and python3 -m http.server 8000 from the repo. xvfb-run -a dbus-run-session -- python3 webkit_sound.py
It is WebKit for Linux, not an iPhone: same engine and the same rule "no sound without a tap", other sound system and no voices of the phone."""
import json,sys,time,os,glob
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad=[]; U='http://localhost:8000/'
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
os.environ.setdefault('WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS','1')      # only for a test machine that runs as root
ids=[l['id'] for l in json.load(open(ROOT+'/data/v2/zero.json'))['lessons']]; J=lambda f:json.load(open(f'{ROOT}/data/v2/{f}.json'))
ST=json.dumps({'v':1,'zero':{i:{'date':'2026-12-20','right':5,'of':5} for i in ids[:12]}})
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
SPY="""window.__s=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const a=this,n=()=>a.src.startsWith('data:')?'silence':a.src.split('/').pop();if(!a.__h){a.__h=1;a.addEventListener('ended',()=>__s.push('heard '+n()));a.addEventListener('error',()=>__s.push('error '+n()))}const r=P.call(a);r.catch(e=>__s.push(e.name+' '+n()));return r}"""
o=Options();o.binary_location=glob.glob('/usr/lib/*/webkit2gtk-4.*/MiniBrowser')[0];o.add_argument('--automation');o.add_argument('--user-agent='+UA)
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'));d.set_window_size(430,900)
def tap(s,n=0):
    L=[e for e in d.find_elements(By.CSS_SELECTOR,s) if e.is_displayed() and e.is_enabled()]
    if len(L)<=n: return False
    try: L[n].click()
    except Exception: d.execute_script("arguments[0].scrollIntoView({block:'center'})",L[n]);time.sleep(.3);L[n].click()
    return True
def fresh(g):
    d.get(U+'404.html');d.execute_script("localStorage.clear();localStorage.setItem('tcf-french-hello','1');localStorage.setItem('tcf-french-state-v1',arguments[0])",ST);d.get(U+'#/today');time.sleep(1.5);d.execute_script(SPY)
    tap('.tabs a',1);time.sleep(.4);d.execute_script("location.hash='#/'+arguments[0]",g);time.sleep(1.2)
def log(): return d.execute_script('return __s')
no=lambda L:[x for x in L if x.startswith('NotAllowed')]
print(d.execute_script('return navigator.userAgent')[:60])
try:
    for g in ('zero/'+ids[7],'word/bonjour'):      # "Keep saying": every round must be heard
        fresh(g)
        for _ in range(10):
            if d.find_elements(By.ID,'loop'): break
            tap('[data-g]') or tap('#nx') or tap('#next'); time.sleep(.5)
        d.execute_script('__s.length=0'); tap('#loop'); time.sleep(13); L=log(); ok(g+': "Keep saying" is heard again and again',sum(x.startswith('heard') for x in L)>=2 and not no(L),L)
    fresh('talk/'+J('talks')['talks'][0]['id']); tap('#go') or tap('#nx') or tap('.primary'); time.sleep(6); L=log(); ok('a talk speaks by itself',any(x.startswith('heard') for x in L) and not no(L),L)
    fresh('case/c1'); time.sleep(2.5); d.execute_script('__s.length=0'); ok('the Game: the button is there',tap('#cnext')); time.sleep(9); L=log(); ok('the Game: the first person is heard',any(x.startswith('heard') and 'silence' not in x for x in L) and not no(L),L)
    fresh('feed'); d.execute_script('__s.length=0'); tap('#fauto'); time.sleep(9); L=log(); ok('the hands-free Feed goes on by itself',sum(x.startswith('heard') for x in L)>=2 and not no(L),L)
    fresh('dictation'); time.sleep(3); L=log(); ok('dictation speaks when it opens',not no(L),L)
    fresh('story/'+J('stories')['chapters'][0]['id']); tap('#play') or tap('.primary'); time.sleep(9); L=log(); ok('a story goes on line by line',sum(x.startswith('heard') for x in L)>=2 and not no(L),L)
    fresh('charts/vowels'); d.execute_script('__s.length=0'); [e for e in d.find_elements(By.CSS_SELECTOR,'#view button') if 'Play all' in e.text][0].click(); time.sleep(8); L=log(); ok('the vowels play one after the other',sum(x.startswith('heard') for x in L)>=3 and not no(L),L)
    fresh('ear'); h=d.execute_script("return document.querySelectorAll('#view .shelf')[1].querySelector('a').getAttribute('href')"); see=lambda:d.execute_script("return [parseFloat(document.querySelector('#eBar').style.width),document.querySelector('#ePlay').innerText,document.querySelector('#eSt').innerText]")
    d.execute_script("location.hash=arguments[0]",h); time.sleep(2); tap('#ePlay'); time.sleep(1); [tap('#eFwd') for _ in range(3)]; time.sleep(1.2); was=see(); d.execute_script("location.hash='#/today'"); time.sleep(.6); d.execute_script("location.hash=arguments[0]",h); time.sleep(2.5); now=see(); ok('a lesson for the ears stands where it stopped',now[0]>=was[0] and 'Carry on' in now[1],(was,now)); tap('#ePlay'); time.sleep(3); now=see(); ok('and really plays from there',now[0]>=was[0] and 'Pause' in now[1],(was,now))
finally: d.quit()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(1 if bad else 0)
