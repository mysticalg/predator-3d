import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs} from './geom.js'
const rubber=0x171a1a,alloy=0x444d4d,olive=0x3c473e,black=0x111619,strap=0x594f37,dark=0x262e2b
const sq=(a,c)=>Math.sign(a)*Math.pow(abs(a),c)
function lattice(p,m,n,h,sample){
 const pos=[],uv=[],tri=[]
 for(let i=0;i<=h;i++)for(let j=0;j<=n;j++){
  const u=j/n,v=i/h,pt=sample(u,v,i,j)
  pos.push(...pt.toArray());uv.push(u,v)
  let a=i*(n+1)+j
  if(j<n&&i<h)tri.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(tri);geo.computeVertexNormals()
 return mesh(p,geo,m)
}
// Each section uses local longitudinal station, half beam, keel and crown.
function shell(p,m,stations,ex=.66,count=36){
 return lattice(p,m,count,stations.length-1,(u,v,i)=>{
  const [z,w,b,t,e=ex]=stations[i],theta=u*TAU
  return V(w*sq(cos(theta),e),(b+t)/2+(t-b)/2*sq(sin(theta),e),z)
 })
}
function bars(p,m,fn,r,n=8){
 return rope(p,m,Array.from({length:n+1},(_,i)=>fn(i/n)),r,8)
}
function torus(g,m,x,y,z,big,small,rx=0,ry=0,n=32){
 const k=mesh(g,geo('rim'+[big,small,n],()=>new T.TorusGeometry(big,small,9,n)),m,x,y,z)
 k.rotation.set(rx,ry,0);return k
}
const pane=()=>mat(0x4b6269,{metalness:.23,roughness:.11,transparent:true,opacity:.33,side:T.DoubleSide,depthWrite:false})
function contact(g,w,h,y){
 const mat0=flat(0x090a08,{map:g.lightMap,transparent:true,opacity:.64,depthWrite:false})
 let shade=mesh(g.parent,geo('shade',()=>new T.PlaneGeometry(1,1)),mat0,0,y,0)
 shade.scale.set(w,h,1);shade.rotation.x=-PI/2;return shade
}
export function airframe(w,x,y,z,heading,crash=false){
 const g=group(w.scene,x,y,z)
 g.rotation.y=heading
 if(crash){g.rotation.z=-.56;g.rotation.x=.35}
 const body=mat(crash?0x38392d:0x37483e,{metalness:.31,roughness:.658,side:T.DoubleSide})
 const trim=mat(0x262e2b,{roughness:.55,metalness:.39,side:T.DoubleSide}),glass=pane(),lightglass=pane();lightglass.opacity=.48
 const metal=0x555d55,seat=0x52543c,blackout=0x1e2724
 shell(g,body,[[-3.486,.397,1.391,2.25],[-3.176,.631,1.094,2.31],[-2.47,.913,.808,2.353],[-1.741,1.068,.555,2.37],[-1.052,1.126,.527,2.39,.447]])
 box(g,blackout,0,1.435,-1.077,2.178,1.697,.079)
 // Compression frame and open cabin. There is line of sight through both doorways.
 shell(g,body,[[-1.721,1.042,.56,.719],[-1.046,1.124,.519,.694],[1.297,1.117,.524,.689],[2.141,1.034,.58,.761]],.45,22)
 shell(g,body,[[-1.602,1.094,2.239,2.384],[-1.114,1.147,2.229,2.417],[1.064,1.143,2.216,2.439],[2.109,.986,2.226,2.39]],.45,26)
 box(g,dark,0,.697,.038,2.176,.042,2.212)
 box(g,alloy,0,2.203,.034,2.147,.046,2.14)
 for(let j=0;j<10;j++)box(g,blackout,-.923+j*.205,.722,0,.047,.022,2.0)
 for(let j=0;j<5;j++)box(g,trim,0,2.162,-.863+j*.436,2.193,.043,.062)
 shell(g,body,[[1.061,1.115,.523,1.388,.419],[1.992,1.099,.561,1.373,.483],[2.567,.974,.633,1.346],[2.916,.816,.729,1.357],[3.267,.556,.894,1.412],[3.386,.16,1.07,1.419],[3.396,0,1.192,1.201]],.737)
 // Twin curved front windows and the angled greenhouse overhead.
 const front=(s,u,v)=>{
  const a=u*PI/2
  let width=mix(1.076,.952,v),depth=mix(1.313,.626,v)
  return V(s*width*sin(a),1.34+v*.965+.077*cos(a)*(1-v),2.034+depth*cos(a)+.063*sin(v*PI))
 }
 for(let s of [-1,1]){
  lattice(g,lightglass,12,8,(u,v)=>front(s,u,v))
  for(let k of [0,1]){
   bars(g,body,u=>front(s,u,k),k?.053:.036)
   bars(g,trim,v=>front(s,k,v),k?.061:.038)
  }
  const side=(u,v)=>V(s*(mix(1.022,1.103,1-v)-.038*u+.027*sin(u*PI)),1.36+.912*v,1.092+u*.941)
  lattice(g,glass,5,3,side)
  for(let k of [0,1]){
   bars(g,body,u=>side(u,k),.039,3);bars(g,body,v=>side(k,v),.046,3)
  }
  bars(g,trim,v=>side(.416,v),.019,3)
  const roof=(u,v)=>V(s*(.045+u*.912),2.287+.117*(1-u*u)+.07*sin(v*PI),1.297+v*(1.332-.52*u*u))
  lattice(g,lightglass,8,4,roof)
  for(let k of [0,1]){bars(g,body,u=>roof(u,k),.034);bars(g,body,v=>roof(k,v),.034)}
  let wiper=front(s,.288,.1);wiper.z+=.027
  let tip=front(s,.58,.768);tip.z+=.043
  stick(g,black,wiper,tip,.013)
  bars(g,black,v=>front(s,.517+.098*v,.436+.481*v).add(V(.018*s,0,.034)),.013,5)
  for(let k of [-1,1]){
   box(g,body,s*1.082,1.417,k*1.078,.13,1.654,.147)
   box(g,metal,s*1.149,1.411,k*1.094,.034,1.662,.051)
   for(let j=0;j<8;j++)ell(g,alloy,s*1.176,.761+j*.186,k*1.079,.011,.013,.013,8)
  }
  // Slid rearward doors, frames, latches, tracks and inset panel.
  box(g,body,s*1.153,.979,-1.858,.085,.757,1.577)
  box(g,body,s*1.153,2.187,-1.858,.085,.209,1.577)
  for(let k of [-1,0,1])box(g,body,s*1.153,1.737,-1.865+k*.719,.086,.825,.113)
  box(g,glass,s*1.164,1.728,-1.859,.028,.791,1.369)
  for(let h of [.627,2.254])box(g,trim,1.147*s,h,-.819,.081,.052,3.878)
  for(let j=0;j<4;j++)box(g,trim,1.201*s,.787+j*.071,-1.981,.025,.031,.973)
  for(let z of [-1.278,1.318]){
   box(g,black,s*1.135,1.211,z,.057,.047,.163)
   stick(g,metal,V(s*1.225,1.215,z-.078),V(s*1.225,1.215,z+.078),.015)
  }
  // Crew bench and cockpit seat with two belt straps.
  box(g,seat,s*.483,1.109,-.714,.882,.114,.512)
  box(g,seat,s*.483,1.443,-.997,.891,.586,.074,.083)
  for(let dx of [-.223,.223]){
   box(g,strap,s*.483+dx,1.46,-.941,.059,.61,.014,.083)
   stick(g,metal,V(s*.483+dx,.735,-.858),V(s*.483+dx,1.085,-.578),.023)
  }
  box(g,black,s*.535,1.028,1.518,.583,.176,.599)
  box(g,seat,s*.535,1.446,1.19,.587,.958,.149,-.134)
  box(g,strap,s*.535,1.882,1.156,.398,.256,.148,-.103)
  // Arched skid cross tubes, toe and step.
  for(let k of [-1,1]){
   bars(g,metal,u=>V(s*(.479+.836*sin(u*1.27)),.712-.59*(1-cos(u*PI/2)),1.29*k),.058,6)
   box(g,alloy,s*1.268,.113,1.29*k,.153,.101,.241)
  }
  bars(g,metal,u=>V(s*1.279,.103+.234*Math.pow(max(0,(u-.833)*6),2),-2.092+4.698*u),.072,14)
  stick(g,metal,V(1.166*s,.503,-.951),V(1.166*s,.503,.987),.042)
  for(let k of [-1,1])stick(g,alloy,V(s*1.165,.497,k*.871),V(s*1.104,.642,k*.871),.03)
  // Intake grilles and a single annular exhaust over the boom.
  box(g,black,s*.804,2.53,-.43,.037,.283,1.169)
  for(let j=0;j<12;j++)box(g,metal,s*.829,2.527,-.975+j*.102,.024,.274,.025,.15)
  let nav=s>0?0x5fffa9:0xfe3d21
  ell(g,flat(nav),s*1.172,2.306,.757,.037,.035,.065)
  if(!crash)glow(g,w.lightMap,nav,1.203*s,2.321,.742,.67,.61)
 }
 box(g,dark,0,1.357,2.396,1.652,.292,.311,-.233)
 box(g,black,0,1.512,2.398,1.721,.062,.426)
 for(let j=0;j<10;j++)stick(g,alloy,V(-.663+.143*j,1.415,2.203),V(-.663+.143*j,1.415,2.185),.049)
 shell(g,body,[[-2.355,.413,2.088,2.713],[-1.687,.651,2.115,2.914],[-.903,.821,2.126,2.972],[.294,.819,2.133,2.939],[.873,.681,2.27,2.834],[1.379,.508,2.309,2.442],[1.432,.08,2.281,2.326]],.743)
 stick(g,metal,V(0,2.446,-1.949),V(0,2.496,-2.698),.328,.27,26)
 torus(g,trim,0,2.491,-2.706,.264,.027)
 stick(g,black,V(0,2.49,-2.694),V(0,2.49,-2.713),.251,.251,22)
 // Tapered tail and swept vertical fin.
 shell(g,body,[[-8.927,.109,2.018,2.348],[-7.982,.152,1.993,2.439],[-4.938,.252,1.748,2.342],[-3.185,.424,1.437,2.267]],.829,20)
 for(let s of [-1,1]){
  stick(g,metal,V(.31*s,2.111,-3.119),V(.119*s,2.243,-8.488),.014)
  box(g,body,s*.791,2.158,-7.068,1.556,.103,.554,.045,.083*s,-.072*s)
  box(g,trim,s*1.52,2.211,-7.114,.08,.122,.604)
  stick(g,black,V(.16*s,2.283,-6.118),V(.163*s,1.913,-6.177),.023)
 }
 const sail=new T.Shape()
 sail.moveTo(-7.972,2.208);sail.lineTo(-8.726,3.972);sail.lineTo(-9.238,4.069);sail.lineTo(-8.912,2.099);sail.lineTo(-8.684,1.738);sail.lineTo(-8.294,1.757);sail.closePath()
 mesh(g,new T.ExtrudeGeometry(sail,{depth:.144,bevelSegments:2,bevelThickness:.027,bevelSize:.044}),body,.072).rotation.y=-PI/2
 stick(g,alloy,V(0,1.797,-8.647),V(0,1.113,-9.215),.027)
 ell(g,flat(0xf73528),0,4.096,-9.029,.051,.063,.063)
 // Transmission, pitch links, balance bar and rotor pair.
 cyl(g,trim,0,2.978,0,.362,.435,.164,24)
 cyl(g,metal,0,3.171,0,.079,.097,.513,16)
 cyl(g,black,0,3.204,0,.264,.249,.071,20)
 const rotor=group(g,0,3.422,0),tail=group(g,.203,3.864,-8.919)
 for(let s of [-1,1]){
  box(rotor,black,s*3.832,0,0,6.629,.05,.371)
  box(rotor,0xb59d6e,s*7.144,0,0,.185,.057,.368)
  box(rotor,alloy,s*.332,0,0,.643,.112,.227)
  stick(rotor,metal,V(.135*s,-.28,.099),V(.569*s,0,.121),.029)
  stick(rotor,metal,V(0,.146,0),V(0,.146,s*1.427),.021)
  stick(rotor,trim,V(0,.147,1.194*s),V(0,.147,1.525*s),.056)
  box(tail,black,0,.597*s,0,.057,1.179,.153)
  box(tail,0xc4b589,0,1.125*s,0,.061,.114,.157)
 }
 stick(tail,metal,V(-.386,0,0),V(.113,0,0),.073)
 cyl(rotor,alloy,0,.058,0,.114,.137,.206)
 if(!crash)w.updates.push(t=>{rotor.rotation.y=t*30.071;tail.rotation.x=t*53.233})
 else rotor.rotation.y=.67
 rotor.removeFromParent();tail.removeFromParent();batch(rotor);batch(tail);batch(g);g.add(rotor,tail)
 const shadow=contact({lightMap:w.lightMap,parent:g},4.687,8.61,-.063)
 shadow.visible=!crash
 w.updates.push(()=>{shadow.visible=!crash&&g.position.y<.54})
 return g
}

function tire(p,x,y,z,angle,paint){
 let g=group(p,x,y,z);g.rotation.y=angle
 torus(g,rubber,0,0,0,.302,.103)
 stick(g,rubber,V(0,0,-.101),V(0,0,.101),.338,.338,32)
 stick(g,paint,V(0,0,-.12),V(0,0,.122),.221,.221,26)
 torus(g,alloy,0,0,.12,.196,.014)
 stick(g,dark,V(0,0,.123),V(0,0,.152),.118,.104,20)
 stick(g,paint,V(0,0,.148),V(0,0,.171),.067,.067,18)
 for(let j=0;j<6;j++){
  let k=j/6*TAU
  ell(g,rubber,.154*sin(k),.154*cos(k),.123,.028,.028,.009,8)
  ell(g,0x757467,.089*sin(k),.089*cos(k),.154,.012,.012,.012,8)
 }
 for(let j=0;j<30;j++){
  let a=TAU*j/30
  for(let s of [-1,1]){
   let b=a+s*.017
   box(g,rubber,.388*sin(b),.388*cos(b),s*.056,.053,.05,.124,0,0,-b).rotateY(s*.229)
  }
 }
}
let plateTexture
function stencil(p,s){
 if(!plateTexture){
  const c=document.createElement('canvas');c.width=512;c.height=113
  const ctx=c.getContext('2d');ctx.fillStyle='#d6d8c1';ctx.font='italic bold 92px Impact, Arial';ctx.textAlign='center';ctx.fillText('MT 2628',256,92,501)
  ctx.globalCompositeOperation='destination-out'
  const rand=seed(816)
  for(let j=0;j<1300;j++)ctx.fillRect(rand()*512,rand()*113,1+rand()*3,1+rand()*3)
  plateTexture=new T.CanvasTexture(c);plateTexture.colorSpace=T.SRGBColorSpace;plateTexture.anisotropy=4;plateTexture.userData.permanent=true
 }
 const label=mesh(p,geo('label',()=>new T.PlaneGeometry(.612,.131)),mat(0xb5bbaf,{map:plateTexture,alphaTest:.48}),s*.701,1.18,.907)
 label.rotation.y=s*PI/2
}
export function staffCar(w,x,z){
 const p=group(w.scene,x,w.floor(x,z),z)
 const metal=mat(0x384942,{roughness:.61,metalness:.32}),glass=pane(),paint=0x3c4941,cushion=0x43483b
 glass.opacity=.122
 box(p,rubber,0,.476,0,1.384,.152,3.1)
 box(p,metal,0,.602,-.168,1.649,.192,2.763)
 box(p,metal,0,.879,-1.469,1.744,.672,.131)
 box(p,metal,0,1.102,-1.527,1.513,.12,.057)
 box(p,metal,0,.963,.937,1.352,.66,1.181)
 box(p,metal,0,1.233,.956,1.398,.148,1.289)
 box(p,paint,0,1.309,.967,1.361,.029,1.231)
 // Raised metal grille with recessed rounded vertical slots.
 box(p,paint,0,.979,1.541,1.681,.705,.104)
 for(let j=-3;j<=3;j++){
  let x=j*.127
  box(p,black,x,.984,1.603,.081,.463,.033)
  for(let s of [-1,1])ell(p,black,x,.984+s*.227,1.606,.041,.049,.018,16)
  stick(p,alloy,V(x-.044,.769,1.619),V(x-.044,1.19,1.619),.006)
 }
 // Rear bench, instrument panel, transmission tunnel and hand brake.
 box(p,cushion,0,.941,-1.061,1.462,.155,.47)
 box(p,cushion,0,1.15,-1.341,1.431,.401,.12,.084)
 box(p,dark,0,.757,.011,.294,.248,.81)
 stick(p,rubber,V(0,.807,.243),V(-.043,1.154,.024),.014)
 ell(p,rubber,-.043,1.154,.024,.034,.034,.034)
 box(p,paint,0,1.119,.34,1.599,.441,.112)
 for(let i=-2;i<3;i++){
  let x=.127*i,rad=i===0?.079:.05
  stick(p,rubber,V(x,1.155,.293),V(x,1.155,.267),rad,rad,20)
  torus(p,alloy,x,1.155,.267,rad,.005)
  box(p,0xc4bbaa,x,1.162,.259,.004,rad*1.49,.005,0,0,i*.4)
 }
 for(let j=0;j<6;j++)ell(p,black,-.226+.091*j,1.019,.265,.017,.018,.023)
 box(p,dark,-.541,1.144,.269,.414,.155,.022)
 box(p,paint,-.541,1.144,.25,.385,.133,.02)
 box(p,alloy,-.541,1.169,.231,.098,.021,.017)
 stick(p,alloy,V(.406,1.112,.277),V(.406,1.387,.035),.031)
 let wheel=group(p,.406,1.387,.035);wheel.rotation.x=.667
 torus(wheel,rubber,0,0,0,.197,.015)
 for(let j=0;j<3;j++)stick(wheel,dark,V(),V(sin(j*TAU/3)*.196,cos(j*TAU/3)*.196,0),.013)
 ell(wheel,dark,0,0,-.016,.047,.047,.028)
 for(let s of [-1,1]){
  box(p,metal,s*.784,.749,-.141,.093,.193,1.202)
  box(p,metal,s*.795,.993,-1.015,.13,.423,.831)
  box(p,metal,s*.78,.923,.628,.137,.391,.46)
  for(let d of [-1,1]){
   tire(p,s*.819,.415,d*1.089,s*PI/2,paint)
   box(p,paint,s*.797,.904,d*1.123,.439,.071,.957)
   box(p,metal,s*.813,.769,d*.586,.369,.321,.056,.412*d)
   box(p,metal,s*.813,.866,d*1.608,.377,.126,.062,-.257*d)
  }
  stick(p,dark,V(s*.27,.412,-1.089),V(s*.811,.412,-1.089),.07)
  // Cushions, piping, mirrors and headlamp housings.
  box(p,cushion,s*.418,.922,-.162,.635,.147,.577)
  box(p,cushion,s*.418,1.217,-.461,.619,.576,.129,-.156)
  for(let k of [-1,1])stick(p,dark,V(s*.408+k*.226,.7,-.313),V(s*.408+k*.226,.871,-.242),.021)
  for(let j=0;j<4;j++)box(p,0x515647,s*.418,1.07+j*.106,-.369-j*.016,.554,.085,.024,-.156)
  for(let j=0;j<3;j++)box(p,alloy,s*.706,1.201,.47+j*.031,.019,.092,.012)
  stencil(p,s)
  stick(p,metal,V(.654*s,1.125,1.496),V(.654*s,1.125,1.646),.153,.153,22)
  torus(p,alloy,.654*s,1.125,1.644,.137,.018)
  ell(p,flat(0xffebbf),.654*s,1.125,1.648,.115,.115,.029,18)
  for(let j=-2;j<=2;j++)box(p,0xe5d6b2,s*.654+.035*j,1.125,1.68,.005,.167,.006)
  ell(p,flat(0xbb722f),s*.654,.85,1.624,.062,.062,.031)
  glow(p,w.lightMap,0xffcf8c,s*.654,1.125,1.707,.835,.461)
  box(p,dark,s*.659,.817,-1.566,.213,.153,.054)
  ell(p,flat(0xb93420),s*.659,.819,-1.597,.074,.052,.026)
  box(p,paint,s*.784,1.359,.347,.104,.108,.144)
  stick(p,metal,V(s*.764,1.342,.369),V(s*1.023,1.643,.291),.015)
  ell(p,metal,s*1.034,1.69,.277,.094,.11,.028,20)
  ell(p,0x607783,s*1.034,1.69,.264,.083,.096,.021,20)
  stick(p,metal,V(s*.823,.674,-.554),V(s*.823,.674,.472),.034)
  box(p,metal,s*.853,.596,-.046,.27,.07,1.047)
 }
 const win=group(p,0,1.33,.388);win.rotation.x=-.127
 for(let s of [-1,1]){
  box(win,metal,0,.346+s*.34,0,1.603,.072,.068)
  box(win,metal,.79*s,.354,0,.071,.688,.07)
  box(win,rubber,0,.353+s*.303,-.021,1.52,.025,.033)
  box(win,rubber,.746*s,.354,-.021,.026,.643,.034)
  stick(win,rubber,V(s*.119,.022,-.061),V(s*.507,.345,-.057),.01)
  stick(win,dark,V(s*.337,.224,-.067),V(s*.659,.521,-.063),.014)
 }
 box(win,glass,0,.353,0,1.476,.602,.013)
 box(p,metal,0,.536,1.699,2.009,.14,.127)
 box(p,metal,0,.529,-1.629,2.004,.143,.124)
 tire(p,-.232,1.071,-1.648,PI,paint)
 box(p,0x555841,.431,1.074,-1.639,.341,.567,.185)
 for(let j of [-1,1])box(p,dark,.431,1.074,-1.742,.522,.032,.027,0,0,j*.956)
 batch(p)
 contact({lightMap:w.lightMap,parent:p},2.987,4.67,.011)
 return p
}
