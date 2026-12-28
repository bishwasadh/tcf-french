from hum import *
import bmesh
def mat(name,col,rough=.5,**k):
    m=bpy.data.materials.new(name);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
def lathe(name,prof,m,seg=96):
    bm=bmesh.new();vs=[bm.verts.new((r,0,z)) for r,z in prof];es=[bm.edges.new((a,b)) for a,b in zip(vs,vs[1:])]
    bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=math.tau,steps=seg);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
def wood(name='wood',a=(.30,.145,.065),b=(.105,.043,.018),plank=.16,rough=.33):
    m=bpy.data.materials.new(name);N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF']
    g=N.new('ShaderNodeTexCoord');br=N.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=1.4;br.inputs['Row Height'].default_value=plank;br.inputs['Mortar Size'].default_value=.0016;br.inputs['Color1'].default_value=(.1,.1,.1,1);br.inputs['Color2'].default_value=(.9,.9,.9,1);br.inputs['Mortar'].default_value=(0,0,0,1);L.new(g.outputs['Object'],br.inputs['Vector'])
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.6,26,8);L.new(g.outputs['Object'],mp.inputs[0])
    ad=N.new('ShaderNodeVectorMath');ad.operation='ADD';L.new(mp.outputs[0],ad.inputs[0]);sc=N.new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[3].default_value=13;L.new(br.outputs['Color'],sc.inputs[0]);L.new(sc.outputs[0],ad.inputs[1])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;n.inputs['Distortion'].default_value=1.3;L.new(ad.outputs[0],n.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.33;r.color_ramp.elements[0].color=(*b,1);r.color_ramp.elements[1].position=.68;r.color_ramp.elements[1].color=(*a,1);L.new(n.outputs[0],r.inputs[0])
    h=N.new('ShaderNodeMix');h.data_type='RGBA';h.blend_type='MULTIPLY';h.inputs[0].default_value=.45;L.new(r.outputs[0],h.inputs[6]);L.new(br.outputs['Color'],h.inputs[7]);L.new(h.outputs[2],P.inputs['Base Color'])
    mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=rough+.18;mr.inputs['To Max'].default_value=rough;L.new(n.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],P.inputs['Roughness'])
    bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;bu.inputs['Distance'].default_value=.002;L.new(n.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],P.inputs['Normal']);return m
def box(name,lo,hi,m,bev=.006):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name;o.dimensions=[b-a for a,b in zip(lo,hi)];o.location=[(a+b)/2 for a,b in zip(lo,hi)];bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;return o
def coffee_mat():
    m=bpy.data.materials.new('coffee');N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];g=N.new('ShaderNodeTexCoord');
    im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.path.dirname(os.path.abspath(__file__))+'/bg/latte.png');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(.5,.5,0);mp.inputs['Scale'].default_value=(12.2,12.2,1);L.new(g.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],im.inputs[0]);L.new(im.outputs[0],P.inputs['Base Color']);P.inputs['Roughness'].default_value=.22;return m
def cup(loc,glaze,s=1,rot=0):
    "a cappuccino cup on its saucer, in metres"
    e=bpy.data.objects.new('cup',None);bpy.context.collection.objects.link(e)
    P=[lathe('body',[(0,.007),(.020,.007),(.0225,.004),(.025,.004),(.026,.008),(.0335,.018),(.0415,.035),(.0455,.052),(.0468,.064),(.0462,.0652),(.0446,.064),(.0432,.052),(.0392,.036),(.031,.020),(.020,.012),(0,.011)],glaze),
       lathe('saucer',[(0,.0005),(.030,.0005),(.034,-.001),(.037,.001),(.055,.006),(.072,.0125),(.0735,.0145),(.0725,.0155),(.055,.0095),(.035,.0045),(.028,.004),(.027,.0052),(0,.005)],glaze),
       lathe('liquid',[(0,.0572),(.030,.0572),(.0425,.0574),(.0446,.0582)],coffee_mat())]
    cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=.0044;cu.bevel_resolution=8;cu.resolution_u=24;sp=cu.splines.new('BEZIER');pts=[(.0445,.055),(.066,.0545),(.0695,.040),(.056,.0265),(.036,.0245)];sp.bezier_points.add(len(pts)-1)
    for b,(x,z) in zip(sp.bezier_points,pts):b.co=(x,0,z);b.handle_left_type=b.handle_right_type='AUTO'
    h=bpy.data.objects.new('handle',cu);bpy.context.collection.objects.link(h);cu.materials.append(glaze);P.append(h)
    for o in P:o.parent=e
    e.location=loc;e.scale=(s,)*3;e.rotation_euler[2]=math.radians(rot);return e
def steam(loc,w,h,rotx=90,power=.5):
    "a thin sheet that lets light through; the caller sets steam.t"
    bpy.ops.mesh.primitive_plane_add(size=1,location=(loc[0],loc[1],loc[2]+h/2),rotation=(math.radians(rotx),0,0));o=bpy.context.object;o.scale=(w,h,1);o.visible_shadow=False;o.visible_glossy=False;o.visible_diffuse=False
    m=bpy.data.materials.new('steam');o.data.materials.append(m);N=m.node_tree.nodes;L=m.node_tree.links;N.clear();g=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['UV'],sx.inputs[0])
    def M(op,a,b=0,c=0):
        n=N.new('ShaderNodeMath');n.operation=op
        for i,v in enumerate((a,b,c)):
            if hasattr(v,'default_value') or hasattr(v,'links'):L.new(v,n.inputs[i])
            else:n.inputs[i].default_value=v
        return n.outputs[0]
    t=N.new('ShaderNodeValue');u,v=sx.outputs[0],sx.outputs[1]
    c=N.new('ShaderNodeCombineXYZ');L.new(M('MULTIPLY',u,1.6),c.inputs[0]);L.new(M('SUBTRACT',M('MULTIPLY',v,1.15),t.outputs[0]),c.inputs[1])
    a=N.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.5;a.inputs['Detail'].default_value=2;L.new(c.outputs[0],a.inputs[0])
    uu=M('ADD',u,M('MULTIPLY',M('SUBTRACT',a.outputs[0],.5),M('MULTIPLY',v,1.1)))
    c2=N.new('ShaderNodeCombineXYZ');L.new(M('MULTIPLY',uu,4.5),c2.inputs[0]);L.new(M('SUBTRACT',M('MULTIPLY',v,1.1),M('MULTIPLY',t.outputs[0],1.0)),c2.inputs[1])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2;n.inputs['Detail'].default_value=4;n.inputs['Distortion'].default_value=.6;L.new(c2.outputs[0],n.inputs[0])
    d=M('POWER',M('MAXIMUM',M('MULTIPLY',M('SUBTRACT',n.outputs[0],.42),3.2),0),1.5)
    side=M('MAXIMUM',M('SUBTRACT',1,M('POWER',M('MULTIPLY',M('ABSOLUTE',M('SUBTRACT',uu,.5)),M('SUBTRACT',4.2,M('MULTIPLY',v,1.4))),2)),0)
    up=M('MULTIPLY',M('MINIMUM',M('MULTIPLY',v,6),1),M('POWER',M('SUBTRACT',1,v),1.3))
    f=M('MINIMUM',M('MULTIPLY',M('MULTIPLY',M('MULTIPLY',d,side),up),power),.8)
    em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.96,.9,1);em.inputs[1].default_value=.9;tr=N.new('ShaderNodeBsdfTransparent');mx=N.new('ShaderNodeMixShader');L.new(f,mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(em.outputs[0],mx.inputs[2]);out=N.new('ShaderNodeOutputMaterial');L.new(mx.outputs[0],out.inputs[0])
    return t.outputs[0]
def backdrop(path,y,cx,cz,w,h,power):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(cx,y,cz),rotation=(math.radians(90),0,0));o=bpy.context.object;o.scale=(w,h,1);m=bpy.data.materials.new('bd');o.data.materials.append(m);N=m.node_tree.nodes;L=m.node_tree.links;N.clear();i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(path);e=N.new('ShaderNodeEmission');e.inputs[1].default_value=power;L.new(i.outputs[0],e.inputs[0]);q=N.new('ShaderNodeOutputMaterial');L.new(e.outputs[0],q.inputs[0]);return o
