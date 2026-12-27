import * as T from 'three'
import {trapper,lowerLimb,shoulderRig} from './chaser-kit.js'
import {tube,bowLine,brawler} from './field-gear.js'
import {outfit,fieldPose,stitch} from './patrol.js'
import {hunterHead,hunterLimbs} from './hunter-rig.js'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed} from './geom.js'
const steel=0x323836,black=0x171d1c,webbing=0x59553b,olive=0x454936,boot=0x282722,brass=0xc8a157
const flesh=0xa36848
// Third-person weapons point along local +Z. Dutch's view model is rotated to -Z.
function longGun(g,detail=false,heavy=false){
 const grey=detail?mat(0x353c40,{roughness:.47,metalness:.32}):steel
 const blued=detail?mat(0x172024,{roughness:.58,metalness:.18}):black
 const axis=(m,a,b,r,rt=r,x=0,y=0,n=12)=>stick(g,m,V(x,y,a),V(x,y,b),r,rt,n)
 if(heavy){
  axis(steel,-.13,.19,.096)
  for(let i=0;i<6;i++)axis(black,.15,.74,.019,.019,.054*sin(i*1.0472),.054*cos(i*1.0472))
  for(const z of [.21,.4,.66])axis(steel,z,z+.037,.091)
  box(g,black,0,.13,.06,.035,.059,.153)
  return
 }
 box(g,grey,0,-.009,0,.075,.098,.304)
 axis(blued,-.289,.177,.038)
 box(g,blued,0,-.024,-.256,.067,.129,.223,-.14)
 box(g,grey,0,.094,-.003,.038,.021,.202)
 for(const s of [-1,1])box(g,grey,0,.058,.087*s,.038,.083,.026,-s*.3)
 box(g,blued,0,-.11,-.079,.04,.14,.056,.28)
 box(g,grey,0,-.14,.076,.053,.204,.079,-.19)
 axis(grey,.16,.74,.017,.014)
 axis(blued,.135,.474,.052,.036,0,.002,16)
 axis(grey,.466,.505,.027)
 axis(grey,.687,.749,.022)
 for(const sign of [-1,1])stick(g,grey,V(0,0,.486+sign*.038),V(0,.093,.484),.009,.007)
 box(g,grey,0,.091,.484,.03,.014,.037)
 box(g,black,0,.106,.484,.007,.026,.008)
 axis(black,.128,.46,.041,.041,0,-.069)
 if(detail){
  for(let i=0;i<24;i++)axis(i%2?grey:blued,.155+i*.012,.163+i*.012,.054-.00062*i,.054-.00062*i)
  for(let j=0;j<16;j++)axis(blued,.18+j*.012,.188+j*.012,.044,.044,0,-.069)
  for(let j=0;j<4;j++)axis(grey,.705+j*.01,.709+j*.01,.023)
  for(let s of [-1,1]){
   box(g,blued,s*.014,.1,-.002,.008,.019,.203)
   box(g,grey,s*.021,.107,.483,.007,.042,.034)
   for(let z of [-.08,-.015,.039,.123])ell(g,grey,.038,-.023,z,.007,.007,.007)
   for(let z of [.043,.065,.087])box(g,black,s*.027,-.142,z,.003,.161,.005,-.19)
  }
  box(g,blued,.04,.008,.069,.012,.038,.121)
  box(g,grey,.047,.008,.069,.004,.028,.108)
  const sight=mesh(g,new T.TorusGeometry(.016,.006,6,20),grey,0,.12,-.083)
  axis(grey,-.078,-.054,.011,.012,.026,.09)
  for(let j=0;j<7;j++)box(g,grey,.039,.018,-.11+.01*j,.003,.012,.003)
  axis(black,.44,.48,.045,.045,0,-.069)
 }
}
function fist(p,x,y,z,skin,glove=true){
 let g=group(p,x,y,z), leather=glove?0x2a2924:skin
 ell(g,leather,0,0,0,.055,.069,.086)
 for(let i=0;i<4;i++){
  let a=.052-i*.032
  ell(g,leather,.033,a,-.031,.046,.02,.034)
  ell(g,skin,.063,a,-.026,.024,.017,.027)
 }
 ell(g,skin,-.02,.058,.01,.03,.03,.064).rotation.x=.2
 return g
}
export function weapon(type){
 let root=group(),g=group(root),muzzle=V(),left,right,arrow,string
 if(type==='rifle'){
  let piece=group(g);piece.rotation.y=PI;longGun(piece,true)
  muzzle.set(0,0,-.75)
  stick(g,0x75513c,V(-.17,-.35,.18),V(-.049,-.095,-.265),.092,.055,16)
  stick(g,0x373b30,V(-.17,-.35,.18),V(-.118,-.247,.023),.097,.086)
  fist(g,-.036,-.093,-.283,flesh)
  fist(g,.018,-.107,.072,flesh)
  for(let i=0;i<3;i++)stick(g,0x1d2421,V(-.075,-.15,-.162-i*.017),V(-.073,-.14,-.174-i*.017),.069,.069)
 }else if(type==='launcher'){
  let piece=group(g);piece.rotation.y=PI;tube(piece)
  muzzle.set(0,0,-.68)
  stick(g,0x805341,V(-.167,-.353,.08),V(-.054,-.072,-.282),.094,.051,16)
  stick(g,0x404434,V(-.167,-.353,.08),V(-.121,-.251,-.067),.098,.083)
  fist(g,-.042,-.054,-.29,flesh)
  stick(g,0x815039,V(.157,-.311,.128),V(.085,.04,.002),.083,.053,15)
  let grip=fist(g,.042,.054,.004,flesh)
  grip.rotation.z=2.638
 }else if(type==='bow'){
  let points=[]
  for(let i=-10;i<=10;i++){let f=i/10;points.push(V(-.021*f,.78*f,.22*f*f-.058*cos(2*f)))}
  rope(g,0x603a23,points,.022,10)
  for(let i=-12;i<13;i++)cyl(g,i%2?0x4c4130:0x8b7251,0,i*.009,-.056,.028,.028,.009)
  string=bowLine(root,points[0],points[points.length-1])
  for(let v of [points[0],points[points.length-1]])ell(g,0x30291c,v.x,v.y,v.z,.023,.025,.028,10)
  stick(g,0x563e32,V(-.18,-.3,.46),V(-.035,-.087,-.016),.072,.049,14)
  fist(g,-.032,-.047,-.057,0x493e32,false)
  arrow=group(root,.026,.069,0)
  stick(arrow,0xc19b61,V(0,0,.243),V(0,0,-.723),.008)
  stick(arrow,0x2c3224,V(0,0,-.658),V(0,0,-.74),.026)
  for(let i=0;i<4;i++)stick(arrow,0x96784c,V(0,0,-.67-i*.012),V(0,0,-.676-i*.012),.028)
  for(let i of [-1,1])box(arrow,0x956e47,i*.008,.004,.134,.005,.035,.099,-.052,.049*i,0)
  stick(arrow,0x454232,V(0,0,.211),V(0,0,.245),.012,.012)
  right=group(root);fist(right,.036,0,-.017,0x67402b,false).rotation.z=PI
  stick(right,0x704e36,V(.051,-.014,0),V(.219,-.163,.409),.057,.085,14)
  stitch(right);stitch(arrow)
  muzzle.set(0,.06,-.74)
 }else if(type==='spear'){
  stick(g,0x8d6036,V(0,0,.576),V(0,0,-1.641),.032,.021,12)
  stick(g,0x292c26,V(0,0,-1.528),V(0,0,-1.777),.048,.041,14)
  stick(g,0xb3aea2,V(0,0,-1.773),V(0,0,-2.043),.049,.002)
  for(let j=0;j<11;j++)stick(g,0xb08b53,V(0,0,-1.521-.018*j),V(0,0,-1.534-.018*j),.052)
  fist(g,.029,-.054,-.039,0x614639,false)
  stick(g,0x574235,V(.15,-.27,.29),V(.033,-.083,-.02),.082,.048)
 }else if(type==='fists'){
  left=group(root,-.212,0,0); right=group(root,.212,0,0)
  for(let [i,g] of [left,right].entries()){
   brawler(g,i?1:-1);stitch(g)
  }
 }
 if(type==="rifle")g.scale.setScalar(.89)
 batch(g)
 root.userData={type,muzzle,left,right,arrow,string}
 return root
}
export function poseWeapon(g,p,t){
 let {type,left,right,arrow,string}=g.userData
 let stride=sin(p.stride)*.012*p.moving,wave=cos(p.stride*2)*.009*p.moving+sin(t*2)*.003
 if(type==='rifle'){
  let a=p.zoom,r=p.recoil,l=sin(p.reload/1.6*PI)
  g.position.set(.245*(1-a)+stride*.8,-.264+wave-r*.006+a*.148-l*.12,-.51+.041*r+a*.131+l*.07)
  g.rotation.set(.017+.062*r-.17*l-.14*p.running,.129*(1-a)-.49*l-stride,-.04+.04*a+l*.86-.19*p.running+stride*1.2)
 }else if(type==='launcher'){
  let a=p.zoom
  g.position.set(.207*(1-a)+stride,-.277+wave+.103*a,-.474+.06*p.recoil)
  g.rotation.set(.031+.126*p.recoil,.13*(1-a)-stride,-.079+.079*a+.093*p.running)
 }else if(type==='bow'){
  g.position.set(-.188+stride+.075*p.zoom,-.123+wave,-.59-.054*p.charge)
  g.rotation.set(.012,-.176,-.22+.16*p.charge)
  const k=p.charge
  arrow.position.z=.012+.276*k;arrow.visible=p.shotCD<.26
  let pin=V(.026,.069,.243+arrow.position.z)
  string(pin)
  right.position.copy(pin).add(V(.045,-.026,.017));right.visible=arrow.visible
  right.scale.setScalar(.832-.253*k)
  right.rotation.set(.139,.594,.179)
 }else if(type==='spear'){
  g.position.set(.219+stride,-.15+wave+.1*p.charge,-.542+.132*p.charge)
  g.rotation.set(.124,.134,.139)
 }else if(type==='fists'){
  g.position.set(stride,-.245+wave,-.405)
  for(let [i,h] of [left,right].entries()){
   let k=(p.side===i)?sin(clamp(p.shotCD/.46)*PI):0
   const sign=i?1:-1
   h.position.set(sign*(.204-k*.159),k*.194+.015*sin(t*3+i*PI)+.033,-.356*k)
   h.rotation.set(.222+.429*k,-.379*sign+.21*sign*k,sign*(.21-.421*k))
  }
 }
}
export function soldier(name,foe=false,opt={}){
 return outfit(name,foe,longGun,opt)
}
export function walk(root,time,amount=1,opts={}){
 const {body,legs,arms,civil,field}=root.userData,v=sin(time)*amount
 if(field)return fieldPose(root,time,amount,opts)
 legs[0].rotation.x=v*.41;legs[1].rotation.x=-v*.41
 body.position.y=1.07+Math.abs(v)*.05;body.rotation.z=.026*v;body.rotation.y=.078*v
}
// Articulated hunter. The head, targeting module, face and limbs can move independently.
export function hunter(masked,lightMap){
 const root=group(),body=group(root,0,1.07,0),head=group(body,0,.888,.078),legs=[],arms=[]
 const alloy=mat(0x697471,{metalness:.44,roughness:.4}),plate=mat(0x444c48,{metalness:.47,roughness:.54}),hide=mat(0x957752)
 hide.userData.fiber=5;plate.userData.fiber=alloy.userData.fiber=6
 const mouth=0x43181a,bone=0xd8c59c,coil=0x171716
 const hair=group(head),rnd=seed(337)
 trapper(body,hide,alloy,plate)
 if(masked)ell(head,0x635039,0,.032,-.008,.221,.243,.24,20)
 for(let i=0;i<32;i++){
  let angle=(i/31-.5)*3.93,s=sin(angle),c=cos(angle),f=.48+rnd()*.28
  let a=V(s*.198,.087+rnd()*.04,-c*.202),b=V(s*.289,-.136,-c*.291),d=V(s*(.32+rnd()*.09),-f,-.162-c*.3)
  rope(hair,coil,[a,b,d],.029,7);stick(hair,coil,d,d.clone().add(V(.016*s,-.093,-.007)),.029,.003)
  let p=b.clone().lerp(d,rnd()*.76)
  stick(hair,i%3?alloy:brass,p,p.clone().lerp(d,.12),.029,.028)
 }
 stitch(hair)
 const faceRig=hunterHead(head,masked)
 for(let s of [-1,1]){
  let leg=group(root,.158*s,1.08,0)
  legs.push(leg)
  lowerLimb(leg,s,hide,plate,alloy)
  stitch(leg)
 }
 head.removeFromParent();stitch(body);body.add(head)
 const joints=hunterLimbs(body,alloy,plate,hide)
 const cannon=shoulderRig(body,plate,alloy)
 root.userData={body,head,legs,masked,cannon,...faceRig,...joints}
 return root
}
export function setCloak(root,on){
 root.traverse(o=>{
  if(!o.isMesh)return
  if(!o.userData.original)o.userData.original=o.material
  if(!o.userData.shimmer&&on){
   let m=o.userData.shimmer=new T.MeshPhongMaterial({color:0x8aa797,transparent:true,opacity:.38,specular:0x91d6ea,shininess:39,depthWrite:true,blending:T.NormalBlending})
   m.onBeforeCompile=s=>{s.uniforms.clock={value:0};m.userData.clock=s.uniforms.clock
    s.fragmentShader='uniform float clock;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float rim = pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
    float line = smoothstep(.65,1.,sin(gl_FragCoord.y*.19 + clock*7. + sin(gl_FragCoord.x*.072 + clock*2.)*3.));
    diffuseColor.a *= .618+rim*1.81+line*.795;
    outgoingLight = vec3(.042,.13,.122)+vec3(.172,.449,.627)*(line+rim);
    #include <opaque_fragment>`)}
  }
  o.material=on?o.userData.shimmer:o.userData.original
 })
}
