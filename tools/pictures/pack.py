"""Makes the small files for the app: data/pic/live/*.webp and data/v2/live.json, from the layers of layers.py and the photos of places.py.
python pack.py <folder with the people> <folder with the photos>      Places whose people are not drawn yet are left out."""
import sys,os,json,hashlib,glob
import numpy as np
from PIL import Image,ImageFilter,ImageOps,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from places import PLACES,AT,BEHIND
from cast import CAST
ROOT=os.path.dirname(os.path.dirname(HERE));DIR=ROOT+'/data/pic/live/';LIST=ROOT+'/data/v2/live.json'
PEOPLE,PHOTOS=sys.argv[1:3];os.makedirs(DIR,exist_ok=True);W,H=960,720;SH='PFSTJKAEIOU';used=set()
def grade(im):
    a=np.asarray(im.convert('RGBA')).astype('float32');c=a[...,:3]/255
    c=(c-.5)*1.12+.5+.035;g=c@np.array([.299,.587,.114],'float32');c=g[...,None]+(c-g[...,None])*1.08
    a[...,:3]=np.clip(c,0,1)*255;return Image.fromarray(a.astype('uint8'),'RGBA')
def ramp(h,y0,y1):      # 0 above y0, 1 below y1
    t=np.clip((np.arange(h)-y0)/max(1,y1-y0),0,1);return (t*t*(3-2*t))[:,None]
def mul(im,m):
    a=np.asarray(im).copy();a[...,3]=(a[...,3]*m).astype('uint8');return Image.fromarray(a,'RGBA')
def soft(w,h,b):      # edges that fade, so that a patch has no seam
    x=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/b,0,1);y=np.clip(np.minimum(np.arange(h),h-1-np.arange(h))/b,0,1);return np.outer(y,x)
def save(im,part,q=82,rgb=False):
    im=im.convert('RGB') if rgb else im;t=f'/tmp/{os.getpid()}-{part}.webp';im.save(t,quality=q,method=6,alpha_quality=88);b=open(t,'rb').read();os.remove(t)
    n=f'{part}-{hashlib.sha256(b).hexdigest()[:8]}.webp';used.add(n)
    if not os.path.exists(DIR+n):open(DIR+n,'wb').write(b)
    return n
def person(name):
    src=f'{PEOPLE}/{name}/';q=json.load(open(src+'info.json'));im=grade(Image.open(src+'all.png'));u=q['u'];chin=q['lip'][1]+u*.62;neck=q['pivot'][1]
    body=mul(im,ramp(H,chin-u*.35,chin-u*.1));head=mul(im,1-ramp(H,chin+u*.12,max(chin+u*.4,neck)));b1,b2=body.getbbox(),head.getbbox()
    d={'sex':'w' if 'Female' in q['who'] else 'm','body':[save(body.crop(b1),name+'-b'),*b1[:2]],'head':[save(head.crop(b2),name+'-h',86),*b2[:2]],'pivot':[round(x) for x in q['pivot']],'lip':[round(x) for x in q['lip']],'u':round(u)}
    x0,y0,x1,y1=q['mouth'];w,h=x1-x0,y1-y0;s=Image.new('RGBA',(w*4,h*3))
    fit=lambda i:i if i.size==(w,h) else i.resize((w,h))
    for i,c in enumerate(SH):
        c=mul(fit(grade(Image.open(f'{src}{c}.png'))),soft(w,h,9));c=mul(c,1-ramp(h,chin+u*.12-y0,max(chin+u*.4,neck)-y0));s.paste(c,((i%4)*w,(i//4)*h))
    d['mouth']=[save(s,name+'-m',84),x0,y0,w,h];x0,y0,x1,y1=q['eyes'];w,h=x1-x0,y1-y0;s=Image.new('RGBA',(w*2,h))
    for i,c in enumerate(('half','blink')):s.paste(mul(fit(grade(Image.open(f'{src}{c}.png'))),soft(w,h,7)),(i*w,0))
    d['eyes']=[save(s,name+'-e',84),x0,y0,w,h]
    if 'whole' in q:      # the glad and the sorry face
        x0,y0,x1,y1=q['whole'];w,h=x1-x0,y1-y0;s=Image.new('RGBA',(w*2,h))
        for i,c in enumerate(('glad','sorry')):c=mul(fit(grade(Image.open(f'{src}{c}.png'))),soft(w,h,12));c=mul(c,1-ramp(h,chin+u*.12-y0,max(chin+u*.4,neck)-y0));s.paste(c,(i*w,0))
        d['moods']=[save(s,name+'-g',84),x0,y0,w,h]
    return d,im,q
def photo(name,place):      # out of focus, as behind people who are near; neither too dark nor too bright for them
    f=(glob.glob(f'{HERE}/bg/{name}*')+glob.glob(f'{PHOTOS}/{name}*'))[0];im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');w,h=im.size
    x,y,z=AT.get(place,(None,None,1));k=min(w,h*4/3)*z;kh=k*.75;l=(w-k)/2 if x is None else x*w;t=(h-kh)*.4 if y is None else y*h
    im=im.crop((int(l),int(t),int(l+k),int(t+kh))).resize((W,H),3).filter(ImageFilter.GaussianBlur(7))
    a=np.asarray(im).astype('float32')/255;m=a.mean();g=np.clip(np.log(.52)/np.log(max(.05,m)),.55,1.25);a=a**g;a=a*.92+.05
    return Image.fromarray((np.clip(a,0,1)*255).astype('uint8')),os.path.basename(f)
done={};L={'dir':'data/pic/live/','people':{},'places':{},'solo':{},'faces':{}}
def who(n):
    if n not in done:done[n]=person(n);L['people'][n]=done[n][0]
    return done[n]
def near(im,q):      # for the lists: the head and shoulders of the other person
    r=int(q['u']*4);x,y=int(q['head'][0]),int(q['lip'][1]+q['u']*.7);l=max(0,min(W-2*r,x-r));t=max(0,min(H-2*r,y-r));return im.crop((l,t,l+2*r,t+2*r))
photos={}
for name,(ph,pp) in PLACES.items():
    pp=pp.split()
    if not all(os.path.exists(f'{PEOPLE}/{n}/info.json') for n in pp):print('not yet',name,pp);continue
    bg,photos[name]=photo(ph,name);full=bg.convert('RGBA')
    for n in pp:full.alpha_composite(who(n)[1])
    L['places'][name]={'bg':save(bg,name+'-bg',70,True),'who':pp,'still':save(full,name,76,True),'thumb':save(near(full,done[pp[-1]][2]).resize((168,168),3),name+'-t',78,True)}
    for n in pp:      # the round face beside what somebody says
        if 'face' in done[n][0]:continue
        q=done[n][2];r=int(q['u']*2.5);cx,cy=int(q['head'][0]),int(q['lip'][1]-q['u']*.65);x0,y0=max(0,min(W-2*r,cx-r)),max(0,min(H-2*r,cy-r));done[n][0]['face']=save(full.crop((x0,y0,x0+2*r,y0+2*r)).resize((144,144),3),n+'-f',80,True)
for n in [k for k,v in CAST.items() if v['side']=='front']:      # people alone: p1 to p8 move, the others are one picture for a word
    if not os.path.exists(f'{PEOPLE}/{n}/info.json'):print('not yet',n);continue
    q=json.load(open(f'{PEOPLE}/{n}/info.json'));k=n.replace('w-','')
    if CAST[n].get('one'):im=grade(Image.open(f'{PEOPLE}/{n}/all.png'))
    else:L['solo'][n],im,q=person(n)
    full=photo(BEHIND.get(k,BEHIND['']),n)[0].convert('RGBA');full.alpha_composite(im);r=int(q['u']*2.4);cx,cy=int(q['pivot'][0]),int(q['lip'][1]-q['u']*.55);r=min(r,cx,W-cx);t=max(0,cy-r)
    if 'lens' in CAST[n]:cx,r,t=W//2,H//2,0      # not the face: the middle of the picture
    L['faces'][k]=[save(full.resize((640,480),3),n+'-w',78,True),save(full.crop((cx-r,t,cx+r,t+2*r)).resize((168,168),3),n+'-wt',78,True)]
# Things that carry a word (signs.py), with something out of focus behind them
FONT='/usr/share/fonts/opentype/inter/Inter-Bold.otf'      # any bold font
SIGNS={'wsign':'4ca716','wboard':'03cb58dfb0ecb4fd','wcine':'4f3ba5fd9898461a','wbus':'4f3ba5fd9898461a','num':'4ca716','cal':'cafe-montreal.jpg','tile1':'cafe-montreal.jpg','tile2':'cafe-montreal.jpg','tile3':'03cb58dfb0ecb4fd'};L['signs']={}
X={'x_tempo':'a1ef191eb6a6d6fe','x_shovel':'a1ef191eb6a6d6fe',**{'x_'+k:'cafe-montreal.jpg' for k in'pate butter key news'.split()},'pricetag':'2fb758af358ea115','door':'cafe-montreal.jpg',**{'x_'+k:'270a75' for k in'up arrowdown left right yes no again warn card play swap detour hush'.split()},'x_tower':'270a75',**{'x_'+k:'cafe-montreal.jpg' for k in'gum mop pacifier bsugar scraper pothole vacuum glass salt pepper scales broom plaster star battery magnet chain folder eraser syrup drop soap radiator square idcard beside onb under inb behind front vote c_red c_blue c_green c_yellow c_white c_black c_brown c_grey'.split()}}
for n,ph in {**SIGNS,**X}.items():
    p=os.environ.get('SIGNS','')+'/'+n
    if not os.path.exists(p+'.json'):print('no sign',n);continue
    o=photo(ph,n)[0].filter(ImageFilter.GaussianBlur(5))
    if n=='wcine':o=o.point(lambda v:int(v*.28))
    o=o.convert('RGBA');o.alpha_composite(Image.open(p+'.png').convert('RGBA').resize((W,H),3));
    if n in X:      # these always say the same: a word card shows them like a photo
        for k,t,col in {'pricetag':[('tag','12 $','#2b1a0e'),('pricey','950 $','#8c1410'),('percent','- 30 %','#8c1410'),('freetag','0 $','#17512b')],'door':[('opensign','OUVERT','#14532d'),('closedsign','FERMÉ','#8c1410'),('rentsign','À LOUER','#0f3f66')]}.get(n,[(n[2:],'','')]):
            q=o.copy()
            if t:x,y,w,h=json.load(open(p+'.json'))[0];f=ImageFont.truetype(FONT,200);z=min(h*H*.9/200,w*W/f.getlength(t));ImageDraw.Draw(q).text((x*W,y*H),t,fill=col,font=ImageFont.truetype(FONT,int(200*z)),anchor='mm')
            L['faces'][k]=[save(q.resize((640,480),3),k+'-w',80,True),save((q.crop((int(W/2-H*.44),0,int(W/2+H*.44),int(H*.88))) if n[:2]=='x_' and ph=='270a75' and n!='x_tower' else q.crop((120,0,840,720))).resize((168,168),3),k+'-wt',80,True)]
        continue
    L['signs'][n]=[save(o.resize((800,600),3),'sign-'+n,80,True),json.load(open(p+'.json'))]
if os.path.exists(os.environ.get('SIGNS','')+'/radio.png'):      # cut out: beside a recording where nobody is seen
    q=Image.open(os.environ['SIGNS']+'/radio.png').convert('RGBA');x0,y0,x1,y1=q.getbbox();k=max(x1-x0,y1-y0);o=Image.new('RGBA',(k,k));o.paste(q.crop((x0,y0,x1,y1)),((k-x1+x0)//2,k-y1+y0));L['cut']={'radio':save(o.resize((320,320),3),'radio-cut',84)}
def write(face,sign,text):      # the same short text on one of the things, as a picture of a word
    if sign not in L['signs']:return
    q=Image.open(DIR+L['signs'][sign][0]).convert('RGB').resize((W,H),3);x,y,w,h=L['signs'][sign][1][0];f=ImageFont.truetype(FONT,200);z=min(h*H*.80/200,w*W*.92/f.getlength(text));ImageDraw.Draw(q).text((x*W,y*H),text,fill='#1c262c' if sign=='cal' else '#f4f4ec',font=ImageFont.truetype(FONT,int(200*z)),anchor='mm')
    L['faces'][face]=[save(q.resize((640,480),3),face+'-w',80,True),save(q.crop((130,10,830,710)).resize((168,168),3),face+'-wt',80,True)]
for a in(('calnext','cal','+1'),('calback','cal','-1'),('weekend','cal','SA DI'),('halfday','cal','4 h'),('fullday','cal','8 h'),('third','wboard','1/3'),('halfpie','wboard','1/2'),('whole','wboard','100 %'),('compassS','num','S'),('compassE','num','E'),('compassO','num','O'),('code','wboard','4 7 2 9'),('thermo','wboard','20 °C')):write(*a)
if 'num' in L['signs']:
    q=Image.open(DIR+L['signs']['num'][0]).convert('RGB').resize((W,H),3);x,y,w,h=L['signs']['num'][1][0];ImageDraw.Draw(q).text((x*W,y*H),'1 2 3',fill='#fff',font=ImageFont.truetype(FONT,int(h*H*.72)),anchor='mm')
    L['faces']['num']=[save(q.resize((640,480),3),'num-w',80,True),save(q.crop((180,60,780,660)).resize((168,168),3),'num-wt',80,True)]
if 'tile3' in L['signs']:      # the alphabet
    q=Image.open(DIR+L['signs']['tile3'][0]).convert('RGB').resize((W,H),3)
    for (x,y,w,h),t,col in zip(L['signs']['tile3'][1],'Aéç',('#a3160f','#0d3f8a','#12602a')):ImageDraw.Draw(q).text((x*W,y*H),t,fill=col,font=ImageFont.truetype(FONT,int(h*H*.95)),anchor='mm')
    L['faces']['aa']=[save(q.resize((640,480),3),'aa-w',80,True),save(q.crop((130,160,830,720)).resize((210,168),3).crop((21,0,189,168)),'aa-wt',80,True)]
def pair(name,a,b,ph='cafe-montreal.jpg'):      # two people of the lessons beside each other: "nous", "ils", "elles"
    if not all(os.path.exists(f'{PEOPLE}/{n}/info.json') for n in(a,b)):return
    o=photo(ph,name)[0].convert('RGBA')
    for n,x in((b,.62),(a,.02)):im=grade(Image.open(f'{PEOPLE}/{n}/all.png'));c=im.crop((int(W*.2),0,int(W*.8),H));o.alpha_composite(c.resize((int(c.width*.94),int(H*.94)),3),(int(W*(x-.02 if x>.5 else x))-(int(W*.18) if x>.5 else 0),H-int(H*.94)))
    L['faces'][name]=[save(o.resize((640,480),3),name+'-w',78,True),save(o.crop((120,0,840,720)).resize((168,168),3),name+'-wt',78,True)]
pair('men','p1','p6');pair('women','p4','p8');pair('two','p1','p4','be4295c12eca8f8d')
if 's16' in L['places']:f=Image.open(DIR+L['places']['s16']['still']);L['faces']['talk']=[L['places']['s16']['still'],save(f.crop((120,0,840,720)).resize((168,168),3),'talk-wt',78,True)]
if 'p2' in L['solo']:      # a mouth that speaks: "A"
    q=L['solo']['p2'];o=photo('cafe-montreal.jpg','lips')[0].convert('RGBA');o.alpha_composite(grade(Image.open(f'{PEOPLE}/p2/all.png')));x0,y0,w,h=q['mouth'][1:];o.alpha_composite(grade(Image.open(f'{PEOPLE}/p2/A.png')).resize((w,h)),(x0,y0))
    x,y=q['lip'];k=q['u']*1.15;f=o.crop((int(x-k),int(y-k*.75),int(x+k),int(y+k*.75)));L['faces']['lips']=[save(f.resize((640,480),3),'lips-w',80,True),save(o.crop((int(x-k*.75),int(y-k*.75),int(x+k*.75),int(y+k*.75))).resize((168,168),3),'lips-wt',80,True)]
for a,b in(('ask','think'),('wave','hello')):      # the same face for a second thing
    if b in L['faces']:L['faces'][a]=L['faces'][b]
for f in glob.glob(DIR+'*.webp'):
    if os.path.basename(f) not in used and not os.path.basename(f).startswith('city-'):os.remove(f)
json.dump(L,open(LIST,'w'),ensure_ascii=False,separators=(',',':'));json.dump(photos,open(PHOTOS+'/used.json','w'))
print(len(L['places']),'places',sum(os.path.getsize(f) for f in glob.glob(DIR+'*'))//1024,'KB')
