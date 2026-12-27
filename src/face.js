import * as T from 'three'
import {V,C,PI,TAU,abs,max,sin,cos,clamp,geo,mat,mesh,mix} from './geom.js'
const rows=[[-.174,.017,.013,.072],[-.163,.059,.056,.066],[-.146,.082,.078,.058],[-.129,.099,.092,.043],[-.106,.109,.114,.027],[-.078,.111,.129,.016],[-.048,.119,.138,.007],[-.023,.125,.143,-.001],[0,.124,.142,-.003],[.027,.126,.149,-.005],[.061,.13,.152,-.009],[.101,.124,.148,-.012],[.135,.104,.126,-.011],[.163,.07,.094,-.01],[.176,.029,.042,-.009],[.18,.003,.008,-.008]]
const gauss=(u,w)=>Math.exp(-u*u/(w*w))
export function faceMesh(g,skin,name){
 const base=C(skin),dutch=name==='Dutch',officer=name==='General'
 const geom=geo('profile-'+name,()=>{
  let pos=[],index=[],colors=[],n=72
  for(let j=0;j<(rows.length-1)*4+1;j++){
   let k=Math.min(Math.floor(j/4),rows.length-2),f=j*.25-k
   let [y,w,r,z]=rows[k].map((val,l)=>mix(val,rows[k+1][l],f))
   for(let i=0;i<n;i++){
    let theta=TAU*i/n,dx=sin(theta),dz=cos(theta)
    let x=w*dx*(1+(dutch?.079:.031)*gauss(y+.096,.066))
    let b=abs(x),light=1
    let depth=z+dz*r
    if(dz>0){
     const eye=gauss(b-.05,.032)*gauss(y-.006,.016)
     const cheek=gauss(b-.067,.044)*gauss(y+.048,.039)
     const brow=gauss(b-.05,.049)*gauss(y-.033,.015)
     const nose=gauss(x,.021)*gauss(y+.026,.061)*.034+gauss(x,.02)*gauss(y+.037,.016)*.012+gauss(b-.021,.011)*gauss(y+.043,.009)*.013
     const mouth=gauss(x,.062)*gauss(y+.093,.027)
     depth+=(.011*brow-.005*eye+.015*cheek+.002*mouth+nose*clamp((y+.079)*43))*dz
     light+=.046*cheek-.18*eye-.045*brow-.058*mouth
     if(officer)light-=.067*gauss(y-.067,.004)*gauss(x,.084)+.084*gauss(y-.08,.004)*gauss(x,.081)
     if(dutch)light-=.123*clamp((-y-.065)/.07)
    }
    pos.push(x,y,depth);colors.push(base.r*light,base.g*light,base.b*light)
    if(j>0){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;index.push(a,b,a+n,b,b+n,a+n)}
   }
  }
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('color',new T.Float32BufferAttribute(colors,3));q.setIndex(index);q.computeVertexNormals();return q
 })
 mesh(g,geom,mat(0xffffff,{vertexColors:true,roughness:.884}))
}
