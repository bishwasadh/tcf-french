"""How the mouth moves in every voice clip: data/v2/mouths.json, one letter for every 40 ms of the clip.
P lips closed (p b m) · F f v · S s z · T t d n l · J ch j · K k g r · A · E é è e · I · O · U ou u eu · _ rest.
The sounds of the sentence come from espeak-ng; an open model that hears French sounds (Cnam-LMSSC/wav2vec2-french-phonemizer, MIT) finds when each one is said.
python tools/mouths/mouths.py <folder of the model> [part of parts, for example 0/2]    Clips that are in the list already are left out.
Needs: pip install torch transformers phonemizer espeakng-loader, and ffmpeg."""
import sys,os,json,subprocess,re,glob
import numpy as np,torch
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=ROOT+'/data/v2/'
MODEL=sys.argv[1];part,parts=map(int,(sys.argv[2] if len(sys.argv)>2 else '0/1').split('/'));torch.set_num_threads(max(1,4//parts))
OUT=V+'mouths.json' if parts==1 else f'/tmp/mouths-{part}.json'
from transformers import Wav2Vec2ForCTC
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer.backend import EspeakBackend
SH={**dict.fromkeys('pbm','P'),**dict.fromkeys('fv','F'),**dict.fromkeys('sz','S'),**dict.fromkeys('tdnlɲðθ','T'),**dict.fromkeys('ʃʒj','J'),**dict.fromkeys('kɡʁŋrxhɹ','K'),
    **dict.fromkeys('aɑɐʌ','A'),**dict.fromkeys('eɛəœɜ','E'),**dict.fromkeys('iɪ','I'),**dict.fromkeys('oɔɒ','O'),**dict.fromkeys('uywøʊ','U')}
voc=json.load(open(MODEL+'/vocab.json'));PAD=voc['[PAD]'];net=Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
def sound(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout;return np.frombuffer(b,'<i2').astype('float32')/32768
def align(lp,ids):      # the best way through the sentence: every sound once, silence (PAD) between them
    seq=[PAD]
    for i in ids:seq+=[i,PAD]
    T,N=len(lp),len(seq);D=np.full(N,-1e9);D[0]=lp[0,PAD];D[1]=lp[0,seq[1]];B=np.zeros((T,N),'int8');E=lp[:,seq];odd=np.arange(N)%2==1;same=np.zeros(N,bool);same[3::2]=np.array(seq[3::2])==np.array(seq[1:-2:2])
    for t in range(1,T):
        a=np.r_[-1e9,D[:-1]];b=np.r_[-1e9,-1e9,D[:-2]];b=np.where(odd&~same,b,-1e9);c=np.stack([D,a,b]);k=c.argmax(0);B[t]=k;D=c[k,np.arange(N)]+E[t]
    n=N-1 if D[N-1]>=D[N-2] else N-2;path=np.zeros(T,int)
    for t in range(T-1,-1,-1):path[t]=n;n-=int(B[t,n])
    return path
def mouth(f,ipa):
    x=sound(f);chars=[c for c in ipa if c in voc and c in SH]
    if len(x)<1600 or not chars:return None
    with torch.no_grad():lp=net(torch.tensor((x-x.mean())/(x.std()+1e-6))[None]).logits[0].log_softmax(-1).numpy()
    if len(lp)<len(chars)+2:return None
    p=align(lp,[voc[c] for c in chars]);T=len(p);mid=np.array([np.where(p==2*i+1)[0].mean() for i in range(len(chars))])
    fr=np.array([x[int(i*320):int(i*320)+400] for i in range(T)],dtype=object);e=np.array([np.sqrt((q.astype('float32')**2).mean()) if len(q) else 0 for q in fr]);loud=e>max(.004,np.percentile(e,95)*.05)
    out=[]
    for t in range(0,int(np.ceil(len(x)/640))):
        u=t*2+2.5              # the mouth is a little ahead of the sound
        j=int(np.abs(mid-u).argmin());d=abs(mid[j]-u);k=min(T-1,int(u));c=SH[chars[j]]
        out.append('_' if d>14 or (d>3 and not loud[max(0,k-2):k+3].any()) else c)
    return re.sub('_+$','',''.join(out))
voices=json.load(open(V+'voices.json'));E=EspeakBackend('fr-fr',preserve_punctuation=False,with_stress=False)
old=json.load(open(V+'mouths.json')) if os.path.exists(V+'mouths.json') else {'step':40,'w':{},'m':{}}
exam=json.load(open(V+'exam-voices.json'));lines={}      # the recorded lines of the talks, the listening questions and the mock tests
def look(o):
    if isinstance(o,dict):
        if o.get('id') in exam['items'] and isinstance(o.get('lines'),list):lines[o['id']]=o['lines']
        for v in o.values():look(v)
    elif isinstance(o,list):
        for v in o:look(v)
for f in sorted(glob.glob(ROOT+'/data/*.json')+glob.glob(V+'*.json')):look(json.load(open(f)))
first={l['fr'] for s in json.load(open(V+'scenes.json'))['scenes'] for l in s['lines']}
place=lambda k,n:('exam',n.split('/')[-1]) if '/' in n else (k,n)      # a word that lies in the folder of the exam clips is looked up there (js/people.js)
jobs=[(*place(k,n),t) for k in 'wm' for t,n in voices[k]['files'].items() if t[0]!='~'];jobs=[(k,t,n) for k,n,t in jobs if n[:-4] not in old.get(k,{})];
for k in ('exam',):new_=old.setdefault(k,{});jobs+=[(k,l[1],n) for t,L in lines.items() if len(L)==len(exam['items'][t]) for l,n in zip(L,exam['items'][t]) if n and n[:-4] not in new_]
jobs.sort(key=lambda j:(j[1] not in first,j[0]!='exam'));jobs=jobs[part::parts]
new=old if parts==1 else {'step':40,'w':{},'m':{},'exam':{}}
def keep():json.dump(new,open(OUT,'w'),separators=(',',':'),sort_keys=True)
for a in range(0,len(jobs),100):
    B=jobs[a:a+100];I=E.phonemize([t for _,t,_ in B],strip=True)
    for (k,t,n),ipa in zip(B,I):
        m=mouth(ROOT+'/'+(exam if k=='exam' else voices[k])['dir']+n,ipa)
        if m:new[k][n[:-4]]=m
    keep();print(a+len(B),'of',len(jobs),flush=True)
