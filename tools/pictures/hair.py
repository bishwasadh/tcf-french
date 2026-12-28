"""Real single hairs on the people of layers.py. In Rocketbox the hair is only painted on the head: a smooth cap. Here thousands of thin hairs grow out of the painted ones,
in the colour and in the direction of the paint."""
import bpy,math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
def blur(a,r):      # a soft average over r points, in both directions
    for ax in(0,1):
        k=np.ones(2*r+1)/(2*r+1);p=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in range(a.ndim)],mode='edge');c=np.cumsum(p,axis=ax);a=(np.take(c,range(2*r+1,p.shape[ax]),axis=ax)-np.take(c,range(0,p.shape[ax]-2*r-1),axis=ax))/(2*r+1)
    return a
def paint(im,fringe=.835,low=False,blond=False):      # the painted head: colour, how much a point is hair (0 to 1), and which way the hair runs
    w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[:,:,:3];k=max(1,w//1024);a=a[::k,::k];n=a.shape[0]      # row 0 is the bottom, like v
    U,V=np.meshgrid((np.arange(n)+.5)/n,(np.arange(n)+.5)/n);at=lambda u0,u1,v0,v1:a[int(v0*n):int(v1*n),int(u0*n):int(u1*n)].reshape(-1,3)
    skin=np.median(np.vstack([at(.36,.44,.62,.68),at(.56,.64,.62,.68),at(.46,.54,.80,.86)]),0);tuft=np.vstack([at(.10,.22,.70,.84),at(.78,.90,.70,.84)]);hair=np.median(tuft[tuft.sum(1)>.02],0)
    s=blur(a,3);d=hair-skin;t=((s-skin)@d)/max(1e-6,d@d);is_=np.clip((t-.45)/.25,0,1)
    is_[(U>.335)&(U<.665)&(V<fringe)&(V>.3)]=0;is_[(V<.50)&(True if not low else (U<.36)&((low is True)|(U<low)|(V<.20)))]=0;is_[blond&(V<.615)&((V>.29)|(U<.60))]=0;is_[a.sum(2)<.006]=0      # no hair out of the eyebrows, nor below the neck, nor out of the empty corners
    g=a.mean(2);gy,gx=np.gradient(g);J=[blur(x,5) for x in(gx*gx,gy*gy,gx*gy)];th=.5*np.arctan2(2*J[2],J[0]-J[1])+math.pi/2      # along the painted lines
    c2,s2=blur(np.cos(2*th),6),blur(np.sin(2*th),6);return a,is_,.5*np.arctan2(s2,c2),float(np.linalg.norm(d))
def grow(arm,me,length=.022,lift=.0035,count=60000,steps=7,clump=1500,thick=.00008,seed=1,shine=.5,back=0,fringe=.835,low=False,card=1,blond=False):      # fringe: how low the painted hair comes over the forehead; low: some of the hair is painted in the lower half of the picture; card: how dark or light the loose locks are made; blond: hair nearly as light as the skin is still hair
    dg=bpy.context.evaluated_depsgraph_get();R=np.random.default_rng(seed);made=[]
    for o in me:
        S=[i for i,m in enumerate(o.data.materials) if m and 'head' in m.name]
        if not S:continue
        im=next(n.image for n in o.data.materials[S[0]].node_tree.nodes if n.type=='TEX_IMAGE' and '_color' in n.image.filepath);col,is_,th,far=paint(im,fringe,low,blond);n=col.shape[0]
        if far<.10 and not blond:return None      # no hair, or a scarf
        E=o.evaluated_get(dg);m=E.to_mesh();m.calc_loop_triangles();M=np.array(o.matrix_world);T=[t for t in m.loop_triangles if t.material_index in S];uv=m.uv_layers.active.data
        P=np.array([[tuple(m.vertices[i].co) for i in t.vertices] for t in T]);P=P@M[:3,:3].T+M[:3,3];Q=np.array([[tuple(uv[i].uv) for i in t.loops] for t in T]);E.to_mesh_clear()
        tree=BVHTree.FromPolygons([tuple(p) for p in P.reshape(-1,3)],[(3*i,3*i+1,3*i+2) for i in range(len(P))])
        e1,e2=P[:,1]-P[:,0],P[:,2]-P[:,0];N=np.cross(e1,e2);area=np.linalg.norm(N,axis=1)/2;N/=np.maximum(1e-12,2*area)[:,None];f1,f2=Q[:,1]-Q[:,0],Q[:,2]-Q[:,0];D=f1[:,0]*f2[:,1]-f1[:,1]*f2[:,0];D=np.where(abs(D)<1e-12,1e-12,D)
        du=(e1*f2[:,1:2]-e2*f1[:,1:2])/D[:,None];dv=(e2*f1[:,0:1]-e1*f2[:,0:1])/D[:,None]      # which way u and v run on the head
        k=R.choice(len(P),count*6,p=area/area.sum());a,b=R.random(count*6),R.random(count*6);f=a+b>1;a[f],b[f]=1-a[f],1-b[f]
        root=P[k,0]+a[:,None]*e1[k]+b[:,None]*e2[k];t=Q[k,0]+a[:,None]*f1[k]+b[:,None]*f2[k];x=np.clip((t[:,0]%1*n).astype(int),0,n-1);y=np.clip((t[:,1]%1*n).astype(int),0,n-1)
        ok=np.flatnonzero(R.random(count*6)<is_[y,x])[:count];k,root,x,y=k[ok],root[ok],x[ok],y[ok];w=is_[y,x];nor=N[k];way=du[k]*np.cos(th[y,x])[:,None]/np.linalg.norm(du[k],axis=1)[:,None]+dv[k]*np.sin(th[y,x])[:,None]/np.linalg.norm(dv[k],axis=1)[:,None]
        head=np.array(arm.matrix_world@arm.pose.bones['Bip01 Head'].matrix.translation);X=np.array((arm.matrix_world@arm.pose.bones['Bip01 Head'].matrix).to_3x3())
        eye=sum(np.array(arm.matrix_world@arm.pose.bones['Bip01 '+s].matrix.translation) for s in('LEye','REye'))/2;ahead=eye-head;ahead[2]=0;ahead/=np.linalg.norm(ahead);top=root[:,2].max();crown=np.array([*(head-ahead*.035)[:2],top])
        g_=(1-back)*(root-crown)/np.maximum(1e-6,np.linalg.norm(root-crown,axis=1))[:,None]+back*(-ahead*1.0+np.array([0,0,-.25]));out=g_-0;out-=nor*(out*nor).sum(1)[:,None];out/=np.maximum(.25,np.linalg.norm(out,axis=1))[:,None];sg=np.sign((way*out).sum(1));sg[sg==0]=1;way*=sg[:,None];way=way*(.55-.35*back)+out*(.45+.35*back);way+=R.normal(0,.16,way.shape);way-=nor*(way*nor).sum(1)[:,None];way/=np.maximum(1e-9,np.linalg.norm(way,axis=1))[:,None]
        c=len(root);L=length*R.uniform(.55,1.15,c)*(.35+.65*w);H=lift*R.uniform(.3,1.3,c)*(.3+.7*w);pts=np.empty((c,steps,3));p=root.copy();pts[:,0]=root-nor*.0008;d=way.copy();q=nor.copy()
        for j in range(1,steps):
            p=p+d*(L/(steps-1))[:,None];z=j/(steps-1)
            for i in range(c):
                r=tree.find_nearest(tuple(p[i]))
                if r[0] is not None:p[i]=r[0];q[i]=r[1]
            d-=q*(d*q).sum(1)[:,None];d/=np.maximum(1e-9,np.linalg.norm(d,axis=1))[:,None];pts[:,j]=p+q*(H*(z**.7))[:,None]
        if clump:      # hairs lie together in locks: every hair bends to the middle one of its lock
            from mathutils.kdtree import KDTree
            mid=R.choice(c,min(c,clump),replace=False);kd=KDTree(len(mid))
            for i,g in enumerate(mid):kd.insert(tuple(root[g]),i)
            kd.balance();lock=np.array([kd.find(tuple(v))[1] for v in root]);z=(np.linspace(0,1,steps)**1.3)[None,:,None]*.72*R.uniform(.5,1,(c,1,1));pts=pts*(1-z)+(pts[mid[lock]]-pts[mid[lock]][:,:1]+root[mid[lock]][:,None])*z;shade=R.uniform(.72,1.30,len(mid))[lock]
        else:shade=1
        hc=bpy.data.hair_curves.new('hair');hc.add_curves([steps]*c);hc.attributes['position'].data.foreach_set('vector',pts.astype(np.float32).ravel())
        rad=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT');rad.data.foreach_set('value',np.tile(np.linspace(1,.25,steps)*thick,c).astype(np.float32))
        tint=np.clip((col[y,x]*(R.uniform(.85,1.2,c)*shade*(1.1 if blond else 1))[:,None])**2.2,.0015,1);A=hc.attributes.new('tint','FLOAT_COLOR','CURVE');A.data.foreach_set('color',np.hstack([tint,np.ones((c,1))]).astype(np.float32).ravel())
        ob=bpy.data.objects.new('hair',hc);bpy.context.collection.objects.link(ob);mt=bpy.data.materials.new('hair');nt=mt.node_tree;nt.nodes.clear();h=nt.nodes.new('ShaderNodeBsdfPrincipled');h.inputs['Roughness'].default_value=shine;h.inputs['Specular IOR Level'].default_value=.18
        g=nt.nodes.new('ShaderNodeAttribute');g.attribute_name='tint';u=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(g.outputs['Color'],h.inputs['Base Color']);nt.links.new(h.outputs[0],u.inputs[0]);hc.materials.append(mt);made.append(ob);print('hairs',c)
    for m2 in {m for o in me for m in o.data.materials}:      # the loose painted locks of Rocketbox, on the head or beside it: less shine
        if m2 and 'opac' in m2.name:
            b=next(n for n in m2.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            for l in list(b.inputs['Roughness'].links):m2.node_tree.links.remove(l)
            b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.12
            if card!=1:N,L=m2.node_tree.nodes,m2.node_tree.links;x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(card,card,card,1);L.new(b.inputs['Base Color'].links[0].from_socket,x.inputs[6]);L.new(x.outputs[2],b.inputs['Base Color'])
    return made
def head_images(me,what):      # the picture files of the painted head: what = 'color', 'normal'
    return {n.image for o in me for m in o.data.materials if m and 'head' in m.name for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and '_'+what in n.image.filepath}
def head_node(me,kind):return [(m.node_tree,n) for m in {m for o in me for m in o.data.materials if m and 'head' in m.name} for n in m.node_tree.nodes if n.type==kind]
def full(im):w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4);return a,*np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h)
def bald(me):      # the painted hair becomes skin
    for im in head_images(me,'color'):
        is_=paint(im)[1];a,U,V=full(im);k=a.shape[0]//is_.shape[0];h=np.clip(blur(is_,16)*7,0,1);h=np.kron(h,np.ones((k,k),np.float32));keep=(1-h)*(a[:,:,:3].sum(2)>.05)*(V>.52);r=a.shape[0]//24;c=a[:,:,:3]*keep[:,:,None];w=keep
        for _ in range(3):c=blur(c,r);w=blur(w,r)
        skin=c/np.maximum(1e-4,w)[:,:,None];g=np.random.default_rng(2).normal(0,1,h.shape);g=blur(g,2)*5;g/=g.std();d=a[:,:,:3].mean(2,keepdims=True);d=(d-blur(d[:,:,0],14)[:,:,None])*.10
        a[:,:,:3]=a[:,:,:3]*(1-h[:,:,None])+np.clip(skin*(1+.022*g[:,:,None])+d,0,1)*h[:,:,None];im.pixels.foreach_set(a.ravel());im.update()
def mask(me):      # a black woollen mask, open only at the eyes
    for im in {n.image for o in me for m in o.data.materials if m and 'body' in m.name for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and '_color' in n.image.filepath}:a=full(im)[0];a[:,:,:3]=.03+a[:,:,:3].mean(2,keepdims=True)*.05;im.pixels.foreach_set(a.ravel());im.update()      # dark clothes
    for im in head_images(me,'color'):
        a,U,V=full(im);q=(abs((U-.5)/.112)**3.2+abs((V-.733)/.036)**3.2)**(1/3.2);on=np.clip((q-1)/.05,0,1)*(V>.30);roll=np.exp(-((q-1.13)/.10)**2);f=2*math.pi;knit=.5+.5*np.sin(U*f*150+1.4*abs(np.sin(V*f*95)));fluff=blur(np.random.default_rng(3).normal(0,1,U.shape),1);z=knit*.75+fluff*.18+roll*1.6
        a[(U<.205)&(V<.41),:3]=.004;wool=np.stack([(.052+.05*knit+.018*fluff+.02*roll)*c for c in(1,1,1.06)],2);a[:,:,:3]=a[:,:,:3]*(1-on[:,:,None])+np.clip(wool,0,1)*on[:,:,None];im.pixels.foreach_set(a.ravel().astype(np.float32));im.update()
        b=bpy.data.images.new('knit',a.shape[1],a.shape[0],float_buffer=True,is_data=True);b.pixels.foreach_set(np.stack([z,on,z,np.ones_like(z)],2).astype(np.float32).ravel());b.update()
    for t,p in head_node(me,'BSDF_PRINCIPLED'):
        N,L=t.nodes,t.links;i=N.new('ShaderNodeTexImage');i.image=b;s=N.new('ShaderNodeSeparateColor');L.new(i.outputs[0],s.inputs[0]);u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=.0016;L.new(s.outputs[0],u.inputs['Height']);L.new(s.outputs[1],u.inputs['Strength'])
        old=p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None
        if old:x=N.new('ShaderNodeMix');x.data_type='VECTOR';L.new(s.outputs[1],x.inputs[0]);L.new(old,x.inputs[4]);L.new(u.outputs[0],x.inputs[5]);L.new(x.outputs[1],p.inputs['Normal'])
        else:L.new(u.outputs[0],p.inputs['Normal'])
        r=p.inputs['Roughness'];y=N.new('ShaderNodeMath');y.operation='MAXIMUM';
        if r.links:L.new(r.links[0].from_socket,y.inputs[0])
        z=N.new('ShaderNodeMath');z.operation='MULTIPLY';z.inputs[1].default_value=.95;L.new(s.outputs[1],z.inputs[0]);L.new(z.outputs[0],y.inputs[1]);L.new(y.outputs[0],r)
def eyes(me):      # living eyes: no painted window in them, a darker iris with a dark edge, wet, with the real lamps in them; and skin that is not all one colour
    X,Y,SKIN=(.1893,.2831,.33) if any(i.filepath.split('/')[-1][:4] in('m022','m110') for i in head_images(me,'color')) else (.2632,.0672,.42)      # where the eye is painted; the two men with a cap have it somewhere else
    for im in head_images(me,'color'):
        if im.get('eyes'):continue
        im['eyes']=1;a,U,V=full(im);e=np.hypot((U-X)/.0178,(V-Y)/.0178);box=np.flatnonzero((e<1.3).ravel());E=e.ravel()[box];c=a.reshape(-1,4)[box,:3];lum=c.mean(1);new=c.copy();k=np.minimum((E*16).astype(int),20)
        for r in range(21):
            i=np.flatnonzero(k==r)
            if len(i):
                m=np.median(c[i],0);l=m.mean();q=(lum[i]>l*1.55)|(lum[i]<l*.5) if r<15 else np.zeros(len(i),bool);new[i[q]]=m*np.random.default_rng(r).uniform(.85,1.15,q.sum())[:,None]
        ramp=np.interp(E,[0,.40,.47,.62,.84,.95,1.04,1.2],[.01,.01,.58,.80,.62,.25,.70,.85]);new*=ramp[:,None];A=a.reshape(-1,4);far=np.flatnonzero((e.ravel()>=1.3)&(U.ravel()>X-.058)&(U.ravel()<X+.07)&(e.ravel()<6)&(np.abs(V.ravel()-Y)<.063));A[far,:3]*=np.interp(e.ravel()[far],[1.3,5,6],[.86,.86,1])[:,None];A[box,:3]=new;im.pixels.foreach_set(A.ravel());im.update()
    for t,p in head_node(me,'BSDF_PRINCIPLED'):
        if t.nodes.get('eyes'):continue
        N,L=t.nodes,t.links;u=N.new('ShaderNodeTexCoord');u.name='eyes';d=N.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=(X,Y,0);L.new(u.outputs['UV'],d.inputs[0]);m=N.new('ShaderNodeMapRange');m.inputs['From Min'].default_value=.060;m.inputs['From Max'].default_value=.066;m.inputs['To Max'].default_value=0;L.new(d.outputs['Value'],m.inputs[0]);m.inputs['To Min'].default_value=.22;L.new(m.outputs[0],p.inputs['Coat Weight']);f=N.new('ShaderNodeMapRange');f.inputs['From Max'].default_value=.22;f.inputs['To Min'].default_value=p.inputs['Specular IOR Level'].default_value;f.inputs['To Max'].default_value=.02;L.new(m.outputs[0],f.inputs[0]);L.new(f.outputs[0],p.inputs['Specular IOR Level']);p.inputs['Coat Roughness'].default_value=.03;p.inputs['Coat IOR'].default_value=1.45
        x=N.new('ShaderNodeSeparateXYZ');L.new(u.outputs['UV'],x.inputs[0]);g=N.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=SKIN;L.new(x.outputs[1],g.inputs[0])      # only the skin
        src=p.inputs['Base Color'].links[0].from_socket;last=src
        for scale,amount,col in((55,.11,(1.10,.88,.86,1)),(190,.10,(.86,.78,.74,1))):
            n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4;L.new(u.outputs['Object'],n.inputs['Vector']);r=N.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.42;r.inputs['From Max'].default_value=.68;r.inputs['To Max'].default_value=amount*4;L.new(n.outputs['Fac'],r.inputs[0]);w=N.new('ShaderNodeMath');w.operation='MULTIPLY';L.new(r.outputs[0],w.inputs[0]);L.new(g.outputs[0],w.inputs[1])
            y=N.new('ShaderNodeMix');y.data_type='RGBA';y.blend_type='MULTIPLY';y.inputs[7].default_value=col;L.new(w.outputs[0],y.inputs[0]);L.new(last,y.inputs[6]);last=y.outputs[2]
        L.new(last,p.inputs['Base Color'])
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=420;n.inputs['Detail'].default_value=3;L.new(u.outputs['Object'],n.inputs['Vector']);b=N.new('ShaderNodeBump');b.inputs['Distance'].default_value=.0005;w=N.new('ShaderNodeMath');w.operation='MULTIPLY';w.inputs[1].default_value=.55;L.new(g.outputs[0],w.inputs[0]);L.new(w.outputs[0],b.inputs['Strength']);L.new(n.outputs['Fac'],b.inputs['Height'])
        if p.inputs['Normal'].links:L.new(p.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
        L.new(b.outputs[0],p.inputs['Normal'])
