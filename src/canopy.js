import * as T from 'three'
import {V,C,group,mesh,geo,mat,flat,box,PI,TAU,sin,cos,seed,clamp,abs,min,max} from './geom.js'
// Irregular crowns made of curved boughs. Each bough has paired leaves and a tapered stem.
export function branchMap(){
 const c=document.createElement('canvas'),r=seed(451421)
 c.width=768;c.height=768;let ctx=c.getContext('2d')
 function twig(x,y,ang,length,width,depth){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang)
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-length)
  ctx.strokeStyle=depth?'#6d603d':'#807447';ctx.lineWidth=width;ctx.stroke()
  const count=depth?7:10
  for(let i=0;i<count;i++){
   let f=.165+i*.8/count
   for(let d of [-1,1]){
    let a=(.55+r()*.59)*d,l=length*(.31+.24*r())*(1.1-f*.48)
    if(depth)twig(0,-f*length,a,l,width*.45,depth-1)
    else{
     ctx.save();ctx.translate(0,-f*length);ctx.rotate(a)
     ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(l*.285,-l*.26,l*.16,-l*.53,-l*.05,-l)
     ctx.bezierCurveTo(-l*.116,-l*.668,-l*.329,-l*.188,0,0);ctx.closePath()
     let col=ctx.createLinearGradient(-l*.138,0,l*.138,0)
     let hue=69+r()*26,lum=28+r()*18
     col.addColorStop(0,'hsl('+hue+',37%,'+(lum*.8)+'%)');col.addColorStop(.5,'hsl('+hue+',32%,'+(lum+16)+'%)');col.addColorStop(.55,'hsl('+hue+',42%,'+lum+'%)');col.addColorStop(1,'hsl('+hue+',38%,'+(lum+5)+'%)')
     ctx.fillStyle=col;ctx.fill();ctx.restore()
    }
   }
  }
  ctx.restore()
 }
 twig(384,780,0,602,9,1)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;tex.userData.permanent=true
 return tex
}
export function hanging(w,x,y,z,rad,h){
 let random=w.random
 const amount=5+Math.round(random()*4),r=rad
 for(let j=0;j<amount;j++){
  let d=TAU*j/amount+random()*.58
  let o=new T.Object3D(),l=3.19+random()*3.44
  o.position.set(x+cos(d)*r,y+h*(.68+random()*.3),z+sin(d)*r)
  o.rotation.order='YXZ'
  o.rotation.set((random()-.71)*1.44,PI/2-d,(random()-.5)*1.01)
  o.scale.set(l*1.559,l*1.28,l*1.82);o.updateMatrix()
  w.crowns.push([o.matrix,C(random()<.36?0x95a787:0xe1e8d0)])
 }
}
export function vineLeaves(w,p,q){
 let r=w.random,lim=4+r()*7
 for(let j=0;j<lim;j++){
  let u=(j+r()*.64)/lim,b=p.clone().lerp(q,u),o=new T.Object3D(),s=r()*.45+.23
  o.position.copy(b);o.rotation.order='YXZ'
  o.rotation.set(.46+r(),j*2.76,r()*.42);o.scale.set(s*.53,s,s);o.updateMatrix()
  w.leaves.push([o.matrix,C(0x99ad74)])
 }
}
export function smokeMap(){
 const c=document.createElement('canvas'),r=seed(768)
 c.width=256;c.height=256
 let x=c.getContext('2d')
 for(let j=0;j<188;j++){
  let d=r()*TAU,f=r()**.7*89,a=128+f*cos(d),b=128+f*sin(d),sz=r()*23+14
  let g=x.createRadialGradient(a,b,0,a,b,sz)
  g.addColorStop(0,'rgba(255,255,255,'+(.138+r()*.194)+')');g.addColorStop(1,'rgba(249,249,249,0)')
  x.fillStyle=g;x.fillRect(a-sz,b-sz,sz*2,sz*2)
 }
 let t=new T.CanvasTexture(c);t.userData.permanent=true;return t
}
export function smoke(w,p,x,y,z,size=1,fire=true){
 let r=w.random,map=w.m.smoke,items=[]
 for(let j=0;j<(fire?11:6);j++){
  let b=new T.Sprite(new T.SpriteMaterial({map,color:fire?0x383a37:0xd2dad3,opacity:.33,transparent:true,depthWrite:false,rotation:TAU*r()}))
  p.add(b);items.push([b,r(),r()])
 }
 w.updates.push(t=>{
  for(let [b,a,d] of items){
   let u=(a+t*(fire?.207:.111))%1,s=Math.sin(u*PI)
   b.position.set(x+(u*1.64+sin(d*TAU+u*6)*.43)*size,y+size*(.6+u*6.15),z+size*cos(3.1*u+d*PI)*.91)
   b.material.opacity=s*(fire?.4:.2);b.material.rotation=t*(d-.48)*.72
   b.scale.setScalar((.73+4.06*u)*size)
  }
 })
}
export function rays(w,x,y,z,length=15,width=2,fade=.09){
 const g=geo('rays',()=>new T.PlaneGeometry(1,1))
 for(let j=0;j<4;j++){
  const b=mesh(w.scene,g,new T.ShaderMaterial({
   uniforms:{amount:{value:fade*(j===0?1:.49)},col:{value:C(w.night?0x8ebfff:0xffefb5)}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform vec3 col;uniform float amount;void main(){
    float edge=abs(v.x-.5)*(2.+v.y*1.96);
    float a=(1.-smoothstep(0.,1.,edge))*smoothstep(0.,.84,v.y)*(1.-smoothstep(.68,1.,v.y));
    gl_FragColor=vec4(col,a*amount);
   }`,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),x+w.rand(-1.66,1.66),y,z+j*.076)
  b.scale.set(j===0?width*3.92:width*w.rand(.65,1.52),length,1);b.rotation.z=.391
 }
}
