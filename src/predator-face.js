import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,rope,PI,TAU,sin,cos,mix,clamp,seed,hypot,max,min,abs} from './geom.js'
import {stitch} from './patrol.js'
// Articulated mouth parts share a procedural hide material.
let material
const toX=x=>(x-322)/1307,toY=y=>(366-y)/1369
function hide(){
 if(material)return material
 material=mat(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.635})
 material.userData.permanent=true
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localSkin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localSkin=position;')
  s.fragmentShader='varying vec3 localSkin;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 t=localSkin*93.;
   float spot=sin(1.37*t.x+cos(t.z))*sin(1.23*t.y+sin(t.x*.51))*sin(1.24*t.z+.4*sin(t.y));
   float grain=fract(sin(dot(floor(t*4.),vec3(49.2,11.9,34.11)))*2493.87);
   diffuseColor.rgb*=(.88+.25*grain)*(1.-.68*smoothstep(.18,.53,spot));`)
 }
 material.customProgramCacheKey=()=> 'mottled-hide'
 return material
}
const bell=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
function surface(parent,rows,count,locate,offset=V()){
 let v=[],c=[],idx=[]
 for(let j=0;j<rows;j++){
  for(let i=0;i<=count;i++){
   const [x,y,z,px,py,f]=locate(i/count,j)
   v.push(x-offset.x,y-offset.y,z-offset.z)
   const xx=abs(px-322),b=clamp((py-120)/232)
   const eye=bell(xx-99,py-333,57,21),frill=bell(xx-186,py-490,94,123)
   const light=f*(.83+.139*cos(xx*.071-py*.063)+.1*cos(xx*.134+py*.039))*(1-.94*eye)
   const col=C(0x635745).lerp(C(0xbdab74),b).lerp(C(0x713d33),frill).multiplyScalar(light)
   c.push(col.r,col.g,col.b)
   if(j<rows-1&&i<count){let k=j*(count+1)+i;idx.push(k,k+count+1,k+1,k+1,k+count+1,k+count+2)}
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(idx);g.computeVertexNormals()
 const n=g.attributes.normal
 for(let j=0;j<rows;j++){
  const a=j*(count+1),b=a+count,avg=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize()
  n.setXYZ(a,avg.x,avg.y,avg.z);n.setXYZ(b,avg.x,avg.y,avg.z)
 }
 return mesh(parent,g,hide())
}
function tooth(p,hue,points,w){
 const curve=new T.CatmullRomCurve3(points)
 const v=[],idx=[],u=V(0,1,0)
 const n=14,m=12
 for(let j=0;j<=n;j++){
  let t=j/n,c=curve.getPoint(t),axis=curve.getTangent(t),a=V(0,0,1).cross(axis).normalize(),b=axis.clone().cross(a)
  let r=w*(.028+.965*(1-t)**.71)
  for(let i=0;i<=m;i++){
   let angle=i*TAU/m,q=c.clone().addScaledVector(a,r*.815*sin(angle)).addScaledVector(b,r*cos(angle))
   v.push(...q.toArray());let k=j*(m+1)+i
   if(j<n&&i<m)idx.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(p,g,hue)
}
export function mandibles(parent){
 const head=group(parent),jaws=[],r=seed(631)
 const sections=[[-39,.002,.007],[-33,.067,.089],[-19,.132,.164],[0,.169,.202],[26,.196,.223],[61,.216,.239],[94,.222,.247],[139,.219,.25],[176,.217,.25],[209,.211,.244],[239,.203,.24],[261,.197,.234],[276,.191,.231],[291,.184,.226],[307,.18,.221],[321,.176,.219],[335,.172,.213],[349,.17,.212],[364,.168,.215],[378,.167,.218],[392,.162,.214],[409,.159,.21],[432,.155,.207],[459,.148,.191],[490,.141,.185],[533,.127,.176],[578,.104,.151],[607,.074,.111],[624,.031,.071],[631,.004,.008]]
 surface(head,sections.length,76,(u,j)=>{
  const [h,w,d]=sections[j],a=TAU*u
  let x=w*sin(a),y=toY(h),z=d*cos(a),b=abs(x),front=clamp(cos(a)*3)
  z+=front*(.048*bell(b-.051,y-.065,.055,.031)-.029*bell(b-.075,y-.021,.053,.023)+.025*bell(x,y-.008,.026,.048)+.007*cos(x*47+y*27)+.006*cos(x*87-y*41))
  if(h>431)z-=clamp((h-431)/47)*.038
  if(h<0)y=toY(0)-h*.000541
  return [x,y,z,322+x*1307,max(1,h),.36+front*.64]
 })
 let mouth=group(head)
 ell(mouth,0x190e12,0,-.087,.204,.079,.079,.049,19)
 ell(mouth,0x371218,.001,-.095,.234,.061,.062,.027,18)
 ell(mouth,0x12080b,0,-.085,.252,.046,.048,.014,16)
 for(let d of [-1,1]){
  for(let j=-2;j<=2;j++){
   const y=-.086+.051*d,x=.015*j
   tooth(mouth,0xb29b75,[V(x,y,.25),V(x,y-.016*d,.269),V(x*.88,y-.022*d,.277)],.009)
  }
 }
 for(let s of [-1,1]){
  let eye=group(mouth,.077*s,.025,.201);eye.rotation.y=.367*s
  ell(eye,0x1d160e,0,0,.003,.026,.015,.016,16)
  ell(eye,0x8e7135,0,.001,.016,.009,.009,.004,14)
  ell(eye,0x160d09,0,0,.019,.005,.007,.002)
  ell(eye,flat(0xd1d3cf),.003,.003,.021,.0017,.002,.0017,8)
  tooth(mouth,0x8d7754,[V(s*.016,-.102,.232),V(s*.018,-.074,.279),V(s*.017,-.036,.292)],.017)
  for(let j=0;j<22;j++){
   let a=.63+r()*.63,y=.072+r()*.094,x=sin(a)*.187*s,z=cos(a)*.218
   stick(mouth,0x362d22,V(x,y,z),V(x*1.19,y+.036*r(),z+.033*r()),.004,.001,4)
  }
 }
 stitch(mouth)
 for(let s of [-1,1])for(let d of [-1,1]){
  const upper=d>0,rows=upper?[[351,123,129,.172,.007],[357,111,148,.181,.024],[369,95,164,.199,.044],[383,89,176,.218,.055],[397,83,184,.224,.057],[411,89,191,.221,.061],[434,93,181,.207,.054],[451,123,171,.204,.047],[463,151,163,.186,.017]]:[[372,173,188,.161,.013],[391,143,201,.165,.036],[414,112,210,.174,.054],[441,94,216,.187,.066],[470,73,218,.193,.069],[494,44,217,.207,.062],[506,31,216,.209,.064],[530,27,214,.213,.061],[551,28,211,.222,.058],[576,31,206,.217,.061],[599,35,198,.211,.056],[618,39,185,.209,.052],[632,43,167,.206,.047],[647,65,143,.197,.027],[651,101,128,.194,.006]]
  const pivot=V(.139*s,upper?-.025:-.081,.155),jaw=group(head,...pivot.toArray())
  surface(jaw,rows.length,38,(u,j)=>{
   let [h,l,r,mid,rad]=rows[j],a=TAU*u*s,px=322+s*(l+(r-l)*(.5+.5*sin(a))),x=toX(px),y=toY(h)
   let fold=upper?.002:.0041
   let z=mid+rad*cos(a)+fold*sin(234*x+s*19*cos(y*14))+.003*cos(y*129)
   return [x,y,z,px,h,.51+.49*clamp(cos(a)*2)]
  },pivot)
  let f=group(jaw,-pivot.x,-pivot.y,-pivot.z)
  const Tn=(x,y,z)=>V(x*s,y,z)
  if(upper)tooth(f,0xc9ab85,[Tn(.088,-.021,.264),Tn(.074,-.039,.297),Tn(.049,-.057,.327),Tn(.016,-.071,.341)],.019)
  else tooth(f,0xaa9165,[Tn(.043,-.111,.252),Tn(.035,-.092,.281),Tn(.034,-.054,.302),Tn(.035,-.036,.304)],.017)
  for(let j=0;j<9;j++){
   let x=.119+r()*.028,y=upper?-.038-r()*.018:-.099-r()*.047
   stick(f,0x282217,Tn(x,y,.218),Tn(x+.027,y+.006,.241),.0028,.0005,5)
  }
  stitch(f);jaws.push({jaw,s,d})
 }
 return {jaws,head}
}
