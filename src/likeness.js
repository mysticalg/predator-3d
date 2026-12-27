import * as T from 'three'
import data from './team-profiles.json'
import {V,C,seed,group,batch,geo,mat,mesh,box,ell,stick,mix,clamp,sin,cos,PI,TAU,abs,max,min} from './geom.js'
const dec=a=>new Float32Array(a.map(x=>x/1e5))
import {paintMesh} from './mesh-shading.mjs'
export function fittedHead(head,name,weather=''){
 const source=data[name]
 if(!source?.pos)return
 const general=name==='General',major=name==='Dutch',dark=name==='Dillon'||name==='Mac',bare=name==='Mac',long=name==='Billy'||name==='Anna'
 const get=(a,i)=>V().fromArray(a,i*3)
 const base=dec(source.pos),jaw=dec(source.jaw),blink=dec(source.blink)
 const g=new T.BufferGeometry(),v=Array.from(base),indices=data.tri.slice(),blend=Array(jaw.length).fill(0)
 const neck=general?0x825d49:dark?0x522f21:0x774939
 const rim=data.edge,rows=14,cols=rim.length
 for(let j=0;j<cols;j++){
  let vtx=rim[j],q=get(base,vtx)
  blend[vtx]=.54*clamp((abs(q.x)-.054)/.035)
  for(let k=0;k<468;k++){
   const gap=get(base,k).distanceTo(q)
   if(gap<.028)blend[k]=max(blend[k],(.92-gap/.028)*.48*clamp((abs(q.x)-.047)/.04))
  }
 }
 // Continue the measured face boundary around the temples, crown, occiput and jaw.
 for(let i=1;i<=rows;i++){
  let u=i/rows,phi=u*PI*.5
  for(let j=0;j<cols;j++){
   let q=get(base,rim[j]),a=TAU*j/cols
   let midX=sin(a)*(.1025+.0042*cos(a)),midY=.127*cos(a)+.012
   let k=clamp(u*3)
   let x=mix(q.x,midX,k)*cos(max(0,u-.25)/.75*PI*.5)
   let y=mix(q.y,midY,k)*cos(max(0,u-.25)/.75*PI*.5)+.011*u
   let z=mix(q.z,.014,k)-.144*sin(max(0,u-.25)/.75*PI*.5)
   v.push(x,y,z);blend.push(clamp(blend[rim[j]]+.21+u*3.9))
   let cur=468+(i-1)*cols,prior=cur-cols,tk=(j+1)%cols
   let pa=i===1?rim[j]:prior+j,pb=i===1?rim[tk]:prior+tk
   indices.push(pa,pb,cur+j,pb,cur+tk,cur+j)
  }
 }
 const rest=new T.Float32BufferAttribute(v,3)
 g.setAttribute('position',rest);g.setIndex(indices)
 g.setAttribute('fade',new T.Float32BufferAttribute(blend,1));g.computeVertexNormals()
 const {positions,animate}=paintMesh(T,g,data,source)
 let material=mat(0xffffff,{vertexColors:true,roughness:.946,side:T.DoubleSide})
 const gain=({Mac:[4.72,4.86,4.8],Anna:[4.06,6.07,5.4],Poncho:[3.37,4.08,3.99],Blain:[6.05,7.29,8.84],Hawkins:[5.22,5.92,6.61],Billy:[2.49,3.21,3.26]})[name]||(dark?[5.28,6.57,7.69]:general?[2.41,2.48,2.57]:[3.53,3.45,3.02])
 material.onBeforeCompile=shader=>{
  shader.uniforms.fieldTint={value:weather==='mud'?1:weather==='ash'?.59:weather==='patrol'?.28:0}
  shader.uniforms.pigment={value:C(neck)};shader.uniforms.lift={value:V(...gain)}
  shader.vertexShader='attribute float fade; varying float skinBlend; varying vec3 dermis;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinBlend=fade; dermis=position;')
  shader.fragmentShader='varying vec3 dermis; uniform float fieldTint; varying float skinBlend; uniform vec3 pigment; uniform vec3 lift;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 textureCol=diffuseColor.rgb*lift;
    textureCol=textureCol/(vec3(.889)+.82*textureCol);
    diffuseColor.rgb=mix(textureCol+pigment*.142,pigment,skinBlend);
    if(fieldTint>0.) {
      vec3 d=dermis;
      float stripe=sin(72.*d.y-45.*abs(d.x)+.96*sin(d.z*72.+d.y*27.))*.243+.18*cos(118.*d.z+32.*d.x)+.058*cos(316.*d.x-415.*d.y);
      float grime=smoothstep(-.28,.23,stripe);
      float shield=clamp(1.26-1.16*exp(-pow(abs(d.y-.017)/.018,2.))-.42*exp(-pow(abs(d.y+.077)/.024,2.)),.03,1.);
      float coat=(.25+grime*.637)*fieldTint*shield;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.072,.054,.031)*(.4+textureCol.g),coat);
    }`)
 }
 material.customProgramCacheKey=()=> 'portrait-v1'
 const m=mesh(head,g,material);m.frustumCulled=false
 const mouth=get(base,13);mouth.lerp(get(base,14),.5)
 let width=abs(base[78*3]-base[308*3])*.525
 // A recessed strip joins the live upper and lower lip loops.
 const inner=new T.BufferGeometry(),seams=[],inset=new T.Float32BufferAttribute(new Float32Array(11*4*3),3)
 const hues=[],darkInside=C(0x210f0e),bone=C(0xb69a7b)
 for(let j=0;j<11;j++){
   for(let k=0;k<4;k++){
    let col=k===1&&j>1&&j<9?bone:darkInside
    hues.push(col.r,col.g,col.b)
    let i=j*4+k
    if(j<10&&k<3)seams.push(i,i+1,i+4,i+1,i+5,i+4)
   }
 }
 inner.setAttribute('position',inset);inner.setAttribute('color',new T.Float32BufferAttribute(hues,3));inner.setIndex(seams)
 const cavity=mesh(head,inner,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));cavity.frustumCulled=false
 for(let s of [-1,1]){
  let edge=get(base,s>0?454:234)
  ell(head,neck,.105*s,-.012,.014,.018,.038,.022,18).rotation.z=-.133*s
  ell(head,dark?0x3e2116:0x6c3525,.112*s,-.009,.029,.009,.024,.009,12)
 }
 // Crown and hairline are built around the registered brow plane.
 let hair=dark?0x171514:major?0x493122:general?0x625a4c:0x261d16,vertices=[],shade=[],idx=[]
 const random=seed(dark?359:811)
 function hairpoint(j,u){
  let a=j,front=cos(a),temple=abs(sin(a))
  let lower=.080*clamp(front*1.65)-.076*clamp(-front*2.75)+.008-.036*Math.exp(-Math.pow((front-.254)/.14,2))+.018*max(0,front)**4
  lower+=.004*cos(5*a)+.002*sin(8*a)+.0012*sin(48*a)
  if(general)lower=lower+.037
  let p=u*PI/2,h=general?.147:major?.166:.157
  let y=lower+(h-lower)*sin(p)
  let w=.117+.003*front,depth=.15+.01*clamp(front)
  let rad=Math.pow(max(0,cos(p)),dark?.61:major?.716:.94)
  let x=w*sin(a)*rad,z=depth*front*rad-.004
  if(front<0){
   let attr=sin(p),e=clamp(1-(y-.017)**2/.0205,0,1)**.5
   x=.113*sin(a)*e*(1-attr**8);z=.149*front*e*(1-attr**8)-.002
  }
  if(major){x+=.009*u*sin(PI*u);y+=.006*cos(a*3.11)*sin(PI*u)}
  if(front>0)z-=.027*front*(1-u)+.0085*front*clamp((u-.38)/.47)
  if(major)y+=.014*max(0,front)*sin(PI*u)+.0023*sin(29*a)*sin(PI*u)
  return V(x,y,z)
 }
 for(let i=0;i<=18;i++)for(let j=0;j<=60;j++){
  let u=i/18,a=j/60*TAU,p=hairpoint(a,u)
  vertices.push(...p.toArray());let f=.72+random()*.31+.15*sin(j*2.73);shade.push(f,f,f)
  if(i<18&&j<60&&(!general||cos(a)<.133)){let b=i*61+j;idx.push(b,b+1,b+61,b+61,b+1,b+62)}
 }
 const sh=new T.BufferGeometry();sh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));sh.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 sh.setIndex(idx);sh.computeVertexNormals()
 if(!bare)mesh(head,sh,mat(hair,{vertexColors:true,side:T.DoubleSide,roughness:.966}))
 if(long){
  const locks=group(head)
  for(let j=0;j<17;j++){
    const theta=-1.621+j*.201,x=sin(theta),z=-cos(theta)
    const root=V(.094*x,.054,.118*z)
    const middle=V(.116*x+.011*sin(j),-.088,.135*z-.013)
    const point=V(.123*x+.021*sin(j*.67),-.18-random()*(name==='Anna'?.144:.082),.115*z-.026)
    stick(locks,hair,root,middle,.028,.029)
    stick(locks,hair,middle,point,.03,.012)
  }
  batch(locks)
 }
 let strokes=[]
 for(let j=0;j<386;j++){
  let a=random()*TAU,b=random()*.69
  if(general&&cos(a)>.07)continue
  let pre=hairpoint(a,b).multiplyScalar(1.014)
  for(let i=1;i<5;i++){
   let v=hairpoint(a+.018*i,b+.058*i).multiplyScalar(1.012)
   strokes.push(...pre.toArray(),...v.toArray());pre=v
  }
 }
 const strands=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(strokes,3)),new T.LineBasicMaterial({color:general?0x9a8e76:major?0x725039:0x3c2e26,transparent:true,opacity:.29}))
 if(!bare)head.add(strands)
 let last=-1,eyeLast=-1
 return (amt,time,held=false)=>{
  const shut=held?1:Math.pow(max(0,cos(time*1.746+(general?0:major?3:1))),256)
  if(abs(last-amt)<.008&&abs(shut-eyeLast)<.018)return
  let a=positions.array
  for(let i=0;i<468;i++){
   let dy=jaw[i]*amt
   a[i*3]=base[i*3]+blink[i*3]*shut
   a[i*3+1]=base[i*3+1]-.0105*dy+blink[i*3+1]*shut
   a[i*3+2]=base[i*3+2]-.0043*dy+blink[i*3+2]*shut
  }
  for(let i=0;i<rim.length;i++)a[(468+i)*3+1]=v[(468+i)*3+1]-.007*jaw[rim[i]]*amt
  for(let i=0;i<11;i++){
   let hi=get(a,data.upper[i]),lo=get(a,data.lower[i])
   ;[0,.16,.31,1].forEach((k,j)=>{
    const pt=hi.clone().lerp(lo,k)
    if(j===1||j===2)pt.z-=.0017
    inset.setXYZ(i*4+j,pt.x,pt.y,pt.z)
   })
  }
  inset.needsUpdate=true
  animate();last=amt;eyeLast=shut
 }
}
