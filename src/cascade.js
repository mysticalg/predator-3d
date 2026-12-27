import * as T from 'three'
import {V,C,group,flat,mat,mesh,stick,ell,PI,TAU,sin,cos,mix,clamp,seed,max,min,abs,animateLight} from './geom.js'
import {smoke} from './canopy.js'
// Broken rock shelf, separate water ribbons, lip mist and a recirculating foam bed.
export function cascade(w,center=28.51){
 const rn=seed(15078),r=(a,b)=>a+(b-a)*rn(),time={value:0},pool=w.waterY
 const mist=C(w.scene.background),night=w.night
 const layer=group(w.scene)
 const cascade=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:time,fogColor:{value:mist},shade:{value:C(night?0x7d9cba:0xbed0db)}},
 vertexShader:`uniform float clock;varying vec2 st;varying vec3 world;varying float distanceZ;
 void main(){
 st=uv;vec3 p=position;
 p.x+=.039*st.y*sin(p.x*4.17+st.y*15.6-clock*3.15);
 p.z+=.088*st.y*sin(st.y*34.-clock*7.39+p.x*3.6);
 world=(modelMatrix*vec4(p,1.)).xyz;vec4 v=viewMatrix*vec4(world,1.);distanceZ=-v.z;gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`varying vec2 st;varying vec3 world;varying float distanceZ;uniform float clock;uniform vec3 fogColor;uniform vec3 shade;
 float randVal(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yxz+31.33);return fract((q.x+q.y)*q.z);}
 float cloud(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(randVal(k),randVal(k+vec2(1.,0.)),f.x),mix(randVal(k+vec2(0.,1.)),randVal(k+vec2(1.,1.)),f.x),f.y);}
 void main(){
 float drop=sqrt(.038+st.y);
 vec2 loc=vec2(world.x*3.71,11.953*drop-clock*6.095);
 float runoff=cloud(vec2(loc.x*.532,world.z*2.))+cloud(vec2(loc.x*1.274,world.z*.32))*.36;
 float fleck=.53*cloud(loc)+.25*cloud(loc*vec2(2.75,1.65))+.173*cloud(loc*5.71)+.06*cloud(loc*14.5);
 float lip=smoothstep(.0,.085,st.y);
 float bubble=smoothstep(.14,.615,runoff*.5+fleck*.669);
 float ed=smoothstep(.0,.144+fleck*.186,min(st.x,1.-st.x));
 vec3 c=shade*(.497+fleck*.94+runoff*.252)+vec3(.075,.115,.142)*pow(fleck,2.);
 float alpha=ed*mix(.72,.848,bubble)*clamp((runoff-.06)*.79+fleck,.052,.974)*lip;
 gl_FragColor=vec4(mix(c,fogColor,smoothstep(8.,58.,distanceZ)*.7),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 for(let j=-8;j<=8;j++){
  const x=j*2.29,h=10.75+3.74*abs(x/18)+r(-1.21,1.27),z=center+3.51+1.01*cos(x*.43)
  w.rock(x,z,r(3.37,5.21),h*.91,r(1.91,3.19),false,pool+h*.39)
  w.rock(x,z-1.17,r(1.412,2.13),r(2.13,4.72),r(1.48,2.69),false,pool+r(1.24,7.311))
  if(j%2===0)w.tree(x,z,r(.32,.51),r(14.96,20.18),false)
  for(let k=0;k<4;k++)w.bush(x+r(-1.17,.7),pool+h*1.084+r(-1.01,.77),z-1.28,r(1.7,3.78),6,k%2)
 }
 const shelves=[[-9.29,3.11,11.1,-.11],[-6.72,3.78,10.414,.88],[-4.311,1.213,9.571,.057],[-1.317,3.796,12.116,.831],[1.09,3.984,12.327,.047],[3.654,2.078,11.66,.88],[6.974,2.915,10.934,.653],[8.556,2.114,10.91,-.513]]
 for(let k=0;k<shelves.length;k++){
  const [x,width,height,dz]=shelves[k]
  for(let layerId=0;layerId<2;layerId++){
   let g=new T.PlaneGeometry(1,1,24,43),p=g.attributes.position,uv=g.attributes.uv
   for(let j=0;j<p.count;j++){
    let u=uv.getX(j),d=1-uv.getY(j),jitter=sin(k+u*11.68)*.27+cos(x+u*24)*.083
    let px=x+(u-.5)*width*(1+.39*d)+.138*sin(d*3.14+x)+layerId*.22
    let y=pool+(height+.21*jitter)*(.94-.98*d)-layerId*.12
    let z=center+dz+.2*cos(x*.26)+3.984*Math.pow(1-d,23)-3.682*Math.sqrt(d)+jitter-.29*layerId
    p.setXYZ(j,px,y,z);uv.setXY(j,u,d)
   }
   g.computeBoundingSphere()
   let o=mesh(layer,g,cascade);o.castShadow=false;o.renderOrder=1+layerId
  }
  if(k%2===0)smoke(w,layer,x,pool-.78,center-4.56,.89,false)
 }
 for(let s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=s*r(8.6,13.8),z=center-r(1.125,9.645)
   w.rock(x,z,r(1.688,3.67),r(1.583,5.63),r(1.53,3.43),false,pool+r(-1.28,1.14))
   w.bush(x,pool+2.362,z,1.68,6,j%2)
  }
 }
 for(let x of [-8.16,-3.578,5.778,7.08]){
  w.rock(x,center-3.3,r(1.1,2.58),r(1.3,3.11),r(1.13,1.99),false,pool+.4)
  w.bush(x,pool+2.06,center-3.382,1.33,7,0)
 }
 const foam=[]
 for(let j=0;j<40;j++){
  let x=r(-9.86,9.86),a=r(1.15,3.14),b=r(.88,2.64)
  let sprite=new T.Sprite(new T.SpriteMaterial({map:w.m.smoke,color:night?0xaac3d6:0xe0e9ef,transparent:true,depthWrite:false,opacity:.261}))
  layer.add(sprite);sprite.renderOrder=3
  foam.push([sprite,x,a,b,r(0,1)])
 }
 const droplets=new Float32Array(735*3),seedData=Array.from({length:droplets.length/3},()=>[r(-9.966,9.79),r(.811,1.876),r(-1.43,1.201),r(0,1)])
 const geom=new T.BufferGeometry(),vertex=new T.BufferAttribute(droplets,3)
 geom.setAttribute('position',vertex);vertex.setUsage(T.DynamicDrawUsage)
 const spray=new T.Points(geom,new T.PointsMaterial({size:.16,color:0xd5e5ec,map:w.lightMap,depthWrite:false,transparent:true,opacity:.681}))
 layer.add(spray);spray.frustumCulled=false;spray.renderOrder=4
 w.updates.push(t=>{
  time.value=t
  for(let [p,x,a,b,d] of foam){
   let k=(t*.368+d)%1,scale=sin(k*PI)
   p.position.set(x+.737*sin(k*2.84),pool+.051+k*b*.676,center-4.662-d-k*1.174)
   p.material.rotation=.141*sin(t*.861+d*17);p.material.opacity=.511*scale
   p.scale.set(a*(1.5+scale),.74+b*k,1)
  }
  for(let j=0;j<seedData.length;j++){
   let [x,m,z,f]=seedData[j],k=(f+t*m)%1
   vertex.setXYZ(j,x+.613*k*z,pool+m*.766*4*k*(1-k),center-3.569+z-k*m*1.212)
  }
  vertex.needsUpdate=true
 })
}
export function monsoon(w){
 const rn=seed(2197),n=684,v=new Float32Array(n*6)
 const a=new T.BufferAttribute(v,3);a.setUsage(T.DynamicDrawUsage)
 const g=new T.BufferGeometry();g.setAttribute('position',a)
 const m=new T.LineBasicMaterial({transparent:true,color:0xb4cee5,opacity:.246,depthWrite:false})
 const rain=new T.LineSegments(g,m);w.scene.add(rain);rain.frustumCulled=false
 rain.visible=false
 const drops=Array.from({length:n},()=>[rn()*31-15,rn()*43-22,rn()*21,rn()*.281+.311])
 w.updates.push(t=>{
  if(!rain.visible)return
  for(let j=0;j<n;j++){
   let [x,z,y,s]=drops[j],f=21-(t*(13+s*8)+y)%21
   a.setXYZ(2*j,x+.27*f,f-1,z);a.setXYZ(2*j+1,x+.27*f+.137,f+s-1,z-.01)
  }
  a.needsUpdate=true
 })
 w.rain=rain
}
