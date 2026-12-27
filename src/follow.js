import {V,PI,sin,cos,clamp,mix,abs,max,min,hypot} from './geom.js'
import {character,pose} from './cast.js'
import {floor} from './coast.js'
export function addPlayer(w){
 const a=character('Dutch');w.scene.add(a);a.visible=false;a.traverse(o=>o.castShadow=false);w.dutch=a
}
// Prevent the shoulder camera from slipping behind a wall, even in the narrow alley by the chart.
function blocked(w,x,z,stage,y){
 if(x< -18.5||x>17.22||z< -55.7)return true
 if(x> -2.21&&x<15.23&&z> -53.21&&z< -38.8){
   if(x< -1.78||x>14.77||z< -52.77)return true
   if(z> -39.23&&(x<1.4||x>5.96))return true
   if(abs(x-7.305)<.264&&(z> -42.29||z< -47.52))return true
   if(y>3.497&&hypot(x-3.45,z+44.9)<1.53)return true
   if(y<1.811&&x>1.4&&x<5.808&&z< -44.218&&z> -46.783)return true
   if(y<1.811&&x>9.18&&x<13.313&&z< -48.268&&z> -50.049)return true
 }
 if(stage!==3&&stage!==4&&y<2.24)for(let car of [w.jeep,w.escort,w.escort2])if(abs(x-car.position.x)<1.08&&abs(z-car.position.z)<1.57)return true
 if(z>38.3&&z<41.69&&abs(x)<3.39&&y<2.85)return true
 if(z> -33.5&&z< -30.44&&abs(x+8)<3.31&&y<2.85)return true
 for(let b of w.solid)if(abs(x-b.x)<b.r+.185&&hypot(x-b.x,z-b.z)<b.r+.185)return true
 return false
}
export function follow(w,cam,p,stage,now,speed,third,speak,transition,zoom){
 const helicopter=stage<=1||stage===18,car=stage===3||stage===4,table=stage===8,grip=stage===11
 const a=w.dutch, fwd=V(sin(p.yaw),0,-cos(p.yaw)),right=V(-fwd.z,0,fwd.x)
 const ext=third&&!table&&!grip&&!zoom
 a.visible=!helicopter&&!table&&!grip&&!transition&&(ext||!car)
 a.userData.mask.visible=stage<=4
 a.userData.head.visible=ext
 a.rotation.set(0,PI-p.yaw,0)
 a.position.set(p.x,p.y-p.head,p.z).addScaledVector(fwd,ext?0:-.207)
 pose(a,now*1.12,car?0:clamp(speed/3.7),speak?.who==='Dutch',car)
 if(speak)a.userData.fit?.(speak.who==='Dutch'?speak.voice:0,now)
 if(p.crouch>.01&&a.visible&&!car){
  for(let leg of a.userData.legs){
   leg.leg.rotation.x-=p.crouch*1.85;leg.knee.rotation.x+=p.crouch*3.43
  }
  a.userData.chest.rotation.x=p.crouch*.393
 }else a.userData.chest.rotation.x=0
 if(car&&!transition){
  a.position.copy(w.jeep.position).add(V(-.428,.482,-.203).applyQuaternion(w.jeep.quaternion))
  a.rotation.y=w.jeep.rotation.y
  a.userData.head.rotation.y=clamp(-p.yaw,-.87,.87)
 }
 if(!ext)return 'first'
 if(helicopter){
  w.cabin.visible=false
  let craft=stage===18?w.exitBird:w.inbound
  craft.visible=true
  craft.position.set(p.x,p.y-1.436,p.z)
  craft.rotation.y=stage===18?mix(-1.67,0,clamp((p.z+32)/18)):mix(-1.57,-PI,clamp((p.z-40)/19))
  craft.rotation.z=.031*sin(now*2.3)
  craft.rotation.x=.031*clamp(p.speed/8)
  // Angle across the airframe to keep the tail clear of the camera.
  let a=p.yaw+(stage===18?-.32:.317)
  let k=stage===18?12.67:13.55,h=clamp(-p.pitch+.147,.115,1.29)
  let focus=V(p.x,p.y+.44,p.z)
  cam.position.copy(focus).add(V(-sin(a)*cos(h)*k,sin(h)*k,cos(a)*cos(h)*k))
  if(stage===18&&p.z< -19)cam.position.y=max(cam.position.y,7.43)
  cam.lookAt(focus.clone().addScaledVector(fwd,4.529));return 'chase'
 }
 if(transition){return 'first'}
 if(car){
  let a=p.yaw+.124,k=6.17,h=clamp(-p.pitch+.299,.079,1.242)
  cam.position.set(p.x-sin(a)*cos(h)*k,1.87+sin(h)*k,p.z+cos(a)*cos(h)*k)
  cam.lookAt(V(p.x,1.451,p.z).addScaledVector(fwd,2.5))
  return 'chase'
 }
 let inside=p.z< -37&&p.z> -53.5&&p.x> -2.7&&p.x<15.73
 let back=inside?1.98:2.82, rightStep=.47, pivot=V(p.x,p.y-.078,p.z)
 let pitch=clamp(p.pitch,-1.04,.681)
 let offset=V().addScaledVector(fwd,-back*cos(pitch)).addScaledVector(right,rightStep);offset.y=.316-back*sin(pitch)
 let dest=pivot.clone()
 for(let j=1;j<=35;j++){
  let v=pivot.clone().addScaledVector(offset,j/35)
  v.y=clamp(v.y,floor(v.x,v.z)+.3,v.z< -38.2&&v.x> -2.8&&v.x<15.9?3.28:9)
  if(blocked(w,v.x,v.z,stage,v.y))break
  dest.copy(v)
 }
 if(dest.distanceTo(pivot)<.71){a.userData.head.visible=false;a.visible=false;return 'first'}
 cam.position.copy(dest)
 const target=pivot.clone().addScaledVector(fwd,4.63*cos(pitch)).addScaledVector(right,.41)
 target.y+=4.63*sin(pitch)-.171
 cam.lookAt(target);return 'shoulder'
}
