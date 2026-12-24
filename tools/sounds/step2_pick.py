s=open('/tmp/gen2.py').read(); exec(s[:s.index("for k,(p,ok) in V.items():")])
import time
C=pickle.load(open('/tmp/cand.pkl','rb')); FIN={}
def stretch(a,t):
    d=len(a)/22050
    if d>=t: return a
    r=max(.62,d/t); q=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','22050','-ac','1','-i','-','-af',f'atempo={r}','-f','f32le','-'],input=a.astype(np.float32).tobytes(),capture_output=True).stdout; return trim(np.frombuffer(q,np.float32).copy())
def dipcut(a):   # drop a stray sound before the stop consonant: start again just before the last silence's burst
    w=110; e=np.array([np.sqrt((a[i:i+w]**2).mean()) for i in range(0,len(a)-w,w)]); half=e[:int(len(e)*.6)]; q=np.flatnonzero(half<e.max()*.06); q=q[q>3]
    return a[max(0,(q[-1]-2)*w):] if len(q) else a
ORD={'ku':(r'q|cul?s?|que+u?s?|ku+|kue|cue+|kew|k|coup?|quu|qu',),'ka':(r'k|ka+h?|cas?|car|ca+h?|cat|kah|qua|quoi|cut|cuts?|c',)}
def score(a,ok):
    b=S.resample_poly(a,320,441).astype(np.float32); f,e=nrm(asr(b,'fr')),nrm(asr(b,'en')); return 2*bool(re.fullmatch(ok,f))+bool(re.fullmatch(ok,e)),f,e
REC={'i':('{}.',2.0,0),'ou':('{}.',1.6,0),'an':('{}!',1.3,0),'on':('{}ː.',1.0,0),'e':('ˈ{}ː!',1.5,0),'u':('{}ː.',2.0,0),'ka':('ˈ{}ː!',2.0,1),'ku':('ˈ{}ː!',2.0,1),'té':('ˈ{}ː!',2.0,1),'pé':('ˈ{}ː!',2.0,1),'zède':('{0}, {0}, {0}.',2.0,2),'cé':('{}!',1.5,0),'hein':('ˈ{}ː!',2.0,0)}
for k,(p,ok) in V.items():
    ok=ORD.get(k,(ok,))[0]; best=None; t0=time.time(); tgt=.6 if len(p)<=2 else .55
    if k=='an': ok=r'an|en|on|ah?n|han|ans|hon'
    if k=='on': ok=r'on|ont|hon|oh?n|own|ong|onh'
    if k=='hein': ok=r'hein|un|in|ain|an|ah|1|hun|and|a|ah?n'
    pool=[c[6] for c in C.get(k,[]) if c[0]==3][:5] if k not in ('on','hein') else []
    def gen():
        yield from pool
        if k in REC:
            pat,ls,cut=REC[k]
            for n in range(9):
                a=syn(pat.format(p) ,ls*(1 if n<6 else .85),.15+.05*(n%4))
                if cut==2:
                    for g in segs(a): yield trim(g)
                else:
                    a=trim(a); yield trim(dipcut(a)) if cut else a
    for a in gen():
        if len(a)<4000: continue
        z=stretch(a,tgt); r=score(z,ok); 
        if best is None or r[0]>best[0][0] or (r[0]==best[0][0]==3 and len(z)>len(best[1])*1.15): best=(r,z)
        if best[0][0]==3 and (len(best[1])>tgt*22050*.9 or time.time()-t0>12): break
        if time.time()-t0>22: break
    FIN[k]=best; pickle.dump(FIN,open('/tmp/fin.pkl','wb')); print(k,best[0],round(len(best[1])/22050,2),flush=True)
print('END',flush=True)
