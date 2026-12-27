import {localPack} from './local-audio.js'
import {clamp,min,max} from './geom.js'
// A turn is a timed utterance. A caption may contain two independent voices.
// Keep a listener in frame in the pause, with no animation until speech begins.
const gap={speaker:'',speaking:'',caption:'',jaw:0,n:0,j:-1,time:0,span:0,part:0}
function select(turns,t){
 let index=0
 while(index<turns.length-1){
  const current=turns[index],next=turns[index+1]
  const cut=max(current[1],next[0]-.094)
  if(t<cut)break
  index++
 }
 return index
}
function sample(turns,track,t,briefing=false){
 if(!turns?.length)return gap
 const index=select(turns,t)
 const [lo,hi,speaker,n,part]=turns[index]
 const next=turns[index+1],live=t>=lo&&t<hi
 const captions=t>=lo-.061&&t<min(hi+.136,next?next[0]-.054:Infinity)
 const pos=max(0,t*25-.058),i=Math.floor(pos)
 const left=track?.[i]||0,right=track?.[i+1]??left
 const volume=(left+(right-left)*(pos-i))/255
 const gate=live?clamp(min((t-lo)/.04,(hi-t)/.057)):0
 const jaw=gate*volume
 const speakerNow=live?speaker:''
 return {speaker,speaking:speakerNow,jaw,index,visible:captions,n:briefing?index:n,part:briefing?0:part,time:max(0,t-lo),span:hi-lo}
}
export function dialogue(s,t){
 if(!s?.turns?.length)return gap
 const line=sample(s.turns,s.jaw,t)
 const row=s.lines[line.n]
 const caption=line.visible?(localPack()?.captions[row[3]]??row[2]).split('  –  ')[line.part]||'':''
 return {...line,caption,j:row[3]}
}
export function briefing(clip,t,id){
 const line=sample(clip.c,clip.jaw,t,true)
 return {...line,caption:line.visible?(localPack()?.briefing[id]?.[line.n]??clip.c[line.n][3]):''}
}
export function voiceLabel(label,offscreen=false){
 if(label==='Offscreen')return 'Off screen'
 if(label==='Radio')return 'Radio'
 if(label==='Captive')return 'Hostage'
 if(label==='Hunter'&&offscreen)return 'Hunter · mimicry'
 return label+(offscreen?' · off screen':'')
}
