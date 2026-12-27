import * as T from 'three'
import {V,C,group,mat,mesh,stick,box,ell,cyl,rope,TAU,PI,sin,cos,mix,clamp,abs,seed,max,min} from './geom.js'
import {tube,bowLine} from './field-gear.js'
import {form} from './tailoring.js'
import {fittedHead} from './likeness.js'
import {faceMesh} from './face.js'
// Rigid cloth sections share a material and a draw call per joint. Position in the
// joint's rest space anchors the surface pattern while the joint moves.
const plain=0x39382e,web=0x53503b,strap=0x34382b,steel=0x5e5f55,leather=0x282724,black=0x191c19
const jungle=0x56583a,pants=0x52553b,peat=0x524332
const cache=new Map()
function weave(){
 if(cache.has('base'))return cache.get('base')
 const size=384,b=new Uint8Array(size*size*4),rnd=seed(29063)
 const fields=Array.from({length:6},(_,j)=>{let n=3<<j;return Array.from({length:n*n},()=>rnd())})
 function noise(x,y,j){
  let n=3<<j,a=x*n,h=y*n,l=Math.floor(a),k=Math.floor(h),f=a-l,m=h-k
  let smooth=v=>v*v*(3-2*v);f=smooth(f);m=smooth(m)
  const v=(a,b)=>fields[j][(b%n)*n+a%n]
  return mix(mix(v(l,k),v(l+1,k),f),mix(v(l,k+1),v(l+1,k+1),f),m)
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i/size,y=j/size,uv=(j*size+i)*4
  const k=noise(x,y,0)*.29+noise(x,y,1)*.38+noise(x,y,2)*.19+noise(x,y,3)*.078+noise(x,y,4)*.042+noise(x,y,5)*.02
  const g=noise(x,y,3)*.51+noise(x,y,4)*.32+noise(x,y,5)*.17
  b.set([Math.round(k*255),Math.round(g*255),Math.round(126+(rnd()-.5)*152+17*cos(j*3.14159)+14*cos(i*3.14159)),255],uv)
 }
 const noiseMap=new T.DataTexture(b,size,size,T.RGBAFormat)
 noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping;noiseMap.magFilter=T.LinearFilter;noiseMap.generateMipmaps=true;noiseMap.minFilter=T.LinearMipmapLinearFilter;noiseMap.needsUpdate=true;noiseMap.userData.permanent=true
 const m=mat(0xffffff,{vertexColors:true,roughness:.909,side:T.DoubleSide});m.userData.permanent=true
 m.onBeforeCompile=s=>{
  s.uniforms.pattern={value:noiseMap}
  s.vertexShader='attribute float fiber;varying float finishType;varying vec3 fabricAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n finishType=fiber;fabricAt=position;')
  s.fragmentShader='uniform sampler2D pattern;varying float finishType;varying vec3 fabricAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 point=fabricAt.xy+vec2(.67,.63)*fabricAt.z;
    vec3 fleck=texture2D(pattern,point*2.91).rgb;
    vec3 grain=texture2D(pattern,point*1.54).rgb;
    vec3 tint=diffuseColor.rgb;
    if(finishType>5.5) {
      float scuff=smoothstep(.451,.568,grain.r*.61+fleck.g*.39);
      tint=tint*(.476+scuff*.485+grain.b*.277)*vec3(.82,.91,1.);
      tint+=vec3(.122,.106,.078)*smoothstep(.661,.713,fleck.r*.45+grain.g*.45+fleck.b*.1);
    } else if(finishType>4.5){
      vec3 speck=texture2D(pattern,point*9.34).rgb;
      float scale=smoothstep(.433,.632,grain.r*.496+fleck.r*.229+speck.g*.275);
      float spots=smoothstep(.523,.616,speck.r*.684+speck.g*.316);
      tint=mix(tint*1.22,vec3(.042,.032,.021),scale);
      tint=mix(tint,vec3(.023,.017,.012),spots*.733);
      tint*=.654+grain.b*.674;
    } else if(finishType>3.5) {
      vec3 mud=vec3(.088,.063,.041);
      tint=mix(tint,mud,smoothstep(.255,.578,grain.r*.63+fleck.g*.246+grain.g*.124));
      tint*=.53+fleck.r*.89;
    } else if(finishType>2.5) {
      tint*=.786+.329*grain.g+.118*fleck.b;
    } else if(finishType>1.5){
      float n=fleck.r*.34+grain.r*.66;
      tint=mix(tint,vec3(.119,.085,.046),smoothstep(.444,.465,n));
      tint=mix(tint,vec3(.041,.058,.029),smoothstep(.521,.544,n));
      tint=mix(tint,vec3(.016,.021,.014),smoothstep(.626,.647,n));
      tint*=.603+.529*fleck.b+.208*grain.g;
    } else if (finishType>.5) {
      tint*=.534+.432*fleck.b+.423*grain.g+.18*fleck.r;
    }
    diffuseColor.rgb=tint;`)
 }
 m.customProgramCacheKey=()=> 'field-fabric-v3'
 cache.set('base',m);return m
}
function finish(c,k=1){
 let key=c+'-'+k
 if(!cache.has(key)){const m=mat(c);m.userData.fiber=k;cache.set(key,m)}
 return cache.get(key)
}
export function stitch(root){
 root.updateWorldMatrix(true,true)
 const v=[],idx=[],n=[],f=[],c=[],remove=[],normal=new T.Matrix3(),trans=new T.Matrix4(),inv=root.matrixWorld.clone().invert(),q=V()
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.material.isMeshBasicMaterial||o.material.map||o.material.vertexColors||o.material.transparent)return
  let g=o.geometry,p=g.attributes.position,N=g.attributes.normal,I=g.index,m=o.material,offset=v.length/3
  if(!N)return
  trans.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(trans)
  for(let j=0;j<p.count;j++){
   q.fromBufferAttribute(p,j).applyMatrix4(trans);v.push(q.x,q.y,q.z)
   q.fromBufferAttribute(N,j).applyMatrix3(normal).normalize();n.push(q.x,q.y,q.z)
   f.push(m.userData.fiber||0);c.push(m.color.r,m.color.g,m.color.b)
  }
  if(I){for(let j=0;j<I.count;j++)idx.push(I.getX(j)+offset)}
  else for(let j=0;j<p.count;j++)idx.push(j+offset)
  remove.push(o)
 })
 for(let o of remove){o.removeFromParent();if(!o.geometry.userData.permanent)o.geometry.dispose()}
 if(!v.length)return
 const g=new T.BufferGeometry()
 for(let [key,a] of [['position',v],['normal',n],['color',c],['fiber',f]])g.setAttribute(key,new T.Float32BufferAttribute(a,key==='fiber'?1:3))
 g.setIndex(idx);g.computeBoundingSphere();let o=mesh(root,g,weave());o.castShadow=false
 return o
}
function trim(p,m,rows,n=18){
 return form(p,m,rows,(q,h,i)=>{q.x+=.0014*sin(3*h+q.y*16);q.z+=.002*sin(11*h-q.y*17)},n)
}
function belt(p,material,y,x,d,h,z=0){
 return form(p,material,[[y-h/2,x-.008,d-.007,z],[y-h/2,x,d,z],[y+h/2,x,d,z],[y+h/2,x-.008,d-.007,z]],null,24)
}
function band(p,c,pts,width,offset=.006){
 const up=V(0,1,0),side=V(1,0,0),pos=[],idx=[]
 for(let j=0;j<pts.length;j++){
  const [x,y,z]=pts[j],w=width*(j===0||j===pts.length-1?.84:1)
  let d=V(...pts[min(pts.length-1,j+1)]).sub(V(...pts[max(0,j-1)])).normalize()
  let normal=side.clone().cross(d).normalize()
  for(let s of [-1,1])pos.push(x+s*w*.5+normal.x*offset,y+normal.y*offset,z+normal.z*offset)
  if(j>0){let a=j*2;idx.push(a-2,a-1,a,a,a-1,a+1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mesh(p,g,c)
}
function pocket(p,x,y,z,w=.087,h=.119,turn=0,c=web){
 let g=group(p,x,y,z);g.rotation.y=turn;const f=finish(c)
 trim(g,f,[[-h*.5,w*.34,.022,0,0,.44],[-h*.439,w*.484,.031,0,0,.39],[h*.14,w*.5,.036,0,0,.46],[h*.47,w*.47,.032,0,0,.38],[h*.5,.002,.001]],12)
 box(g,finish(0x606048),0,h*.282,.034,w*.986,h*.39,.011,.12)
 box(g,strap,0,h*.115,.042,.022,h*.344,.008)
 ell(g,0x91835e,0,h*.097,.047,.007,.007,.002,7)
}
function hat(h,name,foe,zone){
 let gear=group(h),cap=finish(0x6d704b,2),brim=finish(0x484532),bandolier=finish(0x4e4a32)
 if(name==='Billy'){
  if(['wreck','trail','scout'].includes(zone))name='Poncho'
  else{
   form(gear,cap,[[.061,.118,.148,-.003],[.064,.123,.151,-.003],[.071,.126,.153,-.003],[.076,.124,.152,-.003],[.088,.127,.155,-.004],[.112,.122,.145,-.003],[.117,.112,.137,-.003]],(v,a)=>{v.y+=.004*cos(a*5)-.028*clamp(-cos(a))},32)
   ell(gear,bandolier,.108,.049,-.094,.027,.035,.03)
   for(let s of [-1,1])band(gear,cap,[[.113,.052,-.092],[.126,.002,-.119],[.118+s*.038,-.091,-.129],[.125+s*.037,-.139,-.133]],.031)
  }
 }
 if(name==='Blain'){
  form(gear,brim,[[.086,.115,.147],[.089,.133,.158],[.094,.163,.183],[.091,.209,.242],[.089,.234,.265],[.095,.236,.265],[.1,.226,.253],[.101,.15,.176]],(v,a,i)=>{v.y+=.017*sin(a+.72)*clamp((i-1)/3)+.018*sin(a)*sin(a)},36)
  form(gear,finish(0x554c32),[[.096,.14,.163],[.144,.131,.157],[.208,.123,.146],[.218,.101,.129],[.217,.078,.103],[.196,.041,.062],[.192,0,0]],(v,a)=>v.y+=.009*sin(3*a),32)
  belt(gear,finish(0x302c22),.123,.139,.165,.034)
  for(let j=0;j<8;j++)box(gear,0x847957,.139*sin(j*.785),.123,.167*cos(j*.785),.017,.031,.009,0,j*.785)
 }
 if(['Dillon','General','Poncho','Hawkins'].includes(name)||foe||name==='Mac'&&['wreck','trail','scout','raid'].includes(zone)){
  let m=foe?finish(0x695637):name==='Dillon'?finish(0x494c35):cap
  form(gear,m,[[.074,.116,.127],[.074,.128,.152],[.089,.131,.154],[.124,.129,.151],[.16,.109,.129],[.179,.071,.082],[.182,0,0]],(v,a)=>{v.y-=.028*clamp(-cos(a));v.z+=.004*cos(a*6)},28)
  belt(gear,finish(0x3f422f),.083,.131,.156,.014)
  form(gear,m,[[.078,.083,.072,.124],[.079,.118,.107,.126],[.084,.117,.107,.126],[.086,.07,.061,.123],[.086,0,0,.122]],v=>{v.y-=.014*(v.x/.12)**2+.068*(v.z-.12)},32)
  for(let j of [-1,1]){
   ell(gear,0x2c3023,.12*j,.121,.053,.008,.008,.01)
   stick(gear,0x525340,V(.102*j,.075,.095),V(.095*j,.143,.094),.002)
  }
 }
 if(name==='Hawkins'){
  for(let s of [-1,1]){
   let ring=mesh(gear,new T.TorusGeometry(.042,.0036,6,22),0x2e2c24,s*.051,.019,.142)
   ring.scale.set(1.15,.883,1);ring.rotation.y=s*.284
   stick(gear,0x2e2921,V(.1*s,.024,.13),V(.11*s,.016,.008),.0037)
  }
  stick(gear,0x2e2921,V(-.011,.025,.154),V(.011,.025,.154),.0031)
 }
 stitch(gear)
 return gear
}
function kNeck(name,late){return ({Mac:0x492e25,Dillon:0x43271e,Billy:0x6f4b37,Dutch:late?0x56422f:0x6e4130,Blain:0x794d39,Anna:0x996949})[name]||0x724b37}
function tunic(root,kit){
 const {name,skin,cloth,clothLegs,muscle,late,pack,team,foe,civil,female,cabin,heavy}=kit
 const width=female?.805:civil?.91:muscle?1.031:.967
 let p=group(root)
 form(p,clothLegs,[[-.121,.02,.056],[-.104,.127,.106],[-.079,.18,.132],[-.015,.201,.144],[.051,.201,.142],[.083,.189,.134]],v=>v.x*=width,22)
 const cut=late?skin:cloth
 form(p,cut,[[.045,.17,.129],[.07,.181,.139],[.105,.189,.14],[.126,.19,.14],[.144,.192,.146],[.162,.188,.146],[.197,.178,.137],[.23,.181,.138],[.268,.184,.139],[.29,.19,.143],[.318,.199,.148],[.352,.215,.154],[.38,.234,.157],[.431,.251,.161],[.47,.252,.15],[.496,.247,.143],[.531,.236,.129],[.548,.194,.118],[.568,.163,.102],[.591,.103,.087],[.606,.063,.061]],(v,a,i)=>{
  v.x*=width
  v.z*=female?.906:1
  v.y+=.004*cos(a*4+v.y*11)
  v.z+=.0025*cos(a*7+v.y*21)+.0018*sin(a*14-v.y*23)
  if(v.z>0){
   if(late){
    const center=abs(v.x),front=clamp(v.z*10)
    const bulge=Math.exp(-(((center-.104)/.113)**2+((v.y-.422)/.081)**2))
    v.z+=front*(.058*bulge+.012*Math.exp(-(((center-.106)/.124)**2+((v.y-.49)/.083)**2)))
    v.z-=front*.014*Math.exp(-((center/.013)**2))*clamp((v.y-.278)/.071)
    v.z+=front*.006*sin(v.y*77)*clamp(1-center/.151)*clamp((.342-v.y)/.038)
    v.z+=.008*front*Math.exp(-(((v.y-.571+center*.191)/.015)**2))
   }else v.z+=Math.exp(-(((abs(v.x)-.093)/.091)**2+((v.y-.415)/.082)**2))*(muscle?.045:.026)
  }
 },late?66:36)
 const neck= form(p,skin,[[.481,.12,.108,.044],[.543,.113,.107,.029],[.59,.088,.094,.024],[.627,.078,.086,.014],[.69,.069,.079,.006],[.744,.074,.076,-.002],[.773,.039,.056]],(v,a)=>{v.x*=width;v.z+=.0045*cos(6*a)},24)
 neck.material=late?skin:finish(kNeck(name,late),3)
 if(!late){
  let collar=finish(name==='Dutch'?0x56482f:team?0x444a31:foe?0x614835:0x9d9273)
  form(p,collar,[[.554,.119,.126,.014],[.591,.103,.116,.005],[.617,.095,.1,.008],[.619,.084,.092,.004],[.61,.083,.083]],(v,a)=>{v.y-=.12*max(0,cos(a))**4;v.x*=width;v.z+=.05*max(0,cos(a))**4},30)
  for(let s of [-1,1]){
   const x=s*width
   if(!['Blain','Billy'].includes(name)){
    band(p,collar,[[.087*x,.608,.074],[.091*x,.566,.124],[.084*x,.508,.167],[.063*x,.45,.197]],.082,.006)
    stick(p,collar,V(.034*x,.452,.201),V(.116*x,.471,.185),.006)
    box(p,collar,x*.124,.379,.147,.099,.124,.018,.12,.493*s)
    box(p,cloth,x*.124,.414,.157,.102,.045,.014,.15,.487*s)
   }
   stick(p,cloth,V(.026*x,.485,.19),V(.059*x,.537,.144),.01)
  }
  for(let j=0;j<5;j++)ell(p,plain,.002,.174+.062*j,.145+.036*clamp((j-2)*.63),.006,.006,.004,8)
 }
 if(!female){
  belt(p,finish(0x35342b),.083,.211*width,.157,.064)
  box(p,0x534d39,0,.084,.161,.087,.053,.013)
  box(p,0x91805f,0,.084,.171,.064,.037,.012)
  for(let s of [-1,1]){
   pocket(p,s*.16,.083,.127,.081,.11,.75*s,strap)
   box(p,finish(0x706647),.061*s,.083,.154,.023,.067,.017,0,s*.17)
  }
 }
 if(!late&&!civil){
  if(pack){
   form(p,finish(0x414736),[[.104,.121,.071,-.223,0,.53],[.127,.172,.113,-.23,0,.47],[.21,.19,.118,-.233,0,.48],[.436,.186,.119,-.225,0,.41],[.489,.171,.098,-.218,0,.54],[.508,.125,.071,-.228,0,.44]],null,21)
   trim(p,finish(0x626047),[[.411,.194,.127,-.238,0,.41],[.425,.198,.131,-.239,0,.46],[.497,.192,.124,-.238,0,.47],[.543,.158,.106,-.236,0,.57],[.552,0,0,-.239]])
   for(let s of [-1,1]){
    let x=.106*s
    pocket(p,x,.259,-.355,.153,.213,PI)
    band(p,finish(0x252c21),[[x,.131,-.34],[x,.264,-.4],[x,.435,-.379],[x,.514,-.359],[x,.562,-.254],[x,.556,-.102]],.036,-.004)
    box(p,0x756f5c,x,.427,-.381,.052,.04,.013)
    box(p,0x39392c,x,.427,-.389,.031,.018,.012)
   }
   if(['Hawkins','Poncho'].includes(name)){
    stick(p,black,V(.157,.412,-.26),V(.194,1.133,-.237),.008,.004)
    for(let j=0;j<5;j++)cyl(p,steel,.159,.5+j*.013,-.26,.017,.018,.009)
   }
  }
  for(let s of [-1,1]){
   const cut=[[.105,.132,.151],[.113,.232,.145],[.129,.345,.165],[.151,.435,.17],[.158,.495,.132],[.156,.553,.091],[.15,.577,.039],[.151,.579,-.033],[.149,.551,-.091],[.124,.448,-.154],[.12,.131,-.164]]
   const pts=cut.map(([x,y,z])=>[s*x*width,y,z])
   band(p,finish(0x34362b),pts,.064)
   band(p,finish(0x52503b),pts,.046,.009)
   for(let d of [-1,1])band(p,finish(0x726f55),pts.map(([x,y,z])=>[x+d*.018,y,z]),.0027,.011)
   const buckle=group(p,s*.143*width,.393,.183);buckle.rotation.set(.03,.315*s,-.155*s)
   for(let j of [-1,1]){
    box(buckle,steel,j*.031,0,0,.006,.046,.008)
    box(buckle,steel,0,.017*j,0,.057,.006,.009)
   }
   box(buckle,0x272b23,0,.003,0,.056,.024,.01)
   pocket(p,s*.091*width,.196,.171,.092,.156,.28*s)
   pocket(p,s*.177*width,.201,.104,.094,.147,.841*s)
   for(let j=0;j<4;j++)box(p,0x242719,s*(.112+j*.004),.267+.017*j,.174+.001*j,.042,.006,.009,0,s*.101,-.14*s)
  }
  if(heavy||name==='Mac'){
   for(let j=0;j<20;j++){
    const t=j/19,x=.164-t*.33,y=.517-t*.29,z=.157+.07*sin(PI*t)
    let g=group(p,x,y,z);g.rotation.z=.73;g.rotation.y=.72*(.5-t)
    cyl(g,0x9f8249,0,0,0,.0095,.01,.069,7)
    cyl(g,0xb8854a,0,.043,0,.001,.008,.018,7)
    cyl(g,0x38392c,0,-.005,0,.011,.011,.026,7)
   }
  }
 }
 if(!foe&&!civil&&(late||name==='Dutch'||name==='Dillon'||name==='Billy')){
  for(let s of [-1,1]){
   rope(p,0x8f886f,[V(.082*s,.613,.012),V(.085*s,.572,.114),V(.051*s,.471,.199),V(.012*s,.394,.214)],.0025,4)
   let g=group(p,.011*s,.38,.219);g.rotation.z=s*.28
   box(g,0x8b8471,0,0,0,.028,.048,.004)
   for(let j=0;j<3;j++)box(g,0x696452,.003,.004-.005*j,.002,.014,.001,.001)
  }
 }
 stitch(p)
}
function limbs(body,root,k){
 let arms=[],lower=[],legs=[],knees=[],grips=[]
 const {muscle,skin,cloth,clothLegs,female,late,foe,civil}=k
 for(let s of [-1,1]){
  let leg=group(root,s*(female?.089:.106),.916,0)
  let upper=group(leg)
  trim(upper,clothLegs,[[-.471,.032,.02,.031],[-.448,.089,.092,.039],[-.418,.098,.102,.053],[-.375,.104,.096,.053],[-.323,.104,.11,.033],[-.234,.11,.119,.024],[-.162,.122,.132,.018],[-.066,.119,.137,.008],[-.023,.105,.115],[.027,.087,.069]])
  if(!civil)pocket(upper,.1*s,-.241,.019,.149,.167,s*1.35,0x495039)
  stitch(upper)
  let knee=group(leg,0,-.431,.042),shin=group(knee)
  trim(shin,clothLegs,[[-.317,.075,.069,-.032],[-.275,.09,.082,-.034],[-.249,.094,.089,-.031],[-.221,.085,.091,-.026],[-.15,.092,.1,-.023],[-.1,.1,.094,-.021],[-.06,.089,.097],[-.03,.096,.102],[.02,.092,.093],[.062,.068,.076],[.081,0,0]])
  trim(shin,finish(leather),[[-.47,.067,.138,.028,0,.65],[-.411,.083,.161,.031,0,.67],[-.378,.076,.127,.005],[-.343,.077,.09,-.032],[-.29,.084,.092,-.039],[-.242,.088,.093,-.031]])
  form(shin,black,[[-.486,.077,.156,.027,0,.582],[-.458,.086,.169,.027,0,.643],[-.446,.078,.164,.027,0,.623]],null,14)
  for(let j=0;j<6;j++)stick(shin,0x555242,V(-.031,-.266-j*.024,.058+j*.006),V(.03,-.28-j*.024,.061+j*.009),.0038)
  stitch(shin);leg.rotation.z=s*.058
  if(female)leg.scale.set(.86,1,.877)
  legs.push(leg);knees.push(knee)
  let up=group(body,s*(female?.179:muscle?.233:.213),.471,0),lo=group(body),hand=group(body)
  let bulge=muscle?1.127:female?.781:1
  let armSkin=trim(up,skin,[[-.349,0,0],[-.33,.047,.053],[-.306,.06,.064],[-.272,.065,.067],[-.221,.074,.079],[-.169,.08,.086,.005],[-.127,.081,.084],[-.093,.077,.082],[-.034,.09,.093],[.018,.095,.101],[.054,.072,.084,0,-s*.011],[.079,.042,.053,0,-s*.023],[.095,.004,.01,0,-s*.028]],18)
  if(!late&&!['Blain','Billy'].includes(k.name)){
   armSkin.scale.set(.91,.84,.898);armSkin.position.y=-.049
   const len=k.name==='Dutch'&&!k.cabin?.122:k.civil?.162:.191
   trim(up,cloth,[[-len,.09,.102],[-len+.013,.095,.104],[-len+.018,.092,.101],[-.081,.096,.109],[-.038,.098,.112],[.009,.093,.116],[.059,.071,.088,0,-s*.013],[.09,.038,.047,0,-s*.024],[.096,.008,.009,0,-s*.037]])
   belt(up,finish(plain),-len+.011,.094,.104,.009)
  }
  trim(lo,skin,[[-.317,.037,.039],[-.25,.04,.047],[-.207,.045,.053],[-.146,.056,.064],[-.102,.066,.073],[-.071,.068,.07],[-.036,.065,.064],[.003,.056,.059],[.037,.049,.042],[.056,.02,.02]],16)
  let glove=!civil&&!late&&k.name!=='Dillon'&&!k.cabin
  if(s===1&&!civil&&!late){
   belt(lo,leather,-.224,.053,.057,.048)
   stick(lo,steel,V(.047*s,-.222,0),V(.059*s,-.222,0),.029,.029,12)
   stick(lo,black,V(.05*s,-.222,0),V(.061*s,-.222,0),.024,.024,12)
  }
  ell(hand,glove?leather:skin,0,0,0,.047,.059,.057)
  for(let j=0;j<4;j++){
   ell(hand,glove?leather:skin,-.014*s,.033-.021*j,.035,.038,.014,.025,9)
   ell(hand,skin,-.039*s,.033-.021*j,.027,.018,.013,.022,8)
  }
  ell(hand,skin,-.026*s,.046,.012,.02,.019,.046,9)
  for(let g of [up,lo,hand]){stitch(g);g.scale.x=g.scale.z=bulge}
  arms.push(up);lower.push(lo);grips.push(hand)
 }
 return {arms,lower,legs,knees,grips}
}
function loadout(p,type,longGun,heavy){
 const held=group(p)
 let tension
 if(type==='rifle'){
  longGun(held,false,heavy)
  if(!heavy){
   for(let j=0;j<14;j++)stick(held,black,V(0,0,.174+j*.02),V(0,0,.182+j*.02),.056-.001*j)
   rope(held,0x4c4830,[V(0,-.053,-.329),V(-.016,-.257,-.1),V(-.019,-.265,.175),V(0,-.056,.441)],.009)
  }else{
   box(held,0x222825,0,.099,-.012,.041,.127,.081)
   box(held,0x282a26,0,.144,.122,.048,.051,.289)
   rope(held,web,[V(.06,-.02,.082),V(.231,-.16,-.173),V(.242,-.006,-.432)],.04,6)
  }
 }else if(type==='launcher'){
  tube(held)
 }else if(type==='bow'){
  let arch=[]
  for(let j=-9;j<=9;j++){let p=j/9;arch.push(V(0,.743*p,-.246*p*p+.044*cos(2*p)))}
  rope(held,0x69482e,arch,.022,8)
  for(let j=-9;j<10;j++)cyl(held,j%2?0x99815d:0x604927,0,j*.013,.042,.027,.027,.012)
  tension=()=>{const line=bowLine(held,arch[0],arch.at(-1)),arrow=group(held)
   stick(arrow,0xa48058,V(.022,.045,-.262),V(.022,.045,.589),.008)
   stick(arrow,0x86806e,V(.022,.045,.574),V(.022,.045,.694),.022,.001)
   held.userData.draw=(k,empty)=>{arrow.position.z=-.226*k;arrow.visible=!empty;line(V(.022,.045,-.262-.226*k))}
  }
 }else if(type==='spear'){
  stick(held,0x805235,V(0,0,-.941),V(0,0,.97),.027,.019)
  stick(held,0xaaa28b,V(0,0,.958),V(0,0,1.273),.044,.001)
  for(let j=0;j<7;j++)stick(held,web,V(0,0,.921-j*.014),V(0,0,.935-j*.014),.032)
 }else if(type==='blade'){
  stick(held,leather,V(0,-.06,0),V(0,.097,0),.023)
  box(held,0x79776e,0,.09,0,.147,.023,.04)
  form(held,0xadafa5,[[.091,.039,.006],[.465,.059,.006,0,.019],[.548,.046,.004,0,.041],[.615,.003,.002,0,.072]],null,8)
 }
 stitch(held);tension?.()
 return held
}
const down=V(0,-1,0)
function reach(k,i,wrist,lean){
 const up=k.arms[i],lo=k.lower[i],hand=k.grips[i],s=i?1:-1
 let dir=wrist.clone().sub(up.position),d=dir.length(),half=min(.309,d/2)
 dir.normalize()
 let bend=V(.64*s,-1,lean).addScaledVector(dir,-dir.dot(V(.64*s,-1,lean))).normalize()
 let elbow=up.position.clone().lerp(wrist,.5).addScaledVector(bend,Math.sqrt(max(.001,.315**2-half*half)))
 const a=elbow.clone().sub(up.position),b=wrist.clone().sub(elbow)
 up.scale.y=a.length()/.316;lo.scale.y=b.length()/.294
 up.quaternion.setFromUnitVectors(down,a.normalize());lo.quaternion.setFromUnitVectors(down,b.normalize())
 lo.position.copy(elbow);hand.position.copy(wrist)
 hand.rotation.set(.103,.195*s,.06*s)
}
export function outfit(name,foe,longGun,opt={}){
 const zone=opt.zone||'',cabin=!!opt.seat,female=name==='Anna',civil=female||name==='Captive'||name==='Pilot'
 const team=!civil&&!foe&&name!=='General',dark=name==='Mac'||name==='Dillon'
 const muscle=['Dutch','Blain','Billy','Mac','Dillon'].includes(name)
 const late=name==='Dutch'&&['falls','build','bow','duel','blast','pickup','home'].includes(zone)||name==='Billy'&&zone==='bridge'
 const mud=late&&['build','bow'].includes(zone),heavy=name==='Blain'||name==='Mac'&&zone==='volley'
 const armed=opt.weapon??(name==='Billy'&&zone==='bridge'?'blade':civil||cabin||late||name==='General'?'none':'rifle')
 const pack=team&&!late&&!cabin&&!['boar','net','pursuit','break','wounded','ridge','bridge','run'].includes(zone)
 let flesh=dark?name==='Mac'?0x613923:0x663621:female?0xb37c55:foe?0x996043:late?0x895338:0x9a6245
 let camo=['Billy','Poncho','Hawkins'].includes(name)
 let shirt=({Mac:0x464936,Billy:0x777449,Dillon:0x676246,Dutch:0x745b3f,Blain:0x292e2a,Anna:0xb3a789,Poncho:0x847a56,Hawkins:0x706f4a,General:0x5c6047})[name]||0x765637
 const cloth=finish(shirt,camo?2:1),clothLegs=finish(civil?0x705d46:foe?0x494536:0x726b48,team?2:1)
 const skin=finish(flesh,mud?4:3)
 const root=group(),body=group(root,0,.916,0),head=group(body,0,.755,.029)
 const k={name,body,head,zone,foe,female,civil,team,cabin,cloth,clothLegs,muscle,skin,late,mud,pack,heavy,weapon:armed,items:{},field:true}
 root.userData=k
 root.scale.setScalar(female?.88:name==='Blain'?1.048:muscle?1.017:name==='Hawkins'?.96:.984)
 tunic(body,k)
 Object.assign(k,limbs(body,root,k))
 k.fit=foe?null:fittedHead(head,name,mud?'mud':team&&!cabin&&!late?'patrol':late?'ash':'')
 head.scale.setScalar(female?.97:.949)
 if(!k.fit){
  const a=group(head);faceMesh(a,flesh,name)
  ell(a,0x241b17,0,.073,-.022,.131,.109,.141,18)
  for(let s of [-1,1]){
   ell(a,0x291b18,.049*s,.013,.136,.018,.009,.006)
   ell(a,0x473327,.052*s,.033,.136,.039,.009,.007).rotation.z=s*.076
   ell(a,flesh,.118*s,-.011,-.003,.023,.037,.02)
  }
  if(name==='Pilot'){
   ell(a,0x444b3d,0,.079,-.015,.157,.145,.179,24)
   ell(a,0x141a1c,0,.035,.113,.139,.073,.085,28)
   for(let side of [-1,1]){
    ell(a,0x3e443d,side*.122,-.012,0,.041,.081,.082)
    stick(a,0x27291d,V(side*.105,-.041,.014),V(side*.068,-.118,.078),.014)
   }
   stick(a,0x161a1c,V(.137,-.052,.013),V(.063,-.083,.201),.005)
   ell(a,0x242124,.05,-.08,.203,.031,.016,.018)
   ell(a,0x30231c,0,-.064,.149,.047,.009,.008)
   const lip=ell(head,0x301813,0,-.084,.156,.044,.004,.008)
   k.fit=jaw=>{lip.scale.y=.004+.013*jaw;lip.position.y=-.084-jaw*.007}
  }else ell(a,0x562f26,0,-.084,.152,.041,.005,.005)
  stitch(a)
 }
 k.hat=hat(head,name,foe,zone)
 k.equip=type=>{
  if(k.held)k.held.visible=false
  k.weapon=type==='binos'?'rifle':type
  k.held=null
  if(['bow','spear','rifle','blade','launcher'].includes(k.weapon)){
   k.held=k.items[k.weapon]??=loadout(body,k.weapon,longGun,heavy)
   k.held.visible=true
  }
 }
 k.equip(armed)
 fieldPose(root,0,0)
 return root
}
export function fieldPose(root,time,amount=0,opt={}){
 let k=root.userData,{body,held,head,legs,knees,fit,cabin,weapon,heavy,foe}=k
 const t=opt.time??time*.134,step=sin(time)*amount,seat=cabin||opt.seat,duck=opt.crouch||0,effort=opt.running||0,tilt=opt.pitch||0,hit=opt.shot||0
 body.position.y=seat?.568:.916+.037*abs(step)-.347*duck+.004*sin(t*2.59)
 body.rotation.set((seat?.062:0)+.17*duck+.16*effort+.008*sin(t*2.254),.085*step+.014*cos(t*1.329),.021*step)
 head.rotation.x=-tilt*.63+.023*sin(t*2.336)+.018*(opt.jaw||0)
 head.rotation.y=.057*sin(t*1.372);head.rotation.z=.025*cos(t*.93)
 if(fit)fit(opt.jaw||0,t)
 if(held){
  if(weapon==='rifle'){
   let aim=opt.aim??(foe?.67:0),incline=heavy?.05:.33-.31*aim-.57*tilt
   held.position.set((heavy?-.094:-.079)-.042*aim,heavy?.221:.267+.171*aim-.021*effort+.011*hit,.354-.029*hit)
   held.rotation.set(incline,.632*(1-aim)-.051*aim+.055*step,-.13-.21*(1-aim))
  }else if(weapon==='bow'){
   held.position.set(.159,.381+.056*(opt.charge||0),.504);held.rotation.set(-tilt+.12,-.133,-.256)
   held.userData.draw(opt.charge||0,opt.shotCD>.26)
  }else if(weapon==='launcher'){
   held.position.set(-.178,.606,.148);held.rotation.set(-tilt,.061,-.124)
  }else if(weapon==='spear'){
   held.position.set(-.29,.317+.228*(opt.charge||0),.261);held.rotation.set(-.256-tilt,.18,0)
  }else if(weapon==='blade'){
   held.position.set(-.257,.191+.092*sin(t*1.79),.335);held.rotation.set(.37,.041,.479-.35*sin(t*1.789))
  }
  held.updateMatrix()
 }
 for(let i=0;i<2;i++){
  let s=i?1:-1,l=legs[i],knee=knees[i],flex=max(0,s*cos(time))*amount
  l.position.y=body.position.y-.005
  l.rotation.x=seat?-1.464:s*step*.447-.193*flex-.982*duck
  l.rotation.z=s*(seat?.16:.049+.137*duck)
  knee.rotation.x=seat?1.35:flex*.703+1.827*duck
  let target=V(s*(k.female?.217:.269),-.112-.021*amount,.047-.276*s*step)
  if(seat)target.set(s*.154,.124,.353+.023*sin(t*1.45))
  else if(weapon==='rifle')target.set(0,heavy?.125:i?-.044:-.087,i?.279:-.056).applyMatrix4(held.matrix)
  else if(weapon==='bow')target.set(i?0:.021,i?.001:.047,i?.034:-.268-.226*(opt.charge||0)).applyMatrix4(held.matrix)
  else if(weapon==='launcher')target.set(i?.056:-.048,i?-.061:.046,i?.287:.013).applyMatrix4(held.matrix)
  else if((weapon==='spear'||weapon==='blade')&&!i)target.set(0,0,0).applyMatrix4(held.matrix)
  else if(weapon==='fists'){
   let f=opt.side===i?sin(PI*clamp((opt.shotCD||0)/.46)):0
   target.set(s*(.143-f*.078),.449+.079*f+.031*sin(t*2.639+i),.294+.313*f)
  }else if(opt.climb)target.set(.103*s,.663+.279*sin(t*4.3)*s,.24)
  else if(opt.carry&&i===0)target.set(-.662,.508,-.061)
  if(opt.stone)target.copy(opt.stone).add(V(.147*s,-.031,-.019))
  if(opt.rest)target.set(s*.269,-.087,.096+.044*sin(t+i))
  if(opt.clasp&&i===0)target.lerp(V(-.061,.541,.597),opt.clasp)
  if(opt.signal&&i===1)target.set(.424,.724,.144)
  if(opt.wrist===i)target.copy(opt.hand)
  reach(k,i,target,weapon==='rifle'?-.444:-.832)
 }
}
