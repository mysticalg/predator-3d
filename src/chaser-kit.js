import {V,group,mesh,ell,cyl,box,rope,stick,clamp,PI,TAU,abs,min,max,cos,sin,mix,seed,mat,flat,geo} from './geom.js'
import {form} from './tailoring.js'
import {stitch} from './patrol.js'
const coal=0x181614,casing=0x343633,edge=0x948267,horn=0xa19075,leather=0x46352a,brass=0x9d733d
const knots=[[-.121,.121,.111],[-.089,.204,.139],[-.036,.237,.157],[.05,.241,.156],[.104,.215,.139],[.169,.213,.143],[.215,.225,.141],[.264,.243,.149],[.307,.245,.146],[.348,.256,.158],[.39,.27,.166],[.433,.293,.167],[.469,.321,.183],[.539,.346,.188],[.59,.344,.177],[.62,.323,.166],[.648,.286,.144],[.681,.197,.133],[.713,.131,.124],[.755,.121,.118],[.795,.116,.113],[.872,.106,.115],[.912,.03,.054]]
function radius(h){
 let i=1
 while(i<knots.length-1&&h>knots[i][0])i++
 let [y,a,b]=knots[i-1],[q,c,d]=knots[i]
 let f=clamp((h-y)/(q-y))
 return [mix(a,c,f),mix(b,d,f)]
}
function depth(x,h,z){
 const w=clamp(z*9),f=abs(x)
 const peak=Math.exp(-(((f-.144)/.119)**2+((h-.521)/.086)**2))*.049
 const ridge=Math.exp(-(((f-.08)/.077)**2+((h-.267)/.149)**2))*(.027+.007*cos(h*63))
 return w*(peak+ridge-.014*Math.exp(-((x/.018)**2)))+.007*sin(h*9.2)
}
function place(a,h,off=.008){
 const [u,v]=radius(h),x=sin(a)*u,z=cos(a)*v
 return V(x+sin(a)*off,h,z+cos(a)*off+depth(x,h,z))
}
function tied(p,c,points,r=.006,n=5){return rope(p,c,points,r,n)}
export function trapper(body,skin,alloy,plate){
 const r=seed(33718)
 form(body,skin,knots,(v,a)=>{
  v.z+=depth(v.x,v.y,v.z)+.0026*sin(a*11+v.y*8)
  v.y+=.0018*cos(7*a)
 },42)
 // The ropes follow the radius of the body at each knot, including the arched back.
 for(let k of [-1,1])for(let j=0;j<15;j++){
  let points=[]
  for(let i=0;i<=17;i++)points.push(place(j*TAU/15+k*i*.137,.106+.0311*i,k===1?.009:.012))
  tied(body,0x211a15,points,.0049,4)
 }
 for(let j of [0,1,2,3,4,5]){
  const h=.662+j*.019
  tied(body,j%2?0x393428:coal,Array.from({length:29},(_,i)=>place(i*TAU/28,h,.006)),.0088,5)
 }
 for(let d of [-1,1]){
  const pauldron=group(body,.254*d,.627,.019)
  pauldron.rotation.set(.143,0,-d*.291)
  form(pauldron,plate,[[-.078,.076,.111],[-.071,.164,.162],[-.033,.188,.184],[-.019,.188,.188],[.013,.171,.17],[.04,.113,.122],[.063,.07,.061],[.072,.004,.023]],(v,a,i)=>{v.y+=.019*cos(3*a)},26)
  for(let i=0;i<7;i++){
   let z=(i-3)*.039,span=.153-.011*abs(i-3)
   stick(pauldron,i%2?alloy:casing,V(.029*d,.053,z),V(span*d,.013,z),.007,.006,6)
  }
  for(let k of [-1,1])for(let j=0;j<5;j++){
   let a=PI*j/8-.784
   ell(pauldron,edge,.156*d*cos(a),-.012,.137*sin(a)*k,.009,.008,.006,6)
  }
 }
 // Leather baldric with hardware and individual trophies.
 const sash=[]
 for(let i=0;i<=18;i++){
  const u=i/18
  sash.push(place(-1.144+2.216*u,.644-u*.547,.027))
 }
 tied(body,leather,sash,.031,9)
 for(let d of [-1,1])tied(body,casing,sash.map(p=>p.clone().add(V(.021*d,.023*d,.01))),.006)
 for(let j=0;j<8;j++){
  let v=sash[3+j*2],p=group(body,...v.toArray())
  p.rotation.z=-.81
  box(p,j%2?brass:edge,0,0,.023,.071,.018,.013)
  for(let s of [-1,1])ell(p,coal,.024*s,0,.033,.005,.005,.003,7)
 }
 let line=[]
 for(let i=0;i<=28;i++){
  let u=i/28,k=(u-.5)*2
  line.push(place(1.36*k,.445+.183*k*k,.033))
 }
 tied(body,coal,line,.009,6)
 for(let i=0;i<=11;i++){
  let u=(i+1)/13,pt=line[Math.round(u*28)],length=.057+.057*r()
  let g=group(body,pt.x,pt.y,pt.z+.014)
  g.rotation.z=-.049+.471*(u-.5)+.25*(r()-.5);g.rotation.x=-.098
  let b=i%3?0xb09b72:horn
  form(g,b,[[-length,.001,.001,.007,-.017],[-length*.88,.006,.005,.008,-.011],[-length*.52,.011,.01,.004,-.004],[-length*.259,.012,.011],[0,.014,.012],[.008,.009,.01],[.012,.005,.005]],null,9)
  for(let j of [0,1])cyl(g,leather,0,-.003-j*.005,0,.015,.015,.004,8)
 }
 for(let j=0;j<22;j++){
  let a=j*TAU/22,t=place(a,.038,.021)
  let p=group(body,...t.toArray());p.rotation.y=a
  box(p,plate,0,0,0,.082,.112,.047)
  box(p,alloy,0,.003,.022,.07,.091,.012,-.117)
  box(p,coal,0,-.007,.031,.06,.015,.007)
  ell(p,j%3?edge:coal,.021,.028,.032,.006,.006,.004,7)
 }
 for(let d of [-1,1]){
  let holster=group(body,d*.262,-.024,0)
  holster.rotation.z=d*.199
  for(let j=0;j<4;j++)box(holster,j%2?plate:casing,.013*d*j,-.04*j,0,.087,.086,.31-.021*j,.114,0,0)
  for(let j=0;j<5;j++){
   let x=(j-2)*.051,z=.221-.136*abs(x)
   box(body,j%2?leather:0x352821,x,-.117,z,.054,.293-r()*.043,.012,-.149,0,x*.52)
   ell(body,edge,x,-.061,z+.007,.007,.007,.004,7)
  }
 }
}
export function lowerLimb(leg,s,skin,plate,alloy){
 const rows=[[-1.02,.091,.079],[-.938,.083,.078],[-.922,.086,.084],[-.854,.089,.087],[-.82,.093,.1],[-.762,.106,.109],[-.71,.114,.119],[-.662,.12,.121],[-.615,.118,.121],[-.58,.11,.107],[-.531,.104,.105],[-.498,.101,.107],[-.465,.107,.109],[-.386,.121,.129],[-.301,.137,.141],[-.214,.148,.155],[-.111,.144,.157],[0,.124,.129],[.037,.039,.055]]
 const loc=h=>V(s*(-h*.063),h,.081*sin(-h*PI*1.213))
 form(leg,skin,rows,(v,a)=>{let b=loc(v.y);v.x+=b.x;v.z+=b.z},18)
 for(let d of [-1,1])for(let k=0;k<7;k++){
  let pts=[]
  for(let i=0;i<9;i++){
   let h=-.123-i*.044,u=k*TAU/7+d*.362*i,v=loc(h),r=.168+.117*h
   pts.push(v.add(V(sin(u)*r,0,cos(u)*(r+.007))))
  }
  tied(leg,coal,pts,.005,4)
 }
 const p=loc(-.516)
 let knee=group(leg,p.x,p.y,p.z+.069)
 ell(knee,plate,0,0,0,.128,.139,.099,16)
 for(let j=0;j<5;j++)box(knee,j===0?alloy:casing,0,.076-j*.032,.091-.004*(j-2)**2,.154-.009*abs(j-2),.017,.029,.22-.097*j)
 for(let j=0;j<5;j++){
  let h=-.626-.075*j,q=loc(h)
  cyl(leg,j===0||j===4?coal:plate,q.x,h,q.z,.136-.007*j,.128-.007*j,.072,16).rotation.x=.26
  cyl(leg,alloy,q.x,h+.032,q.z,.139-.007*j,.135-.007*j,.011,16).rotation.x=.26
 }
 let boot=group(leg,.064*s,-.993,.035)
 ell(boot,0x322d24,0,0,0,.117,.095,.196,14)
 ell(boot,coal,0,-.058,.023,.119,.041,.201,14)
 for(let j=0;j<4;j++){
  let x=(j-1.5)*.046,l=.189-.011*abs(j-2)
  ell(boot,skin,x,-.025,l,.031,.038,.064)
  stick(boot,horn,V(x,-.017,l+.025),V(x+.011*s,-.055,l+.101),.02,.002)
 }
}
export function shoulderRig(body,plate,alloy){
 const cannon=group(body,-.349,.829,-.11)
 box(cannon,plate,.047,-.311,-.178,.257,.49,.211,.042,.071,.211)
 for(let i=0;i<8;i++)box(cannon,0x242421,.05,-.147-.046*i,-.281,.207,.018,.056,0,0,.205)
 stick(cannon,alloy,V(.006,-.273,-.117),V(0,-.037,-.058),.062,.062,12)
 stick(cannon,coal,V(0,0,-.284),V(0,0,.289),.097,.067,16)
 for(let j=0;j<13;j++)stick(cannon,j%3?plate:alloy,V(0,0,-.243+j*.038),V(0,0,-.221+j*.038),.104-j*.0023,.102-j*.0023,14)
 stick(cannon,alloy,V(0,0,.245),V(0,0,.319),.072,.062,14)
 stick(cannon,0x101319,V(0,0,.315),V(0,0,.326),.044,.038,16)
 for(let j of [-1,1])tied(cannon,0x24211d,[V(.01,-.1,-.147),V(-.105,-.192,-.207),V(-.089,-.364,-.187),V(.049,-.55,-.127+.051*j)],.014)
 stitch(cannon)
 return cannon
}
