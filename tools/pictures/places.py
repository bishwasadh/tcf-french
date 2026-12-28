"""The places of the pictures: a photo, and who stands in front of it (names from cast.py; the first one is the learner).
photo: the number of a picture of Open Images (Flickr photos, CC BY 2.0) or a file in bg/. bg/README.md, written by pack.py, names every photographer.
at: which part of the photo is shown (from the left, from the top, width), from 0 to 1. Without it the middle."""
PLACES={
 's01':('27375dda6bb6b0eb','you tremblay'),'s02':('4f3ba5fd9898461a','you-out diane-out'),'s03':('03cb58dfb0ecb4fd','you julie'),'s04':('75d6a6725a7e0516','you nina'),
 's05':('7b14d1d7166f9abd','you lea'),'s06':('cafe-montreal.jpg','you barista'),'s07':('2fb758af358ea115','you clerk'),'s08':('8ea21c','you-out julie-out'),
 's09':('f148128bb698db2d','you-out driver'),'s10':('1d9b229f530f19b6','you owner'),'s11':('041b3597d605f38a','you cook'),'s12':('422a231a3ef04354','you anne'),
 's13':('fac68a88355cb2ba','you pharmacist'),'s14':('548d1da14d73e8c1','you nurse'),'s15':('716e6ebd8803ebe6','you claire'),'s16':('0193b2c01d7f55c6','you-out sophie-out'),
 'r01':('00d480139b4eff48','you lise'),'r02':('02884ef5e261a948','you tom'),'r03':('364741dd7ecf08bb','you agent'),'r04':('4ca716','you-out henri-out'),
 'r05':('537dc3','you-out sophie-out'),'r06':('403d2cc2cd693e90','you boss'),'r07':('9aa63abe47f3be28','you carole'),'r08':('249e8d9825f59a0d','you manager'),
 'r09':('094238d49407330b','you driver'),'r10':('2cc36fca74d62ba9','you luc'),'r11':('06c5d70ecf1d190a','you diane'),'r12':('bee0c9','you sam'),
 'r13':('27e46cdf33cc5788','you-out lea-out'),'r14':('0db98063ea0e1d30','you karim'),'r15':('01681d52ad599ab4','you cook'),'r16':('0bb9b4667c490a1b','you clerk'),
 'r17':('11c10d9d7a456822','you samira'),'r18':('d74abd8d7a2bdfbc','you-out paul-out'),'r19':('3836458f0450bf64','you nurse'),'r20':('7a79738a69a9a496','you gilles'),
 'r21':('977b396e32bbd0cb','you eve'),'r22':('9069a7','you-out henri-out'),'r23':('be4295c12eca8f8d','you-out julie-out'),'r24':('02f3a888909fa7d0','you-out sam-out'),
 'r25':('270a75','you-out diane-out'),'r26':('e1cd3f6c8713b840','you david'),'r27':('5f11abd0046f9775','you sophie'),'r28':('78ff48','you-out tom-out'),'r29':('cafe-montreal.jpg','you nadia'),
}
AT={}
# What is behind a person on a word card ('' = everybody else)
BEHIND={'':'cafe-montreal.jpg','boy':'4ca716','girl':'be4295c12eca8f8d','nurse':'548d1da14d73e8c1','doctor':'548d1da14d73e8c1','ill':'548d1da14d73e8c1','cook':'041b3597d605f38a','seller':'2fb758af358ea115','boss':'5f11abd0046f9775','teacher':'03cb58dfb0ecb4fd','student':'03cb58dfb0ecb4fd','studentm':'03cb58dfb0ecb4fd','worker':'403d2cc2cd693e90','p1':'4f3ba5fd9898461a','p3':'270a75','p4':'be4295c12eca8f8d','p6':'27375dda6bb6b0eb','p8':'4ca716','sad':'270a75','angry':'4f3ba5fd9898461a','happy':'be4295c12eca8f8d'}
