import * as T from 'three'
import {V,group,mat,mesh,cyl,box,ell,stick,rope,batch,cos,sin,clamp,mix,TAU} from './geom.js'
// Ring sections with independent radii at the deltoid, elbow, extensor and wrist.
function volume(g,m,rings,n=24){
 const arr=[],tri=[]
 for(let i=0;i<rings.length;i++){
  const [y,xr,zr,dz=0,dx=0]=rings[i]
  for(let k=0;k<n;k++){
   const a=TAU*k/n,b=i*n+k,c=i*n+(k+1)%n
   arr.push(dx+xr*sin(a),y,dz+zr*cos(a))
   if(i<rings.length-1)tri.push(b,c,b+n,c,c+n,b+n)
  }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(arr,3));shape.setIndex(tri);shape.computeVertexNormals()
 return mesh(g,shape,m)
}
function hand(g,s){
 const m=s===1?0x9e6243:0x663822,nail=s===1?0xc18e70:0x996047
 const palm=group(g)
 ell(palm,m,s*.027,-.005,s*.011,.034,.067,.055,24)
 ell(palm,m,s*.027,-.038,s*.031,.044,.044,.052,18)
 ell(palm,m,s*.018,.028,s*.028,.026,.047,.049,18)
 const digit=(pts,r,c)=>{
  const points=pts.map(q=>V(s*q[0],q[1],s*q[2]))
  const padding=[1.1,.99,.86,.77,.61]
  for(let k=0;k<points.length;k++){
   let pt=points[k],rad=r*padding[k]
   ell(palm,m,pt.x,pt.y,pt.z,rad,rad,rad,14)
   if(k)stick(palm,m,points[k-1],pt,r*padding[k-1],rad,14)
  }
  const end=points.at(-1),last=points.at(-2),tip=end.clone().lerp(last,.39)
  let plate=ell(palm,nail,tip.x-.007*s,tip.y,tip.z-.004*s,.005,.008,r*.86,14)
  plate.rotation.y=.47
 }
 for(let j=0;j<4;j++){
  const y=.042-.0265*j,z=[-.044,-.051,-.049,-.038][j]
  digit([[.04,y,.002],[.047,y-.001,z+.019],[.031,y-.006,z-.012],[-.004,y-.01,z-.017],[-.029,y-.014,z-.009]],j===3?.0118:.0135)
 }
 digit([[.036,.017,.029],[.027,.046,.05],[.002,.064,.056],[-.022,.063,.049],[-.042,.051,.034]],.0187)
 batch(palm);return palm
}
export function rigGrip(w){
 const root=w.clasp=group(w.scene),pair=group(root),parts=[]
 for(let s of [-1,1]){
  const major=s===1,m=major?0xa46747:0x663922,cloth=major?0xa9181e:0xdcd4c7
  const arm=volume(root,m,[[-.02,.022,.025],[.08,.083,.073],[.26,.085,.086],[.43,.086,.091],[.58,.082,.082],[.77,.073,.073],[.95,.067,.068],[1.07,.046,.045],[1.15,.006,.009]])
  const lower=volume(root,m,[[-.14,.015,.012],[-.06,.056,.056],[.033,.069,.073],[.17,.073,.076],[.283,.074,.073],[.45,.064,.063],[.711,.047,.051],[.826,.043,.046],[.935,.042,.043],[1.034,.036,.037],[1.09,.012,.012]])
  const sleeve=volume(root,cloth,[[-.246,.012,.01],[-.21,.055,.071],[-.128,.09,.094],[.04,.109,.115],[.24,.107,.119],[.32,.106,.112],[.347,.108,.111],[.37,.105,.109],[.388,.088,.093]])
  const watch=major?group(root):null
  if(watch){
   cyl(watch,0x312922,0,0,0,.051,.054,.036,26)
   cyl(watch,0x665f52,0,0,.049,.028,.027,.012,24).rotation.x=Math.PI/2
   cyl(watch,0x181918,0,0,.057,.022,.022,.009,24).rotation.x=Math.PI/2
   box(watch,0xc5bd9e,0,.009,.062,.003,.017,.002)
   box(watch,0xc5bd9e,.005,.002,.062,.015,.002,.002)
  }
  hand(pair,s)
  parts.push({s,arm,lower,sleeve,watch})
 }
 const link=(obj,start,end)=>{
  let a=end.clone().sub(start);obj.position.copy(start)
  obj.scale.y=a.length();obj.quaternion.setFromUnitVectors(V(0,1,0),a.normalize())
 }
 pair.scale.setScalar(1.235)
 w.grip=(amount,tm)=>{
  let u=clamp(amount),strain=sin(tm*16)*.0034+sin(tm*6)*.0022
  pair.position.set(10.684-.15*u+strain,2.208-.207*u+strain,-47.244-u*.043)
  pair.rotation.set(.08-.21*u,-.55,.05+u*.67)
  pair.updateMatrixWorld(true)
  for(let {s,arm,lower,sleeve,watch} of parts){
   let start=V(10.696+.227*s,2.073+.009*s,-47.26+.617*s)
   let elbow=V(10.686+.316*s-u*.063,1.887-.076*u+.006*s+strain,-47.264+.328*s)
   let wrist=V(s*.027,-.038,s*.044).applyMatrix4(pair.matrixWorld)
   link(arm,start,elbow);link(sleeve,start,elbow);link(lower,elbow,wrist)
   if(watch){watch.position.lerpVectors(elbow,wrist,.795);watch.quaternion.copy(lower.quaternion);watch.rotateY(-.451)}
  }
 }
}
