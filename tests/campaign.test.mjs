import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {refined} from '../src/mesh-shading.mjs'

const get=name=>JSON.parse(read('src/'+name+'.json','utf8'))
const world=get('route'),clips=get('level-voices')
const output=buildSync({
 stdin:{contents:"export * from './src/conversation.js'; export * from './src/campaign-data.js'; export {FieldMix} from './src/field-mix.js'",resolveDir:process.cwd()},
 bundle:true,format:'esm',write:false,platform:'node'
})
const {dialogue,briefing,sceneOrder,episodes,FieldMix}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

test('every objective and chapter is selectable in story order',()=>{
 assert.deepEqual(sceneOrder,['orbit','base',...Object.keys(world).slice(1)])
 assert.equal(new Set(sceneOrder).size,26)
 assert.equal(episodes.reduce((n,d)=>n+d.steps.length,0),218)
 for(const def of episodes){
  assert.ok(def.a<def.b&&def.name)
  for(const s of def.steps){
   assert.ok(s.text&&s.kind&&s.tag)
   assert.ok(s.start>=def.a&&s.stop<=def.b&&s.start<=s.stop)
  }
 }
})

function testTurns(clip,opening){
 const turns=opening?clip.c:clip.turns
 const label=opening?briefing:dialogue
 let end=0
 assert.ok(Math.abs(clip.jaw.length/25-(clip.b-clip.a))<.041)
 for(const [a,b,role,row,part] of turns){
  assert.ok(a>=end&&a<b&&b<=clip.b-clip.a+.001)
  const line=label(clip,(a+b)/2)
  assert.equal(line.speaking,role)
  assert.equal(line.speaker,role)
  const expected=opening?row:clip.lines[row][2].split('  –  ')[part]
  assert.equal(line.caption,expected)
  assert.ok(expected.length)
  if(a>end){
   const pause=label(clip,(end+a)/2)
   assert.equal(pause.speaking,'')
   assert.equal(pause.jaw,0)
  }
  end=b
 }
 for(let t=0;t<clip.b-clip.a;t+=.02){
  const segment=turns.find(([a,b])=>a<=t&&t<b)
  const line=label(clip,t)
  assert.equal(line.speaking,segment?.[2]||'')
  assert.ok(line.jaw>=0&&line.jaw<=1)
  if(!segment)assert.equal(line.jaw,0)
 }
 return turns.length
}
test('all 531 voice turns use the intended face and close the mouth between words and turns',()=>{
 assert.equal(clips.reduce((n,c)=>n+testTurns(c,true),0),41)
 const spoken=episodes.flatMap(d=>d.steps.filter(s=>s.turns))
 assert.equal(spoken.length,140)
 assert.equal(spoken.reduce((n,s)=>n+testTurns(s,false),0),490)
 const ids=spoken.flatMap(s=>s.lines.map(row=>row[3]))
 assert.deepEqual(ids,Array.from({length:449},(_,i)=>33+i))
})
test('the helicopter exchange changes speakers independently of the caption length',()=>{
 const s=world.flight.steps.find(s=>s.tag==='chart')
 assert.equal(dialogue(s,5.1).speaking,'Dillon')
 assert.equal(dialogue(s,6.53).speaking,'')
 assert.equal(dialogue(s,7.12).speaking,'Dutch')
 const short=structuredClone(s)
 short.lines[1][2]='A  –  This is a much longer reply.'
 assert.equal(dialogue(short,7.12).speaker,'Dutch')
})
test('the decoder sets the speech clock and does not freeze muted or unavailable dialogue',()=>{
 const node={currentTime:11.131,readyState:4,seeking:false,paused:false}
 const mix=Object.assign(Object.create(FieldMix.prototype),{speech:{node,src:'local'},cfg:{volume:1,speech:1},mark:'4:true',clip:'dialogue'})
 const g={stage:4,talking:true,voiceTime:1.02,active:{a:110},def:{a:100}}
 assert.ok(Math.abs(mix.dialogueDelta(g,.016)-.111)<.001)
 node.seeking=true
 assert.equal(mix.dialogueDelta(g,.016),0)
 mix.cfg.quiet=true
 assert.equal(mix.dialogueDelta(g,.016),.016)
 mix.cfg.quiet=false
 mix.speech.src=null
 assert.equal(mix.dialogueDelta(g,.016),.016)
})
test('head meshes can be shaded without external portraits',()=>{
 const data=get('team-profiles'),{faces,edges}=refined(data.tri)
 const samples=468+edges.length/2
 assert.equal(faces.length,data.tri.length*16)
 assert.ok(faces.every(i=>i>=0&&i<samples))
 for(const p of Object.values(data).filter(x=>x.pos)){
  assert.equal(p.pos.length,468*3)
  assert.equal(p.paint.length,samples)
  assert.ok(p.paint.every(k=>k>=0&&k<65536))
  assert.ok(!p.map)
 }
})
test('the page uses only its own scripts and contains no recordings',()=>{
 const html=read('docs/index.html','utf8')
 assert.match(html,/connect-src 'none'/)
 assert.match(html,/script-src 'self'/)
 assert.ok(!/<video|requestPointerLock/i.test(html))
 for(const root of ['docs','src'])for(const f of readdirSync(root,{recursive:true})){
  assert.doesNotMatch(f,/\.(?:p87|mp3|wav|flac|ogg|mp4|mkv|ac3|srt|vtt)$/i)
 }
 const built=read('docs/game.js','utf8')
 assert.doesNotMatch(built,/data:(?:image|audio)\/[a-z+.-]+;base64,[a-zA-Z0-9+/]{300}/i)
 assert.doesNotMatch(built,/requestPointerLock\(|window\.inspectZone|window\.routeAdvance/)
})
