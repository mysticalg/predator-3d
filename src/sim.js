import * as T from 'three'
import {V,C,group,flat,mesh,cyl,stick,box,ell,glow,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2,d2,animateLight,dispose} from './geom.js'
import {scenes} from './script.js'
import {createForest} from './forest.js'
import {populate,fire} from './props.js'
import {walk,weapon,poseWeapon} from './actors.js'
import {sound} from './sound.js'
import {moveHunter} from './hunter-rig.js'
import {stageMotion} from './staging.js'
import {dialogue} from './conversation.js'
const up=V(0,1,0),diff=(a,b)=>atan2(sin(a-b),cos(a-b)),int=(n)=>Math.round(n*10)/10
const stickTo=(o,a,b)=>{let d=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(up,d.clone().normalize());o.scale.y=d.length()}
const aimPath=(p,v)=>{
 let dx=v.x-p.x,dz=v.z-p.z,dy=v.y-p.y
 return {yaw:atan2(dx,-dz),pitch:atan2(dy,hypot(dx,dz))}
}
export class Game{
 constructor(index,options){
  this.idx=index;this.opt=options;this.def=options.level||scenes[index];this.zone=this.def.zone
  this.w=populate(createForest(this.def,this.def.original??index))
  this.rand=seed(389+index)
  let w=this.w
  this.cam=new T.PerspectiveCamera(64,16/9,.028,136);w.scene.add(this.cam)
  this.hands=new T.Scene();this.first=new T.PerspectiveCamera(64,16/9,.01,6);this.hands.add(this.first)
  this.hands.add(new T.HemisphereLight(w.night?0x9cb6ee:0xf5fbff,0xb7a482,1.93))
  let rim=new T.DirectionalLight(0xffeed2,2.34);rim.position.set(-3,4,-1);this.hands.add(rim)
  this.gun=weapon(this.def.gun);this.first.add(this.gun)
  this.flash=glow(this.gun,w.m.lightMap,0xffbd53,0,0,-.666,.72,.95);this.flash.visible=false
  this.muzzlelight=animateLight(this.gun,0xffa44a,0,V(0,0,-.588),2)
  this.t=0;this.stage=-1;this.result=null;this.note='';this.noteTime=0;this.keys=new Set()
  this.p={x:0,y:0,z:17,yaw:0,pitch:-.063,vY:0,jump:0,rope:this.zone==='wreck'?10.88:0,health:100,ammo:30,reload:0,shotCD:0,recoil:0,side:0,damage:0,zoom:0,charge:0,moving:0,stride:0,crouch:0,running:0}
  this.stepSound=0;this.strike=0;this.proj=[];this.motes=[];this.cross=0;this.danger=0;this.exposure=0
  this.timers={bird:2.5,click:4,rotor:0,buzz:1.42,injured:-10}
  this.requestNext=0;this.swim=false;this.carry=false;this.hit=0
  this.assist=()=>!!this.opt.assist
  this.next();this.move(0);this.camera(0);this.people(0);this.events(0)
 }
 get active(){return this.def.steps[this.stage]}
 get hero(){return this.p}
 get leadName(){return this.zone==='pursuit'?(this.stage<5?'Mac':'Dillon'):this.zone==='break'&&this.stage>0?'Dillon':'Dutch'}
 get foes(){return this.w.foes.filter(o=>o.hp>0)}
 get phase(){return this.active?.base??(this.opt.level?-1:this.stage)}
 get canFire(){if(this.talking)return false;let k=this.active?.kind;return !this.finished&&(['fight','aim','duel'].includes(k)||this.zone==='volley'&&k==='go'&&this.stage===0)}
 release(){this.keys.clear();this.down=false;this.rmb=false;this.p.charge=0}
 input(code,down){
  if(down)this.keys.add(code);else this.keys.delete(code)
  if(!down||this.finished||this.result||this.talking)return
  let p=this.p,k=this.active.kind
  if(code==='KeyR')this.reload()
  if(code==='Space'&&p.jump<=0&&p.rope===0){
   if(k==='jump'&&this.dist()<3.11){p.vY=5.5;this.leap=1;this.say('Over the edge',.8)}
   else if(!this.swim&&!this.carry){p.vY=4.61;sound('step',0,.5)}
  }
  if(code==='KeyE'&&['net','trap'].includes(k)&&!this.releaseAt){
   if(this.windowOpen){
    this.releaseAt=this.t;this.say(k==='net'?'Caught in the net':'Counterweight released',1.6)
    sound('thud');if(k==='trap')this.p.yaw=aimPath(this.cam.position,this.w.hunter.position).yaw
   }else this.say(k==='trap'?'Wait until it passes the spikes':'Wait for the shimmer to reach the net',1.05)
  }
 }
 say(str,dur=2.18){this.note=str;this.noteTime=dur}
 dist(){return this.active?d2(this.p,this.active):0}
 next(ack=false){
  let old=this.active
  if(!ack&&!this.restoring&&old?.lines?.length){
   if(this.talking)return
   this.talking=true;this.voiceTime=0;this.freeTalk=false;this.release();this.noteTime=0;this.p.recoil=0
   this.flash.visible=false;this.muzzlelight.intensity=0;this.hit=0
   this.w.lasers?.forEach(({beam,dot})=>beam.visible=dot.visible=false)
   this.lock=null
   return
  }
  this.talking=false;this.voiceTime=0;this.freeTalk=false
  if(this.stage>=0){
   if(!this.restoring)sound('confirm',0,.68)
   if(this.zone==='raid'&&old.tag==='launcher'){this.w.spareTube.visible=false;this.swap('launcher')}
   if(this.zone==='raid'&&old.tag==='roof'){
    this.swap('rifle')
    this.w.impactTime=this.restoring?this.t-4:this.t+.447
    this.w.launchOrigin=this.cam.position.clone().add(V(0,-.18,0))
   }
   if(this.zone==='raid'&&old.tag==='advance'){
    for(let e of this.w.flankers){
     e.hp=2;e.obj.visible=e.sh.visible=true;e.obj.position.copy(e.base);e.obj.rotation.x=0;e.fell=null
    }
   }
   if(this.zone==='raid'&&this.phase===1)this.w.pack.visible=true
   if(this.zone==='raid'&&this.phase===2){this.truckStart=this.t;this.say('Truck rolling',1.3)}
   if(this.zone==='ridge'&&this.phase>0&&this.phase<4)this.w.wires[this.phase-1].visible=true
   if(this.zone==='wounded'&&this.phase===0){this.carry=true;this.w.poncho.obj.visible=false;this.w.poncho.sh.visible=false}
   if(this.zone==='net'){
    if(this.phase===1)this.w.log.visible=true
    if(this.phase===2)this.w.net.visible=true
   }
   if(this.zone==='build'){
    if(this.phase===1)this.w.log.visible=true
    if(this.phase===2)this.w.spikes.visible=true
    if(this.phase===3){this.swap('bow');this.say('Bow ready')}
    if(this.phase===4)fire(this.w,4,this.w.floor(4,8)+1.47,8)
   }
   if(this.zone==='bow'&&this.phase===2){this.swap('spear');this.lock=null;this.nextPulse=null}
   if(this.zone==='bow'&&this.phase===3){sound('plasma',-.44,.56);this.burst(V(-6,2,-5),0x72bcff,17,1.52)}
   if(this.zone==='bow'&&this.phase===4){this.w.green.visible=true;this.w.hunter.visible=false;this.swap('none');this.lock=null;this.nextPulse=null}
   if(this.zone==='falls'&&this.phase===1){this.mud=true;this.say('Mud covers your skin',1.86)}
   if(this.zone==='run'&&this.phase===1){this.swap('none');this.say('Rifle destroyed. Run!',1.65)}
   if(this.zone==='run'&&this.phase===0)this.say('Anna is clear',1.09)
   if(this.zone==='volley'&&old.kind==='aim')this.w.brush[this.phase-1].visible=false
   if(this.zone==='duel'&&old.kind==='duel'&&!this.restoring)this.say('Break away. Reach the roots.',1.64)
  }
  if(old?.kind==='net'||old?.kind==='trap')this.releaseAt=0
  if(old?.kind==='duel'||old?.kind==='chase')this.lock=null
  this.stage++
  this.w.sequence=null;this.w.aim=null
  if(this.stage>=this.def.steps.length){
   this.stage=this.def.steps.length-1;this.finished=true;this.finishTime=this.t;this.release();return
  }
  this.progress=0;this.hits=0;this.stageStart=this.t;this.exposure=0;this.windowOpen=false
  if(this.active.kind==='fight')this.w.foes.forEach(e=>e.cd=1.47+this.rand()*2.3)
  if(this.active.kind==='race'&&this.stage===0)this.raceEnd=this.t+16.35
  if(this.active.kind==='duel'){this.attackAt=this.t+3.8;this.attackCue=0}
  if(this.active.kind==='hide'){this.p.yaw=2.86;this.p.pitch=.009;sound('hunter')}
 }
 swap(type){
  this.flash.removeFromParent();this.muzzlelight.removeFromParent()
  this.gun.removeFromParent();dispose(this.gun);this.gun=weapon(type);this.first.add(this.gun)
  this.gun.add(this.flash,this.muzzlelight);this.flash.visible=false;this.muzzlelight.intensity=0
  poseWeapon(this.gun,this.p,this.t)
 }
 hurt(n){
  let p=this.p
  if(this.finished||this.result||this.t-this.timers.injured<.386)return
  p.health=max(0,p.health-n*(this.opt.easy?.51:1));p.damage=1;this.timers.injured=this.t;sound('wound')
  if(p.health<=0)this.fail(this.zone==='duel'?'The hunter closed in. Dodge sideways as it winds up.':'You were hit. Keep moving and use cover.')
 }
 fail(reason){if(!this.result&&!this.finished){this.result={win:false,reason};this.release();sound('thud')}}
 aimAt(){
  let a=this.active,p=this.p,w=this.w
  if(w.aim?.a===a&&a.kind==='look')return w.aim.pt.clone()
  if(a.kind==='fight'){
   let list=this.foes.map(o=>{
    let pt=o.obj.position.clone().add(V(0,1.24,0)),ang=aimPath(this.cam.position,pt)
    let blocked=this.blocked(this.cam.position,pt)
    return {obj:o,pt,score:abs(diff(ang.yaw,p.yaw))+abs(ang.pitch-p.pitch)+.019*d2(p,pt)+(blocked?9:0)}
   }).sort((a,b)=>a.score-b.score)
   return list[0]?.pt||V(a.x,w.floor(a.x,a.z)+1.2,a.z)
  }
  if(w.hunter?.visible&&this.zone==='duel'){
   if(a.tag==='device')return w.hunter.userData.panel.getWorldPosition(V())
   if(['helmet','face','question'].includes(a.tag))return w.hunter.userData.head.getWorldPosition(V())
  }
  if(a.actor&&d2(p,a)<4.4){let obj=w.actors.find(e=>e.name===a.actor&&e.obj.visible);if(obj&&d2(a,obj.obj.position)<2.45)return obj.obj.position.clone().add(V(0,1.493,0))}
  if(['duel','net','trap','hide'].includes(a.kind)&&w.hunter?.visible)return w.hunter.position.clone().add(V(0,1.4,0))
  return V(a.x,w.floor(a.x,a.z)+(a.y??(a.kind==='use'?.67:1.16)),a.z)
 }
 blocked(a,b){
  let dx=b.x-a.x,dz=b.z-a.z,n=dx*dx+dz*dz
  if(n<.4)return false
  for(let o of this.w.solid){
   if(!o.block)continue
   let t=((o.x-a.x)*dx+(o.z-a.z)*dz)/n
   if(t<.02||t>.977)continue
   let y=mix(a.y,b.y,t)
   if(y<o.y-.18||y>o.y+o.h)continue
   if((a.x+dx*t-o.x)**2+(a.z+dz*t-o.z)**2<(o.r*.891)**2)return true
  }
  return false
 }
 point(dx,dy){
  let speed=.00213*this.opt.sensitivity*(1-this.p.zoom*.599)
  this.p.yaw+=dx*speed;this.p.pitch=clamp(this.p.pitch-dy*speed,-1.26,1.294)
 }
 reload(){
  let p=this.p
  if(this.gun.userData.type!=='rifle'||p.ammo===30||p.reload>0)return
  p.reload=1.6;sound('reload')
 }
 move(dt){
  let p=this.p,w=this.w,held=k=>this.keys.has(k),a=this.active
  if(held('ArrowLeft'))p.yaw-=1.7*dt
  if(held('ArrowRight'))p.yaw+=1.7*dt
  if(held('PageUp'))p.pitch+=dt
  if(held('PageDown'))p.pitch-=dt
  if(held('KeyQ')){
   let aim=aimPath(this.cam.position,this.aimAt())
   p.yaw+=clamp(diff(aim.yaw,p.yaw),-dt*4.66,dt*4.66)
   p.pitch+=clamp(aim.pitch-p.pitch,-dt*2.97,dt*2.97)
  }
  p.pitch=clamp(p.pitch,-1.28,1.28)
  let x=+held('KeyD')-held('KeyA'),z=+(held('KeyW')||held('ArrowUp'))-(held('KeyS')||held('ArrowDown'))
  let mag=hypot(x,z),crouch=held('KeyC')||held('ControlLeft'),run=!crouch&&(held('ShiftLeft')||held('ShiftRight'))
  if(p.rope>0||this.releaseAt||this.leap||a.kind==='trace')mag=0
  let spd=this.swim?2.91:this.carry?2.9:crouch?2.056:run?7.56:4.43
  p.crouch=mix(p.crouch,crouch?1:0,clamp(13*dt))
  p.moving=mix(p.moving,+!!mag,clamp(dt*15))
  p.running=mix(p.running,run&&mag?1:0,clamp(12*dt))
  p.zoom=mix(p.zoom,this.rmb||held('KeyZ')?1:0,clamp(16*dt))
  let ox=p.x,oz=p.z
  if(mag){
   let step=spd*dt/mag*(1-.42*p.zoom)
   p.x+=(x*cos(p.yaw)+z*sin(p.yaw))*step;p.z+=(x*sin(p.yaw)-z*cos(p.yaw))*step
  }
  if(this.leap){p.z-=6.94*dt;this.leap+=dt;if(this.leap>1.87){this.next();sound('swim');return}}
  p.x=clamp(p.x,-11.7,11.7);p.z=clamp(p.z,this.leap?-25:this.zone==='run'?-16.7:-19.5,19.5)
  if(p.rope<=0){
   for(let o of w.solid){
    let dx=p.x-o.x,dz=p.z-o.z,r=o.r+.304,s=dx*dx+dz*dz
    if(s>=r*r||o.y+o.h<w.floor(ox,oz)+p.jump-.03)continue
    let len=Math.sqrt(s)||.001;p.x=o.x+r*dx/len;p.z=o.z+r*dz/len
   }
  }
  if(this.zone==='camp'&&p.x>.571&&p.x<7.362&&abs(p.z+12)<.36){
   if(this.stage<4||abs(p.x-4)>.363)p.z=oz<-12?-12.361:-11.639
  }
  if(this.zone==='bridge'&&abs(p.z)<7.98&&abs(p.x)>1.02){this.fail('You slipped off the fallen tree. Line up with the centre before crossing.');return}
  p.vY-=14.1*dt;p.jump+=p.vY*dt;if(p.jump<0&&!this.leap){p.vY=0;p.jump=0}
  if(this.zone==='scout'&&a.kind==='look'&&p.z< -3.14)this.fail('You crossed the observation line. Stay behind the log.')
  if(this.zone==='run'&&p.z< -16&&!this.leap&&a.kind!=='jump')p.z=-15.82
  let walked=hypot(p.x-ox,p.z-oz)
  p.stride+=walked*1.738;this.stepSound+=walked
  if(this.stepSound>1.66&&p.jump<=0){this.stepSound=0;sound(this.swim?'swim':'step',.14*sin(p.stride),crouch?.39:.77)}
  this.swim=w.waterY>w.floor(p.x,p.z)+.279&&['falls','duel','valley'].includes(this.zone)
  p.y=w.floor(p.x,p.z)+p.jump+p.rope
  if(this.leap)p.y=w.floor(p.x,-16.6)+p.jump
 }
 camera(dt){
  let p=this.p,cam=this.cam,w=this.w
  const fov=64-p.zoom*(this.gun.userData.type==='binos'?42:26)+p.running*4.2
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  let shake=.023*p.damage+.032*p.recoil
  let eye=this.swim?max(w.waterY+.43,p.y+1.13):p.y+1.657-.674*p.crouch
  cam.position.set(p.x,eye+cos(p.stride*2)*p.moving*.027+sin(this.t*2)*.005,p.z)
  cam.rotation.order='YXZ';cam.rotation.set(p.pitch+p.recoil*.031,-p.yaw,sin(p.stride)*p.moving*.007+shake*sin(this.t*46),'YXZ')
  cam.updateMatrixWorld(true)
  poseWeapon(this.gun,p,this.t)
  this.flash.visible=p.recoil>.629&&['rifle','launcher'].includes(this.gun.userData.type)
  this.muzzlelight.intensity=this.flash.visible?2.35:0
 }
 crossDistance(v){
  let a=aimPath(this.cam.position,v)
  return hypot(diff(this.p.yaw,a.yaw)*cos(a.pitch),this.p.pitch-a.pitch)
 }
 tracer(a,b,color=0xffdc93,size=.013,life=.068){
  const line=stick(this.w.scene,flat(color,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),a,b,size,size*.5,4)
  this.motes.push({o:line,life,full:life})
 }
 burst(v,color=0xffc56a,n=11,power=1){
  for(let i=0;i<n;i++){
   const d=V(this.rand()-.5,this.rand()-.22,this.rand()-.5).multiplyScalar(6*power)
   let o=ell(this.w.scene,flat(color),...v.toArray(),.028*power,.028*power,.028*power,5)
   this.motes.push({o,d,life:.25+this.rand()*.27})
  }
 }
 fireShot(){
  const p=this.p,w=this.w,k=this.active.kind,type=this.gun.userData.type
  if(!this.canFire||p.reload>0||p.shotCD>0)return
  if(type==='rifle'&&p.ammo===0){this.reload();return}
  let bow=type==='bow'||type==='spear',hand=type==='fists'
  const rocket=type==='launcher'
  if(type!=='rifle'&&!rocket&&!bow&&!hand)return
  if(bow&&p.charge<.32){this.say('Hold to draw, then release',1.18);return}
  if(!hand&&!bow&&!rocket)p.ammo--
  p.shotCD=rocket?1.11:hand?.46:bow?.94:.124;p.recoil=rocket?1.61:hand?.197:bow?.38:1;p.side=1-p.side
  sound(rocket?'blast':hand?'thud':bow?'arrow':'shot',0,rocket?.51:hand?.77:.72)
  let origin=this.cam.position,dir=this.cam.getWorldDirection(V()),pt=origin.clone().addScaledVector(dir,41)
  if(k==='fight'){
   let candidate=null,md=1000
   for(let o of this.foes){
    let target=o.obj.position.clone().add(V(0,1.245,0)),a=aimPath(origin,target),dist=target.distanceTo(origin)
    let horizontal=abs(diff(p.yaw,a.yaw)),vertical=p.pitch-a.pitch
    if(horizontal<.39/dist+(this.assist()?.033:.005)&&vertical>-.99/dist-.013&&vertical<.648/dist+.014&&dist<md&&!this.blocked(origin,target)){
     candidate=o;md=dist;pt=target
    }
   }
   if(candidate){
    this.hit=.18;candidate.hp--;candidate.flash=.2;this.burst(pt,0xe4af82,5)
    if(candidate.hp<=0)candidate.fell=this.t
    if(!this.foes.length)this.next()
   }
  }else if(k==='aim'){
   let a=this.active,v=this.aimAt()
   if(this.crossDistance(v)<(.89/max(1,origin.distanceTo(v))+(this.assist()?.043:.011))){
    pt=v;this.hit=.18;this.hits++;this.progress=this.hits/a.hits
    if(!rocket)this.burst(pt,this.zone==='bow'?0xb9ff28:0xffd673)
    if(this.hits>=a.hits){

     if(bow){sound('blast',0,.68);this.burst(pt,0x99fd32,16,1.48)}
     this.next()
    }
   }
  }else if(k==='duel'){
   let target=w.hunter.position
   if(d2(p,target)<2.51&&this.crossDistance(this.aimAt())<.657){
    this.hit=.184;this.hits++;this.progress=this.hits/3;this.burst(this.aimAt(),0xc7ba8f,6)
    this.stagger=.34
    if(this.hits===3)this.next()
   }
  }
  if(!hand&&!(rocket&&this.hit)){
   let start=V(.152,-.144,-1.16).applyQuaternion(this.cam.quaternion).add(origin)
   this.tracer(start,pt,bow?0xffa34a:0xffe2b1,bow?.029:.009,bow?.15:.048)
  }
  if(p.ammo===0)this.reload()
 }
 weapons(dt){
  let p=this.p,held=this.keys.has('KeyX')||this.down
  this.hit=max(0,this.hit-dt);p.damage=max(0,p.damage-dt*1.72);p.recoil=max(0,p.recoil-dt*9.63)
  p.shotCD=max(0,p.shotCD-dt);this.stagger=max(0,(this.stagger||0)-dt)
  if(p.reload>0){p.reload=max(0,p.reload-dt);if(p.reload===0)p.ammo=30}
  if(this.t-this.timers.injured>6.5)p.health=min(100,p.health+dt*5)
  if(['bow','spear'].includes(this.gun.userData.type)){
   if(held&&p.shotCD<=0&&this.canFire)p.charge=clamp(p.charge+dt*1.42)
   else if(!held&&p.charge>0){this.fireShot();p.charge=0}
  }else if(held)this.fireShot()
 }
 people(dt){
  let w=this.w,p=this.p,z=this.zone,t=this.t
  for(let a of w.actors){
   let o=a.obj,v=o.position
   if(z==='pursuit'||z==='break'){
    if(a.name===this.leadName){a.sh.visible=o.visible=false;a.played=true;continue}
    if(a.played){a.played=false;o.visible=true;v.set(p.x+1,p.y,p.z-.57)}
    if(z==='break'&&this.stage>0&&a.slot!==undefined){o.visible=a.sh.visible=false;continue}
   }
   if(!o.visible){a.sh.visible=false;continue}
   if(a.foe){
    if(a.hp<=0){
     let d=clamp((t-a.fell)*2.73)
     o.rotation.x=-d*1.56;v.y=a.base.y+.165*d
     if(d===1&&t-a.fell>4.2)o.visible=false
    }else{
     let range=d2(p,v),fighting=this.active.kind==='fight'&&!this.finished
     o.rotation.y=atan2(p.x-v.x,p.z-v.z);a.flash=max(0,a.flash-dt);o.userData.body.rotation.x=-a.flash
     if(fighting){
      a.cd-=dt
      if(a.cd<=0){
       a.cd=1.88+this.rand()*2.28
       let pos=v.clone().add(V(0,1.239,0))
       if(!this.blocked(pos,this.cam.position)){
        sound('shot',sin(aimPath(p,pos).yaw-p.yaw),.271)
        let chance=this.opt.easy?.32:.627
        if(p.running>.6)chance*=.46
        if(p.crouch>.6)chance*=.61
        if(this.rand()<chance)this.hurt(10+this.rand()*4)
        let to=this.cam.position.clone().add(V(this.rand()-.5,-.43,this.rand()-.5))
        this.tracer(pos,to,0xff9341,.026,.115)
       }
      }
     }
    }
   }else if(a.slot!==undefined){
    let s=a.slot,side=s%2?1:-1,xx=p.x+side*(1.84+.65*(s%3)),zz=p.z+1.5+1.78*Math.floor(s/2)
    if(s===0&&['trail','sweep','valley','wreck','scout'].includes(z)){zz=p.z-3.12;xx=p.x-2.25}
    if(z==='bridge'){xx=side*.467;zz=p.z+(s?2.29:-2.119)}
    if(z==='volley'){xx=a.base.x;zz=a.base.z}
    if(z==='run'){xx=this.stage===0?-2:-15;zz=this.stage===0?12:8;if(v.x< -10)o.visible=false}
    if(z==='raid'||z==='camp'){xx=side*(3.6+s*.6);zz=max(p.z+2.6,this.active.time<1484&&z==='raid'?10:1)}
    if(z==='wreck'&&p.rope>1)zz=12+s*.71
    const event=this.active
    let waiting=event.actor===a.name&&!['fight','aim','chase','escape'].includes(event.kind)
    if(waiting){
     xx=event.x+(event.x>4?-.48:.48);zz=event.z-.37
     if(z==='bridge')xx=.412
    }
    if(z==='sweep'&&a.name==='Blain'&&event.time>2826)o.visible=false
    if(z==='break'&&a.name==='Dillon'){xx=-3;zz=-11}
    if(z==='pursuit'&&a.name==='Mac'&&event.tag==='laser'){xx=-3;zz=-9}
    let dx=clamp(xx,-10,10)-v.x,dz=clamp(zz,-18,19)-v.z
    let d=hypot(dx,dz),speed=min(d,dt*(d>4?6.98:3.28))
    if(d>.287&&dt){
     v.x+=speed*dx/d;v.z+=speed*dz/d
     o.rotation.y+=diff(atan2(dx,dz),o.rotation.y)*clamp(dt*5)
    }else o.rotation.y+=diff(waiting?atan2(p.x-v.x,p.z-v.z):PI,o.rotation.y)*clamp(dt*4)
    v.y=w.floor(v.x,v.z)
    if(z==='bridge'&&abs(v.z)<8.5)v.y=.273
    walk(o,t*7.3+s,clamp(d-.32),{time:t+.713*s,aim:z==='volley'?.92:this.active.kind==='fight'?.7:0,crouch:this.active.kind==='quiet'?.784:0,signal:a.name==='Billy'&&['scout','listen'].includes(event.tag)})
   }else if(a===w.billy){
    v.z=max(2,6.6-t*1.76);v.y=w.floor(v.x,v.z)
   }
   a.sh.position.set(v.x,v.y+.038,v.z)
  }
 }
 predator(dt){
  let w=this.w,p=this.p,z=this.zone,a=this.active,t=this.t,u=t-this.stageStart,o=w.hunter
  if(!o)return
  let v=o.position,h=o.userData,show=false,laser=false,run=0,atk=0
  w.lasers.forEach(({beam,dot})=>beam.visible=dot.visible=false)
  this.windowOpen=false
  if(['pursuit','break','valley','sweep','ridge','boar'].includes(z)&&['eyes','shimmer','laser','laststand','strike','mimic','taken','tree','shot','fireline','trees','canopy','voice'].includes(a.tag)){
   show=true;let x=a.x,zz=a.z,yy=(a.y||2)-1.42
   if(a.tag==='taken'){zz-=5*clamp(u*.38);x+=1.8*clamp(u*.38)}
   if(a.tag==='laser'){x-=.54;zz-=2.5;yy=2.38}
   if(a.tag==='shot'){x+=1.37;zz-=3.72;yy=2.12}
   v.set(x+.169*sin(t*.876),w.floor(x,zz)+max(.04,yy),zz)
   laser=['laser','eyes','laststand','shot','strike'].includes(a.tag)
  }else if(z==='net'&&a.kind==='net'){
   show=true;run=1
   if(!this.releaseAt){
    v.set(0,w.floor(0,-6),-6-7*cos(u*.778));v.y=w.floor(v.x,v.z)
    this.windowOpen=abs(v.z+6)<1.71
   }else{
    let lift=clamp((t-this.releaseAt)*1.76)
    v.set(0,w.floor(0,-6)+lift*3.69,-6);w.net.position.y=v.y+.072;w.log.position.y=4.8-lift*4.28
    if(t-this.releaseAt>1.29)this.next()
   }
  }else if(z==='net'&&a.tag==='breakout'){
   let k=clamp(u*.694);show=true;run=1
   v.set(-3.58*k, w.floor(0,-6)+3.59-2.374*k+1.27*sin(k*PI),-6+1.976*k)
  }else if(z==='falls'&&a.tag==='blind'){
   show=true;run=.763;v.set(-2.4-1.869*clamp(u*.457),w.floor(-4,2),1.8+.31*sin(u*.447))
  }else if(z==='falls'&&a.kind==='hide'){
   show=true;laser=true;v.set(-1.3+sin(u*.6)*1.65,w.floor(-1,1),1.13)
  }else if(['run','bow'].includes(z)&&['aim','escape','jump'].includes(a.kind)){
   show=true
   if(a.kind==='aim'){
    v.set(a.x+.251*sin(t*1.4),w.floor(a.x,a.z)+a.y-1.35,a.z)
    laser=z==='run'||u>3
   }else{
    v.set(this.stage%2?-5:6,4.23+w.floor(p.x,p.z),p.z+6);laser=true
   }
   if(laser){
    if(!this.nextPulse)this.nextPulse=t+1.65
    if(t>this.nextPulse-.86&&!this.lock){
     this.lock=V(p.x,this.cam.position.y-.24,p.z);sound('laser',0,.68)
    }
    if(t>=this.nextPulse&&this.lock){
     sound('plasma',0,.71);this.tracer(v.clone().add(V(-.26,1.96,0)),this.lock,0x80dbff,.136,.237)
     this.burst(this.lock,0x68caff,15,1.54)
     if(d2(p,this.lock)<1.93)this.hurt(19)
     this.lock=null;this.nextPulse=t+2.91
    }
   }
  }else if(z==='duel'&&['helmet','face'].includes(a.tag)){
   show=true;v.set(0,w.floor(0,0),0)
   this.awake=true

  }else if(z==='duel'&&['question','device'].includes(a.tag)){
   show=true;v.set(4,w.floor(4,-6)+.212,-5.88);o.rotation.x=-1.417;w.log.position.y=.616
   if(h.helmet)h.helmet.visible=false
   this.crushed=true
  }else if(z==='duel'&&this.phase>=1){
   show=true
   if(this.phase===1){
    if(!this.awake){this.awake=true;v.set(0,w.floor(0,0),0);sound('hunter')}
    let d=max(.01,d2(p,v)),speed=min(max(0,d-1.551),dt*3.42)
    run=clamp((d-1.8)*1.8)
    if(this.stagger===0&&this.attackAt-t>.64){v.x+=(p.x-v.x)/d*speed;v.z+=(p.z-v.z)/d*speed}
    v.y=w.floor(v.x,v.z)
    if(t>this.attackAt-.618&&t<this.attackAt){
     if(!this.attackCue){this.attackCue=1;sound('hunter',0,.54);this.clawLock=V(p.x,p.y,p.z)}
     atk=1-(this.attackAt-t)/.62
    }
    if(t>=this.attackAt){
     if(d<2.91&&this.clawLock&&d2(p,this.clawLock)<1.31)this.hurt(27)
     sound('thud',0,.56);this.attackCue=0;this.attackAt=t+2.416
    }
   }else if(this.phase===2){
    let d=max(.01,d2(p,v)),speed=min(max(0,d-2.47),dt*2.84)
    v.x+=(p.x-v.x)/d*speed;v.z+=(p.z-v.z)/d*speed;v.y=w.floor(v.x,v.z);run=.91
    if(d<2.57&&t>this.attackAt){this.hurt(13);this.attackAt=t+2.4}
   }else{
    let k=clamp(u/2.56)
    if(!this.releaseAt){
     if(!this.trapFrom)this.trapFrom=v.clone()
     v.x=mix(this.trapFrom.x,4,k);v.z=mix(this.trapFrom.z,-6,k)+sin(k*PI)*1.68;v.y=w.floor(v.x,v.z)
     this.windowOpen=k>.913;run=k<1?.97:0
     if(u>6.56)this.fail('The hunter passed the counterweight. Release it as the marker turns green.')
    }else{
     let d=t-this.releaseAt,k=clamp(d*1.87)
     w.log.position.y=4.8-4.09*k*k
     if(k>.745){
      o.rotation.x=-clamp((k-.74)/.26)*1.417;v.y=w.floor(v.x,v.z)+.212
      if(!this.crushed){this.crushed=true;sound('thud');this.burst(v.clone().add(V(0,.45,0)),0xb6ff24,20)}
     }
     if(d>1.87)this.next()
    }
   }
  }
  o.visible=show
  if(!show)return
  if(w.cloaked)o.traverse(item=>{let c=item.material?.userData?.clock;if(c)c.value=t})
  o.rotation.y=this.crushed?0:atan2(p.x-v.x,p.z-v.z)
  walk(o,t*7,run)
  moveHunter(o,{t,tag:a.tag,attack:atk,since:u,crushed:this.crushed,progress:this.progress,running:run})
  h.body.rotation.x=this.stagger?-.25:sin(t*2.83)*.036+atk*.217
  if(laser){
   let end=this.lock||V(p.x+.47*sin(t*1.62),this.cam.position.y-.273,p.z)
   if(z==='sweep'&&a.tag==='shot')end=V(2,w.floor(2,-13.88)+1.483,-13.88)
   if(z==='falls')end=V(p.x+sin(u*.98)*2.5,p.y+.49+.38*sin(u*2),p.z-.983)
   for(let i=0;i<3;i++){
    let a=V(v.x+.188+.043*cos(i*TAU/3),v.y+2.02+.047*sin(i*TAU/3),v.z)
    let b=end.clone().add(V(.106*cos(i*TAU/3),.107*sin(i*TAU/3),.067*cos(i*TAU/3)))
    const {beam,dot}=w.lasers[i];beam.visible=dot.visible=true;stickTo(beam,a,b);dot.position.copy(b)
   }
  }
 }
 events(dt){
  let w=this.w,t=this.t,tm=this.timers
  if(this.truckStart){
   let f=clamp((t-this.truckStart)*.45),o=w.truck
   o.position.z=mix(5.856,-3.71,f*f);o.position.y=w.floor(-5,o.position.z);o.position.x=-5-1.61*f
   o.rotation.x=-.183*sin(f*PI);o.rotation.y=PI+f*.309
   w.truckBlocks.forEach((block,j)=>{block.x=o.position.x;block.z=o.position.z+(j-1)*1.26;block.y=o.position.y})
   if(f>=1&&!this.exploded){
    this.exploded=true;w.drums.visible=false
    let v=V(-5,w.floor(-5,-6)+1.27,-6);sound('blast');fire(w,-5,w.floor(-5,-6),-6,2.22)
    this.burst(v,0xff9531,43,2.69);o.rotation.z=-.37
   }
  }
  if(w.rain)w.rain.visible=this.zone==='build'?this.stage>=6:this.stage<5
  if(w.brush&&this.phase>0&&this.phase<=3)w.brush[this.phase-1].rotation.z=sin(t*13)*.119
  stageMotion(this,dt)
  if(t>tm.bird&&!w.night){tm.bird=t+4+this.rand()*6;sound('bird',this.rand()*2-1)}
  if(t>tm.buzz){tm.buzz=t+.74+this.rand()*1.39;sound('insects',this.rand()*2-1,w.night?.82:.5)}
  if(t>tm.rotor&&(['base','pickup'].includes(this.zone)||this.p.rope>0)){tm.rotor=t+.093;sound('rotor',.33,.59)}
  if(t>tm.click&&w.hunter?.visible){tm.click=t+6+this.rand()*6;sound('hunter',this.rand()-.5,.73)}
  for(let fn of w.updates)fn(t,dt)
  for(let i=this.motes.length-1;i>=0;i--){
   let a=this.motes[i];a.life-=dt
   if(a.life<=0){a.o.removeFromParent();dispose(a.o);this.motes.splice(i,1);continue}
   if(a.d){a.o.position.addScaledVector(a.d,dt);a.d.y-=dt*9.81}else a.o.material.opacity=clamp(a.life/a.full)
  }
 }
 objectives(dt){
  let p=this.p,a=this.active,k=a.kind,d=this.dist(),c=p.crouch>.5
  let holding=this.keys.has('KeyE')
  if(k==='race'){
   if(this.t>=this.raceEnd){this.fail('The blast reached you. Sprint through all three markers.');return}
   let count=Math.ceil(this.raceEnd-this.t)
   if(count!==this.beep){this.beep=count;sound('tick')}
  }
  if(k==='trace'){
   this.progress=clamp(this.progress+((this.keys.has('KeyH')||holding)?dt/2.973:-dt*.82))
   if(this.progress>=1)this.next()
   return
  }
  if(k==='truck'){if(this.exploded&&d<=a.r)this.next();return}
  if(['go','escape','race','quiet','chase'].includes(k)){
   if(k==='quiet'){
    this.exposure=clamp(this.exposure+(p.moving>.27&&!c?dt*.66:-dt*.886))
    if(this.exposure>=1){this.fail('The sentries heard you. Hold C while you approach.');return}
   }
   if(d<a.r&&(k!=='quiet'||c))this.next()
  }else if(k==='rope'){
   if(holding)p.rope=max(0,p.rope-4.83*dt)
   this.progress=1-p.rope/10.88
   if(p.rope<=0)this.next()
  }else if(k==='use'){
   const rate=a.tag==='question'?.362:a.tag==='fronds'?.634:a.tag==='launcher'?.887:1.43
   this.progress=clamp(this.progress+(d<=a.r&&holding?dt*rate:-dt*2.88))
   if(this.progress>=1)this.next()
  }else if(k==='look'){
   this.progress=clamp(this.progress+(this.crossDistance(this.aimAt())<.121?dt/a.hold:-dt*1.28))
   if(this.progress>=1)this.next()
  }else if(k==='hide'){
   let ok=d<a.r&&c&&p.moving<.126
   if(ok)this.progress=clamp(this.progress+dt/6.52)
   else if(this.t-this.stageStart>2.177)this.exposure+=dt*.72
   if(ok)this.exposure=max(0,this.exposure-dt*.54)
   if(this.exposure>=1)this.fail('The hunter saw movement. Hold C and keep still under the roots.')
   if(this.progress>=1)this.next()
  }
 }
 update(dt){
  if(this.result)return
  if(this.talking){
   this.voiceTime+=dt;this.t+=dt;this.stageStart+=dt
   if(this.raceEnd)this.raceEnd+=dt
   if(this.attackAt)this.attackAt+=dt
   if(this.nextPulse)this.nextPulse+=dt
   if(this.freeTalk&&!this.leap)this.move(dt)
   if(this.w.hunter?.visible&&this.zone==='duel')moveHunter(this.w.hunter,{t:this.t,tag:this.active.tag,since:this.voiceTime,crushed:this.crushed,progress:1,shout:dialogue(this.active,this.voiceTime).speaking==='Hunter'?dialogue(this.active,this.voiceTime).jaw:0})
   this.camera(dt);this.events(dt)
   if(this.voiceTime>=this.active.b-this.active.a)this.next(true)
   return
  }
  this.t+=dt;this.noteTime=max(0,this.noteTime-dt)
  if(this.finished){
   this.events(dt)
   if(this.t-this.finishTime>1.336)this.result={win:true}
   return
  }
  this.move(dt);if(this.result||this.finished)return
  this.camera(dt);this.people(dt);this.predator(dt);this.events(dt)
  if(this.finished||this.result)return
  const prev=this.stage;this.weapons(dt)
  if(!this.finished&&!this.result&&prev===this.stage)this.objectives(dt)
 }
 label(){
  let a=this.active,d=this.dist(),p=this.p,k=a.kind
  if(this.talking)return 'Enter  /  Advance dialogue'
  if(this.finished)return 'Section clear'
  if(this.noteTime>0)return this.note
  if(k==='use'&&d<=a.r)return 'Hold E  /  '+a.text
  if(k==='rope')return 'Hold E  /  Descend'
  if(k==='trace')return 'Hold H  /  Replay the voice'
  if(k==='truck')return this.exploded?'Regroup by the ridge':'Stand clear'
  if(k==='look')return 'Centre the reticle  /  Hold Q to focus'
  if(k==='hide')return 'Hold C  /  Keep still'
  if(k==='quiet'&&p.crouch<.42)return 'Hold C  /  Stay low'
  if(k==='jump'&&d<=3.1)return 'Space  /  Jump'
  if(k==='net'||k==='trap')return this.windowOpen?'E  /  Release now':'Wait for the hunter'
  if(k==='duel')return this.attackCue?'Dodge now  /  A or D':'Close in  /  Click to strike'
  if(p.reload>0)return 'Reloading'
  if(this.lock)return 'Move out of the beam'
  if(k==='aim'&&this.gun.userData.type==='spear')return p.charge>.35?'Release to throw':'Hold fire to aim the spear'
  if(k==='aim'&&this.gun.userData.type==='launcher')return p.shotCD>0?'Ready in a moment':'X  /  Fire launcher'
  if(k==='aim'&&this.def.gun==='bow')return p.charge>.35?'Release to shoot':'Hold fire to draw'
  if(k==='fight'&&this.blocked(this.cam.position,this.aimAt()))return 'Move around cover for a clear shot'
  return ''
 }
 savePoint(){
  const p=this.p,h=this.w.hunter
  return {stage:this.stage,t:this.t,remaining:this.raceEnd?this.raceEnd-this.t:0,player:{...p,moving:0,charge:0,running:0,zoom:0,recoil:0,shotCD:0,reload:0},hunter:h?.visible?h.position.toArray():null}
 }
 restore(s){
  if(!s?.stage)return
  this.restoring=true;this.t=s.t
  while(this.stage<s.stage&&this.stage+1<this.def.steps.length){
   if(this.active.kind==='fight')for(let e of this.w.foes){e.hp=0;e.fell=this.t-8;e.obj.visible=false;e.sh.visible=false}
   this.next()
  }
  this.p={...s.player}
  if(this.zone==='net'&&this.active.time>3935){this.w.log.position.y=.51;this.w.net.position.y=3.762}
  if(this.zone==='blast')this.raceEnd=this.t+max(6,s.remaining||12)
  if(this.zone==='raid'&&this.active.kind==='truck')this.truckStart=this.t-.004
  if(this.zone==='duel'&&this.active.kind==='chase')this.attackAt=this.t+3.46
  if(this.zone==='raid'&&this.def.steps.slice(0,this.stage).some(a=>a.kind==='truck')){
   this.truckStart=this.t-3;this.exploded=true;this.w.drums.visible=false
   fire(this.w,-5,this.w.floor(-5,-6),-6,2.22)
  }
  if(this.w.hunter&&s.hunter){this.w.hunter.position.fromArray(s.hunter);this.awake=true}
  this.noteTime=0;this.restoring=false;this.camera(0);this.events(0);this.people(0);this.predator(0)
 }
 snapshot(){
  let p=this.p,w=this.w,a=this.active,pt=this.aimAt(),angle=aimPath(this.cam.position,pt)
  const v=o=>({x:int(o.x),y:int(o.y),z:int(o.z)})
  return {chapter:this.idx+1,name:this.def.name,scene:this.zone,featureSeconds:this.active.time||this.def.t,talking:!!this.talking,voiceTime:this.talking?int(this.voiceTime):null,seconds:int(this.t),axes:'metres. +X east, -Z forward, Y up. yaw 0 north, positive right',player:{...v(p),yaw:+p.yaw.toFixed(3),pitch:+p.pitch.toFixed(3),hp:int(p.health),gun:this.gun.userData.type,ammo:p.ammo,reload:int(p.reload),charge:int(p.charge),crouching:p.crouch>.45,rope:int(p.rope),jump:int(p.jump),swimming:this.swim,carrying:this.carry,mud:!!this.mud},
  goal:{n:this.stage+1,total:this.def.steps.length,...a,jaw:undefined,lines:undefined,turns:undefined,target:v(pt),bearing:+angle.yaw.toFixed(3),elevation:+angle.pitch.toFixed(3),progress:int(this.progress),distance:int(this.dist()),hits:this.hits,prompt:this.label(),ready:this.windowOpen},
  squad:w.crew.filter(a=>a.obj.visible).map(a=>({name:a.name,...v(a.obj.position)})),foes:this.foes.map(a=>({...v(a.obj.position),hp:a.hp})),hunter:w.hunter?.visible?{...v(w.hunter.position),cloaked:w.cloaked,laser:!!this.lock}:null,
  exposure:int(this.exposure),countdown:this.raceEnd?int(this.raceEnd-this.t):null,nearestCover:w.solid.filter(o=>d2(p,o)<4).map(o=>[int(o.x),int(o.z),int(o.r)]),done:!!this.finished,outcome:this.result}
 }
 destroy(){
  this.release()
  this.w.hunter?.traverse(o=>{if(o.userData?.original&&!o.userData.original.userData.permanent)o.userData.original.dispose()})
  dispose(this.w.scene);dispose(this.hands)
 }
}
