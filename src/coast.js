import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,tex,radial,animateLight} from './geom.js'
import {heli,jeep,crate,fire} from './props.js'
import {character,pose,hand} from './cast.js'
import {library} from './forest.js'
import {fittings,lantern} from './headquarters.js'
const olive=0x505743,wood=0x543c2b,steel=0x343c37,black=0x1c201f,cream=0xf0dea7,post=0x40372b
const turf=(x,z)=>Math.min((x+19.2)*.84,(58-z)*.66,0)+Math.max(0,x-18)*.32+Math.max(0,-z-60)*.51
export const road=z=>.6+sin((z+30)*.127)*1.9
export const floor=(x,z)=>x>-2&&x<15&&z<=-39&&z>=-53?.624:x>.76&&x<6.44&&z<=-36.54&&z>=-39?clamp((-z-36.54)/2.4)*.624:0
function surface(n,w,h,paint){
 let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h,seed(n))
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.permanent=true;return t
}
function notice(g,text,x,y,z,width,bg='#343c2d',color='#e1dbb9'){
 const t=surface(12,768,158,(ctx,w,h)=>{
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(9,9,w-18,h-18)
  ctx.fillStyle=color;ctx.textAlign='center';ctx.font='77px Impact, Arial';ctx.fillText(text,w/2,108,w-65)
 })
 let o=mesh(g,new T.PlaneGeometry(width,width*.2057),mat(0xffffff,{map:t}),x,y,z)
 return o
}
function mapSurface(){
 return surface(91,1536,956,(c,w,h,r)=>{
  c.fillStyle='#cfcead';c.fillRect(0,0,w,h)
  for(let j=0;j<864;j++){
   let x=r()*w,y=r()*h,radius=10+r()*124
   c.fillStyle=r()>.5?'#8c9e6d29':'#728a641d';c.beginPath()
   for(let i=0;i<=21;i++){let a=i*TAU/21,d=radius*(.75+.29*sin(3*a)+.166*cos(9*a));c.lineTo(x+cos(a)*d,y+sin(a)*d*.63)}
   c.fill()
  }
  for(let j=0;j<22;j++){
   let x=r()*w,y=r()*h
   c.strokeStyle='#75694367';c.lineWidth=1.68
   for(let k=0;k<10;k++){
    c.beginPath()
    for(let i=0;i<=120;i++){let a=i*TAU/120,d=(17*k+9)*(1+.19*cos(a*3+j)+.07*sin(a*8));c.lineTo(x+cos(a)*d,y+.68*sin(a)*d)}
    c.stroke()
   }
  }
  c.strokeStyle='#41677b';c.lineWidth=14;c.beginPath();c.moveTo(-12,882)
  c.bezierCurveTo(287,445,489,806,718,439);c.bezierCurveTo(827,175,1032,807,1119,317);c.bezierCurveTo(1182,90,1207,307,1443,-40);c.stroke()
  c.strokeStyle='#1c434a66';c.lineWidth=1.6;c.font='16px Consolas'
  for(let j=0;j<26;j++){
   let n=j*68
   c.beginPath();c.moveTo(n,0);c.lineTo(n,h);c.stroke();c.beginPath();c.moveTo(0,n);c.lineTo(w,n);c.stroke()
   c.fillStyle='#435449';c.fillText(String(20+j),n+5,25);c.fillText(String(35-j),7,n+21)
  }
  c.strokeStyle='#a73723';c.lineWidth=5;c.setLineDash([24,17]);c.beginPath()
  c.moveTo(-10,234);c.lineTo(515,289);c.lineTo(831,179);c.lineTo(945,488);c.lineTo(1592,663);c.stroke();c.setLineDash([])
  c.strokeStyle='#a33220';c.fillStyle='#762d23';c.lineWidth=6;c.beginPath();c.ellipse(1050,312,82,63,-.45,0,TAU);c.stroke()
  c.beginPath();c.moveTo(176,717);c.lineTo(375,601);c.lineTo(786,627);c.lineTo(1050,312);c.stroke()
  c.fillStyle='#852f24';c.fillRect(1042,304,16,16);c.font='bold 29px Consolas';c.fillText('TRANSPONDER',1096,234);c.fillText('LZ',170,755)
  c.font='21px Consolas';c.fillStyle='#272f31';c.fillText('BORDER',738,175)
  c.fillStyle='#f3edcc';c.fillRect(981,788,542,155);c.strokeStyle='#2d332d';c.lineWidth=3;c.strokeRect(981,788,542,155)
  c.fillStyle='#292d29';c.font='45px Impact';c.fillText('RESCUE  /  DELTA',1008,852)
  c.font='24px Consolas';c.fillText('1 : 50,000    •    OPERATIONS',1008,900)
  c.strokeStyle='#d6d9ab7a';c.lineWidth=6
  for(let j=1;j<4;j++){c.beginPath();c.moveTo(w*j/4,0);c.lineTo(w*j/4,h);c.stroke()}
 })
}
function skyline(w){
 let {scene,random:r}=w
 const sky=mesh(scene,new T.SphereGeometry(372,52,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clock:w.clock},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform float clock;
 float h(vec2 p){return fract(sin(dot(p,vec2(37.12,78.23)))*34781.12);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v);float y=max(0.,d.y);vec2 u=d.xz/max(.06,d.y+.09)*1.32+.003*clock;
 float clouds=.62*n(u*1.14)+.24*n(u*2.65)+.085*n(u*7.)+.055*n(u*14.);
 vec3 sky=mix(vec3(.573,.26,.21),vec3(.038,.077,.141),smoothstep(0.,.39,y));sky=mix(sky,vec3(.018,.039,.093),smoothstep(.4,.94,y));
 vec3 cloud=mix(vec3(.45,.297,.266),vec3(.062,.104,.186),smoothstep(.05,.42,y));
 sky=mix(sky,cloud,smoothstep(.41,.69,clouds)*smoothstep(.008,.121,y)*.85);
 float disk=max(0.,dot(d,normalize(vec3(-.655,.077,-1.))));
 sky+=vec3(1.,.554,.233)*(.123*pow(disk,13.)+.237*pow(disk,196.)+.47*smoothstep(.99979,.99984,disk));
 gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.castShadow=false;w.sky=sky
 for(let j=0;j<3;j++){
  let rad=177+j*38,N=181,arr=[],idx=[],cols=[]
  for(let i=0;i<=N;i++){
   let a=i/N*TAU,x=rad*sin(a),z=rad*cos(a)
   let y=(15+10*sin(a*7+j)+5*cos(a*12)+1.88*r()+6*j)*clamp((sin(a)+.76)*3.12)+1.94*sin(a*4)-.76
   arr.push(x,-9,z,x,y,z)
   let top=C([0x5b6462,0x826e69,0xa57f78][j]),haze=C(0xe6ac94)
   top.lerp(haze,.034+.042*(1+sin(a*18+j))+.019*cos(a*48)+.035*j)
   let base=top.clone().lerp(haze,.23)
   cols.push(...base.toArray(),...top.toArray())
   let k=i*2;if(i<N)idx.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(idx)
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  mesh(scene,g,flat(0xffffff,{side:T.DoubleSide,fog:false,vertexColors:true}))
 }
 const sea=mesh(scene,new T.PlaneGeometry(528,539,168,164),new T.ShaderMaterial({
  uniforms:{t:w.clock},vertexShader:`uniform float t;varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;pos.y+=.071*sin(pos.x*.76+pos.z*.53+t*1.7)+.046*cos(pos.z*1.49+pos.x*.05-t*1.21);gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
  fragmentShader:`varying vec3 pos;uniform float t;
  float h(vec2 p){return fract(sin(dot(p,vec2(38.1,73.2)))*29461.92);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 eye=normalize(cameraPosition-pos);vec2 q=pos.xz*vec2(.74,2.9)+vec2(t*.44,-t*.71);
   float a=n(q)+.57*n(q*2.43+t*.75)+.36*n(q*5.-t*.37)+.24*n(q*11.);
   float fres=pow(1.-clamp(eye.y,0.,1.),6.);
   vec3 c=mix(vec3(.014,.056,.068),vec3(.198,.248,.29),fres);c*=.42+.65*a;
   float gl=pow(max(0.,dot(normalize(eye.xz),normalize(vec2(.655,1.)))),22.);
   c+=vec3(.93,.439,.162)*gl*(.061+smoothstep(1.19,1.679,a)*1.21)*(.34+fres);
   c+=smoothstep(1.62,1.947,a)*.27;
   c=mix(c,vec3(.47,.352,.302),smoothstep(57.,218.,length(cameraPosition-pos))*.68);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}),0,-.53,42)
 sea.rotation.x=-PI/2;sea.castShadow=false
}
function island(w){
 let {scene,staticG:p,random:r,m}=w
 let g=new T.PlaneGeometry(119,163,116,158)
 g.rotateX(-PI/2);g.translate(32,0,-10)
 let pos=g.attributes.position,colors=[],uv=g.attributes.uv
 for(let j=0;j<pos.count;j++){
  let x=pos.getX(j),z=pos.getZ(j),h=turf(x,z)
  let detail=clamp((abs(x)-16)*.29)+clamp((-z-53)*.19)
  h+=detail*(r()*.33+1.09*sin(x*.3)*cos(z*.233));pos.setY(j,h)
  let roadDust=clamp(1.6-abs(x-road(z))*.42)*clamp((31-z)/5)*clamp((z+38)/5)
  let v=.72+r()*.174+roadDust*.219+.123*sin(x*.42)*cos(z*.52)
  colors.push(v,v*(.881+detail*.13),v*.761);uv.setXY(j,x/4.13,z/4.13)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 let land=mesh(scene,g,m.dirt);land.castShadow=false
 const palmRoot=group(scene),leafBatch=[]
 const rnd=(a,b)=>a+(b-a)*r()
 function palm(x,z,sz=1){
  let h=rnd(6.79,14.87)*sz,base=turf(x,z)-.42,lean=rnd(-2.15,1.13),sw=rnd(-1.82,1.76)
  if(base< -1)return
  let curve=u=>V(x+lean*u*u,base+h*u,z+sw*sin(u*1.68))
  for(let k=0;k<6;k++)stick(palmRoot,m.bark,curve(k/6),curve((k+1)/6),(.29-k*.02)*sz,(.268-k*.019)*sz,9)
  let a=curve(1)
  ell(palmRoot,0x384125,a.x,a.y,a.z,.677*sz,.437*sz,.643*sz)
  for(let j=0;j<17;j++){
   let l=rnd(2.48,4.66)*sz,o=new T.Object3D()
   o.position.copy(a);o.rotation.order='YXZ';o.rotation.set(rnd(-.71,.484),j*2.392,rnd(-.318,.341))
   o.scale.set(l*rnd(.38,.6),l,l);o.updateMatrix()
   leafBatch.push([o.matrix,C(r()>.47?0xb9c497:0x869574)])
  }
  if(sz>.69&&x<17.4&&z> -55)w.obstacle(x,z,.396*sz)
 }
 function bush(x,z,sz){
  let y=turf(x,z)
  for(let j=0;j<8;j++){
   let o=new T.Object3D(),l=sz*rnd(.63,1.17)
   o.position.set(x,y-.09,z);o.rotation.order='YXZ';o.rotation.set(rnd(-1.08,.24),j*2.456,rnd(-.27,.27))
   o.scale.set(l*.48,l,l);o.updateMatrix()
   leafBatch.push([o.matrix,C(r()>.36?0xa9b593:0x808766)])
  }
 }
 for(let j=0;j<98;j++)palm(rnd(18.5,36),rnd(-67,49),rnd(.74,1.68))
 for(let j=0;j<42;j++)palm(rnd(-17,19),rnd(-78,-55.5),rnd(.7,1.32))
 for(let j=0;j<20;j++)palm(rnd(-18.8,-13.5),rnd(-18,50),rnd(.49,1.01))
 for(let [x,z] of [[-16,-32],[-13,-50],[-4,-44],[13,27],[9,17],[10,12],[15,-17],[9,-34],[16,-36],[13,2]])palm(x,z,1.07)
 for(let j=0;j<506;j++){
  let x=rnd(-20,25),z=rnd(-62,56)
  if(x>16||z< -54||x< -13.25&&z> -19||x>6&&z<23&&z> -22||x< -6&&z> -16&&z<22)bush(x,z,rnd(.57,2.12))
 }
 for(let j=0;j<106;j++){
  let x=rnd(17,27),z=rnd(-74,49),sz=rnd(1.22,4.72)
  if(z> -59&&z< -33)x=max(x,16.7+sz*1.57)
  let o=mesh(palmRoot,geo('boulder',()=>new T.DodecahedronGeometry(1,0)),m.cliff,x,turf(x,z)+.094,z)
  o.scale.set(sz,sz*rnd(.61,1.92),sz*1.18);o.rotation.set(.18,z*.321,x*.118)
 }
 const leaf=geo('island-frond',()=>{
  let g=new T.PlaneGeometry(1,1,2,8),v=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<v.count;i++){let t=uv.getY(i);v.setXYZ(i,v.getX(i),.97*t-1.14*t*t-.116*abs(v.getX(i)),t)}
  g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(v.count*3).fill(1),3));return g
 })
 const inst=new T.InstancedMesh(leaf,m.leaf1,leafBatch.length)
 leafBatch.forEach(([a,c],j)=>{inst.setMatrixAt(j,a);inst.setColorAt(j,c)})
 inst.receiveShadow=true;inst.castShadow=true;scene.add(inst);batch(palmRoot)
 for(let i=0;i<2;i++)for(let j=0;j<184;j++){
  let z=-32+j*.345,x=road(z)+(i===0?-1.05:1.05)
  box(p,m.dirt.userData.dust||0x554635,x,.013,z,.223,.012,.261,0,.219*cos(z*.127))
 }
 for(let [x,z] of [[0,40],[-8,-32]]){
  let disc=mesh(p,geo('pad',()=>new T.CircleGeometry(7.3,54)),0x595b53,x,.043,z);disc.rotation.x=-PI/2
  const ring=mesh(p,geo('ring',()=>new T.RingGeometry(5.34,5.61,54)),0xdfd5a7,x,.056,z);ring.rotation.x=-PI/2
  for(let s of [-1,1])box(p,cream,x+s*1.76,.069,z,.59,.024,5.519)
  box(p,cream,x,.07,z,3.69,.021,.633)
  for(let j=0;j<12;j++){
   let a=j/12*TAU,xx=x+6.86*cos(a),zz=z+6.86*sin(a)
   cyl(p,steel,xx,.117,zz,.105,.129,.151)
   ell(p,flat(0xff612e),xx,.226,zz,.087,.099,.087)
   glow(p,w.m.lightMap,0xff471a,xx,.32,zz,1.67,.853)
  }
 }
 for(let i=0;i<4;i++){
  let x=-28-r()*35,z=4+r()*96,b=group(scene,x,-.38,z)
  ell(b,0x604431,0,0,0,1.22,.614,3.81)
  box(b,0xb8a37a,0,.211,0,1.69,.31,4.33)
  box(b,0x453d32,0,.822,-.731,1.686,1.12,1.653)
  stick(b,wood,V(0,1.37,-.712),V(0,3.57,-.731),.049)
  glow(b,w.m.lightMap,0xffdd80,0,3.54,-.712,.987)
  b.rotation.y=r()*TAU;batch(b)
  w.updates.push(t=>b.rotation.z=.059*sin(t*1.61+i))
 }
 for(let j=0;j<38;j++){
  box(p,m.plank,-15.7-j*.44,.179,11,.418,.175,2.95)
  if(j%5===0)for(let s of [-1,1])cyl(p,m.bark,-15.7-j*.44,-.29,11+1.51*s,.123,.172,2.31)
 }
}
function camp(w){
 let {m,scene,staticG:p,random:r}=w
 for(let [x,z] of [[11,-21],[12,21],[-9,-8],[-10,20]]){
  for(let s of [-1,1]){
   box(p,0x595c39,x+s*1.563,1.785,z,.112,4.328,6.23,0,0,s*1.022)
   box(p,0x434c2f,x+s*3.359,.812,z,.087,1.623,6.13)
   stick(p,wood,V(x+s*3.39,0,z+3.08),V(x+s*3.39,1.73,z+3.08),.077)
   stick(p,ropeColor,V(x+s*3.39,1.583,z+3.08),V(x+s*4.04,0,z+3.75),.017)
  }
  box(p,0x303c27,x,1.03,z-3.08,6.872,2.15,.128)
  cyl(p,wood,x,1.456,z+3.067,.08,.083,2.916)
  for(let s of [-1,1])w.obstacle(x+1.632*s,z,1.866)
  crate(w,x+1,z+3.623);crate(w,x-1.083,z+4.292,2)
 }
 for(let i=0;i<7;i++){
  let z=21.9-i*8.343,x=road(z)+4.7
  cyl(p,post,x,2.08,z,.096,.13,4.16)
  stick(p,steel,V(x,4.083,z),V(x-.814,4.083,z),.062)
  ell(p,flat(0xffdc94),x-.819,3.924,z,.107,.155,.107)
  glow(scene,m.lightMap,0xffb562,x-.819,3.964,z,2.615,.763)
  if(i>0)rope(p,black,[V(x,4.08,z),V(x,3.65,z+4.16),V(road(z+8.343)+4.7,4.08,z+8.343)],.024)
 }
 for(let j=0;j<2;j++){
  let x=j?7.65:-9,z=j?8:-18.76
  cyl(p,steel,x,.498,z,.46,.41,.937);fire(w,x,.79,z,.633)
 }
 notice(p,'OPERATIONS   ↑',5.854,1.459,4.71,2.64)
 cyl(p,wood,5.862,.713,4.63,.083,.101,1.5)
 for(let j=0;j<4;j++)crate(w,9.687+j*1.381,-30,j%2+1)
}
const ropeColor=0x9c8b62
function office(w){
 let {m,scene,staticG:p,obstacle}=w
 box(p,m.plank,6.5,.254,-46,17,.7,14)
 for(let j=0;j<5;j++)box(p,m.plank,3.6,.074+j*.124,-36.8-.486*j,5.657,.161,.52)
 for(let j=0;j<18;j++){
  let y=.74+j*.2
  box(p,m.plank,6.5,y,-53,17,.19,.11)
  for(let x of [-2,15])if(j<5||j>=13)box(p,m.plank,x,y,-46,.139,.19,14)
  for(let [x,wd] of [[-.46,3.08],[10.672,8.65]]){
   if(j<5||j>=13||x<1)box(p,m.plank,x,y,-39,wd,.19,.112)
   else for(let k=0;k<4;k++)box(p,0x786442,x,y+k*.05-.076,-39,wd,.035,.095,.322)
  }
 }
 for(let s of [-2,15]){
  for(let j=0;j<36;j++)box(p,0x6a5941,s,1.596+j*.046,-46,.112,.024,14,0,0,.317)
  for(let z of [-52.9,-49,-45,-42,-39])box(p,wood,s,2.486,z,.243,3.904,.238)
 }
 for(let x of [1.1,6.27,14.8,-1.8])box(p,wood,x,2.533,-38.94,.234,3.887,.243)
 for(let s of [-1,1]){
  box(p,0x515549,6.5,5.16,-46+s*3.988,18.267,.153,8.5,.275*s)
  for(let j=0;j<99;j++)box(p,0x393c36,-2.57+j*.181,5.243,-46+s*3.988,.048,.125,8.524,.275*s)
  box(p,wood,6.5,4.094,-46+s*7.41,18,.243,.222)
 }
 for(let x=-1.87;x<15;x+=2.54)box(p,wood,x,4.175,-46,.156,.193,14.894)
 box(p,m.plank,6.5,4.381,-46,17,.128,14)
 // Archway between the command post and Dillon's office
 for(let z of [-40.55,-50.38])box(p,0x53645a,7.305,2.393,z,.154,3.626,z<-45?5.22:3)
 box(p,0x53645a,7.305,3.899,-45,.241,.705,12.78)
 const map=mapSurface()
 w.map=mesh(p,new T.PlaneGeometry(3.32,2.066),mat(0xffffff,{map,roughness:.98}),3.6,1.618,-45.49);w.map.rotation.x=-PI/2
 let plan=mesh(p,new T.PlaneGeometry(3.4,2.11),mat(0xffffff,{map}),4.18,2.634,-52.678)
 for(let [x,z,wide,l] of [[3.6,-45.49,4.16,2.32],[11.28,-49.17,3.81,1.53],[-.87,-47,1.32,5.39]]){
  box(p,m.plank,x,1.52,z,wide,.155,l)
  for(let s of [-1,1])for(let k of [-1,1])box(p,wood,x+s*(wide*.5-.12),1.09,z+k*(l*.5-.11),.121,.919,.121)
 }
 for(let j=0;j<3;j++){
  box(p,0x394432,-.97,1.743+j*.258,-47,.922,.246,1.283)
  for(let i=0;i<5;i++)ell(p,i===3?0x94bd64:0x292720,-.486,1.774+j*.258,-47-.4+i*.22,.031,.052,.051)
 }
 for(let j=0;j<7;j++)box(p,0xc9ba92,11.35+sin(j),1.615+j*.006,-49.24+.284*cos(j),.431,.013,.318,0,j)
 for(let j=0;j<3;j++){
  let x=8.3+1.326*j
  box(p,0x526257,x,1.74,-52.112,1.251,2.268,.873)
  for(let i=0;i<5;i++){
   box(p,0x606d62,x,.884+.43*i,-51.643,1.166,.391,.076)
   box(p,0x302c25,x,.929+.43*i,-51.592,.32,.047,.051)
  }
 }
 w.fans=[]
 for(let [x,z] of [[3.45,-44.9],[11,-46]]){
  let fan=group(scene,x,3.604,z);w.fans.push(fan)
  cyl(p,black,x,3.943,z,.042,.042,.773)
  for(let j=0;j<4;j++){
   let a=j*PI/2
   box(fan,wood,.766*sin(a),0,.766*cos(a),.196,.045,1.36,.056,a)
  }
  cyl(fan,steel,0,0,0,.174,.194,.208)
  w.updates.push(t=>fan.rotation.y=t*3.67)
 }
 for(let [x,y,z] of [[2.22,2.041,-46.432],[12.715,1.996,-49.11],[1.46,3.484,-38.43],[6,3.484,-38.43]]){
  lantern(p,x,y,z)
  glow(scene,m.lightMap,0xffb953,x,y-.062,z,1.073,.693)
 }
 animateLight(scene,0xffdbb2,3.14,V(2.98,2.95,-44.86),6.01)
 animateLight(scene,0xffdcba,3.58,V(10.067,3.245,-45.56),7.43)
 animateLight(scene,0xffc481,10,V(4.01,3.86,-37.8),7.14)
 notice(p,'OPERATIONS',3.6,3.755,-38.717,3.019)
}
function heliSeat(w){
 let p=group(w.scene)
 // The side door is open to the landing site.
 for(let s of [-1,1]){
  box(p,0x2d392e,s*1.382,.03,-1.084,.169,2.56,.198)
  box(p,black,s*1.252,.011,-1.112,.078,2.564,.113)
  box(p,0x374139,s*2,.01,.64,.161,2.84,3.72)
  for(let j=0;j<9;j++)ell(p,0x5a655b,s*1.354,-1.06+j*.254,-.977,.025,.027,.02)
  box(p,olive,s*1.651,-.47,.447,.604,.274,2.6)
  box(p,0x2f3831,s*1.5,-.103,1.571,.394,1.3,.111)
 }
 box(p,0x242b26,0,-1.038,.217,4,.095,2.652)
 box(p,0x343b34,0,1.024,.212,4,.097,2.65)
 box(p,0x28302a,0,0,1.691,4,2.065,.144)
 box(p,black,0,.851,-1.099,2.876,.115,.119)
 box(p,steel,0,-.886,-1.109,2.786,.071,.109)
 box(p,0x7c251d,0,.878,.246,.44,.057,.124)
 glow(p,w.lightMap,0xff2513,0,.79,.219,.7,.72)
 for(let k=0;k<11;k++)box(p,0x1d2322,k*.32-1.6,-.976,.17,.05,.032,2.454)
 batch(p)
 return p
}
export function createCoast(){
 const scene=new T.Scene(),random=seed(606),staticG=group(scene),m=library()
 const w={scene,m,staticG,random,r:random,lightMap:m.lightMap,rand:(a,b)=>a+(b-a)*random(),updates:[],clock:{value:0},solid:[],floor,actors:[],
  obstacle(x,z,r){this.solid.push({x,z,r})},shade(){}}
 scene.background=C(0xddae92);scene.fog=new T.FogExp2(0xb59084,.0094)
 let hemi=new T.HemisphereLight(0xbcd0f2,0xd6a282,1.187);scene.add(hemi);w.hemi=hemi
 let sun=new T.DirectionalLight(0xe7c69e,1.607);sun.position.set(-37,40,-28);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-44,right:44,top:54,bottom:-60,near:.1,far:157})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00028;sun.shadow.normalBias=.035
 scene.add(sun);w.sun=sun
 skyline(w);island(w);camp(w);office(w);fittings(w)
 w.inbound=heli(w,0,.109,40,-1.57);w.inbound.visible=false
 w.cabin=heliSeat(w);w.exitBird=heli(w,-8,.166,-32,-1.67);w.obstacle(-8,-32,2.436)
 w.jeep=jeep(w,road(25),25);w.jeep.rotation.y=PI
 w.escort=jeep(w,-4.8,28);w.escort.rotation.y=PI
 w.escort2=jeep(w,6,32);w.escort2.rotation.y=PI
 w.crew=['Blain','Hawkins','Mac','Poncho','Billy'].map((n,i)=>{
  let o=character(n);scene.add(o);o.visible=false
  let bag=group(o,.281,.603,.18)
  ell(bag,0x455036,0,0,0,.171,.198,.356)
  box(bag,0x343c2d,0,0,0,.284,.34,.518)
  for(let s of [-1,1])box(bag,0x2b2e22,0,0,.171*s,.319,.378,.053)
  o.userData.bag=bag;return o
 })
 w.driver=character('Guard');w.jeep.add(w.driver);w.driver.position.set(.429,.507,-.229);pose(w.driver,0,0,false,true)
 for(let a of w.driver.userData.arms){a.upper.rotation.x=-.753;a.lower.rotation.x=-1.117}
 w.general=character('General');w.general.position.set(3.636,.172,-37.18);scene.add(w.general)
 w.dillon=character('Dillon');w.dillon.position.set(10.706,.624,-47.882);w.dillon.rotation.y=-.652;scene.add(w.dillon)
 for(let [x,z] of [[9,28],[-6,7],[6.6,-30],[-11,17],[11,-25]]){
  let a=character('Guard');scene.add(a);a.position.set(x,0,z);a.rotation.y=x<0?1.544:-1.573;pose(a,x,0);batch(a)
 }
 let pin=group(scene,4.209,1.629,-45.85)
 cyl(pin,0x662011,0,.052,0,.011,.01,.108)
 ell(pin,0xd32314,0,.113,0,.031,.032,.032);w.pin=pin
 w.signal=glow(scene,m.lightMap,0xff271a,4.21,1.74,-45.85,.275,1)
 batch(staticG)
 for(let a of [...w.crew,w.driver,w.general,w.dillon,w.jeep,w.escort,w.escort2,w.cabin,w.exitBird])a.traverse(o=>o.castShadow=false)
 return w
}
