import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,hypot,max,min,abs,atan2} from './geom.js'
import {form} from './tailoring.js'
import {stitch} from './patrol.js'
const bone=0xdfc397,black=0x16191a,under=0x433528,groove=0x221911,tusk=0xf7dcaf
const smooth=t=>clamp(t)*clamp(t)*(3-2*clamp(t))
import {mandibles} from './predator-face.js'
function plating(p){
 const metal=mat(0x7e8784,{roughness:.447,metalness:.35,side:T.DoubleSide})
 const gunmetal=mat(0x525959,{roughness:.384,metalness:.312,side:T.DoubleSide})
 const shape=[[-.246,.011,.021,.242],[-.23,.075,.078,.232],[-.207,.097,.112,.226],[-.175,.128,.138,.215],[-.142,.139,.146,.213],[-.111,.149,.157,.207],[-.087,.151,.161,.197],[-.055,.157,.177,.173],[-.021,.17,.186,.14],[.007,.182,.184,.13],[.023,.192,.188,.126],[.046,.215,.222,.092],[.065,.227,.234,.094],[.091,.234,.241,.083],[.119,.238,.247,.071],[.159,.231,.246,.055],[.207,.202,.209,.041],[.244,.141,.152,.034],[.263,.067,.097,.03],[.269,.002,.004,.024]]
 form(p,metal,shape,(v,a,i)=>{
  let eye=Math.exp(-(((abs(v.x)-.087)/.055)**2+((v.y-.023)/.043)**2))
  if(v.z>0)v.z-=.041*eye
  if(i>10&&i<16)v.y+=.032*Math.pow(abs(sin(a)),1.6)
  if(i<9&&v.z>.09)v.z+=.023*max(0,1-abs(v.x)/.057)
 },48)
 const centre=group(p)
 for(let s of [-1,1]){
  const rim=group(centre,.088*s,.021,.297);rim.rotation.set(-.13,s*.38,.28*s)
  ell(rim,0x343d41,0,0,0,.091,.042,.029,22)
  ell(rim,0x10151b,0,-.001,.014,.083,.031,.023,22)
  for(let j=-4;j<=4;j++)box(rim,0x30343a,0,.0062*j,.038-.0013*j*j,.139-.005*j*j,.0012,.002)
  rope(centre,0x858d86,[V(s*.009,.034,.318),V(.078*s,.059,.314),V(.136*s,.073,.297),V(.191*s,.074,.226)],.015,9)
  rope(centre,0x454c4c,[V(.017*s,-.227,.31),V(.072*s,-.173,.354),V(.088*s,-.101,.35),V(.12*s,-.034,.297),V(.193*s,.01,.192)],.012,9)
  ell(centre,0x626b68,.127*s,-.989e-1,.262,.039,.111,.044,16).rotation.z=-s*.405
  for(let j=0;j<5;j++)box(centre,black,.035*s,-.113-.018*j,.383-.006*j-(j>2?.011:0),.047,.008,.008,.169,.386*s,.15*s)
  let plane=group(centre,.205*s,.062,.154)
  stick(plane,0x454a4b,V(-.019*s,0,0),V(.019*s,0,0),.065,.064,18)
  stick(plane,0x9ba39e,V(.018*s,0,0),V(.026*s,0,0),.052,.051,18)
  stick(plane,black,V(.025*s,0,0),V(.029*s,0,0),.041,.041,18)
  rope(centre,0x343a35,[V(s*.135,-.111,.223),V(.188*s,-.187,.122),V(.254*s,-.076,.012),V(.237*s,.031,.111)],.017,8)
 }
 for(let j=0;j<3;j++)box(centre,0x545957,0,.146+j*.013,.317-.008*j,.043,.004,.006,.22)
 stitch(centre)
 const mount=group(p,.182,.101,.252)
 stick(mount,gunmetal,V(0,0,-.085),V(0,0,.031),.054,.052,16)
 for(let i=0;i<3;i++){
  let x=.024*cos(i*TAU/3),y=.024*sin(i*TAU/3)
  ell(mount,black,x,y,.031,.014,.014,.009)
  ell(mount,flat(0xff2516),x,y,.039,.009,.009,.007)
 }
 return mount
}
export function hunterHead(parent,masked){
 const {jaws,head}=masked?{jaws:[],head:null}:mandibles(parent)
 const helmet=group(parent)
 const emitter=plating(helmet)
 if(!masked)helmet.position.z=.04
 return {jaws,face:head,helmet,emitter}
}
function gauntlet(body){
 let panel=group(body),g=group(panel)
 box(g,0x2a2c27,0,0,-.014,.282,.127,.042)
 box(g,0x665e51,0,.003,.005,.256,.113,.021)
 box(g,0x171314,0,0,.019,.233,.094,.014)
 for(let i of [-1,1]){
  box(g,0x867e70,0,i*.051,.02,.241,.006,.009)
  for(let j of [-1,1])ell(g,black,j*.122,i*.043,.021,.005,.005,.005,7)
 }
 for(let i=-4;i<=4;i++)box(g,0x1f201f,.133,i*.011,.015,.008,.005,.009)
 stitch(g)
 const lid=group(panel,0,.058,.02),cover=group(lid)
 box(cover,0x424542,0,-.05,0,.274,.112,.021)
 for(let i=-5;i<=5;i++)box(cover,i%2?0x313636:0x6b6a64,i*.021,-.049,.017,.011,.076,.012,.073,.043,-.05)
 stitch(cover)
 const glyphs=[]
 for(let j=0;j<4;j++){
  let p=group(panel,(j-1.5)*.055,0,.031),strokes=[],m=flat(0xff1527)
  for(let [x,y,w,a] of [[-.009,.033,.029,.052],[.01,.022,.026,-1.02],[-.009,.017,.022,.837],[0,.003,.037,.04],[-.016,-.011,.031,.977],[.011,-.016,.026,1.177],[.001,-.033,.033,-.123],[.003,-.008,.019,-.879]]){
   strokes.push(box(p,m,x,y,0,w,.005,.002,0,0,a))
  }
  glyphs.push(strokes)
 }
 return {panel,glyphs,lid}
}
export function hunterLimbs(body,alloy,plate,hide){
 const arms=[],elbows=[],claws=[],knives=[]
 for(let s of [-1,1]){
  const up=group(body,s*.336,.608,.01),lower=group(body),fingers=group(body)
  arms.push(up);elbows.push(lower);claws.push(fingers)
  form(up,hide,[[-.402,.027,.026],[-.386,.09,.091],[-.336,.097,.106],[-.24,.123,.138],[-.162,.132,.137],[-.067,.125,.121],[.023,.115,.109],[.086,.071,.065],[.092,.001,.001]],null,18)
  for(let j=0;j<3;j++){
   ell(up,j===1?alloy:plate,.017*s,-.045-j*.048,0,.169-j*.008,.092,.17-.007*j,16).rotation.z=.353*s
   cyl(up,0x302f27,0,-.251-j*.045,0,.127-j*.009,.128-j*.009,.012,12)
  }
  for(let d of [-1,1])for(let j=0;j<4;j++)stick(up,0x272825,V(.096*s,-.199,.08-.049*j),V(.11*s,-.316,.05*d),.005)
  stitch(up)
  form(lower,plate,[[-.39,.068,.071],[-.362,.092,.084],[-.312,.107,.104],[-.274,.111,.112],[-.213,.116,.119],[-.176,.121,.122],[-.111,.119,.117],[-.039,.11,.099],[.014,.09,.088],[.027,.047,.037]],null,20)
  for(let j=0;j<5;j++)cyl(lower,j%2?0x242723:0x72695d,0,-.061-j*.068,0,.126-.005*j,.127-.005*j,.016,18)
  box(lower,0x515750,s*.078,-.197,.066,.081,.302,.104)
  stitch(lower)
  ell(fingers,hide,0,0,0,.088,.108,.098)
  for(let j=0;j<4;j++){
   const x=s*(j*.035-.044)
   sickle(fingers,0x806344,[[x,-.023,.032,.029],[x,-.094,.074,.023],[x-.012*s,-.132,.105,.02],[x-.026*s,-.152,.081,.015]],7)
   stick(fingers,0x322c23,V(x-.026*s,-.15,.081),V(x-.051*s,-.156,.051),.018,.002)
  }
  stick(fingers,hide,V(-s*.064,.029,.014),V(-s*.11,-.046,.091),.042,.024)
  stitch(fingers)
  if(s<0){
   let blades=group(lower)
   for(let j of [-1,1]){
    let q=group(blades,-.053+.048*j,-.332,.112)
    form(q,alloy,[[-.472,.002,.001,.034],[-.381,.016,.004,.016],[-.334,.023,.006,.013],[-.321,.038,.008,.011],[-.257,.022,.009],[-.017,.025,.009],[.033,.025,.008]],null,7)
   }
   stitch(blades);knives.push(blades)
  }
 }
 return {arms,elbows,claws,knives,...gauntlet(body)}
}
const down=V(0,-1,0)
function arm(k,i,to){
 const s=i?1:-1,upper=k.arms[i],lower=k.elbows[i],hand=k.claws[i]
 const d=to.clone().sub(upper.position),l=d.length(),bend=V(.92*s,-1,-.51)
 d.normalize()
 let elbow=upper.position.clone().lerp(to,.5).addScaledVector(bend.addScaledVector(d,-d.dot(bend)).normalize(),Math.sqrt(max(.001,.397*.397-.25*l*l)))
 let a=elbow.clone().sub(upper.position),b=to.clone().sub(elbow)
 upper.scale.y=a.length()/.379;lower.scale.y=b.length()/.381
 upper.quaternion.setFromUnitVectors(down,a.normalize());lower.quaternion.setFromUnitVectors(down,b.normalize())
 lower.position.copy(elbow);hand.position.copy(to);hand.rotation.x=-.44
 if(i===1){
  k.panel.position.copy(elbow).lerp(to,.54);k.panel.position.z+=.094
  k.panel.rotation.z=atan2(b.y,b.x);k.panel.rotation.x=-.27
 }
}
export function moveHunter(root,info){
 const {t,tag,attack=0,since=0,crushed=false,progress=0,running=0,falling=0,shout=0}=info,k=root.userData
 const unmask=tag==='helmet',talk=tag==='face',last=crushed||tag==='question'||tag==='device'
 const lift=unmask?smooth((progress-.19)/.54):1
 const move=unmask?smooth(progress/.24):0
 if(k.cannon){
  k.cannon.visible=k.masked||unmask&&progress<.414
  const throwOff=unmask?smooth((progress-.076)*3.047):0
  k.cannon.rotation.z=1.265*throwOff
  k.cannon.position.set(-.349-.599*throwOff,.829-1.394*throwOff*throwOff,-.111-.336*throwOff)
 }
 const spread=last?.28+.042*sin(t*2.9)+.47*shout:talk?.39+.58*smooth(progress*2.6)*(.71+.29*sin(t*5)):tag==='duel'?.51+.35*attack:unmask?lift*.293:.12
 k.head.rotation.set((last?-.215:0)+.042*sin(t*2.4)-spread*.147,.067*sin(t*1.197),.048*cos(t*1.478))
 for(let {jaw,s,d} of k.jaws){
  jaw.rotation.y=s*spread*.589;jaw.rotation.x=-d*.355*spread;jaw.rotation.z=.19*d*s*spread
  jaw.position.x=s*(.139+spread*.017);jaw.position.y=(d>0?-.025:-.081)+d*spread*.018
 }
 if(!k.masked){
  k.helmet.visible=unmask||tag==='surface'
  let slide=unmask?smooth((progress-.686)/.305):0
  let a=unmask?lift:0
  k.helmet.position.set(.347*slide,.079*a-.614*slide,.052+.264*a-.089*slide)
  k.helmet.rotation.set(-a*.284+slide*.929,slide*.645,-.476*slide)
  k.face.visible=!k.helmet.visible||a>.063
 }
 for(let i=0;i<2;i++){
  let s=i?1:-1,stride=.172*sin(t*7)*s*running
  let hand=V(.413*s,-.016+stride*.34,.339+stride)
  if(!i&&attack)hand.lerp(V(-.194,.654,.682),smooth(attack))
  if(unmask){
   let mask=k.helmet.position
   let hold=V(.203*s+mask.x*.61,.829+mask.y,.234+mask.z)
   hand.lerp(hold,move*(i===0?1-smooth((progress-.621)/.213):1))
  }
  if(last){
   if(i)hand.set(.047,.331,.379)
   else hand.set(-.582,.32,.071).lerp(V(.229,.431,.526),tag==='device'?1-smooth(progress*2):.036)
  }
  arm(k,i,hand)
  if(unmask)k.claws[i].rotation.x=-.431-1.65*move
 }
 if(last){k.panel.position.set(.286,.376,.58);k.panel.rotation.set(.134,0,.031)}
 for(let blade of k.knives)blade.visible=!(last||unmask||talk)
 k.panel.visible=last||k.masked
 k.lid.rotation.x=tag==='device'?-2.982*smooth(since*2.78):0
 const sym=[0x69,0xd6,0x9e,0x5a,0x2b,0x35,0xd4,0x39,0xcd,0x4e,0xb1,0x7a]
 for(let j=0;j<4;j++){
  let word=sym[(j*3+Math.floor(since*(j===3?5.66:1.72)))%sym.length]
  k.glyphs[j].forEach((q,i)=>q.visible=tag==='device'&&!!(word&(1<<i)))
 }
}

function sickle(p,m,rows,n=10){
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  stick(p,m,V(...a),V(...b),a[3],b[3],n)
  if(i>1)ell(p,m,...a.slice(0,3),a[3],a[3],a[3],n)
 }
}
