import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,animateLight} from './geom.js'
import {soldier,hunter,setCloak} from './actors.js'
import {water} from './forest.js'
import {stageWorld,netting} from './staging.js'
import {smoke} from './canopy.js'
import {cascade,monsoon} from './cascade.js'
const black=0x181c1d,steel=0x3a443d,canvas=0x5b5b3a,ropeC=0x8e7347,sand=0x8c7d58
import {airframe as heli,staffCar} from './vehicles.js'
export {heli}
export function jeep(w,x,z,truck=false){
 if(!truck)return staffCar(w,x,z)
 const p=group(w.scene,x,w.floor(x,z),z),metal=truck?0x46503e:0x333e32
 const rx=truck?1.13:.87,rz=truck?1.86:1.12
 box(p,black,0,.515,0,rx*1.93,.184,rz*2.7)
 box(p,metal,0,.835,.063,rx*1.92,.56,rz*2.6)
 box(p,metal,0,1.12,rz*.716,rx*1.85,.366,rz)
 box(p,black,0,.906,rz*1.326,rx*1.69,.48,.051)
 for(let j=-4;j<=4;j++)box(p,metal,j*.101,.899,rz*1.36,.051,.46,.071)
 for(let s of [-1,1]){
  for(let d of [-1,1]){
   stick(p,black,V(s*(rx-.19),.458,rz*d),V(s*(rx+.166),.458,rz*d),.452,.452,16)
   stick(p,steel,V(s*rx,.458,rz*d),V(s*(rx+.186),.458,rz*d),.25,.25,12)
  }
  box(p,metal,s*rx,1.004,.015,.337,.137,rz*2.51)
  box(p,metal,s*rx*.88,1.57,rz*.247,.066,.79,.067,.082)
  box(p,black,s*.452,1.223,-.299,.58,.81,.204,.17)
  stick(p,flat(0xffedc2),V(s*rx*.729,.96,rz*1.297),V(s*rx*.729,.96,rz*1.391),.151)
  glow(p,w.lightMap,0xffd79b,s*rx*.729,.965,rz*1.42,1.58,.87)
 }
 box(p,metal,0,1.971,rz*.277,rx*1.89,.069,.089)
 box(p,steel,0,.581,rz*1.38,2.27,.149,.15)
 if(truck){
  box(p,w.m.plank,0,1.137,-.839,2.191,.156,3.15)
  for(let s of [-1,1]){
   box(p,0x24434c,s*.989,1.73,.927,.124,1.287,1.882)
   box(p,0x263538,s*1.063,2.034,.953,.036,.503,1.407)
   for(let j=0;j<3;j++)box(p,w.m.plank,s*1.081,1.29+j*.16,-.839,.079,.145,3.105)
   for(let j=-2;j<=2;j++)box(p,0x35382b,s*1.107,1.48,-.839+j*.664,.097,.65,.079)
   for(let j=0;j<3;j++)box(p,0x4e5144,s*1.027,.85,-2.393,.094,.45,.124)
   ell(p,flat(0xc1351d),s*.816,.827,-2.51,.119,.073,.061)
  }
  box(p,0x34555c,0,2.38,.856,2.24,.14,1.949)
  box(p,0x22343d,0,1.975,.06,2.18,.661,.092);box(p,metal,0,1.49,.063,2.18,.447,.133)
  box(p,w.m.plank,0,1.29,-2.384,2.208,.185,.087)
  box(p,black,0,.746,-2.46,.59,.163,.051)
  for(let j=0;j<5;j++)box(p,sand,-.196+.089*j,.744,-2.49,.044,.081,.019)
  for(let z of [-1.65,-.55])box(p,0x495037,.452,1.408,z,.936,.389,.69)
 }
 batch(p);return p
}
function hut(w,x,z,width=6,deep=5,open=true,office=false){
 let {m,staticG:p}=w,y=w.floor(x,z)
 const h=office?3.68:2.93,roof=office?0x535748:0x755c38
 for(let s of [-1,1]){
  for(let t of [-1,1])cyl(p,m.bark,x+width*.5*s,y+h/2,z+deep*.5*t,.114,.158,h+.45)
  for(let i=0;i<15;i++){
   let dy=y+.11+i*h/15
   box(p,m.plank,x+width*.5*s,dy,z,.14,h/15-.019,deep)
   if(!open)box(p,m.plank,x+s*width*.365,dy,z+deep*.5,width*.273,h/15-.023,.125)
   if(s===1)box(p,m.plank,x,dy,z-deep*.5,width,h/15-.018,.115)
  }
  let length=deep*.575+.51
  box(p,roof,x,y+h+.538,z+s*(deep*.24+.19),width+1.65,.155,length,.404*s)
  for(let i=0;i<width*10+9;i++){
   let px=x-width/2-.49+i*.1
   box(p,office?0x41473f:i%2?0x614b2f:0x846842,px,y+h+.63,z+s*(deep*.24+.21),.056,.127,length+w.r()*.27,.404*s)
  }
  for(let u=-deep*.5;u<=deep*.5;u+=.83)w.obstacle(x+s*width*.5,z+u,.44,h)
 }
 for(let j=-width*.5;j<=width*.5;j+=.83)w.obstacle(x+j,z-deep*.5,.44,h)
 cyl(p,m.bark,x,y+h+1.217,z,.1,.14,width+1.5).rotation.z=PI/2
 box(p,0x362f27,x,y-.081,z,width,.129,deep)
}
export function crate(w,x,z,levels=1,wide=1.24,high=.86){
 let {m,staticG:p}=w,y=w.floor(x,z)
 for(let k=0;k<levels;k++){
  let cy=y+high*(.5+k)
  box(p,m.plank,x,cy,z,wide,high,wide)
  for(let side of [-1,1]){
   for(let u of [-1,1])box(p,canvas,x+side*wide*.405,cy,z+u*.5*wide,.099,high,.043)
   box(p,steel,x,cy+side*high*.417,z,wide*1.034,.079,wide*1.035)
  }
  box(p,0xcaba89,x,cy,z+wide*.506,.4,.169,.01)
  for(let j=0;j<3;j++)box(p,steel,x,cy+.043-j*.04,z+wide*.513,.23+.05*j,.015,.012)
 }
 w.obstacle(x,z,wide*.67,high*levels,y);w.shade(x,z,wide*2)
}
function table(w,x,z,map=false){
 let p=w.staticG,y=w.floor(x,z)
 box(p,w.m.plank,x,y+.99,z,2.62,.13,1.25)
 for(let u of [-1,1])for(let v of [-1,1])box(p,steel,x+u*1.13,y+.46,z+v*.5,.115,1,.115)
 let paper=0xf6e0ad
 box(p,paper,x,y+1.07,z,1.45,.024,.978,0,.17)
 if(map){
  for(let j=0;j<26;j++)box(p,j%2?0x808761:0x989b6d,x+w.rand(-.52,.52),y+1.086,z+w.rand(-.29,.29),w.rand(.096,.37),.009,w.rand(.067,.24),0,w.rand(-.4,.4))
  for(let j=0;j<3;j++)stick(p,0xc1301d,V(x+.2*j-.33,y+1.12,z+.16-.09*j),V(x+.2*j-.11,y+1.12,z+.07-.09*j),.014)
  ell(p,flat(0xe34127),x+.299,y+1.14,z-.124,.052,.056,.052)
 }else for(let k=0;k<9;k++)box(p,paper,x+w.rand(-.87,.87),y+1.08+k*.009,z+w.rand(-.31,.31),.331,.012,.371,0,w.r()*PI)
 box(p,black,x+1,y+1.18,z,.39,.25,.59)
 stick(p,black,V(x+1.11,y+1.2,z),V(x+1.12,y+1.93,z),.014)
 w.obstacle(x,z,.91,1.1)
}
export function fire(w,x,y,z,s=1){
 let p=group(w.scene,x,y,z)
 const a=glow(p,w.lightMap,0xff6420,0,.84*s,0,4.86*s,.98)
 let tongues=[];smoke(w,p,0,0,0,s)
 for(let j=0;j<15;j++){
  let f=w.r(),u=glow(p,w.lightMap,j%2?0xff5817:0xffc954,w.rand(-.65,.65)*s,s*.32,w.rand(-.49,.49)*s,1*s,.83)
  tongues.push([u,f])
 }
 let l=animateLight(p,0xff7624,11*s,V(0,1.4*s,0),8.5*s)
 w.updates.push(t=>{
  for(let [v,f] of tongues){let k=(t*1.31+f)%1;v.position.y=(.26+k*1.59)*s;v.scale.set((.44+.6*(1-k))*s,(1.74+.66*sin(t*5+f))*s,1);v.material.opacity=(1-k)*.98}
  l.intensity=s*(18+sin(t*6)*3+sin(t*17)*2);a.material.opacity=.48+.12*sin(t*11)
 })
 return p
}
function groundItem(w,x,z,kind){
 let p=group(w.scene,x,w.floor(x,z)+.07,z)
 if(kind==='tracks'){
  for(let i=0;i<9;i++){
   let k=i-4,side=i%2===0?1:-1
   let g=group(p,side*.14+k*.12,0,k*.395)
   g.position.y=w.floor(x+g.position.x,z+g.position.z)-p.position.y+.053;g.rotation.y=.26
   ell(g,0x281e12,0,0,0,.083,.017,.122)
   for(let j=-2;j<3;j++)box(g,0x574531,0,.014,j*.037,.119,.008,.017)
   box(g,0x2b2111,0,0,.154,.132,.028,.075)
  }
 }else if(kind==='radio'){
  box(p,0x484f34,0,.132,0,.455,.296,.644)
  for(let j=0;j<11;j++)box(p,black,0,.284,-.092+j*.029,.28,.013,.014)
  stick(p,black,V(.155,.279,-.27),V(.18,.94,-.381),.013)
  ell(p,flat(0xff513b),-.13,.295,-.221,.016,.011,.016)
 }else if(kind==='tags'){
  rope(p,0x948b6c,[V(.04,.027,.153),V(.213,.033,.019),V(.017,.041,-.118),V(-.159,.041,.096),V(.013,.031,.119)],.014)
  for(let s of [-1,1])box(p,0xaaa99e,.083*s,.028,.177,.124,.023,.229,0,.5*s)
 }else if(kind==='poncho'){
  ell(p,canvas,0,.027,0,.697,.087,1.096)
  box(p,steel,.23,.12,-.69,.251,.18,.36)
 }else if(kind==='blood'){
  let rng=seed(8436),rock=w.m.cliff.clone()
  rock.color.multiply(C(0x7b8963));rock.roughness=.733
  let mound=ell(p,rock,0,-.064,0,.732,.317,.534,42)
  const moss=0x38412a
  let y=(x,z)=>-.064+.317*Math.sqrt(max(.01,1-(x/.732)**2-(z/.534)**2))
  for(let i=0;i<31;i++){
   const x=(rng()-.5)*1.182,z=(rng()-.5)*.568
   ell(p,i%3?moss:0x495831,x,y(x,z)-.021,z,.076*rng(),.027,.039+.039*rng(),9)
  }
  const points=[],colors=[],indices=[],random=()=>rng()-.5
  function blip(x,z,r,aspect,phase){
   const a=points.length/3,count=22
   for(let j=0;j<6;j++){
    const f=j/5
    for(let i=0;i<count;i++){
     const u=i*TAU/count,h=f*r*(1+.194*sin(3*u+phase)+.133*sin(6*u-.42*phase)+.058*sin(11*u))
     const dx=x+cos(u)*h,dz=z+sin(u)*h*aspect
     points.push(dx,y(dx,dz)+.006+.013*(1-f*f),dz)
     const c=C(j===5?0x318719:j===4?0x42eb09:j===3?0x77ff05:0xbbff2f)
     colors.push(c.r*.634,c.g*(1.026+.36*rng()),c.b*.77)
     if(j>0){let b=a+(j-1)*count,k=b+i,n=b+(i+1)%count
      indices.push(k,n,k+count,n,n+count,k+count)}
    }
   }
  }
  for(let j=0;j<6;j++)blip((j-2.302)*.061,-.18+j*.063+random()*.066,.041+rng()*.034,1.917,rng()*TAU)
  for(let j=0;j<29;j++)blip(.731*random(),.511*random(),.004+rng()*.013,.86+rng(),rng()*TAU)
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3));shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));shape.setIndex(indices)
  mesh(p,shape,flat(0xffffff,{vertexColors:true,side:T.DoubleSide,toneMapped:false}))
  glow(p,w.lightMap,0x6df817,0,.296,0,.668,.37)
  animateLight(p,0x77ff12,.041,V(0,.318,.073),.774)
 }else if(kind==='pig'){
  ell(p,0x38291f,0,.28,0,.748,.382,.432)
  ell(p,0x453228,-.682,.21,0,.349,.292,.312)
  ell(p,0x573931,-.938,.18,0,.21,.131,.143)
  for(let s of [-1,1]){
   stick(p,0xdfd7ad,V(-.91,.143,.12*s),V(-1.044,.29,.17*s),.05,.008)
   stick(p,0x241c16,V(s*.439,.175,0),V(.54*s,.097,.682),.104,.063)
  }
 }
 batch(p);return p
}
function trap(w,net=false){
 let x=net?-5:4,z=net?-3:-6,y=w.floor(x,z)
 const g=group(w.scene,x,y,z)
 const log=group(g,0,4.8,0)
 stick(log,w.m.bark,V(-1.77,0,0),V(1.77,0,0),.52,.464,14)
 for(let d of [-1,1]){
  for(let j=0;j<5;j++)cyl(log,ropeC,1.08*d+.062*j,0,0,.534,.534,.054,16).rotation.z=PI/2
  stick(g,ropeC,V(d*1.08,4.8,0),V(d*.98,7.69,0),.038)
 }
 w.tree(x+2.59,z-.481,.662);stick(g,w.m.bark,V(-3,7.5,.07),V(2.57,7.609,-.2),.21,.29)
 w.log=log
 if(net){
  w.net=netting(w)
 }else{
  const spikes=group(w.scene,0,w.floor(0,-9),-9)
  for(let j=0;j<17;j++){
   let xx=(j-8)*.21,h=.64+w.r()*.48
   stick(spikes,0x685535,V(xx,-.146,0),V(xx,h,.361),.089,.057)
   stick(spikes,0xdec28c,V(xx,h,.361),V(xx,h+.31,.449),.06,.001)
  }
  w.spikes=spikes;batch(spikes)
  for(let s of [-1,1]){
   w.rock(3.71*s,-11,2.276,3.53,3.58)
   rope(w.staticG,w.m.bark,[V(2.75*s,-.75,-8),V(1.96*s,2.283,-9),V(.119*s,2.7,-9.4),V(-1.9*s,3,-12)],.361,10)
  }
  rope(w.staticG,ropeC,[V(x+1,y+7.71,z),V(-1,y+5.19,-11),V(-1.45,y+.37,-11)],.024)
 }
}
export function populate(w){
 const {scene,def,zid:z,m,staticG:p,lightMap:L,rand,obstacle,rock,tree,bush,floor:f,shade}=w
 const at=(x,z,y=0)=>V(x,f(x,z)+y,z)
 function addHuman(name,x,z,yaw=0,foe=false,settings={}){
  const obj=soldier(name,foe,{zone:w.zid,...settings});scene.add(obj);obj.position.copy(at(x,z));obj.rotation.y=yaw
  obj.traverse(o=>o.castShadow=false)
  let sh=mesh(scene,geo('shade',()=>new T.PlaneGeometry()),flat(0x020204,{map:m.footMap,transparent:true,opacity:.754,depthWrite:false}))
  sh.rotation.x=-PI/2;sh.scale.set(1.45,1.053,1)
  let person={name,obj,sh,foe,hp:foe?2:1,base:obj.position.clone(),cd:rand(1.2,3.5),flash:0}
  w.actors.push(person);return person
 }
 w.foes=[]
 w.crew=def.crew.map((name,i)=>{
  let side=(i%2?1:-1),x=side*(1.87+i*.34),zz=14.4+Math.floor(i/2)*1.6
  if(z==='bridge'){x=side*.633;zz=i?15:12}
  if(z==='run'){x=-2;zz=12}
  if(z==='volley'&&i===0){x=-4;zz=7}
  let a=addHuman(name,x,zz,PI);a.slot=i;return a
 })
 if(z==='base'){
  heli(w,5.74,.13,8.415,-1.42)
  obstacle(5.74,8.415,2.68,3);shade(5.74,8.415,6.38,9.57)
  heli(w,-9,.14,-8,.97);obstacle(-9,-8,2.67,3)
  jeep(w,-4,-.32);obstacle(-4,-.32,1.46,1.74);shade(-4,-.32,4,5)
  hut(w,2,-10,9,6,true,true);table(w,2,-9,true)
  addHuman('General',-2.051,-1.04,.38)
  addHuman('Dillon',3.332,-10.31,-.37)
  for(let j=0;j<6;j++)crate(w,8.4+j%2*1.34,-10+Math.floor(j/2)*1.38,j%3===0?2:1)
  for(let s of [-1,1])for(let j=0;j<6;j++){
   let x=s*2.44,zz=16.2-j*2.12
   cyl(p,steel,x,.14,zz,.084,.073,.36)
   ell(p,flat(0xff6b37),x,.336,zz,.102,.071,.102)
   glow(p,L,0xff5a22,x,.36,zz,1.37,.84)
  }
  for(let s of [-1,1]){
   let x=2+s*3.53
   box(p,flat(0xffdd9e),x,2.978,-7.168,.341,.206,.331)
   glow(scene,L,0xffcb72,x,2.89,-6.94,2.66,.943)
  }
  animateLight(scene,0xffc678,31,V(2,2.87,-8.36),7)
  const sea=water(w,0,42,79,-.346);sea.position.x=-36
  for(let j=0;j<10;j++){let a=rand(-44,11);rock(-42,a,8,rand(3,11),6,false,-5)}
 }else if(z==='wreck'){
  w.rope=group(scene,0,f(0,17),17);stick(w.rope,0x968977,V(.276,0,-.492),V(.276,14,-.492),.026)
  for(let s of [-1,1])stick(w.rope,0x474632,V(s*1.194,.056,.017),V(s*1.254,14,.007),.039)
  w.insertion=heli(w,0,13.383,17,1.57)
  w.wreck=heli(w,3,f(3,-10)+4.04,-10,-.85,true)
  for(let x of [-.37,5.32,7.029])tree(x,-10.86,.68,17)
  stick(p,m.bark,at(-.47,-11,3),at(6,-10,6.35),.31,.187)
  for(let j=0;j<9;j++)box(p,steel,rand(.6,4.95),f(1,-8)+.124,rand(-9,-7.2),rand(.29,.8),.139,rand(.3,1.3),rand(-.5,.5),rand(0,3))
  for(let j=0;j<14;j++)bush(rand(-.7,6),f(2,-10)+rand(4.1,5.65),rand(-11.59,-9.24),rand(.8,1.81),5,1)
 }else if(z==='trail'){
  groundItem(w,-2,9,'tracks');groundItem(w,4,0,'tracks');groundItem(w,-4,-9,'tags')
  tree(-5.43,-15,.61);tree(2,-15,.701)
  stick(p,m.bark,at(-5.48,-15,6.21),at(2,-15,6.86),.273,.142)
 }else if(['raid','camp','scout'].includes(z)){
  hut(w,4,-14.82,6.6,5.68,true);hut(w,-10.31,-8.72,4.6,5.82)
  hut(w,10.69,1.65,4.472,5.03)
  for(let j=0;j<6;j++)for(let k=0;k<3;k++)ell(p,sand,-7.87+j*.677,f(-6,-14)+.19+k*.286,-13.47,.435,.198,.273)
  for(let s of [-1,1])for(let i of [-1,1])stick(p,m.bark,at(-6+s*1.905,-14.6+i*1.378),at(-6+s*1.905,-14.6+i*1.378,3.287),.086)
  box(p,canvas,-6,f(-6,-14)+3.256,-14.6,4.79,.135,3.514)
  for(let [x,zz,l] of [[-8,1,2],[6,4,2],[-2.59,.04,1],[3,-4,1],[-.369,-9.42,2],[8,-6.85,2],[9.223,-6.85,1]])crate(w,x,zz,l)
  const enemyList=z==='camp'?[[-5,1],[1.1,-4.52],[5.7,-8.7],[2,-11.86]]:[[-6,-14.21],[5.62,-7.18],[-2.163,-7.5],[.867,-3.81],[3.86,-12.034]]
  for(let [x,zz] of enemyList){
   let a=addHuman('Guard',x,zz,0,true);w.foes.push(a)
   if(zz===-14.21){a.obj.position.y+=.419;a.base.y+=.419}
  }
  if(z==='scout'){
   stick(p,m.bark,at(-6,-3,.438),at(3,-3,.49),.53,.44,14)
   for(let i=-6;i<3;i++)obstacle(i,-3,.48,1)
   addHuman('Captive',4,-15.01,0)
  }
  if(z==='raid'||z==='scout'){
   w.truck=jeep(w,-5,5.856,true);w.truck.rotation.y=PI
   w.truckBlocks=[]
   for(let j of [-1.26,0,1.26]){obstacle(-5,5.856+j,1.145,2.2);w.truckBlocks.push(w.solid[w.solid.length-1])}
   w.pack=group(w.truck,0,1.44,-2.2);w.pack.visible=false
   box(w.pack,0x41452e,0,0,0,.51,.211,.304)
   for(let s of [-1,1])box(w.pack,0x242724,s*.149,0,0,.051,.237,.334)
   glow(w.pack,L,0xe63618,0,.152,-.139,.23)
   w.drums=group(scene,-5,f(-5,-6),-6)
   for(let k=0;k<7;k++){
    let x=k%3*.732-.732,zz=-Math.floor(k/3)*.8
    cyl(w.drums,0x91412c,x,.573,zz,.349,.36,1.155,14)
    for(let i=0;i<3;i++)cyl(w.drums,steel,x,.14+.432*i,zz,.369,.369,.062,14)
   }
   batch(w.drums)
  }else{
   fire(w,-7,f(-7,-9),-9,1.742);fire(w,7,f(7,-1),-1)
   table(w,2.656,-13.52);crate(w,-5,-6)
   groundItem(w,-4.8,-5.517,'radio');addHuman('Anna',5.279,-15.5,.125)
  }
 }else if(z==='valley'){
  water(w,-2,26,5,-.329)
  tree(-5,-19,.558);stick(p,m.bark,at(-6,-19,5.42),at(1,-18,6.55),.212,.163)
 }else if(z==='sweep'){
  groundItem(w,2,-6,'radio');addHuman('Anna',4.4,-2.58,.29)
 }else if(z==='volley'){
  w.blain=addHuman('Blain',-2.1,4.36);w.blain.obj.rotation.z=PI/2;w.blain.obj.position.y+=.224
  w.brush=[]
  for(let s of def.steps.filter(a=>a.kind==='aim')){
   let a=group(scene,s.x,f(s.x,s.z)+s.y,s.z);w.brush.push(a)
   for(let j=0;j<11;j++){
    let d=rand(-1.23,1.23)
    stick(a,m.bark,V(.4*d,-s.y,0),V(d,rand(.87,3.83),rand(-.5,.5)),.084,.023)
    bush(s.x+d,a.position.y+w.r()*.71,s.z,1.12,5,j%2)
   }batch(a)
  }
 }else if(z==='ridge'||z==='boar'){
  let points=[at(-7,-1,.584),at(1,-9,.58),at(8,-2,.581)]
  w.wires=[]
  for(let [i,v] of points.entries()){
   tree(v.x,v.z,.412)
   let line=stick(scene,ropeC,v,points[(i+1)%3],.017)
   line.visible=z==='boar';w.wires.push(line)
   box(p,0x7c5235,v.x,v.y,v.z+.437,.321,.177,.146)
  }
  groundItem(w,-4,5,'poncho')
  if(z==='boar'){
   groundItem(w,3,-5,'pig');addHuman('Mac',3.67,-5.43,-.557)
   fire(w,-5,f(-5,4),4,.44)
   glow(scene,L,0x90baff,-5,f(-5,4)+3.37,4,7,.9)
   animateLight(scene,0xb5ceff,61,at(-5,4,3.254),12)
  }
 }else if(z==='net'||z==='wounded'){
  trap(w,true);w.net.visible=false;w.log.visible=false;tree(6,6,.471)
  if(z==='wounded'){
   w.log.visible=true;w.log.position.y=.44
   w.poncho=addHuman('Poncho',-2,9,0,false,{weapon:'none'});w.poncho.obj.rotation.z=-1.12;w.poncho.obj.position.y+=.169
   groundItem(w,1,6,'radio')
  }
 }else if(z==='bridge'){
  water(w,0,56,17,-9.73)
  stick(p,m.bark,V(0,-.63,10.72),V(0,-.612,-11.73),1.022,.891,17)
  for(let s of [-1,1]){
   for(let j=0;j<12;j++)rock(rand(-12,12),s*9.8,2.09,5.46,2.73,false,-5.56)
   tree(s*4.87,s*10.32,.61)
  }
  w.billy=addHuman('Billy',0,6.6,0)
  for(let j=0;j<7;j++)stick(p,m.bark,V(0,-.163,9.67),V(rand(-2.77,2.77),rand(-.55,1.66),rand(9,12)),.277,.096)
 }else if(z==='run'){
  water(w,-28,61,19,-18.32)
  for(let s of [-1,1])for(let j=0;j<4;j++)rock(s*rand(7.8,11.2),rand(-16,8),rand(2.25,3.69),rand(1.86,4))
  stick(p,steel,at(-2,11.68,.104),at(-1.77,12.69,.127),.085)
 }else if(z==='falls'||z==='duel'){
  water(w,z==='falls'?16:22,32,z==='falls'?26:22,-.313)
  cascade(w)
  for(let s of [-1,1])for(let j=0;j<8;j++)rock(s*rand(9,14),rand(6,23),rand(2.31,4.76),rand(1.89,5.55))
  if(z==='falls'){
   tree(5.84,-5,.922)
   for(let j=0;j<13;j++)rope(p,m.bark,[at(5.44,-5,3.33),at(rand(2.54,4.78),-5,rand(1.24,2.14)),at(rand(-1,3),rand(-7,-4),rand(.05,1.05)),at(rand(-3,1),-3,-.126)],rand(.101,.24))
   ell(p,0x543d29,2,f(2,-4),-4,1.91,.123,1.751)
  }else{trap(w);fire(w,-6,f(-6,-4),-4,1.17)}
 }else if(z==='build'||z==='bow'){
  trap(w);tree(-5,8,.521);monsoon(w)
  if(z==='build'){
   w.log.visible=false;w.spikes.visible=false;groundItem(w,-4,1,'poncho')
   for(let j=0;j<6;j++)stick(p,m.bark,at(-4+j*.112,1,.15),at(-4.51+j*.11,2,.27),.018)
   stick(p,m.bark,at(4,8),at(4,8,1.56),.071)
  }else{
   fire(w,4,f(4,7),7,1.735);fire(w,-5,f(-5,-15),-15,1.14)
   w.green=groundItem(w,-4,-8.052,'blood');w.green.visible=false
  }
 }else if(z==='blast'){
  fire(w,-6,f(-6,16),16,1.94);fire(w,6,f(6,11),11,1.77)
  for(let i=0;i<16;i++)tree(rand(-12,12),rand(-18,18),.19,12,false)
  rock(.34,-15,1.99,1.316)
 }else if(z==='pickup'){
  let ch=heli(w,1,.36,-12.01,1.379);w.extraction=ch
  obstacle(1,-12,2.18,2.85)
  for(let i=0;i<16;i++){
   let x=rand(-12,12),zz=rand(-15,18)
   if(abs(x)>(zz<-4?9.5:3))stick(p,0x3c3633,at(x,zz,-.07),at(x+rand(-1,1),zz+.46,rand(1.79,6.89)),.289,.063)
  }
  animateLight(scene,0xffd6af,4.7,at(1,-10,2),10)
 }
 if(['run','falls','bow','net','duel','pursuit','break','valley','sweep','ridge','boar'].includes(z)){
  let pred=hunter(z!=='duel',L)
  w.hunter=pred;pred.visible=false;scene.add(pred);pred.traverse(o=>o.castShadow=false)
  w.cloaked=['bow','run','net','pursuit','break','valley','sweep','ridge','boar'].includes(z);if(w.cloaked)setCloak(pred,true)
  w.lasers=[]
  for(let j=0;j<3;j++){
   let beam=mesh(scene,geo('beam',()=>new T.CylinderGeometry(.009,.027,1,6)),flat(0xff1425,{transparent:true,opacity:.83,blending:T.AdditiveBlending,depthWrite:false}))
   beam.visible=false;let dot=glow(scene,L,0xff1621,0,0,0,.48,.94);dot.visible=false
   w.lasers.push({beam,dot})
  }
 }
 stageWorld(w,addHuman,groundItem,fire)
 w.finish()
 return w
}
