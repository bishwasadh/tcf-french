import sys; sys.path.insert(0,'/tmp')
from chk import *; import re,unicodedata,pickle,warnings; warnings.filterwarnings('ignore')
from piper import PiperVoice, SynthesisConfig; import scipy.signal as S
v=PiperVoice.load('/tmp/sv/vits-piper-fr_FR-siwis-medium/fr_FR-siwis-medium.onnx')
V={'a':('a',r'ah+|a+h?|ha+'),'é':('e',r'[eéè]+h?|et|hé+|eh+|ay|hey|a'),'i':('i',r'i+|e+|hi+|y|ye|ee+|he|il|ils'),'o':('o',r'o+h?|oh+|eau|au|ho'),'ou':('u',r'ou+h?|où|oo+h?|ooh|who|hou'),'an':('ɑ̃',r'an|en|ah?n|on|ans|han|ant|hen'),'on':('ɔ̃',r'on|ont|hon|own|ong|oh?n'),'hein':('ɛ̃',r'hein|un|in|ain|ah?n|an|1|hun|and'),
'e':('ø',r'euh?|e+uh|eux|uh+|oeufs|heu|e'),'u':('y',r'u+h?|eu|hue|ue|you|eue|e+w?|hu'),'bé':('be',r'b|bé+|bay|be+|baie|b[eé]h?'),'cé':('se',r'c|c[eé]+|say|ses|ces|c.?est|s[eé]'),'dé':('de',r'd|dé+|day|des|d[eé]'),'effe':('ɛf',r'f|eff?e?s?|euf'),'gé':('ʒe',r'g|gé|j.?ai|jay|j|gay|jet|geai'),'ache':('aʃ',r'h|ha?ches?|ash|ache'),
'ji':('ʒi',r'j|ji+|gi|gy|jee|j.?y|g'),'ka':('ka',r'k|ka+h?|cas?|car|cat|kah'),'elle':('ɛl',r'l|elles?|el+|hell|ale'),'emme':('ɛm',r'm|ai?me?|em+e?|hem|aim'),'enne':('ɛn',r'n|en+e?|haine|an+e|aine'),'pé':('pe',r'p|pé+|pay|paix|pe+|paie'),'ku':('ky',r'q|cul?|queue?|ku|kue|cue'),'erre':('ɛʁ',r'r|air|erre|ère|er+|hair|aire'),'esse':('ɛs',r's|es+e?|est-ce|esse?'),
'té':('te',r't|té+|tay|the|thé|tes|t[eé]'),'vé':('ve',r'v|vé+|vais|vay|v[eé]'),'double vé':('dublə ve',r'w|double.?(v|v[eéè]|vais|vay)'),'ixe':('iks',r'x|ix|ixe?|eeks|hicks|its'),'i grec':('i ɡʁɛk',r'(i|y|e+|hi).?gr(e|è|é)(c|cs|que|cque|ck)|y'),'zède':('zɛd',r'z|z[eéèa]i?d+e?s?|zed')}
nrm=lambda t: re.sub(r"[^\w' ]",'',t.lower()).strip()
def syn(ph,ls,ns):
    r=v.phoneme_ids_to_audio(v.phonemes_to_ids(list(ph)),SynthesisConfig(length_scale=ls,noise_scale=ns,noise_w_scale=.2)); r=r[0] if isinstance(r,tuple) else r; return np.asarray(r,np.float32).ravel()
def trim(a,th=.04):
    e=np.sqrt(np.convolve(a*a,np.ones(220)/220,'same')); i=np.where(e>e.max()*th)[0]; a=a[max(0,i[0]-200):i[-1]+400].copy(); n=min(300,len(a)//4); a[:n]*=np.linspace(0,1,n); m=min(1200,len(a)//3); a[-m:]*=np.linspace(1,0,m); return a/max(1e-6,abs(a).max())*.8

def segs(a):
    e=np.sqrt(np.convolve(a*a,np.ones(500)/500,'same')); m=e>e.max()*.06; ch=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0])); L=[(x,y) for x,y in zip(ch[::2],ch[1::2]) if y-x>2500]; return [a[max(0,x-150):y+300] for x,y in L]
out={}
V['an']=('ɑ̃',V['an'][1]+'|ah|on'); V['on']=('ɔ̃',V['on'][1]+'|oh'); V['hein']=('ɛ̃',V['hein'][1]+'|a|ah|en|eh'); V['ku']=('ky',r'q|cul?|que+u?|ku+|kue|cue|coup?|kew'); V['ka']=('ka',V['ka'][1]+'|ca|cah|co|kha|qua')
for k,(p,ok) in V.items():
    c=[]; A=[]
    vow=p[-1] in 'aeiouyø\u0303'
    for ls in (1.5,2.0):
        for pat in (['{}ː.','ˈ{}ː!'] if vow else ['{}.','{}!'])+['{}!']: A.append((pat,ls,syn(pat.format(p),ls,.2)))
        for tr in ('{0}, {0}, {0}.','{0}. {0}. {0}.'): 
            for j,g in enumerate(segs(syn(tr.format(p),ls,.25))): A.append((tr+str(j),ls,g))
    for pat,ls,a in A:
        a=trim(a)
        if not .25<len(a)/22050<1.4: continue
        b=S.resample_poly(a,320,441).astype(np.float32); f,e=nrm(asr(b,'fr')),nrm(asr(b,'en')); c.append((2*bool(re.fullmatch(ok,f))+bool(re.fullmatch(ok,e)),len(a)/22050,pat,ls,f,e,a))
    c.sort(key=lambda x:(-x[0],-min(x[1],.8))); out[k]=c; pickle.dump(out,open('/tmp/cand.pkl','wb')); print(k,sum(x[0]==3 for x in c),'of',len(c),[(x[0],round(x[1],2),x[2],x[3],x[4],x[5]) for x in c[:4]],flush=True)
print('END',flush=True)
