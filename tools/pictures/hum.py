import bpy,glob,os,math,io,contextlib
from mathutils import Matrix,Vector
R=os.environ.get('ROCKETBOX','/tmp/rb')+'/Assets/Avatars/'   # git clone https://github.com/microsoft/Microsoft-Rocketbox (MIT)
def load(a,name):
    n=a.split('/')[-1]; old=set(bpy.data.objects); oldm=set(bpy.data.materials)
    with contextlib.redirect_stdout(io.StringIO()): bpy.ops.import_scene.fbx(filepath=f'{R}{a}/Export/{n}_facial.fbx')
    new=[o for o in bpy.data.objects if o not in old]
    T=glob.glob(f'{R}{a}/Textures/*.tga')
    for m in [m for m in bpy.data.materials if m not in oldm]:
        k='head' if 'head' in m.name else 'glasses' if 'glass' in m.name else 'opacity' if 'opac' in m.name else 'body'
        N=m.node_tree.nodes;L=m.node_tree.links;N.clear()
        o=N.new('ShaderNodeOutputMaterial');b=N.new('ShaderNodeBsdfPrincipled');L.new(b.outputs[0],o.inputs[0])
        f=lambda s:next((t for t in T if ('_glasses_' in t)==(k=='glasses') and any(x in t for x in (f'_{k}_{s}.tga',f'_{k}_{s}_a.tga',f'_{k}_opacity_{s}.tga'))),None)
        def img(s,raw):
            p=f(s)
            if not p:return None
            i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p,check_existing=True)
            if raw:i.image.colorspace_settings.name='Non-Color'
            return i
        col=img('color',0);nor=img('normal',1);spe=img('specular',1)
        L.new(col.outputs[0],b.inputs['Base Color']) if col else print('no colour',m.name,k)
        if k in('opacity','glasses') and col:L.new(col.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.55
        if nor:
            q=N.new('ShaderNodeNormalMap');q.inputs['Strength'].default_value=1;L.new(nor.outputs[0],q.inputs['Color']);L.new(q.outputs[0],b.inputs['Normal'])
        if spe:
            mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.72;mr.inputs['To Max'].default_value=.33;L.new(spe.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
        if k=='head':
            b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(1,.35,.2);b.inputs['Subsurface Scale'].default_value=.012
            # Light in an open mouth: the tongue and the inside glow a little in their own colour. They are in the lower left corner of the painted head.
            t=N.new('ShaderNodeTexCoord');xy=N.new('ShaderNodeSeparateXYZ');L.new(t.outputs['UV'],xy.inputs[0]);I=[]
            for ax,v in((0,.205),(1,.41)):
                q=N.new('ShaderNodeMath');q.operation='LESS_THAN';q.inputs[1].default_value=v;L.new(xy.outputs[ax],q.inputs[0]);I.append(q)
            q=N.new('ShaderNodeMath');q.operation='MULTIPLY';L.new(I[0].outputs[0],q.inputs[0]);L.new(I[1].outputs[0],q.inputs[1]);q2=N.new('ShaderNodeMath');q2.operation='MULTIPLY';q2.inputs[1].default_value=float(os.environ.get('MOUTH','1.2'));L.new(q.outputs[0],q2.inputs[0])
            L.new(q2.outputs[0],b.inputs['Emission Strength']);L.new(col.outputs[0],b.inputs['Emission Color'])
    arm=next(o for o in new if o.type=='ARMATURE');me=[o for o in new if o.type=='MESH']
    if arm.animation_data:arm.animation_data_clear()
    for o in me:
        for p in o.data.polygons:p.use_smooth=True
        s=o.modifiers.new('s','SUBSURF');s.levels=0;s.render_levels=1
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e)
    for o in new:
        if o.parent is None:o.parent=e
    return e,arm,me
def turn(arm,bone,axis,deg):
    "turn a bone round an axis of the world"
    bpy.context.view_layer.update();b=arm.pose.bones['Bip01 '+bone];W=arm.matrix_world@b.matrix;p=W.translation.copy()
    M=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-p)
    b.matrix=arm.matrix_world.inverted()@M@W;bpy.context.view_layer.update()
def face(me,**k):
    for o in me:
        if o.data.shape_keys:
            for n,v in k.items():o.data.shape_keys.key_blocks[n].value=v
def light(loc,to,size,power,col):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;bpy.context.collection.objects.link(o)
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,to,lens,fstop=0,focus=None):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);bpy.context.scene.camera=o
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
    return o
def setup(w,h,spp,transparent=False,look='AgX - Medium High Contrast'):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=transparent;s.cycles.max_bounces=6
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look=look
    except Exception as e:print(e)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;return s
