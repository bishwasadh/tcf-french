import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8000/'; import os; S='/tmp/tcf-shots/'; os.makedirs(S,exist_ok=True); ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOCK="""(()=>{const V=[{lang:'fr-CA',name:'Amelie',localService:true},{lang:'en-CA',name:'En',localService:true}];window.__said=[];
const sy={getVoices:()=>V,cancel(){},speak(u){__said.push([u.lang,u.text]);setTimeout(()=>u.onend&&u.onend({}),%d)},addEventListener(){},speaking:false,pending:false,paused:false,resume(){}};
Object.defineProperty(window,'speechSynthesis',{value:sy,configurable:true});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};})()"""
# Every French sound needs the speed slider on the screen (owner, 2026-12-25). The tests are the exception, and a recording that plays once only (.onceplay). A sound without a slider lands in p.errs, so every test here notices it.
SLIDER="(()=>{const chk=w=>{if(document.body.dataset.mode==='exam'||document.querySelector('.onceplay')||/^#\\/(mockstart|placement)/.test(location.hash))return;if(![...document.querySelectorAll('[data-pace]')].some(e=>e.getClientRects().length))console.error('NO SLIDER '+location.hash+' '+w)};const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/^data:/.test(this.src))chk(this.src.split('/').pop());return P.call(this)};const y=window.speechSynthesis,s=y&&y.speak;if(s)y.speak=function(u){if(!/^en/.test(u.lang||'')&&u.text.trim())chk(u.text);return s.call(y,u)}})()"
def state(n,**k):
    ids=[l['id'] for l in json.load(open(ROOT+'/data/v2/zero.json'))['lessons']]
    d={'v':1,'zero':{i:{'date':'2026-12-20','right':5,'of':5} for i in (ids[:n] if isinstance(n,int) else n)}};d.update(k);return d
def page(b,st=None,dark=False,mock=True,w=390,h=844,ms=20,turn=False):      # turn=True: with the sliding page changes (they start one frame later, too late for the quick tests)
    c=b.new_context(viewport={'width':w,'height':h},color_scheme='dark' if dark else 'light',device_scale_factor=1,service_workers='block');p=c.new_page();p.errs=[]
    p.on('pageerror',lambda e:p.errs.append(str(e)));p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' and 'upload.wikimedia' not in m.text and 'ERR_' not in m.text and '403' not in m.text else None)
    if not turn:p.add_init_script('delete Document.prototype.startViewTransition')
    if mock:p.add_init_script(MOCK%ms)
    p.add_init_script(SLIDER)
    p.add_init_script("localStorage.setItem('tcf-french-hello','1')")      # past the hello page of a new device
    if st:p.add_init_script("if(!localStorage.getItem('tcf-french-state-v1'))localStorage.setItem('tcf-french-state-v1',%s)"%json.dumps(json.dumps(st)))
    return p
def plain_mock(p):
    "A new mock test starts with four questions whose answers are only heard (js/firstear.js, since 5.62.0). The tests of the recordings go on with a test that has none of them, like one from before."
    p.evaluate("()=>{const k='tcf-french-state-v1',s=JSON.parse(localStorage.getItem(k));for(const m of Object.values(s.mocks||{}))m.first=null;localStorage.setItem(k,JSON.stringify(s))}")
    p.reload(); p.wait_for_selector('[data-sec=listening]')
def to_card(p):
    """From the start of a lesson, past its guesses and tips, to the first card to learn. Sounds before that card are forgotten."""
    for _ in range(12):
        p.wait_for_selector('[data-g],.onetip,.learncard')
        if p.locator('.learncard').count():return
        p.evaluate("()=>{if(window.__p)__p.length=0}")
        if p.locator('[data-g]').count():p.locator('[data-g]').first.click();p.click('#next')
        else:p.click('#nx')
    raise AssertionError('no card to learn')
