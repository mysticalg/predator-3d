import {localPack} from './local-audio.js'
// Playback of the user's local feature mix. This module does not generate any notes.
let active=null,old=null,paused=true,preference=null
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const initial=(name,offset,kind,limit,loop)=>{
 const data=localPack()?.cueAudio[name]
 if(!data)return null
 const el=new Audio()
 el.preload='auto';el.loop=!!loop;el.volume=0;el.src='data:audio/mpeg;base64,'+data
 if(offset>0)el.currentTime=offset
 return {name,el,gain:0,fade:1.35,failed:false,kind,limit,base:offset}
}
function start(track){
 if(!track||paused)return
 const p=track.el.play()
 if(p)p.then(()=>{track.failed=false}).catch(e=>{if(e.name!=='AbortError')track.failed=true})
}
function free(t){if(!t)return;t.el.pause();t.el.removeAttribute('src');t.el.load()}
function apply(track){
 if(!track||!preference)return
 const target=preference.quiet?0:clamp(preference.volume*(track.kind==='music'?preference.music:preference.ambience??1)*track.gain)
 track.el.volume=target
}
export function setMix(settings){preference=settings;apply(active);apply(old)}
export function cue(name,offset=0,fade=.38,restart=false,kind='music',limit=Infinity,loop=false){
 if(active?.name===name&&!restart){
  if(offset>active.el.currentTime+.55||active.el.ended){active.el.currentTime=offset;active.gain=0;start(active)}
  active.limit=limit;return
 }
 if(!active&&!name)return
 free(old);old=active
 if(old)old.fade=fade
 if(old&&old.kind==='music'&&kind!=='music'){free(old);old=null}
 active=name?initial(name,offset,kind,limit,loop):null
 if(active){active.fade=Math.min(1.19,fade);start(active)}
}
export function pauseMix(){paused=true;for(let x of [active,old])x?.el.pause()}
export function resumeMix(settings){setMix(settings);paused=false;start(active);start(old)}
export function clearMix(){free(active);free(old);active=old=null;paused=true}
export function advanceMix(dt,dialogue=false){
 if(paused)return
 if(active){
  if(active.el.currentTime>=active.limit||active.el.ended){free(active);active=null;return}
  const tail=clamp((active.limit-active.el.currentTime)/.37)
  const to=tail*(dialogue&&active.kind==='music'?.38:1)
  active.gain=clamp(to,active.gain-dt*2,active.gain+dt/active.fade)
  apply(active)
 }
 if(old){
  old.gain=Math.max(0,old.gain-dt/old.fade);apply(old)
  if(old.gain===0){free(old);old=null}
 }
}
export function audioStatus(){
 const t=active||old
 if(!t)return null
 return {name:t.name,kind:t.kind,loop:t.el.loop,time:Math.round(100*t.el.currentTime)/100,playing:!t.el.paused,volume:Math.round(t.el.volume*100)/100,ready:t.el.readyState,error:t.el.error?.code||t.failed||false}
}
