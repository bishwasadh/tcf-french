"""Draws people in layers, so that js/people.js can move them.
python layers.py <out folder> <name>...      the names stand in cast.py
Out, for each person, in a folder of their own: all.png, <shape>.png (only the face), and info.json (where things are)."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from things import *
from bpy_extras.object_utils import world_to_camera_view as wcv
from cast import CAST,LIGHTS,SIDES
W,H=960,720
B={'AK_44_MouthSmileLeft':.8,'AK_45_MouthSmileRight':.8,'AU_12_LipCornerPuller':.6,'AU_06_CheekRaiser':.5,'AK_03_BrowInnerUp':.12,'AK_19_EyeSquintLeft':.1,'AK_20_EyeSquintRight':.1}
TALK={**B,'AK_44_MouthSmileLeft':.4,'AK_45_MouthSmileRight':.4,'AU_12_LipCornerPuller':.22}
# the letters are the ones in data/v2/mouths.json
V={'P':('AA_VI_01_PP',.95),'F':('AA_VI_02_FF',.95),'S':('AA_VI_07_SS',.85),'T':('AA_VI_04_DD',.8),'J':('AA_VI_06_CH',.95),'K':('AA_VI_05_KK',.8),'A':('AA_VI_10_aa',.85),'E':('AA_VI_11_E',.85),'I':('AA_VI_12_I',.85),'O':('AA_VI_13_O',.9),'U':('AA_VI_14_U',.95)}
MOUTH=sorted({v for v,_ in V.values()})
def one(name,out):
    q=CAST[name];out=os.path.join(out,name);os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True)
    side={**SIDES[q['side']],**q};L=LIGHTS[q.get('light','in')]
    s=setup(W,H,56,True);s.view_settings.exposure=L['exposure'];s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=s.world.node_tree.nodes['Background'];w.inputs[0].default_value=(*L['world'],1);w.inputs[1].default_value=L['ambient']
    e,arm,me=load(q['who'],'p');turn(arm,'L UpperArm','Y',50);turn(arm,'R UpperArm','Y',-50)
    e.location=(side['x'],0,side.get('z',0));e.rotation_euler[2]=math.radians(side['rot']);bpy.context.view_layer.update()
    turn(arm,'Neck','Z',side['look']*.45);turn(arm,'Head','Z',side['look']*.55);turn(arm,'Head','X',side.get('tilt',0))
    for l in L['lamps']:light(*l)
    c=cam((0,-2.30,1.52),(0,0,1.40),66,2.6,(0,-.12,1.5));bpy.context.view_layer.update()
    def shot(f,box=None):
        r=s.render;r.use_border=r.use_crop_to_border=bool(box)
        if box:r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=(box[0]+.3)/W,(box[2]+.3)/W,(H-box[3]+.3)/H,(H-box[1]+.3)/H
        r.filepath=os.path.join(out,f+'.png');bpy.ops.render.render(write_still=True)
    def px(p):
        v=wcv(s,c,p);return [round(v.x*W,1),round((1-v.y)*H,1)]
    b=lambda n:px((arm.matrix_world@arm.pose.bones['Bip01 '+n].matrix).translation)
    head,neck,lip,le,re=b('Head'),b('Neck'),b('MBottomLip'),b('LEye'),b('REye')
    u=abs(lip[1]-(le[1]+re[1])/2)      # from the eyes to the mouth: the measure of this face
    X=[le[0],re[0],lip[0]]
    mouth=[max(0,int(min(X)-u*1.25)),int(le[1]+u*.28),min(W,int(max(X)+u*1.25)),int(lip[1]+u*1.15)]
    eyes=[max(0,int(min(X)-u*.75)),int(le[1]-u*.75),min(W,int(max(X)+u*.75)),int(le[1]+u*.45)]
    face(me,**B);shot('all')
    face(me,AK_09_EyeBlinkLeft=1,AK_10_EyeBlinkRight=1);shot('blink',eyes);face(me,AK_09_EyeBlinkLeft=.5,AK_10_EyeBlinkRight=.5);shot('half',eyes);face(me,AK_09_EyeBlinkLeft=0,AK_10_EyeBlinkRight=0)
    for n,(v,a) in V.items():face(me,**TALK,**{m:0 for m in MOUTH});face(me,**{v:a});shot(n,mouth)
    json.dump({'who':q['who'],'pivot':neck,'head':head,'lip':lip,'u':u,'mouth':mouth,'eyes':eyes},open(os.path.join(out,'info.json'),'w'));print('DONE',name,flush=True)
for n in sys.argv[2:]:
    if not os.path.exists(os.path.join(sys.argv[1],n,'info.json')):
        try:one(n,sys.argv[1])
        except Exception as e:print('FAILED',n,repr(e),flush=True)
