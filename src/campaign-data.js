import route from './route.json'
import {scenes} from './script.js'
const extra={
 orbit:['The visitor','A ship is approaching the night side of Earth.','none',[],0,'night'],
 flight:['One-way ticket','Fly inland with the squad. Check the route, talk to the team and prepare for insertion.','none',[],1,'dawn'],
 pursuit:['The flanking move','Follow Mac and Dillon through the ravine. Find the movement in the trees.','rifle',['Mac','Dillon'],3,'day'],
 break:['Last stand','Find the survivors and hold the line as they retreat.','rifle',['Billy','Poncho','Anna','Dillon'],3,'mist'],
 home:['The long ride home','The valley falls away beneath you.','none',[],4,'ash']
}
const cast=['Mac','Dillon','Blain','Anna','Billy','Poncho','Hawkins','Dutch']
export const episodes=Object.values(route).map((zone,i)=>{
 const id=zone.zone,original=scenes.findIndex(s=>s.zone===id)
 let def=scenes[original]
 if(original<0){
  let [name,lead,gun,crew,act,light]=extra[id]
  def={name,lead,gun,crew,act,light,zone:id,t:zone.steps[0].time}
 }
 if(id==='camp')def={...def,crew:['Dillon','Poncho','Mac','Hawkins','Blain','Billy']}
 if(id==='boar')def={...def,crew:['Dillon','Billy','Poncho','Anna']}
 const steps=zone.steps.map(s=>{
  const override=s.base===undefined?{r:s.kind==='go'?2.32:s.kind==='quiet'?2.117:2.82,hold:1.387,hits:3}:def.steps[s.base]
  if(!override)throw Error('Unknown story point in '+id+' / '+s.base)
  let q={...override,...s}
  if(cast.includes(s.tag))q.actor=s.tag
  if(id==='camp'&&s.tag==='door')Object.assign(q,{x:4.14,z:-11.786,y:1.128,r:3.229})
  if(id==='bow'&&s.tag==='blood')Object.assign(q,{x:-4,z:-8.052,y:.15})
  if(id==='raid'&&s.tag==='roof')q.hits=1
  if(id==='valley'&&s.tag==='escort')q.actor='Anna'
  if(id==='valley'&&s.tag==='leech'||id==='valley'&&s.tag==='stinger')q.actor='Dillon'
  if(id==='sweep'&&s.tag==='fronds')q.actor='Poncho'
  if(id==='ridge'&&s.tag==='watchline')q.hold=2.24
  if(id==='wreck'&&s.tag==='pilots')q.hold=3.15
  if(id==='camp'&&s.tag==='papers')Object.assign(q,{x:2.729,z:-13.069,y:1.176,r:3.561})
  if(q.kind==='look')q.hold=({helmet:4.41,face:2.92,stinger:3.08,device:3.35,shot:2.25,breakout:2.624,taken:2.18,blind:2.35,last:2.47,laser:2.34,cloud:2.64,chopper:2.32,falls:1.89})[s.tag]||q.hold
  return q
 })
 return {...def,...zone,steps,original:original<0?42+i:original,number:i,custom:['flight','home','orbit'].includes(id)}
})
export const whereabouts=Object.fromEntries(episodes.map(d=>[d.zone,d]))
export const sceneOrder=['orbit','base',...episodes.slice(1).map(s=>s.zone)]
export const chapterLabel=d=>d.zone==='orbit'?'PROLOGUE':String(d.number+1).padStart(2,'0')
