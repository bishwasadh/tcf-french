from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S=1024;y,x=np.mgrid[0:S,0:S];u=(x-S/2)/(S/2);v=(y-S/2)/(S/2);r=np.hypot(u,v)
def heart(s,oy):
    U=u/s;V=-(v-oy)/s*1.05;return (U**2+(V-0.75*np.abs(U)**.8)**2)
h=heart(.62,.10);w=1/(1+np.exp((h-1)*16));ring=1/(1+np.exp((heart(.44,.06)-1)*18));core=1/(1+np.exp((heart(.29,.03)-1)*20))
rng=np.random.default_rng(3);n=np.asarray(Image.fromarray((rng.random((128,128))*255).astype('uint8')).resize((S,S),3).filter(ImageFilter.GaussianBlur(2)))/255-.5
m=np.clip(w-ring*.75+core*.8,0,1)+n*.08;m=np.clip(m,0,1)[...,None]
cre=np.array([176,98,40.])*(1-.35*np.clip(r-.55,0,1)[...,None]*2)+n[...,None]*26;mil=np.array([250,232,205.])
Image.fromarray(np.clip(cre*(1-m)+mil*m,0,255).astype('uint8')).save('/tmp/w/latte.png')
