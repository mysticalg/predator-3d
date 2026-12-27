import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,animateLight} from './geom.js'
import {streambed} from './flow.js'
import {airframe} from './vehicles.js'
import {topsMaterials,trimGrove} from './treetops.js'
import {soldier,walk} from './actors.js'
export const river=z=>9.41*sin(z*.0183)-8.4*cos(z*.0354)+5.7*cos(z*.00788)
const rise=(x,z)=>{
 let b=abs(x-river(z)),h=clamp((b-3.4)/42)
 return min(39,(b-4.9)*.48)+h*(3.75*sin(x*.143+z*.091)+5.44*cos(z*.049-x*.031)+1.737*sin(z*.356+x*.14)+2.61*cos(z*.074-x*.209))-1.27
}
const ink=0x20261e,olive=0x4b533d,kaki=0x676747
function course(w,home){
 let {scene}=w,r=seed(7322)
 scene.background=C(home?0xb3aa96:0x8ca2b4);scene.fog=new T.FogExp2(home?0xb8afa0:0x8395a1,home?.0087:.00896)
 const t=group(scene)
 const hemi=w.hemi=new T.HemisphereLight(home?0xffe9d7:0xb6d3ff,0x766548,home?1.65:1.38)
 const sun=new T.DirectionalLight(home?0xffd4ae:0xffd8b9,home?2.13:1.82)
 sun.position.set(-73,26,-44);scene.add(hemi,sun)
 // The river is a low point of the actual mesh so its course also drives the approach.
 const g=new T.PlaneGeometry(380,1550,114,382);g.rotateX(-PI/2);g.translate(0,0,-605)
 let pos=g.attributes.position,uv=g.attributes.uv,colors=[]
 for(let i=0;i<pos.count;i++){
  let u=pos.getX(i)/190,z=pos.getZ(i)
  let x=river(z)+Math.sign(u)*190*Math.pow(abs(u),1.679)
  let h=rise(x,z)+.139*sin(z*.699+x*.441)*cos(z*.167-x*1.641)
  pos.setXYZ(i,x,h,z);uv.setXY(i,x/23,z/23)
  let f=.851+r()*.36
  colors.push(f*.62,f*.77,f*.55)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 mesh(t,g,w.m.ground)
 streambed(w,t,river,home)
 // Each canopy has a folded surface and a different colour and radius.
 const crownGeo=geo('aerial-grove',()=>{
  let shape=new T.IcosahedronGeometry(1,1),v=shape.attributes.position
  for(let j=0;j<v.count;j++){
   let x=v.getX(j),y=v.getY(j),z=v.getZ(j),k=1+.194*sin(x*7+z*3)*cos(y*7.81+z*9.41)
   v.setXYZ(j,x*k,y*k,z*k)
  }
  shape.computeVertexNormals();return shape
 })
 const [foliage]=topsMaterials()
 const sections=[],sprout=seed(9127)
 for(let b=0;b<24;b++){
  let tree=new T.InstancedMesh(crownGeo,foliage,593)
  tree.position.z=122-63*b
  let temp=new T.Object3D(),leaf=C()
  for(let j=0;j<tree.count;j++){
   let x=(r()-.5)*268,z=(r()-.5)*69,gz=z+tree.position.z,side=x>river(gz)?1:-1
   if(abs(x-river(gz))<6.5)x=river(gz)+side*(6.5+4*r())
   let sz=1.22+r()*4.211,h=rise(x,gz),m=abs(x-river(gz))<10?.63:1
   temp.position.set(x,h+sz*.42*m,z);temp.scale.set(sz*1.049*m,sz*(.69+r()*.53)*m,sz*1.079*m)
   temp.rotation.set(.303*r(),r()*PI,.345*r());temp.updateMatrix()
   tree.setMatrixAt(j,temp.matrix)
   leaf.setHSL(.172+r()*.162,.161+r()*.297,.297+r()*.243)
   if(home&&h>4&&gz> -360)leaf.lerp(C(0x514039),clamp(r()*1.19))
   tree.setColorAt(j,leaf)
  }
  tree.computeBoundingSphere();t.add(tree)
  sections.push([tree,trimGrove(t,tree,sprout)])
 }
 w.updates.push(()=>{for(let [stem,leaves] of sections){const dist=abs(w.bird.position.z-stem.position.z);stem.visible=dist<291;leaves.visible=dist<119}})
 const sky=mesh(scene,geo('domeA',()=>new T.SphereGeometry(458,40,24)),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{dawn:{value:home?.97:.45},haze:{value:scene.fog.color}},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 d;uniform float dawn;uniform vec3 haze;
   void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(haze,vec3(.033,.084,.174)*dawn,smoothstep(.01,.77,h));
    float spot=max(0.,dot(v,normalize(vec3(-.65,.25,-1.))));c+=vec3(.61,.39,.175)*(pow(spot,31.)*.82+pow(spot,144.)*.17+smoothstep(.99968,.99979,spot)*1.93)*dawn;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}))
 w.sky=sky
 if(home){
  for(let j=0;j<23;j++){
   const plume=glow(t,w.m.smoke,0x695d56,15+8*cos(j),9+j*3,-151+sin(j)*9,42+j*1.4,.49)
   plume.material.blending=T.NormalBlending
  }
 }
}
function helmet(a,name){
 const {head}=a.userData
 let p=group(head)
 for(let s of [-1,1]){
  ell(p,0x201f1c,s*.117,-.003,.007,.028,.066,.049,20)
  ell(p,0x535744,s*.137,-.003,.007,.025,.056,.044,20)
  box(p,ink,.151*s,.011,.006,.019,.085,.022)
 }
 rope(p,ink,[V(-.135,.018,.008),V(-.111,.145,.008),V(0,.184,.01),V(.111,.145,.008),V(.135,.018,.008)],.012,9)
 rope(p,0x312d28,[V(-.136,-.011,.009),V(-.108,-.047,.124),V(-.048,-.074,.17)],.004,7)
 ell(p,ink,-.043,-.075,.169,.029,.013,.011)
 batch(p)
}
function cable(g,from,to){
 const wire=[]
 for(let j=0;j<92;j++){
  const t=j/91,v=from.clone().lerp(to,t);v.y-=.237*sin(PI*t)
  v.x+=.011*cos(t*22*TAU);v.z+=.011*sin(t*22*TAU);wire.push(v)
 }
 rope(g,0x141917,wire,.005,5)
}
export function valleyScene(w,home){
 course(w,home)
 const b=w.bird=airframe(w,0,21,0,PI)
 w.escort=home?null:airframe(w,-10,21,-28,PI)
 w.refs={};w.actors=[]
 const plane=group(b)
 const radio=group(plane,1.024,1.622,-.088)
 box(radio,0x3b4235,0,0,0,.129,.327,.225)
 for(let z of [-.044,.046])stick(radio,ink,V(-.073,.063,z),V(-.093,.063,z),.026)
 box(radio,flat(0x74cb69),-.07,-.067,-.003,.009,.025,.086)
 stick(radio,ink,V(-.04,.15,0),V(.012,.48,0),.009)
 const hand=group(plane,.657,1.811,.184)
 box(hand,0x34362c,0,0,0,.067,.23,.06)
 for(let s of [-1,1])stick(hand,ink,V(-.027,s*.112,0),V(.066,s*.112,0),.043)
 cable(plane,V(1.022,1.521,0),V(.669,1.714,.189))
 w.refs.radio=hand;w.refs.set=radio
 const sheet=group(plane,.131,1.406,.264)
 sheet.rotation.set(-1.277,-.088,.07)
 box(sheet,0xc7c1a4,0,0,0,.351,.253,.009)
 for(let j=0;j<9;j++){
  box(sheet,0x798268,-.157+j*.039,0,.005,.001,.231,.001)
  box(sheet,0x798268,0,-.109+j*.027,.005,.333,.001,.001)
 }
 rope(sheet,0x38556a,[V(-.139,-.092,.006),V(-.082,.034,.006),V(.012,.006,.006),V(.152,.073,.006)],.004)
 for(let i of [-1,1])ell(sheet,0xb33125,.104*i,.057*i,.008,.009,.009,.001,9)
 w.refs.chart=sheet
 w.refs.vision=group(plane,-1.311,1.836,-.121)
 w.refs.coast=group(plane,-1.537,1.725,.003)
 w.refs.lines=group(plane,-1.056,1.342,-.144)
 for(let s of [-1,1]){
  const f=group(plane,s*1.067,2.091,-.178)
  stick(f,0x555743,V(-.145,0,0),V(.145,0,0),.021)
  for(let j=0;j<4;j++){
   let z=.051*j
   rope(f,0x9f865f,[V(.012,0,z),V(-.017,-.438,z),V(.056,-.716,z),V(.003,-1.252,z)],.013)
  }
 }
 const layout=home?[['Anna',.193,-.714,0],['General',-.432,-.614,.163],['Dutch',.081,.691,PI]]:[['Hawkins',-.695,-.72,.15],['Billy',-.021,-.703,-.058],['Poncho',.66,-.693,-.43],['Blain',.678,.696,-2.842],['Dillon',-.021,.697,-3.017],['Mac',-.715,.718,2.989],['Dutch',-.958,-.047,1.548]]
 for(let [name,x,z,rot] of layout){
  let a=soldier(name,false,{seat:true,zone:home?'home':'flight'})
  b.add(a);a.position.set(x,.654,z);a.rotation.y=rot
  if(!home)helmet(a,name)
  else a.userData.hat.visible=name==='General'
  if(name==='Dutch'&&home)a.scale.setScalar(.952)
  w.actors.push(a);w.refs[name]=a.userData.head
  walk(a,0,0)
  if(z>0)box(plane,olive,x,1.099,.74,.61,.111,.517)
  if(!home&&name==='Dutch')w.airMajor=a
 }
 w.home=home
 w.bulbs=[]
 for(let z of [-.45,.42]){
  cyl(plane,ink,0,2.126,z,.095,.084,.054,18)
  const lens=ell(plane,flat(home?0xdcd3ca:0xff1b0e),0,2.085,z,.073,.04,.073,20)
  const aura=glow(plane,w.lightMap,0xff180c,0,2.051,z,.589,.744)
  w.bulbs.push({lens,aura})
 }
 w.red=animateLight(b,home?0xffdfb6:0xfe190b,1.884,V(-.198,1.978,-.034),1.99)
 w.blue=animateLight(b,0x8bb5df,1.18,V(-1.327,1.922,.055),2.91)
 w.bounce=animateLight(w.scene,0xffdcbb,0,V(),1.85)
 w.drop=group(b,-1.094,.663,-.074)
 for(let k of [-1,1])stick(w.drop,0x756c53,V(0,0,.21*k),V(0,-17,.21*k),.027)
 w.drop.visible=false
 batch(plane)
}
const flyHeight=(d,t)=>19.9+2.46*sin(.011*d)+1.91*sin(.024*d)+.44*sin(t*1.917)
export function valleyMotion(g,dt){
 const {w,t,p,travel:d,lateral,stage}=g,b=w.bird,a=g.active
 const z=26-d,h=flyHeight(d,t)-clamp((stage-12)/4)*6.51
 b.position.set(river(z)+lateral,h,z)
 let angle=Math.atan2(river(z-7)-river(z+7),14)
 b.rotation.set(.034*sin(t*.943)+.021,-PI-angle,.106*sin(d*.043)+.163*g.bank,'YXZ')
 if(w.escort){
  const r=z-28+3.41*sin(t*.46)
  w.escort.position.set(river(r)+7.74,flyHeight(d+28,t)+1.139,r)
  w.escort.rotation.set(.02,-PI-Math.atan2(river(r-7)-river(r+7),14),-.1*cos(t*.79))
 }
 const red=!w.home&&stage<12
 w.red.intensity=red?1.629+.061*sin(t*13):w.home?.56:.05
 w.blue.intensity=w.home?1.479:red?.126:.52
 w.hemi.intensity=g.external?1.41:w.home?1.05:red?.221:.273
 for(let {lens,aura} of w.bulbs){lens.visible=aura.visible=red}
 w.drop.visible=a.tag==='lines'&&(g.talking||g.finished)
 w.drop.scale.y=clamp(g.voiceTime*.58,.001,1)
 g.animated=''
 for(let j=0;j<w.actors.length;j++){
  let actor=w.actors[j],name=actor.userData.name
  if(name==='Dutch'&&!w.home)actor.visible=g.external||g.showShot&&g.speaker==='Dutch'
  let talk=g.talking&&name===g.line?.speaking
  walk(actor,t+j*.76,0,{time:t+j*.76,jaw:talk?g.jaw:0})
  actor.userData.head.rotation.y+=.239*sin(t*.634+j*2)-.093
  actor.userData.head.rotation.x+=.073+.034*sin(t*1.426+j)
  if(talk&&actor.visible&&actor.userData.fit){actor.userData.fit(g.jaw,t);g.animated=name}
  if(w.home&&name==='Dutch'){actor.userData.head.rotation.x=.229;actor.visible=g.external||g.finished&&g.opt.cinema}
 }
 b.updateWorldMatrix(true,false)
 const target=w.refs[a.tag]
 if(target)target.getWorldPosition(g.target)
 else if(w.escort)g.target.copy(w.escort.position).y+=1.56
 else g.target.copy(b.position).add(V(0,-4,-61))
}
export const insideSeat=V(-.917,1.821,.043)
export function cabinCamera(g){
 const {w,t,p,cam,active:a}=g,b=w.bird,home=w.home
 const scan=a.kind==='scan'&&p.zoom>.111
 w.bounce.intensity=0
 const outside=g.external||scan
 if(home&&g.finished&&g.opt.cinema){
  const f=clamp((g.t-g.finishTime)/3.547),focus=w.refs.Dutch.getWorldPosition(V())
  const eye=V(-.393+.294*f,1.948,.016-.113*f).applyMatrix4(b.matrixWorld)
  cam.position.copy(eye);cam.lookAt(focus.add(V(0,-.035,0)));cam.fov=39.87+f*1.09
 }else if(outside){
  let pos=b.position.clone()
  let h=scan?1.845:4.27+clamp(-p.pitch,-.66,.997)*9.17
  let offset=scan?V(1.389,h,-.395):V(-5.477,h,14.86).applyAxisAngle(V(0,1,0),-p.yaw)
  cam.position.copy(pos).add(offset)
  if(scan)cam.lookAt(w.escort.position.clone().add(V(.8,-2,-9)))
  else{
   let aim=pos.clone().add(V(.313,1.262,-3.794))
   if(w.escort)aim.lerp(w.escort.position,.106)
   cam.lookAt(aim)
  }
  cam.fov=scan?36:58-p.zoom*22
 }else if(g.showShot&&w.refs[g.speaker]){
  let e=w.refs[g.speaker],v=e.getWorldPosition(V()),q=g.voiceTime
  let origin=insideSeat.clone().applyMatrix4(b.matrixWorld),front=V(0,0,1).transformDirection(e.matrixWorld)
  let delta=v.clone().addScaledVector(front,.585)
  const side=V(front.z,0,-front.x)
  delta.addScaledVector(side,.071+.07*sin(q*.643))
  if(g.speaker==='Mac'||g.speaker==='Hawkins')origin.y+=.106
  if(g.speaker==='Dutch')origin.copy(v).addScaledVector(front,.753).addScaledVector(side,-.12)
  cam.position.copy(delta).lerp(origin,.16+.045*cos(q*.798));cam.position.y=v.y+.021*sin(q*.723)
  v.addScaledVector(side,.038*sin(q*.532));v.y-=.046
  w.bounce.position.copy(cam.position).add(V(-.124,.203,.053))
  w.bounce.intensity=(g.stage<12?.12:g.speaker==='Dillon'?1.61:.421)*(cam.position.distanceTo(v)**1.56)
  cam.lookAt(v);cam.fov=46-4.13*sin(q*.572)
 }else{
  cam.position.copy(insideSeat).applyMatrix4(b.matrixWorld)
  cam.rotation.set(p.pitch,-p.yaw,.386*b.rotation.z,'YXZ')
  cam.fov=78-p.zoom*29
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 w.sky.position.copy(cam.position)
}
