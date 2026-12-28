"""Draws one place with two people in layers, so that js/people.js can move them.
python layers.py <place> <out folder>      the places stand in places.py
Out: bg.png, fg.png, and for each person p<k>.png (all of them), p<k>-<shape>.png (only the face), and info.json (where things are)."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from things import *
from bpy_extras.object_utils import world_to_camera_view as wcv
from places import PLACES
W,H=960,720
B={'AK_44_MouthSmileLeft':.8,'AK_45_MouthSmileRight':.8,'AU_12_LipCornerPuller':.6,'AU_06_CheekRaiser':.5,'AK_03_BrowInnerUp':.12,'AK_19_EyeSquintLeft':.1,'AK_20_EyeSquintRight':.1}
TALK={**B,'AK_44_MouthSmileLeft':.4,'AK_45_MouthSmileRight':.4,'AU_12_LipCornerPuller':.22}
# the letters are the ones in data/v2/mouths.json
V={'P':('AA_VI_01_PP',.95),'F':('AA_VI_02_FF',.95),'S':('AA_VI_07_SS',.85),'T':('AA_VI_04_DD',.8),'J':('AA_VI_06_CH',.95),'K':('AA_VI_05_KK',.8),'A':('AA_VI_10_aa',.85),'E':('AA_VI_11_E',.85),'I':('AA_VI_12_I',.85),'O':('AA_VI_13_O',.9),'U':('AA_VI_14_U',.95)}
MOUTH=sorted({v for v,_ in V.values()})
def main(name,out):
    P=PLACES[name];os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True)
    s=setup(W,H,P.get('spp',56),True);s.view_settings.exposure=P.get('exposure',.38);s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(*P.get('world',(.55,.46,.40)),1);bg.inputs[1].default_value=P.get('ambient',.30)
    people=[]
    for k,q in enumerate(P['people']):
        sg=1 if k==0 else -1;e,arm,me=load(q['who'],f'p{k}');a=q.get('arms',50)
        turn(arm,'L UpperArm','Y',a);turn(arm,'R UpperArm','Y',-a)
        e.location=(q.get('x',-.30*sg),q.get('y',0),q.get('z',0));e.rotation_euler[2]=math.radians(q.get('rot',40*sg));bpy.context.view_layer.update()
        turn(arm,'Neck','Z',sg*q.get('look',20)*.45);turn(arm,'Head','Z',sg*q.get('look',20)*.55);turn(arm,'Head','X',q.get('tilt',0));people.append((e,arm,me))
    old=set(bpy.data.objects);P['front']() if P.get('front') else None;front=[o for o in bpy.data.objects if o not in old]
    back=backdrop(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bg',P['bg']),3.4,P.get('bx',.05),P.get('bz',1.72),4.6*P.get('bs',1),3.07*P.get('bs',1),P.get('glow',.78))
    for l in P.get('lights',LIGHTS):light(*l)
    c=cam((0,-2.30,1.52),P.get('look',(0,0,1.40)),P.get('lens',66),2.6,(0,-.12,1.5));bpy.context.view_layer.update()
    def show(what):
        for o in front:o.visible_camera='fg' in what
        for k,(e,arm,me) in enumerate(people):
            for o in me:o.visible_camera=f'p{k}' in what
        back.visible_camera='bg' in what
    def shot(f,box=None):
        r=s.render;r.use_border=r.use_crop_to_border=bool(box)
        if box:r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=(box[0]+.3)/W,(box[2]+.3)/W,(H-box[3]+.3)/H,(H-box[1]+.3)/H
        r.filepath=os.path.join(out,f+'.png');bpy.ops.render.render(write_still=True);print('DONE',f,flush=True)
    def px(p):
        q=wcv(s,c,p);return [round(q.x*W,1),round((1-q.y)*H,1)]
    info={'w':W,'h':H,'people':[]}
    for e,arm,me in people:face(me,**B)
    only=os.environ.get('ONLY')
    show('bg');shot('bg')
    if front:show('fg');shot('fg')
    for k,(e,arm,me) in enumerate(people):
        b=lambda n:px((arm.matrix_world@arm.pose.bones['Bip01 '+n].matrix).translation)
        head,neck,jaw,lip,le,re,top=b('Head'),b('Neck'),b('MJaw'),b('MBottomLip'),b('LEye'),b('REye'),b('MMiddleEyebrow')
        u=abs(lip[1]-(le[1]+re[1])/2)      # from the eyes to the mouth: the measure of this face
        X=[le[0],re[0],lip[0]]
        mouth=[max(0,int(min(X)-u*1.25)),int(le[1]+u*.28),min(W,int(max(X)+u*1.25)),int(lip[1]+u*1.15)]
        eyes=[max(0,int(min(X)-u*.75)),int(le[1]-u*.75),min(W,int(max(X)+u*.75)),int(le[1]+u*.45)]
        info['people'].append({'who':P['people'][k]['who'],'pivot':neck,'head':head,'lip':lip,'u':u,'mouth':mouth,'eyes':eyes})
        show(f'p{k}');shot(f'p{k}')
        face(me,AK_09_EyeBlinkLeft=1,AK_10_EyeBlinkRight=1);shot(f'p{k}-blink',eyes);face(me,AK_09_EyeBlinkLeft=.5,AK_10_EyeBlinkRight=.5);shot(f'p{k}-half',eyes);face(me,AK_09_EyeBlinkLeft=0,AK_10_EyeBlinkRight=0)
        for n,(v,a) in V.items():
            face(me,**TALK,**{m:0 for m in MOUTH});face(me,**{v:a});shot(f'p{k}-{n}',mouth)
        face(me,**{m:0 for m in MOUTH});face(me,**B)
    json.dump(info,open(os.path.join(out,'info.json'),'w'))
from places import LIGHTS
main(sys.argv[1],sys.argv[2])
