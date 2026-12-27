import * as T from 'three'
import {V,group,cyl,box,ell,mesh,mat,flat,geo,stick,rope,glow,animateLight,TAU,PI,clamp,mix,cos,sin,atan2,max,min} from './geom.js'
import {tube} from './field-gear.js'
import {stitch} from './patrol.js'
import {walk} from './actors.js'
import {sound} from './sound.js'
const ease=v=>clamp(v)*clamp(v)*(3-2*clamp(v))
const rest=V(0,1,0)
const earth=0x6e5739,iron=0x292d28,pine=0x95754a
const ground=(w,x,z,y)=>V(x,w.floor(x,z)+y,z)
const shot=(w,eye,target,fov)=>w.sequence={eye,target,fov}
export function rocketRun(w,add,fire){
 const {scene,lightMap}=w,at=(x,z,y=0)=>ground(w,x,z,y)
 const pos=at(-.91,7.084,.041),stash=group(scene,...pos.toArray())
 box(stash,0x544a34,0,.225,0,1.29,.45,.601)
 for(let s of [-1,1]){
  box(stash,0x232521,s*.46,.235,0,.046,.465,.615)
  box(stash,pine,0,.439,s*.303,1.263,.049,.026)
  box(stash,0x302f29,0,.25,s*.31,.184,.087,.037)
 }
 for(let j=0;j<7;j++)box(stash,0xa5a183,-.105+j*.034,.387,.305,.022,.051-.03*(j%2),.006)
 stitch(stash)
 const obj=w.spareTube=group(stash,-.126,.554,0);obj.rotation.set(.412,PI*.48,0)
 tube(obj);stitch(obj)
 const target=at(-9.81,-8.732,2.078)
 const flash=glow(scene,lightMap,0xffb648,...target.toArray(),10,.94)
 const bolt=group(scene)
 stick(bolt,0x544a34,V(),V(0,0,.329),.062,.042)
 stick(bolt,0x262c24,V(0,0,.329),V(0,0,.461),.047,.001)
 glow(bolt,lightMap,0xffbc4c,0,0,-.107,1.465,.933)
 const smoke=[]
 for(let j=0;j<19;j++){
  const o=new T.Sprite(new T.SpriteMaterial({map:w.m.smoke,color:0xb6aca0,transparent:true,depthWrite:false}))
  o.material.rotation=w.random()*TAU;scene.add(o);smoke.push(o)
 }
 const parts=Array.from({length:26},(_,i)=>{
  const o=box(scene,i%3===0?0x404339:i%2?earth:pine,0,0,0,.068,.104,.25+.88*w.random())
  return {o,x:w.rand(1.7,7.7),y:w.rand(1.6,7.26),z:w.rand(-.66,5.74)}
 })
 w.flankers=[[-6.847,2.946],[-8.831,-1.06]].map(([x,z])=>{
  const e=add('Guard',x,z,0,true)
  e.hp=0;e.obj.visible=e.sh.visible=false;e.fell=-8
  w.foes.push(e);return e
 })
 w.playback.push(g=>{
  const a=g.active,d=g.impactTime===undefined?-999:g.t-g.impactTime
  obj.visible=g.stage<=6
  if(a.tag==='launcher'&&g.keys.has('KeyQ')&&g.progress>.03){
   const v=obj.getWorldPosition(V())
   shot(w,v.clone().add(V(.812-.436*g.progress,.623,.82)),v,46)
  }
  bolt.visible=d<0&&d>=-.447
  if(bolt.visible){
   const f=clamp(1+d/.447)
   bolt.position.copy(g.launchOrigin).lerp(target,f);bolt.position.y+=.391*sin(f*PI)
   bolt.lookAt(target)
  }
  for(let j=0;j<smoke.length;j++){
   const f=(j+1)/20,t=d+.447*(1-f),o=smoke[j]
   o.visible=t>=0&&t<1.32
   if(!o.visible)continue
   o.position.copy(g.launchOrigin).lerp(target,f);o.position.y+=.391*sin(f*PI)+.706*t
   o.scale.setScalar(.21+.89*t);o.material.opacity=.63*(1-t/1.32)
  }
  flash.visible=d>=0&&d<.824
  if(d>=0&&!w.burning){
   w.burning=true
   fire(w,-9.378,w.floor(-9.8,-8)+.127,-7.646,2.45)
   if(d<.35){sound('blast',-.62,.866);g.burst(target,0xffa347,37,1.78)}
  }
  if(flash.visible){flash.material.opacity=.956*clamp(1-d/.79);flash.scale.setScalar(5.683+8.71*ease(d*4.15))}
  for(let {o,x,y,z} of parts){
   o.visible=d>=0&&d<1.78
   if(!o.visible)continue
   o.position.copy(target).add(V(x*d,d*(y-6*d),z*d))
   o.rotation.set(.87*y*d,x*d,z*d)
  }
  if(g.talking&&a.tag==='advance'){
   const f=ease(g.voiceTime*.694)
   for(let [j,e] of w.flankers.entries()){
    e.obj.visible=e.sh.visible=true
    e.obj.position.copy(e.base);e.obj.position.x-=1.71*(1-f)
    e.obj.position.y=w.floor(e.obj.position.x,e.obj.position.z)
    e.obj.rotation.set(0,atan2(g.p.x-e.obj.position.x,g.p.z-e.obj.position.z),0)
    walk(e.obj,g.t*9,.833*(1-f),{time:g.t,aim:.785,running:.6*(1-f)})
    e.sh.position.copy(e.obj.position).y+=.034
   }
   const v=w.flankers[0].obj.position.clone().add(V(0,1.156,0))
   shot(w,at(-4.327-.21*g.voiceTime,4.061,1.479),v.add(V(0,.126,-.491+.158*g.voiceTime)),38.1)
  }
 })
}
function scorpion(p){
 const o=group(p),tail=group(o,0,.008,-.025),dark=0x623715,shell=0xac6c29,amber=0xd08b36
 for(let j=0;j<6;j++)ell(o,j%2?shell:amber,0,.009,-.021+.009*j,.014+.003*sin(j*.523),.008,.008,9)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   const a=V(.01*s,.008,-.014+.009*j),k=V(s*(.038+.004*sin(j)),.013,a.z+.013*(j-1.51))
   stick(o,shell,a,k,.0034,.0025,6)
   stick(o,amber,k,V(k.x*1.29,-.003,k.z+.011*(j-1.5)),.0028,.0008,6)
  }
  stick(o,shell,V(s*.009,.008,.015),V(s*.028,.009,.031),.004)
  ell(o,amber,s*.029,.011,.04,.007,.006,.012,10)
  for(let i of [-1,1])stick(o,dark,V(s*.029,.011,.043),V(s*.029+i*.004,.013,.062),.004,.0006)
  ell(o,0x19150e,s*.004,.015,.025,.002,.003,.002)
 }
 const rings=[V(),V(0,.006,-.016),V(0,.019,-.028),V(0,.034,-.027),V(0,.046,-.018),V(0,.049,-.005),V(0,.043,.002)]
 for(let i=1;i<rings.length;i++){
  let a=rings[i-1],b=rings[i];stick(tail,amber,a,b,.0064,.0047,8)
  ell(tail,shell,...a.toArray(),.007,.007,.007,9)
 }
 stick(tail,dark,rings.at(-1),V(.002,.033,.006),.004,.00019)
 tail.removeFromParent();stitch(o);stitch(tail);o.add(tail)
 return {o,tail}
}
export function collar(w,place){
 const {scene,crew}=w,d=crew.find(a=>a.name==='Dillon'),mac=crew.find(a=>a.name==='Mac'),anna=crew.find(a=>a.name==='Anna')
 const knife=group(scene)
 box(knife,0xb2b4a4,0,0,0,.031,.005,.222)
 stick(knife,0xacb29e,V(0,.001,.106),V(.003,0,.168),.014,.0008,12)
 box(knife,iron,0,.003,-.113,.085,.018,.017)
 stick(knife,0x473225,V(0,0,-.11),V(0,0,-.267),.021)
 for(let j=0;j<8;j++)stick(knife,iron,V(0,0,-.124-j*.017),V(0,0,-.13-j*.017),.022)
 stitch(knife)
 const bug=scorpion(scene)
 const at=(x,z,y=0)=>ground(w,x,z,y)
 w.playback.push(g=>{
  const a=g.active,turn=a.tag==='leech',inspect=a.tag==='stinger',u=g.voiceTime||0
  knife.visible=inspect;bug.o.visible=inspect||turn&&g.talking
  if(a.tag==='Anna'||a.tag==='escort'){
   const f=a.tag==='escort'?1:g.talking?ease((u-10.681)/2.23):0
   place(w,anna,6-.25*f,-7+.111*f,-1.894)
   place(w,d,5.013,-7.4,1.117)
   walk(anna.obj,g.t*2,0,{time:g.t,crouch:.91*(1-f)})
   if(g.talking&&a.tag==='Anna'&&u>9.4&&u<12.2)shot(w,at(5.871,-5.113,1.482),at(5.527,-7.08,1.122+.162*f),44)
   return
  }
  if(!turn&&!inspect)return
  const f=inspect?1:g.talking?ease((u-1.39)*.734):0
  place(w,d,3,6,PI-.393-2.204*f)
  place(w,mac,2.326,5.258,.618)
  walk(d.obj,g.t,0,{time:g.t})
  walk(mac.obj,g.t+1,0,{time:g.t+.222,aim:0})
  const v=d.obj.userData.body.localToWorld(V(-.158,.576,-.091))
  const head=d.obj.userData.head.getWorldPosition(V())
  const k=inspect?g.talking?1:ease((g.progress-.203)*1.344):0
  const tip=v.clone().lerp(head.clone().add(V(.104,-.097,.411)),k)
  tip.y+=.093*sin(k*PI)
  bug.o.position.copy(tip);bug.o.rotation.y=1.042;bug.o.rotation.x=.06*cos(g.t*4.197)
  bug.tail.rotation.z=.18*sin(g.t*3.63);bug.tail.rotation.x=.39*sin(g.t*6.53)
  knife.position.copy(tip).add(V(-.056,-.009,-.056-.207*(1-ease(g.progress*4.42))))
  knife.rotation.set(-.043,1.111,.014)
  if(inspect){
   w.aim={a,pt:tip}
   if(!g.talking&&g.keys.has('KeyQ')&&g.progress>.066||g.talking&&u<1.8){
    const eye=tip.clone().add(V(.21+.21*k,.092+.051*k,.226+.317*k))
    shot(w,eye,tip.clone().lerp(head,.295*k),35+3.1*k)
   }
  }
 })
}
// Split the screen of palms into two hinged sprays. Only their stems are collidable scenery.
export function partLeaves(w,place){
 const {scene}=w,at=(x,z,y=0)=>ground(w,x,z,y)
 const q=at(-2.68,-9.023,0),target=q.clone().add(V(0,1.219,0))
 const poncho=w.crew.find(a=>a.name==='Poncho')
 const sprays=[-1,1].map(s=>{
  let g=group(scene,q.x+.461*s,q.y,q.z)
  for(let j=0;j<5;j++){
   let f=group(g);f.rotation.set(-.439+.151*j,.244*(j-2),s*(.073+(j-2)*.136))
   const length=1.634+.391*w.random()
   const curve=u=>V(-s*(.451*u+.101*sin(u*PI)),length*u,-.292*u*u)
   rope(f,0x456232,[curve(0),curve(.41),curve(.79),curve(1)],.012)
   for(let d of [-1,1])for(let k=1;k<14;k++){
    let u=.21+.054*k,p=curve(u),v=curve(u+.035),end=p.clone().add(V(d*.312*sin(u*PI),.232,-.081))
    const geom=new T.BufferGeometry().setFromPoints([p,end,v])
    geom.computeVertexNormals();mesh(f,geom,k%3===0?0x485f25:k%3===1?0x2f4f18:0x657332)
   }
  }
  stitch(g);return g
 })
 const scatter=group(scene)
 for(let i=0;i<34;i++){
  const x=q.x+sin(2.139*i)*.52,z=q.z-.49+.51*cos(1.247*i)
  const a=ell(scatter,i%3===2?0x341d11:0x481809,x,w.floor(x,z)+.014,z,.009+.023*w.random(),.007,.016+.024*w.random())
  a.rotation.y=3*w.random()
 }
 stitch(scatter)
 const helmet=group(scene,...at(q.x-.047,q.z-.519,.042).toArray())
 ell(helmet,0x444732,0,.023,0,.152,.084,.142)
 ell(helmet,0x46483a,0,.041,.115,.131,.015,.087)
 const rim=mesh(helmet,geo('eyewear',()=>new T.TorusGeometry(.031,.004,7,16)),iron,.142,.029,.114)
 rim.rotation.x=-1.313
 let r=rim.clone();helmet.add(r);r.position.x+=.071
 stick(helmet,iron,V(.166,.029,.114),V(.191,.028,.114),.003)
 stick(helmet,iron,V(.115,.03,.111),V(.115,.016,.002),.003)
 stitch(helmet)
 w.playback.push(g=>{
  const a=g.active,search=a.tag==='fronds',u=g.voiceTime||0
  const f=g.stage>5||search&&g.talking?1:search?ease(g.progress):0
  for(let [j,h] of sprays.entries())h.rotation.z=(j?-1:1)*(.97*f+.023*sin(g.t+j))
  if(!search){
   if(poncho.obj.userData.weapon==='none')poncho.obj.userData.equip('rifle')
   return
  }
  place(w,poncho,q.x-1.012,q.z+.274,1.58)
  poncho.obj.userData.equip('none')
  walk(poncho.obj,g.t,0,{time:g.t,crouch:.42,signal:true})
  if(g.talking&&u<2.51||!g.talking&&g.keys.has('KeyQ')&&g.progress>.063){
   const eye=target.clone().add(V(.188-.34*f,.343,1.357-.477*f))
   const end=helmet.position.clone().add(V(.095,.055,.072))
   shot(w,eye,target.clone().lerp(end,f),53-19*f)
  }
 })
}
