import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2,d2,animateLight} from './geom.js'
import {soldier,walk} from './actors.js'
import {dialogue} from './conversation.js'
import {hutShot} from './hut-scene.js'
import {lineup,listener,composePair,lowAngle} from './two-shot.js'
import {markHeat,heatShot} from './thermal.js'
const up=V(0,1,0)
const diff=(a,b)=>atan2(sin(a-b),cos(a-b))
const ease=x=>clamp(x)*clamp(x)*(3-2*clamp(x))
const focus=(a)=>a.userData.head.getWorldPosition(V())
function lineSafe(g,origin,goal){
 const w=g.w
 for(let k=1;k<=18;k++){
  const v=origin.clone().lerp(goal,k/18)
  if(v.y<w.floor(v.x,v.z)+.18)return false
  for(let block of w.solid){
   if(v.y<block.y||v.y>block.y+block.h)continue
   if((v.x-block.x)**2+(v.z-block.z)**2<(block.r+.131)**2)return false
  }
 }
 return true
}
export class FieldCamera{
 constructor(game){
  const w=game.w
  this.g=game;this.safe=(origin,end)=>lineSafe(game,origin,end)
  this.cam=new T.PerspectiveCamera(67,16/9,.025,136)
  this.heroes={}
  for(let name of game.zone==='pursuit'?['Mac','Dillon']:game.zone==='break'?['Dutch','Dillon']:['Dutch']){
   const hero=soldier(name,false,{zone:game.zone,weapon:game.gun.userData.type})
   hero.visible=false;hero.traverse(o=>o.castShadow=false);w.scene.add(hero);this.heroes[name]=hero
  }
  this.hero=this.heroes[game.leadName]
  if(['bridge','wounded'].includes(game.zone)){
   this.patient=soldier('Poncho',false,{zone:game.zone,weapon:'none'})
   this.hero.add(this.patient)
   this.patient.traverse(o=>o.castShadow=false);this.patient.visible=false
  }
  markHeat(game,this.heroes)
  this.shade=mesh(w.scene,geo('shade',()=>new T.PlaneGeometry()),flat(0x020204,{map:w.m.footMap,transparent:true,opacity:.639,depthWrite:false}))
  this.shade.rotation.x=-PI/2;this.shade.scale.set(1.58,1.117,1)
  this.key=animateLight(w.scene,0xffd6ba,0,V(),3.84)
  this.rim=animateLight(w.scene,0xaaccff,0,V(),3.47)
  this.saved=[]
  if(game.zone==='duel'){
   this.stone=mesh(this.hero.userData.body,geo('striking-rock',()=>new T.DodecahedronGeometry(.182,1)),w.m.cliff)
   this.stone.castShadow=false;this.stone.visible=false
  }
 }
 reset(){
  if(this.movingMouth){
   this.movingMouth.userData.fit?.(0,this.g.t)
   this.movingMouth=null
  }
  this.speakingName=''
  this.afterHut?.()
  this.infrared=false;this.redView=false
  if(this.stone)this.stone.visible=false
  if(this.showHunter){this.g.w.hunter.visible=true;this.showHunter=false}
  if(this.g.w.thermalHand)this.g.w.thermalHand.visible=false
  for(let [obj,yaw,head] of this.saved){obj.rotation.y=yaw;obj.userData.head.rotation.copy(head)}
  this.saved=[];this.hero.visible=this.shade.visible=false;this.key.intensity=this.rim.intensity=0
 }
 update(){
  this.reset()
  const g=this.g,p=g.p,w=g.w,a=this.hero=this.heroes[g.leadName],cam=this.cam
  cam.aspect=g.cam.aspect
  cam.fov=g.cam.fov;cam.position.copy(g.cam.position);cam.quaternion.copy(g.cam.quaternion)
  const raise=!g.talking&&g.active.tag==='question'&&g.opt.cinema&&g.keys.has('KeyQ')&&g.progress>.059
  const enabled=g.talking&&g.opt.cinema&&!g.freeTalk,view=!enabled&&!raise&&g.opt.third&&p.zoom<.335&&!g.swim&&p.rope<.05
  this.mode='first'
  if(enabled||view||raise){
   a.position.set(p.x,p.y,p.z);a.rotation.y=PI-p.yaw
   const type=g.gun.userData.type==='binos'?'rifle':g.gun.userData.type
   if(a.userData.weapon!==type)a.userData.equip(type)
   let stone=null
   if(this.stone&&g.active.tag==='question'&&!g.talking){
    let u=ease(g.progress*2.14),drop=ease((g.progress-.61)*2.61)
    stone=V(.073,.098+.927*u-.88*drop,.438-.23*u+.234*drop)
    this.stone.position.copy(stone);this.stone.visible=!!g.progress;this.stone.rotation.x=.734+.793*drop
    if(raise){const dest=g.aimAt();a.rotation.y=atan2(dest.x-p.x,dest.z-p.z)}
   }
   walk(a,p.stride*1.46,g.talking?0:p.moving,{time:g.t,stone,rest:type==='fists'&&g.active.tag!=='duel'&&!stone,aim:g.canFire?.98:.15,crouch:p.crouch,running:g.talking?0:p.running,pitch:g.talking?0:p.pitch,charge:p.charge,side:p.side,shotCD:p.shotCD,shot:p.recoil,carry:g.carry})
   if(this.patient){
    const b=this.patient;b.visible=g.carry&&!g.talking
    if(b.visible){
     b.position.set(-.512,.012,-.137)
     b.rotation.set(.213,.081,-.2)
     walk(b,p.stride*1.46,.51*p.moving,{time:g.t,crouch:.36,hand:V(.663,.608,-.074),wrist:1})
     b.userData.head.rotation.x=.389
    }
   }
   a.visible=true;a.updateMatrixWorld(true)
   this.shade.visible=p.jump<.05;this.shade.position.set(p.x,w.floor(p.x,p.z)+.031,p.z)
   if(raise){
    const h=focus(a),face=V(0,0,1).transformDirection(a.matrixWorld),side=V(face.z,0,-face.x)
    for(let s of [1,-1,.68,-.68,0]){
     cam.position.copy(h).addScaledVector(face,1.31).addScaledVector(side,s*(.82-.316*g.progress)).add(V(0,-.488,.009))
     if(this.safe(h,cam.position))break
    }
    cam.lookAt(h.clone().add(V(0,-.169,.003)));cam.fov=52.1-6*g.progress
    this.mode='detail';this.key.position.copy(cam.position).add(V(-.244,.36,0));this.key.intensity=.896
   }else if(view){
    let pivot=g.cam.position.clone().add(V(0,-.111,0)),fwd=g.cam.getWorldDirection(V()),side=V(cos(p.yaw),0,sin(p.yaw))
    let offset=V().addScaledVector(fwd,-2.68).addScaledVector(side,.547).add(V(0,.286,0))
    const aim=g.aimAt(),dist=clamp(aim.distanceTo(pivot),2.27,32)
    const target=g.cam.position.clone().addScaledVector(fwd,dist)
    let pt=pivot.clone()
    for(let j=1;j<=22;j++){
     let q=pivot.clone().addScaledVector(offset,j/22)
     q.y=max(q.y,w.floor(q.x,q.z)+.36)
     if(!lineSafe(g,pt,q))break
     pt.copy(q)
    }
    if(pivot.distanceTo(pt)<.712){
     a.visible=false;this.shade.visible=false
    }else{
     this.mode='shoulder';cam.position.copy(pt);cam.lookAt(target);cam.fov=61.1+p.running*5
    }
   }else if(!heatShot(this))this.shot()
  }
  if(!g.talking&&g.opt.cinema&&w.sequence&&g.keys.has('KeyQ')){
   const {eye,target,fov}=w.sequence
   this.mode='detail';a.visible=this.shade.visible=false
   cam.position.copy(eye);cam.lookAt(target);cam.fov=fov
   this.key.position.copy(eye).lerp(target,.31);this.key.intensity=min(w.night?1.71:.54,eye.distanceToSquared(target)*.387)
  }
  if(!g.talking&&g.active.kind==='trace'){
   heatShot(this);this.mode='thermal';this.shade.visible=false
  }
  if(!g.talking&&g.keys.has('KeyH'))this.infrared=true
  if(!g.talking&&g.opt.cinema&&g.keys.has('KeyQ')&&g.zone==='duel'&&['helmet','face','device'].includes(g.active.tag)&&w.hunter?.visible)this.inspect()
  if(g.talking){
   // This also covers free look and short detail inserts. Never give a line
   // to the nearest visible face if the named speaker is out of shot.
   const q=dialogue(g.active,g.voiceTime)
   const person=q.speaking
   let actor=person===g.leadName?a:w.actors.find(e=>!e.foe&&e.obj.visible&&e.name===person)?.obj
   if(!actor)actor=w.passengers?.find(o=>o.userData.name===person)
   if(actor?.visible&&actor.userData.fit&&actor.userData.name===person){
    actor.userData.fit(q.jaw,g.t)
    this.movingMouth=actor
    this.speakingName=person
   }
   if(person==='Hunter'&&g.active.tag==='question')this.speakingName=person
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  return cam
 }
 inspect(){
  const {g,cam,hero}=this,tag=g.active.tag,u=clamp(g.progress),w=g.w,h=w.hunter
  const target=g.aimAt(),front=V(0,0,1).transformDirection(h.matrixWorld),right=V(front.z,0,-front.x).normalize()
  let pos,fov
  if(tag==='device'){
   pos=target.clone().add(V(-.051+.113*u,.556-.082*u,.147));fov=38
   target.y-=.01
  }else{
   let face=tag==='face'
   pos=target.clone().addScaledVector(front,face?1.218-u*.104:1.972-.364*u)
   pos.addScaledVector(right,face?.36*u-.142:-.638+u*.967)
   pos.y-=face?.044:.204+.068*sin(u*PI);target.y-=face?.056:.176
   fov=face?39:45.6
  }
  if(g.progress<.052)return
  this.mode='detail';hero.visible=false;this.shade.visible=false
  cam.position.copy(pos);cam.lookAt(target);cam.fov=fov
  this.key.position.copy(target).lerp(pos,.728).add(V(-.47,.43,-.109));this.key.intensity=tag==='device'?.119:1.34
  this.rim.position.copy(target).add(V(.613,.451,-.29));this.rim.intensity=1.96
 }
 shot(){
  const g=this.g,{w,active:s,p,voiceTime:t}=g,cam=this.cam,hero=this.hero
  const q=dialogue(s,t)
  // Let the insert establish the action, then cut back for the spoken beat.
  const reverse=[79,89,113,114,115,117,120,122,140,205,230,255,282,284,326,327,330,342,450,453,454].includes(q.j)
  const turn=s.turns[q.index]
  const portrait=reverse&&t>=turn[0]-.084&&t<turn[1]+.167
  if(w.sequence&&!portrait){
   const {eye,target,fov}=w.sequence
   this.mode='dialogue';hero.visible=false;this.shade.visible=false
   cam.position.copy(eye);cam.lookAt(target);cam.fov=fov
   this.key.position.copy(eye).lerp(target,.35).add(V(.301,.171,.16));this.key.intensity=w.night?.68:.29
   return
  }
  if(hutShot(this))return
  const cast=w.actors.filter(x=>x.obj.visible&&!x.foe&&(abs(x.obj.rotation.z)<.9||x.name==='Poncho'&&g.zone==='wounded'))
  const find=name=>cast.find(x=>x.name===name)?.obj
  let who=q.speaker===g.leadName?hero:q.speaker==='Hunter'&&w.hunter?.visible?w.hunter:find(q.speaker)
  const focusActor=find(s.actor)
  let partner=who===hero?focusActor||cast.filter(x=>x.slot!==undefined).sort((a,b)=>d2(p,a.obj.position)-d2(p,b.obj.position))[0]?.obj:hero
  if(!who&&s.tag==='question')who=w.hunter
  if(!who){
   // Radio, echoes or an off-screen voice. Keep a contextual view.
   this.mode='dialogue';hero.visible=false;this.shade.visible=false
   const at=g.aimAt()
   if(q.speaker==='Radio'&&g.zone==='ridge')at.set(3.376,1.375,.213)
   const target=at.clone().sub(cam.position)
   if(target.length()>.18)cam.lookAt(at)
   cam.fov=56+2.4*sin(.51*t)
   return
  }
  if(who===partner)partner=who===hero?cast[0]?.obj:hero
  partner=listener(g,who,hero,cast,s)||partner
  if(s.tag==='question'){who=hero;partner=w.hunter}
  if(who!==w.hunter){
   if(g.zone==='wounded'&&who===w.poncho?.obj){
    const target=focus(who)
    this.mode='dialogue';hero.visible=false;this.shade.visible=false
    cam.position.copy(target).add(V(.51+.103*sin(.46*t),.994,.636))
    cam.lookAt(target);cam.fov=36
    this.key.position.copy(cam.position);this.key.intensity=.437
    return
   }
   lineup(this,who,partner,q,true)
   if(partner&&who!==partner&&partner!==w.hunter)lineup(this,partner,who,q)
  }
  this.mode='dialogue'
  if(lowAngle(this,q)||composePair(this,who,partner,cast,q))return
  const start=focus(who),face=V(0,0,1).transformDirection(who.matrixWorld);face.y=0;face.normalize()
  const side=V(face.z,0,-face.x),slide=sin(t*.57+.28*s.time),sign=who===hero?-1:1
  const wide=t<1.017&&s.b-s.a>5.84&&s.tag!=='face'
  const center=start.clone().add(V(0,wide?-.169:-.078,0)).addScaledVector(side,sign*(wide?.141:.074)+.046*slide)
  const target=who===w.hunter&&g.crushed?start.clone().add(V(0,.028,0)):center
  const distance=wide?2.274:1.079+.091*slide
  let pos
  for(let yaw of [sign*.359,sign*-.362,sign*.786,sign*-.789,0]){
   let direction=face.clone().applyAxisAngle(up,yaw+.146*slide)
   let c=start.clone().addScaledVector(direction,distance).add(V(0,.077+.055*slide,0))
   if(who===w.hunter&&g.crushed)c=target.clone().add(V(-.36,1.132,.556))
   if(!(who===w.hunter&&g.crushed)&&!lineSafe(g,start,c))continue
   if(cast.some(x=>x.obj!==who&&d2(c,x.obj.position)<.386))continue
   pos=c;break
  }
  if(!pos)pos=start.clone().addScaledVector(face,.731).add(V(0,.051,0)).addScaledVector(side,.141)
  if(hero!==who&&d2(pos,p)<.73)hero.visible=false
  cam.position.copy(pos);cam.lookAt(target)
  cam.fov=wide?38:who===w.hunter?45:36.1-2.8*slide
  this.key.position.copy(pos).lerp(target,.387).add(V(.291,.337,-.181))
  this.rim.position.copy(start).addScaledVector(face,-.625).add(V(.39,.434,.21))
  this.key.intensity=w.night?.641:.312;this.rim.intensity=w.night?.784:.524
 }
}
