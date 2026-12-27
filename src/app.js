import {mountCampaign} from './campaign.js'
import {mountBriefing} from './level.js'
import fieldStyle from './campaign.css'

const main=document.getElementById('app'),shell=main.innerHTML
const sheet=document.createElement('style')
document.head.appendChild(sheet)
window.art={}
for(const key of ['ground','cliff','bark','dirt','plank']){
 for(const suffix of ['','_n'])window.art[key+suffix]='./assets/'+key+suffix+'.jpg'
}

// Keep a single tab and file selection while crossing the chapter boundary.
// Each renderer owns its own DOM, event listeners and animation frame.
const shared=['quiet','captions','names','cinema','third','guide','volume','quality']
function remember(config){
 try{localStorage.setItem('p87-common',JSON.stringify(Object.fromEntries(shared.map(k=>[k,config[k]]))))}catch{}
}
function restore(config){
 try{
  const last=JSON.parse(localStorage.getItem('p87-common')||'{}')
  for(const k of shared)if(typeof last[k]===typeof config[k])config[k]=last[k]
  config.quality=Math.min(1.25,Math.max(.5,config.quality))
 }catch{}
}
let dispose,transitioning=false
function mount(hash,direct=false){
 dispose?.()
 const scope=new AbortController()
 let frameID
 const runtime={
  direct,remember,restore,
  listen(target,event,fn,options){target.addEventListener(event,fn,{...options,signal:scope.signal})},
  frame(fn){if(!scope.signal.aborted)frameID=requestAnimationFrame(fn)},
  navigate(to){
   if(transitioning||scope.signal.aborted)return
   transitioning=true
   queueMicrotask(()=>{
    history.replaceState(null,'','#'+to)
    mount(to,true)
    transitioning=false
   })
  }
 }
 const briefing=hash==='campaign'
 main.innerHTML=shell
 document.body.dataset.screen=briefing?'briefing':'field'
 sheet.textContent=briefing?'':fieldStyle
 document.title=briefing?'The briefing · Predator 3D':'Predator 3D · Jungle campaign'
 const close=(briefing?mountBriefing:mountCampaign)(runtime)
 dispose=()=>{scope.abort();cancelAnimationFrame(frameID);close()}
}
mount(location.hash.slice(1))
window.addEventListener('hashchange',()=>mount(location.hash.slice(1)))
