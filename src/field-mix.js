import {localCue} from './local-audio.js'
import {clamp,mix,abs,max,min} from './geom.js'
import {activate,volume,ambient,sound} from './sound.js'
const roomFor=z=>({
 orbit:null,home:'air',flight:'air',wreck:'forest',trail:'forest',camp:'forest',scout:'forest',raid:'forest',
 valley:'forest',sweep:'forest',volley:'forest',ridge:'insects',boar:'insects',net:'forest',wounded:'forest',pursuit:'forest',
 break:'forest',bridge:'river',run:'forest',falls:'river',build:'insects',bow:'campfire',duel:'insects',blast:'campfire',pickup:'air'
})[z]
function stream(){
 const node=new Audio()
 node.preload='auto';node.volume=0
 return {node,src:null,goal:0,blocked:false,busy:false}
}
function select(track,src){
 const url=localCue(src)
 if(!url)src=null
 if(src===track.src&&url===track.url)return
 track.url=url
 track.node.pause();track.node.volume=0;track.busy=false;track.goal=0;track.blocked=false
 track.src=src
 if(src){track.node.src=url;track.node.load()}
 else{track.node.removeAttribute('src');track.node.load()}
}
function play(track,time){
 const {node}=track
 if(!track.src)return
 if(time!==undefined&&isFinite(time)){
  try{node.currentTime=max(0,time)}catch{}
 }
 if(node.paused&&!track.blocked){
  const src=track.src;track.busy=true
  node.play().then(()=>track.busy=false).catch(e=>{
   track.busy=false
   if(src===track.src&&e.name==='NotAllowedError')track.blocked=true
  })
 }
}
function stop(tr){tr.goal=0;tr.busy=false;tr.node.volume=0;tr.node.pause()}
function ramp(tr,dt){
 const n=tr.node,v=mix(n.volume,clamp(tr.goal),clamp(dt*(tr.goal?10:19)))
 n.volume=v<.002&&tr.goal===0?0:clamp(v)
 if(!n.volume&&!tr.goal&&!n.paused){n.pause();tr.busy=false}
}
export class FieldMix{
 constructor(config){
  this.cfg=config;this.background=stream();this.speech=stream();this.ambient=stream();this.ambient.node.loop=true
  this.tracks=[this.background,this.speech,this.ambient];this.hold=true
 }
 prepare(g){
  const {zone:z,def:d}=g
  this.pause();this.blade=0;this.zone=z;this.mark=null;this.clip=null;this.time=-1
  select(this.background,z)
  select(this.speech,d.steps.some(s=>s.lines)?z+'-voice':null)
  const room=roomFor(z)
  select(this.ambient,room?room+'-room':null)
 }
 pause(){
  this.hold=true;this.tracks.forEach(stop);ambient(0);volume(0)
 }
 resume(g){
  activate();this.hold=false;this.mark=null;this.tracks.forEach(tr=>{tr.blocked=false})
  this.step(g,.02,true)
 }
 // Follow the decoder where available. A slow render or a cold seek must not
 // change speakers while the previous voice is still being heard.
 dialogueDelta(g,dt){
  const tr=this.speech,n=tr.node,settings=this.cfg
  if(!g.talking||this.hold||!tr.src||this.mark!==g.stage+':true'||this.clip!=='dialogue'||
     settings.quiet||settings.volume*settings.speech<=.002||n.error||tr.blocked)return dt
  const offset=g.active.a-g.def.a
  const difference=n.currentTime-offset-g.voiceTime
  const waiting=n.paused||n.seeking||n.readyState<2||difference<-.14||difference>1.6
  if(waiting){
   this.starved=(this.starved||0)+dt
   if(this.starved>.41&&!n.seeking&&n.readyState>1&&this.recover!==this.mark){
    this.recover=this.mark
    play(tr,offset+g.voiceTime)
   }
   return this.starved<.78?0:dt
  }
  if(difference<=0){
   this.stalled=(this.stalled||0)+dt
   return this.stalled>.39?dt:0
  }
  this.stalled=0;this.starved=0
  return min(difference,.48)
 }
 step(g,dt,force=false){
  if(this.hold||!g)return
  const a=g.active,s=g.talking,config=this.cfg,level=config.quiet?0:config.volume
  const bed=this.background,fc=this.speech,room=this.ambient
  volume(level*config.effects)
  const missing=!s&&(g.t-g.stageStart>=a.stop-a.start||a.stop-a.start<.238)?!room.src:!bed.src
  const flying=['home','flight','pickup'].includes(g.zone)
  ambient(missing&&g.zone!=='orbit'?(flying?.306:roomFor(g.zone)==='river'?.39:.182)*config.film:0)
  if(missing&&flying&&level>0&&g.t>=(this.blade||0)){
   sound('rotor',-.08,.41);this.blade=g.t+.106
  }
  const marker=g.stage+':'+!!s
  let start=s?a.a:a.start,span=(s?a.b:a.stop)-start,elapsed=s?g.voiceTime:g.t-g.stageStart
  // A player can linger longer than the corresponding shot. Only unscored environmental samples loop.
  // Keep a short or zero-length interval silent of score. Do not rewind into a previous line.
  if(!s&&span<.238)span=0
  let pos=start+elapsed,phase=s?'dialogue':elapsed<span?'scene':'ambient'
  let change=this.mark!==marker||this.clip!==phase||force
  this.mark=marker;this.clip=phase
  if(change){
   if(phase==='ambient'){
    bed.goal=0;stop(fc);play(room)
   }else{
    let t=max(0,pos-g.def.a)
    if(abs(bed.node.currentTime-t)>(s?.046:.135)||bed.node.paused)play(bed,t)
    if(s){this.starved=this.stalled=0;this.recover=null;play(fc,t)}
    else stop(fc)
   }
  }
  this.time=phase==='ambient'?a.stop:pos
  this.sync=(this.sync||0)-dt
  if(this.sync<=0&&phase!=='ambient'){
   this.sync=.63
   let offset=pos-g.def.a
   if(bed.node.readyState>1&&(!bed.node.seeking&&abs(bed.node.currentTime-offset)>(s?.094:.391)||bed.node.paused&&level>0))play(bed,offset)
   if(s&&fc.node.readyState>1&&!fc.node.seeking&&level*config.speech>0&&(fc.node.paused||abs(fc.node.currentTime-offset)>.67))play(fc,offset)
  }
  const fade=g.finished?clamp(1-(g.t-g.finishTime)*(g.home?.283:.89)):1
  bed.goal=phase==='ambient'?0:level*config.film*(s?.781:1)*fade
  fc.goal=s?level*config.speech*fade:0
  room.goal=phase==='ambient'?level*config.film*.715*fade:0
  for(let tr of this.tracks){
   if(tr.goal&&tr.node.paused&&!tr.busy&&!tr.blocked&&!tr.node.error)play(tr)
   ramp(tr,dt)
  }
 }
 get warning(){
  if(this.cfg.quiet||this.hold||this.cfg.volume<=0)return ''
  const current=this.tracks.filter(x=>x.src&&x.goal>.01)
  if(current.some(x=>x.node.error))return 'Selected audio unavailable  /  Reconnect your cues folder in settings'
  if(current.some(x=>x.blocked))return 'Audio paused  /  Press P and choose Resume'
  return ''
 }
 get status(){return {zone:this.zone,phase:this.clip,at:Math.round(this.time*100)/100,files:this.tracks.map(({src,node:n,blocked})=>({src,ready:n.readyState,time:Math.round(n.currentTime*100)/100,playing:!n.paused,volume:+n.volume.toFixed(3),loop:n.loop,blocked,error:n.error?.code||null}))}}
}
