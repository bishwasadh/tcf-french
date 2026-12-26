from common import *
import re
Z=json.load(open(ROOT+'/data/v2/zero.json'))['lessons'];B=json.load(open(ROOT+'/data/v2/blocks.json'))['blocks'];SC=json.load(open(ROOT+'/data/v2/scenes.json'))['scenes']
JS_LESSON="""async([id,wrongFirst])=>{location.hash='#/zero/'+id;await new Promise(r=>setTimeout(r,30));const Z=(await (await fetch('data/v2/zero.json')).json()).lessons;const l=Z.find(x=>x.id===id);const st={learn:0,q:0,type:0,tiles:0,try:0,order:''};const cl=s=>s.replace(/\\u00a0/g,' ');let seen=new Set(),bad=[];
let wrong=wrongFirst;const $=s=>document.querySelector(s);if($('#again'))$('#again').click();
for(let g=0;g<3000;g++){if($('.bigicon'))break;const nxt=$('#next');if(nxt){nxt.click();continue}
 if($('[data-g]')){st.guess=(st.guess||0)+1;st.order+='G';const c=[...document.querySelectorAll('[data-g]')];if(c.length!==3)bad.push('guess '+c.length);c[0].click();if(!$('.fbar')||!$('.choice.right'))bad.push('guess stuck');continue}
 if($('.onetip')){st.order+='P';$('#nx').click();continue}
 if($('#sk')){st.try++;st.order+='T';if(st.try>1)$('#sk').click();else $('#nx').click();continue}
 if($('.learncard')){st.learn++;st.order+='L';seen.add(cl($('.zword,.zletter').childNodes[0].data??$('.zword').textContent).trim());if(!$('.pron').textContent.trim())bad.push('nopron '+$('.zword,.zletter').textContent);$('#nx').click();continue}
 st.q++;st.order+='Q';const q=$('.zq')?.dataset.q||$('.zq')?.textContent||'';
 if($('#ty')){st.type++;const h=window.__said.at(-1)[1];$('#ty').value=wrong?'zzz':h;wrong=false;$('#ck').click();if(!$('.fbar'))bad.push('type stuck');continue}
 if($('.tiles')){st.tiles++;const en=q.match(/“(.*)”/)[1];const it=l.items.find(i=>i.en===en);const T=[...document.querySelectorAll('[data-t]')];const w=it.fr.replace(/\\(.*?\\)/g,'').replace(/…/g,'').trim().replace(/\\s*[?!.]+$/,'').split(/\\s+/);for(const x of w){const b=T.find(t=>!t.disabled&&cl(t.textContent)===x);if(!b){bad.push('tile '+x);break}b.click()}$('#ck').click();if(!$('.fbar.good'))bad.push('tiles wrong '+en);continue}
 const ch=[...document.querySelectorAll('.choice')];if(ch.length<2)bad.push('few '+q);if(new Set(ch.map(c=>c.textContent)).size!==ch.length)bad.push('dup '+q);
 if($('#hear')&&l.kind!=='letter'){}
 ch[0].click();if(!$('.choice.right'))bad.push('noright '+q);
}
if(!$('.bigicon'))bad.push('never ended');return {st,bad}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    p=page(b,{'v':1,'settings':{'theme':'auto','rate':.9,'newPerDay':10,'teacher':'device'}},ms=1);p.goto(U);p.wait_for_selector('.home')
    tot={}
    for l in Z:
        r=p.evaluate(JS_LESSON,[l['id'],True])
        if r['bad']:print(l['id'],r['bad'][:4])
        o=r['st']['order']
        if l['id'] in('n01','z01','z27','z40'):print(l['id'],o)
        if not re.match('G?P+',o) or ('T' in o and o.index('T')<o.rindex('L')):print('order?',l['id'],o)
        for k in('guess','learn','q','type','tiles','try'):tot[k]=tot.get(k,0)+r['st'].get(k,0)
    print(tot,p.errs,'done',p.evaluate("Object.keys(JSON.parse(localStorage['tcf-french-state-v1']).zero).length"))
    # blocks
    for x in B:
        r=p.evaluate("""async id=>{location.hash='#/build/'+id;await new Promise(r=>setTimeout(r,30));const b=(await (await fetch('data/v2/blocks.json')).json()).blocks.find(x=>x.id===id);const $=s=>document.querySelector(s);const cl=s=>s.replace(/\\u00a0/g,' ');$('#nx').click();let n=0,bad=[];
        for(let g=0;g<60;g++){if($('.bigicon'))break;if($('#next')){$('#next').click();continue}if($('.pieces')){if(!$('.pron').textContent.trim())bad.push('nopron');$('#nx').click();continue}
        n++;const en=$('.askline').textContent;let hit;for(const f of b.f)for(const p of b.p)if(f[1].replace('{}',p[1])===en)hit=[f,p];if(!hit){bad.push('?'+en);break}const [a,z]=hit[0][0].split('{}').map(s=>s.trim());const w=[a,hit[1][0],z.replace(/\\s*[.?!]$/,'').trim()].filter(Boolean);for(const x of w){const t=[...document.querySelectorAll('[data-t]')].find(t=>!t.disabled&&cl(t.textContent)===x);if(!t){bad.push('tile '+x);break}t.click()}$('#ck').click();if(!$('.fbar.good'))bad.push('wrong '+en)}
        if(!$('.bigicon'))bad.push('noend');return bad}""",x['id'])
        if r:print(x['id'],r[:4])
    for s in SC:
        r=p.evaluate("""async id=>{location.hash='#/scene/'+id;await new Promise(r=>setTimeout(r,30));const $=s=>document.querySelector(s);if(!$('.chat'))return 'closed';$('#nx').click();for(let g=0;g<40;g++){if($('.bigicon'))return '';const c=$('.choice:not(:disabled)');if(c){c.click();$('#nx').click();continue}$('#nx').click()}return 'noend'}""",s['id'])
        if r:print(s['id'],r)
    # ear
    p.goto(U+'#/ear/z10');p.reload();p.wait_for_selector('#ePlay');p.evaluate("()=>{const o=setTimeout;window.setTimeout=(f,t,...a)=>o(f,Math.min(t,2),...a)}");p.click('#ePlay');p.wait_for_selector('.bigicon',timeout=30000);print('ear said',p.evaluate("__said.length"),p.evaluate("__said.slice(0,9)"))
    p.goto(U+'#/ear/mix');p.wait_for_timeout(200);print('mix',p.locator('#ePlay').count())
    # feed
    p.goto(U+'#/feed');p.reload();p.wait_for_selector('.fcard')
    kinds=[]
    for i in range(45):
        p.evaluate("i=>document.querySelector(`[data-i=\"${i}\"]`).scrollIntoView()",i);p.wait_for_timeout(60)
        kinds.append(p.evaluate("""i=>{const c=document.querySelector(`[data-i="${i}"]`);const f=c.querySelector('.fin');return [f.className&&(c.querySelector('.fch')?'quiz':c.querySelector('.fsum')?'build':c.querySelector('.fbig')?'letter':c.querySelector('.fk')?.textContent||'word'),f.scrollHeight>c.clientHeight||f.scrollWidth>f.clientWidth+1]}""",i))
    from collections import Counter
    print(Counter(k[0] for k in kinds),'overflow',[k for k in kinds if k[1]]);print('feed saved',p.evaluate("Object.keys(JSON.parse(localStorage['tcf-french-state-v1']).feed||{}).length"))
    p.evaluate("()=>{const r=Date.now;Date.now=()=>r()+16*60e3}")
    for i in range(45,58):p.evaluate("i=>document.querySelector(`[data-i=\"${i}\"]`)?.scrollIntoView()",i);p.wait_for_timeout(60)
    print('time card',p.locator('text=minutes in the Feed').count(),p.errs)
    # all routes, three stages, phone width overflow
    R='today words wordlist practice listening reading speaking writing mistakes fix placement mock timed progress settings credits zero grammar lesson/today drills real shadow repeat questions record feed build scene ear challenge road zero/z20 build/b02 scene/s05 ear/z12'.split()
    ids=[l['id'] for l in Z]
    for name,st in [('new',state(0)),('oldz01',state(['z01','z02'])),('s1',state(41)),('full',{'v':1,'path':'some'}),('s2',state(41,stage2At='2026-12-20',placement={'date':'2026-12-20','listening':200,'reading':200,'writing':4,'speaking':4}))]:
      for w in(360,1280):
        q=page(b,st,w=w,ms=1);q.goto(U);q.wait_for_selector('.home')
        for r in R:
            q.goto(U+'#/'+r);q.wait_for_timeout(70)
            o=q.evaluate("[document.documentElement.scrollWidth-innerWidth,document.querySelector('#view').textContent.trim().length, (document.body.innerText.match(/[\\u{1F300}-\\u{1FAFF}\\u{2300}-\\u{23FF}\\u{26A0}]/gu)||[]).join('')]")
            if o[0]>0 or o[1]<20 or o[2]:print(name,w,r,o)
            if q.errs:print(name,w,r,q.errs[:2]);q.errs.clear()
        q.context.close()
    # no voice at all → clips
    n=page(b,state(20),mock=False);n.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(){},addEventListener(){}}});window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push(this.src);return o.call(this)}")
    n.goto(U+'#/build/b01');n.wait_for_selector('#nx');n.click('#nx');n.wait_for_timeout(300);n.click('#hear');n.wait_for_timeout(300);print('clips',n.evaluate('__p'),n.errs)
