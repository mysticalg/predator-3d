import {V,group,stick,box,cyl,ell,mesh,geo,flat,glow,rope,animateLight,PI,TAU,clamp,sin,cos,mix,seed,min,max} from './geom.js'
import {stitch} from './patrol.js'
import {walk} from './actors.js'
import {dialogue} from './conversation.js'
const smooth=u=>clamp(u)*clamp(u)*(3-2*clamp(u))
const focus=o=>o.userData.head.getWorldPosition(V())
const wood=0x70472a,edge=0x936943,metal=0x31332d
// Anchor the four paper exchanges to one pair of marks inside the main hut.
export function furnish(w){
 const woodwork=group(w.scene,4,w.floor(4,-14.82),-14.82),rand=seed(172849)
 const slats=group(woodwork)
 for(let j=0;j<62;j++){
  const y=.017+.047*j
  const color=[0x684331,0x583825,0x856542,0x704832,0x745438][j%5]
  box(slats,color,0,y,-2.726,6.396,.042,.042,-.18,0,(rand()-.5)*.001)
  for(let d of [-1,1])box(slats,color,3.163*d,y,0,.048,.04,5.421,0,0,.12)
 }
 for(let j=-3;j<=3;j++){
  stick(slats,wood,V(.886*j,0,-2.664),V(.886*j+.024,2.97,-2.68),.057,.048)
  if(j!==0)for(let d of [-1,1])stick(slats,wood,V(d*3.122,0,j*.839),V(d*3.143,3.027,j*.839),.032)
 }
 for(let d of [-1,1]){
  let blind=group(woodwork,3.076*d,.474,-.462)
  const pane=flat(0xaca589,{transparent:true,opacity:.29,depthWrite:false})
  box(blind,pane,0,.966,-.3,.011,1.662,2.362)
  let cords=group(blind)
  for(let j=0;j<34;j++){
   const y=.176+j*.049
   box(cords,j%2?0x392a1c:0x3c3329,-.026*d,y,-.3,.035,.034,2.386,0,0,.171)
  }
  for(let k of [-1,0,1])stick(cords,0xb08557,V(-.057*d,.114,-.3+k*.956),V(-.049*d,2.148,-.31+k*.956),.006)
  for(let j of [.128,1.879])box(cords,wood,-.056*d,j,-.3,.081,.062,2.485)
  box(cords,edge,-.083*d,.798,-.311,.076,.086,2.748,-.46,0,0)
  stitch(cords)
 }
 for(let j of [-2.026,1.286]){
  let shelf=group(woodwork,j,0,-2.37)
  for(let x of [-.641,.641])box(shelf,wood,x,1.014,0,.086,2.027,.244)
  for(let k=0;k<4;k++){
   const y=.251+.493*k
   box(shelf,edge,0,y,0,1.446,.047,.446)
   if(k<2){
    for(let n=0;n<3;n++){
     let x=-.429+n*.431
     box(shelf,n===0?0x6a6046:0x3b4334,x,y+.192,.021,.396,.297,.319)
     box(shelf,metal,x,y+.158,.178,.402,.034,.026)
     box(shelf,0xc9b386,x,y+.228,.191,.129,.049,.006)
    }
   }else for(let n=0;n<9;n++){
    let x=-.475+.123*n;
    const bottle=n%3===1?0x5a2719:0x2d3425
    let h=.14+.069*rand()
    cyl(shelf,bottle,x,y+.027+h*.5,0,.051,.054,h)
    cyl(shelf,bottle,x,y+h+.042,0,.017,.049,.052)
    cyl(shelf,bottle,x,y+h+.091,0,.018,.019,.088)
    cyl(shelf,metal,x,y+h+.146,0,.02,.022,.021)
    if(n%3)cyl(shelf,0x977f58,x,y+.115,0,.054,.055,.066)
   }
  }
 }
 for(let i=0;i<4;i++){
  box(slats,wood,-2.791+i*1.842,2.842,0,.071,.092,5.82)
  stick(slats,0x4a3724,V(-2.791+i*1.842,2.77,2.823),V(-2.791+i*1.842,3.7,0),.045)
 }
 for(let i=0;i<9;i++){
  let y=.069+.195*i,x=2.617,z=1.814
  box(slats,i%3?0x634c35:0x695435,x,y,z,.96,.17,.796)
  if(i%3===2)box(slats,metal,x,y+.045,z,.991,.055,.823)
 }
 const lamp=group(woodwork,1.192,2.471,.194)
 stick(lamp,0x161616,V(0,.292,0),V(0,1.126,0),.008)
 cyl(lamp,metal,0,.113,0,.042,.163,.124,18)
 ell(lamp,flat(0xeab272),0,.034,0,.05,.073,.05,12)
 glow(lamp,w.lightMap,0xffaf63,0,.014,0,.69,.23)
 stitch(woodwork)
}
export function hutShot(field){
 const {g,cam,hero}=field,{active:a,w,voiceTime:t}=g
 if(g.zone!=='camp'||g.stage<8||g.stage>11||w.sequence)return false
 const actor=w.crew.find(o=>o.name==='Dillon')
 if(!actor?.obj)return false
 const second=actor.obj,mark=V(4.063,w.floor(4,-14.82),-15.143),time=a.a+t
 const s=dialogue(a,t),rush=smooth((time-1762.129)/1.415)
 // Move the stand-ins only for the duration of this render. B or a drag returns to free look.
 const close=clamp((time-1763.43)/.412)
 const space=.366+(1-rush)*.409+.018*sin(t*.81)
 let saved=[]
 for(let [i,obj] of [hero,second].entries()){
  const data=obj.userData,sign=i?1:-1
  saved.push([obj,obj.position.clone(),obj.rotation.clone(),data.head.rotation.clone(),data.held?.visible,obj.visible])
  obj.visible=true;obj.position.copy(mark)
  obj.position.x+=sign*space;obj.position.z+=i?-.083:.076
  obj.rotation.y=-sign*(PI*.5-.083)-.016*sin(t*1.78)
  if(data.held)data.held.visible=false
  const jaw=data.name===s.speaker?s.jaw:0
  const nod=.035*cos(t*2.847+i)+.061*sin(t*1.197+i)
  const glance=clamp(1-rush)*(time<1754?.434:.186)
  walk(obj,0,0,{time:g.t+.339*i,jaw,rest:true,clasp:!i?rush:0})
  data.head.rotation.y=.099*sign+nod*.79
  data.head.rotation.x=nod*.59+glance+(i?-.039:.039)-.076*jaw
  data.head.rotation.z=.018*sin(t*2.57)-sign*.022
  data.body.rotation.x+=.045*close
  obj.updateMatrixWorld(true)
 }
 field.afterHut=()=>{
  for(let [o,pos,rot,head,hvis,vis] of saved){
   o.position.copy(pos);o.rotation.copy(rot);o.userData.head.rotation.copy(head);o.visible=vis
   if(o.userData.held)o.userData.held.visible=hvis
   if(o!==hero)walk(o,0,0,{time:g.t})
  }
  field.afterHut=null
 }
 field.mode='dialogue';field.shade.visible=false
 const h1=focus(hero),h2=focus(second),centre=h1.clone().lerp(h2,.5)
 let eye,at,fov
 let wiggle=sin(t*.713+1.111)
 const reply=s.speaker==='Dillon'
 if(time<1749.635){
  let f=smooth((time-1742.32)*.147)
  eye=mark.clone().add(V(-1.716+.837*f,1.446+.154*f,2.081))
  at=mark.clone().add(V(1.061-.371*f,1.158+.272*f,-.014))
  fov=45-7.11*f
 }else if(time<1762.23){
  const face=reply?h2:h1
  eye=face.clone().add(V(reply?-.843:.741,.078+.083*wiggle,.543+.032*wiggle))
  at=face.clone().add(V((reply?-1:1)*.079,-.038,.064))
  fov=26.194+1.468*wiggle
 }else if(time<1774.499){
  let l=smooth((time-1763.6)/11.176)
  eye=centre.clone().add(V(-.214+.303*l+.031*wiggle,.058+.071*(1-rush),1.196-.098*l+(1-rush)*.437))
  at=centre.clone().add(V(.014+.027*wiggle,-.055-.132*(1-rush),0))
  fov=30.626-2.421*l+12.381*(1-rush)
 }else{
  // Alternate sides of the same screen axis. The listener's ear and shoulder stay in frame.
  let sign=reply?1:-1,face=reply?h2:h1
  let settle=smooth((time-1774.49)*.171)
  eye=centre.clone().add(V(-sign*(.846+.057*wiggle),.017+.024*cos(t+.107),(reply?.762:.387)+.037*wiggle))
  at=face.clone().add(V(-sign*(reply?.187:.214),-.021-.016*wiggle,.048))
  fov=(reply?21.858:23.841)-.54*settle+.93*cos(t*.528)
 }
 cam.position.copy(eye);cam.lookAt(at);cam.fov=fov
 field.key.position.copy(centre).add(V(-.778,.449,1.187));field.key.intensity=1.493
 field.rim.position.copy(centre).add(V(.372,.644,-.913));field.rim.intensity=1.851
 return true
}
