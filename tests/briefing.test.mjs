import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'

const source=`
export {Scene,PerspectiveCamera,Vector3} from 'three'
export {character} from './src/cast.js'
export {dialogueDirector} from './src/director.js'
export {briefing,voiceLabel} from './src/conversation.js'
export {default as clips} from './src/level-voices.json'
export {default as heads} from './src/team-profiles.json'
`
const output=buildSync({
 stdin:{contents:source,resolveDir:process.cwd()},
 bundle:true,format:'esm',write:false,platform:'node'
})
const {Scene,PerspectiveCamera,Vector3,character,dialogueDirector,briefing,voiceLabel,clips,heads}=
 await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

test('only the speaker moves their lips in the briefing, including the off-screen introduction',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(64,16/9,.032,460)
 const w={scene},cast={},mouth={}
 for(const name of ['General','Dutch','Dillon']){
  const actor=character(name)
  scene.add(actor)
  cast[name]=w[name.toLowerCase()]=actor
  actor.userData.head.traverse(o=>{
   if(o.isMesh&&o.geometry.attributes.fade)mouth[name]=o.geometry.attributes.position
  })
 }
 const director=dialogueDirector(w)
 const stages=[5,8,8,8,8,8,10,11,11,11,12,13,14,15,15,16,16]
 const portraits={general:'General',gOver:'General',dutch:'Dutch',dOver:'Dutch',dillon:'Dillon',bOver:'Dillon'}
 let samples=0,reactions=0,portraitsChecked=0
 for(const [i,clip] of clips.entries()){
  for(let t=0;t<clip.b-clip.a;t+=1/24){
   samples++
   const line=briefing(clip,t,i)
   const now=230+clip.a+t
   const current={list:[i],i:0,u:t,who:line.speaking,focus:line.speaker,voice:line.jaw}
   director.frame(camera,current,stages[i],now,i<7?0:i===7?.4:1)
   camera.updateMatrixWorld()
   for(const name of Object.keys(cast)){
    const jaw=name===line.speaking?line.jaw:0
    // Vertex 14 is the centre of the lower lip. Check the actual deformed mesh.
    const y=heads[name].pos[14*3+1]/1e5
    const delta=y-mouth[name].getY(14)
    const target=heads[name].jaw[14]/1e5*jaw*.0105
    assert.ok(Math.abs(delta-target)<.000095,'Incorrect jaw on '+name+' at '+now)
   }
   const subject=portraits[director.shot]
   if(!line.speaking||!subject)continue
   if(director.reaction){
    assert.equal(subject,'General')
    assert.equal(voiceLabel(line.speaking,true),'Dillon · off screen')
    assert.ok(now>=272&&now<274.61)
    reactions++
    continue
   }
   assert.equal(subject,line.speaking)
   const actor=cast[subject],head=actor.userData.head
   assert.ok(actor.visible&&head.visible)
   const v=head.getWorldPosition(new Vector3()).project(camera)
   assert.ok(Math.abs(v.x)<.965&&Math.abs(v.y)<.965&&Math.abs(v.z)<1)
   portraitsChecked++
  }
 }
 assert.ok(samples>3000&&reactions>0&&portraitsChecked>1700)
})
