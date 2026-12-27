import * as T from 'three'
import {V,PI,group,stick,cyl,sin,cos,mix,clamp,abs,max,min,atan2,d2,animateLight} from './geom.js'
import {pose} from './cast.js'
import clips from './level-voices.json'
const ease=x=>clamp(x)**2*(3-2*clamp(x)),up=V(0,1,0)
const face=(a,b)=>atan2(b.position.x-a.position.x,b.position.z-a.position.z)
const point=(a,h=1.64)=>V(0,h,.081).applyMatrix4(a.matrixWorld)
const take=(cam,x,y,target,roll=0)=>{
 cam.position.copy(x);cam.fov=y;cam.lookAt(target);cam.rotateZ(roll);cam.updateProjectionMatrix()
}
const screenHeight=(h,d)=>2*Math.atan2(h*.5,d)*180/Math.PI
// Dialogue framing follows cuts timed against the local copy. All positions are world space.
const shots=[
 [236.51,'general',1],[239.447,'dutch',-1],[241.282,'gOver',1],
 [243.23,'chart',1],[246.41,'gOver',1],[250.66,'dOver',-1],[254.25,'pin',1],
 [256.42,'dOver',-1],[257.63,'pin',-1],[259.30,'dOver',-1],[261.22,'gOver',1],
 [267.26,'dOver',-1],[271.35,'general',1],[274.60,'reveal',-1],[277.07,'turn',1],
 [280.48,'dillon',1],[282.49,'dutch',-1],[284.2,'two',-1],[287.12,'bOver',1],
 [291.749,'hands',1],[293.097,'dOver',-1],[297.171,'bOver',1],[299.17,'hands',-1],[301.008,'dOver',-1],
 [303.30,'bOver',1],[305.55,'hands',1],[306.931,'bOver',1],[307.93,'dOver',-1],
 [309.26,'bOver',1],[312.02,'dOver',-1],[313.52,'dOver',-1],[314.98,'track',-1],
 [323.86,'dillon',1],[328.13,'two',1],[332.71,'dutch',-1],[337.795,'dillon',1],
 [339.255,'general',1],[340.75,'dutch',-1],[343.59,'gOver',1],[346.30,'bOver',1],
 [349.265,'general',1],[351.60,'bOver',1],[352.935,'dutch',-1],[356.23,'dillon',1],
 [364.44,'dutch',-1],[366.115,'bOver',1],[371.58,'dutch',-1],[375.416,'gOver',1],
 [378.21,'dillon',1],[381.46,'dutch',-1],[384.5,'dillon',1],[386.51,'dutch',-1],[389.805,'pin',1],[392,'end',0]]
export function dialogueDirector(w){
 const A=w.dutch,G=w.general,B=w.dillon
 const marker=group(w.scene)
 const tip=V(4.212,1.664,-45.854)
 marker.position.copy(tip)
 stick(marker,0x30362b,V(0,.006,0),V(-1.087,.844,-.625),.012,.023,14)
 stick(marker,0xd5b470,V(0,.002,0),V(-.088,.067,-.05),.006,.013,14)
 marker.visible=false
 const lamp=animateLight(w.scene,0xffceaa,0,V(),5),rim=animateLight(w.scene,0x9acaea,0,V(),5)
 let saved=[],shot=null,reaction=false
 const reset=()=>{
  if(!saved.length)return
  for(let [a,pt,rot,head,left,right,vis] of saved){
   a.position.copy(pt);a.rotation.copy(rot);a.userData.head.visible=head;a.visible=vis
   a.userData.chest.rotation.x=0;a.userData.arms[0].upper.visible=left;a.userData.arms[1].upper.visible=right
  }
  saved=[];lamp.intensity=rim.intensity=0;shot=null;reaction=false;marker.visible=false
 }
 function frame(cam,s,stage,now,grip){
  reset()
  if(!s||s.free)return false
  const t=230+clips[s.list[s.i]].a+s.u
  let i=0
  while(i<shots.length-2&&shots[i+1][0]<=t)i++
  const [start,cut,sign]=shots[i]
  // Preserve detail shots and the doorway reveal. Portraits follow the active turn.
  const portraitRole={general:'General',gOver:'General',dutch:'Dutch',dOver:'Dutch',dillon:'Dillon',bOver:'Dillon'}
  const framing=s.focus||s.who,subject=portraitRole[cut]
  let kind=cut
  if(framing&&subject&&subject!==framing&&(t>=280.48||t<272)){
   const over=cut.endsWith('Over')
   kind=framing==='General'?(over?'gOver':'general'):framing==='Dillon'?(over?'bOver':'dillon'):(over?'dOver':'dutch')
  }
  // The General listens before the camera reveals the speaker through the doorway.
  reaction=!!subject&&kind===cut&&!!framing&&subject!==framing
  shot=kind
  const u=ease((t-start)/(shots[i+1][0]-start)),slide=u-.5
  const yard=t<243.18,office=t>=280&&t<339.21,contest=stage===11,orders=t>339
  const Q=office?B:G
  saved=[A,G,B].map(a=>[a,a.position.clone(),a.rotation.clone(),a.userData.head.visible,a.userData.arms[0].upper.visible,a.userData.arms[1].upper.visible,a.visible])
  A.visible=true;A.userData.head.visible=true;A.userData.mask.visible=false
  G.userData.mask.visible=yard
  const sideTalk=kind==='bOver'||kind==='dillon'||orders&&t>346&&t<370
  A.position.set(yard?3.61:office?10.684:3.876,yard?0:.624,yard?-35.635:office?-46.638:-43.891)
  G.position.set(yard?3.636:3.26,yard?.172:.624,yard?-37.18:-47.171)
  B.position.set(orders?6.16:10.706,.624,orders?-46.43:-47.882)
  if(office&&t>314.98){
   // The two men turn toward the doorway, then come up alongside one another.
   const k=ease((t-314.98)/3.5),v=ease((t-315)/11)
   A.position.x-=k*.37+v*1.53;B.position.x-=v*1.67;B.position.z+=k*.27
  }
  pose(A,now,0,s.who==='Dutch',false,false)
  pose(G,now,0,s.who==='General',false,false)
  pose(B,now,0,s.who==='Dillon',false,false)
  if(t<284.58&&!contest){
   let seat=1-ease((t-281.48)/2.621),b=B.userData
   b.hips.position.y-=.342*seat;B.position.z-=.214*seat
   b.chest.rotation.x=.057*seat+.38*sin(seat*PI)
   for(let i=0;i<2;i++){
    b.legs[i].leg.rotation.x=-1.495*seat;b.legs[i].knee.rotation.x=1.432*seat
    b.arms[i].upper.rotation.x=-.594*seat;b.arms[i].lower.rotation.x=-.248-.841*seat
   }
  }else B.userData.chest.rotation.x=0
  A.userData.chest.rotation.x=0
  if((t>243&&t<261.25||t>340.75&&t<343.59)&&!contest){
   A.userData.chest.rotation.x=.184
   A.userData.head.rotation.x=.314+.069*sin(now*3.465)
  }
  if(s.voice!==undefined){
   for(let actor of [A,G,B]){
    let a=actor.userData
    if(a.name!==s.who)continue
    a.mouth.scale.y=.0027+.0102*s.voice
    a.mouth.scale.x=.036+.006*s.voice
    a.teeth.visible=!a.fit&&s.voice>.42
    if(a.fit)a.fit(s.voice,now)
    a.head.rotation.x+=.026*sin(now*4.36)*s.voice
   }
  }
  const partner=office||sideTalk?B:G
  A.rotation.y=face(A,partner);G.rotation.y=face(G,A);B.rotation.y=face(B,A)
  if(kind==='turn')A.rotation.y=face(A,B)
  if(kind==='reveal'){A.rotation.y=face(A,B);B.rotation.y=face(B,A)}
  if(kind==='track'){A.rotation.y=-1.96+.19*u;B.rotation.y=-1.45+.406*u}
  if(kind==='pin'||kind==='chart'){G.userData.head.rotation.x=.26;A.userData.head.rotation.x=.32}
  if(contest){
   A.rotation.y=PI;B.rotation.y=0
   A.userData.arms[0].upper.visible=false;B.userData.arms[0].upper.visible=false
   A.userData.chest.rotation.x=.021+.04*grip;B.userData.chest.rotation.x=.015+.048*grip
  }
  for(let a of [A,G,B])a.updateMatrixWorld(true)
  const portrait=(actor,other,over=false)=>{
   let v=actor.userData.head.getWorldPosition(V()).add(V(0,-.02,0)),q=point(other,1.618),axis=q.clone().sub(v);axis.y=0
   let distance=axis.length();axis.normalize()
   let right=V(axis.z,0,-axis.x)
   let reach=over?distance+.832:min(1.31,distance*.702+.091)
   let across=(over?(distance>2?.593:.736):.399)*sign+.21*slide
   let pos=v.clone().addScaledVector(axis,reach).addScaledVector(right,across)
   pos.y+=over?.071+slide*.08:.019+.072*slide
   let target=v.clone().addScaledVector(right,sign*(over?-.095:.067)+slide*.069)
   target.y-=over?(contest?.064:.026):.009
   let frameHeight=(over?(contest?.661:.583):.492)*(1-.113*slide)
   take(cam,pos,screenHeight(frameHeight,pos.distanceTo(v)),target)
   return v
  }
  let focus
  if(kind==='pin'||kind==='chart'){
   marker.visible=true;marker.rotation.y=.39+.076*u;marker.position.y=1.64+.038*(1-u)
   const pin=kind==='pin',dest=V(4.155+.173*slide,1.699,-45.827-.108*slide)
   const pos=V(3.773+.367*slide,pin?2.69:3.371,pin?-45.066:-44.478)
   take(cam,pos,pin?38-6*u:52-8*u,dest,.038*sign)
   focus=dest
  }else if(kind==='reveal'){
   // Dolly through the arch, holding Dillon in the lamp light.
   focus=point(B,1.132)
   take(cam,V(4.29+u*.995,2.277+.091*u,-43.06-.325*u),21-5*u,focus.clone().add(V(.14,.032,(u-1)*.8)))
  }else if(kind==='turn'){
   focus=point(A,1.557)
   take(cam,V(5.176-.257*u,2.285,-45.21-.27*u),32,focus.clone().add(V(-.397,.02,-.15)))
  }else if(kind==='track'){
   focus=point(A,1.481).lerp(point(B,1.455),.52)
   take(cam,V(focus.x-2.16+.31*u,2.361-.086*u,focus.z+mix(.62,-.51,u)),32-5*u,focus)
  }else if(kind==='two'){
   focus=point(A,1.47).lerp(point(B,1.438),.53)
   take(cam,focus.clone().add(V(2.33*sign,.133+slide*.133,.786*slide)),36-7*u,focus)
  }else if(kind==='hands'){
   focus=V(10.684-grip*.15,2.208-grip*.207,-47.244-grip*.043)
   take(cam,focus.clone().add(V(.83*sign,.11+.1*slide,.42*slide)),28-4*u,focus)
  }else if(kind==='dOver'||kind==='dutch')focus=portrait(A,partner,kind==='dOver')
  else if(kind==='general'||kind==='gOver')focus=portrait(G,A,kind==='gOver')
  else focus=portrait(B,A,kind==='bOver')
  lamp.position.copy(cam.position).lerp(focus,.48).add(V(.51,.455,.11))
  rim.position.copy(focus).add(V(-.77,.56,-.79))
  lamp.intensity=yard?.55:kind==='pin'?.17:.37;rim.intensity=yard?1.21:1.616
  if(!yard&&(kind==='gOver'||kind==='dOver')&&t<274.6){
   lamp.position.set(focus.x+.159,focus.y-.39,focus.z+(kind==='gOver'?.327:-.315))
   lamp.intensity=.361
  }
  return true
 }
 return {reset,frame,get shot(){return shot},get reaction(){return reaction}}
}
