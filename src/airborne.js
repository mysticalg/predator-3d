import * as T from 'three'
import {V,C,group,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2,d2,dispose} from './geom.js'
import {library} from './forest.js'
import {orbitScene,flyOrbit} from './orbit.js'
import {valleyScene,valleyMotion,cabinCamera,insideSeat} from './valley.js'
import {dialogue} from './conversation.js'
import {sound} from './sound.js'
const diff=(a,b)=>atan2(sin(a-b),cos(a-b))
const int=n=>Math.round(n*100)/100
export class Airborne{
 constructor(def,opt){
  this.def=def;this.opt=opt;this.zone=def.zone;this.orbit=this.zone==='orbit';this.home=this.zone==='home'
  this.p={x:0,y:0,z:0,yaw:0,pitch:0,zoom:0,speed:0,health:100,ammo:0}
  this.cam=new T.PerspectiveCamera(64,16/9,.012,this.orbit?1270:564)
  this.keys=new Set();this.t=0;this.travel=0;this.lateral=0;this.bank=0;this.voiceTime=0
  this.target=V();this.talking=false;this.external=!this.home;this.note='';this.noteTime=0
  this.w={scene:new T.Scene(),updates:[],m:library()};this.w.lightMap=this.w.m.lightMap
  if(this.orbit)orbitScene(this.w)
  else valleyScene(this.w,this.home)
  this.stage=-1;this.next(true);this.frame(0)
 }
 get active(){return this.def.steps[this.stage]}
 get moving(){return ['fly','dive','orbit'].includes(this.active.kind)}
 get showShot(){return this.talking&&!this.freeTalk&&this.opt.cinema&&!this.external}
 get speaker(){return this.line?.speaker||this.active.actor}
 get jaw(){return this.line?.jaw||0}
 get canFire(){return false}
 aimAt(){return this.target.clone()}
 dist(){return this.cam.position.distanceTo(this.target)}
 next(ack=false){
  if(!ack&&this.active?.lines){this.talking=true;this.voiceTime=0;this.freeTalk=false;this.release();return}
  this.talking=false;this.voiceTime=0;this.freeTalk=false;this.line=null
  if(this.stage===this.def.steps.length-1){
   this.finished=true;this.finishTime=this.t;this.release();return
  }
  this.stage++;this.progress=0;this.stageStart=this.t
  this.noteTime=0;this.hold=0;this.elapsed=0;this.acquired=0
  if(!this.orbit)this.external=this.moving
  this.p.yaw=this.orbit?-.079:this.external?-.13:1.39
  this.p.pitch=this.orbit?.053:this.external?-.12:-.012;this.p.zoom=0
  if(!this.orbit){
   valleyMotion(this,0)
   if(!this.external){
    const a=this.desired()
    this.p.yaw=a.yaw+(this.active.kind==='scan'?.07:.237)
    this.p.pitch=a.pitch-.09
   }
  }
 }
 desired(){
  if(this.orbit||this.moving||this.external)return {yaw:0,pitch:0}
  const from=insideSeat.clone().applyMatrix4(this.w.bird.matrixWorld)
  const d=this.target.clone().sub(from)
  return {yaw:atan2(d.x,-d.z),pitch:atan2(d.y,hypot(d.x,d.z))}
 }
 point(dx,dy){
  if(this.talking)this.freeTalk=true
  const f=.00255*this.opt.sensitivity*(1-.48*this.p.zoom)
  this.p.yaw+=dx*f;this.p.pitch=clamp(this.p.pitch-dy*f,-1.181,1.19)
 }
 toggle(){this.external=!this.external;this.p.yaw=0;this.p.pitch=0;this.freeTalk=true
  if(!this.external){const a=this.desired();this.p.yaw=a.yaw;this.p.pitch=a.pitch}
 }
 input(code,held){
  if(held)this.keys.add(code);else this.keys.delete(code)
  if(held&&code==='KeyE')this.queued=.268
 }
 release(){this.keys.clear();this.queued=0;this.down=false;this.rmb=false}
 frame(dt){
  const {w,p}=this
  if(this.talking)this.line=dialogue(this.active,this.voiceTime)
  for(let fn of w.updates)fn(this.t,dt)
  if(this.orbit)flyOrbit(this)
  else{valleyMotion(this,dt);cabinCamera(this)}
  const pt=this.orbit?(this.stage===2?w.pod:w.craft):w.bird
  p.x=pt.position.x;p.y=pt.position.y;p.z=pt.position.z
 }
 update(dt){
  if(this.result)return
  let p=this.p,a=this.active,held=k=>this.keys.has(k)
  this.t+=dt;this.elapsed+=dt;this.noteTime-=dt
  if(this.finished){this.frame(dt);if(this.t-this.finishTime>(this.home?3.84:1.184))this.result={win:true};return}
  if(this.talking){
   this.voiceTime+=dt
   if(this.voiceTime>=a.b-a.a){this.next(true);this.frame(0);return}
  }
  let auto=held('KeyQ'),d=+held('KeyD')-held('KeyA'),speed=+(held('KeyW')||held('ArrowUp'))-held('KeyS')
  p.yaw+=(+held('ArrowRight')-held('ArrowLeft'))*1.674*dt
  p.pitch=clamp(p.pitch+(+held('PageUp')-held('PageDown'))*dt,-1.15,1.15)
  const desire=this.desired()
  if(auto){
   p.yaw+=clamp(diff(desire.yaw,p.yaw),-dt*4.07,dt*4.07)
   p.pitch+=clamp(desire.pitch-p.pitch,-dt*2.94,dt*2.94)
  }
  p.zoom=mix(p.zoom,this.rmb||held('KeyZ')?1:0,clamp(dt*12))
  if(this.moving&&!this.talking){
   this.bank=mix(this.bank,d,clamp(dt*3.6))
   p.speed=clamp(p.speed+(speed>0?7.61:speed<0?-14.34:-7.89)*dt,0,this.orbit?9.87:15.97)
   this.lateral=clamp(this.lateral+this.bank*dt*6.1,-8.35,8.35)*max(0,1-dt*(auto?2.1:.497))
   let miles=p.speed*dt,need=this.orbit?(this.stage===0?108:76):({escort:117,island:147,valley:126,clearing:89})[a.tag]||119
   this.travel+=miles;this.progress=clamp(this.progress+miles/need)
   if(this.progress>=1&&abs(this.lateral)<6.6)this.next()
  }else{
   this.bank*=max(0,1-dt*3)
   p.speed=this.orbit?0:this.home?7.24:4.31
   if(!this.orbit)this.travel+=p.speed*dt
   if(!this.talking){
    let available=this.orbit||!this.external,close=abs(diff(p.yaw,desire.yaw))<.357&&abs(p.pitch-desire.pitch)<.307
    this.aligned=available&&close
    if(a.kind==='scan'){
     this.progress=clamp(this.progress+(this.aligned&&p.zoom>.65?dt*.58:-dt*.454))
     if(this.progress>=1)this.next()
    }else if((this.queued>0||held('KeyE'))&&this.aligned){
     this.queued=0;this.hold+=dt
     if(this.hold>.031||!held('KeyE')){sound('confirm',0,.62);this.next()}
    }else if(this.queued>0&&(!close||!available)){this.note=this.external&&!this.orbit?'T  /  Return to the cabin':'Hold Q to centre the target';this.noteTime=.671}
    this.queued=max(0,(this.queued||0)-dt)
   }
  }
  if(!this.orbit&&this.travel>1130)this.travel=148
  this.frame(dt)
 }
 label(){
  if(this.talking)return 'Enter  /  Advance dialogue'
  if(this.finished)return 'Section clear'
  if(this.noteTime>0)return this.note
  if(this.moving)return abs(this.lateral)>6.6?'A or D  /  Return to formation':this.p.speed<.1?'Hold W  /  Advance':''
  if(!this.orbit&&this.external)return 'T  /  Return to the cabin'
  if(this.active.kind==='scan')return 'Q + Z  /  Scan the pass'
  return this.aligned?'E  /  '+this.active.text:'Hold Q to focus'
 }
 savePoint(){return {stage:this.stage,travel:this.travel,t:this.t,lateral:this.lateral}}
 restore(s){
  if(!s)return
  this.t=s.t||0;this.stage=clamp((s.stage||0)-1,-1,this.def.steps.length-2);this.travel=s.travel||0;this.lateral=s.lateral||0
  this.next(true);this.frame(0)
 }
 snapshot(){
  const {active:a,p}=this,d=this.desired()
  return {chapter:this.def.number+1,name:this.def.name,scene:this.zone,seconds:int(this.t),talking:!!this.talking,voiceTime:int(this.voiceTime),featureSeconds:a.time,
   player:{x:int(p.x),y:int(p.y),z:int(p.z),yaw:int(p.yaw),pitch:int(p.pitch),speed:int(p.speed),hp:100,gun:'none'},
   goal:{n:this.stage+1,total:this.def.steps.length,kind:a.kind,tag:a.tag,text:a.text,hint:a.hint,target:{x:int(this.target.x),y:int(this.target.y),z:int(this.target.z)},bearing:int(d.yaw),elevation:int(d.pitch),progress:int(this.progress),ready:!!this.aligned,prompt:this.label()},
   squad:this.w.actors?.map(a=>a.userData.name)||[],done:!!this.finished,outcome:this.result}
 }
 destroy(){this.release();dispose(this.w.scene)}
}
