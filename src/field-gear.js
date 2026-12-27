import * as T from 'three'
import {V,group,box,ell,mat,stick,cyl,rope,mesh,PI,TAU,sin,cos,clamp,geo} from './geom.js'
import {form} from './tailoring.js'

export function tube(parent){
 const olive=0x52533b,fibre=0x444737,black=0x1d211c,brass=0x998762,hi=0x9c9d83
 const axis=(a,b,c=olive,r=.071,s=r)=>stick(parent,c,V(0,0,a),V(0,0,b),r,s,24)
 axis(-.429,.144);axis(.13,.65,fibre,.064)
 axis(-.432,-.418,black,.082);axis(.631,.653,black,.072);axis(.653,.669,black,.065)
 axis(.668,.671,0x080908,.047)
 axis(-.44,-.432,0x111410,.069)
 for(let z of [-.343,-.212,.092,.434,.451,.592])axis(z,z+.013,z===-.212?brass:black,z>.12?.07:.076)
 for(let j=0;j<7;j++)axis(.119+j*.011,.126+j*.011,j%2?olive:black,.068)
 box(parent,olive,0,.078,-.032,.101,.042,.51)
 box(parent,fibre,0,-.081,.17,.06,.048,.122)
 for(let s of [-1,1]){
  box(parent,black,s*.041,.105,-.071,.01,.041,.349)
  box(parent,olive,s*.027,.144,-.142,.009,.081,.015)
  box(parent,black,s*.022,.127,.517,.005,.104,.01)
  for(let j=0;j<4;j++)ell(parent,brass,s*.043,.11,-.194+j*.05,.006,.006,.006,8)
 }
 box(parent,black,0,.179,-.142,.063,.014,.018)
 box(parent,hi,0,.165,.517,.051,.004,.009)
 box(parent,hi,0,.142,.517,.004,.064,.012)
 box(parent,black,0,.117,-.059,.034,.027,.056)
 for(let j=0;j<8;j++)box(parent,j%2?brass:hi,.072,.018,-.121+j*.013,.004,.024-.006*(j%3),.005)
 rope(parent,0x2e3623,[V(.05,-.04,-.32),V(.126,-.218,-.085),V(.112,-.21,.27),V(.065,-.045,.435)],.012,6)
}
const up=V(0,1,0)
export function bowLine(p,left,right){
 let ends=[left,right].map(v=>({v,o:cyl(p,0xcbb380,0,0,0,.0019,.0019,1,6)}))
 return nock=>{
  for(let {v,o} of ends){
   let d=nock.clone().sub(v)
   o.position.lerpVectors(v,nock,.5);o.scale.y=d.length()
   o.quaternion.setFromUnitVectors(up,d.normalize())
  }
 }
}
// The rings run along the bent forearm. Each digit curls inwards at two joints.
export function brawler(root,side){
 const skin=mat(0x8b5338),shade=mat(0x71442f),lite=mat(0x925b40),mark=mat(0x573322)
 for(let m of [skin,shade,lite,mark])m.userData.fiber=3
 const g=group(root)
 g.rotation.set(-PI/2+.218,side*.139,side*.074)
 let fore=group(g)
 form(fore,skin,[[-.448,.084,.089,-.117,.124*side],[-.336,.081,.082,-.097,.091*side],[-.261,.073,.074,-.071,.068*side],[-.193,.063,.059,-.05,.045*side],[-.144,.051,.049,-.034,.033*side],[-.099,.048,.04,-.019,.022*side],[-.062,.047,.037,-.004,.011*side],[-.049,.047,.038,-.003,.007*side],[-.021,.051,.042,.004,.004*side],[.012,.058,.046,.007], [.046,.063,.046,.011,0,.85],[.07,.061,.037,.012,0,.85],[.082,.052,.016,.015]],(v,a)=>{v.z+=.0014*sin(5*a+v.y*9)},21)
 for(let i=0;i<4;i++){
  const x=side*(i-1.5)*.03,d=i===3?.013:i===2?.004:i===1?-.004:0,k=V(x,.067-d,.029-.003*i),b=V(x+.001*side,.101-d,-.013),m=V(x-.002*side,.091-d,-.037),e=V(x-.005*side,.066-d,-.04)
  const r=.0176-.0007*i
  ell(g,lite,...k.toArray(),r*1.08,r*1.241,r*1.133,14)
  stick(g,skin,k,b,r,r*.92,12);ell(g,lite,...b.toArray(),r*.94,r,r,12)
  stick(g,skin,b,m,r*.918,r*.86,12);ell(g,skin,...m.toArray(),r*.86,r*.88,r*.91,12)
  stick(g,shade,m,e,r*.881,r*.769,12);ell(g,skin,...e.toArray(),r*.781,r*.89,r*.81)
  const a=V(x*.511+side*.013,-.072,-.007+.033*cos(x*18)),q=V(x*.71,.001,.052-.012*i/4)
  rope(g,skin,[a,q,k],.0056,6)
 }
 let a=V(-.033*side,-.005,-.006),b=V(-.066*side,.032,-.012),m=V(-.062*side,.069,-.036),e=V(-.026*side,.071,-.056)
 stick(g,skin,a,b,.035,.027,13);ell(g,lite,...b.toArray(),.026,.028,.029)
 stick(g,skin,b,m,.027,.021,12);ell(g,skin,...m.toArray(),.022,.021,.023)
 stick(g,skin,m,e,.021,.015,12);ell(g,lite,...e.toArray(),.017,.015,.014)
 ell(g,0xab7c65,-.029*side,.082,-.059,.014,.005,.011)
 for(let j=0;j<3;j++){
  const y=-.084-.013*j
  rope(g,mark,[V(side*.044,y,.012),V(side*.029,y+.012,.022),V(side*.021,y+.012,.017)],.00093,4)
 }
 g.scale.setScalar(1.1)
 return g
}
