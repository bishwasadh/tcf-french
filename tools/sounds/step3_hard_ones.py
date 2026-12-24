s=open('/tmp/fin.py').read(); exec(s[:s.index("for k,(p,ok) in V.items():\n    ok=ORD")])
FIN=pickle.load(open('/tmp/fin.pkl','rb'))
def tx(t,ls):
    r=[np.asarray(c.audio_float_array).ravel() for c in v.synthesize(t,SynthesisConfig(length_scale=ls,noise_scale=.3,noise_w_scale=.3))]; return np.concatenate(r).astype(np.float32)
G={'an':(['En.','An.','En !','Oh, en.'],r'an|en|ans|ah?n|han|on'),'on':(['On.','On !','Ont.','Hon.'],r'on|ont|hon|oh?n|own|ong|onh|onde?'),'ka':(['K.','Cas.','Cas !','Le cas.','Un cas.','Le K.'],r'k|ka+h?|cas?|ca+h?|cat|kah|quoi|cut'),'ku':(['Q.','Le Q.','Q !','La lettre Q.','Écu.'],r'q|qu|que+u?s?|cul?s?|ku+|kue|cue+|kew|k|coup?'),'u':(['Eu.','U.','U !','La lettre U.'],r'u|hue|eu|ue|hu|eue|you|ew')}
for k,(T,ok) in G.items():
    R=[]
    for t in T:
        for ls in (1.3,1.7,2.1):
            for n in range(3):
                a=tx(t,ls); L=segs(a); 
                if not L: continue
                g=trim(L[-1]) ; g2=trim(dipcut(L[-1])) if k in('ka','ku') else g
                for y in ([g] if g2 is g else [g,g2]):
                    if len(y)<3500: continue
                    z=stretch(y,.55); r=score(z,ok); R.append((r[0],len(z)/22050,t,ls,r[1],r[2],z))
    R.sort(key=lambda x:(-x[0],-min(x[1],.7))); print(k,[x[:6] for x in R[:5]],flush=True); FIN[k]=((R[0][0],R[0][4],R[0][5]),R[0][6])
pickle.dump(FIN,open('/tmp/fin2.pkl','wb')); print('END',flush=True)
