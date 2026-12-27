import * as T from 'three'
import {V,C,group,mat,mesh,stick,box,ell,cyl,rope,TAU,sin,cos,mix,clamp,abs,seed} from './geom.js'
const sq=(x,p)=>Math.sign(x)*Math.pow(abs(x),p)
const fabrics=new Map()
function textile(c){
 if(fabrics.has(c))return fabrics.get(c)
 const n=256,a=new Uint8Array(n*n*4),rng=seed(455)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=(y*n+x)*4,s=Math.round(237+10*(rng()-.5)+8*sin(y*1.57)+7*cos(x*1.57))
  a.set([s,s,s,255],i)
 }
 const f=new T.DataTexture(a,n,n,T.RGBAFormat);f.colorSpace=T.SRGBColorSpace;f.wrapS=f.wrapT=T.RepeatWrapping;f.repeat.set(2,1)
 f.needsUpdate=true;f.generateMipmaps=true;f.minFilter=T.LinearMipmapLinearFilter;f.userData.permanent=true
 let m=mat(c,{map:f,roughness:.963,side:T.DoubleSide})
 m.userData.permanent=true;fabrics.set(c,m);return m
}
export function form(p,m,rows,mod,n=32){
 let pos=[],uv=[],idx=[]
 for(let i=0;i<rows.length;i++){
  let [y,w,d,z=0,x=0,degree=1]=rows[i]
  for(let j=0;j<=n;j++){
   let a=TAU*j/n,v=V(x+w*sq(sin(a),degree),y,z+d*sq(cos(a),degree))
   if(mod)mod(v,a,i)
   pos.push(v.x,v.y,v.z);uv.push(j/n,i/(rows.length-1))
   if(i<rows.length-1&&j<n){
    let q=i*(n+1)+j
    idx.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return mesh(p,g,m)
}
function patch(p,c,pts,faces){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
 g.setIndex(faces||[0,1,2,0,2,3]);g.computeVertexNormals()
 return mesh(p,g,mat(c,{side:T.DoubleSide,roughness:1}))
}
export function uniform(t,name,skin,shirt,width){
 const a=name==='Dutch',b=name==='Dillon',g=name==='General',f=textile(shirt),neck=a?0x804d39:b||name==='Mac'?0x542e21:0x845d49
 const factor=g?.927:name==='Anna'?.793:1
 const shape=[
  [.061,.17,.126,0,0,.94],[.102,.178,.129],[.118,.192,.136,0,0,.91],[.132,.183,.134],[.151,.188,.141],[.173,.183,.14],[.221,.186,.138],[.263,.197,.145],[.287,.202,.144],
  [.308,.211,.151],[.331,.212,.153],[.353,.228,.162],[.404,.249,.165],[.449,.256,.159],[.487,.262,.15],[.519,.264,.143],[.545,.245,.126],[.57,.186,.109],[.589,.124,.096],[.599,.08,.081],[.592,.057,.061]
 ]
 form(t,f,shape,(q,h,j)=>{
  q.x*=factor
  q.y+=.0042*(sin(h*3.4+q.y*18)+.59*sin(h*8+q.y*23))*(j>15?.4:1)
  const crease=.002*sin(12*h+q.y*18)+.0017*sin(24*h-q.y*25)
  q.z+=crease+.007*clamp((.12-abs(q.x))/.1)*Math.sin(q.y*80)*clamp((.32-q.y)/.066)
  if(q.z>0&&q.y>.32)q.z+=Math.exp(-(((abs(q.x)-.095)/.087)**2+((q.y-.422)/.099)**2))*.021
 },56)
 form(t,neck,[[.512,.121,.088,.063],[.573,.088,.093,.028],[.599,.079,.085,.016],[.63,.072,.079,.005],[.698,.072,.076,-.001],[.753,.066,.065,-.008]],null,30)
 const collar=a?0x8d1317:g?0x59604a:b?0xe0e0d3:shirt
 form(t,textile(collar),[[.553,.106,.113,.01],[.581,.101,.099,.004],[.618,.095,.092,0],[.621,.088,.085,0],[.599,.083,.082,0]],(v,h)=>{v.y-=.107*Math.pow(Math.max(0,cos(h)),4)})
 patch(t,neck,[[-.059,.566,.126],[0,.596,.099],[.059,.566,.126],[.041,.53,.159],[0,a?.471:.49,.179],[-.041,.53,.159],[0,.551,.145]], [0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6])
 for(let s of [-1,1]){
  const pts=[[.018*s,.51,.176],[.066*s,.606,.079],[.118*s,.563,.111],[.094*s,.461,.192],[.062*s,.536,.164]]
  patch(t,collar,pts,[0,1,4,1,2,4,2,3,4,3,0,4])
  stick(t,collar,V(...pts[3]),V(...pts[0]),.002)
  if(g||b){
   const x=.125*s
   let packet=group(t,x,.369,.152);packet.rotation.y=.387*s
   box(packet,shirt,0,0,0,.112,.102,.011)
   patch(packet,g?0x535b3e:0xd3d4c9,[[-.058,.054,.007],[.058,.054,.007],[.057,.026,.012],[0,.013,.014],[-.056,.026,.012]],[0,1,3,1,2,3,3,4,0])
   ell(packet,g?0x8e8051:0xbcb9a9,0,.027,.014,.006,.006,.003)
  }
  if(g){
   box(t,0x333d2d,.174*s,.564,.013,.128,.017,.103,0,0,-s*.242)
   for(let j=0;j<2;j++)ell(t,0xe6c678,s*(.146+j*.027),.582-j*.005,.048,.009,.006,.009)
  }
 }
 if(b){
  patch(t,0x8b847a,[[-.014,.478,.157],[.014,.478,.157],[.034,.169,.163],[0,.137,.159],[-.034,.169,.163]], [0,1,2,0,2,4,2,3,4]).position.z=.03
  box(t,0x91877a,0,.476,.183,.042,.042,.026,.01,0,.79)
 }
 if(g){
  for(let j=0;j<8;j++)box(t,[0xa67b4b,0x927e55,0x466471,0x863d2d][j%4],.071+(j%4)*.027,.439+.017*(j>>2),.183-.004*(j%4),.026,.013,.009)
  box(t,0x2f3728,-.108,.453,.17,.103,.021,.008,0,-.34)
 }
 for(let j=0;j<5;j++)if(!a||j===4)ell(t,0xa8986e,0,.147+.074*j,j<=2?.146:.177,.006,.006,.004)
}
export function sleeves(m,fore,name,s,skin,shirt){
 const g=name==='General',a=name==='Dutch',b=name==='Dillon',sleeve=b?-.123:-.157
 form(m,textile(shirt),[[sleeve,.087,.093],[sleeve+.009,.091,.096],[sleeve+.016,.089,.095],[-.075,.095,.107],[-.022,.098,.118],[.027,.087,.11],[.061,.069,.083,0,-s*.013],[.082,.043,.047,0,-.023*s],[.087,.01,.017,0,-.027*s]],(q,h)=>{q.z+=.0025*sin(h*11+q.y*8);q.y+=.006*sin(h+q.y*8);q.x+=s*.013})
 form(m,skin,[[-.343,.026,.025,-.01],[-.319,.05,.056,-.011],[-.299,.062,.067,-.011],[-.274,.061,.067,-.008],[-.226,.072,.08],[-.197,.078,.084,.002],[-.164,.075,.083,.003],[-.129,.077,.077],[-.084,.07,.066],[-.068,.05,.06]],(q,h)=>{q.x*=g?.83:1;q.z*=g?.817:1;q.x+=s*.007})
 form(fore,skin,[[-.286,.031,.034,.016],[-.254,.042,.044,.013],[-.211,.042,.049,.006],[-.15,.052,.059,.002],[-.116,.063,.069,.005],[-.075,.07,.073,.008],[-.04,.067,.067,.001],[0,.056,.056],[.011,.047,.048]],(q,h)=>{q.x*=g?.85:1;q.z*=g?.86:1})
}
