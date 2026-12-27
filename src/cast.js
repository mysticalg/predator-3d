import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,abs,max} from './geom.js'
import {uniform,sleeves} from './tailoring.js'
import {fittedHead} from './likeness.js'
import {faceMesh} from './face.js'
const boots=0x292b25
const cast={
 Dutch:[0xb47551,0xb42023,0x454537,0x5d422a],
 General:[0xb78263,0x5c6345,0x464936,0x645748],Dillon:[0x81452e,0xe4ded0,0x4c4642,0x211d1a],
 Billy:[0xb17553,0x54543c,0x45544b,0x241f1a],Blain:[0xc28f6c,0x2d3431,0x53624a,0x5b4331],
 Mac:[0x794c37,0xa28e70,0x47473a,0x211f19],Anna:[0xab714d,0xc3b196,0x74654d,0x221d1a],Hawkins:[0xbd8161,0xdddccf,0x505a59,0x543a27],Poncho:[0xa16d4b,0x74312c,0x49463a,0x2c221b],Guard:[0x98664b,0x636443,0x50533a,0x29251c]}
export function hand(g,skin,s=1){
 const p=group(g)
 ell(p,skin,0,0,0,.061,.089,.065,16)
 for(let j=0;j<4;j++){
  let y=.055-j*.036
  ell(p,skin,.037*s,y,.04,.053,.021,.032)
  ell(p,skin,.076*s,y,.02,.026,.02,.041)
  ell(p,skin,.069*s,y,-.016,.024,.019,.021)
  box(p,0xd1a17c,.073*s,y,-.034,.018,.019,.004)
 }
 ell(p,skin,-.031*s,.058,.039,.03,.031,.074).rotation.x=.36
 batch(p);return p
}
export function character(name){
 const root=group(),d=name==='Dillon',major=name==='Dutch',general=name==='General',officer=general||name==='Guard'
 let [skin,shirt,pants,hair]=cast[name],sleeve=d?.13:.19
 const hips=group(root,0,.93,0),chest=group(hips),head=group(chest,0,.731,.018)
 const arms=[],legs=[],face=group(head),facial=group(head),mask=group(head),torso=group(chest)
 const lead=name!=='Guard'
 let width=major?.222:d?.221:general?.197:name==='Blain'?.24:.207
 // Rounded shoulder line tapering to the waist.
 if(lead)uniform(torso,name,skin,shirt,width)
 else{
 let jacket=cyl(torso,shirt,0,.291,0,.17,.133,.496,18);jacket.scale.x=width
 ell(torso,shirt,0,.488,0,width+.018,.129,.166,20)
 }
 ell(torso,pants,0,.013,0,.196,.136,.129,18)
 cyl(torso,0x382d22,0,.086,0,.153,.15,.056,18).scale.x=.198
 box(torso,0xb69761,0,.086,.158,.085,.049,.013)
 if(!lead)cyl(torso,skin,0,.609,.014,.091,.085,.211,20)
 for(let s of [-1,1]){
  if(!lead){
  ell(torso,shirt,s*width*.483,.401,.094,width*.529,.146,.097,16)
  box(torso,shirt,.081*s,.543,.134,.082,.139,.036,.17,.23*s,-s*.47)
  if(major){
   box(torso,0x8e171c,.068*s,.533,.16,.087,.097,.028,.08,.19*s,-s*.53)
   box(torso,0xa21c20,.068*s,.581,-.075,.147,.076,.131,.32)
  }
  if(officer||d){
   box(torso,shirt,s*.141,.352,.169,.116,.103,.019)
   box(torso,shirt,s*.141,.404,.18,.129,.035,.021)
   ell(torso,0x706047,.142*s,.397,.192,.009,.009,.004)
  }
  if(officer){
   box(torso,0x3b4128,s*.2,.562,.029,.133,.033,.112,.023,0,-s*.199)
   for(let j=0;j<2;j++)ell(torso,0xd7cc92,s*(.176+j*.033),.579,.06,.011,.006,.012)
  }
  }
  let upper=group(chest,s*width,.474,0),lower=group(upper,0,-.314,0)
  const m=group(upper),fore=group(lower)
  if(lead)sleeves(m,fore,name,s,skin,shirt)
  else{
  ell(m,shirt,0,0,0,d?.115:.094,.099,.105)
  stick(m,shirt,V(),V(.014*s,-sleeve,0),.105,.101,14)
  if(major){cyl(m,0x8b171b,s*.014,-sleeve,0,.109,.107,.029,18);ell(m,skin,.01*s,-.217,-.026,.099,.131,.087)}
  stick(m,skin,V(.014*s,-sleeve,0),V(0,-.31,0),.084,.059,14)
  ell(m,skin,s*.007,-.208,.018,d?.089:.073,.124,d?.088:.068)
  stick(fore,skin,V(),V(0,-.266,.011),.073,.045,16)
  ell(fore,skin,0,-.066,.013,.074,.126,.069)
  }
  if(s===1)cyl(fore,0x302c25,0,-.229,.01,.056,.052,.039)
  ell(fore,skin,0,-.307,.014,.048,.08,.054)
  for(let i=0;i<4;i++)ell(fore,skin,s*.008,-.356,.047-.022*i,.027,.048,.013)
  batch(m);batch(fore)
  arms.push({upper,lower})
  let leg=group(hips,.111*s,-.013,0),knee=group(leg,0,-.443,.047)
  let thigh=group(leg),shin=group(knee)
  stick(thigh,pants,V(0,0,0),V(.01*s,-.443,.047),.119,.098,14)
  if(!d)box(thigh,pants,.095*s,-.257,.016,.06,.166,.161)
  stick(shin,pants,V(),V(.015*s,-.362,-.048),.101,.076,14)
  ell(shin,pants,0,.001,0,.105,.102,.098)
  cyl(shin,boots,.016*s,-.36,-.043,.084,.089,.171)
  ell(shin,boots,.015*s,-.397,.014,.09,.078,.171)
  box(shin,0x161913,.014*s,-.454,.019,.175,.036,.289)
  batch(thigh);batch(shin);legs.push({leg,knee})
 }
 if(!lead){
 if(d){
  box(torso,0x817975,0,.311,.19,.059,.348,.019,.052)
  box(torso,0xa18b77,0,.487,.191,.065,.06,.029,0,0,PI/4)
 }else if(general){
  for(let j=0;j<8;j++)box(torso,[0x976440,0x997e4f,0x515861,0x762c24][j%4],.085+(j%4)*.032,.444+.019*(j>>2),.184,.028,.015,.013)
  box(torso,0x383f2c,-.124,.459,.18,.128,.031,.015)
 }
 for(let j=0;j<5;j++)ell(torso,0x95865f,0,.143+.074*j,.159+.007*j,.008,.008,.008)
 }
 // Cheeks, brow ridge, nose, jaw, eyelids and distinct hair silhouettes.
 const fit=fittedHead(head,name)
 head.scale.setScalar(fit?.907:.96)
 if(!fit){
 faceMesh(face,skin,name)
 if(general||name==='Blain')ell(face,hair,0,.041,-.083,.132,.079,.094,20)
 else ell(face,hair,0,.089,-.03,.138,.112,.145,20)
 if(major){
  ell(face,hair,0,.132,.024,.133,.064,.118,20)
  ell(face,hair,0,.129,.073,.121,.051,.067,24).rotation.x=-.24
  for(let j=0;j<8;j++)ell(face,0x4d3526,(j-3.5)*.021,.144+.006*cos(j*.823),.122,.006,.022,.009).rotation.x=-.41
  ell(face,0x9e5c3c,0,-.141,.081,.068,.023,.051)
 }
 if(d)ell(face,hair,0,.14,.016,.133,.065,.126,18)
 if(name==='Billy')ell(face,hair,0,-.078,-.113,.139,.225,.073)
 for(let s of [-1,1]){
  ell(face,skin,.124*s,-.02,-.007,.026,.047,.025)
  ell(face,skin,s*.019,-.043,.157,.012,.009,.012,18)
  ell(face,0x38211a,.015*s,-.05,.169,.005,.003,.003)
  ell(face,0x482d23,.05*s,.008,.126,.032,.012,.013)
  ell(facial,0xdecfb9,.05*s,.007,.137,.023,.008,.005)
  ell(facial,0x2b1e19,.05*s,.008,.141,.009,.009,.004)
  ell(facial,0xf7e4cf,.047*s,.011,.145,.002,.002,.002)
  ell(face,hair,.052*s,.028,.138,.039,.007,.01,16).rotation.z=s*.061
  ell(face,hair,.116*s,.054,.001,.019,.093,.081)
  if(d||name==='Blain')ell(face,hair,.029*s,-.076,.147,.036,.012,.01).rotation.z=-s*.13
  if(['Blain','Hawkins','Mac'].includes(name)){
   ell(face,0x141818,s*.06,.01,.153,.055,.039,.013)
   box(face,0x555751,s*.03,.014,.156,.062,.006,.009)
  }
 }
 }
 let mouth=ell(head,0x361a16,0,-.096,.148,.038,.004,.006,20)
 ell(face,0x864634,0,-.102,.146,.038,.006,.006,18)
 ell(face,0x80412f,0,-.091,.147,.038,.005,.005,18)
 let teeth=ell(head,0xd8c3a0,0,-.093,.1536,.025,.0016,.0015,14);teeth.visible=false
 if(major){
  ell(mask,0x36372b,0,.133,-.013,.147,.09,.155)
  cyl(mask,0x40402f,0,.112,.007,.147,.15,.065,22)
  ell(mask,0x2c302a,0,.085,-.15,.143,.012,.124)
  for(let s of [-1,1]){
    ell(mask,0x222725,.06*s,.007,.151,.054,.035,.015)
    box(mask,0x8c816d,.03*s,.02,.162,.074,.008,.009)
    box(mask,0x24251e,.115*s,.02,.079,.008,.009,.151)
  }
  stick(mask,0x583722,V(.018,-.098,.149),V(.076,-.109,.291),.0125,.014,10)
  ell(mask,0xd98142,.076,-.109,.291,.012,.012,.008)
 }
 if(officer){
  ell(mask,shirt,0,.121,0,.153,.088,.165)
  cyl(mask,shirt,0,.112,.008,.145,.154,.061,20)
  ell(mask,0x494d36,0,.078,.161,.138,.014,.121)
  if(general)for(let s of [-1,1])for(let j=0;j<3;j++)box(mask,0xdbc69c,.035*s,.124,.16,.028,.005,.006,0,0,j*PI/3)
 }
 if(fit&&!major&&!d&&!general){
  if(name==='Blain'){
   ell(mask,0x454734,0,.121,.005,.139,.104,.148,20)
   ell(mask,0x55563a,0,.084,.019,.213,.024,.213,22)
   cyl(mask,0x39332b,0,.115,0,.148,.148,.035,20)
  }
  if(name==='Billy')cyl(mask,0x444937,0,.074,.006,.129,.136,.061,24)
  if(name==='Hawkins'){
   for(let s of [-1,1]){
    box(mask,0x514936,.114*s,.018,.061,.006,.009,.156)
    ell(mask,0x1d2120,s*.061,.016,.139,.051,.041,.015,22)
    ell(mask,0x42483f,s*.061,.016,.146,.047,.036,.011,22)
   }
   box(mask,0x282e26,0,.02,.139,.043,.006,.009)
  }
 }
 if(fit){mouth.visible=false;teeth.visible=false;face.visible=false;facial.visible=false;mask.scale.setScalar(.873)}
 batch(face);batch(torso);batch(facial);batch(mask)
 root.scale.setScalar(major?1.036:d?1.027:general?.956:name==='Anna'?.888:name==='Blain'?1.041:.98)
 root.userData={hips,chest,head,arms,legs,mouth,teeth,facial,mask,name,fit}
 return root
}
export function pose(g,t,pace,talk=false,seat=false,gesture=false){
 let {legs,arms,hips,chest,mouth,head,facial}=g.userData
 let stride=sin(t*7.81)*pace
 hips.position.y=seat?.587:.93+.047*abs(stride)
 chest.rotation.y=.075*stride+.023*cos(t*1.184)
 chest.position.y=sin(t*2.61)*.004
 head.rotation.x=(.021*sin(t*1.948))+(talk?.045*cos(t*5.66):0)
 head.rotation.y=.084*sin(t*1.227)
 facial.scale.y=sin(t*2.2)>.993?.18:1
 mouth.scale.y=talk?.004+.008*abs(sin(t*18.469)):.0028
 g.userData.teeth.visible=!g.userData.fit&&mouth.scale.y>.0063
 if(g.userData.fit)g.userData.fit(talk?.51+.36*sin(t*19):0,t)
 for(let i=0;i<2;i++){
  let side=i?1:-1,a=arms[i],l=legs[i]
  l.leg.rotation.x=seat?-1.474:stride*.44*side
  l.knee.rotation.x=seat?1.363:max(0,cos(t*7.81)*side)*pace*.52
  a.upper.rotation.z=side*(.124+.061*pace)
  a.upper.rotation.x=seat?-.58:-.061-stride*.36*side
  a.lower.rotation.x=seat?-.893:-.238-.13*pace
  if(gesture&&i===0){a.upper.rotation.x=-.756-.13*sin(4*t);a.lower.rotation.x=-.687-.13*cos(t*3.3)}
 }
}
