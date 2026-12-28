"""Makes the photos of the word cards: data/pic/words/*.webp and data/v2/photos.json, and the page with the names of all photographers (data/credits-photos.html).
The list is photos.csv: "word:<name of the drawn thing in js/art.js>" or "place:<talk>", and the picture of Open Images (Flickr photos, CC BY 2.0).
python words.py [folder for the big photos]      Photos that are not in the folder yet are fetched."""
import csv,glob,hashlib,html,io,json,os,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageOps
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));DIR=ROOT+'/data/pic/words/'
BIG=sys.argv[1] if len(sys.argv)>1 else '/tmp/photos';W,H=640,480
def cut(im,w,h,name):      # tall things on white stay whole
    a,b=im.size;edge=[im.getpixel(p) for p in((2,2),(a-3,2),(2,b-3),(a-3,b-3))]
    if a/b<w/h-.05 and min(min(p) for p in edge)>232:
        s=ImageOps.contain(im,(w,h),3);o=Image.new('RGB',(w,h),tuple(sum(p[k] for p in edge)//4 for k in range(3)));o.paste(s,((w-s.width)//2,0));return o
    return ImageOps.fit(im,(w,h),3,centering=(.5,.35 if a<b else .5))
def save(im,part,q):
    f=io.BytesIO();im.save(f,'webp',quality=q,method=6);b=f.getvalue();n=f'{part}-{hashlib.sha256(b).hexdigest()[:6]}.webp'
    if not os.path.exists(DIR+n):open(DIR+n,'wb').write(b)
    return n
# Only a part of the photo: from the left, from the top, to the right, to the bottom, from 0 to 1.
PART={'bill':(.08,.42,1,.93),'leg':(0,.17,1,.83),'cigarette':(.18,0,1,1),'dirty':(.13,.46,.79,.83),'owl':(.08,0,.98,1),'glass':(.38,0,1,.95),'handshake':(.27,.62,.71,1),'form':(.33,0,1,.62),'spray':(0,.14,1,.71),'charger':(.04,.02,.96,.68),'plaster':(.05,.30,.75,.88),'pothole':(.15,.12,1,1),'radiator':(0,.22,1,.98),'trophy':(0,.24,1,.71),'bucket':(0,.04,1,.62)}      # name: (left, top, right, bottom), from 0 to 1
def one(r):
    name,i,part=r[0].split(':')[1],r[1],r[2];p=f'{BIG}/{i}.jpg'
    if not os.path.exists(p):subprocess.run(['curl','-sf','-m','60','-o',p,f'https://open-images-dataset.s3.amazonaws.com/{part}/{i}.jpg'],check=True)
    im=ImageOps.exif_transpose(Image.open(p)).convert('RGB');x=PART.get(name)
    if name=='bucket':im=im.rotate(-90,expand=True)      # the photo lies on its side
    if x:im=im.crop((int(x[0]*im.width),int(x[1]*im.height),int(x[2]*im.width),int(x[3]*im.height)))
    b=cut(im,W,H,name);return name,save(b,name,74),save(ImageOps.fit(b,(168,168),3),name+'-t',76)
if __name__=='__main__':
    os.makedirs(DIR,exist_ok=True);os.makedirs(BIG,exist_ok=True);R=list(csv.reader(open(HERE+'/photos.csv')))[1:]
    with ProcessPoolExecutor(4) as p:L=list(p.map(one,[r for r in R if r[0].startswith('word:')]))
    used={f for x in L for f in x[1:]}
    for f in glob.glob(DIR+'*.webp'):
        if os.path.basename(f) not in used:os.remove(f)
    json.dump({'dir':'data/pic/words/','of':{n:[a,b] for n,a,b in L}},open(ROOT+'/data/v2/photos.json','w'),separators=(',',':'))
    e=html.escape;rows=''.join(f'<li>{e(r[0].split(":")[1])}: <a href="{e(r[4])}">{e(r[5] or "photo")[:80]}</a>, {e(r[3])}</li>' for r in R)
    open(ROOT+'/data/credits-photos.html','w').write(f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Photographers</title><style>body{{font:16px/1.5 system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:16px;overflow-wrap:anywhere}}@media(prefers-color-scheme:dark){{body{{background:#111;color:#eee}}a{{color:#9cf}}}}</style><h1>The photos and their photographers</h1><p>{len(R)} photos from Flickr, found with Open Images. Licence of every photo: <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. They were cut to size; behind the people who talk they are also made soft and lighter or darker. First the name of the thing or the talk, then the photo and the photographer.</p><ul>{rows}</ul></html>\n')
    print(len(L),'photos',sum(os.path.getsize(f) for f in glob.glob(DIR+'*'))//1024,'KB')
