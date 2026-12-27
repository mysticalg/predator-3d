import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c)
export const {sin,cos,PI,abs,max,min,sqrt,hypot,atan2,pow}=Math,TAU=Math.PI*2
export const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,f)=>a+(b-a)*f,d2=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
export const group=(par,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);par?.add(g);return g}
export const mat=(color,opts={})=>new T.MeshStandardMaterial({color,...opts})
export const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const geometries=new Map(),materials=new Map()
export function geo(name,fn){
 if(!geometries.has(name)){let g=fn();g.userData.permanent=true;geometries.set(name,g)}
 return geometries.get(name)
}
export function material(c){
 if(c?.isMaterial)return c
 if(!materials.has(c)){const m=mat(c);m.userData.permanent=true;materials.set(c,m)}
 return materials.get(c)
}
export function mesh(p,g,m,x=0,y=0,z=0){
 let o=new T.Mesh(g,material(m));o.position.set(x,y,z)
 o.castShadow=o.receiveShadow=!o.material.transparent && !o.material.isMeshBasicMaterial
 p?.add(o);return o
}
export const box=(p,m,x,y,z,w,h,l,rx=0,ry=0,rz=0)=>{
 const o=mesh(p,geo('b',()=>new T.BoxGeometry()),m,x,y,z)
 o.scale.set(w,h,l);o.rotation.set(rx,ry,rz);return o
}
export const ell=(p,m,x,y,z,w,h,l,detail=12)=>{
 const o=mesh(p,geo('s'+detail,()=>new T.SphereGeometry(1,detail,Math.max(5,detail*0.65|0))),m,x,y,z);o.scale.set(w,h,l);return o
}
export const cyl=(p,m,x,y,z,t,b,h,n=10)=>{
 const ratio=Math.round(t/b*100)/100
 const o=mesh(p,geo('c'+ratio+'x'+n,()=>new T.CylinderGeometry(ratio,1,1,n)),m,x,y,z)
 o.scale.set(b,h,b);return o
}
const up=V(0,1,0)
export const stick=(p,m,a,b,r,rt=r,n=8)=>{
 const d=b.clone().sub(a),o=cyl(p,m,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,rt,r,d.length(),n)
 o.quaternion.setFromUnitVectors(up,d.normalize());return o
}
export const rope=(p,m,points,r=.02,n=5)=>{
 const curve=new T.CatmullRomCurve3(points)
 return mesh(p,new T.TubeGeometry(curve,Math.max(5,points.length*2),r,n,false),m)
}
export function tex(str,linear=false){
 const t=new T.TextureLoader().load(window.art[str]);t.wrapS=t.wrapT=T.RepeatWrapping
 t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace
 t.anisotropy=4;t.userData.permanent=true;return t
}
export function radial(inner='white',n=128,soft=.3){
 const c=document.createElement('canvas');c.width=c.height=n
 let x=c.getContext('2d'),g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
 g.addColorStop(0,inner);g.addColorStop(soft,inner);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function glow(p,texture,color,x,y,z,size,opacity=.66){
 const s=new T.Sprite(new T.SpriteMaterial({map:texture,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity}))
 s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s
}
// Combine repeated rigid shapes in their parent's local coordinates. Animated joints stay independent.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const bins=new Map(),inv=root.matrixWorld.clone().invert()
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||m.material.transparent||!m.geometry.userData.permanent||!m.visible)return
  let k=m.geometry.uuid+'|'+(m.material.userData.permanent&&!m.material.map?'solid':m.material.uuid)
  let arr=bins.get(k);if(!arr)bins.set(k,arr=[])
  arr.push(m)
 })
 for(let arr of bins.values()){
  if(arr.length<2)continue
  let a=arr[0],tint=a.material.userData.permanent&&!a.material.map
  const inst=new T.InstancedMesh(a.geometry,tint?material(0xffffff):a.material,arr.length)
  inst.castShadow=a.castShadow;inst.receiveShadow=a.receiveShadow
  arr.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));if(tint)inst.setColorAt(i,m.material.color);m.removeFromParent()})
  root.add(inst)
 }
 return root
}
export function dispose(root){
 const used=new Set()
 function free(item){if(!item||used.has(item)||item.userData?.permanent)return;used.add(item);item.dispose?.()}
 root.traverse(o=>{
  if(o.isInstancedMesh)free(o)
  if(o.isLight)free(o.shadow)
  if(o.isMesh||o.isLine||o.isPoints)free(o.geometry)
  if(o.material){for(const m of [o.material].flat()){if(m.userData?.permanent)continue;for(let k of ['map','normalMap','alphaMap'])free(m[k]);free(m)}}
 })
}
export function animateLight(scene,color,power,pos,dist=12){
 const l=new T.PointLight(color,power,dist,1.6)
 l.position.copy(pos);scene.add(l);return l
}
export function interpolate(list,t){let a=Math.floor(clamp(t)*(list.length-1));return mix(list[a],list[Math.min(list.length-1,a+1)],clamp(t)*(list.length-1)-a)}
