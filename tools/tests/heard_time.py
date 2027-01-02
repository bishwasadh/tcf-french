"""Study time also counts while you only listen: a lesson for the ears on a locked phone, and a voice that plays while nobody touches the screen. A jump in the lesson is not time. About 30 seconds. python3 heard_time.py"""
from common import *
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
SEC="()=>Object.values(JSON.parse(localStorage['tcf-french-state-v1']||'{}').days||{}).reduce((a,d)=>a+(d.counts?.sec||0),0)"
SEE="v=>{Object.defineProperty(document,'visibilityState',{get:()=>v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']); p=page(b,state(6))
    p.add_init_script("window.__a=[];const A=window.Audio;window.Audio=function(...x){const a=new A(...x);__a.push(a);return a}")
    p.goto(U+'#/ear/z05'); p.wait_for_selector('#ePlay'); p.wait_for_function("()=>/lock your phone/.test(document.querySelector('#view').textContent)",timeout=20000)
    p.click('#ePlay'); p.wait_for_function("()=>__a.some(a=>/^blob/.test(a.src)&&a.currentTime>.5)"); p.evaluate(SEE,'hidden'); n=p.evaluate(SEC)
    p.wait_for_timeout(5000); p.evaluate("()=>{__a.find(a=>/^blob/.test(a.src)).currentTime+=40}"); p.wait_for_timeout(2000); p.evaluate("()=>__a.find(a=>/^blob/.test(a.src)).pause()"); p.wait_for_timeout(200)
    d=p.evaluate(SEC)-n; ok(f'a locked phone: {d} seconds of about 7, without the jump',5<=d<=9,d); p.wait_for_timeout(1500); ok('paused: nothing more',p.evaluate(SEC)-n==d)
    p.evaluate(SEE,'visible'); p.evaluate("()=>{const t=Date.now()+200000;let k=performance.now();Date.now=()=>t+performance.now()-k}"); p.wait_for_timeout(10500); p.evaluate(SEE,'hidden'); e=p.evaluate(SEC)-n; ok('on the screen, nothing touched and nothing heard for three minutes: no time',e==d,e)
    p.evaluate(SEE,'visible'); p.evaluate("()=>dispatchEvent(new Event('voice-on'))"); p.wait_for_timeout(10500); p.evaluate(SEE,'hidden'); f=p.evaluate(SEC)-n; ok('a voice is heard: that is time',f==d+10,f); ok('no errors',not p.errs,p.errs[:2]); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
