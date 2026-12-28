"""The city on the Progress page and after a lesson: one window for every word (cityHtml in js/road.js).
python city.py OUT [scale] draws it twice with Blender, every window dark and every window lit, and writes where each window is.
Then: python city.py OUT pack  makes data/pic/live/city-*.webp and data/v2/city.json."""
import sys,os,json,math,random
OUT=sys.argv[1];W,H=1290,645
def draw(scale):
    import bpy
    from mathutils import Vector
    from bpy_extras.object_utils import world_to_camera_view
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=random.Random(7)
    def mat(name,col,rough=.8,metal=0,noise=0,bump=0):
        m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
        if noise:
            t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise;t.inputs['Detail'].default_value=8;r=n.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.65;r.inputs['To Max'].default_value=1.25;x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs['Factor'].default_value=1;x.inputs[6].default_value=(*col,1)
            g=n.nodes.new('ShaderNodeTexCoord');n.links.new(g.outputs['Object'],t.inputs['Vector']);n.links.new(t.outputs['Fac'],r.inputs['Value']);n.links.new(r.outputs['Result'],x.inputs[7]);n.links.new(x.outputs[2],b.inputs['Base Color'])
            if bump:q=n.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=bump;n.links.new(t.outputs['Fac'],q.inputs['Height']);n.links.new(q.outputs['Normal'],b.inputs['Normal'])
        return m
    WALL=[mat('stone',(.42,.38,.33),noise=.3),mat('brick',(.30,.12,.08),noise=.5),mat('concrete',(.50,.50,.50),noise=.2),mat('dark',(.10,.11,.13),.4),mat('sand',(.55,.45,.34),noise=.3),mat('white',(.68,.68,.66),noise=.2)]
    GLASS=mat('glass',(.03,.045,.06),.08,.4);SNOW=mat('snow',(.82,.86,.92),.9,noise=.4);COPPER=mat('copper',(.16,.36,.30),.6,noise=.4);STEEL=mat('steel',(.25,.27,.3),.35,.8)
    lit=bpy.data.materials.new('lit');lit.use_nodes=True;n=lit.node_tree;b=n.nodes['Principled BSDF'];a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='c';n.links.new(a.outputs['Color'],b.inputs['Emission Color']);b.inputs['Base Color'].default_value=(.03,.045,.06,1);b.inputs['Roughness'].default_value=.12;b.inputs['Metallic'].default_value=.4;POWER=b.inputs['Emission Strength']
    V,F=[],{}      # all boxes in one mesh
    def quadbox(M,x0,x1,y0,y1,z0,z1,m,top=None):
        i=len(V);V.extend(M@Vector(p) for p in((x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)))
        F.setdefault(m.name,[]).extend(tuple(i+k for k in f) for f in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)));F.setdefault((top or m).name,[]).append(tuple(i+k for k in(4,5,6,7)))
    from mathutils import Matrix
    WIN,COL=[],[]      # window quads and their colours
    def house(x,y,w,d,floors,cols,rot,wall,kind='',fh=3.4,sill=1.1,pier=.8,own=True):
        M=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(rot),4,'Z');h=floors*fh+1.5;hw,hd=w/2,d/2
        quadbox(M,-hw+.3,hw-.3,-hd+.3,hd-.3,0,h,GLASS,SNOW)
        for f in range(floors+1):z=f*fh;quadbox(M,-hw,hw,-hd,hd,z if f else 0,z+(sill if f<floors else 1.8),wall,SNOW if f==floors else None)
        for side,n,L in(('f',cols,w),('l',max(2,round(cols*d/w)),d),('r',max(2,round(cols*d/w)),d)):
            s=L/n
            for k in range(n+1):
                c=-L/2+k*s
                if side=='f':quadbox(M,max(-hw-.12,c-pier/2),min(hw+.12,c+pier/2),-hd-.12,-hd+.3,0,h,wall)
                elif side=='l':quadbox(M,-hw-.12,-hw+.3,max(-hd,c-pier/2),min(hd,c+pier/2),0,h,wall)
                else:quadbox(M,hw-.3,hw+.12,max(-hd,c-pier/2),min(hd,c+pier/2),0,h,wall)
            for f in range(floors):
                for k in range(n):
                    c0,c1=-L/2+k*s+pier/2,-L/2+(k+1)*s-pier/2;z0,z1=f*fh+sill,(f+1)*fh;e=.27
                    q=[(c0,-hd+e,z0),(c1,-hd+e,z0),(c1,-hd+e,z1),(c0,-hd+e,z1)] if side=='f' else [(-hw+e,c1,z0),(-hw+e,c0,z0),(-hw+e,c0,z1),(-hw+e,c1,z1)] if side=='l' else [(hw-e,c0,z0),(hw-e,c1,z0),(hw-e,c1,z1),(hw-e,c0,z1)]
                    WIN.append([M@Vector(p) for p in q]);t=R.random();g=.55+.75*R.random();COL.append((1*g,(.50+.16*t)*g,(.17+.22*t)*g) if R.random()<.88 else (.75*g,.85*g,1*g))
        if kind=='copper':      # a steep green roof, like the old hotels here
            i=len(V);V.extend(M@Vector(p) for p in((-hw,-hd,h),(hw,-hd,h),(hw,hd,h),(-hw,hd,h),(-hw*.55,0,h+hd*1.5),(hw*.55,0,h+hd*1.5)));F.setdefault('copper',[]).extend([(i,i+1,i+5,i+4),(i+1,i+2,i+5),(i+2,i+3,i+4,i+5),(i+3,i,i+4)])
        if kind=='mast':quadbox(M,-hw*.45,hw*.45,-hd*.45,hd*.45,h,h+5,STEEL,SNOW);quadbox(M,-.35,.35,-.35,.35,h,h+24,STEEL)
        if kind=='box':quadbox(M,-hw*.6,hw*.4,-hd*.5,hd*.5,h,h+4,WALL[2],SNOW)
        if kind=='step':quadbox(M,-hw*.7,hw*.7,-hd*.7,hd*.7,h,h+7,wall,SNOW);quadbox(M,-hw*.4,hw*.4,-hd*.4,hd*.4,h+7,h+13,wall,SNOW)
        if kind=='gable':i=len(V);V.extend(M@Vector(p) for p in((-hw-.4,-hd-.4,h),(hw+.4,-hd-.4,h),(hw+.4,hd+.4,h),(-hw-.4,hd+.4,h),(-hw-.4,0,h+hd*.8),(hw+.4,0,h+hd*.8)));F.setdefault('snow',[]).extend([(i,i+1,i+5,i+4),(i+2,i+3,i+4,i+5)]);F.setdefault(wall.name,[]).extend([(i+1,i+2,i+5),(i+3,i,i+4)])
    # towers behind, from left to right: x, y, width, depth, floors, columns, turn, wall, roof
    for a in((-119,40,24,20,13,6,14,WALL[2],'box'),(-92,55,22,20,21,5,-10,WALL[4],'step'),(-66,35,26,20,15,6,8,WALL[1],'copper'),(-38,60,24,22,24,6,-14,WALL[3],'box'),(-12,40,22,20,19,5,12,WALL[0],'copper'),
             (14,66,26,24,27,6,9,WALL[5],'mast'),(42,42,24,20,17,6,-9,WALL[1],'box'),(67,62,22,22,26,5,16,WALL[3],'step'),(93,40,26,20,14,6,-12,WALL[0],'copper'),(118,58,22,20,20,5,-20,WALL[2],'box'),(-150,58,26,22,17,6,18,WALL[5],'step'),(150,48,26,20,12,6,8,WALL[1],'box'),(-173,44,22,20,11,5,-8,WALL[0],'box'),(176,60,24,20,17,5,-14,WALL[3],'box')):house(*a[:8],kind=a[8],fh=3.7,sill=1.3,pier=1.1)
    x=-178
    while x<178:      # the old port in front: low stone and brick houses with snow on the roofs
        w=R.uniform(13,19);house(x+w/2,8+R.uniform(-1,1),w-.6,12,R.choice((2,3,3,4)),round(w/4),R.uniform(-3,3),R.choice((WALL[0],WALL[1],WALL[4],WALL[0])),R.choice(('gable','','gable')),fh=3.6,sill=1.4,pier=1.7);x+=w
    names=list(F);me=bpy.data.meshes.new('town');faces=[f for k in names for f in F[k]];me.from_pydata([tuple(v) for v in V],[],faces);ob=bpy.data.objects.new('town',me);S.collection.objects.link(ob)
    for k in names:me.materials.append(bpy.data.materials[k])
    idx=[i for i,k in enumerate(names) for _ in F[k]];me.polygons.foreach_set('material_index',idx);me.update()
    wm=bpy.data.meshes.new('windows');wm.from_pydata([tuple(p) for q in WIN for p in q],[],[(4*i,4*i+1,4*i+2,4*i+3) for i in range(len(WIN))]);at=wm.color_attributes.new('c','FLOAT_COLOR','CORNER')
    for i,c in enumerate(COL):
        for k in range(4):at.data[4*i+k].color=(*c,1)
    wm.materials.append(lit);wo=bpy.data.objects.new('windows',wm);S.collection.objects.link(wo)
    # the mountain behind the town, with bare trees and snow
    n=170;hv=[];hf=[]
    for j in range(40):
        for i in range(n):
            x=(i/(n-1)-.5)*760;y=330+j*7;r=j/39;z=(135*math.exp(-((x+80)/140)**2)+84*math.exp(-((x-140)/110)**2)+20)*math.sin(min(1,r*1.5)*math.pi/2)+R.uniform(-1.6,2.2);hv.append((x,y,z-4))
    for j in range(39):
        for i in range(n-1):k=j*n+i;hf.append((k,k+1,k+n+1,k+n))
    hm=bpy.data.meshes.new('hill');hm.from_pydata(hv,[],hf);ho=bpy.data.objects.new('hill',hm);S.collection.objects.link(ho);hm.materials.append(mat('wood',(.085,.095,.115),.95,noise=.12,bump=.5))
    # snow on the bank and the river
    for name,y0,y1,z,m in(('bank',-9,320,.0,SNOW),('quay',-10,-9,-2.5,WALL[0])):
        g=bpy.data.meshes.new(name);z1=0;g.from_pydata([(-500,y0,z),(500,y0,z),(500,y1,z1),(-500,y1,z1)],[],[(0,1,2,3)]);o=bpy.data.objects.new(name,g);S.collection.objects.link(o);g.materials.append(m)
    wa=mat('water',(.012,.022,.035),.06);wa.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.9;t=wa.node_tree.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1;t.inputs['Detail'].default_value=5;mp=wa.node_tree.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.10,.55,1);c=wa.node_tree.nodes.new('ShaderNodeTexCoord');q=wa.node_tree.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=.32
    K=wa.node_tree.links;K.new(c.outputs['Object'],mp.inputs['Vector']);K.new(mp.outputs['Vector'],t.inputs['Vector']);K.new(t.outputs['Fac'],q.inputs['Height']);K.new(q.outputs['Normal'],wa.node_tree.nodes['Principled BSDF'].inputs['Normal'])
    g=bpy.data.meshes.new('river');g.from_pydata([(-600,-400,-2.5),(600,-400,-2.5),(600,-9.5,-2.5),(-600,-9.5,-2.5)],[],[(0,1,2,3)]);o=bpy.data.objects.new('river',g);S.collection.objects.link(o);g.materials.append(wa)
    # bare trees along the river
    tv,tf=[],[]
    def branch(p,v,t,n):
        q=p+v;a=v.orthogonal().normalized();b=v.cross(a).normalized();i=len(tv)
        for c,k in((p,t),(q,t*.68)):tv.extend(c+a*k*math.cos(g)+b*k*math.sin(g) for g in(0,2.1,4.2))
        tf.extend((i+j,i+(j+1)%3,i+3+(j+1)%3,i+3+j) for j in range(3))
        if n:
            for _ in range(R.choice((2,3,3))):branch(p+v*R.uniform(.72,1),(v+Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.25,.7)))*v.length*.75)*R.uniform(.62,.85),t*.6,n-1)
    x=-165
    while x<165:branch(Vector((x,-5.5+R.uniform(-1.5,1.5),0)),Vector((R.uniform(-.2,.2),0,R.uniform(2,3))),.2,5);x+=R.uniform(7,24)
    g=bpy.data.meshes.new('trees');g.from_pydata([tuple(v) for v in tv],[],tf);o=bpy.data.objects.new('trees',g);S.collection.objects.link(o);g.materials.append(mat('bark',(.05,.04,.035),.9))
    # lamps along the quay
    for k in range(-12,13):
        l=bpy.data.lights.new('lamp','POINT');l.energy=700;l.color=(1,.72,.42);l.shadow_soft_size=.35;o=bpy.data.objects.new('lamp',l);o.location=(k*14.5+R.uniform(-2,2),-5,5);S.collection.objects.link(o)
    # evening sky: warm over the hills, blue above, thin clouds
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background'];c=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB');n.links.new(c.outputs['Generated'],s.inputs['Vector']);n.links.new(s.outputs['Z'],r.inputs['Fac'])
    e=r.color_ramp.elements;e[0].position=.0;e[0].color=(.80,.36,.20,1);e[1].position=.75;e[1].color=(.02,.045,.13,1)
    for p,q in((.05,(.62,.33,.28,1)),(.11,(.30,.24,.34,1)),(.22,(.10,.14,.30,1))):x=e.new(p);x.color=q
    t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=3;t.inputs['Detail'].default_value=9;t.inputs['Roughness'].default_value=.58;mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,1.2,9);n.links.new(c.outputs['Generated'],mp.inputs['Vector']);n.links.new(mp.outputs['Vector'],t.inputs['Vector'])
    k=n.nodes.new('ShaderNodeMapRange');k.inputs['From Min'].default_value=.50;k.inputs['From Max'].default_value=.78;k.inputs['To Max'].default_value=.55;n.links.new(t.outputs['Fac'],k.inputs['Value']);x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[7].default_value=(.52,.30,.30,1);n.links.new(k.outputs['Result'],x.inputs['Factor']);n.links.new(r.outputs['Color'],x.inputs[6]);n.links.new(x.outputs[2],bg.inputs['Color']);bg.inputs['Strength'].default_value=.62
    l=bpy.data.lights.new('sky','SUN');l.energy=.35;l.color=(.62,.74,1);l.angle=.6;o=bpy.data.objects.new('sky',l);o.rotation_euler=(math.radians(52),0,math.radians(-28));S.collection.objects.link(o)
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);cam.location=(0,-330,13);cam.rotation_euler=(math.radians(90),0,0);cd.lens=50;cd.sensor_width=36*1.0;cd.angle=2*math.atan(146/350);cd.shift_y=.118;cd.clip_end=4000;S.collection.objects.link(cam);S.camera=cam
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=max(24,int(110*scale));S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('CORES','4'));S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=int(100*scale);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.1
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();L=[]
    for i,q in enumerate(WIN):      # only windows that can be seen
        m=sum(q,Vector())/4;v=m-cam.location
        if (q[1]-q[0]).cross(q[3]-q[0]).dot(v)>=0:continue
        hit,loc,_,_,ob2,_=S.ray_cast(dg,cam.location,v.normalized())
        if not hit or ob2.name not in('windows','trees') or (ob2.name=='windows' and (loc-m).length>.6):continue
        P=[world_to_camera_view(S,cam,p) for p in q];X=[p.x*W for p in P];Y=[(1-p.y)*H for p in P]
        if min(X)<4 or max(X)>W-4 or max(X)-min(X)<3.2:continue
        L.append([round(min(X),1),round(min(Y),1),round(max(X)-min(X),1),round(max(Y)-min(Y),1)])
    json.dump(L,open(OUT+'/windows.json','w'));print(len(WIN),'windows,',len(L),'to be seen',flush=True)
    for name,p in(('off',0),('on',.95)):POWER.default_value=p;S.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True);print('DONE',name,flush=True)
def pack():
    import glob
    from PIL import Image,ImageChops,ImageFilter
    import hashlib
    ROOT=os.path.dirname(os.path.abspath(__file__))+'/../..';D=ROOT+'/data/pic/live/';o={'w':W,'h':H,'win':[round(v) for r in json.load(open(OUT+'/windows.json')) for v in r]}
    for f in glob.glob(D+'city-*.webp'):os.remove(f)
    for n in('off','on'):
        im=Image.open(f'{OUT}/{n}.png').convert('RGB');glow=im.resize((W//4,H//4),3).point(lambda v:max(0,v-120)).filter(ImageFilter.GaussianBlur(5)).resize((W,H),3)      # light spreads a little, as in a camera
        im=ImageChops.screen(im,glow.point(lambda v:int(v*.42)));g=Image.effect_noise((W,H),9).convert('RGB');im=Image.blend(im,ImageChops.overlay(im,g),.5)
        im.save(OUT+'/t.webp',quality=80,method=6);b=open(OUT+'/t.webp','rb').read();o[n]=f'city-{n}-{hashlib.md5(b).hexdigest()[:6]}.webp';open(D+o[n],'wb').write(b)
    json.dump(o,open(ROOT+'/data/v2/city.json','w'),separators=(',',':'));print(len(o['win'])//4,'windows')
if len(sys.argv)>2 and sys.argv[2]=='pack':pack()
else:draw(float(sys.argv[2]) if len(sys.argv)>2 else 1)
