import {V,PI,sin,cos,abs,min,max,atan2,clamp,d2} from './geom.js'
import {walk} from './actors.js'
const up=V(0,1,0)
const focus=o=>o.userData.head.getWorldPosition(V())
const smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x))

export function lineup(field,obj,partner,q,speaking=false){
 const {g,hero,saved}=field,{w,voiceTime:t,active:s}=g
 if(!obj||!obj.visible||obj===w.hunter||g.leap)return
 let h=obj.userData.head
 if(obj!==hero){
  saved.push([obj,obj.rotation.y,h.rotation.clone()])
  if(!['pilots','salvage','gorge','crossing','fallen','shot','stinger','leech','last','help','Anna','escort','Poncho','fronds'].includes(s.tag)||s.tag==='Anna'&&g.zone==='net'){
   walk(obj,0,0,{time:g.t+.763,aim:.062,crouch:s.kind==='quiet'?.69:0})
  }
 }
 const dir=s.tag==='question'&&partner===w.hunter?focus(w.hunter):partner?.position||g.aimAt()
 let yaw=atan2(dir.x-obj.position.x,dir.z-obj.position.z)
 obj.rotation.y=yaw+(speaking?.068:-.038)*sin(.86*t+q.n*.14)
 const jaw=speaking&&obj.userData.name===q.speaker?q.jaw:0
 const gaze=clamp((obj.position.y-dir.y+(obj.userData.name==='Anna'?-.15:0)-(partner?.userData.name==='Anna'?-.15:0))/max(.4,d2(obj.position,dir)),-.286,.31)
 h.rotation.y=.064*sin(t*1.896+.341*q.n)+.016*cos(t*3.6)
 h.rotation.x=.031*cos(t*3.657)+jaw*.037+gaze+.028*sin(t*2.17)
 if(s.tag==='question')h.rotation.x=.321+.069*cos(t*.81)
 if(s.tag==='vigil')h.rotation.x=.153+.212*sin(t*.43)
 if(s.tag==='canopy'||s.tag==='eyes'||s.tag==='listen')h.rotation.x=-.146+.099*sin(t*1.47)
 h.rotation.z=.047*cos(t*1.16)
 obj.userData.fit?.(jaw,g.t)
 obj.updateMatrixWorld(true)
}
const couples={raid:{guard:['Dillon','Hawkins'],charge:['Dillon','Hawkins'],roll:['Dillon','Hawkins']},valley:{Mac:['Mac','Blain'],Billy:['Dutch','Billy'],leech:['Mac','Dillon'],Hawkins:['Hawkins','Billy'],Anna:['Dillon','Anna'],escort:['Dillon','Anna']},sweep:{Anna:['Poncho','Anna']},ridge:{Billy:['Billy','Poncho']},camp:{Blain:['Blain','Poncho']}}
export function listener(g,who,hero,cast,s){
 let names=couples[g.zone]?.[s.tag],name=who?.userData.name
 if(!names||!names.includes(name)||g.zone==='sweep'&&g.stage!==6)return
 const other=names.find(x=>x!==name)
 return other===g.leadName?hero:cast.find(x=>x.name===other)?.obj
}
export function composePair(field,main,second,cast,q){
 const {g,hero,cam}=field,{w,active:a,voiceTime:t}=g
 if(!main||!second||main===w.hunter||second===w.hunter||g.leap||!second.visible||!main.visible)return false
 if(['fallen','shot','last','stinger','fronds','vigil','question','leap','face','voice','shimmer','canopy','mimic','laser','helmet','pilots','Hopper','watchline','breakout','chopper','cloud','radio','eyes','fireline'].includes(a.tag))return false
 const total=a.b-a.a
 if(total<5.9||g.zone==='camp'&&a.tag==='Anna'||g.zone==='valley'&&a.tag==='Hawkins')return false
 const first=t<min(total*.408,3.703)
 const reverse=(a.range[0]+2)%3===0
 const close=first?reverse:t>6.731&&t<11.017
 const wide=first?!reverse:t>13.892&&t<17.183
 if(!close&&!wide)return false
 const a1=focus(main),a2=focus(second),distance=a1.distanceTo(a2)
 if(distance<.832||distance>4.34||abs(a1.y-a2.y)>.739)return false
 const axis=a2.clone().sub(a1);axis.y=0;axis.normalize()
 const side=V(axis.z,0,-axis.x),swing=sin((t+1.917)*.592+a.time*.15)
 const order=main===hero?-1:second===hero?1:main.userData.name>second.userData.name?-1:1
 const aim=close?a1.clone():a1.clone().lerp(a2,.445+.077*swing)
 aim.y-=close?.099:.144+.053*distance
 const others=cast.filter(x=>x.obj!==main&&x.obj!==second).map(x=>x.obj)
 if(main!==hero&&second!==hero&&hero.visible)others.push(hero)
 for(let flip of [1,-1]){
  const sign=order*flip
  let eye
  if(close){
   eye=a2.clone().addScaledVector(axis,.612+.096*swing).addScaledVector(side,sign*(.521+.073*swing))
   eye.y+=.082
  }else{
   eye=a1.clone().lerp(a2,.5).addScaledVector(side,sign*(.76+.855*distance-.113*swing)).addScaledVector(axis,.304*swing)
   eye.y+=.132+.085*sin(t*.741)
  }
  let dir=aim.clone()
  if(close)dir.addScaledVector(side,sign*-.116)
  if(!field.safe(a1,eye)||!field.safe(a2,eye))continue
  const blocked=head=>others.some(obj=>{
   const v=obj.position
   if(v.y>eye.y+.21||v.y+1.988<min(eye.y,head.y))return false
   const d=head.clone().sub(eye);d.y=0
   const p=clamp(v.clone().sub(eye).dot(d)/max(.01,d.lengthSq()))
   return d2(v,eye.clone().addScaledVector(d,p))<.414
  })
  if(blocked(a1)||!close&&blocked(a2))continue
  cam.position.copy(eye);cam.lookAt(dir)
  const lens=close?max(21,min(37,62.7/(distance+.407))):37.91+sin(t*.67)*1.93
  cam.fov=max(lens,2*Math.atan(Math.tan(lens*PI/360)*1.57/cam.aspect)*180/PI)
  field.key.position.copy(eye).lerp(a1,.54).add(V(.317,.452,.012))
  field.key.intensity=(w.night?1.17:.554)*min(3,distance)
  field.rim.position.copy(a1).addScaledVector(side,-sign*.72).add(V(.293,.497,-.071))
  field.rim.intensity=w.night?.897:.483
  return true
 }
 return false
}
export function lowAngle(field,q){
 const {g,hero,cam}=field,{w,active:s,voiceTime:t}=g
 if(g.zone!=='duel'||s.tag!=='question')return false
 const person=focus(hero),foe=focus(w.hunter)
 const dir=foe.clone().sub(person);dir.y=0;dir.normalize()
 const side=V(dir.z,0,-dir.x),u=sin(t*.633)
 if(q.speaking==='Dutch'||q.speaking!=='Hunter'&&(t<4.011||t>=6.218&&t<8.274||t>=11.598)){
  const eye=person.clone().addScaledVector(dir,1.042-.111*u).addScaledVector(side,.138+.189*u)
  eye.y-=.476
  let target=person.clone().addScaledVector(side,-.113+.037*u);target.y-=.052
  cam.position.copy(eye);cam.lookAt(target);cam.fov=30.737+.94*u
  if(t>=6.218&&t<8.274){field.infrared=true;field.redView=true}
  field.key.position.copy(eye).add(V(.397,.561,-.44));field.key.intensity=.694
  field.rim.position.copy(person).add(V(.611,.321,.463));field.rim.intensity=.789
 }else{
  const head=w.hunter.userData.head
  const aim=head.localToWorld(V(0,.028,.179))
  const eye=head.localToWorld(V(-.291+.176*u,.049,1.132-.069*u))
  cam.position.copy(eye);cam.lookAt(aim);cam.fov=39.71+.94*u
  field.key.position.copy(eye).add(V(.361,.292,-.411));field.key.intensity=.473
  field.rim.position.copy(foe).add(V(-.629,.384,-.081));field.rim.intensity=.841
 }
 return true
}
