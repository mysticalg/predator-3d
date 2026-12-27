import * as T from 'three'
import {V,C,group,geo,seed,clamp,sin,cos,PI,TAU,min,max,abs} from './geom.js'
let atlas,leaf
function boughs(tile){
 const c=document.createElement('canvas');c.width=c.height=768
 const a=c.getContext('2d'),r=seed(tile?702:821)
 if(tile){a.fillStyle='#486046';a.fillRect(0,0,768,768)}
 function group(x,y,size,tint){
  let intensity=.78+r()*.25+.14*tint
  for(let d=0;d<5;d++){
   const theta=d*TAU/5+r()*.71,cx=x+size*.43*sin(theta),cy=y+size*.43*cos(theta),rr=size*(.42+.37*r())
   const grad=a.createRadialGradient(cx,cy,0,cx,cy,rr)
   grad.addColorStop(0,'rgba(26,46,26,.93)');grad.addColorStop(.79,'rgba(37,54,35,.95)');grad.addColorStop(1,'rgba(41,61,33,0)')
   a.fillStyle=grad;a.fillRect(cx-rr,cy-rr,2*rr,2*rr)
   for(let j=0;j<92;j++){
    const v=r()*TAU,k=r()**.67*rr
    let xx=cx+k*cos(v),yy=cy+k*sin(v),scale=r()*.066+.027,shade=(r()*.35+.27+.44*j/92)*intensity*clamp((.93-.36*k/rr))
    a.beginPath()
    a.ellipse(xx,yy,scale*rr*2.263,scale*rr*(.77+r()*.51),v+r()*.88,0,TAU)
    a.fillStyle='hsl('+(77+r()*44)+', '+(13+r()*47)+'%, '+(23+54*shade)+'%)';a.fill()
   }
  }
 }
 if(tile){
  for(let j=0;j<155;j++){
   let x=r()*768,y=r()*768,size=35+r()*78
   group(x,y,size,1)
  }
 }else{
  for(let i=0;i<56;i++){
   let k=r()*253,u=TAU*r()
   group(384+sin(u)*k,384+cos(u)*k,76+43*r(),i/58)
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;t.userData.permanent=true
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function topsMaterials(){
 if(!atlas){
  atlas=new T.MeshLambertMaterial({color:0xb2bd9f,map:boughs(true)})
  atlas.map.repeat.set(3.4,2.7);atlas.userData.permanent=true
  leaf=new T.MeshLambertMaterial({map:boughs(false),color:0xb6c5a8,alphaTest:.425,side:T.DoubleSide})
  leaf.userData.permanent=true
 }
 return [atlas,leaf]
}
export function trimGrove(root,base,random){
 const span=base.count*4
 const shape=geo('foliage-crown',()=>{
  const g=new T.PlaneGeometry(2.62,2.63,3,3),a=g.attributes.position
  for(let j=0;j<a.count;j++){
   let x=a.getX(j),y=a.getY(j)
   a.setXYZ(j,x,y,.38-.272*(x*x+y*y))
  }
  g.computeVertexNormals();return g
 })
 const inst=new T.InstancedMesh(shape,leaf,span)
 inst.position.copy(base.position)
 const m=new T.Matrix4(),o=new T.Object3D(),c=C()
 for(let j=0;j<base.count;j++){
  base.getMatrixAt(j,m);base.getColorAt(j,c)
  for(let k=0;k<4;k++){
   const theta=k*2.094+j*2.375
   o.position.set(k===3?0:.611*sin(theta),k===3?.698:.375,k===3?0:.611*cos(theta))
   o.rotation.order='YXZ';o.rotation.set(k===3?-PI*.5:-.47-.46*random(),theta,.81*random())
   o.scale.setScalar(.939+random()*.292);o.updateMatrix()
   inst.setMatrixAt(4*j+k,o.matrix.premultiply(m));inst.setColorAt(4*j+k,c)
  }
 }
 inst.computeBoundingSphere()
 root.add(inst)
 return inst
}
