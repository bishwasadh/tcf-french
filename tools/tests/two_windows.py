"""The app open in two windows of one browser: neither writes its older progress over the newer one, a running test is left alone, one that has ended stays ended,
and nothing goes back and forth for ever. Own server, about 15 seconds. python3 two_windows.py"""
import functools,http.server,json,sys,threading
from common import ROOT,state,sync_playwright
bad=[]; K='tcf-french-state-v1'
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start(); U=f'http://localhost:{v.server_port}/'
ST="import('/js/store.js')"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); errs=[]
    c.add_init_script("localStorage['tcf-french-hello']='1';if(!localStorage['%s'])localStorage['%s']=%s;{const s=Storage.prototype.setItem;window.writes=0;Storage.prototype.setItem=function(k,v){if(k==='%s')writes++;return s.call(this,k,v)}}"%(K,K,json.dumps(json.dumps(state(5))),K))
    A,B=c.new_page(),c.new_page()
    for p in (A,B): p.on('pageerror',lambda e:errs.append(str(e))); p.goto(U+'#/today'); p.wait_for_selector('#view h2, #view h3'); p.wait_for_timeout(700)
    do=lambda p,js:p.evaluate("async()=>{const S=await %s,s=S.state;%s;S.save()}"%(ST,js)); inn=lambda p,js:p.evaluate("async()=>{const s=(await %s).state;return %s}"%(ST,js)); saved=lambda js:A.evaluate("()=>{const s=JSON.parse(localStorage['%s']);return %s}"%(K,js))
    B.evaluate("location.hash='#/zero/z03'"); B.wait_for_timeout(600)      # a lesson is open in the second window
    do(A,"s.grammar.g01={date:'2027-01-02',right:7,of:8};s.writings.push({id:'t1',date:'2027-01-02',text:'Bonjour'})"); do(B,"s.zero.z03={date:'2027-01-02',right:3,of:5}")
    ok('both windows keep their work',saved("!!s.grammar.g01&&s.writings.length===1&&s.zero.z03.right===3"),saved("[s.grammar,s.writings.length,s.zero.z03]")); ok('a lesson that is open is left alone',B.evaluate("location.hash")=='#/zero/z03' and inn(B,"!s.grammar.g01"))
    do(B,"s.zero.z04={date:'2027-01-02',right:4,of:5}"); ok('also at the next save',saved("!!s.grammar.g01&&s.zero.z04.right===4"))
    B.evaluate("location.hash='#/today'"); B.wait_for_timeout(600); A.wait_for_timeout(200); ok('then each window knows everything',inn(B,"!!s.grammar.g01") and inn(A,"s.zero.z04.right===4"))
    do(A,"s.activeMock={aid:'x',section:'reading',idx:2,answers:[],start:Date.now(),end:Date.now()+6e5}"); do(B,"s.ear.e1={date:'2027-01-02',n:1}"); ok('a test that runs in the other window goes on',saved("s.activeMock?.idx===2&&!!s.ear.e1"),saved("s.activeMock"))
    do(A,"s.activeMock=null"); B.wait_for_timeout(200); do(B,"s.ear.e2={date:'2027-01-02',n:1}"); ok('a test that has ended stays ended',saved("s.activeMock===null&&!!s.ear.e2"),saved("s.activeMock"))
    do(A,"s.settings.pace=.7"); B.wait_for_timeout(200); do(B,"s.ear.e3={date:'2027-01-02',n:1}"); ok('a setting chosen in one window stays',saved("s.settings.pace")==.7,saved("s.settings.pace"))
    n=[p.evaluate("writes") for p in (A,B)]; A.wait_for_timeout(1500); ok('nothing goes back and forth',n==[p.evaluate("writes") for p in (A,B)],n)
    ok('no page errors',not errs,errs); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
