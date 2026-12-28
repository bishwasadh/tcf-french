"""The people of the pictures: persons of Microsoft Rocketbox (MIT). side: left (the learner), right (the other one), front (alone, looks at you)."""
SIDES={'left':{'x':-.30,'rot':40,'look':20},'right':{'x':.30,'rot':-40,'look':-20,'z':.03},'front':{'x':0,'rot':9,'look':-6}}
_in=[((-.4,-2.3,2.5),(0,0,1.45),1.3,50,(1,.93,.86)),((1.5,.9,2.2),(.3,0,1.5),.7,38,(.86,.93,1)),((-1.5,.9,2.2),(-.3,0,1.5),.7,30,(1,.9,.8)),((0,-1.2,1.25),(0,0,1.5),.8,5,(1,.8,.6))]
_out=[((-.8,-2.4,3.0),(0,0,1.45),2.4,64,(1,.98,.96)),((1.6,1.0,2.6),(.3,0,1.5),1.2,34,(.88,.94,1)),((-1.6,1.0,2.6),(-.3,0,1.5),1.2,30,(.92,.96,1))]
LIGHTS={'in':{'exposure':.38,'world':(.55,.46,.40),'ambient':.30,'lamps':_in},'out':{'exposure':.34,'world':(.62,.68,.76),'ambient':.55,'lamps':_out}}
F,M,P='Adults/Female_Adult_','Adults/Male_Adult_','Professions/'
WOMEN={'nina':F+'01','carole':F+'02','lea':F+'03','sophie':F+'04','anne':F+'05','samira':F+'06','claire':F+'07','julie':F+'08','eve':F+'12','lise':F+'13','barista':F+'14','diane':F+'15','clerk':F+'17','nadia':F+'11','driver':P+'Business_Female_01','tremblay':P+'Business_Female_02','owner':P+'Business_Female_03','agent':P+'Business_Female_04','cook':P+'Chef_Female_01','nurse':P+'Medical_Female_01','pharmacist':P+'Medical_Female_02'}
MEN={'paul':M+'02','henri':M+'03','sam':M+'04','luc':M+'05','eric':M+'06','david':M+'07','marc':M+'08','moussa':M+'12','gilles':M+'13','roger':M+'14','tom':M+'16','karim':M+'17','boss':P+'Wood_Male_01','manager':P+'Business_Male_05','guy':P+'Business_Male_07','doctor':P+'Medical_Male_03'}
HAIR={w:{'back':1,'length':.045,'lift':.003} for w in [F+n for n in('01','04','07','11','12','17')]+[P+'Business_Female_04',P+'Medical_Female_01',P+'Medical_Female_02']}      # hair that is tied back (hair.py)
HAIR[F+'12'].update(fringe=.745,low=True,card=.6);HAIR[P+'Business_Female_03']={'fringe':.785,'low':True,'card':.6};HAIR[F+'08']={'low':True,'card':.6};HAIR[F+'03']={'fringe':.775,'low':True,'card':.7};HAIR[F+'13']={'low':True,'blond':True};HAIR[P+'Business_Female_02']={'low':.14}      # a fringe, or hair that is painted in another corner of the picture
OUTSIDE='julie sophie diane lea henri sam paul tom'.split()
CAST={'you':{'who':M+'10','side':'left'},'you-out':{'who':M+'10','side':'left','light':'out'}}
for k,w in {**WOMEN,**MEN}.items():CAST[k]={'who':w,'side':'right'}
for k in OUTSIDE:CAST[k+'-out']={'who':{**WOMEN,**MEN}[k],'side':'right','light':'out'}
CAST['nurse']['z']=-.05      # her arms end where the picture ends
CAST['sam']['z']=CAST['sam-out']['z']=-.05      # tall hair
# The people of the lessons and questions (p1 to p8 in js/art.js): alone, and they look at you. p1 is the learner; p2 and p7 are the woman and the man whose voices are heard most.
FRONT={'p1':M+'10','p2':F+'15','p3':M+'12','p4':F+'06','p5':P+'Business_Female_04','p6':P+'Business_Male_07','p7':M+'08','p8':F+'13'}
for k,w in FRONT.items():CAST[k]={'who':w,'side':'front'}
# People with a job or a feeling, for the word cards: one picture each. feel = a face of MOODS in layers.py
WORDS={'nurse':(P+'Medical_Female_01',''),'cook':(P+'Chef_Female_01',''),'doctor':(P+'Medical_Male_03',''),'worker':(P+'Wood_Male_01',''),'seller':(F+'17',''),'boss':(P+'Business_Male_05',''),'teacher':(P+'Business_Female_02',''),
 'student':(F+'08',''),'studentm':(M+'04',''),'sad':(F+'03','sad'),'angry':(M+'05','angry'),'tired':(M+'02','tired'),'bored':(F+'01','bored'),'scared':(F+'07','scared'),'worried':(P+'Business_Female_03','worried'),'proud':(M+'13','proud'),
 'cry':(F+'08','cry'),'headache':(F+'02','pain'),'ill':(M+'16','ill'),'dunno':(M+'07','unsure'),'hello':(P+'Medical_Female_02','happy'),'laugh':(M+'17','laugh'),'think':(M+'03','think'),}
WORDS.update(boy=('Children/Male_Child_01','happy'),girl=('Children/Female_Child_01','happy'))
WORDS.update(bald=(M+'14','happy'),thief=(M+'13','stern'))
for k,(w,m) in WORDS.items():CAST['w-'+k]={'who':w,'side':'front','feel':m,'one':True}
CAST['w-studentm']['up']=.045
WORDS['throat']=(M+'16','');CAST['w-throat']={'who':M+'16','side':'front','feel':'','one':True,'lens':300,'up':-.062,'tilt':-10}
CAST['w-bald']['head']='bald';CAST['w-thief']['head']='mask'
