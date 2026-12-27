import * as T from 'three'
import {branchMap,smokeMap,hanging,vineLeaves,rays} from './canopy.js'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,tex,radial,animateLight} from './geom.js'
let materials,lightMap,footMap,canopy,clock={value:0}
const shape=(pos,uv,indices,colors)=>{
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals();return g
}
function leafTexture(kind){
 const p=document.createElement('canvas'),r=seed(81)
 p.width=384;p.height=768
 const ctx=p.getContext('2d')
 ctx.translate(192,768);ctx.scale(1,-1)
 const stroke=(a,b,c,d,width,color)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()
 }
 let grad=ctx.createLinearGradient(-192,0,192,0)
 for(let [x,c] of [[0,'#738255'],[.3,'#98aa74'],[.49,'#b5bd88'],[.5,'#e4dd97'],[.51,'#8b9856'],[.8,'#758549'],[1,'#566239']])grad.addColorStop(x,c)
 if(kind===1){
  for(let d of [-1,1])for(let i=0;i<33;i++){
   let f=i/33,a=18+f*701+r()*6,wd=d*(194*(1-f*.65)*Math.pow(sin(.44+f*2.69),.46)),off=93+60*f
   ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(0,a)
   ctx.bezierCurveTo(wd*.4,a+2,wd*.77,a+off*.5,wd,a+off)
   ctx.quadraticCurveTo(wd*.52,a+off*.41,0,a+24);ctx.closePath();ctx.fill()
   stroke(0,a+10,wd*.81,a+off*.73,1.7,'#e8e49b66')
  }
 }else{
  for(let d of [-1,1]){
   ctx.fillStyle=grad
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(165*d,133,319*d,437,0,768)
   ctx.closePath();ctx.fill()
   ctx.save();ctx.clip()
   for(let j=0;j<188;j++){
    let a=28+j*3.91
    ctx.beginPath();ctx.moveTo(0,a);ctx.quadraticCurveTo(96*d,a+42,214*d,a+138+r()*15)
    ctx.strokeStyle=j%5===0?'#ffffb24d':r()>.5?'#334b2765':'#e0e9ae34';ctx.lineWidth=r()*2.8+.6;ctx.stroke()
    if(r()>.966)stroke(d*(30+r()*90),a+26,223*d,a+116,r()*5+2,'#253818')
   }
   ctx.restore()
  }
  for(let j=0;j<1800;j++){ctx.fillStyle=r()>.44?'#d1dd8124':'#302e1239';ctx.globalCompositeOperation='source-atop';ctx.fillRect(r()*370-185,r()*768,r()*5,r()*5)}
 }
 stroke(0,0,0,765,kind?4:6,'#cdc882')
 const t=new T.CanvasTexture(p);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function canopyTexture(){
 const c=document.createElement('canvas');c.width=c.height=512
 const a=c.getContext('2d'),random=seed(576)
 a.fillStyle='#fff';a.fillRect(0,0,512,512)
 for(let i=0;i<168;i++){
  let x=random()*512,y=random()*512
  for(let j=0;j<21;j++){
   a.fillStyle='rgba(0,0,0,'+(.32+random()*.55)+')';let xx=x+random()*88-44,yy=y+random()*88-44
   let w=4+random()*19,h=3+random()*5,rot=random()*PI
   for(let u=-512;u<=512;u+=512)for(let v=-512;v<=512;v+=512){
    if(xx+u< -30||xx+u>542||yy+v< -30||yy+v>542)continue
    a.beginPath();a.ellipse(xx+u,yy+v,w,h,rot,0,TAU);a.fill()
   }
  }
 }
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function foliageShader(m,wind){
 m.onBeforeCompile=s=>{
  s.uniforms.fTime=clock;s.uniforms.shadeTex={value:canopy}
  s.vertexShader='varying vec3 fWorld;uniform float fTime;\n'+s.vertexShader
  s.fragmentShader='varying vec3 fWorld;uniform sampler2D shadeTex;\n'+s.fragmentShader
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec4 pos4=vec4(position,1.);
   #ifdef USE_INSTANCING
      pos4=instanceMatrix*pos4;
   #endif
   fWorld=(modelMatrix*pos4).xyz;
   `+(wind?'transformed.x+=.024*sin(fWorld.x+fWorld.z*.7+fTime*1.65)*uv.y; transformed.y+=.017*cos(fTime*1.1+fWorld.x*2.)*uv.y;':''))
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 projection=(fWorld.xz+fWorld.y*vec2(.43,-.27))*.048;
   float sun=texture2D(shadeTex,projection,1.6).r;
   float pat=texture2D(shadeTex,projection*.49,2.).r;
   outgoingLight*=mix(vec3(.39,.53,.57),vec3(1.50,1.42,1.15),sun*.84+pat*.28);
   `+(wind?'outgoingLight += diffuseColor.rgb*(.135+.32*sun)*(.3+vMapUv.y);':'')+'\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>wind?'wind-v3':'dapple-v3'
}
export function library(){
 if(materials)return materials
 lightMap=radial('rgba(255,255,255,.94)',128,.01);footMap=radial('rgba(255,255,255,1)',128,.17)
 canopy=canopyTexture()
 for(let t of [lightMap,footMap,canopy])t.userData.permanent=true
 materials={lightMap,footMap,smoke:smokeMap()}
 for(let n of ['ground','cliff','dirt','plank','bark']){
  const m=mat(0xffffff,{map:tex(n),normalMap:tex(n+'_n',true),normalScale:new T.Vector2(.78,.78),roughness:.93,vertexColors:n==='ground'||n==='dirt'})
  m.userData.permanent=true;foliageShader(m,false);materials[n]=m
 }
 for(let i=0;i<3;i++){
  let m=new T.MeshLambertMaterial({color:0xffffff,map:i===2?branchMap():leafTexture(i),alphaTest:.49,side:T.DoubleSide,vertexColors:true})
  m.userData.permanent=true;foliageShader(m,true);materials['leaf'+i]=m
 }
 return materials
}
function frond(type){
 return geo('frond'+type,()=>{
  let p=[],u=[],i=[],colors=[]
  for(let j=0;j<=7;j++){
   let t=j/7,f=.28+t*.76
   for(let k=0;k<3;k++){
    let edge=k-1
    p.push(edge*.5,(type?.96:.66)*t-(type?.93:.52)*t*t-Math.abs(edge)*.065-.07*sin(t*5.8)*edge,t)
    u.push(k*.5,t);colors.push(f*.94,f,f*.84)
    if(k<2&&j<7){let n=j*3+k;i.push(n,n+3,n+1,n+1,n+3,n+4)}
   }
  }
  return shape(p,u,i,colors)
 })
}
function stem(){
 return geo('trunk',()=>{
  let p=[],u=[],i=[],ns=12
  for(let j=0;j<=7;j++)for(let k=0;k<=ns;k++){
   let a=k*TAU/ns,v=j/7,rad=(1-v*.53+Math.exp(-v*17)*(.56+.24*cos(a*5)))*(1+.093*sin(a*4+v*5))
   p.push(rad*cos(a)+.39*sin(v*4),v,rad*sin(a)+.38*sin(v*6))
   u.push(k/ns*1.96,v*6.15)
   if(k<ns&&j<7){let a=j*(ns+1)+k;i.push(a,a+ns+1,a+1,a+1,a+ns+1,a+ns+2)}
  }
  return shape(p,u,i)
 })
}
function rockShape(){
 return geo('rock',()=>{
  let g=new T.IcosahedronGeometry(1,1),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.93+.092*sin(x*7+z*5)*cos(y*4)+.09*cos(z*12-x*2)
   p.setXYZ(i,x*k,y*k,z*k)
  }g.computeVertexNormals();return g
 })
}
const hues={
 day:[0x9fbab4,0xc4e1ff,0xbba789,2.15,0xffedbd,2.6,.033],
 mist:[0x90aaa7,0xc7e3ff,0x8d9787,2.04,0xffe4b9,2.05,.044],
 smoke:[0xaaa99d,0xcbe0eb,0x9f937b,2.18,0xffe5c9,2.65,.043],
 dawn:[0x6d8c99,0x99c7f2,0x9a9381,1.68,0xffdbaf,2.15,.042],
 dusk:[0x849997,0xa6c2ec,0x8e7e64,1.84,0xffcc95,2.45,.039],
 sunset:[0xd5a790,0xaec7e2,0x997e67,1.82,0xffc58a,2.56,.032],
 night:[0x344967,0x7ab7ec,0x525374,1.58,0x9fcbff,1.95,.045],
 fire:[0x364158,0x86adf0,0x886963,1.25,0x88b1e7,1.65,.046],
 blue:[0x536f8d,0x98cfff,0x717b93,1.44,0xaedaff,2.38,.044],
 ash:[0xc49f90,0xd9b8b0,0xb69282,1.61,0xffd4b7,2.7,.067]
}
export function createForest(def,id){
 const scene=new T.Scene(),m=library(),zid=def.zone,r=seed(8173+id*11),rand=(a,b)=>a+(b-a)*r(),useRoad=['base','camp','raid','scout','pickup','blast'].includes(zid)
 const [fog,sky,bounce,hemi,sunCol,sunPow,density]=hues[def.light]
 const night=['night','blue','fire'].includes(def.light)
 scene.fog=new T.FogExp2(fog,density);scene.background=C(fog)
 scene.add(new T.HemisphereLight(sky,bounce,hemi))
 const sun=new T.DirectionalLight(sunCol,sunPow)
 sun.position.set(-15,27,-9);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-29,right:29,top:31,bottom:-26,near:.1,far:80})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00025;sun.shadow.normalBias=.045;sun.shadow.radius=2
 scene.add(sun);const rim=new T.DirectionalLight(0xbadfea,night?.86:1.25);rim.position.set(4,6,7);scene.add(rim)
 const skyMesh=mesh(scene,geo('sky',()=>new T.SphereGeometry(85,32,24)),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{horizon:{value:C(fog)},topCol:{value:C(night?0x081129:def.light==='sunset'?0x596f97:0x659bb7)},lightColor:{value:C(sunCol)}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 horizon,topCol,lightColor;varying vec3 v;
  void main(){vec3 d=normalize(v);float gl=pow(max(0.,dot(d,normalize(vec3(-.54,.41,-1.)))),13.);gl_FragColor=vec4(mix(horizon,topCol,smoothstep(.08,.9,d.y))+lightColor*gl*.52,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}))
 skyMesh.castShadow=false
 const staticG=group(scene),trunks=group(scene),solid=[],rocks=[],actors=[],fx=[],updates=[],foliage=[[],[],[]]
 const margin=(x,z)=>max(0,abs(x)-10,abs(z)-20)
 function height(x,z){
  let n=.33*sin(x*.44+id)*cos(z*.29)+.13*sin(x*.85-z*.28)+.17*sin(z*.47)+.071*cos(x*1.2+z*.68)
  let edge=margin(x,z),hill=min(edge*.26,4.5)*(.7+.39*cos(z*.52+x*.27))
  if(zid==='base')return .08*n+(x<-17?-1:hill*.27)
  if(zid==='bridge')return abs(z)<8?-11.5+n+clamp((abs(z)-5.6)/2.4)*11.5:n*.35+hill
  if(zid==='falls'||zid==='duel')return n*.38-clamp((z-(zid==='duel'?10:1.8))*.36,0,1.62)+hill
  if(zid==='run')return n*.62+z*.175+hill-(z< -17?17:0)
  if(zid==='valley')return n+hill-.93*Math.exp(-.089*(z+2-.94*sin(x*.4))**2)+.095*abs(x)
  if(['ridge','boar'].includes(zid))return n+hill+clamp((11-z)/11)*2.58
  if(zid==='raid'||zid==='scout'||zid==='camp')return n*.24+hill+clamp((z+1)*.1)*(zid==='camp'?.14:zid==='scout'?3.6:1.75)
  if(zid==='pickup'||zid==='blast')return n*.43+hill
  return n+hill+sin(z*.135)*.53
 }
 function floor(x,z){
  if(zid==='bridge'&&abs(x)<1.06&&abs(z)<=8.35)return .15+.19*cos(z*.18)
  return height(x,z)
 }
 function obstacle(x,z,r,h=2.6,y=floor(x,z),block=true){solid.push({x,z,r,y,h,block})}
 function shade(x,z,w=1,h=w,y=height(x,z),opacity=.55){
  let o=mesh(staticG,geo('shade',()=>new T.PlaneGeometry(1,1)),flat(0x070909,{transparent:true,map:footMap,opacity,depthWrite:false}),x,y+.032,z)
  o.scale.set(w,h,1);o.rotation.x=-PI/2;return o
 }
 function bush(x,y,z,size,count=8,type=0){
  let off=r()*6.28,shift=rand(-.25,.25)
  for(let j=0;j<count;j++){
   let a=off+2.4*j,s=size*rand(.68,1.23),wide=rand(.27,.51)*s
   let o=new T.Object3D()
   o.position.set(x,y-.035,z);o.rotation.order='YXZ';o.rotation.set(-j/count*.88+shift,a,rand(-.34,.34));o.scale.set(wide,s,s);o.updateMatrix()
   let color=C(0xffffff);color.setRGB(rand(.48,.93),rand(.73,1.08),rand(.42,.85))
   if(zid==='blast'||zid==='pickup')color.multiply(C(0x7d5c45))
   foliage[type].push([o.matrix,color])
  }
 }
 function tree(x,z,rad=.42,h=14,collide=true){
  if(zid==='pickup'&&z< -4&&z> -33&&x>-9.72&&x<14.35)return
  let y=height(x,z)-.21
  let o=mesh(trunks,stem(),m.bark,x,y,z);o.scale.set(rad,h,rad);o.rotation.set(rand(-.071,.072),r()*TAU,rand(-.09,.085))
  if(collide&&abs(x)<15&&abs(z)<24)obstacle(x,z,rad*1.18,h)
  let near=abs(x)<20&&abs(z)<26
  if(near){
   for(let k=0;k<5;k++){
    let a=rand(0,TAU),len=rad*rand(2,4.63),xx=x+sin(a)*len,zz=z+cos(a)*len
    stick(trunks,m.bark,V(x,y+rad*rand(1,4),z),V(xx,height(xx,zz)-.091,zz),rad*.63,rad*.19)
   }
   if(r()<.55){
    let a=rand(-2,2),b=rand(-2,2)
    rope(trunks,0x434024,[V(x,y+h*.751,z),V(x+a*.66,y+4,z+b+.37),V(x+a*.95,y+1.6,z+b-.12),V(x+a*1.61,y+1.37,z+b+.66),V(x+.05,y+h*.426,z-.014)],rand(.019,.054))
   }
  }
  if(zid!=='pickup'&&zid!=='blast')hanging(world,x,y,z,rad,h)
  let fork=y+h*rand(.51,.7)
  for(let k=0;k<(near?3:2);k++){
   let a=rand(0,TAU),len=rand(2.3,5.5),b=V(x+cos(a)*len,fork+rand(.75,4.6),z+sin(a)*len)
   stick(trunks,m.bark,V(x,fork,z),b,rad*.59,rad*.19)
   bush(b.x,b.y,b.z,rand(1.54,3.35),near?9:5,k%3?1:0)
   if(near&&k===1&&r()<.78){
    let far=rand(1,3)
    for(let j=0;j<3;j++){
     let q=b.clone().lerp(V(x,fork,z),r()*.8),end=y+far+r()*1.6
     let mid=V(q.x+.3,(q.y+end)/2,q.z-.26),tip=V(q.x+.05,end,q.z+.07)
     rope(trunks,0x404833,[q,mid,tip],j?.021:.045)
     if(j===1){vineLeaves(world,q,mid);vineLeaves(world,mid,tip)}
    }
   }
  }
 }
 function rock(x,z,w,h=w*.8,depth=w,collide=true,y=height(x,z)){
  let o=mesh(trunks,rockShape(),m.cliff,x,y,z);o.rotation.y=r()*TAU;o.scale.set(w,h,depth)
  rocks.push([x,z,w]);if(collide&&h>.45)obstacle(x,z,w*.85,h*.9,y)
  return o
 }
 const world={scene,def,night,r,rand,random:seed(298+id),crowns:foliage[2],leaves:foliage[0],m,zid,staticG,trunks,solid,rocks,actors,fx,updates,tree,bush,rock,height,floor,obstacle,shade,lightMap,waterY:-99,sun}
 let noTrees=['base','pickup','blast','raid','camp','scout','bridge','duel','build','net','bow','boar','ridge','falls','wounded','run'].includes(zid)
 const isEdge=(x,z)=>margin(x,z)>1.6
 for(let k=0;k<200;k++){
  let x=rand(-33,33),z=rand(-39,36)
  if(!isEdge(x,z)||zid==='base'&&x< -12||zid==='bridge'&&abs(z)<8||zid==='run'&&z< -16||zid==='falls'&&z>5||zid==='pickup'&&r()<.7)continue
  tree(x,z,rand(.19,.76),rand(10,23))
 }
 for(let side of [-1,1])for(let k=0;k<17;k++){
  let x=side*rand(9.9,14.8),z=-21+k*2.7+rand(-1.4,1.4)
  if(zid==='bridge'&&abs(z)<9||zid==='base'&&x<0||zid==='run'&&z< -16)continue
  if(zid!=='pickup'&&r()<.79)tree(x,z,rand(.21,.72),rand(9,16))
  if(zid!=='base'&&r()<.74)rock(x+side,z,rand(1.08,3.4),rand(.9,4.45))
 }
 function distLine(x,z,a,b){
  let u=b.x-a.x,v=b.z-a.z,t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v+.01))
  return hypot(x-a.x-u*t,z-a.z-v*t)
 }
 function pathDist(x,z){
  let d=90,prev={x:0,z:17}
  for(let s of def.steps){d=min(d,distLine(x,z,prev,s));prev=s}
  return d
 }
 if(!noTrees){
  for(let k=0;k<34;k++){
   let x=rand(-9,9),z=rand(-19,18)
   if(pathDist(x,z)<2.75||abs(x)<2.2||zid==='volley'&&z<8)continue
   tree(x,z,rand(.27,.59),rand(10,15))
  }
 }
 const bare=['base','raid','camp','scout','pickup','blast'].includes(zid)
 for(let j=0;j<(bare?455:815);j++){
  let x=rand(-21,21),z=rand(-28,26),d=pathDist(x,z)
  if(zid==='bridge'&&abs(z)<8.5||zid==='base'&&x< -13||zid==='run'&&z< -16||zid==='falls'&&z>3||zid==='duel'&&z>11)continue
  if(!isEdge(x,z)&&(bare&&r()<.9||d<1.15||abs(x)<1.2&&r()<.71))continue
  let big=isEdge(x,z)||abs(x)>8.5,s=big?rand(.72,2.66):rand(.28,1.43)*clamp(d/2.46,.29,1)
  if(zid==='duel'&&!big)s*=.53
  bush(x,height(x,z),z,s,big?7:6,j%3?1:0)
 }
 for(let j=0;j<250;j++){
  let x=rand(-14,14),z=rand(-21,21),s=r()*.19+.035
  if(!bare||r()<.41)rock(x,z,s,s*.59,s*.79,false)
 }
 if(!['pickup','blast','base'].includes(zid)){
  for(let i=0;i<144;i++){
   let rr=world.random,x=(rr()-.5)*50,z=(rr()-.5)*56
   if(!isEdge(x,z)||zid==='bridge'&&abs(z)<9||zid==='falls'&&z>5)continue
   hanging(world,x,height(x,z),z,.449,4.7+rr()*6.24)
  }
  for(let k=0;k<3;k++)rays(world,rand(-10,7),6,rand(-19,0),17,2,night?.043:.079)
 }
 world.finish=()=>{
  let pos=[],uv=[],idx=[],colors=[],n=126,size=82
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   let x=(i/n-.5)*size,z=(j/n-.5)*size,y=height(x,z)
   pos.push(x,y,z);uv.push(x/3.32,z/3.32)
   let light=.653+.17*sin(x*.97)*cos(z*1.36)+.214*r(),d=pathDist(x,z)
   let shadow=1
   for(let o of solid){let dx=x-o.x,dz=z-o.z;if(abs(dx)>o.r*3||abs(dz)>o.r*3)continue;shadow*=.32+.68*clamp((hypot(dx,dz)-o.r*.5)/(o.r*1.73))}
   let f=shadow*light*(d<1.2?1.22:1)
   if(zid==='base')f*=.88
   colors.push(f*(bare?1.14:.94),f*(bare?1.02:1.09),f*.93)
   if(i<n&&j<n){let a=j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  }
  let ground=mesh(scene,shape(pos,uv,idx,colors),useRoad?m.dirt:m.ground)
  ground.castShadow=false
  foliage.forEach((items,k)=>{
   if(zid==='pickup')items=items.filter(([m])=>m.elements[14]<-33||m.elements[14]>-4||m.elements[12]<-11.71||m.elements[12]>15.336)
   if(zid==='wreck')items=items.filter(([m])=>(m.elements[13]<2.71||hypot(m.elements[12],m.elements[14]-16.88)>(k===2?13.69:7.61))&&(k!==2||hypot(m.elements[12]-3,m.elements[14]+8.39)>10.766))
   let inst=new T.InstancedMesh(frond(k),m['leaf'+k],items.length)
   items.forEach(([matrix,col],j)=>{inst.setMatrixAt(j,matrix);inst.setColorAt(j,col)})
   inst.castShadow=k!==2;inst.receiveShadow=k!==2;inst.computeBoundingSphere();scene.add(inst)
  })
  batch(trunks);batch(staticG)
  const particles=new Float32Array(750*3)
  for(let i=0;i<particles.length;i+=3){particles[i]=rand(-17,17);particles[i+1]=rand(-1,10);particles[i+2]=rand(-22,23)}
  const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(particles,3)),new T.PointsMaterial({size:.039,map:lightMap,transparent:true,opacity:night?.57:.55,blending:T.AdditiveBlending,depthWrite:false,color:night?0xb1e8a8:0xfff5bf}))
  scene.add(dust)
  updates.push(t=>{clock.value=t;dust.position.y=.6*sin(t*.26);dust.position.x=1.59*sin(t*.2);dust.position.z=cos(t*.1)})
 }
 return world
}
export function water(w,z,width,length,y,falls=false){
 let m=new T.ShaderMaterial({
  uniforms:{time:clock,light:{value:C(w.night?0x6295b5:0x8ebcb3)},deep:{value:C(w.night?0x0c2431:0x23413a)},mist:{value:C(w.scene.background)},vertical:{value:falls?1:0}},
  vertexShader:`uniform float time; varying vec3 pos;varying float dep;
  void main(){pos=(modelMatrix*vec4(position,1.)).xyz;pos.y+=.029*sin(pos.x*2.4+pos.z*4.3+time*1.2)+.022*cos(4.*pos.x-time);vec4 p=viewMatrix*vec4(pos,1.);dep=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float time; uniform vec3 light,deep,mist;uniform int vertical;varying vec3 pos;varying float dep;
  float n(vec2 p){return fract(sin(dot(p,vec2(125.1,31.7)))*43341.731);}
  float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+vec2(1)),f.x),f.y);}
  void main(){vec2 q=vertical==1?pos.xy*vec2(7.,.52)+vec2(0.,time*4.):pos.xz*vec2(1.4,6.)+time*vec2(.41,.79);
  float a=noise(q)+.5*noise(q*2.4+time)+.27*noise(q*6.-time*.4);vec3 v=normalize(cameraPosition-pos);
  float m=pow(1.-clamp(v.y,.0,1.),3.);
  vec3 c=mix(deep,light,.14*a+.58*m)+vec3(.52,.64,.84)*smoothstep(1.26,1.65,a);
  if(vertical==1)c=light*(.81+.42*a);
  gl_FragColor=vec4(mix(c,mist,smoothstep(8.,47.,dep)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`,side:T.DoubleSide})
 let o=mesh(w.scene,new T.PlaneGeometry(width,length,64,50),m,0,y,z)
 o.castShadow=false
 if(!falls){o.rotation.x=-PI/2;w.waterY=y}
 return o
}
