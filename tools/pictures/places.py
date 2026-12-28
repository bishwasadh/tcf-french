"""The places and the people in them. who: a person of Microsoft Rocketbox (MIT). First the one on the left (the learner), then the other one.
bg: a photo in bg/, out of focus behind them; where it comes from stands in bg/README.md."""
from things import *
LIGHTS=[((-.4,-2.3,2.5),(0,0,1.45),1.3,50,(1,.93,.86)),((1.5,.9,2.2),(.3,0,1.5),.7,38,(.86,.93,1)),((-1.5,.9,2.2),(-.3,0,1.5),.7,30,(1,.9,.8)),((0,-1.2,1.25),(0,0,1.5),.8,5,(1,.8,.6))]
def cafe():
    box('counter',(-1.6,-.92,1.06),(1.6,-.30,1.115),wood(plank=.21));box('front',(-1.6,-.88,0),(1.6,-.33,1.06),wood('w2',plank=.12))
    g=mat('g',(.055,.17,.20),.16,Coat_Weight=.6,Coat_Roughness=.06)
    cup((-.075,-.60,1.118),g,1.15,150);cup((.115,-.56,1.118),g,1.15,-30)
YOU={'who':'Adults/Male_Adult_10'}
PLACES={
 's06':{'bg':'bgcafe.png','front':cafe,'people':[YOU,{'who':'Adults/Female_Adult_14','z':.03}]},
}
