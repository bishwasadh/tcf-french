"""Makes the small files for the app from the layers of layers.py: data/pic/live/<place>-*.webp, and the place's line in data/v2/live.json.
python pack.py <place> <folder with the layers>"""
import sys,os,json,hashlib,glob
import numpy as np
from PIL import Image,ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));DIR=ROOT+'/data/pic/live/';LIST=ROOT+'/data/v2/live.json'
name,src=sys.argv[1:3];os.makedirs(DIR,exist_ok=True)
info=json.load(open(src+'/info.json'));SH='PFSTJKAEIOU'
def grade(im):
    a=np.asarray(im.convert('RGBA')).astype('float32');c=a[...,:3]/255
    c=(c-.5)*1.12+.5+.035;g=c@np.array([.299,.587,.114],'float32');c=g[...,None]+(c-g[...,None])*1.08
    a[...,:3]=np.clip(c,0,1)*255;return Image.fromarray(a.astype('uint8'),'RGBA')
def ramp(h,y0,y1):      # 0 above y0, 1 below y1
    t=np.clip((np.arange(h)-y0)/max(1,y1-y0),0,1);return (t*t*(3-2*t))[:,None]
def mul(im,m):
    a=np.asarray(im).copy();a[...,3]=(a[...,3]*m).astype('uint8');return Image.fromarray(a,'RGBA')
for f in glob.glob(f'{DIR}{name}-*'):os.remove(f)
def save(im,part,q=82,rgb=False):
    im=im.convert('RGB') if rgb else im;t=f'/tmp/{name}-{part}.webp';im.save(t,quality=q,method=6,alpha_quality=88);b=open(t,'rb').read()
    n=f'{name}-{part}-{hashlib.sha256(b).hexdigest()[:8]}.webp';open(DIR+n,'wb').write(b);os.remove(t);return n
def soft(w,h,b):      # edges that fade, so that a patch has no seam
    x=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/b,0,1);y=np.clip(np.minimum(np.arange(h),h-1-np.arange(h))/b,0,1);return np.outer(y,x)
o={'w':info['w'],'h':info['h'],'bg':save(grade(Image.open(src+'/bg.png')),'bg',74,True)}
full=grade(Image.open(src+'/bg.png'))
if os.path.exists(src+'/fg.png'):
    im=grade(Image.open(src+'/fg.png'));b=im.getbbox();o['fg']=[save(im.crop(b),'fg'),*b]
P=[]
for k,q in enumerate(info['people']):
    im=grade(Image.open(f'{src}/p{k}.png'));full.alpha_composite(im);H=im.height;u=q['u'];chin=q['lip'][1]+u*.62;neck=q['pivot'][1]
    body=mul(im,ramp(H,chin-u*.35,chin-u*.1));head=mul(im,1-ramp(H,chin+u*.12,max(chin+u*.4,neck)));b1,b2=body.getbbox(),head.getbbox()
    d={'body':[save(body.crop(b1),f'b{k}'),*b1[:2]],'head':[save(head.crop(b2),f'h{k}',86),*b2[:2]],'pivot':[round(x) for x in q['pivot']],'lip':[round(x) for x in q['lip']],'u':round(u),'sex':'w' if 'Female' in q['who'] else 'm'}
    x0,y0,x1,y1=q['mouth'];w,h=x1-x0,y1-y0;s=Image.new('RGBA',(w*4,h*3))
    for i,c in enumerate(SH):
        c=mul(grade(Image.open(f'{src}/p{k}-{c}.png')),soft(w,h,9));c=mul(c,1-ramp(h,chin+u*.12-y0,max(chin+u*.4,neck)-y0));s.paste(c,((i%4)*w,(i//4)*h))
    d['mouth']=[save(s,f'm{k}',84),x0,y0,w,h]
    x0,y0,x1,y1=q['eyes'];w,h=x1-x0,y1-y0;s=Image.new('RGBA',(w*2,h))
    for i,c in enumerate(('half','blink')):s.paste(mul(grade(Image.open(f'{src}/p{k}-{c}.png')),soft(w,h,7)),(i*w,0))
    r=int(u*2.5);cx,cy=int(q['head'][0]),int(q['lip'][1]-u*.65);x0,y0=max(0,min(full.width-2*r,cx-r)),max(0,min(H-2*r,cy-r));d['face']=save(full.crop((x0,y0,x0+2*r,y0+2*r)).resize((144,144),3),f'f{k}',80,True)
    d['eyes']=[save(s,f'e{k}',84),x0,y0,w,h];P.append(d)
if 'fg' in o:full.alpha_composite(grade(Image.open(src+'/fg.png')))
o['people']=P;o['still']=save(full,'full',78,True);o['thumb']=save(full.crop((full.width//2-full.height//2,0,full.width//2+full.height//2,full.height)).resize((168,168),3),'t',78,True)
L=json.load(open(LIST)) if os.path.exists(LIST) else {'dir':'data/pic/live/','places':{}};L['places'][name]=o
json.dump(L,open(LIST,'w'),ensure_ascii=False,separators=(',',':'));print(name,sum(os.path.getsize(f) for f in glob.glob(f'{DIR}{name}-*'))//1024,'KB')
