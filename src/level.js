import {libraryPanel,localPack} from './local-audio.js'
import {dispose} from './geom.js'
import * as T from 'three'
import {createCoast,road,floor} from './coast.js'
import {addPlayer,follow} from './follow.js'
import {V,C,group,flat,mesh,cyl,stick,box,ell,glow,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2,d2} from './geom.js'
import {pose} from './cast.js'
import {rigGrip} from './armature.js'
import {activate,sound,ambient,volume} from './sound.js'
import {cue,pauseMix,resumeMix,setMix,advanceMix,audioStatus,clearMix} from './music.js'
import {dialogueDirector} from './director.js'
import audioData from './level-voices.json'
import {briefing,voiceLabel} from './conversation.js'

export function mountBriefing(runtime){
const $=id=>document.getElementById(id),q=s=>document.querySelector(s),txt=(n,t)=>{let el=$(n);if(el.textContent!==t)el.textContent=t},click=(id,f)=>$(id).onclick=f
const two=n=>String(n).padStart(2,'0'),ease=x=>clamp(x)**2*(3-2*clamp(x)),angle=(a,b)=>atan2(sin(a-b),cos(a-b))
const config={cinema:true,ambience:.8,music:.72,volume:.75,sens:1,quality:.96,captions:true,names:true,guide:true,quiet:false,third:false}
let checkpoint=0
try{Object.assign(config,JSON.parse(localStorage.getItem('coast01prefs')||'{}'));checkpoint=Number(localStorage.getItem('coast01save'))||0}catch{}
runtime.restore(config)
function save(){runtime.remember(config);try{localStorage.setItem('coast01prefs',JSON.stringify(config));localStorage.setItem('coast01save',String(checkpoint))}catch{}}
let mode='boot',manual=false,stage=0,w,r,cam,now=0,t=0,elapsed=0,frame=0,last=performance.now(),keys=new Set(),p={},traces=[],task,goal=V(),dist=0,look=false,speak=null,notice='',noticeTime=0,drag=null,returnTo='start',driverAngle=0,wake=0,hasStart=false,steps=0,shake=0,beep=0,foot=0,zone='',gesture=[],grip=0,needle=0,pulse=0,cycle=0,streak=0,markTimer=0,transition=null,air=0,rotor=0,hover=0,moveSpeed=0,previous=0,record=0,checkpointView=0,prepared=false
let cameraMode='first',director
let voiceCtx=null,buffer=null,source=null,decodeId=0
function audioInit(){
 try{
  activate();volume(config.quiet?0:config.volume)
  if(!localPack())return
  if(!voiceCtx){
   const version=++decodeId
   voiceCtx=new AudioContext()
   let s=atob(localPack().lines),a=new Uint8Array(s.length)
   for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)
   voiceCtx.decodeAudioData(a.buffer).then(b=>{if(version!==decodeId)return;buffer=b;if(speak)playVoice()}).catch(()=>{config.captions=true})
  }
  if(voiceCtx.state==='suspended')voiceCtx.resume().catch(()=>{})
 }catch{config.captions=true}
}
function silence(){if(source){try{source.stop()}catch{}source.disconnect();source=null}}
function playVoice(){
 silence()
 if(!buffer||!speak||config.quiet||mode!=='play')return
 const piece=audioData[speak.list[speak.i]],start=piece.a+speak.u,length=piece.b-start
 if(length<=.042)return
 source=voiceCtx.createBufferSource();source.buffer=buffer
 let gain=voiceCtx.createGain(),startT=voiceCtx.currentTime
 gain.gain.setValueAtTime(0,startT)
 gain.gain.linearRampToValueAtTime(config.volume*.992,startT+.019)
 gain.gain.setValueAtTime(config.volume*.992,startT+length-.017);gain.gain.linearRampToValueAtTime(0,startT+length)
 source.connect(gain).connect(voiceCtx.destination);source.start(startT,start,length)
 speak.sync=startT-speak.u
}
function speech(parts,next){
 speak={list:parts,i:0,u:0,next,sync:null,who:'',text:''};playVoice()
}
function talk(dt){
 if(!speak)return
 let s=speak,clip=audioData[s.list[s.i]]
 s.u+=dt
 if(!manual&&s.sync!==null&&source&&voiceCtx.state==='running')s.u=max(0,voiceCtx.currentTime-s.sync)
 const line=briefing(clip,s.u,s.list[s.i])
 s.focus=line.speaker;s.who=line.speaking;s.text=line.caption;s.voice=line.jaw
 if(s.u>=clip.b-clip.a){
  s.i++;s.u=0;s.sync=null
  if(s.i===s.list.length){silence();speak=null;s.next()}
  else playVoice()
 }
}
function skipLine(){if(!speak)return;const cb=speak.next;silence();speak=null;cb()}
const init=(i=0)=>{
 director?.reset();silence();speak=null;stage=i;noticeTime=0;transition=null;grip=0;streak=0;needle=0;pulse=0;cycle=0;driverAngle=0;air=0;elapsed=0;t=0
 p={x:-7.2,z:122,y:13.6,yaw:.099,pitch:-.136,speed:0,bob:0,head:1.699,travel:0}
 if(i>=1)Object.assign(p,{x:0,z:40,y:1.53,yaw:0,pitch:-.073})
 if(i>=2)Object.assign(p,{x:0,z:37.24,y:1.702})
 if(i>=3)Object.assign(p,{x:road(25),z:25,y:1.73})
 if(i>=4)Object.assign(p,{x:road(-28),z:-28,y:1.683})
 if(i>=5)Object.assign(p,{x:2.76,z:-28,y:1.699})
 if(i>=6)Object.assign(p,{x:3.6,z:-36,y:1.711})
 if(i>=7)Object.assign(p,{x:3.6,z:-43.58,y:2.323,pitch:-.394})
 if(i>=9)Object.assign(p,{x:5.33,z:-43.557,y:2.323,yaw:1.048,pitch:-.104})
 if(i>=11)Object.assign(p,{x:10.691,z:-46.657,y:2.323,yaw:0,pitch:-.198})
 if(i>=14)Object.assign(p,{x:4.919,z:-43.45,y:2.323,yaw:-.44,pitch:-.147})
 if(i>=17)Object.assign(p,{x:4.009,z:-42.88,y:2.323,yaw:3.14,pitch:-.074})
 p.crouch=0;p.jump=0;p.vy=0
 w.general.position.set(i<6?3.636:3.845,i<6?.172:.624,i<6?-37.18:-47.374)
 w.general.rotation.y=0;w.dillon.position.set(10.706,.624,-47.882);w.dillon.rotation.y=-.386
 w.jeep.position.set(road(i>=4?-28:25),0,i>=4?-28:25);w.jeep.rotation.y=PI
 w.inbound.position.set(0,.14,40);w.exitBird.position.set(-8,.168,-32)
 w.inbound.rotation.set(0,-1.57,0);w.exitBird.rotation.set(0,-1.67,0)
 w.escort.position.set(-4.8,0,28);w.escort2.position.set(6,0,32)
 w.escort.rotation.y=w.escort2.rotation.y=PI
 w.clasp.visible=false;w.dillon.userData.arms[0].upper.visible=true
 for(let [j,o] of w.crew.entries()){if(i>=5)o.position.set(-4.38-j*.973,0,-26.8-(j%2)*1.321)
 else o.position.set(-2.6+j*1.25,0,38.42);o.visible=i>=1; o.rotation.y=PI}
 for(let j=0;j<5;j++)w.crew[j].userData.bag.visible=true
 if(i===2)elapsed=1.6
 moveSpeed=0;keys.clear();markTimer=0;look=false;guide();updateWorld(0);camera(0)
}
function checkpointAt(n){
 if([2,5,6,7,9,11,13,14,17].includes(n)){checkpoint=n;save()}
}
function coastSound(i,reset=false){
 // Each jump follows an editorial boundary from the supplied audio.
 if(i===0)cue('main',0,.24)
 if(i===1||reset&&i===2)cue('main',52.10,.28)
 if(i===3)cue('main',111.87,.27)
 if(i===4||reset&&i===5)cue('main',132.64,.21)
 if(i===6||reset&&i>=6&&i<17)cue('hut',0,.23,false,'ambient',Infinity,true)
 if(i===17)cue('porch',0,.17,false,'ambient',Infinity,true)
 if(i===18)cue('leave',0,.2,false,'ambient')
}
function enter(i){
 stage=i;elapsed=0;noticeTime=0;
 coastSound(stage)
 p.speed=0;moveSpeed=0;markTimer=0
 checkpointAt(i);guide()
}
function msg(s,d=1.6){notice=s;noticeTime=d}
function walkTo(o,target,speed,dt,rot=0){
 let u=target.x-o.position.x,v=target.z-o.position.z,d=hypot(u,v)
 let k=d>.083?clamp(dt*speed/d):0
 o.position.x+=k*u;o.position.z+=k*v;o.position.y=floor(o.position.x,o.position.z)
 let a=d>.25?atan2(u,v):rot
 o.rotation.y+=angle(a,o.rotation.y)*clamp(dt*8)
 return d>.203?1:0
}
let via=false
function guide(){
 const list=[
 ['Offshore','Guide the flight to the landing pad','Hold W to approach. A and D steer. Drag to look around.',0,40,.13],
 ['Landing zone','Step out of the helicopter','Wait for the skids to settle, then press E.',0,37.4,1.1],
 ['Landing zone','Join the team at the jeep','Walk up to the open passenger side and press E.',road(25)+1.35,25,1.22],
 ['Shore road','Take the convoy to operations','Hold W. Steer with A and D, brake with S.',road(-28),-28,.91],
 ['Operations','Get out of the jeep','Press E beside the command post.',2.57,-28,1.13],
 ['Operations','Meet the General','Approach the steps and press E to speak.',3.636,-37.18,1.689],
 ['Command post','Follow the General inside','Move up the steps to the chart table.',3.6,-43.49,1.68],
 ['Briefing','Inspect the search area','Press E at the table to examine the map.',3.6,-44.694,1.64],
 ['Briefing','Find the transponder','Click the red pin, or hold Q to aim and press E.',4.209,-45.85,1.735],
 ['Command post','Find the man in the next room','Look through the opening on the right and walk over.',10.71,-47.882,2.26],
 ['Old friends','Greet Dillon','Step close and press E to clasp hands.',10.71,-47.882,2.272],
 ['Old friends','Hold your ground','Tap Space or click when the line crosses green.',10.71,-47.882,2.27],
 ['Old friends','Talk to Dillon','Press E to catch up with Dillon.',10.71,-47.882,2.27],
 ['Old friends','Answer Dillon','Press E to explain why you passed on Libya.',10.71,-47.882,2.27],
 ['Orders','Return to the chart table','Ask the General about the mission.',4.694,-44.419,1.82],
 ['Orders','Confirm the rescue route','Press E to go over the plan with Dillon.',5.969,-46.3,2.187],
 ['Orders','Question the assignment','Turn to the General and press E.',3.846,-47.374,2.209],
 ['Departure','Board the outbound helicopter','Leave by the front steps. The team is waiting at the second pad.',-7.96,-33.523,1.399],
 ['Departure','Lift away from the coast','Hold W to leave for the jungle.',-9,26,12]
 ]
 if(stage===8&&speak&&speak.list[0]===2)list[8]=['Briefing','Listen to the General','',3.845,-47.374,2.203]
 if(stage===11&&grip>=1)list[11]=['Old friends','You have the upper hand','',10.71,-47.882,2.27]
 task=list[stage];goal.set(task[3],task[5],task[4]);dist=hypot(p.x-goal.x,p.z-goal.z);via=false
 const toward=(x,z,y=2.19)=>{goal.set(x,y,z);via=true}
 if(stage===17&&p.z< -37.1&&p.x> -2.27&&p.x<15.36){
  if(p.x>7.57&&p.z< -42)toward(6.36,-44.303)
  else if(p.z< -46.9&&p.x>1.26&&p.x<5.978)toward(6.45,-47.12)
  else if(p.z< -43.81&&p.x>5.79)toward(6.37,-42.87)
  else if(p.z< -43.85&&p.x<1.37)toward(.777,-42.91)
  else if(p.z< -39.56)toward(3.68,-38.95,1.947)
  else toward(3.657,-35.36,1.613)
 }
 if(stage===14&&dist<3.23)goal.set(3.845,2.205,-47.374)
 if(stage===6&&p.z> -38.77&&(p.x<1.64||p.x>5.56))toward(3.68,-37.69,1.58)
}
function startTransition(pos,yaw,pitch,duration,callback){
 transition={from:{...p},to:pos,yaw,pitch,age:0,duration,callback}
}
function transitions(dt){
 let tr=transition;tr.age+=dt;let f=ease(tr.age/tr.duration)
 for(let k of ['x','y','z'])p[k]=mix(tr.from[k],tr.to[k],f)
 p.yaw=tr.from.yaw+angle(tr.yaw,tr.from.yaw)*f;p.pitch=mix(tr.from.pitch,tr.pitch,f)
 if(f>=1){transition=null;tr.callback()}
}
function use(){
 if(mode!=='play'||transition)return
 guide()
 if(stage===11){hit();return}
 if(speak)return
 if(stage===1){
  enter(2);startTransition(V(0,1.71,36.992),.09,-.058,.75,()=>sound('step'))
 }else if(stage===2&&dist<3.4){
  startTransition(V(road(25)+.431,1.748,25.221),-.033,-.066,.586,()=>enter(3));sound('thud',0,.53)
 }else if(stage===4){
  startTransition(V(2.939,1.704,-28.754),.08,-.044,.55,()=>enter(5))
 }else if(stage===5&&dist<3.33){
  cue('steps',0,.11,false,'ambient');speech([0],()=>{enter(6);sound('step')})
 }else if(stage===7&&dist<3.2){
  let pos=V(3.608,3.041,-44.298)
  startTransition(pos,.026,-.842,.59,()=>{enter(8);speech([1],()=>msg('Mark the red pin',1.1))})
 }else if(stage===8){
  if(aimErr()>.112){msg('Centre the dot on the red pin. Hold Q to focus.');return}
  sound('confirm')
  startTransition(V(3.614,2.312,-43.46),.049,-.095,.544,()=>speech([2,3,4,5],()=>enter(9)))
 }else if(stage===10&&dist<2.75){
  startTransition(V(10.684,2.36,-46.638),.009,-.214,.593,()=>{enter(11);w.dillon.rotation.y=0;grip=0;streak=0;cycle=0;needle=0;pulse=0;speech([7],()=>{})})
 }else if(stage===12&&dist<3.62)speech([10],()=>enter(13))
 else if(stage===13&&dist<4.35)speech([11],()=>enter(14))
 else if(stage===14&&dist<3.23)speech([12],()=>enter(15))
 else if(stage===15&&dist<4.24)speech([13,14],()=>enter(16))
 else if(stage===16&&dist<4.62)speech([15,16],()=>enter(17))
 else if(stage===17&&dist<3.83){
  startTransition(V(-8,1.776,-32),PI,-.144,.688,()=>enter(18))
 }else if(stage===0||stage===3||stage===18)msg('Hold W to move',.85)
 else if(dist>=3)msg('Move closer',.88)
}
function hit(){
 if(stage!==11||pulse>.001||grip>=1)return
 pulse=.23
 if(needle>=.33&&needle<=.67){
  grip=clamp(grip+.251);streak++;sound('thud',0,.33);shake=.036
  msg('Good grip',.26)
 }else{sound('step',0,.26);msg('Wait for green',.53)}
}
function face(v){
 return {yaw:atan2(v.x-p.x,p.z-v.z),pitch:atan2(v.y-p.y,hypot(v.x-p.x,v.z-p.z))}
}
function aimErr(){
 const a=face(goal);return hypot(angle(a.yaw,p.yaw)*cos(a.pitch),a.pitch-p.pitch)
}
function steer(dt){
 if(transition)return
 let k=n=>keys.has(n)
 if(stage===11){
  p.yaw=clamp(p.yaw,-.39,.39);p.pitch=clamp(p.pitch,-.42,.139)
 }else{
  p.yaw+=((+k('ArrowRight'))-k('ArrowLeft'))*1.94*dt
  p.pitch=clamp(p.pitch+(+k('PageUp')-k('PageDown'))*1.35*dt,-1.526,1.42)
 }
 if(k('KeyQ')){
  let a=stage===11?{yaw:0,pitch:-.235}:face(goal)
  p.yaw+=clamp(angle(a.yaw,p.yaw),-4.69*dt,dt*4.69)
  p.pitch+=clamp(a.pitch-p.pitch,-3.37*dt,dt*3.37)
 }
 if([0,3,18].includes(stage)){
  let fast=k('ShiftLeft')||k('ShiftRight'),left=+k('KeyD')-k('KeyA'),throttle=k('KeyW')||k('ArrowUp'),brake=k('KeyS')||k('ArrowDown')
  let top=stage===3?(fast?13.47:9.55):stage===0?(fast?18.17:12.071):15
  p.speed=mix(p.speed,throttle&&!brake?top:0,clamp(dt*(brake?6.2:2.32)))
  moveSpeed=p.speed;p.travel+=p.speed*dt
  if(stage===0){
   p.z=max(40,p.z-p.speed*dt)
   p.x=clamp(p.x+left*dt*6.41,-22,12)
   p.x=mix(p.x,0,clamp(dt*(p.z<56?2.417:throttle?.41:.02)))
   p.y=1.558+12.1*ease((p.z-40)/82)
   if(p.z<=40.1){p.x=0;p.y=1.568;shake=.078;enter(1);sound('thud')}
  }else if(stage===3){
   let z=max(-28,p.z-p.speed*dt)
   driverAngle=clamp(driverAngle+left*dt*min(4.7,p.speed*.67),-2.25,2.25)
   if(!left)driverAngle*=max(0,1-dt*1.38)
   let car=w.jeep
   car.position.set(road(z)+driverAngle,0,z)
   car.rotation.y=PI-.192*cos((z+30)*.127)
   let seat=V(-.42,1.735,-.189).applyQuaternion(car.quaternion).add(car.position)
   p.x=seat.x;p.z=z;p.y=seat.y+.018*sin(p.travel*2.481)
   if(p.z<=-27.987){p.y=1.735;enter(4);sound('thud',0,.341)}
  }else{
   p.z=min(24,p.z+p.speed*dt)
   p.y=1.736+13*ease((p.z+32)/56);p.x-=left*dt*4.24
   if(p.z>=23.985){finish();return}
  }
  return
 }
 if([1,4,8,11].includes(stage)){moveSpeed=0;return}
 let dx=+k('KeyD')-k('KeyA'),dz=+(k('KeyW')||k('ArrowUp'))-(k('KeyS')||k('ArrowDown'))
 let mag=hypot(dx,dz),running=k('ShiftLeft')||k('ShiftRight'),cro=k('KeyC')||k('ControlLeft')
 p.crouch=mix(p.crouch,cro?.596:0,clamp(dt*12))
 let x=p.x,z=p.z,spd=cro?2.233:running?7.31:4.391
 if(mag){
  x+=dt*spd*(dx*cos(p.yaw)+dz*sin(p.yaw))/mag
  z+=dt*spd*(dx*sin(p.yaw)-dz*cos(p.yaw))/mag
 }
 if(p.vy||p.jump){p.vy-=dt*15.25;p.jump+=p.vy*dt;if(p.jump<=0){p.jump=p.vy=0}}
 x=clamp(x,-17.61,16.85);z=clamp(z,-55.257,54.24)
 function circle(cx,cz,rad){
  let u=x-cx,v=z-cz,d=hypot(u,v)
  if(d<rad&&d>.0001){x=cx+rad*u/d;z=cz+rad*v/d}
 }
 function rect(l,h,b,f){
  if(x>l&&x<h&&z>b&&z<f){
   let k=min(x-l,h-x,z-b,f-z)
   if(k===x-l)x=l;else if(k===h-x)x=h;else if(k===z-b)z=b;else z=f
  }
 }
 for(let o of w.solid)circle(o.x,o.z,o.r+.315)
 for(let o of [w.jeep,w.escort,w.escort2]){if(!o.visible)continue;rect(o.position.x-1.281,o.position.x+1.281,o.position.z-1.856,o.position.z+1.856)}
 rect(-3.3,3.3,38.42,41.58);rect(-11.16,-4.84,-33.692,-30.43)
 for(let o of [w.general,w.dillon])circle(o.position.x,o.position.z,.695)
 rect(-2.34,1.435,-39.37,-38.63);rect(5.93,15.364,-39.37,-38.63)
 rect(-2.336,-1.665,-53.32,-38.6);rect(14.66,15.314,-53.32,-38.6);rect(-2.23,15.42,-53.32,-52.657)
 rect(6.91,7.694,-42.315,-39);rect(6.91,7.694,-53,-47.42)
 rect(1.263,5.974,-46.907,-44.019);rect(9.088,13.455,-50.237,-48.109)
 rect(-2.031,.098,-50,-44);rect(13.349,14.242,-49.845,-47.85);rect(7.494,11.997,-52.99,-51.218)
 const delta=hypot(p.x-x,p.z-z)
 p.bob+=delta*1.85;moveSpeed=mix(moveSpeed,delta/max(.0001,dt),clamp(10*dt));foot+=delta
 if(foot>1.64&&p.jump===0){foot=0;sound('step',sin(p.bob)*.2,cro?.3:.64)}
 p.x=x;p.z=z;p.y=floor(x,z)+p.head-p.crouch+p.jump
 if(stage===6&&hypot(x-3.6,z+43.49)<1.732)enter(7)
 if(stage===9&&hypot(x-10.7,z+47.88)<3.136){
  enter(10);speech([6],()=>{})
 }
}
function updateWorld(dt){
 w.clock.value=now;w.shutters(p.z,stage)
 let inAir=stage<2||stage===18,inside=p.z< -39&&p.z> -53&&p.x> -2&&p.x<15
 w.cabin.visible=inAir;w.cabin.position.set(p.x,p.y,p.z);w.cabin.rotation.y=stage===18?PI:0
 w.inbound.visible=stage>=2;w.exitBird.visible=stage!==18
 if(stage>=2&&stage<=3){w.inbound.position.set(0,.14,40);w.inbound.rotation.set(0,-1.57,0)}
 if(stage===11)w.grip(grip,t)
 w.clasp.visible=stage===11;w.dillon.userData.arms[0].upper.visible=stage!==11
 let g=w.general,d=w.dillon
 let pace=0
 if(stage>=6){
  let dest=V(3.845,.624,-47.374)
  if(g.position.z> -43.5)dest=V(.783,.624,-43.878)
  else if(g.position.x<1.274&&g.position.z> -47.09)dest=V(.724,.624,-47.33)
  pace=walkTo(g,dest,2.16,dt)
 }
 g.userData.mask.visible=stage<7
 pose(g,now,pace,speak?.who==='General',false,speak?.who==='General')
 let dp=0
 if(stage>=14){
  let pt=d.position.x>7.86?V(7.727,.624,-45.793):V(6.405,.624,-46.748)
  dp=walkTo(d,pt,1.983,dt,-.431)
 }
 if(stage>=9&&stage<14)d.rotation.y=mix(d.rotation.y,stage===11?0:clamp(atan2(p.x-d.position.x,p.z-d.position.z),-1.5,1.3),clamp(dt*6))
 pose(d,now+1,dp,speak?.who==='Dillon',stage<9,speak?.who==='Dillon'&&stage!==11)
 if(speak)for(const actor of [g,d])actor.userData.fit?.(actor.userData.name===speak.who?speak.voice:0,now)
 if(stage>6&&pace===0)g.rotation.y=clamp(atan2(p.x-g.position.x,p.z-g.position.z),-1.1,1.1)
 w.signal.visible=stage===8;w.signal.material.opacity=.675+.31*sin(t*5.36)
 for(let j=0;j<5;j++){
  let o=w.crew[j],walk=0
  o.visible=stage>0&&stage!==18
  if(!o.visible)continue
  if(stage===1){
   let dt0=elapsed-j*.33,dist=clamp(dt0/3.53)
   o.position.set(mix(-1.98+j*.98,j<3?-6+j*1.26:5.4+(j-3)*1.414,ease(dist)),0,37.9-7.86*dist)
   o.visible=dt0>=0;walk=dist<1?1:0;o.rotation.y=PI
  }else if(stage===2){
   let pt=j<3?V(-6+j*1.26,0,29.81):V(5.4+(j-3)*1.414,0,30.037)
   walk=walkTo(o,pt,3.292,dt,PI)
  }else if(stage<=4){
   let car=j<3?w.escort:w.escort2,dx=j<3?(j-1)*.53:(j-3)*.723-.358
   o.position.set(car.position.x+dx,.513,car.position.z+1.012);o.rotation.y=PI
  }else if(stage<17){
   let dest=V(-4.38-j*.973,0,-26.8-(j%2)*1.321)
   if(o.position.z> -12)o.position.set(1+j*.5,0,-20+j)
   walk=walkTo(o,dest,2.077,dt,PI)
  }else{
   walk=walkTo(o,V(-8.32+j*.2,0,-30.841),2.493,dt,PI)
   if(d2(o.position,V(-8,0,-31))<1.332)o.visible=false
  }
  pose(o,now+j,walk,false,stage===3||stage===4)
 }
 if(stage>=3&&stage<=5){
  for(let [i,car] of [w.escort,w.escort2].entries()){
   let z=w.jeep.position.z+7.44+i*6.69;car.position.set(road(z),0,z)
   car.rotation.y=PI-.187*cos((z+30)*.127)
  }
 }
 if(stage>5){w.escort.position.set(road(-20),0,-20);w.escort2.position.set(road(-13),0,-13)}
 if(mode==='play'){
  rotor-=dt
  if(rotor<=0&&stage<6){
   rotor=stage===3?.133:.107
   let distance=min(hypot(p.x,p.z-40),hypot(p.x+8,p.z+32))
   if(inAir||distance<40||stage===3)sound('rotor',.18,inAir?.52:stage===3?.35:.22*clamp(1-distance/39)*(inside?.142:1))
  }
  if(t>beep){beep=t+3.67;if(!inside&&stage<5)sound('bird',-.64,.273)}
 }
 for(let fn of w.updates)fn(now,dt)
}
function camera(dt){
 let inAir=stage===0||stage===18,foot=!inAir&&![1,3,4,8,11].includes(stage)
 shake=max(0,shake-dt*.317)
 let bob=foot?cos(p.bob*2)*.023*clamp(moveSpeed/4):inAir?.041*sin(now*2.11):0
 let roll=(inAir?.009*sin(now*1.3):foot?.008*sin(p.bob)*clamp(moveSpeed/4):0)+shake*sin(t*39)
 cam.position.set(p.x,p.y+bob,p.z);cam.rotation.set(p.pitch,-p.yaw,roll,'YXZ')
 let target=stage===8?62:stage===11?59:look?42:68
 if(abs(cam.fov-target)>.04){cam.fov=mix(cam.fov,target,clamp(dt*12));cam.updateProjectionMatrix()}
 cameraMode=follow(w,cam,p,stage,now,moveSpeed,config.third,speak,transition,look)
 if(config.cinema&&speak&&director.frame(cam,speak,stage,now,grip))cameraMode='dialogue'
 cam.updateMatrixWorld(true);w.sky.position.copy(cam.position)
}
function step(dt){
 now+=dt
 advanceMix(dt,!!speak)
 if(mode!=='play')return
 director?.reset();t+=dt;elapsed+=dt;noticeTime-=dt;pulse=max(0,pulse-dt)
 if(transition)transitions(dt);else steer(dt)
 if(mode!=='play')return
 if(localPack()&&stage<=5&&mode==='play'&&!audioStatus())cue('porch',0,.34,false,'ambient',Infinity,true)
 if(stage===11){
  cycle+=dt*(grip>=1?0:2.821);needle=.5-.497*cos(cycle)
  if(grip>=1&&!speak&&!markTimer){
   markTimer=1;speech([8,9],()=>{enter(12);sound('confirm')})
  }
 }
 talk(dt);guide();updateWorld(dt);camera(dt)
}

const canUse=()=>({1:999,2:3.4,4:999,5:3.33,7:3.2,8:999,10:2.75,12:3.62,13:4.35,14:3.23,15:4.24,16:4.62,17:3.83}[stage]||0)>dist
const verbs={1:'Disembark',2:'Board the jeep',4:'Step out',5:'Speak to the General',7:'Examine the chart',8:'Confirm the crash site',10:'Clasp hands',12:'Talk to Dillon',13:'Explain your mission',14:'Ask for orders',15:'Go over the plan',16:'Speak to the General',17:'Board the helicopter'}
let hudKey=''
function hud(){
 $('hud').classList.toggle('scene',cameraMode==='dialogue')
 txt('section','01    /    '+task[0]);txt('goal',task[1])
 txt('how',speak&&stage!==11?'':config.guide?task[2]:'')
 const a=goal.clone().project(cam),d=face(goal)
 let x=a.x,y=a.y
 if(a.z>1||a.z< -1){x=sin(d.yaw-p.yaw)>0?5:-5;y=0}
 let edge=abs(x)>.876||abs(y)>.682
 if(edge){let s=max(abs(x)/.876,abs(y)/.682);x/=s;y/=s}
 let el=$('target')
 el.hidden=!config.guide||!!speak||!!transition||[1,4,11,18].includes(stage)
 el.classList.toggle('edge',edge);el.style.left=(50+x*50)+'%';el.style.top=(50-y*50)+'%'
 q('#target i').style.transform=edge?'rotate('+(atan2(-y*innerHeight,x*innerWidth)*180/PI+45)+'deg)':'rotate(45deg)'
 q('#target i').style.opacity=aimErr()<.052&&!edge?.32:1
 txt('range',stage===8?'Signal':via?'Exit':Math.round(dist)+' m')
 $('focus').hidden=stage===11||!!transition||cameraMode!=='first'
 $('focus').classList.toggle('active',stage===8&&aimErr()<.112)
 let tip=''
 if(!transition&&!speak&&stage!==11){
  if(canUse())tip='E   /   '+verbs[stage]
  else if([0,3,18].includes(stage)&&p.speed<.7)tip='Hold W   /   '+(stage===0?'Fly towards the beach':stage===3?'Drive along the shore':'Lift off')
 }
 if(noticeTime>0&&stage!==11&&!speak)tip=notice
 txt('tip',tip)
 txt('subtitle',speak&&config.captions?speak.text:'')
 const speaker=config.names&&config.captions&&speak?.text?voiceLabel(speak.focus,cameraMode==='dialogue'&&director.reaction):''
 if($('subtitle').dataset.voice!==speaker)$('subtitle').dataset.voice=speaker
 $('timing').hidden=stage!==11||grip>=1
 if(stage===11){
  q('#track i').style.left=100*needle+'%';q('#grip i').style.width=grip*100+'%'
  txt('cue',noticeTime>0?notice:('SPACE    /    PRESS ON GREEN     '+streak+' OF 4'))
 }
 let flight=stage===0||stage===18,ride=stage===3
 txt('trip',flight?'Altitude  '+Math.round(p.y-1.53)+' m':ride?'Convoy':'Dutch')
 txt('speedName',flight||ride?'Speed':'')
 txt('speed',flight||ride?Math.round(p.speed*3.6)+' km/h':'')
 let hot=speak&&(stage!==11||grip>=1)?'Enter|Advance dialogue,V|Subtitles,B|Camera':stage===11?'Space|Grip,B|Camera':flight||ride?'W|Forward,A D|Steer,S|Brake,Q|Focus':stage===8?'Q|Focus,E|Select':'WASD|Move,Shift|Sprint,Q|Focus,E|Use'
 if(!speak&&![8,11].includes(stage))hot+=',T|Camera'
 if(!speak&&stage!==11)hot='Drag|Look,'+hot
 if(!config.guide)hot=''
 if(hot!==hudKey){$('keys').innerHTML=hot?hot.split(',').map(s=>'<span><kbd>'+s.split('|')[0]+'</kbd>'+s.split('|')[1]+'</span>').join(''):'';hudKey=hot}
}
function draw(){
 if(!w||!cam)return
 r.render(w.scene,cam)
 if(mode==='play')hud()
}
function resize(){
 let aspect=innerWidth/innerHeight
 r.setPixelRatio(config.quality*min(1,Math.sqrt(2360000/(innerWidth*innerHeight))))
 r.setSize(innerWidth,innerHeight);cam.aspect=aspect;cam.updateProjectionMatrix();draw()
}
function release(){keys.clear();look=false;drag=null}
function panel(type,body){
 volume(0)
 mode=type;release();silence();ambient(0);if(type==='end')cue(null,0,2.7);else pauseMix();$('hud').hidden=true;$('panel').hidden=false;$('panel').className=type==='start'?'':'pause'
 $('panel').innerHTML=body
}
const btn=(id,title,icon='›',top=false)=>'<button class="btn '+(top?'primary':'')+'" id="'+id+'"><span>'+icon+'</span>'+title+'</button>'
const openExpedition=(chapter='levels')=>{silence();clearMix();runtime.navigate(chapter)}
const over=str=>'<div class="meta over"><i class="dots"></i>'+str+'</div>'
const full=()=>{try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{})}catch{}}
function home(){
 clearMix();init(0)
 panel('start','<div>'+over('Level 01 &nbsp; / &nbsp; Central America')+'<h1>PREDATOR</h1><div class="title"><b>01</b><i></i>The briefing</div><p class="summary">Lead Dutch’s team ashore. Meet the General and find out why he called you in.</p><div class="actions">'+btn('start','Play level','▶',true)+(checkpoint?btn('continue','Continue from checkpoint','↻'):'')+btn('chapters','Level select','↗')+btn('settings','Controls & sound','≡')+'</div></div><div class="foot meta"><button id="fullscreen"><kbd>F</kbd>Fullscreen</button><button id="toggleMute"><kbd>M</kbd>Sound '+(config.quiet?'off':'on')+'</button></div>')
 click('start',()=>play(0));if(checkpoint)click('continue',()=>play(checkpoint))
 click('chapters',()=>openExpedition());click('settings',()=>settings('start'));click('fullscreen',full);click('toggleMute',mute)
 renderMenu()
}
function renderMenu(){
 cam.position.set(-25,7.86,46.7)
 cam.lookAt(3,2.132,33.49);cam.fov=56;cam.updateProjectionMatrix()
 w.sky.position.copy(cam.position);w.cabin.visible=false;w.inbound.visible=true
 w.inbound.position.set(0,.14,40);w.inbound.rotation.set(0,-1.57,0);w.dutch.visible=false
 w.crew.forEach((o,i)=>{o.visible=true;o.position.set(-3+i*.73,0,37.17-i*.43);pose(o,now+i,.66)})
 for(let fn of w.updates)fn(now,.016)
 draw()
}
function play(start=null){
 try{localStorage.setItem('p87-field-briefing','true')}catch{}
 audioInit();if(start!==null){init(start);checkpoint=start;save();clearMix();coastSound(start,true)}
 resumeMix(config)
 mode='play';volume(config.quiet?0:config.volume);$('hud').hidden=false;$('panel').hidden=true
 w.cabin.visible=stage===0||stage===1||stage===18
 ambient(localPack()?0:.208*config.ambience);last=performance.now();playVoice()
 updateWorld(0);camera(0);draw()
}
function finish(){
 checkpoint=0;save()
 try{
  const done=JSON.parse(localStorage.getItem('p87-field-completed')||'[]')
  if(!done.includes('base')){done.push('base');localStorage.setItem('p87-field-completed',JSON.stringify(done))}
  localStorage.setItem('p87-field-briefing','false')
  const previous=JSON.parse(localStorage.getItem('p87-field-save'))
  if(previous?.zone==='orbit')localStorage.removeItem('p87-field-save')
 }catch{}
 panel('end','<div>'+over('Level 01 &nbsp; / &nbsp; Complete')+'<h2>Orders received</h2><p class="summary">The squad is airborne. Dillon is coming with you.</p><div class="actions">'+btn('nextAir','Continue to level 02','▶',true)+btn('again','Play again','↻')+btn('menu','Main menu')+'</div></div>')
 click('nextAir',()=>openExpedition('afterbriefing'));click('again',()=>play(0));click('menu',home)
}
function pause(){
 if(mode!=='play'&&mode!=='settings')return
 panel('pause','<div>'+over('Level 01 &nbsp; / &nbsp; Paused')+'<h2>The briefing</h2><p class="summary">'+task[1]+'<br>'+task[2]+'</p><div class="actions">'+btn('resume','Resume','▶',true)+btn('retry','Restart checkpoint','↻')+btn('again','Restart level','↻')+btn('settings','Controls & sound','≡')+btn('menu','Main menu')+'</div></div>')
 click('resume',()=>play());click('retry',()=>play(checkpoint));click('again',()=>play(0));click('settings',()=>settings('pause'));click('menu',home)
}
function mute(){
 config.quiet=!config.quiet;volume(config.quiet?0:config.volume);setMix(config);save();playVoice()
 if(mode==='start')$('toggleMute').innerHTML='<kbd>M</kbd>Sound '+(config.quiet?'off':'on')
 if(mode==='play')msg(config.quiet?'Sound off':'Sound on')
}
function settings(from){
 returnTo=from
 let binds=[['Move or drive','WASD'],['First / third person','T'],['Look around','Drag','← →','PgUp PgDn'],['Focus on the objective','Q'],['Use / confirm','E'],['Grip during the handshake','Space','Click'],['Sprint / crouch / jump','Shift','C','Space'],['Zoom','Hold right mouse'],['Advance dialogue','Enter'],['Pause / fullscreen','P','F']]
 panel('settings','<div id="settings"><h2>Controls & sound</h2>'+binds.map(([a,...b])=>'<div class="row"><span>'+a+'</span><span>'+b.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span></div>').join('')+'<div id="prefs"></div><br>'+btn('back','Back','‹',true)+'</div>')
 const slide=(name,label,low,high)=>{
  let row=document.createElement('label');row.className='row'
  row.innerHTML='<span>'+label+'</span><input type="range" min="'+low+'" max="'+high+'" value="'+config[name]+'" step=".05"><b></b>'
  let inp=row.querySelector('input'),output=row.querySelector('b')
  const value=()=>{output.textContent=Math.round(config[name]*100)+'%'}
  inp.oninput=()=>{config[name]=+inp.value;value();if(name==='volume'||name==='music'||name==='ambience')config.quiet=false;setMix(config);volume(config.quiet?0:config.volume);if(name==='quality')resize();save()}
  value();$('prefs').append(row)
 }
 const toggle=(name,label)=>{
  let b=document.createElement('button');b.className='row'
  const update=()=>b.innerHTML=label+'<b>'+(config[name]?'On':'Off')+'</b>'
  b.onclick=()=>{config[name]=!config[name];save();update()};update();$('prefs').append(b)
 }
 slide('volume','Master volume',0,1);slide('music','Local score',0,1);slide('ambience','Ambience',0,1);slide('sens','Mouse speed',.25,2.2);slide('quality','Render scale',.5,1)
 toggle('captions','Subtitles');toggle('names','Speaker names');toggle('guide','Hints and markers');toggle('third','Third-person view');toggle('cinema','Dialogue camera')
 libraryPanel($('settings'),()=>{
  silence();clearMix();decodeId++;buffer=null;voiceCtx?.close().catch(()=>{});voiceCtx=null
  if(from==='pause')coastSound(stage,true)
 })
 click('back',()=>from==='pause'?pause():home())
}
function moveView(dx,dy){
 if(mode!=='play'||transition)return
 if(speak&&(abs(dx)+abs(dy))>.1)speak.free=true
 let amount=.002271*config.sens*(look?.49:1)
 p.yaw+=dx*amount;p.pitch=clamp(p.pitch-dy*amount,-1.526,1.433)
}
runtime.listen(window,'keydown',e=>{
 let k=e.code
 if(e.repeat||e.altKey||e.metaKey)return
 if(k==='KeyF'){full();return}
 if(k==='KeyM'){mute();return}
 if(k==='KeyV'){config.captions=!config.captions;save();return}
 if(k==='KeyH'){config.guide=!config.guide;save();return}
 if(k==='Escape'||k==='KeyP'){
  if(mode==='play')pause();else if(mode==='pause')play();else if(mode==='settings')$('back').click()
  return
 }
 if(mode!=='play'){
  if(k==='Enter'&&document.activeElement?.tagName!=='BUTTON')q('.primary')?.click()
  return
 }
 e.preventDefault();keys.add(k)
 if(k==='KeyB'){config.cinema=!config.cinema;if(speak)speak.free=false;save();msg(config.cinema?'Dialogue camera on':'Dialogue camera off',1)}
 if(speak&&['KeyT','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','PageUp','PageDown','KeyQ'].includes(k))speak.free=true
 if(k==='KeyT'){config.third=!config.third;save();msg(config.third?'Third person':'First person',.83)}
 if(k==='KeyE')use()
 if(k==='Enter')skipLine()
 if(k==='Space'){
  if(stage===11)hit()
  else if([2,5,6,7,9,10,12,13,14,15,16,17].includes(stage)&&!p.jump)p.vy=4.95
 }
})
runtime.listen(window,'keyup',e=>keys.delete(e.code))
// Standard in-window drags only. The system pointer stays visible and unconfined.
runtime.listen(window,'mousedown',e=>{
 if(mode!=='play'||e.target!==r?.domElement||![0,2].includes(e.button))return
 drag={x:e.clientX,y:e.clientY,total:0,button:e.button,stage}
 look=e.button===2
 if(e.button===0&&stage===11)hit()
 if(e.button===2&&speak)speak.free=true
 e.preventDefault()
})
runtime.listen(window,'mousemove',e=>{
 if(!drag)return
 if(!(e.buttons&(drag.button===0?1:2))){drag=null;look=false;return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.total+=hypot(dx,dy)
 if(hypot(dx,dy)<max(220,innerWidth*.24))moveView(dx*1.56,dy*1.56)
})
runtime.listen(window,'mouseup',e=>{
 const last=drag;drag=null;look=false
 if(!last||last.button!==0||last.total>5||e.button!==0||mode!=='play'||e.target!==r?.domElement)return
 if(last.stage===8&&stage===8&&!speak&&!transition){
  const pin=goal.clone().project(cam)
  if(pin.z<1&&pin.z> -1&&hypot(e.clientX-(1+pin.x)*innerWidth*.5,e.clientY-(1-pin.y)*innerHeight*.5)<max(26,innerHeight*.05)){
   const a=face(goal);p.yaw=a.yaw;p.pitch=a.pitch
  }
  use()
 }
})
runtime.listen(document,'mouseleave',()=>{drag=null;look=false})
runtime.listen(window,'blur',()=>{if(mode==='play'&&!manual)pause()})
runtime.listen(window,'resize',()=>{if(r&&cam)resize()})
click('pause',pause)
const round=x=>Math.round(x*100)/100
window.render_game_to_text=()=>JSON.stringify({mode,stage,camera:cameraMode,shot:director?.shot,subject:speak?.who,speaker:speak?.focus||'',jaw:speak?.voice||0,voiceTime:speak?.u??null,task:task?.[1],hint:task?.[2],axes:'X east, -Z inland, Y up. metres. yaw 0 looks inland, positive right',player:{x:round(p.x),y:round(p.y),z:round(p.z),yaw:round(p.yaw),pitch:round(p.pitch),speed:round(p.speed),jump:round(p.jump)},time:round(t),goal:{x:goal.x,y:goal.y,z:goal.z,via,distance:round(dist),aimError:round(aimErr()),use:canUse()},speech:speak?.list[speak.i]??null,subtitle:speak?.text,grip,needle:round(needle),checkpoint,transition:!!transition,lock:false,drag:!!drag,music:audioStatus(),readyAudio:!!buffer})
function sim(seconds){
 let n=max(1,Math.ceil(seconds*60))
 for(let i=0;i<n;i++)step(seconds/n)
 if(mode==='play')draw()
}
window.advanceTime=ms=>{manual=true;sim(ms/1000)}
function loop(n){
 let dt=clamp((n-last)/1000,0,.097);last=n
 if(mode==='play'&&!manual)sim(dt)
 else if(mode==='end'&&!manual)advanceMix(dt)
 else if(mode==='start'&&!manual){now+=dt;if(++frame%3===0)renderMenu()}
 runtime.frame(loop)
}
try{
 r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 $('view').append(r.domElement);r.domElement.oncontextmenu=e=>e.preventDefault()
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
 cam=new T.PerspectiveCamera(68,16/9,.032,468)
 w=createCoast();addPlayer(w);rigGrip(w);director=dialogueDirector(w);resize();home()
 T.DefaultLoadingManager.onLoad=()=>{r.shadowMap.needsUpdate=true;draw()}
 runtime.frame(loop)
}catch(e){
 $('panel').textContent='The level could not start. Open it in Chrome or Edge with graphics acceleration. '+e.message;console.error(e)
}

return ()=>{
 mode='closed';release();silence();clearMix();ambient(0);volume(0)
 decodeId++;voiceCtx?.close().catch(()=>{})
 T.DefaultLoadingManager.onLoad=undefined
 if(w?.scene)dispose(w.scene)
 r?.dispose();r?.forceContextLoss()
}
}
