"""Things that carry a word, a letter or a number: a street sign, a blackboard, a cinema, a bus, wooden letters, a house number, a calendar. The app writes the word on them itself (signHtml in js/art.js).
python signs.py OUT [names] [scale=1]   writes OUT/<name>.png and OUT/<name>.json (where the text goes). tools/pictures/pack.py puts them into the app."""
import bpy,bmesh,math,sys,os,json,random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
OUT=sys.argv[1];NAMES=[a for a in sys.argv[2:] if '=' not in a];SCALE=float(next((a[6:] for a in sys.argv if a.startswith('scale=')),1));W,H=960,720
os.makedirs(OUT,exist_ok=True)
def mat(name,col,rough=.5,metal=0,noise=0,amount=.25,bump=0,stretch=(1,1,1),glow=0,coat=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat
    if glow:I['Emission Color'].default_value=(*col,1);I['Emission Strength'].default_value=glow
    if noise:
        c=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise;t.inputs['Detail'].default_value=9;r=n.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.3;r.inputs['From Max'].default_value=.7;r.inputs['To Min'].default_value=1-amount;r.inputs['To Max'].default_value=1+amount;x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs['Factor'].default_value=1;x.inputs[6].default_value=(*col,1)
        L=n.links;L.new(c.outputs['Object'],mp.inputs['Vector']);L.new(mp.outputs['Vector'],t.inputs['Vector']);L.new(t.outputs['Fac'],r.inputs['Value']);L.new(r.outputs['Result'],x.inputs[7]);L.new(x.outputs[2],I['Base Color'])
        if bump:q=n.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=bump;q.inputs['Distance'].default_value=.01;L.new(t.outputs['Fac'],q.inputs['Height']);L.new(q.outputs['Normal'],I['Normal'])
    return m
def add(me,name,m,loc=(0,0,0),rot=(0,0,0),bevel=0,smooth=False,seg=4):
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];me.materials.append(m)
    if smooth or bevel:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=True
    return o
def box(m,x,y,z,w,d,h,bevel=.008,rot=(0,0,0)):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(w,d,h),verts=b.verts);me=bpy.data.meshes.new('box');b.to_mesh(me);return add(me,'box',m,(x,y,z),rot,bevel)
def rod(m,a,b_,r,bevel=0):
    a,b_=Vector(a),Vector(b_);b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=True,segments=96,radius1=r,radius2=r,depth=(b_-a).length);me=bpy.data.meshes.new('rod');b.to_mesh(me);o=add(me,'rod',m,(a+b_)/2,smooth=True);o.rotation_mode='QUATERNION';o.rotation_quaternion=(b_-a).to_track_quat('Z','Y');return o
def ball(m,x,y,z,r):
    b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=24,v_segments=16,radius=r);me=bpy.data.meshes.new('ball');b.to_mesh(me);return add(me,'ball',m,(x,y,z),smooth=True)
def heap(m,x,y,z,w,d,h,seed=1):      # snow that lies on something
    b=bmesh.new();n=90;k=24;R=random.Random(seed);ph=[R.uniform(0,6.28) for _ in range(6)];V=[]
    for i in range(n+1):
        u=i/n;t=2*u-1;edge=max(0,1-abs(t)**14)**.5;top=h*edge*(1+.22*math.sin(5*u*3.1+ph[0])+.16*math.sin(11*u*3.1+ph[1])+.05*math.sin(19*u+ph[2]))
        V.append([b.verts.new((t*w/2,math.cos(a)*d/2*(.92+.08*edge),max(-.0,math.sin(a))*top-.004)) for a in [math.pi*j/k for j in range(k+1)]])
    for i in range(n):
        for j in range(k):b.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('snow');b.to_mesh(me);return add(me,'snow',m,(x,y,z),smooth=True)
def lamp(kind,loc,to,e,size,col):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='AREA':l.size=size
    o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o)
def start(exposure=0,day=True,cz=0,dist=6,tilt=0):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;b=n.nodes['Background'];b.inputs['Strength'].default_value=.55 if day else .12
    c=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB');n.links.new(c.outputs['Generated'],s.inputs['Vector']);n.links.new(s.outputs['Z'],r.inputs['Fac']);n.links.new(r.outputs['Color'],b.inputs['Color']);r.color_ramp.elements[0].color=(.35,.32,.30,1);r.color_ramp.elements[1].color=(.80,.88,1,1)
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=(0,-dist,cz+math.tan(math.radians(tilt))*dist);o.rotation_euler=(math.radians(90-tilt),0,0);c.lens=85
    S.render.engine='CYCLES';S.cycles.samples=max(24,int(140*SCALE));S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.film_transparent=True;S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=int(100*SCALE);S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('CORES','4'));S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=exposure
    lamp('AREA',(-2.4,-4,3.2),(0,0,0),170 if day else 40,2.2,(1,.96,.9));lamp('AREA',(3,-2.4,1.4),(0,0,0),45 if day else 14,1.8,(.85,.92,1));lamp('AREA',(1.6,2.4,2.6),(0,0,.2),90 if day else 30,1.4,(1,.95,.88));return S
def end(S,name,spots):      # spots: centre, width and height of every place for a text
    cam=S.camera;bpy.context.view_layer.update();L=[]
    for x,y,z,w,h in spots:
        a,b=(world_to_camera_view(S,cam,Vector((x+sx*w/2,y,z+sz*h/2))) for sx,sz in((-1,1),(1,-1)));L.append([round(v,4) for v in((a.x+b.x)/2,1-(a.y+b.y)/2,b.x-a.x,a.y-b.y)])
    json.dump(L,open(f'{OUT}/{name}.json','w'));S.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True);print('DONE',name,flush=True)
WOOD=((.50,.30,.15),.45,0,3,.35,.25,(1,1,9))
def table(z=-.62,col=(.30,.17,.09)):
    m=mat('table',col,.35,0,2.2,.4,.2,(1,8,8),coat=.25);box(m,0,-.6,z-.06,9,6.4,.12,.01)
def wsign():
    S=start(.25);steel=mat('steel',(.55,.57,.6),.35,.9,8,.12);green=mat('green',(.005,.13,.15),.32,0,5,.10,coat=.5);white=mat('white',(.9,.9,.9),.4);snow=mat('snow',(.80,.84,.92),.8,0,9,.06,.9)
    rod(steel,(0,.05,-1.6),(0,.05,.40),.045);box(green,0,0,.12,1.9,.035,.66,.05)
    for x,z,w,h in((0,.415,1.78,.02),(0,-.175,1.78,.02),(-.88,.12,.02,.57),(.88,.12,.02,.57)):box(white,x,-.0185,z,w,.004,h,.0015)
    heap(snow,0,.01,.445,1.93,.17,.17,3);end(S,'wsign',[(0,-.02,.12,1.6,.5)])
def wboard():
    S=start(.2,cz=-.04,tilt=4);table();fr=mat('wood',(.45,.25,.11),.45,0,3,.35,.3,(1,1,1),coat=.2);sl=mat('slate',(.022,.03,.028),.85,0,2.6,.55,.12,(1,1,2.2));z=.08
    box(sl,0,0,z,1.78,.03,1.14,.004)
    for x,zz,w,h in((0,z+.60,1.96,.09),(0,z-.60,1.96,.09),(-.935,z,.09,1.12),(.935,z,.09,1.12)):box(fr,x,-.012,zz,w,.065,h,.012)
    ch=mat('chalk',(.92,.92,.88),.95,0,30,.06,.3);yl=mat('chalky',(.95,.75,.25),.95,0,30,.06,.3);rod(ch,(.42,-.42,-.593),(.66,-.36,-.593),.027);rod(yl,(.60,-.52,-.593),(.80,-.60,-.593),.027);end(S,'wboard',[(0,-.02,z,1.55,.85)])
def wcine():
    S=start(.1,day=False,cz=.02);red=mat('red',(.30,.012,.012),.35,0,6,.15,coat=.6);gold=mat('gold',(.75,.48,.16),.3,1);lit=mat('lit',(1,.86,.62),.5,glow=1.45);bulb=mat('bulb',(1,.62,.26),.3,glow=9);rail=mat('rail',(.05,.045,.04),.5)
    box(red,0,.06,.05,2.12,.24,1.22,.07);box(gold,0,-.055,.05,1.84,.03,.94,.03);box(lit,0,-.075,.05,1.74,.02,.84,.01)
    for zz in(-.235,.05,.335):box(rail,0,-.088,zz-.142,1.74,.006,.011,.001)
    for k in range(17):
        x=-.98+k*.1225
        for zz in(.60,-.50):ball(bulb,x,-.07,zz,.022)
    for k in range(1,9):
        for x in(-.98,.98):ball(bulb,x,-.07,-.50+k*.1222,.022)
    end(S,'wcine',[(0,-.09,.05,1.52,.6)])
def wbus():
    S=start(.2,cz=-.12);blue=mat('blue',(.012,.12,.34),.22,0,3,.05,coat=.8);white=mat('white',(.82,.84,.86),.25,coat=.8);black=mat('black',(.006,.007,.009),.16,coat=.7);glass=mat('glass',(.02,.03,.035),.05,.3,coat=1);rub=mat('rubber',(.015,.015,.015),.7);led=mat('led',(1,.45,.08),.4,glow=6)
    box(white,0,.5,-.45,2.5,1,2.5,.16,);box(blue,0,-.004,.72,2.3,.05,.12,.02);box(rub,0,-.012,.34,2.08,.05,.54,.07);box(black,0,-.022,.34,2.0,.05,.46,.05);box(rub,0,-.012,-.62,2.2,.05,1.26,.09);box(glass,0,-.022,-.62,2.12,.05,1.18,.07);box(rub,0,-.05,-.62,.03,.02,1.18,.003)
    rod(rub,(-.75,-.08,-1.2),(-.15,-.07,-.55),.012);rod(rub,(.25,-.08,-1.2),(.85,-.07,-.55),.012)
    for x in(-1.06,1.06):ball(led,x,-.02,.72,.035)
    end(S,'wbus',[(0,-.05,.34,1.72,.36)])
def num():
    S=start(.15);S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.4
    m=bpy.data.materials.new('brick');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.9;t=n.nodes.new('ShaderNodeTexBrick');c=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.radians(90),0,0);t.inputs['Scale'].default_value=2.1;t.inputs['Color1'].default_value=(.30,.085,.045,1);t.inputs['Color2'].default_value=(.19,.05,.035,1);t.inputs['Mortar'].default_value=(.42,.38,.34,1);t.inputs['Mortar Size'].default_value=.018;t.inputs['Mortar Smooth'].default_value=.3
    z=n.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=9;z.inputs['Detail'].default_value=10;r=n.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.55;r.inputs['To Max'].default_value=1.35;x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs['Factor'].default_value=1;q=n.nodes.new('ShaderNodeBump');q.invert=True;q.inputs['Strength'].default_value=.8;q.inputs['Distance'].default_value=.02;q2=n.nodes.new('ShaderNodeBump');q2.inputs['Strength'].default_value=.35;q2.inputs['Distance'].default_value=.01;L=n.links
    L.new(c.outputs['Object'],mp.inputs['Vector']);L.new(mp.outputs['Vector'],t.inputs['Vector']);L.new(c.outputs['Object'],z.inputs['Vector']);L.new(z.outputs['Fac'],r.inputs['Value']);L.new(t.outputs['Color'],x.inputs[6]);L.new(r.outputs['Result'],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color']);L.new(t.outputs['Fac'],q.inputs['Height']);L.new(z.outputs['Fac'],q2.inputs['Height']);L.new(q.outputs['Normal'],q2.inputs['Normal']);L.new(q2.outputs['Normal'],b.inputs['Normal'])
    g=bpy.data.meshes.new('wall');g.from_pydata([(-4,.05,-3),(4,.05,-3),(4,.05,3),(-4,.05,3)],[],[(0,1,2,3)]);add(g,'wall',m)
    en=mat('enamel',(.008,.045,.20),.12,0,3,.08,coat=1);wh=mat('white',(.88,.88,.86),.15,coat=1);br=mat('screw',(.6,.55,.45),.3,1)
    box(wh,0,.01,0,1.56,.05,.98,.09);box(en,0,-.013,0,1.48,.02,.90,.07);box(wh,0,-.022,0,1.36,.004,.78,.05);box(en,0,-.0235,0,1.33,.004,.75,.045)
    for x in(-.62,.62):
        for zz in(-.36,.36):ball(br,x*1.12,-.022,zz*1.12,.018)
    end(S,'num',[(0,-.026,0,1.16,.58)])
def cal():
    S=start(.15,cz=-.03,tilt=5);table(-.66,(.42,.28,.17));pa=mat('paper',(.93,.92,.88),.8,0,40,.02,.1);red=mat('red',(.55,.03,.025),.4,0,8,.06,coat=.3);st=mat('steel',(.7,.7,.72),.2,1)
    for k in range(9):box(pa,random.Random(k).uniform(-.004,.004),k*.012,-.02,1.36,.010,1.24,.003)
    box(red,0,.03,.52,1.40,.15,.30,.02)
    for x in(-.40,.40):rod(st,(x,.03,.60),(x,.03,.80),.03);ball(st,x,.03,.80,.032)
    end(S,'cal',[(0,-.01,-.13,1.16,.8)])
def cubes(name,L):
    S=start(.15,cz=-.05,tilt=6);table(-.52,(.62,.52,.42));spots=[]
    for i,(x,y,s,rot,col) in enumerate(L):
        m=mat(f'w{i}',(.66,.43,.22),.5,0,2.4,.28,.3,(7,7,1),coat=.12);c=mat(f'c{i}',col,.45,coat=.3);z=-.52+s/2+.002;box(m,x,y+s/2,z,s,s,s,s*.05,(0,0,rot))
        k=s*.42;t=s*.035
        for a,b_,w,h in((0,k,2*k+t,t),(0,-k,2*k+t,t),(-k,0,t,2*k-t),(k,0,t,2*k-t)):box(c,x+a,y-.001,z+b_,w,.008,h,.002)
        spots.append((x,y,z,s*.74,s*.74))
    end(S,name,spots)
R_,B_,G_,Y_=(.55,.04,.03),(.02,.12,.40),(.03,.28,.10),(.75,.42,.03)
def tile1():cubes('tile1',[(0,0,1.02,0,B_)])
def tile2():cubes('tile2',[(-.56,0,.98,0,R_),(.56,.06,.82,0,B_)])
def tile3():cubes('tile3',[(-.80,.05,.70,0,R_),(0,0,.74,0,B_),(.80,.05,.70,0,G_)])
def flat(m,pts,x,y,z,s,depth=.006):      # a flat shape cut out of something: its corners, seen from the front
    b=bmesh.new();v=[b.verts.new((px*s,0,pz*s)) for px,pz in pts];b.faces.new(v);r=bmesh.ops.extrude_face_region(b,geom=b.faces[:]);bmesh.ops.translate(b,vec=(0,-depth,0),verts=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.triangulate(b,faces=[f for f in b.faces if len(f.verts)>4]);me=bpy.data.meshes.new('flat');b.to_mesh(me);return add(me,'flat',m,(x,y,z))
def ring(n=64,r0=.8,r1=1,a0=0,a1=360):A=[math.radians(a0+(a1-a0)*i/n) for i in range(n+1)];return [(r1*math.cos(a),r1*math.sin(a)) for a in A]+[(r0*math.cos(a),r0*math.sin(a)) for a in reversed(A)]
def disc(m,x,y,z,r,d=.03):o=rod(m,(x,y+d,z),(x,y,z),r);o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons));return o
def road(face,rim=None):      # a round road sign on its post
    S=start(.2);steel=mat('steel',(.55,.57,.6),.35,.9,8,.12);m=mat('face',face,.35,0,4,.06,coat=.4);w=mat('white',(.86,.87,.86),.4,0,4,.03)
    rod(steel,(0,.08,-1.6),(0,.08,.5),.045);disc(w if rim is None else mat('rim',rim,.35,coat=.4),0,.005,.08,.70);disc(m,0,-.004,.08,.665 if rim is None else .60,.01);return S,m,w
ARROW=[(-.13,-.62),(.13,-.62),(.13,.10),(.40,.10),(0,.62),(-.40,.10),(-.13,.10)];turn=lambda P,a:[(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)) for x,y in P]
def x_up(a=0,name='x_up'):S,m,w=road((.01,.10,.38));flat(w,turn(ARROW,a),0,-.006,.08,.72);end(S,name,[])
def x_left():x_up(math.pi/2,'x_left')
def x_right():x_up(-math.pi/2,'x_right')
def x_arrowdown():x_up(math.pi,'x_arrowdown')
def x_yes():S,m,w=road((.01,.28,.09));flat(w,[(-.52,.02),(-.36,.18),(-.12,-.06),(.38,.44),(.54,.28),(-.12,-.38)],0,-.006,.08,.85);end(S,'x_yes',[])
def x_no():
    S,m,w=road((.86,.87,.86),(.50,.012,.012));red=mat('red',(.50,.012,.012),.35,coat=.4);bar=box(red,0,-.012,.08,1.19,.008,.115,.002,(0,45,0));end(S,'x_no',[])
def x_again():
    S,m,w=road((.01,.10,.38))
    for k in range(3):
        a=90+k*120;flat(w,ring(24,.40,.54,a-78,a),0,-.006,.08,.78);c=math.radians(a+2);flat(w,[(x+.47*math.cos(c),y+.47*math.sin(c)) for x,y in turn([(-.17,0),(.17,0),(0,.27)],c)],0,-.0065,.08,.78)
    end(S,'x_again',[])
def x_warn():
    S=start(.2);steel=mat('steel',(.55,.57,.6),.35,.9,8,.12);y=mat('yellow',(.85,.50,.015),.35,0,4,.06,coat=.4);k=mat('black',(.012,.012,.012),.4);rod(steel,(0,.08,-1.6),(0,.08,.5),.045)
    box(k,0,.0,.08,1.10,.03,1.10,.09,(0,45,0));box(y,0,-.008,.08,1.03,.03,1.03,.075,(0,45,0));flat(k,[(-.075,-.16),(.075,-.16),(.11,.50),(-.11,.50)],0,-.024,.10,.8);disc(k,0,-.03,-.13,.075,.006);end(S,'x_warn',[])
def x_card():
    S=start(.15,cz=0,tilt=0);table(-.66,(.30,.17,.09));S.camera.location=(0,-4.1,3.4);S.camera.rotation_euler=(math.radians(44.5),0,0);c=mat('card',(.015,.16,.24),.5,0,1.4,.45,coat=.15,stretch=(1,2.5,1));g=mat('chip',(.80,.58,.24),.3,1);w=mat('w',(.85,.87,.88),.4);k=mat('k',(.05,.04,.03),.5)
    R=(0,0,-14);import mathutils;M=mathutils.Matrix.Rotation(math.radians(-14),4,'Z')
    def on(m,x,y,z,a,b,h,bev=.004):v=M@Vector((x,y,0));o=box(m,v.x,v.y-.1,-.655+z,a,b,h,bev,R);return o
    me=on(c,0,0,.012,1.72,1.08,.016,.007);b=me.modifiers[0];b.limit_method='NONE' if False else 'ANGLE';on(g,-.56,.10,.022,.25,.20,.006,.02)
    for x in(-.62,-.50):on(k,x,.10,.0255,.006,.2,.001,0)
    on(k,-.56,.10,.0255,.25,.006,.001,0)
    for j in range(4):
        for i in range(4):on(w,-.62+j*.36+i*.062,-.17,.022,.036,.062,.004,.006)
    for i in range(9):on(w,-.63+i*.066,-.38,.021,.042,.05,.003,.006)
    on(mat('foil',(.62,.66,.72),.25,1,9,.2),.62,.26,.0215,.24,.17,.003,.01)
    end(S,'x_card',[])
def tag(name,spot=True):      # a paper price tag on a string
    S=start(.2,cz=0);pa=mat('kraft',(.62,.42,.22),.8,0,22,.10,.25);eye=mat('eye',(.75,.6,.35),.3,1);st=mat('string',(.75,.68,.55),.9)
    flat(pa,[(-.92,-.42),(.62,-.42),(.92,-.16),(.92,.16),(.62,.42),(-.92,.42)],0,0,0,1,.02);
    b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=False,segments=32,radius1=.075,radius2=.075,depth=.03);me=bpy.data.meshes.new('e');b.to_mesh(me);o=add(me,'e',eye,(.70,-.02,0),(90,0,0),smooth=True);o.modifiers.new('s','SOLIDIFY').thickness=-.025;disc(mat('hole',(.03,.03,.03),.9),.70,-.021,0,.05,.002)
    P=[(.70,-.03,.0),(.82,-.05,.10),(.92,-.03,.30),(.95,.0,.60),(.90,.05,1.2)]
    for a,b_ in zip(P,P[1:]):rod(st,a,b_,.012)
    end(S,name,[(-.16,-.03,0,1.34,.6)])
def pricetag():tag('pricetag')
def door():      # a sign that hangs in a shop door
    S=start(.2,cz=.12);wood=mat('wood',(.90,.88,.82),.5,0,3,.05,.15,(1,1,7));rim=mat('rim',(.02,.13,.15),.4);st=mat('string',(.45,.36,.24),.9);hook=mat('hook',(.6,.6,.62),.25,1)
    box(rim,0,.012,-.04,1.72,.05,.78,.05);box(wood,0,-.012,-.04,1.62,.03,.68,.035);ball(hook,0,.02,.86,.045)
    for x in(-.66,.66):rod(st,(x,.0,.33),(0,.02,.86),.012);ball(hook,x,-.012,.31,.022)
    end(S,'door',[(0,-.03,-.04,1.42,.42)])
def where(name,ball_at,crate_at=(0,0),table_=False,open_=False):      # a wooden box and a red ball: on, under, in, beside, behind, in front of
    S=start(.15,cz=.02,tilt=9);table(-.62,(.62,.52,.42));wd=mat('wood',(.52,.32,.16),.5,0,2.6,.32,.3,(1,1,8),coat=.1);dk=mat('dark',(.30,.17,.08),.6,0,3,.3,.2,(1,1,8));red=mat('red',(.62,.02,.015),.22,coat=.7);x,y=crate_at;z=-.62
    if table_:
        box(wd,0,.1,z+.86,1.9,1.0,.08,.015)
        for a in(-.84,.84):
            for b in(-.3,.5):box(dk,a,b,z+.41,.09,.09,.82,.01)
    else:
        w,d,h=.86,.74,.62;t=.045
        for a,b,ww,dd in((0,-d/2,w,t),(0,d/2,w,t),(-w/2,0,t,d),(w/2,0,t,d)):box(wd,x+a,y+b,z+h/2,ww,dd,h,.006)
        box(dk,x,y,z+.03,w,d,.04,.004)
        if not open_:box(wd,x,y,z+h+.015,w+.05,d+.05,.05,.008)
        for a in(-w/2+.05,w/2-.05):box(dk,x+a,y-d/2-.03,z+h/2,.085,.025,h,.004)
        for b in(.06,h-.06):box(dk,x,y-d/2-.035,z+b,w,.02,.085,.004)
    r=.25;bx,by,bz=ball_at;ball(red,bx,by,z+bz+r,r);end(S,name,[])
def x_beside():where('x_beside',(.52,-.1,0),(-.38,0))
def x_onb():where('x_onb',(0,0,.665))
def x_under():where('x_under',(0,.0,0),table_=True)
def x_inb():where('x_inb',(0,.0,.34),open_=True)
def x_behind():where('x_behind',(.52,.85,.16))
def x_front():where('x_front',(0,-1.0,0),(0,.25))
def x_play():S,m,w=road((.01,.28,.09));flat(w,[(-.30,-.46),(.50,0),(-.30,.46)],0,-.006,.08,.85);end(S,'x_play',[])
def x_swap():
    S,m,w=road((.01,.10,.38));A=[(x*.62,y*.78) for x,y in ARROW]
    for a,z in((math.pi/2,-.20),(-math.pi/2,.20)):flat(w,turn(A,a),0,-.006,.08+z,.95)
    end(S,'x_swap',[])
def x_vote():
    S=start(.2,cz=.05,tilt=8);table(-.62);bl=mat('box',(.012,.12,.30),.4,0,4,.08,coat=.4);k=mat('k',(.01,.01,.012),.8);pa=mat('paper',(.92,.92,.89),.8,0,40,.02,.1);g=mat('g',(.01,.28,.09),.5)
    box(bl,0,0,-.22,1.25,.75,.78,.03);box(bl,0,0,.19,1.32,.82,.09,.02);box(k,0,-.02,.237,.80,.07,.004,.0);box(pa,.02,-.02,.43,.62,.008,.62,.002,(0,5,0));flat(g,[(-.52,.02),(-.36,.18),(-.12,-.06),(.38,.44),(.54,.28),(-.12,-.38)],.04,-.026,.50,.30,.002);end(S,'x_vote',[])
def lathe(m,P,x=0,y=0,z=0,n=96):      # a round thing: its outline (radius, height), turned around
    b=bmesh.new();V=[[b.verts.new((max(r,.0005)*math.cos(2*math.pi*i/n),max(r,.0005)*math.sin(2*math.pi*i/n),h)) for i in range(n)] for r,h in P]
    for a,c in zip(V,V[1:]):
        for i in range(n):b.faces.new((a[i],a[(i+1)%n],c[(i+1)%n],c[i]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('lathe');b.to_mesh(me);o=add(me,'lathe',m,(x,y,z),smooth=True);e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=math.radians(40);return o
def clear(name,ior,col=(1,1,1)):m=mat(name,col,.0);I=m.node_tree.nodes['Principled BSDF'].inputs;I['Transmission Weight'].default_value=1;I['IOR'].default_value=ior;return m
def x_glass():      # a full glass of water
    S=start(.25,cz=.02,tilt=12);S.cycles.max_bounces=14;S.cycles.transmission_bounces=12;S.cycles.film_transparent_glass=True;table(-.68,(.34,.20,.11));z=-.68
    lathe(clear('glass',1.45),[(0,0),(.36,0),(.38,.03),(.47,1.30),(.465,1.315),(.45,1.31),(.372,.10),(.33,.075),(0,.07)],z=z);lathe(clear('water',1.33,(.88,.96,1)),[(0,.072),(.33,.077),(.371,.102),(.437,1.08),(.4385,1.092),(.430,1.085),(0,1.085)],z=z);end(S,'x_glass',[])
def shaker(name,inside,grain):      # a glass shaker, and a little of what is in it on the table
    S=start(.2,cz=.0,tilt=16);S.cycles.max_bounces=14;S.cycles.transmission_bounces=12;S.cycles.film_transparent_glass=True;z=-.66;table(z,(.34,.20,.11) if name=='x_salt' else (.62,.52,.42));x=-.28;st=mat('steel',(.72,.73,.75),.22,1,6,.05);k=mat('k',(.01,.01,.01),.9);f=mat('fill',inside,.8,0,60,.5 if name=='x_pepper' else .05,.6)
    lathe(clear('glass',1.45),[(0,0),(.33,0),(.36,.04),(.29,.80),(.27,.80),(.325,.08),(.30,.05),(0,.05)],x,0,z);lathe(f,[(0,.055),(.295,.055),(.318,.085),(.280,.62),(.15,.64),(0,.65)],x,0,z);lathe(st,[(.31,.76),(.315,.96),(.29,1.05),(.20,1.12),(.10,1.15),(0,1.155)],x,0,z)
    for r,n in((0,1),(.075,6)):
        for i in range(n):a=2*math.pi*i/n;ball(k,x+r*math.cos(a),r*math.sin(a),z+1.152-r*.06,.016)
    lathe(f,[(.30,0),(.24,.03),(.13,.11),(.05,.15),(0,.155)],.46,-.35,z);R=random.Random(5);ms=[mat(f'g{i}',c,.5) for i,c in enumerate(grain)]
    for i in range(420):
        a=R.uniform(0,6.283);d=abs(R.gauss(0,.20));h=max(0,.155-.155*d/.27) if d<.27 else 0;s=R.uniform(.010,.020);box(ms[i%len(ms)],.46+d*math.cos(a),-.35+d*math.sin(a),z+h+s*.35,s,s,s,0,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)))
    end(S,name,[])
def x_salt():shaker('x_salt',(.86,.86,.85),[(.92,.92,.92),(.85,.86,.88)])
def x_pepper():shaker('x_pepper',(.045,.032,.024),[(.02,.016,.013),(.10,.065,.04),(.30,.22,.14)])
def x_scales():      # a brass balance, for the law and for equal things
    S=start(.2,cz=.02,tilt=7);table(-.72,(.30,.17,.09));br=mat('brass',(.78,.52,.18),.22,1,6,.06);wd=mat('foot',(.20,.09,.04),.4,0,3,.3,.1,(1,6,1),coat=.4);z=-.72
    box(wd,0,0,z+.05,1.0,.55,.10,.02);lathe(br,[(.20,.10),(.20,.13),(.09,.17),(.045,.24),(.035,.60),(.06,.64),(.035,.68),(.03,1.34),(.06,1.38),(.05,1.45),(.02,1.50),(0,1.52)],z=z);t=z+1.32
    P=[(-.78,0),(-.55,.045),(-.28,.03),(0,.05),(.28,.03),(.55,.045),(.78,0)]
    for (a,b_),(c,d) in zip(P,P[1:]):rod(br,(a,-.04,t+b_),(c,-.04,t+d),.022);ball(br,c,-.04,t+d,.026)
    ball(br,0,-.06,t+.05,.055)
    for sx in(-.78,.78):
        ball(br,sx,-.04,t,.035);q=t-.72
        for a in(90,210,330):c=math.radians(a);rod(br,(sx,-.04,t),(sx+.27*math.cos(c),-.04+.27*math.sin(c),q),.006)
        lathe(br,[(.30,0),(.295,-.012),(.20,-.075),(.08,-.10),(0,-.105),(0,-.095),(.08,-.09),(.195,-.063),(.285,0)],sx,-.04,q)
    end(S,'x_scales',[])
def x_detour():S,m,w=road((.80,.30,.01),(.012,.012,.012));k=mat('black',(.012,.012,.012),.4);flat(k,[(-.42,-.50),(-.18,-.50),(-.18,.02),(.12,.02),(.12,-.18),(.52,.14),(.12,.46),(.12,.26),(-.42,.26)],0,-.006,.08,.72);end(S,'x_detour',[])
def x_hush():      # a loudspeaker, crossed out
    S,m,w=road((.86,.87,.86),(.50,.012,.012));k=mat('black',(.012,.012,.012),.4);red=mat('red',(.50,.012,.012),.35,coat=.4);flat(k,[(-.50,-.17),(-.26,-.17),(.06,-.44),(.06,.44),(-.26,.17),(-.50,.17)],0,-.006,.08,.62)
    for r in(.22,.40):flat(k,ring(24,r-.045,r+.045,-48,48),.09,-.006,.08,.9)
    box(red,0,-.018,.08,1.19,.008,.10,.002,(0,45,0));end(S,'x_hush',[])
def x_broom():
    S=start(.2,cz=.12,tilt=8);S.camera.location.z+=.0;table(-.95,(.52,.42,.32));wd=mat('stick',(.62,.40,.20),.45,0,3,.3,.2,(9,9,1),coat=.3);st=mat('straw',(.72,.50,.18),.8,0,30,.45,.5);r2=mat('string',(.55,.03,.03),.7);T=math.radians(-24);o0=Vector((-.62,0,-.93));U=Vector((-math.sin(T),0,math.cos(T)));A=Vector((math.cos(T),0,math.sin(T)));Y=Vector((0,1,0));R=random.Random(2);at=lambda a,b,h:tuple(o0+A*a+Y*b+U*h)
    rod(wd,at(0,0,.62),at(0,0,2.4),.036)
    for i in range(520):
        a,b=R.uniform(-1,1),R.uniform(-1,1);l=R.uniform(-.0,.05);rod(st,at(a*.40+R.uniform(-.02,.02),b*.13,.02+l),at(a*.10,b*.055,.78),.0075)
    for h,w in((.46,.215),(.54,.18)):
        for q in(-1,1):rod(r2,at(-w,q*(.05+.11*(.78-h)),h),at(w,q*(.05+.11*(.78-h)),h),.012)
    lathe(r2,[(.115,0),(.12,.04),(.115,.08),(.06,.12),(.0,.12)]);o=bpy.context.scene.collection.objects[-1];o.location=at(0,0,.70);o.rotation_euler=(0,-T,0);end(S,'x_broom',[])
def x_plaster():      # a sticking plaster
    S=start(.15,cz=0,tilt=36);table(-.5,(.30,.42,.46));a=mat('band',(.72,.42,.26),.65,0,30,.06,.3);b=mat('pad',(.60,.33,.20),.7,0,60,.08,.4);k=mat('hole',(.22,.10,.06),.9);t=math.radians(24)
    def on(m,x,y,z,w,d,h,bev):return box(m,x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z,w,d,h,bev,(0,0,24))
    o=on(a,0,0,-.485,1.9,.60,.028,.0);o.modifiers.clear();m=o.modifiers.new('r','BEVEL');m.affect='EDGES';m.width=.26;m.segments=16;m.limit_method='WEIGHT';w=o.data.attributes.new('bevel_weight_edge','FLOAT','EDGE')
    for i,e in enumerate(o.data.edges):
        v,u=(o.data.vertices[j].co for j in e.vertices);w.data[i].value=1 if abs(v.z-u.z)>.01 else 0
    on(b,0,0,-.466,.66,.56,.016,.006)
    for sx in(-1,0,1):
        for i in range(3 if not sx else 3):
            for j in range(3):on(k,(sx*.64 if sx else 0)+(i-1)*(.12 if sx else .19),(j-1)*(.15 if sx else .17),-.4695 if sx else -.4565,.026,.026,.002,.001)
    end(S,'x_plaster',[])
def x_star():
    S=start(.2,cz=.0,tilt=5);table(-.72,(.30,.17,.09));g=mat('gold',(.90,.58,.12),.20,1,4,.05);b=bmesh.new();c1,c2=b.verts.new((0,-.20,0)),b.verts.new((0,.20,0));V=[b.verts.new((math.sin(math.pi*i/5)*(.80 if i%2==0 else .34),0,math.cos(math.pi*i/5)*(.80 if i%2==0 else .34))) for i in range(10)]
    for i in range(10):b.faces.new((c1,V[i],V[(i+1)%10]));b.faces.new((c2,V[(i+1)%10],V[i]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('star');b.to_mesh(me);add(me,'star',g,(0,0,-.72+.65),(0,0,8),bevel=.012,seg=3);end(S,'x_star',[])
def x_battery():
    S=start(.2,cz=-.02,tilt=9);table(-.70,(.62,.52,.42));k=mat('black',(.012,.012,.014),.28,coat=.6);c=mat('copper',(.80,.38,.16),.22,1);st=mat('steel',(.75,.75,.77),.2,1);w=mat('white',(.88,.88,.86),.4)
    for x,y in((-.34,.10),(.30,-.12)):
        lathe(st,[(0,0),(.20,0),(.215,.01),(.215,.03)],x,y,-.70);lathe(k,[(.22,.02),(.235,.03),(.235,.80)],x,y,-.70);lathe(c,[(.235,.80),(.235,1.10),(.22,1.12),(.18,1.125)],x,y,-.70);lathe(st,[(.18,1.12),(.085,1.125),(.08,1.18),(.07,1.19),(0,1.19)],x,y,-.70)
        box(w,x,y-.236,.22,.15,.012,.036,.002);box(w,x,y-.236,.22,.036,.012,.15,.002);box(w,x,y-.236,-.50,.15,.012,.036,.002)
    end(S,'x_battery',[])
def x_magnet():      # a horseshoe magnet, and nails that hang on it
    S=start(.2,cz=.0,tilt=7);table(-.72,(.62,.52,.42));r=mat('red',(.58,.015,.012),.25,0,4,.06,coat=.6);st=mat('steel',(.70,.71,.74),.25,1,9,.08)
    for m,P in((r,[(.62*math.cos(a),.62*math.sin(a)) for a in [math.pi*i/48 for i in range(49)]]+[(-.62,-.38),(-.30,-.38)]+[(.30*math.cos(a),.30*math.sin(a)) for a in [math.pi*(48-i)/48 for i in range(49)]]+[(.30,-.38),(.62,-.38)]),(st,[(.30,-.38),(.62,-.38),(.62,-.62),(.30,-.62)]),(st,[(-.62,-.38),(-.30,-.38),(-.30,-.62),(-.62,-.62)])):flat(m,P,0,.12,.24,.92,.26).modifiers.new('b','BEVEL').width=.012
    R=random.Random(4)
    for sx in(-.42,.42):
        for i in range(5):
            x,y=sx+(i-2)*.055,R.uniform(-.08,.06);a=R.uniform(-.10,.10);z=-.335;q=(x+a,y+R.uniform(-.05,.05),z-.30);rod(st,(x,y,z),q,.011);disc(st,x,y,z,.026,.01).rotation_quaternion=(1,0,0,0)
    end(S,'x_magnet',[])
def x_chain():
    S=start(.2,cz=0,tilt=0);st=mat('steel',(.62,.64,.68),.25,1,5,.15,.1)
    for i in range(-5,6):      # links, one after the other, each turned a quarter
        b=bmesh.new();n,k=64,16;V=[]
        for a in range(n):
            t=2*math.pi*a/n;cx=.20*(1 if math.cos(t)>0 else -1);p=Vector((cx+.17*math.cos(t),0,.17*math.sin(t)));o=Vector((math.cos(t),0,math.sin(t)));V.append([b.verts.new(p+o*.062*math.cos(2*math.pi*j/k)+Vector((0,.062*math.sin(2*math.pi*j/k),0))) for j in range(k)])
        for a in range(n):
            for j in range(k):b.faces.new((V[a][j],V[(a+1)%n][j],V[(a+1)%n][(j+1)%k],V[a][(j+1)%k]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('link');b.to_mesh(me);x=i*.60;z=.035*x*x*1.6-.12;add(me,'link',st,(x,0,z),(90*(i%2)+20,-math.degrees(math.atan(.112*x)),0),smooth=True)
    end(S,'x_chain',[])
def x_folder():
    S=start(.2,cz=0,tilt=40);table(-.5,(.30,.17,.09));f=mat('folder',(.74,.50,.20),.7,0,14,.08,.1);f2=mat('folder2',(.66,.43,.16),.7,0,14,.08,.1);pa=mat('paper',(.92,.92,.90),.8,0,40,.02,.1);t=-10
    def on(m,x,y,z,w,d,h,bev=.004,a=0):c,s_=math.cos(math.radians(t)),math.sin(math.radians(t));return box(m,x*c-y*s_,x*s_+y*c,z,w,d,h,bev,(0,0,t+a))
    on(f2,0,.02,-.49,1.62,1.16,.012);on(f2,-.46,.63,-.49,.52,.16,.012,.005)
    for i in range(7):on(pa,.03+.012*(i%3),.05+.01*(i%2),-.478+i*.007,1.50,1.10,.004,.001,(i%3-1)*.8)
    on(f,0,-.05,-.415,1.62,1.08,.014).rotation_euler[0]=math.radians(3.5);end(S,'x_folder',[])
def x_eraser():
    S=start(.2,cz=0,tilt=30);table(-.5,(.86,.85,.82));r=mat('rub',(.80,.30,.32),.75,0,20,.05,.2);b=mat('blue',(.05,.18,.42),.75,0,20,.05,.2);c=mat('crumb',(.55,.22,.24),.9);g=mat('grey',(.16,.16,.17),.9);R=random.Random(6);box(r,-.24,.12,-.33,.90,.46,.30,.06,(0,0,18));box(b,.38,.32,-.33,.44,.46,.30,.06,(0,0,18))
    for i in range(6):rod(g,(-1.0+i*.10,-.62+.10*(i%2),-.497),(-.90+i*.10,-.62+.10*((i+1)%2),-.497),.008)
    for i in range(46):x=R.gauss(-.20,.28);o=ball(c,x,-.42+R.gauss(0,.09),-.492,R.uniform(.007,.017));o.scale=(R.uniform(1,3),1,.7);o.rotation_euler[2]=R.uniform(0,3)
    end(S,'x_eraser',[])
def x_syrup():      # a bottle of maple syrup
    S=start(.25,cz=.05,tilt=8);S.cycles.max_bounces=14;S.cycles.transmission_bounces=12;table(-.80,(.34,.20,.11));z=-.80;x=-.10
    lathe(clear('glass',1.45),[(0,0),(.36,0),(.40,.04),(.40,.72),(.36,.86),(.18,1.06),(.15,1.12),(.15,1.30),(.13,1.30),(.13,1.12),(.16,1.04),(.33,.84),(.37,.70),(.37,.06),(.33,.03),(0,.03)],x,0,z);lathe(clear('syrup',1.38,(.62,.20,.03)),[(0,.035),(.328,.035),(.367,.065),(.367,.70),(.328,.835),(.20,.97),(0,.97)],x,0,z);lathe(mat('cap',(.50,.02,.015),.35,coat=.4),[(.165,1.22),(.17,1.24),(.17,1.42),(.155,1.44),(0,1.44)],x,0,z)
    pa=mat('label',(.90,.86,.76),.7,0,30,.03,.1);b=bmesh.new();n=40;V=[[b.verts.new((.406*math.sin(a),-.406*math.cos(a),h)) for a in [math.radians(-52+104*i/n) for i in range(n+1)]] for h in(.16,.62)]
    for i in range(n):b.faces.new((V[0][i],V[0][i+1],V[1][i+1],V[1][i]))
    me=bpy.data.meshes.new('label');b.to_mesh(me);add(me,'label',pa,(x,0,z),smooth=True)
    H=[(0,-.46),(.03,-.46),(.03,-.24),(.30,-.28),(.26,-.18),(.52,.06),(.44,.11),(.48,.27),(.32,.24),(.28,.32),(.14,.16),(.20,.45),(.10,.40),(0,.60)];leaf=mat('leaf',(.55,.03,.02),.6);flat(leaf,H+[(-a,b_) for a,b_ in reversed(H[1:-1])],x,-.412,z+.38,.36,.004)
    end(S,'x_syrup',[])
def x_drop():
    S=start(.2,cz=0,tilt=3);r=mat('blood',(.42,.004,.006),.06,coat=1);lathe(r,[(.56*math.sin(a)*math.sin(a/2)**1.6,.70*math.cos(a)-.02) for a in [math.pi*(80-i)/80 for i in range(81)]]);end(S,'x_drop',[])
def x_soap():
    S=start(.2,cz=0,tilt=28);S.cycles.max_bounces=12;S.cycles.transmission_bounces=10;S.cycles.film_transparent_glass=True;table(-.5,(.62,.52,.42));m=mat('soap',(.86,.72,.62),.35,0,2,.05,coat=.3);box(m,-.05,.10,-.36,1.15,.72,.27,.12,(0,0,14));box(mat('soap2',(.80,.65,.55),.4),-.05,.10,-.232,.72,.36,.02,.008,(0,0,14));g=mat('foam',(.92,.94,.96),.12,coat=1);R=random.Random(9)
    for i in range(420):a=R.uniform(0,6.28);q=.60+abs(R.gauss(0,.16));r=R.uniform(.012,.05)*(1.25-min(1,q-.5));ball(g,-.05+q*math.cos(a),.10+q*.72*math.sin(a),-.5+r*.85,r)
    end(S,'x_soap',[])
def x_radiator():
    S=start(.2,cz=0,tilt=6);table(-.80,(.42,.27,.15));w=mat('white',(.86,.86,.84),.3,0,3,.02,coat=.4);st=mat('steel',(.65,.66,.68),.25,1)
    for i in range(9):
        x=-.80+i*.20;box(w,x,0,-.05,.165,.30,1.20,.07)
        for z in(-.52,.42):rod(w,(x-.11,0,z),(x+.11,0,z),.07)
    for x in(-.80,.80):box(w,x,0,-.72,.09,.22,.18,.02)
    rod(st,(.88,0,-.52),(1.12,0,-.52),.035);rod(st,(1.10,0,-.85),(1.10,0,-.36),.035);lathe(w,[(.0,0),(.07,0),(.085,.03),(.085,.18),(.07,.21),(0,.21)],1.10,0,-.38);end(S,'x_radiator',[])
def x_square():S=start(.2,cz=0,tilt=5);table(-.72,(.62,.52,.42));box(mat('blue',(.012,.12,.42),.35,0,3,.05,coat=.5),0,0,-.05,1.32,.12,1.32,.03);end(S,'x_square',[])
def x_idcard():      # a card with a photo that is nobody
    S=start(.15,cz=0);table(-.66,(.30,.17,.09));S.camera.location=(0,-4.1,3.4);S.camera.rotation_euler=(math.radians(44.5),0,0);import mathutils;t=8;M=mathutils.Matrix.Rotation(math.radians(t),4,'Z')
    def on(m,x,y,z,a,b,h,bev=.004):v=M@Vector((x,y,0));return box(m,v.x,v.y-.1,-.655+z,a,b,h,bev,(0,0,t))
    w=mat('card',(.84,.88,.90),.4,0,3,.05,coat=.3);b=mat('blue',(.02,.16,.40),.4,coat=.3);g=mat('grey',(.50,.56,.60),.5);d=mat('line',(.12,.15,.18),.6);on(w,0,0,.012,1.72,1.08,.016,.007);on(b,0,.41,.022,1.70,.22,.004,.002);on(g,-.52,-.09,.022,.48,.62,.004,.002)
    for x,y,r,sy in((-.52,.03,.115,1.15),(-.52,-.27,.20,.62)):v=M@Vector((x,y,0));o=ball(d,v.x,v.y-.1,-.655+.024,r);o.scale=(1,sy,.02);o.rotation_euler[2]=math.radians(t)
    for y,l in((.17,.72),(.04,.52),(-.09,.80),(-.22,.60)):on(d,-.14+l/2,y,.022,l,.045,.004,.001)
    on(mat('foil',(.80,.62,.25),.25,1,9,.2),.62,-.33,.022,.22,.16,.004,.01);end(S,'x_idcard',[])
def x_tower():      # the Eiffel Tower, built of rods
    S=start(.25,cz=0,dist=8.2);S.camera.data.lens=103;m=mat('iron',(.24,.15,.09),.55,.4,6,.15);Z=-1.03;H=2.0;half=lambda t:.46*math.exp(-3.1*t)+.012+.02*(1-t);wide=lambda t:.155*math.exp(-2.2*t)+.004      # half the width of the tower, and the width of a leg, at the height t
    def p(cx,cy,ix,iy,t):h=half(t);w=min(wide(t),h);return (cx*(h-ix*w*2 if h-ix*w*2>0 else 0),cy*(h-iy*w*2 if h-iy*w*2>0 else 0),Z+t*H)
    N=[0,.045,.09,.135,.18,.225,.27,.315,.36,.40,.44,.48,.52,.56,.60,.64,.68,.72,.76,.80,.84,.88,.92]
    for cx in(-1,1):
        for cy in(-1,1):
            for a,b in zip(N,N[1:]):
                q=[(0,0),(1,0),(1,1),(0,1)];r=.0125*(1-.5*a)
                for i in range(4):
                    u,v=q[i],q[(i+1)%4];rod(m,p(cx,cy,*u,a),p(cx,cy,*u,b),r);rod(m,p(cx,cy,*u,a),p(cx,cy,*v,b),r*.6);rod(m,p(cx,cy,*v,a),p(cx,cy,*u,b),r*.6);rod(m,p(cx,cy,*u,b),p(cx,cy,*v,b),r*.6)
    for t,k,h in((.185,1.16,.05),(.375,1.22,.035),(.905,2.2,.03)):w=2*half(t)*k;box(m,0,0,Z+t*H,w,w,h,.003);box(m,0,0,Z+t*H+h*.8,w*.94,w*.94,h*.5,.002)
    for s in(-1,1):      # the arches between the legs
        A=[(.285*math.cos(a),.27*math.sin(a)) for a in [math.pi*i/28 for i in range(29)]]
        for (a,b),(c,d) in zip(A,A[1:]):
            e=.40*s;rod(m,(a,e,Z+.06+b),(c,e,Z+.06+d),.011);rod(m,(e,a,Z+.06+b),(e,c,Z+.06+d),.011);rod(m,(a*1.12,e,Z+.06+b*1.12),(c*1.12,e,Z+.06+d*1.12),.008);rod(m,(a,e,Z+.06+b),(c*1.12,e,Z+.06+d*1.12),.005)
    rod(m,(0,0,Z+.90*H),(0,0,Z+1.0*H),.012);box(m,0,0,Z+.94*H,.045,.045,.05,.004);end(S,'x_tower',[])
def x_gum():      # sticks of chewing gum, one of them open
    S=start(.2,cz=0,tilt=34);table(-.5,(.62,.52,.42));g=mat('gum',(.80,.52,.58),.6,0,9,.04,.1);f=mat('foil',(.75,.77,.80),.28,1,14,.1,.5);p=mat('paper',(.02,.30,.34),.5,0,6,.05,coat=.2);w=mat('white',(.88,.90,.88),.5)
    for i,(x,y,t) in enumerate(((-.10,.42,6),(-.16,.14,-5))):box(p,x,y,-.47,1.30,.22,.035,.006,(0,0,t));o=box(f,x+.60*math.cos(math.radians(t)),y+.60*math.sin(math.radians(t)),-.469,.14,.215,.037,.004,(0,0,t));o=box(w,x-.1,y,-.4515,.60,.05,.002,.0,(0,0,t))
    t=16;c,s_=math.cos(math.radians(t)),math.sin(math.radians(t));box(f,.02,-.34,-.492,1.36,.36,.006,.002,(0,0,t));box(g,.04,-.33,-.472,1.22,.19,.03,.006,(0,0,t))
    for i in range(16):u=-.57+i*.076;box(g,.04+u*c,-.33+u*s_,-.456,.012,.185,.008,.003,(0,0,t+18))
    end(S,'x_gum',[])
def x_mop():
    S=start(.2,cz=.12,tilt=8);table(-.95,(.62,.52,.42));wd=mat('stick',(.62,.40,.20),.45,0,3,.3,.2,(9,9,1),coat=.3);st=mat('yarn',(.82,.80,.74),.9,0,30,.12,.6);r2=mat('clip',(.02,.22,.45),.35,coat=.4);T=math.radians(-20);o0=Vector((-.40,0,-.90));U=Vector((-math.sin(T),0,math.cos(T)));A=Vector((math.cos(T),0,math.sin(T)));Y=Vector((0,1,0));R=random.Random(2);at=lambda a,b,h:o0+A*a+Y*b+U*h
    rod(wd,at(0,0,.55),at(0,0,2.5),.036);rod(r2,at(-.17,0,.60),at(.17,0,.60),.05);rod(r2,at(0,0,.58),at(0,0,.78),.055)
    for i in range(230):      # every string: from the clip down to the floor and a little along it
        a=R.uniform(-1,1);b=R.choice((-1,1))*R.uniform(.2,1);e=Vector((-.40+a*.50+R.uniform(-.05,.05)+.10,b*.34-.02,-.93+R.uniform(0,.03)));p0=at(a*.16,b*.03,.60);p1=at(a*.25,b*.13,.40);p2=Vector((e.x*.85+p1.x*.15,e.y*.85,-.80));P=[p0,p1,p2,e]
        q=[((1-t)**3)*P[0]+3*t*(1-t)**2*P[1]+3*t*t*(1-t)*P[2]+t**3*P[3] for t in [j/7 for j in range(8)]]
        for x,y in zip(q,q[1:]):rod(st,x,y,.017)
    end(S,'x_mop',[])
def x_pacifier():
    S=start(.2,cz=0,tilt=24);S.cycles.max_bounces=12;S.cycles.transmission_bounces=8;table(-.5,(.62,.52,.42));b=mat('blue',(.03,.32,.55),.25,coat=.6);w=mat('white',(.90,.90,.88),.3,coat=.4);n=mat('nipple',(.82,.52,.22),.15,coat=.7);n.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.55
    import mathutils;M=mathutils.Matrix.Translation((0,0,-.12))@mathutils.Matrix.Rotation(math.radians(-58),4,'Z')@mathutils.Matrix.Rotation(math.radians(76),4,'Y')
    o=lathe(b,[(0,.0),(.42,.02),(.47,.05),(.46,.09),(.40,.075),(0,.05)]);o.data.transform(mathutils.Matrix.Diagonal((.78,1.12,1,1)));o.matrix_world=M
    o=lathe(n,[(.13,.06),(.11,.12),(.10,.22),(.13,.33),(.17,.43),(.165,.53),(.10,.61),(0,.63)]);o.matrix_world=M
    o=lathe(w,[(0,-.09),(.15,-.085),(.17,-.05),(.17,.01)]);o.matrix_world=M;k=64;m=16;B=bmesh.new();V=[]
    for i in range(k):
        a=2*math.pi*i/k;V.append([B.verts.new(((.235+.035*math.cos(2*math.pi*j/m))*math.cos(a),(.235+.035*math.cos(2*math.pi*j/m))*math.sin(a),.035*math.sin(2*math.pi*j/m))) for j in range(m)])
    for i in range(k):
        for j in range(m):B.faces.new((V[i][j],V[(i+1)%k][j],V[(i+1)%k][(j+1)%m],V[i][(j+1)%m]))
    bmesh.ops.recalc_face_normals(B,faces=B.faces);me=bpy.data.meshes.new('ring');B.to_mesh(me);o=add(me,'ring',w,smooth=True);o.matrix_world=M@mathutils.Matrix.Translation((.17,0,-.09))@mathutils.Matrix.Rotation(math.radians(-62),4,'Y')@mathutils.Matrix.Translation((.10,0,0));end(S,'x_pacifier',[])
def x_bsugar():      # brown sugar in a white bowl
    S=start(.2,cz=0,tilt=24);table(-.55,(.30,.17,.09));w=mat('bowl',(.88,.88,.86),.2,coat=.6);m=mat('sugar',(.40,.19,.06),.85,0,40,.25,.9);z=-.55;lathe(w,[(0,0),(.28,0),(.30,.03),(.50,.20),(.62,.44),(.635,.46),(.62,.46),(.48,.22),(.28,.06),(0,.05)],0,.1,z);lathe(m,[(.585,.38),(.45,.45),(.28,.55),(.12,.62),(0,.635)],0,.1,z);R=random.Random(5);ms=[mat(f'g{i}',c,.6) for i,c in enumerate(((.42,.20,.06),(.52,.28,.10),(.30,.13,.04)))]
    for i in range(2600):
        d=.58*math.sqrt(R.random());a=R.uniform(0,6.283);h=.635-.25*(d/.585)**1.35;s=R.uniform(.010,.024);box(ms[i%3],d*math.cos(a),.1+d*math.sin(a),z+h+s*.2,s,s,s,0,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)))
    for i in range(160):s=R.uniform(.010,.018);box(ms[i%3],.72+R.gauss(0,.10),-.42+R.gauss(0,.07),z+s*.5,s,s,s,0,(R.uniform(0,90),0,R.uniform(0,90)))
    end(S,'x_bsugar',[])
def x_scraper():      # for the ice on the windows of a car
    S=start(.2,cz=0,tilt=30);table(-.5,(.55,.62,.68));r=mat('red',(.60,.03,.02),.3,coat=.5);b=mat('blade',(.62,.78,.86),.15,coat=.6);k=mat('foam',(.015,.015,.017),.85,0,30,.2,.4);t=math.radians(22);R=random.Random(3);w=mat('snow',(.86,.89,.92),.8)
    at=lambda u,v=0,z=-.42:(u*math.cos(t)-v*math.sin(t),u*math.sin(t)+v*math.cos(t),z);rod(r,at(-.95),at(.45),.045);rod(k,at(-1.0),at(-.40),.075);o=flat(b,[(.0,-.10),(.50,-.24),(.54,-.24),(.54,.24),(.50,.24),(.0,.10)],*at(.38,0,-.44),1,.03);o.rotation_euler=(math.radians(-90),0,t);o.data.transform(__import__('mathutils').Matrix.Diagonal((1,1,-1,1)))
    for i in range(700):s=R.uniform(.010,.035);p=at(.98+abs(R.gauss(0,.12)),R.gauss(0,.22),-.5+s*.4);ball(w,*p,s) if i<160 else box(w,*p,s,s,s,0,(R.uniform(0,90),R.uniform(0,90),0))
    end(S,'x_scraper',[])
def x_pothole():
    S=start(.2,cz=0,tilt=34);a=mat('asphalt',(.10,.10,.105),.85,0,60,.6,.9);g=mat('gravel',(.16,.14,.12),.9,0,20,.5,.6);y=mat('line',(.80,.55,.08),.7,0,14,.3,.3);water=mat('water',(.03,.04,.05),.03,coat=1);R=random.Random(8);b=bmesh.new();n=120;m=26;V=[];ph=[R.uniform(0,6.28) for _ in range(5)]
    edge=lambda t:.62*(1+.10*math.sin(3*t+ph[0])+.07*math.sin(5*t+ph[1])+.05*math.sin(9*t+ph[2])+.03*math.sin(17*t+ph[3]))
    for j in range(m):
        k=j/(m-1);row=[]
        for i in range(n):
            t=2*math.pi*i/n;e=edge(t)
            if k<.5:d=e*k*2;z=-.17+.03*math.sin(d*17+t*3)+(.06*(k*2)**4)
            else:d=e+(6-e)*((k-.5)*2)**2.4;z=0
            if .5<=k<.56:z=-.0
            row.append(b.verts.new((d*math.cos(t),d*math.sin(t)*.72,-.5+z+R.uniform(-.006,.006)*(k<.5))))
        V.append(row)
    for p,q in zip(V,V[1:]):
        for i in range(n):b.faces.new((p[i],p[(i+1)%n],q[(i+1)%n],q[i]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('road');b.to_mesh(me);add(me,'road',a,smooth=False);disc(water,0,0,0,.50);o=bpy.context.scene.collection.objects[-1];o.rotation_quaternion=(1,0,0,0);o.location=(.02,-.03,-.625);o.scale=(1,.66,.2)
    for i in range(260):t=R.uniform(0,6.28);d=edge(t)*R.gauss(1.02,.13);s=R.uniform(.012,.05);z=-.5 if d>edge(t) else -.60;box(g if i%3 else a,d*math.cos(t),d*math.sin(t)*.72,z+s*.3,s,s*1.2,s*.8,s*.2,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)))
    box(y,0,1.45,-.497,9,.13,.004,.0);box(y,0,1.72,-.497,9,.13,.004,.0);end(S,'x_pothole',[])
def x_vacuum():      # a vacuum cleaner with a hose
    S=start(.2,cz=.02,tilt=12);table(-.80,(.52,.40,.30));r=mat('red',(.55,.02,.02),.2,coat=.8);k=mat('black',(.015,.015,.017),.4,coat=.2);st=mat('steel',(.70,.71,.73),.2,1);z=-.80;x=.42
    o=lathe(r,[(0,-.62),(.20,-.60),(.31,-.48),(.35,-.25),(.35,.20),(.32,.42),(.20,.56),(0,.60)]);o.rotation_euler=(0,math.radians(90),math.radians(-14));o.location=(x,.1,z+.42);lathe(k,[(.352,-.10),(.360,-.09),(.360,-.02),(.352,-.01)]).matrix_world=o.matrix_world.copy();q=bpy.context.scene.collection.objects[-1];q.rotation_euler=o.rotation_euler;q.location=o.location
    for dx,dy in((-.30,-.24),(.34,-.30),(-.22,.42)):w=disc(k,x+dx,.0+dy,z+.15,.15,.07)
    rod(k,(x-.25,.12,z+.86),(x+.25,.0,z+.86),.03);rod(k,(x-.25,.12,z+.86),(x-.27,.12,z+.74),.03);rod(k,(x+.25,0,z+.86),(x+.27,0,z+.74),.03);P=[Vector(p) for p in((x-.60,.24,z+.45),(-.45,.30,z+.62),(-.62,.35,z+1.55),(-1.02,.20,z+1.62),(-.96,.0,z+1.22))]
    C=lambda t:sum((Vector(p)*(math.comb(4,i)*t**i*(1-t)**(4-i)) for i,p in enumerate(P)),Vector());N=70
    for i in range(N):rod(k,C(i/N),C((i+.62)/N),.052);rod(k,C(i/N),C((i+1)/N),.043)
    rod(st,(-.96,.0,z+1.24),(-.62,-.45,z+.10),.036);box(k,-.60,-.52,z+.055,.62,.20,.09,.03,(0,0,-14));end(S,'x_vacuum',[])
def x_tempo():      # a car shelter for the winter, as Québec knows it: a white tent over the driveway
    S=start(-.15,cz=.32,tilt=9,dist=14.5);t=math.radians(-34);R=random.Random(4);w=mat('sheet',(.74,.77,.80),.42,0,2,.05,.25,coat=.15);sn=mat('snow',(.86,.89,.94),.8,0,5,.06,.6);g=mat('zip',(.30,.32,.35),.5);n=48;L=3.6;z=-.95
    def arch(k,sag=0):      # half of the outline, from the ground on the left over the top to the right
        u=2*k/n-1;a=abs(u);sx=1 if u>0 else -1
        if a>.62:x,h=1.12-.02*(1-(a-.62)/.38),1.18*(1-(a-.62)/.38)
        else:b=a/.62;x,h=1.10*math.sin(b*math.pi/2)**1.12,1.18+.92*math.cos(b*math.pi/2)**.92
        return sx*(x-sag),h-sag*.8
    at=lambda x,y,h:(x*math.cos(t)-(y)*math.sin(t)-.10,x*math.sin(t)+y*math.cos(t),z+h);b=bmesh.new();V=[];m=90
    for i in range(m+1):
        q=i/m;sag=.045*abs(math.sin(q*math.pi*5))**.6;V.append([b.verts.new(at(arch(k,sag)[0],(q-.5)*L,arch(k,sag)[1])) for k in range(n+1)])
    for p,q in zip(V,V[1:]):
        for k in range(n):b.faces.new((p[k],p[k+1],q[k+1],q[k]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('t');b.to_mesh(me);add(me,'t',w,smooth=True)
    b=bmesh.new();c=[[b.verts.new(at(arch(k)[0]*r,-L/2-.02+.035*math.sin(r*7)*math.sin(k*.9),arch(k)[1]*r if r else 0)) for k in range(n+1)] for r in(1,.9,.75,.6,.45,.3,.15,.02)]
    for p,q in zip(c,c[1:]):
        for k in range(n):b.faces.new((p[k],p[k+1],q[k+1],q[k]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('f');b.to_mesh(me);add(me,'f',w,smooth=True)
    for x,h in((-.80,1.50),(.80,1.50)):rod(g,at(x,-L/2-.05,0),at(x,-L/2-.05,h),.014)
    rod(g,at(-.80,-L/2-.05,1.50),at(.80,-L/2-.05,1.50),.014);o=box(mat('window',(.55,.63,.70),.08,coat=.8),*at(0,-L/2-.045,1.72),.52,.01,.22,.01,(0,0,math.degrees(t)))
    for i in range(6):
        P=[at(arch(k)[0]*1.004,(i/5-.5)*L,arch(k)[1]*1.003) for k in range(n+1)]
        for p,q in zip(P,P[1:]):rod(w,p,q,.022)
    b=bmesh.new();N=110;G=[[b.verts.new(((i/N-.5)*13,(j/N-.42)*13,z-.02+.03*math.sin(i*.33+j*.11)+.025*math.sin(j*.41-i*.2)+R.uniform(-.004,.004))) for j in range(N+1)] for i in range(N+1)]
    for i in range(N):
        for j in range(N):b.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]))
    me=bpy.data.meshes.new('g');b.to_mesh(me);add(me,'g',sn,smooth=True)
    for x,y,a,s in((1.32,-.2,1.9,1),(1.42,1.0,1.5,2),(-1.35,-.3,1.6,3)):o=heap(sn,*at(x,y,-.03),a,.7,.17,s);o.rotation_euler=(0,0,t+math.pi/2)
    end(S,'x_tempo',[])
def x_pate():      # a piece of pâté chinois: meat, corn, mashed potatoes
    S=start(.25,cz=.02,tilt=21);table(-.55,(.20,.11,.06));w=mat('plate',(.86,.86,.84),.18,coat=.7);z=-.55;lathe(w,[(0,0),(.62,0),(.70,.03),(1.12,.11),(1.13,.125),(1.11,.13),(.70,.055),(.60,.04),(0,.04)],0,0,z);R=random.Random(7);t=math.radians(27);X,Y=.56,.42;z+=.04
    at=lambda x,y:(x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t));M=[mat(f'm{i}',c,.6,0,22,.6,1,coat=.1) for i,c in enumerate(((.17,.078,.040),(.22,.105,.055),(.12,.052,.027)))];K=[mat(f'k{i}',c,.22,0,5,.15,.1,coat=.6) for i,c in enumerate(((.86,.50,.03),(.80,.42,.02),(.90,.60,.08)))]
    box(M[2],*at(0,0),z+.10,2*X-.10,2*Y-.10,.20,.03,(0,0,27))
    def lump(m,x,y,h,r,f):o=ball(m,*at(x,y),h,r);o.scale=(R.uniform(.8,1.3),R.uniform(.7,1.1),f);o.rotation_euler=(R.uniform(0,3),R.uniform(0,3),R.uniform(0,6))
    def rim():      # a point near one of the sides of the piece
        a=R.random()
        return (R.uniform(-X,X),-Y+R.uniform(-.02,.06)) if a<.5 else ((R.choice((-1,1))*(X-R.uniform(-.02,.06)),R.uniform(-Y,Y)) if a<.95 else (R.uniform(-X,X),Y))
    for i in range(2600):x,y=rim();s=R.uniform(.018,.055);box(M[i%3],*at(x,y),z+R.uniform(.01,.21),s,s*R.uniform(.5,1),s*R.uniform(.4,.9),s*.16,[R.uniform(0,90) for _ in'xyz'])
    for i in range(560):x,y=rim();lump(K[i%3],x*1.01,y*1.01,z+R.uniform(.215,.31),R.uniform(.030,.038),.6)
    box(K[1],*at(0,0),z+.26,2*X-.10,2*Y-.10,.12,.03,(0,0,27))
    for i in range(26):x,y=R.uniform(-.9,.9),-Y-R.uniform(.05,.22);lump((K+M)[i%6],x*.8,y,z+.03,R.uniform(.026,.04),.75)
    p=mat('mash',(.80,.60,.27),.55,0,7,.45,.9);b=bmesh.new();n=70;ph=[R.uniform(0,6) for _ in range(8)];F=lambda x,y:.022*math.sin(5*x+ph[0]+3*y)+.018*math.sin(7*y+ph[1]+4*x)+.012*math.sin(17*x+ph[2]-9*y)+.010*math.sin(21*y+ph[3]+13*x)+.006*math.sin(41*x+29*y+ph[4])+.005*math.sin(47*y-33*x+ph[5])+R.uniform(-.003,.003)
    top=[[None]*(n+1) for _ in range(n+1)]
    for i in range(n+1):
        for j in range(n+1):
            x,y=2*i/n-1,2*j/n-1;e=max(abs(x),abs(y));r=max(0,(e-.80)/.20);top[i][j]=b.verts.new((*at(x*X*(1.02+.010*math.sin(5*y+1)+.006*math.sin(13*y)),y*Y*(1.02+.012*math.sin(4*x+2)+.007*math.sin(15*x))),z+.32+(.20+F(x*X*2,y*Y*2))*(1-r**2.6)**.6+R.uniform(-.010,.010)*(r>0)-.012*(r>.99)))
    for i in range(n):
        for j in range(n):b.faces.new((top[i][j],top[i+1][j],top[i+1][j+1],top[i][j+1]))
    me=bpy.data.meshes.new('mash');b.to_mesh(me);add(me,'mash',p,smooth=True);c=[mat('pap',(.42,.075,.012),.7),mat('pars',(.05,.16,.02),.6)]
    for i in range(900):
        x,y=max(-.8,min(.8,R.gauss(0,.42))),max(-.8,min(.8,R.gauss(0,.42)));q=me.vertices[int((x+1)/2*n)*(n+1)+int((y+1)/2*n)].co;s=R.uniform(.003,.008) if i%9 else R.uniform(.010,.022);box(c[i%9==0],q.x,q.y,q.z+.002,s,s*R.uniform(.6,1.4),.003,0,(R.uniform(-20,20),R.uniform(-20,20),R.uniform(0,90)))
    end(S,'x_pate',[])
def radio():      # an old portable radio, cut out: it stands in front of a room beside a recording (standing in js/art.js)
    S=start(.25,cz=.09,tilt=7,dist=7.9);r=mat('red',(.50,.045,.025),.32,0,3,.06,coat=.5);k=mat('black',(.018,.018,.02),.45);st=mat('steel',(.72,.72,.74),.22,1);cr=mat('cream',(.80,.72,.56),.35,coat=.4);g=mat('grille',(.30,.29,.27),.35,.8);t=math.radians(-20);R=(0,0,-20)
    at=lambda x,y,z:(x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z-.12);B=lambda m,x,y,z,w,d,h,b=.01:box(m,*at(x,y,z),w,d,h,b,R)
    B(r,0,0,0,1.90,.50,1.16,.13);B(cr,0,-.225,0,1.70,.09,.97,.05);B(st,0,-.245,0,1.74,.05,1.01,.05)
    for a,z in((-.36,.02),):
        rod(k,at(a,-.262,z),at(a,-.285,z),.40);rod(st,at(a,-.262,z),at(a,-.292,z),.415);rod(k,at(a,-.27,z),at(a,-.296,z),.385)
        for i in range(-19,20):
            for j in range(-19,20):
                x,y=i*.0195,j*.0195
                if x*x+y*y<.368**2 and (i+j)%2:ball(g,*at(a+x,-.297,z+y),.0098)
    B(k,.44,-.285,.26,.66,.03,.30,.03);B(mat('dial',(.86,.74,.44),.3,glow=.35),.44,-.296,.26,.60,.02,.24,.02)
    for i in range(25):B(k,.165+i*.023,-.309,.30-(.012 if i%4 else 0),.0045,.004,.045+(.03 if i%4==0 else 0),0)
    B(mat('needle',(.75,.03,.02),.4),.52,-.312,.26,.012,.006,.21,0)
    for x in(.24,.64):
        rod(k,at(x,-.28,-.20),at(x,-.33,-.20),.135);rod(st,at(x,-.30,-.20),at(x,-.40,-.20),.115);rod(cr,at(x,-.38,-.20),at(x,-.405,-.20),.095);B(k,x+.03,-.41,-.15,.014,.006,.07,0)
    for i in range(4):B(st if i!=1 else k,.20+i*.16,-.285,-.40,.12,.05,.055,.012)
    P=[at(-.80,0,.52),at(-.80,0,.80),at(.80,0,.80),at(.80,0,.52)]
    for p,q in zip(P,P[1:]):rod(st,p,q,.028)
    for p in P[1:3]:ball(st,*p,.030)
    rod(k,at(-.42,0,.80),at(.42,0,.80),.050);a,b=at(.70,.16,.58),at(1.08,.20,1.12);rod(st,a,b,.013);ball(st,*b,.026);ball(st,*a,.035)
    for x in(-.7,.7):B(k,x,-.05,-.60,.18,.30,.06,.02)
    end(S,'radio',[])
def dull():      # no lamp mirrored in the table when it is seen from above
    I=bpy.context.scene.collection.objects[-1].data.materials[0].node_tree.nodes['Principled BSDF'].inputs;I['Coat Weight'].default_value=0;I['Roughness'].default_value=.75;I['Specular IOR Level'].default_value=.2
def x_butter():      # a piece of butter on a dish, one slice cut off
    S=start(.2,cz=-.12,tilt=24);table(-.55,(.24,.14,.08));dull();w=mat('dish',(.86,.87,.86),.16,coat=.8);m=mat('butter',(.90,.66,.22),.38,0,4,.05,.12,coat=.25);m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.35;m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(.25,.15,.05);st=mat('steel',(.72,.72,.74),.16,1);t=math.radians(16);at=lambda x,y,z:(x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z);z=-.55
    o=lathe(w,[(0,0),(.70,0),(.80,.03),(1.05,.09),(1.06,.105),(1.04,.11),(.80,.055),(.70,.04),(0,.04)],0,0,z);o.scale=(1.12,.74,1);o.rotation_euler=(0,0,t)
    box(m,*at(.17,0,z+.255),1.02,.50,.42,.022,(0,0,16));o=box(m,*at(-.47,-.03,z+.098),.42,.50,.11,.018,(0,0,24));o=box(m,*at(-.55,.02,z+.205),.42,.49,.09,.018,(3,-4,9))
    b=bmesh.new();P=[(-.62,.0),(-.60,.075),(-.45,.10),(.02,.10),(.05,.03),(.05,-.03),(-.52,-.045)];v=[b.verts.new((x,y,0)) for x,y in P];f=b.faces.new(v);r=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,vec=(0,0,.012),verts=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('blade');b.to_mesh(me);add(me,'blade',st,(.30,-.76,z+.012),(0,0,8),.004);o=box(mat('grip',(.10,.045,.02),.4,0,4,.3,.2,(1,9,9),coat=.3),0.70,-.695,z+.03,.78,.10,.045,.02,(0,0,8));end(S,'x_butter',[])
def x_key():      # two house keys on a ring
    S=start(.25,cz=-.38,tilt=50,dist=4.1);table(-.5,(.20,.115,.065));dull();R=random.Random(2);br=mat('brass',(.80,.55,.20),.24,1,6,.12,.05);st=mat('steel',(.70,.71,.73),.22,1,6,.1,.05);z=-.485
    def key(m,x,y,a,h,cuts):
        b=bmesh.new();n=40;O=[]
        for i in range(n+1):q=math.radians(22+316*i/n);O.append((.30*math.cos(q)*.95,.33*math.sin(q)))
        low=[(.36,-.105),(.42,-.105),(.44,-.085)]+[(p,-.085+c) for p,c in cuts]+[(1.22,-.03),(1.27,.02),(1.22,.075),(.44,.085),(.42,.105),(.36,.105)];O=O+low
        v=[b.verts.new((p,q,0)) for p,q in O];H=[b.verts.new((-.15+.075*math.cos(-2*math.pi*i/28),.075*math.sin(-2*math.pi*i/28),0)) for i in range(28)];E=[b.edges.new((L[i],L[(i+1)%len(L)])) for L in(v,H) for i in range(len(L))];bmesh.ops.triangle_fill(b,use_beauty=True,use_dissolve=False,edges=E)
        r=bmesh.ops.extrude_face_region(b,geom=list(b.faces));bmesh.ops.translate(b,vec=(0,0,.035),verts=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('key');b.to_mesh(me);add(me,'key',m,(x,y,h),(0,1.5 if h>z else 0,a),.006)
        c,s_=math.cos(math.radians(a)),math.sin(math.radians(a))
        for w_ in(.022,-.030):box(mat('groove',(.10,.07,.03) if m is br else (.12,.12,.13),.5,.8),x+.80*c-w_*s_,y+.80*s_+w_*c,h+.0345+(.80*-.026 if h>z else 0),.72,.014,.004,0,(0,1.5 if h>z else 0,a))
    C=[(.52,.0),(.58,.055),(.64,.055),(.70,.0),(.76,.03),(.82,.03),(.88,.075),(.94,.075),(1.0,.015),(1.08,.05),(1.14,.05)];D=[(.52,.04),(.60,.04),(.66,.0),(.72,.07),(.80,.07),(.86,.02),(.93,.02),(.99,.06),(1.08,.0),(1.14,.04)]
    key(br,-.42,.08,-24,z,C);key(st,-.40,.28,12,z+.04,D);n=90
    for k in range(2):
        P=[(-.72+.30*math.cos(2*math.pi*i/n),.26+.30*math.sin(2*math.pi*i/n),z+.05+.022*k+.03*math.sin(2*math.pi*i/n)) for i in range(n+1)]
        for p,q in zip(P,P[1:]):rod(st,p,q,.014)
    end(S,'x_key',[])
def x_shovel():      # a snow shovel that stands in the snow
    S=start(.0,cz=.12,tilt=8,dist=7.5);sn=mat('snow',(.86,.89,.94),.8,0,5,.06,.6);b_=mat('blade',(.015,.10,.38),.35,0,4,.08,.05,coat=.3);wd=mat('wood',*WOOD);st=mat('steel',(.70,.71,.73),.25,1);k=mat('black',(.02,.02,.022),.5);R=random.Random(6);b=bmesh.new();n,m=40,30;V=[]
    M=__import__('mathutils').Matrix.Rotation(math.radians(-13),4,'Y')@__import__('mathutils').Matrix.Rotation(math.radians(-10),4,'X')
    for i in range(n+1):
        u=2*i/n-1;V.append([b.verts.new(M@Vector((u*(.50-.05*(j/m)**6),.16*u*u*(.6+.4*j/m)-.10*(j/m)**2+.02*math.cos(u*5*math.pi)*(j/m<.93),-.95+.88*j/m-.03*abs(u)**5*(j/m)))) for j in range(m+1)])
    for i in range(n):
        for j in range(m):b.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
    me=bpy.data.meshes.new('b');b.to_mesh(me);o=add(me,'b',b_,smooth=True);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.022
    p=lambda *a:tuple(M@Vector(a));rod(wd,p(0,-.05,-.35),p(0,-.02,1.02),.036);rod(b_,p(0,-.055,-.42),p(0,-.045,-.02),.055);rod(k,p(-.15,-.02,1.20),p(.15,-.02,1.20),.034);rod(k,p(-.15,-.02,1.20),p(0,-.02,1.0),.026);rod(k,p(.15,-.02,1.20),p(0,-.02,1.0),.026)
    for x in(-.15,.15):ball(k,*p(x,-.02,1.20),.034)
    b=bmesh.new();N=120;G=[[b.verts.new(((i/N-.5)*9,(j/N-.35)*9,-.78+.05*math.sin(i*.21+j*.09)+.04*math.sin(j*.27-i*.13)+.16*math.exp(-(((i/N-.5)*9-.1)**2+((j/N-.35)*9+.02)**2)*2.4)+R.uniform(-.006,.006))) for j in range(N+1)] for i in range(N+1)]
    for i in range(N):
        for j in range(N):b.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]))
    me=bpy.data.meshes.new('g');b.to_mesh(me);add(me,'g',sn,smooth=True)
    for i in range(160):s=R.uniform(.012,.05);x=R.gauss(.1,.42);y=-abs(R.gauss(.1,.35));box(sn,x,y,-.76+.13*math.exp(-(x*x+y*y)*2.4)+s*.3,s,s*1.2,s*.8,s*.25,[R.uniform(0,90) for _ in'xyz'])
    end(S,'x_shovel',[])
def page():      # the front page of a newspaper that does not exist
    from PIL import Image,ImageDraw,ImageFont
    F='/usr/share/fonts/truetype/';f=lambda n,s:ImageFont.truetype(F+n,s);W_,H_=1500,1080;I=Image.new('RGB',(W_,H_),(226,221,208));d=ImageDraw.Draw(I);T='dejavu/DejaVuSerif-Bold.ttf';N_='dejavu/DejaVuSerif.ttf';ink=(28,27,26)
    d.text((W_/2,92),'LES NOUVELLES',fill=ink,font=f(T,128),anchor='mm');d.line((50,172,1450,172),fill=ink,width=4);d.text((60,182),'Lundi 28 décembre',fill=ink,font=f(N_,26));d.text((1440,182),'2 $',fill=ink,font=f(N_,26),anchor='ra');d.line((50,222,1450,222),fill=ink,width=2)
    d.text((60,240),'La première neige arrive',fill=ink,font=f(T,84));words='La ville se réveille sous une belle neige blanche. Les enfants jouent dehors et les autobus roulent plus lentement. Une dame sourit : « Enfin, c\'est l\'hiver ! » Les écoles restent ouvertes. Le marché ouvre à neuf heures. Demain, il fera plus froid, mais le soleil revient mercredi. Le métro circule comme d\'habitude.'.split();g=f(N_,23)
    im=Image.open(os.environ.get('NEWSPHOTO','/tmp/photos/a1ef191eb6a6d6fe.jpg')).convert('L');im=im.crop((0,int(im.height*.08),im.width,int(im.height*.92)));im=im.resize((700,int(700*im.height/im.width)));im=im.crop((0,0,700,min(im.height,470)));I.paste(Image.merge('RGB',[im.point(lambda v,q=q:int(q*(.10+.88*v/255))) for q in(226,221,208)]),(60,370));k=0
    d.text((60,380+im.height),'Le matin, au centre-ville',fill=ink,font=f(N_,22))
    for x,y0,y1 in((60,885,1060),(415,885,1060),(790,370,1060),(1125,370,1060)):
        y=y0;L=''
        while y<y1:
            a=words[k%len(words)]
            if g.getlength(L+' '+a)>318:d.text((x,y),L.strip(),fill=ink,font=g);y+=31;L=a
            else:L+=' '+a
            k+=1
    p=OUT+'/page.png';I.save(p);return p
def x_news():
    S=start(.15,cz=-.47,tilt=44,dist=4.9);table(-.5,(.23,.13,.075));dull();pg=page();t=math.radians(-11);pa=mat('paper',(.72,.69,.62),.8);m=bpy.data.materials.new('front');m.use_nodes=True;n=m.node_tree;B=n.nodes['Principled BSDF'];B.inputs['Roughness'].default_value=.8;i=n.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(pg);n.links.new(i.outputs[0],B.inputs['Base Color'])
    def sheet(mt,h,dx,dy,k):
        b=bmesh.new();uv=b.loops.layers.uv.new('u');N,Q=60,40;V=[]
        for a in range(N+1):
            row=[]
            for c in range(Q+1):
                u,v=a/N,c/Q;x,y=(u-.5)*2.02+dx,(v-.5)*1.45+dy;z=-.497+h+.055*max(0,1-v/.16)**2*(0)+.030*math.sin(u*3.1+k)*(1-v)**1.5+.075*max(0,(u-.72)/.28)**2*max(0,1-v*1.6)+h*.8*max(0,(v-.90)/.10)
                row.append((b.verts.new((x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z)),u,v))
            V.append(row)
        for a in range(N):
            for c in range(Q):
                q=(V[a][c],V[a+1][c],V[a+1][c+1],V[a][c+1]);f=b.faces.new([w[0] for w in q])
                for l,w in zip(f.loops,q):l[uv].uv=(w[1],w[2])
        me=bpy.data.meshes.new('s');b.to_mesh(me);o=add(me,'s',mt,smooth=True);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.0035
    for k in range(9):sheet(pa,.004+k*.0062,.006*math.sin(k*2.3),.008*math.cos(k*1.7),0)
    sheet(m,.066,0,0,0);end(S,'x_news',[])
COLOURS={'red':(.58,.015,.012),'blue':(.012,.10,.50),'green':(.02,.30,.06),'yellow':(.88,.52,.01),'white':(.88,.88,.87),'black':(.008,.008,.009),'brown':(.16,.060,.022),'grey':(.24,.25,.26)}
def tin(name,col):      # an open tin of paint, and a line of the same paint
    S=start(.15,cz=-.05,tilt=33);table(-.62,(.62,.52,.42) if name!='white' else (.28,.17,.10));st=mat('tin',(.62,.63,.65),.3,.95,5,.08);p=mat('paint',col,.12,0,1.5,.04,coat=.9);x,y,z=-.12,.05,-.62
    b=bmesh.new();n=96;P=[(.56,0),(.58,.02),(.58,.66),(.60,.68),(.60,.70),(.555,.70),(.555,.03)];V=[[b.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),h)) for i in range(n)] for r,h in P]
    for a,c in zip(V,V[1:]):
        for i in range(n):b.faces.new((a[i],a[(i+1)%n],c[(i+1)%n],c[i]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('tin');b.to_mesh(me);o=add(me,'tin',st,(x,y,z),smooth=True);o.data.polygons.foreach_set('use_smooth',[True]*len(me.polygons));m=o.modifiers.new('e','EDGE_SPLIT');m.split_angle=math.radians(35)
    disc(p,x,y,0,.553);bpy.context.scene.collection.objects[-1].rotation_quaternion=(1,0,0,0);d=bpy.context.scene.collection.objects[-1];d.location=(x,y,z+.60)
    R=random.Random(3)
    for q,(a,r) in enumerate(((-1.35,.045),(-1.05,.06),(-1.72,.035))):      # paint that ran over the edge
        h=(.42,.60,.26)[q];c,s_=math.cos(a),math.sin(a);rod(p,(x+c*.595,y+s_*.595,z+.70),(x+c*.595,y+s_*.595,z+.70-h),r*.7);ball(p,x+c*.595,y+s_*.595,z+.70-h,r);ball(p,x+c*.585,y+s_*.585,z+.70,r*.9)
    b=bmesh.new();v=[]
    for i in range(80):a=2*math.pi*i/80;q=1+.10*math.sin(3*a+1)+.06*math.sin(5*a);v.append(b.verts.new((.34*q*math.cos(a),.24*q*math.sin(a),0)))
    f=b.faces.new(v);r=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,vec=(0,0,.03),verts=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('drop');b.to_mesh(me);add(me,'drop',p,(.74,-.62,z),bevel=.024,seg=5);end(S,'x_c_'+name,[])
for _k,_c in COLOURS.items():globals()['x_c_'+_k]=lambda k=_k,c=_c:tin(k,c)
ALL='x_butter x_key x_shovel x_news radio x_tempo x_pate x_gum x_mop x_pacifier x_bsugar x_scraper x_pothole x_vacuum x_detour x_hush x_broom x_plaster x_star x_battery x_magnet x_chain x_folder x_eraser x_syrup x_drop x_soap x_radiator x_square x_idcard x_tower x_glass x_salt x_pepper x_scales x_arrowdown wsign wboard wcine wbus num cal tile1 tile2 tile3 pricetag door x_up x_left x_right x_yes x_no x_again x_warn x_card x_beside x_onb x_under x_inb x_behind x_front x_play x_swap x_vote'.split()+['x_c_'+k for k in COLOURS]
for n in NAMES or ALL:globals()[n]()
