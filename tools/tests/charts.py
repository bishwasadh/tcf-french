"""Charts: every tile and row plays the right file, Play all goes in order with one tile lit, the game can be won."""
from common import *
import re
FAKE="""(()=>{window.__play=[];HTMLMediaElement.prototype.play=function(){const s=this.src;__play.push(s.replace(/^.*\\//,''));setTimeout(()=>{if(this.src===s&&!this.__p)this.onended&&this.onended()},30);this.__p=false;return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){}})()"""
bad=[]
def ok(n,v,more=''): print('ok ' if v else 'BAD',n,more); v or bad.append(n)
H=json.load(open(ROOT+'/data/v2/human.json')); VO=json.load(open(ROOT+'/data/v2/voices.json')); SKIP=re.findall(r"'([0-9a-f]{10})'",open(ROOT+'/js/charts.js',encoding='utf-8').read())
def want(w,k,x): f=VO[w]['files'].get('~~'+k); return f if f and f[:10] not in SKIP else x+'.mp3'
LL=json.load(open(ROOT+'/data/v2/lingualibre.json'))['audio']
for f in 'wm':
    for t,n in H[f]['files'].items(): os.path.getsize(f"{ROOT}/{H[f]['dir']}{n}")>2000 or bad.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome')
    p=page(b,state(4),w=430,h=932); p.add_init_script(FAKE); p.goto(U+'#/charts/alphabet'); p.wait_for_selector('.ctile'); p.wait_for_timeout(500)
    p.screenshot(path=S+'charts-alphabet.png'); ok('26 tiles',p.locator('.ctile').count()==26)
    for who in 'wm':
        got=[]
        p.evaluate("w=>document.querySelector(`[data-teacher=${w}]`).click()",who)
        for i in range(26):
            p.evaluate('__play.length=0'); p.evaluate('i=>document.querySelectorAll(".ctile")[i].click()',i); got.append(p.evaluate('__play[0]'))
        ok('tap plays its letter, '+who,got==[chr(97+i)+'.mp3' for i in range(26)] and f'/{who}/' in p.evaluate('''()=>{const o=Audio.prototype;return "/"+document.querySelector("[data-teacher][aria-pressed=true]").dataset.teacher+"/"}'''))
    miss=p.evaluate("""async()=>{const m=await import('./js/charts.js');const {C}=await import('./js/content.js');const {hasClip}=await import('./js/speech.js');const h=C.v2.human.w.files,l=C.v2.lingualibre.audio,o=[];
      for(const x of [...m.LETTERS,...m.VOWELS]){for(const w of [...(x.ways||[x.word]),x.word2])if(w){if(!h[w.fr]&&!l[w.fr]&&!(x.ways&&hasClip(w.fr)))o.push(w.fr);if(!(x.ways?w.fr:w.fr.slice(w.fr.lastIndexOf(' ')+1)).includes(w.part))o.push('part '+w.fr)}if(x.snd&&!h[x.snd]&&!m.longOf(x.snd))o.push(x.snd)}
      const f=m.FAMILIES.flatMap(a=>[...a[1]]).sort().join('');if(f!=='ABCDEFGHIJKLMNOPQRSTUVWXYZ')o.push('families '+f);
      const comp=[];return [o,comp]}""")
    ok('every item has a sound',miss[0]==[],str(miss))
    p.evaluate("document.querySelector('[data-teacher=w]').click()")
    p.evaluate('document.querySelectorAll(".ctile")[25].click()'); p.wait_for_timeout(80); p.evaluate('__play.length=0'); p.click('#play'); p.wait_for_timeout(300)
    seen=[]; 
    p.wait_for_timeout(1500); p.screenshot(path=S+'charts-playing.png'); ok('one tile lit',p.locator('.ctile.on').count()==1)
    for _ in range(3): seen.append(p.locator('.ctile.on').get_attribute('data-l')); p.wait_for_timeout(1390)
    ok('goes in order',seen==sorted(set(seen)) and len(seen)==3,str(seen)); ok('played a, b, c',p.evaluate('__play').__getitem__(slice(0,3))==['a.mp3','b.mp3','c.mp3'])
    p.click('#play'); p.wait_for_timeout(200); n=p.evaluate('__play.length'); p.wait_for_timeout(1800); ok('Stop stops',n==p.evaluate('__play.length') and p.locator('.ctile.on').count()==0)
    p.click('[data-order=sound]'); p.wait_for_timeout(200); p.screenshot(path=S+'charts-by-sound.png',full_page=True); ok('by sound: 26',p.locator('.ctile').count()==26); p.click('[data-order=az]')
    p.click('#find'); names={v:k for k,v in H['w']['files'].items()}; first=True
    for i in range(8):
        t=p.evaluate('__play.at(-1)')[0].upper()
        if first: 
            w='A' if t!='A' else 'B'; p.click(f'[data-l={w}]'); p.wait_for_timeout(100); p.screenshot(path=S+'charts-wrong.png'); p.wait_for_timeout(1500); t=p.evaluate('__play.at(-1)')[0].upper(); first=False
        p.click(f'[data-l={t}]'); p.wait_for_function('i=>{const s=document.querySelector("#stage").innerText;return s.includes(`${i+2} of 8`)||s.includes("first try")}',arg=i)
    ok('game result','7 of 8' in p.inner_text('#stage'),p.inner_text('#stage')[:40]); p.screenshot(path=S+'charts-game.png')
    p.goto(U+'#/charts/vowels'); p.wait_for_timeout(500); p.locator('.ctile').nth(8).click(); p.wait_for_timeout(400); p.screenshot(path=S+'charts-vowels.png',full_page=True)
    KEYS=['A','E','I','O','U','Y','a','â','é','è','i','o','o2','ou','u','eu','eu2','e','an','on','in','un','ê','oi']; ok('6 letters, 16 sounds, 2 more',p.evaluate('[...document.querySelectorAll(".ctile")].map(b=>b.dataset.l)')==KEYS)
    WANT=dict(A=('a','a'),E=('e','e'),I=('i','i'),O=('o','o'),U=('u','u'),Y=('i','i'),a=('a','a'),e=('e','e'),i=('i','i'),o=('o','o'),u=('u','u'),o2=('ò','v-o2'),eu2=('œ','?'),un=('un','w43'),ou=('ou','v-ou'),eu=('eu','v-eu'),oi=('oi','v-oi'),an=('an','v-an'),on=('on','v-on')); WANT.update({'in':('hein','v-in'),'â':('â','?'),'ê':('ê','?'),'é':('é','v-e1'),'è':('è','v-e2')})
    for w in 'wm':
        p.evaluate("w=>document.querySelector(`[data-teacher=${w}]`).click()",w); got=[]
        for k in KEYS: p.evaluate('__play.length=0'); p.locator(f'.ctile[data-l="{k}"]').click(); p.wait_for_timeout(500 if k=='é' else 60); got.append(p.evaluate('__play'))
        ok('vowels: a tap says the sound alone, '+w,got==[[want(w,*WANT[k])] for k in KEYS],str(got))
    ok('an English word on every vowel',p.evaluate('''async()=>{const m=await import('./js/charts.js');const t=[...document.querySelectorAll('.ctile .csaid .en')].map(e=>e.textContent);return m.VOWELS.every(x=>m.like(x))&&t.length===24&&t.every(x=>/“.+”/.test(x))}''')); ok('no sign that looks like an s','ऽ' not in p.inner_text('#view') and 'ऽ' not in open(ROOT+'/js/charts.js',encoding='utf-8').read())
    p.locator('.ctile[data-l="é"]').click(); p.evaluate('__play.length=0'); p.click('[data-word="1"]'); ok('the second button says the word',p.evaluate('__play')==[H['w']['files']['une école']])
    p.locator('.ctile[data-l="in"]').click(); p.wait_for_timeout(60); p.evaluate('__play.length=0'); p.click('[data-way="1"]'); p.wait_for_timeout(60); ok('a spelling shows and says its word',p.evaluate('__play')==[H['w']['files']['une main']] and 'une main' in p.inner_text('.cword')); p.screenshot(path=S+'charts-vowel-ways.png')
    bad_ways=p.evaluate("""async()=>{const m=await import('./js/charts.js');return m.VOWELS.flatMap(x=>x.ways.filter(w=>w.w.length<4&&!w.part.includes(w.w)&&w.w!=='ien').map(w=>x.k+w.w))}"""); ok('every spelling is in its word',bad_ways==[],str(bad_ways)); ok('the 16 sounds',p.evaluate("""async()=>{const m=await import('./js/charts.js');return m.VOWEL_SOUNDS.length-1+m.VOWEL_NOSE.length}""")==16)
    p.goto(U+'#/charts/articles'); p.wait_for_timeout(500); p.screenshot(path=S+'charts-grammar.png',full_page=True)
    p.click('[data-play=the]'); p.wait_for_timeout(1000); ok('row lit',p.locator('.crow.on').count()==1); p.screenshot(path=S+'charts-row.png'); p.click('[data-play=the]')
    p.goto(U+'#/charts'); p.wait_for_timeout(400); p.screenshot(path=S+'charts.png'); ok('no errors',p.errs==[],str(p.errs[:3]))
    p=page(b,state(4),w=1280,h=860); p.add_init_script(FAKE); p.goto(U+'#/charts/alphabet'); p.wait_for_timeout(600); p.mouse.click(5,300); p.hover('[data-l=K]'); p.wait_for_timeout(190); ok('mouse over plays',p.evaluate('__play')==['k.mp3'],str(p.evaluate('__play'))); p.screenshot(path=S+'charts-pc.png')
    p=page(b,state(4),w=360,h=740); p.goto(U+'#/charts/alphabet'); p.wait_for_timeout(600); ok('no sideways scroll',p.evaluate('document.documentElement.scrollWidth<=innerWidth')); p.screenshot(path=S+'charts-360.png')
print('PASS' if not bad else 'FAIL '+str(bad))
raise SystemExit(bool(bad))
