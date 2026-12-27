import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2,animateLight,d2} from './geom.js'
import {soldier,walk} from './actors.js'
import {stitch} from './patrol.js'
import {smoke} from './canopy.js'
import {sound} from './sound.js'
import {dialogue} from './conversation.js'
import {furnish} from './hut-scene.js'
import {hunterHead} from './hunter-rig.js'
import {rocketRun,collar,partLeaves} from './extra-action.js'
const steel=0x393e39,sand=0x9d8763,wood=0x715437,ropeC=0x8e774d,leather=0x211f19,green=0x50523b,brass=0xb38b44
const smooth=v=>clamp(v)*clamp(v)*(3-2*clamp(v))
const up=V(0,1,0)
function attach(w,o,x,z,y,winding=0){
 w.scene.add(o);o.position.set(x,w.floor(x,z)+y,z);o.rotation.y=winding;o.traverse(a=>a.castShadow=false);return o
}
function strand(o,a,b){
 const dir=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=dir.length();o.quaternion.setFromUnitVectors(up,dir.normalize())
}
function camera(w,eye,target,fov=42){w.sequence={eye,target,fov}}
function hold(w,a,pt){w.aim={a,pt}}
function local(w,x,z,y=0){return V(x,w.floor(x,z)+y,z)}
function place(w,a,x,z,yaw=0,height=0){
 let y=w.floor(x,z)+height,obj=a.obj;obj.visible=true
 obj.position.set(x,y,z);obj.rotation.y=yaw
 a.sh.position.set(x,w.floor(x,z)+.028,z);a.sh.visible=true
}
function charge(w,x,z,rx=0){
 let p=group(w.scene,x,w.floor(x,z)+.071,z);p.rotation.y=rx
 for(let j=0;j<2;j++){
  box(p,0x4d543a,(j-.5)*.237,0,0,.21,.128,.257,0,-.12)
  for(let s of [-1,1])box(p,leather,(j-.5)*.237+.073*s,.062,0,.022,.023,.275,0,-.12)
 }
 box(p,0x252626,0,.091,.011,.139,.066,.126)
 for(let j=0;j<5;j++)box(p,brass,0,.124,.025-.017*j,.091,.008,.007)
 stitch(p);return p
}
function dropped(w,x,z,turn=0){
 let p=group(w.scene,x,w.floor(x,z)+.068,z)
 p.rotation.y=turn;p.rotation.z=PI/2
 box(p,steel,0,0,0,.061,.109,.271)
 box(p,0x242623,0,-.017,-.225,.067,.122,.246,-.155)
 stick(p,steel,V(0,0,.087),V(0,0,.677),.024,.019)
 stick(p,0x202720,V(0,0,.126),V(0,0,.488),.046,.037)
 for(let j=0;j<9;j++)stick(p,steel,V(0,0,.126+j*.036),V(0,0,.146+j*.036),.05,.048)
 box(p,0x191c19,0,-.142,.036,.048,.201,.067,-.233)
 box(p,steel,0,-.111,-.078,.049,.151,.051,.259)
 stick(p,leather,V(0,.057,-.021),V(0,.107,.059),.02)
 stitch(p);return p
}
function casings(w,x,z,n=13){
 let group1=group(w.scene)
 for(let j=0;j<n;j++){
  let rnd=w.random,a=x+(rnd()-.5)*1.36,b=z+(rnd()-.5)*1.15,g=group(group1,a,w.floor(a,b)+.036,b)
  g.rotation.set(0,rnd()*PI,PI*.5)
  cyl(g,brass,0,.011,0,.012,.013,.07,9);cyl(g,0xceaa56,0,-.028,0,.014,.014,.008,9)
  cyl(g,0x3d311e,0,.047,0,.009,.009,.003,8)
 }
 stitch(group1)
}
function tethers(w,x,z,height=1.13){
 const g=group(w.scene,x,w.floor(x,z)+height,z)
 for(let i=-3;i<=3;i++)rope(g,ropeC,[V(-.491,.031*i,0),V(-.241,.031*i,.419),V(.141,.032*i,.467),V(.466,.033*i,.073)],.018,6)
 stitch(g);return g
}
function spoor(w,x,z,h=0){
 const p=group(w.scene,x,w.floor(x,z)+h,z),neon=flat(0xb3fc19)
 for(let j=0;j<16;j++){
  let a=w.random(),b=w.random(),d=(a-.5)*.51
  ell(p,neon,d,b*.15+.041,.28*cos(a*23),.009+.031*b,.013,.026+.051*b)
 }
 glow(p,w.m.lightMap,0x86ea0f,0,.086,.01,1.61,.539);batch(p);return p
}
function firstPatrol(w,add,item){
 const z=w.zid,scene=w.scene,p=w.staticG,at=(x,z,y)=>local(w,x,z,y),frame=w.playback
 if(z==='wreck'){
  const drops=w.crew.slice(0,3),poncho=w.crew.find(e=>e.name==='Poncho'),plane=w.wreck
  let anchor=plane.localToWorld(V(1.553,.931,.316)),ground=at(3,-8,.071)
  const cord=stick(scene,ropeC,anchor,ground,.024)
  const axis=V(1,0,0).transformDirection(plane.matrixWorld)
  for(let i=0;i<4;i++){
   let base=at(3.11,-8,.1+i*.018)
   rope(p,ropeC,Array.from({length:24},(_,j)=>base.clone().add(V(.247*cos(j*TAU/23),0,.192*sin(j*TAU/23)))),.014,5)
  }
  let wreckage=group(scene,1,w.floor(1,-8)+.039,-8)
  for(let j=0;j<16;j++){
   let a=j/16*TAU
   const x=.318*cos(a),y=.325+.311*sin(a)
   box(wreckage,j%3?0x384439:0x1d221e,x,y,0,.126,.071,.68+w.random()*.233,.21*cos(a),.076*sin(a),a+PI/2)
   stick(wreckage,steel,V(x,y,.33),V(x*1.18,y+.058,.5+w.random()*.16),.019,.004)
  }
  box(wreckage,0xaa3928,0,.683,-.023,.106,.018,.54)
  for(let i=0;i<6;i++)rope(wreckage,i%2?0x2a291f:0x75503d,[V(.14,.262,.261),V(.22,.033,.614),V(.481,.026,.831+.099*i)],.011)
  stitch(wreckage)
  // Cracked glazing and loose cables are in cabin space so they follow the roll of the wreck.
  const glass=group(plane)
  for(let s of [-1,1]){
   for(let i=0;i<8;i++){
    let a=i*TAU/8
    let u=.389*s,x=.163*cos(a),y=.296*sin(a)
    rope(glass,0x969d92,[V(u,1.844,3.146),V(u+x*.28,1.819+y*.6,3.159-y*.38),V(u+x,1.816+y,3.122-y*.49)],.004,4)
   }
   rope(glass,leather,[V(s*1.046,2.02,.019),V(1.243*s,.784,.119),V(s*.724,-.586,-.278),V(s*.957,-1.142,.154)],.016)
  }
  stitch(glass)
  frame.push(g=>{
   const a=g.active
   if(g.stage<2){
    const lift=smooth((g.t-2.7)/4.7);w.insertion.position.y=13.383+17*lift;w.insertion.position.z=17+24*lift
    w.insertion.visible=lift<1;w.rope.visible=lift<.29
    for(let i=0;i<3;i++){
     let e=drops[i],t=clamp((g.t-.414*i)/2.999)
     if(t<1){
      place(w,e,i===2?.34:i?1.21:-1.21,16.44+.51*min(1,i),PI+.22*i,10.666*(1-t))
      walk(e.obj,g.t*4,.34,{time:g.t,climb:true})
     }
    }
   }else w.insertion.visible=w.rope.visible=false
   if(g.stage>=6&&g.stage<=8){
    let k=a.tag==='ropeUp'?g.progress*.237:a.tag==='pilots'?g.talking?1:.23+.77*smooth(g.progress*1.2):1-smooth((g.t-g.stageStart)*.497)
    const q=ground.clone().lerp(anchor,k).addScaledVector(axis,.699*k)
    place(w,poncho,q.x+.36,q.z+.112,-2.4,q.y-w.floor(q.x+.36,q.z+.112)+.061)
    walk(poncho.obj,g.t*6,.13+.38*sin(k*PI),{time:g.t,climb:true})
    if(g.talking&&a.tag==='pilots'&&g.voiceTime<3.96){
     const v=poncho.obj.userData.head.getWorldPosition(V())
     const eye=plane.localToWorld(V(4.864-.224*g.voiceTime,.932,2.282-.254*g.voiceTime))
     camera(w,eye,v.clone().lerp(anchor,.165),43)
    }
    if(a.tag==='pilots'){
     hold(w,a,anchor.clone().add(V(0,.823,0)))
     if(!g.talking&&g.progress>.047&&g.keys.has('KeyQ')){
      const eye=plane.localToWorld(V(4.712+.39*g.progress,-.046,3.391-.41*g.progress)),target=anchor.clone().lerp(poncho.obj.position,.27)
      camera(w,eye,target,52)
     }
    }
   }
  })
 }else if(z==='trail'){
  casings(w,3,-13,24);dropped(w,3.48,-13.64,1.023)
  const rigs=[]
  for(let j=0;j<3;j++){
   let x=-3.27+j*1.44,top=at(x,-15,6.56),a=group(scene)
   const tired=0x452a22,dark=0x311c18
   for(let d of [-1,1]){
    stick(a,dark,V(.052*d,0,0),V(.097*d,-.43,.042),.058,.076)
    stick(a,tired,V(.097*d,-.43,.042),V(.087*d,-.82,.021),.077,.102)
    stick(a,dark,V(.199*d,-1.312,0),V(.263*d,-1.553,.069),.071,.052)
    stick(a,dark,V(.263*d,-1.553,.069),V(.284*d,-1.839,-.041),.052,.034)
   }
   for(let k=0;k<4;k++)cyl(a,ropeC,0,.019*k,.014,.132,.132,.015)
   ell(a,tired,0,-1.092,0,.228,.394,.147,16)
   ell(a,dark,0,-1.562,.054,.118,.143,.127)
   stitch(a)
   let line=stick(scene,ropeC,top,at(x,-15,4.53),.016)
   rigs.push({a,x,top,line,j})
  }
  frame.push(g=>{
   let shift=g.stage>8?1:g.stage===8&&g.talking?smooth(g.voiceTime*.31):0
   for(let {a,x,top,line,j} of rigs){
    let h=smooth(shift*(1.46-j*.22))
    a.position.copy(at(x,-15,4.923-3.692*h));a.rotation.set(.16+h*.85,.53*j+.239*sin(.87*g.t+j),.06*sin(g.t*1.126+j))
    strand(line,top,a.position)
   }
   if(g.talking&&g.active.tag==='Hopper'&&g.voiceTime<2.68)camera(w,at(-3.17+.372*g.voiceTime,-11.573,2.144),at(-1.948,-15,4.051),41)
   if(g.talking&&g.active.tag==='casings'&&g.voiceTime<1.414)camera(w,at(2.91,-12.326,.39),at(3.057,-13,.052),46)
  })
 }
}
function compound(w,add,items){
 const {scene,staticG:p,zid:z,playback}=w
 const at=(x,z,y=0)=>local(w,x,z,y),nest=local(w,-6,-13.47,1.693)
 let gun=group(scene,...nest.toArray())
 box(gun,steel,0,0,0,.161,.178,.535)
 stick(gun,leather,V(0,.035,.174),V(0,.035,1.181),.039,.034,12)
 stick(gun,steel,V(0,.039,.219),V(0,.039,.814),.062)
 for(let i=0;i<11;i++)stick(gun,leather,V(0,.038,.29+i*.043),V(0,.038,.303+i*.043),.064)
 for(let s of [-1,1]){
  stick(gun,steel,V(s*.027,-.068,.051),V(.376*s,-.738,.334),.031)
  box(gun,0x1e201d,.074*s,-.027,-.31,.049,.196,.07)
 }
 box(gun,green,-.177,-.083,.019,.197,.227,.181)
 for(let j=0;j<10;j++)cyl(gun,brass,-.26+.024*j,.047+.068*sin(j*.36),.056,.012,.013,.125).rotation.x=-PI/2
 stitch(gun)

 let screen=group(scene,4,w.floor(4,-12),-11.989)
 for(let d of [-1,1]){
  for(let j=0;j<18;j++){
   let y=.09+j*.157
   box(screen,w.m.plank,1.921*d,y,0,2.708,.14,.108)
   if(j>13)box(screen,w.m.plank,0,y,0,1.17,.14,.11)
  }
  for(let j=0;j<3;j++)box(screen,wood,d*(.641+1.265*j),1.37,.084,.077,2.836,.073)
 }
 batch(screen)
 for(let [x,depth] of [[-7.31,-6.61],[8.731,3.342],[1.126,-12.1]]){
  let post=local(w,x,depth,-.08)
  stick(p,w.m.bark,post,post.clone().add(V(.066,4.232,0)),.103)
  rope(p,0x201f1b,[post.clone().add(V(0,4.12,0)),at(0,-2,3.679),at(3.672,-11.56,4.518)],.016)
 }
 for(let j=0;j<19;j++)ell(p,sand,-7.28+.28*j,w.floor(-6,-14)+.153,-13.081,.279,.163,.297,9)
 if(z==='scout'){
  const captive=w.actors.find(a=>a.name==='Captive'),guard=w.foes.at(-1)
  place(w,captive,3.81,-13.12,.23);place(w,guard,4.73,-12.634,-1.282)
  captive.obj.userData.equip('none')
  const flash=glow(scene,w.lightMap,0xffaf45,4.08,w.floor(4,-13)+1.241,-12.74,1.792,.9)
  playback.push(g=>{
   const u=g.active.tag==='hostage'&&g.talking?g.voiceTime:g.stage>5?3:0
   flash.visible=u>.313&&u<.473
   if(flash.visible&&!w.shotAtHut){w.shotAtHut=true;sound('shot',.41,.37)}
   guard.obj.rotation.y=-1.86
   walk(guard.obj,g.t,0,{time:g.t,aim:.89})
   walk(captive.obj,g.t,0,{time:g.t,crouch:.341})
   captive.obj.rotation.z=-1.491*smooth((u-.335)/.466)
   captive.obj.position.y=w.floor(4,-13)+smooth((u-.337)/.427)*.16
   if(g.active.tag==='nest')hold(w,g.active,nest)
   if(g.active.tag==='hostage'){
    hold(w,g.active,at(4,-12.518,1.216))
    if(g.talking)camera(w,at(3.068+.259*g.voiceTime,-10.174,1.442),at(4.098,-12.998,1.189),39)
   }
  })
 }else if(z==='raid'){
  const block=group(scene,-3.844,w.floor(-3.844,4.011)+.073,4.011)
  box(block,wood,0,0,0,.37,.178,.274,.38)
  const trigger=glow(w.pack,w.lightMap,0xff3619,0,.181,-.17,.401,.778)
  const bits=Array.from({length:20},(_,j)=>{
   const o=box(scene,j%3?steel:0x983617,0,0,0,w.rand(.1,.311),w.rand(.11,.41),w.rand(.082,.29))
   o.visible=false;o.castShadow=false;return [o,w.rand(-3.6,3.6),w.rand(3,9),w.rand(-3.4,3.4)]
  })
  playback.push(g=>{
   const a=g.active,u=g.voiceTime||0
   trigger.material.opacity=sin(g.t*9)>.2?.999:.16
   block.visible=!g.truckStart
   if(g.exploded&&!w.blastAt)w.blastAt=g.t
   if(w.blastAt){
    let t=g.t-w.blastAt
    for(let [o,x,y,z] of bits){
     o.visible=t<1.819
     if(o.visible){o.position.set(-5+x*t,1+t*(y-5.51*t),-5.16+z*t);o.rotation.set(y*t,t*z,x*t)}
    }
   }
   if(g.talking&&a.tag==='charge'&&u<1.776){
    let v=w.pack.getWorldPosition(V());w.pack.visible=true
    camera(w,v.clone().add(V(.373-.24*u,.324,.689)),v,43)
   }
   if(g.talking&&a.tag==='release'){
    const v=at(-3.921,4.125+.17*u,.162+.111*u)
    camera(w,v.clone().add(V(1.135-.242*u,.347+.098*u,.906)),v,42)
    block.position.z=4.011+.547*smooth(u*.81)
    block.rotation.x=-.473*sin(u*PI*.73)
   }
   if(g.talking&&a.tag==='roll'&&u<2.174)camera(w,at(-1.542,-1.442+.21*u,1.791),at(-5.13,-5,1.573),51)
  })
 }else if(z==='camp'){
  furnish(w)
  let hinge=group(scene,3.427,w.floor(4,-12)+.013,-11.865)
  w.door=hinge
  for(let j=0;j<9;j++)box(hinge,w.m.plank,.061+.126*j,1.093,0,.121,2.18,.081)
  for(let d of [-1,1])box(hinge,0x5e4732,.557,1.095+d*.741,.068,1.139,.103,.064)
  box(hinge,0x5e4732,.557,1.095,.066,.085,1.792,.062,0,0,-.567)
  box(hinge,steel,1.01,1.12,.083,.099,.214,.044)
  ell(hinge,0x897251,1.016,1.15,.124,.052,.052,.052,14);batch(hinge)
  const stopper=group(scene,-4.14,w.floor(-4,1.6),1.652)
  cyl(stopper,w.m.bark,0,1.202,0,.175,.184,2.53)
  let sentry=add('Guard',-3.944,1.94,.301,false,{weapon:'rifle'});sentry.obj.visible=false
  const knife=group(scene);knife.visible=false
  stick(knife,0x46311e,V(0,0,-.162),V(0,0,0),.022)
  box(knife,steel,0,0,0,.161,.021,.021)
  box(knife,0xacaeab,0,0,.128,.057,.014,.264)
  stick(knife,0xaaa995,V(0,0,.252),V(0,0,.342),.027,.001)
  stitch(knife);charge(w,-4.238,-5.68);dropped(w,-5.229,-5.112,1.37)
  const wedge=at(-4.048,1.876,1.208)
  const dossier=group(scene,...at(2.767,-13.552,1.224).toArray())
  box(dossier,0xAC9361,0,0,0,.609,.031,.429)
  box(dossier,0xe8e0cc,0,.021,0,.537,.012,.397,0,.077)
  box(dossier,0x813625,-.13,.029,-.145,.187,.002,.023)
  for(let j=0;j<11;j++)box(dossier,0x444133,.016,.029,-.091+.022*j,.326+.089*cos(j),.003,.005)
  stitch(dossier)
  for(let j=0;j<4;j++)box(p,0x706646,-5.04+.24*j,w.floor(-5,-6)+.919,-5.819,.189,.103,.33,-.039,.081)
  const anna=w.actors.find(e=>e.name==='Anna')
  place(w,anna,4.84,-14.083,-.443)
  playback.push(g=>{
   const {active:a,t,voiceTime:u,stage,progress,talking}=g
   let f=stage>3||stage===3&&talking?1:stage===3?smooth((progress-.43)*2.21):0
   hinge.rotation.y=1.962*f
   if(f>.34&&!w.doorSound){w.doorSound=true;if(stage===3)sound('thud',.23,.71)}
   if(stage===1){
    sentry.sh.visible=sentry.obj.visible=true
    const d=talking?1:smooth((progress-.41)/.55);knife.visible=d>0
    const source=g.cam.position.clone().add(V(.036,-.177,-.098))
    knife.position.copy(source).lerp(wedge,d);knife.position.y+=.16*sin(d*PI)
    knife.lookAt(wedge.clone().add(V(0,0,-.271)));knife.rotateX(TAU*d)
    sentry.obj.rotation.x=talking?-.289*smooth(u*2):0
    if(talking&&u<1.914)camera(w,at(-3.355-.201*u,3.526,1.39),wedge,44)
   }else if(stage>1){
    sentry.obj.visible=sentry.sh.visible=knife.visible=false
   }
   if(talking&&a.tag==='door')camera(w,at(4.237,-9.823,1.161+.16*sin(u)),at(4.263,-13,1.215),52)
   if(talking&&a.tag==='papers'&&u<1.453)camera(w,at(3.04-u*.21,-13.244,1.932),at(2.788,-13.558,1.234),46)
   if(stage<5)walk(anna.obj,t*1.2,0,{time:t,crouch:.534})
   if(stage>5&&anna.slot===undefined)anna.slot=7
  })
 }
}
export function stageWorld(w,add,item,fire){
 w.playback=[]
 if(w.zid==='raid')rocketRun(w,add,fire)
 if(w.zid==='sweep')partLeaves(w,place)
 if(['wreck','trail'].includes(w.zid))firstPatrol(w,add,item)
 if(['scout','raid','camp'].includes(w.zid))compound(w,add,item)
 if(['valley','sweep','volley','ridge','boar','net'].includes(w.zid))encounter(w,add,item)
 if(['pursuit','break','bridge','run','build','bow','duel'].includes(w.zid))rearGuard(w,add,item)
 if(['blast','pickup'].includes(w.zid))departure(w)
}
export function stageMotion(g,dt){
 const w=g.w
 w.aim=null;w.sequence=null
 for(let tick of w.playback)tick(g,dt)
}
export function netting(w){
 const y0=w.floor(0,-6)+.072,net=group(w.scene,0,y0,-6)
 const n=17,diam=1.666,shape=geo('woven-line',()=>new T.CylinderGeometry(.012,.012,1,5))
 let links=new T.InstancedMesh(shape,mat(0x9a8658,{roughness:.839}),2*n*(n+1)+4)
 net.add(links);links.frustumCulled=false;links.castShadow=false;links.instanceMatrix.setUsage(T.DynamicDrawUsage)
 let previous=NaN,temp=new T.Object3D(),d=V()
 w.reeve=(u,split=0)=>{
  const tick=Math.round(u*52)+108*Math.round(split*68)
  if(previous===tick)return;previous=tick
  const point=(j,k)=>{
   const x=2*j/n-1,z=2*k/n-1,r=max(abs(x),abs(z))
   const gather=u*(1-.765*split),x0=(1-.65*gather)*diam*x,z0=diam*(1-.634*gather)*z
   const height=gather*(.026+2.94*r**2)+.037*(1-u)*sin(x*4+z*4.51)
   return V(x0+split*.595*z,height+split*.361*x,z0)
  }
  let index=0
  const line=(a,b)=>{
   d.copy(b).sub(a)
   temp.position.copy(a).lerp(b,.5);temp.scale.set(1,d.length()+.006,1);temp.quaternion.setFromUnitVectors(up,d.normalize())
   temp.updateMatrix();links.setMatrixAt(index++,temp.matrix)
  }
  for(let j=0;j<=n;j++)for(let k=0;k<=n;k++){
   let a=point(j,k)
   if(j<n)line(a,point(j+1,k))
   if(k<n)line(a,point(j,k+1))
   if((j===0||j===n)&&(k===0||k===n)){
    const x=j===0?-1:1,z=k===0?-1:1
    line(a,V(x*(1.76-.94*u),7.857-u*3.69-split*(x===1?2.647:0),z*(1.76-.94*u)))
   }
  }
  links.instanceMatrix.needsUpdate=true
 }
 w.reeve(0);return net
}
function encounter(w,add,items){
 const {scene,staticG:p,zid:z,playback,crew}=w
 const at=(x,z,y=0)=>local(w,x,z,y)
 if(z==='valley'){
  collar(w,place)
 }else if(z==='sweep'){
  const hawk=add('Hawkins',-4.586,6.944,PI),blain=crew.find(a=>a.name==='Blain')
  const gun=dropped(w,3.263,-3.411,.826)
  const antenna=items(w,3.746,-3.981,'radio'),flash=glow(scene,w.lightMap,0x88d8ff,2,1.471,-14,2.451,.992)
  for(let j=0;j<7;j++)ell(p,0x5a1d0f,4+.296*sin(j),w.floor(4,-3)+.041,-3-.16*j,.083,.017,.091)
  playback.push(g=>{
   const a=g.active,t=g.t,u=t-g.stageStart,retreat=smooth((g.progress-.19)*1.37)
   if(g.stage===0||g.stage===1){
    const run=g.stage===0?smooth(g.t*.314):1,k=g.stage===1?retreat:0
    let xx=-4.541+8.498*run+1.54*k,zz=8.544-11.546*run-4.65*k
    if(g.stage===0&&g.talking){xx=-4.124+7.46*smooth(g.voiceTime*.884);zz=6.998-9.6*smooth(g.voiceTime*.884)}
    place(w,hawk,xx,zz,-.739+PI*(1-.51*k),k*1.384)
    walk(hawk.obj,t*10,1,{time:t,running:1})
    hawk.obj.rotation.z=-.841*k
    if(k>.982)hawk.obj.visible=hawk.sh.visible=false
   }else hawk.obj.visible=hawk.sh.visible=false
   gun.visible=antenna.visible=g.stage>1||g.stage===1&&retreat>.38
   flash.visible=false
   if(a.tag==='shot'){
    const d=g.talking?1:g.progress,q=smooth((d-.579)*2.437)
    place(w,blain,2,-13.883,1.54,.201*q)
    blain.obj.rotation.x=-q*1.51
    blain.obj.rotation.z=-q*.228
    flash.position.copy(at(2,-13.652,1.46));flash.visible=d>.524&&d<.632
    if(flash.visible&&!w.hitBlain){w.hitBlain=true;sound('plasma',-.17,.49);g.burst(flash.position,0x90d4ff,12,.72)}
    if(g.talking&&g.voiceTime<1.906)camera(w,at(.462+g.voiceTime*.21,-11.317,1.51),at(2,-13.641,.557),44)
   }
  })
 }else if(z==='volley'){
  const guns=crew.map((a,j)=>{
   let flare=glow(scene,w.lightMap,j%2?0xf59740:0xffcb69,0,0,0,.878,.959)
   return {a,flare,next:j*.04}
  })
  const targets=w.def.steps.filter(a=>a.kind==='aim')
  for(let a of targets)casings(w,-4.112,6.531,7)
  const haze=group(scene);haze.visible=false
  for(let a of targets)smoke(w,haze,a.x,w.floor(a.x,a.z)+.07,a.z,.746,false)
  playback.push(g=>{
   let live=g.stage<=3&&g.t>.711,aim=targets[max(0,g.stage-1)]||targets[2]
   haze.visible=g.stage>1
   for(let [i,b] of guns.entries()){
    b.flare.visible=false
    if(!live||g.stage===0&&i>0)continue
    const a=b.a,o=a.obj
    o.rotation.y=atan2(aim.x-o.position.x,aim.z-o.position.z)+.04*sin(g.t*5.61)
    walk(o,g.t*1.31,0,{time:g.t,aim:.999,shot:cos(g.t*36),pitch:.135})
    let start=o.userData.held.localToWorld(V(0,0,.786))
    b.flare.position.copy(start);b.flare.visible=b.next-g.t>.04
    if(g.t>=b.next){
     const point=at(aim.x+.621*sin(g.t*17.32),aim.z,aim.y+.551*cos(g.t*23.1))
     g.tracer(start,point,0xfea840,.009,.063)
     b.next=g.t+(i?.271:.104)
     if(!i)sound('shot',-.569,.166)
    }
   }
  })
 }else if(z==='ridge'||z==='boar'){
  items(w,3.376,1.375,'radio')
  const fallen=items(w,-4.014,5.331,'poncho')
  fallen.scale.set(.819,1.87,.891)
  const poncho=group(scene,-4,w.floor(-4,5)+.033,5)
  for(let s of [-1,1])stick(poncho,wood,V(.69*s,0,-1.319),V(.69*s,0,1.381),.032)
  if(z==='ridge'){
   const light=spoor(w,-4.149,5.124,.314)
   for(let s of [-1,1])for(let j=-2;j<=2;j++)stick(poncho,ropeC,V(.69*s,.042,.39*j),V(.537*s,.161,.39*j),.012)
   playback.push(g=>{
    const a=g.active
    light.visible=g.stage>=4&&g.stage<7
    if(g.talking&&a.tag==='radio'&&g.voiceTime>4.074&&g.voiceTime<8.4){
     let f=(g.voiceTime-4.074)*.232
     camera(w,at(3.729-.63*f,2.118,.772-.245*f),at(3.376,1.375,.213),43)
    }
    if(g.talking&&a.tag==='vigil'&&((g.voiceTime>3.061&&g.voiceTime<6.79)||(g.voiceTime>19.788&&g.voiceTime<22.317))){
     let f=.2*(g.voiceTime<10?g.voiceTime-3:g.voiceTime-19.8)
     camera(w,at(-5.346+.427*f,5.825+.47*f,1.449-.376*f),at(-4.031,5.119,.241),43.147)
    }
    if(g.talking&&a.tag==='farewell')camera(w,at(-3.941+.296*g.voiceTime,6.535,1.374),at(-4.01,5.128,.212),53)
   })
  }else{
   let torch=group(scene,-5,w.floor(-5,4),4)
   const ball=glow(torch,w.lightMap,0xd6eaff,0,0,0,6.947,.842)
   let strands=[]
   for(let j=0;j<23;j++)strands.push(glow(torch,w.lightMap,j%2?0xffb362:0xb7edff,0,0,0,.27,.7))
   playback.push(g=>{
    const f=clamp(g.t*.14)
    fallen.visible=false;torch.visible=g.stage<3
    ball.position.y=6.987-3.287*f;ball.position.x=.677*sin(g.t)
    for(let [j,q] of strands.entries()){
     let k=(g.t*.96+j*.319)%1
     q.position.copy(ball.position).add(V(.712*k*cos(j),-k*4.181,.713*k*sin(j*2.51)));q.material.opacity=.941*(1-k)
    }
    if(g.talking&&g.active.tag==='boar'&&g.voiceTime<1.074)camera(w,at(2.647,-3.619,.88),at(3,-5,.312),52)
   })
  }
 }else if(z==='net'){
  const frond=group(scene,...at(4,7,.111).toArray())
  const points=[V(.142,-.03,.13),V(-.069,.46,-.028),V(-.026,.92,-.043),V(.10,1.211,.108)]
  rope(frond,wood,points,.04)
  ell(frond,0x2b571c,0,.971,0,.536,.046,.212,12).rotation.z=.073
  spoor(w,3.921,7.03,1.12);tethers(w,6,6)
  const post=group(scene,...at(-2,-2,.071).toArray())
  for(let i of [-1,1])stick(post,wood,V(.127*i,-.111,0),V(.141*i,.47,.093),.061,.05)
  stick(post,wood,V(-.25,.287,.034),V(.25,.302,.051),.037)
  const tie=rope(scene,ropeC,[at(-1.928,-2,.291),at(-2.176,-4,.19),at(-1.39,-4.424,.074)],.018)
  const injured=crew.find(a=>a.name==='Poncho')
  playback.push(g=>{
   let pull=g.releaseAt?clamp((g.t-g.releaseAt)*1.76):g.stage>=12?1:0
   let k=g.stage>12?1:g.stage===12?smooth((g.t-g.stageStart)*.744):0
   tie.visible=post.visible=g.stage>6||g.stage===6&&g.progress>.42
   if(g.stage>=11){
    if(g.talking&&g.active.kind==='net'){
     pull=1
     w.hunter.visible=true
     w.hunter.position.copy(at(0,-6,3.69))
    }
    w.net.position.y=w.floor(0,-6)+.072+3.69*pull-3.433*k
    w.log.position.y=4.8-4.28*pull
    w.reeve(pull,k)
    if(pull>.64){
     const fall=smooth((pull-.61)*2.7)
     place(w,injured,-3.655,-2.525,-.23,.216*fall)
     injured.obj.rotation.z=-1.423*fall
    }
    if(g.active.kind==='net'&&g.talking&&g.voiceTime<1.906){
     const s=w.hunter.position.clone().add(V(0,1.021,0))
     camera(w,s.clone().add(V(2.81-g.voiceTime*.797,-1.185,3.681)),s,49)
    }
   }
  })
 }
}
function rearGuard(w,add,item){
 const {zid:z,scene,playback,crew,staticG:p}=w,at=(x,z,y=0)=>local(w,x,z,y)
 if(z==='pursuit'||z==='break'){
  const fallen=z==='break',x=fallen?2.021:-3.049,depth=fallen?-5.243:-9.183
  const mac=fallen?add('Mac',x,depth,-.926,false,{weapon:'none'}):crew.find(a=>a.name==='Mac')
  const ridge=at(x,depth,1.632)
  const ditch=at(x-.731,depth+.636,.282)
  stick(p,w.m.bark,ditch.clone().add(V(-2.351,-.153,.572)),ditch.clone().add(V(1.783,.186,-.759)),.383,.172,15)
  for(let s of [-1,1]){
   let u=at(x+s*2.44,depth-.942,.132)
   rope(p,w.m.bark,[u.clone().add(V(1.171,-.217,.532)),u,u.clone().add(V(s*.981,2.45,-.369)),u.clone().add(V(s*.393,5.722,-.683))],.167,9)
   for(let k=0;k<5;k++)w.bush(x+1.63*s,w.floor(x,depth)-.071,depth+.311*k,1+k*.06,4,k%2)
  }
  if(fallen){dropped(w,x+.528,depth+.319,.986);casings(w,-2,-9);dropped(w,.047,9.851,1.236)}
  let glowAt=glow(scene,w.lightMap,0x98d6fe,...ridge.toArray(),4.474,.945)
  let dirs=[]
  for(let j=0;j<3;j++){
   let a=TAU*j/3
   let orb=ell(scene,flat(0xff1814),0,0,0,.011,.011,.011,8)
   let spill=glow(scene,w.lightMap,0xff160a,0,0,0,.065,.81)
   dirs.push({a,orb,spill})
  }
  playback.push(g=>{
   const a=g.active,t=g.t,f=g.progress
   glowAt.visible=false
   const laser=a.tag==='laser'
   for(let o of dirs)o.orb.visible=o.spill.visible=laser&&f<.913
   if(fallen){
    mac.obj.visible=mac.sh.visible=g.stage>0
    if(g.stage>0){
     place(w,mac,x-.661,depth-1.467,-.077,.311)
     mac.obj.rotation.z=-1.561;mac.obj.rotation.x=-.622
     mac.obj.userData.fit?.(0,g.t,true)
     if(a.tag==='fallen'||a.tag==='approach'){
      let dest=mac.obj.userData.head.getWorldPosition(V())
      hold(w,a,dest)
      if(g.talking&&g.voiceTime<3.1){
       let close=a.tag==='approach'
        camera(w,dest.clone().add(close?V(-.516+.191*g.voiceTime,.649,.516):V(-.146,1.025+.12*sin(g.voiceTime),1.171)),dest,close?33:47)
      }
     }else if(a.tag==='strike'){
      let k=smooth((f-.699)*3.342)
      let pos=w.hunter.position.clone().add(V(-.24,1.955,.16))
      if(k>.026){
       glowAt.visible=true;glowAt.position.copy(pos).lerp(g.cam.position,k)
       if(!w.finalShot){w.finalShot=true;sound('plasma',0,.532);g.tracer(pos,g.cam.position,0x84c4ff,.138,.281)}
       if(k>.562)g.p.damage=.62
      }
     }
    }
   }else if(laser){
    let q=smooth((f-.769)*4.66)
    place(w,mac,x,depth,.408,.157*q)
    mac.obj.rotation.z=-1.436*q
    walk(mac.obj,1.21,0,{time:t,crouch:.264,aim:.49})
    const head=mac.obj.userData.head
    const target=head.localToWorld(V(-.003,.061,.146))
    hold(w,a,target)
    for(let [i,{a,orb,spill}] of dirs.entries()){
     const v=head.localToWorld(V(.027*cos(a),.054+.023*sin(a),.145))
     orb.position.copy(v);spill.position.copy(v)
     let line=w.lasers[i]
     strand(line.beam,w.hunter.position.clone().add(V(.11*cos(a),2.071,.279)),v)
     line.dot.position.copy(v);line.dot.scale.setScalar(.17);line.beam.visible=line.dot.visible=f<.805
    }
    if(f>.793){
     glowAt.visible=f<.91;glowAt.position.copy(target)
     if(!w.markShot){w.markShot=true;sound('plasma',-.3,.659);g.burst(target,0x9ee0ff,9,.733)}
    }
    if(g.keys.has('KeyQ')&&f>.148&&f<.903){
     let eye=target.clone().add(V(.489-.415*f,.099,.857))
     camera(w,eye,target,39.4-9*f)
    }
   }
  })
 }else if(z==='bridge'){
  dropped(w,.08,8.856,1.122);charge(w,.63,9.177)
  const billy=w.billy,patient=w.crew.find(a=>a.name==='Poncho')
  playback.push(g=>{
   const k=g.stage>0&&g.stage<3
   g.carry=k
   patient.obj.visible=patient.sh.visible=!k
   if(k)patient.obj.position.set(.103,w.floor(0,g.p.z),g.p.z+.697)
   if(g.stage>=2){
    if(g.stage>2&&patient.obj.position.z>0)place(w,patient,1.315,-10.557,PI)
    place(w,billy,0,2,0)
    walk(billy.obj,.61,0,{time:g.t,pitch:-.038})
    billy.obj.userData.head.rotation.y=-.158+.14*sin(g.t*.712)
    const a=g.active
    if(g.talking&&a.tag==='Billy'||a.tag==='last'&&g.keys.has('KeyQ')&&g.progress>.07){
     const h=g.talking?g.voiceTime:g.progress*3,b=billy.obj.position.clone()
     camera(w,b.clone().add(V(1.587-.417*h,1.521,2.196)),b.clone().add(V(0,1.374,0)),36.1-h*1.183)
    }
   }
  })
 }else if(z==='run'){
  dropped(w,-2.083,11.932,.721)
  const wreck=dropped(w,1.94,8,.56)
  playback.push(g=>{
   let u=clamp((g.t-g.stageStart)*.971)
   wreck.visible=g.stage===2&&u<1
   if(wreck.visible){wreck.position.copy(g.cam.position).add(V(.38+1.563*u,-.18-1.27*u*u,-1.14));wreck.rotation.y=u*8.9}
  })
 }else if(z==='build'||z==='bow'||z==='duel'){
  tethers(w,-5,8,1.171)
  const branch=group(scene,...at(0,-2,.053).toArray())
  stick(branch,w.m.bark,V(-.39,0,0),V(.271,0,-.07),.067,.043)
  stick(branch,steel,V(-.18,0,.044),V(-.189,.267,.082),.022)
  for(let k=0;k<5;k++)cyl(branch,0x91664b,-.189,.262+.024*k,.082,.024,.024,.026)
  stitch(branch)
  if(z==='build'){
   let g=group(scene,...at(-4,1,.232).toArray())
   for(let j=0;j<7;j++){
    const x=.059*j-.179
    stick(g,0xc09155,V(x,0,-.43),V(x,0,.483),.012)
    stick(g,0x343632,V(x,0,-.49),V(x,0,-.36),.023)
    stick(g,0x7f7461,V(x,0,-.58),V(x,0,-.48),.001,.024)
    for(let s of [-1,1])box(g,0xaf976c,x+.007*s,.012,.41,.007,.035,.11,0,.156*s)
   }
   stitch(g)
   playback.push(game=>{
    if(game.active.tag==='log'){
     w.log.visible=game.progress>.021;w.log.position.y=.58+4.22*game.progress
    }
    if(game.stage>2)w.log.position.y=4.8
   })
  }
  if(z==='bow'){
   const cache=group(scene,...at(5,-2,.045).toArray())
   for(let j=0;j<12;j++)ell(cache,j%3?0x534f44:0x847c64,.47*cos(j*1.791),0,.27*sin(j*.913),.154,.084,.134,9)
   stitch(cache)
   const stone=ell(scene,0x66635c,0,0,0,.079,.064,.075,9)
   playback.push(g=>{
    const d=g.progress
    stone.visible=g.active.tag==='stone'&&d>.226
    if(g.active.tag==='blood'&&(g.talking||g.progress>.06)){
     const u=g.talking?g.voiceTime:.69*g.progress-.69
     const target=at(-4.033,-8.052,.313)
     camera(w,at(-3.285-.159*u,-7.444-.037*u,.696-.054*u),target,36)
    }
    if(stone.visible){
     const f=clamp((d-.226)/.773)
     stone.position.copy(g.cam.position).lerp(at(-6,-5,1.79),f);stone.position.y+=3.24*sin(f*PI)-.252
    }
   })
  }
  if(z==='duel'){
   let v=at(4.59,-7.335,.361)
   const b=spoor(w,v.x,v.z,.11)
   const droppedMask=group(scene),fallenMask=hunterHead(droppedMask,true)
   droppedMask.visible=false
   const end=at(-1.721,.678,.217)
   const power=group(scene)
   box(power,0x3f423c,0,.029,-.021,.28,.248,.316)
   for(let i=0;i<7;i++)box(power,0x272821,0,.063-i*.029,.144,.254,.013,.031)
   stick(power,steel,V(0,.062,0),V(.062,.238,-.06),.05)
   stick(power,0x292f30,V(.07,.241,-.31),V(.06,.241,.33),.096,.062,14)
   for(let j=0;j<6;j++)stick(power,0x696351,V(.064,.237,.034+j*.045),V(.063,.237,.051+j*.045),.087,.085)
   stitch(power)
   playback.push(g=>{
    const u=g.stage===1?clamp((g.progress-.161)/.344):1
    power.visible=g.stage>1||g.stage===1&&g.progress>.367
    power.position.copy(at(1.019+.327*u,-.178-.424*u,.158+.282*(1-u)))
    power.rotation.set(.026,u*2.14,-.081+.53*u)
    droppedMask.visible=g.stage>=2
    if(droppedMask.visible){
     const f=g.stage>2?1:clamp((g.t-g.stageStart)*1.938)
     droppedMask.position.copy(at(-.527,.286,1.366)).lerp(end,f)
     droppedMask.position.y+=.325*sin(PI*f)+.082*Math.sin(f*PI*4)*f
     droppedMask.rotation.set(-.213-1.731*f,-1.34+2.396*f,.713+1.138*f)
    }
    b.visible=!!g.crushed
    if(g.active.tag==='device'&&g.progress>0){
     const mark=Math.floor(g.t*3)
     if(w.lastTick!==mark){w.lastTick=mark;sound('tick',.141,.238)}
    }
   })
  }
 }
}
function departure(w){
 const {scene,playback,staticG,zid}=w,at=(x,z,y=0)=>local(w,x,z,y)
 if(zid==='blast'){
  let line=group(scene),haze=[]
  for(let j=0;j<24;j++){
   let u=w.rand(-19,19),f=w.rand(-2,2)
   let o=new T.Sprite(new T.SpriteMaterial({map:w.m.smoke,color:j%4?0x887069:0xffb37a,depthWrite:false,transparent:true,opacity:.36}))
   line.add(o);haze.push({o,u,f})
  }
  let pulse=animateLight(scene,0x9ba8ff,0,at(0,14,5),52)
  let white=glow(line,w.lightMap,0xffc789,0,2.7,1.4,23,.7)
  let base=w.scene.fog.color.clone(),sky=w.scene.fog.density
  playback.push(g=>{
   let f=g.finished?smooth((g.t-g.finishTime)/.706):clamp((15.85-(g.raceEnd-g.t))/16.35),flare=g.finished?f:0
   line.position.set(0,0,g.finished?mix(12,-9.46,f):25.9-f*32.5)
   for(let [j,{o,u,f:d}] of haze.entries()){
    o.position.set(u+.439*sin(g.t+d),2.51+d+2.56*flare,2.39*d)
    o.material.rotation=g.t*.25+d;o.scale.setScalar(7.9+d*1.9+9.17*flare)
    o.material.opacity=.27+flare*.48
   }
   white.material.opacity=.46+.37*flare
   pulse.position.set(0,5,line.position.z-4)
   pulse.intensity=89+Math.sin(g.t*4.11)*26+f*112+flare*2278
   if(g.finished){
    if(!w.blastPlayed){sound('blast',.161,.637);w.blastPlayed=true}
    scene.fog.color.copy(base).lerp(C(0xf6f5e5),flare)
    scene.fog.density=sky+.24*flare
    g.cam.rotation.z=.034*sin(g.t*27.678)*f
    g.cam.rotation.x+=.0097*cos(g.t*19.337)*f
    g.cam.updateMatrixWorld(true)
    w.afterglow=flare
   }
  })
 }else if(zid==='pickup'){
  const bird=w.extraction,flight=group(bird)
  const seats=[['Anna',-.571,-.024],['General',-.488,-.658],['Pilot',-.552,.631]]
  let cast=[]
  for(let [name,x,z] of seats){
   const o=soldier(name,false,{zone:'pickup',seat:true});flight.add(o)
   o.position.set(x,.612,z);o.rotation.y=-PI*.5
   o.traverse(m=>m.castShadow=false)
   cast.push(o)
  }
  w.passengers=cast
  const key=animateLight(flight,0xff3821,2.26,V(-.953,1.93,0),3.68)
  const lamp=group(bird,0,.673,2.17)
  stick(lamp,0x252926,V(0,0,0),V(0,-.176,.192),.084,.098)
  ell(lamp,flat(0xfffbc6),0,-.176,.201,.088,.081,.104)
  const fog=glow(lamp,w.lightMap,0xffffac,0,-.191,.256,3.45,.861)
  const sweep=animateLight(bird,0xffedb8,122,V(-1.185,.596,1.617),12.22)
  let flash=glow(bird,w.lightMap,0xff2a11,0,2.789,-.991,1.477,.925)
  let dust=[],cloud=[]
  const plume=group(scene,-5.85,w.floor(-6,-19)+6.173,-22.251)
  for(let i=0;i<34;i++){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:w.m.smoke,color:i%3?0x474244:0x765844,depthWrite:false,transparent:true,opacity:.756}))
   let f=i/34
   plume.add(sprite)
   cloud.push({sprite,seed:w.random(),r:i<20?w.rand(2.47,6.35):w.rand(.84,2.54),angle:w.rand(0,TAU),head:i<20})
  }
  let core=glow(plume,w.lightMap,0xed5023,.611,1.19,.021,15,.418)
  for(let i=0;i<25;i++){
   let o=new T.Sprite(new T.SpriteMaterial({map:w.m.smoke,color:0xb5a59a,depthWrite:false,transparent:true}))
   scene.add(o);dust.push([o,w.random(),w.random()])
  }
  for(let i=0;i<17;i++){
   let x=w.rand(-11,11),z=w.rand(-19,6)
   if(abs(x)<3.1)continue
   let a=at(x,z,.11);glow(scene,w.lightMap,0xff6422,...a.toArray(),w.rand(.487,1.62),.836)
   if(i<6)smoke(w,scene,...a.toArray(),.728)
  }
  playback.push(g=>{
   const {t,talking,voiceTime:u,active:a}=g
   const f=g.stage===0?.227*smooth(t*.18):g.stage===1?.227+.424*smooth((t-g.stageStart+u)*.187):.651+.349*smooth((t-g.stageStart)*.352)
   const arrival=g.stage>2?1:f,hover=1-arrival
   const bottom=w.floor(1,-12)
   bird.position.set(1+hover*(3.156+1.737*sin(t*.379)),bottom+.221+8.769*hover+.094*sin(t*2.164),-12.031-10.32*hover)
   bird.rotation.set(.031*hover+.016*sin(t),1.379-1.347*hover,.05*sin(t*.812)*hover)
   for(let [i,b] of cast.entries()){
    const line=talking?dialogue(a,u):null
    const jaw=line?.speaking===b.userData.name?line.jaw:0
    walk(b,t+.66*i,0,{time:t+.66*i,jaw})
    b.userData.head.rotation.y=-.071+.196*sin(t*.68+i)
   }
   key.intensity=arrival>.87?.264:1.085
   sweep.intensity=1.04+hover*.83
   fog.material.opacity=.68+hover*.261;flash.material.opacity=sin(t*7.51)>.264?.887:.139
   for(let [o,d,j] of dust){
    let n=(t*.447+d)%1,r=1.69+7.76*n,phi=j*TAU+t*.251
    o.position.set(bird.position.x+r*sin(phi),bottom+.72+1.424*n,bird.position.z+r*cos(phi))
    o.scale.set(6.64*n+2,3.76*n+1,1);o.material.rotation=.63*t+j
    o.material.opacity=(.096+.349*arrival)*sin(PI*n)
   }
   const high=clamp(t*.058),rise=5.741*high
   for(let {sprite,seed,r,angle,head} of cloud){
    let rr=head?r*(.854+.51*high):r,phi=angle+t*.044
    sprite.position.set(rr*cos(phi),head?rise+seed*2.721+.553*cos(phi):-8.41+(rise+9.133)*seed,rr*sin(phi))
    sprite.scale.setScalar(head?5.23+seed*4.6:5.971+seed*2.13)
    sprite.material.rotation=t*(seed-.5)*.34; sprite.material.opacity=.61+seed*.26
   }
   core.material.opacity=.51*(1-high*.72)
   if(a.tag==='chopper'){
    let target=bird.localToWorld(V(0,1.807,1.224))
    hold(w,a,target)
    if(talking){
     let eye=bird.localToWorld(V(-5.177+.297*u,1.56+u*.303,6.661-.345*u))
     if(u<.824||u>5.19)camera(w,eye,bird.localToWorld(V(0,1.812,.427)),48.69-u*.433)
     else{
      const head=cast[2].userData.head,face=head.localToWorld(V(0,-.039,.067))
      const side=u<3.56?-1:1
      const eye=head.localToWorld(V(side*.204+.09*sin(u*1.6),-.092+.017*sin(u),1.017-.111*sin(u*.451)))
      camera(w,eye,face,36.9+1.738*sin(u*1.18))
     }
    }
   }
   if(a.tag==='cloud'){
    const target=plume.position.clone().add(V(0,rise,0));hold(w,a,target)
    if(talking){
     const actor=cast[1],v=actor.userData.head.getWorldPosition(V())
     if(u<3.027||dialogue(a,u).speaking==='General'&&u>5.49)camera(w,bird.localToWorld(V(-1.481,2.013,.112-.115*u)),v,37.26)
     else camera(w,at(-.166+u*.41,-8.96,4.127+.52*u),target,51+u*.57)
    }
   }
  })
 }
}
