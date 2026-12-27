import * as T from 'three'
import {V,group,mat,flat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,max,min,abs} from './geom.js'
const paint=0x405854,edge=0x344744,brown=0x5c402e,iron=0x2c3535,canvas=0x72614a,beige=0xbba787
function chair(g,x,z,heading){
 const p=group(g,x,.618,z)
 p.rotation.y=heading
 for(let s of [-1,1]){
  stick(p,brown,V(s*.244,0,.252),V(s*.225,.484,.198),.022,.026)
  stick(p,brown,V(s*.229,0,-.203),V(s*.223,.991,-.316),.023,.028)
  stick(p,brown,V(s*.231,.165,.23),V(s*.227,.165,-.221),.015)
  box(p,brown,s*.213,.426,0,.042,.066,.537)
 }
 for(let j=0;j<6;j++)box(p,0x684a36,0,.474,-.219+j*.086,.492,.037,.081)
 for(let j=0;j<4;j++)box(p,0x6e503a,0,.61+j*.11,-.27-j*.014,.457,.084,.027,-.127)
 box(p,brown,0,.161,-.004,.465,.036,.048)
}
export function fittings(w){
 const p=w.staticG,r=seed(404)
 // Louvred panels slide clear of the entrance as the player passes.
 const doors=[]
 for(let s of [-1,1]){
  const f=group(w.scene,3.691+s*1.32,0,-39.208)
  for(let k of [-1,1])box(f,edge,1.229*k,2.372,0,.098,3.52,.076)
  box(f,paint,0,1.122,0,2.543,1.04,.08)
  for(let k=0;k<35;k++)box(f,k%3===0?0x6c5945:0x695642,0,1.655+k*.054,0,2.42,.033,.115,.313)
  for(let x of [-.983,.967])box(f,0x3a3329,x,2.56,-.061,.025,1.883,.02)
  for(let y of [.76,1.59,3.535,4.055])box(f,edge,0,y,-.02,2.55,.1,.124)
  box(f,paint,0,3.794,0,2.539,.447,.084)
  for(let k of [-1,1])stick(f,0x9d8a62,V(-s*1.13,1.477,k*.085),V(-s*1.13,1.667,k*.085),.019)
  batch(f)
  f.traverse(n=>n.castShadow=false)
  doors.push([s,f])
 }
 w.shutters=(z,stage)=>{
  let u=stage<6?1:clamp((z+43.19)/2.783)
  u=u*u*(3-2*u)
  for(let [s,f] of doors)f.position.x=3.691+s*(1.276+u*2.749)
 }
 // The green partition gives the dolly view into the adjoining room its two edges.
 for(let z of [-42.118,-47.723]){
  cyl(p,paint,7.29,2.342,z,.122,.138,3.476,22)
  for(let y of [.727,3.391,3.51])cyl(p,edge,7.29,y,z,.148,.15,.092,18)
 }
 box(p,edge,7.29,3.573,-44.91,.36,.155,5.514)
 box(p,0x556662,6.5,2.491,-52.90,16.9,3.611,.057)
 for(let x=-1.86;x<15;x+=2.23)box(p,paint,x,2.46,-52.76,.106,3.701,.112)
 for(let y of [.769,1.53,3.922])box(p,edge,6.51,y,-52.786,16.985,.098,.073)
 for(let s of [-1,1]){
  let x=6.5+s*8.42
  for(let y of [1.564,3.251])box(p,paint,x,y,-46,.256,.085,14.081)
  for(let j=0;j<11;j++){
   const z=-52.65+1.27*j
   box(p,0x3b3027,x-.056*s,2.423,z,.034,1.633,.046)
   stick(p,0x918164,V(x-.099*s,3.34,z),V(x-.099*s,1.566,z),.006)
  }
 }
 chair(p,10.739,-48.207,-.504)
 chair(p,13.783,-48.329,-1.26)
 chair(p,13.76,-49.36,-1.11)
 // Desk rails, drawers, paper files, field radio cords and a shaded lamp.
 for(let [x,z,wd,d] of [[3.6,-45.49,4.16,2.32],[11.28,-49.17,3.81,1.53]]){
  for(let side of [-1,1]){
   box(p,brown,x+side*(wd/2-.116),1.386,z,.086,.186,d-.157)
   box(p,brown,x,1.379,z+side*(d/2-.124),wd-.197,.205,.068)
   box(p,0x91694c,x,1.552,z+side*(d/2-.012),wd+.03,.058,.041)
  }
  for(let j=0;j<3;j++){
   const sx=x+(j-1)*wd*.281,sz=z+d/2-.066
   box(p,0x694f3d,sx,1.397,sz,wd*.266,.182,.066)
   box(p,0x362921,sx,1.396,sz+.052,.197,.033,.042)
  }
 }
 for(let j=0;j<5;j++){
  const x=7.927+j*.269
  box(p,0x39493f,x,3.068,-52.037,.219,.407,.347,0,0,j===4?-.17:0)
  box(p,beige,x,3.134,-51.854,.163,.105,.012)
  ell(p,iron,x,3.004,-51.851,.021,.021,.01)
 }
 for(let j=0;j<21;j++)box(p,j%7===0?0x645942:0xc1ae87,12.18,1.606+.0064*j,-49.466,.441,.0064,.367,0,r()*.11)
 for(let j=0;j<3;j++){
  const x=8.3+1.326*j
  for(let i=0;i<5;i++){
   let y=.89+.43*i
   box(p,0x807f6b,x,y-.052,-51.594,.273,.09,.019)
   box(p,0xcbb692,x,y-.052,-51.582,.243,.064,.01)
   for(let k=0;k<2;k++)box(p,0x746552,x,y-.041-k*.018,-51.576,.125+r()*.083,.004,.005)
   ell(p,iron,x+.431,y-.073,-51.583,.023,.023,.009)
  }
 }
 for(let j=0;j<4;j++){
  const z=-46.15-j*.42
  rope(p,0x211e1a,[V(-.713,1.691,z),V(-.33,1.62,z+.09),V(-.24,1.28,z-.1),V(-.439,1.07,z)],.011)
 }
 stick(p,iron,V(-1.31,2.448,-47.502),V(-1.19,3.566,-47.461),.013,.008)
 const ext=group(p,7.544,1.994,-50.23);ext.rotation.y=PI/2
 cyl(ext,0x8d2820,0,0,0,.122,.129,.563,20)
 ell(ext,0x982d1f,0,.263,0,.123,.081,.121)
 cyl(ext,iron,0,.36,0,.046,.046,.113)
 box(ext,iron,.062,.422,0,.19,.039,.043)
 box(ext,0xc8bda5,0,.018,.119,.116,.203,.016)
 rope(ext,iron,[V(-.052,.383,0),V(-.169,.36,.009),V(-.164,.14,.021),V(-.154,-.15,.011)],.014)
 box(ext,0xc0bba3,0,.812,-.187,.532,.472,.026)
 box(ext,0xa23b26,0,.81,-.169,.129,.243,.012)
 for(let s of [-1,1])box(p,iron,1.01+s*2.43,3.912,-44,.084,.317,13.1)
}
export function lantern(p,x,y,z){
 let g=group(p,x,y,z)
 cyl(g,iron,0,-.316,0,.107,.13,.103,20)
 cyl(g,0x697157,0,-.256,0,.134,.111,.043,20)
 cyl(g,iron,0,-.226,0,.138,.139,.023,20)
 const lens=flat(0xffeac0)
 ell(g,lens,0,-.064,0,.106,.196,.106,20)
 cyl(g,lens,0,-.067,0,.091,.096,.274,20)
 cyl(g,iron,0,.1,0,.087,.157,.09,20)
 cyl(g,0x526254,0,.151,0,.052,.096,.051,20)
 ell(g,iron,0,.187,0,.029,.029,.029)
 for(let s of [-1,1]){
  stick(g,iron,V(s*.117,-.239,0),V(s*.136,.075,0),.012)
  rope(g,0x514d37,[V(s*.136,.05,0),V(s*.14,.22,0),V(s*.089,.287,0),V(0,.304,0)],.006)
 }
 for(let j=0;j<6;j++){
  let k=TAU*j/6
  stick(g,0x554933,V(.111*sin(k),-.222,.111*cos(k)),V(.123*sin(k),.068,.123*cos(k)),.004)
 }
}
