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
ALL='x_glass x_salt x_pepper x_scales x_arrowdown wsign wboard wcine wbus num cal tile1 tile2 tile3 pricetag door x_up x_left x_right x_yes x_no x_again x_warn x_card x_beside x_onb x_under x_inb x_behind x_front x_play x_swap x_vote'.split()+['x_c_'+k for k in COLOURS]
for n in NAMES or ALL:globals()[n]()
