import {libraryPanel} from './local-audio.js'
import * as T from 'three'
import {V,C,clamp,PI,sin,cos,max,min,abs,atan2,dispose} from './geom.js'
import {Game} from './sim.js'
import {Airborne} from './airborne.js'
import {FieldCamera} from './field-camera.js'
import {FieldMix} from './field-mix.js'
import {ThermalCamera} from './thermal.js'
import {episodes,whereabouts as byZone,sceneOrder,chapterLabel} from './campaign-data.js'
import {dialogue,voiceLabel} from './conversation.js'
import {sound,activate,volume} from './sound.js'

export function mountCampaign(runtime){
const $=id=>document.getElementById(id),q=s=>document.querySelector(s)
function txt(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
const on=(id,fn)=>$(id).onclick=fn
const read=(s,def)=>{try{return JSON.parse(localStorage.getItem('p87-field-'+s))??def}catch{return def}}
const write=(s,data)=>{try{localStorage.setItem('p87-field-'+s,JSON.stringify(data))}catch{}}
const zero=n=>String(n).padStart(2,'0')
let config=Object.assign({volume:.74,film:.84,speech:1,effects:.58,cinema:true,quality:.93,guide:true,assist:true,easy:false,third:false,captions:true,names:true,quiet:false,sensitivity:1},read('cfg',{}))
runtime.restore(config)
let saved=read('save',null)
if(!byZone[saved?.zone])saved=null
let inBriefing=read('briefing',false)
let completed=read('completed',[])
// The original field release stored an index. All new saves use the source cue too.
if(saved?.step){
 const step=saved.step
 const previous={raid:[0,1,2,3,4,5,10,11],valley:[0,1,3,4,6,7,8,10,11,12,13],sweep:[0,1,2,3,6,7,8,9,10,11,12],ridge:[0,1,2,3,4,5,6,7,8,9,10,11,12,14,15],break:[0,1,3,4]}
 const idx=step.cue==null?previous[saved.zone]?.[step.stage]:byZone[saved.zone].steps.findIndex(s=>s.time===step.cue)
 if(idx>=0)step.stage=idx
}
const mix=new FieldMix(config)
let thermalCamera
let r,g,field,cam,mode='boot',chosen=location.hash.slice(1),drag=null,last=performance.now(),manual=false,note='',notice=0,initial=0,stageStamp=-1,keyStrip='',cameraType='first',previous='start',timeAt=0,assetsReady=false,spinner=0
const active=()=>mode==='play'
function remember(){write('cfg',config);runtime.remember(config)}
function checkpoint(){
 if(inBriefing){inBriefing=false;write('briefing',false)}
 saved={zone:g.zone,step:{...g.savePoint(),cue:g.active.time}}
 write('save',saved);stageStamp=g.stage
}
function full(){
 try{const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();promise?.catch(()=>{})}catch{}
}
const meta=s=>'<div class="meta over"><i class="dots"></i>'+s+'</div>'
const button=(id,name,icon='›',main=false)=>'<button type="button" class="btn '+(main?'primary':'')+'" id="'+id+'"><span>'+icon+'</span>'+name+'</button>'
function release(){g?.release();drag=null}
function panel(next,body,kind='pause'){
 mode=next;release();mix.pause();$('hud').hidden=true;$('veil').style.opacity=0
 $('panel').hidden=false;$('panel').className=kind;$('panel').innerHTML=body;$('panel').scrollTop=0
}
function goToBriefing(){runtime.navigate('campaign')}
function drop(){
 if(g){field?.reset();g.destroy();field=null;g=null;r.renderLists.dispose()}
}
function create(zone,save=null){
 mix.pause();drop()
 const def=byZone[zone]
 g=def.custom?new Airborne(def,config):new Game(def.number,{...config,level:def})
 if(!def.custom){g.opt=configFor(def);field=new FieldCamera(g)}
 if(save)g.restore(save)
 r.shadowMap.enabled=!def.custom;r.shadowMap.needsUpdate=true
 adjust();initial=g.t;stageStamp=-1
}
function configFor(def){const obj=Object.create(config);obj.level=def;return obj}
function play(zone,save=null){
 if(zone==='base')return goToBriefing()
 if(!byZone[zone])zone='flight'
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 activate();mode='loading';release();chosen=zone
 create(zone,save);checkpoint();mix.prepare(g)
 mode='play';notice=0
 $('panel').hidden=true;$('hud').hidden=false;$('veil').style.opacity=.97
 mix.resume(g);draw();last=performance.now()
}
function resume(){
 release();mode='play';$('panel').hidden=true;$('hud').hidden=false;mix.resume(g);draw();last=performance.now()
}
function startMenu(){
 const def=byZone[chosen]||byZone.flight
 const launch=chosen==='afterbriefing'||!!byZone[chosen]
 const primary=!!(inBriefing||saved)&&!launch
 const entry=!launch?button('start','Start campaign','▶',!primary):button('start',def.zone==='orbit'?'Play prologue':saved?.zone===def.zone?'Restart level '+chapterLabel(def):'Play level '+chapterLabel(def),'▶',!primary)
 const again=inBriefing?button('continue','Continue · The briefing','↻',primary):saved?button('continue','Continue · '+byZone[saved.zone].name,'↻',primary):''
 panel('start','<div id="menuWrap">'+meta('Campaign &nbsp; / &nbsp; Central America')+'<h1>PREDATOR</h1><div class="title"><b>'+(launch?chapterLabel(def):'3D')+'</b><i></i>'+(launch?def.name:'Jungle campaign')+'</div><p class="summary">'+(launch?def.lead:'Lead a rescue team across the border. Explore the jungle, follow the trail and get your people out alive.')+'</p><div class="actions">'+(primary?again+entry:entry+again)+button('levels','Level select','≡')+(launch&&def.zone!=='orbit'?button('prologue','From the beginning','◀'):'')+button('settings','Controls & sound','⚙')+'</div><p class="touch-note">Use a keyboard and mouse to play.</p></div><div class="foot meta"><button id="fullscreen"><kbd>F</kbd>Fullscreen</button><button id="toggleMute"><kbd>M</kbd>Sound '+(config.quiet?'off':'on')+'</button></div>','')
 on('start',()=>play(launch?def.zone:'orbit'))
 if(inBriefing)on('continue',goToBriefing)
 else if(saved)on('continue',()=>play(saved.zone,saved.step))
 on('levels',()=>select('start'));if($('prologue'))on('prologue',()=>play('orbit'))
 on('settings',()=>settings('start'));on('fullscreen',full);on('toggleMute',mute)
 create(def.zone);draw(true)
}
function select(from){
 previous=from
 const list=sceneOrder.map(z=>{
  const def=byZone[z]||{name:'The briefing'}
  return '<button class="leg '+(z===g?.zone?'active':'')+'" id="ch-'+z+'"><span class="num">'+(z==='base'?'01':z==='orbit'?'00':chapterLabel(def))+'</span><span class="name">'+def.name+'</span><span class="count">'+(completed.includes(z)?'✓':z==='orbit'?'PROLOGUE':zero(z==='base'?19:def.steps.length))+'</span></button>'
 }).join('')
 panel('levels','<div id="route"><div class="mast">'+meta('Campaign &nbsp; / &nbsp; '+zero(completed.length)+' clear')+'<button class="back" id="back">‹ &nbsp; Back</button></div><h2>Level select</h2><div id="chapters">'+list+'</div></div>','grid')
 for(let z of sceneOrder)on('ch-'+z,()=>play(z))
 on('back',()=>from==='pause'?pause(true):startMenu())
 const where=from==='pause'?g.zone:saved?.zone
 const pos=where&&$('ch-'+where)
 if(pos&&pos.getBoundingClientRect().bottom>innerHeight*.91)pos.scrollIntoView({block:'center'})
}
function settings(from){
 previous=from
 const binds=[['Move or fly','WASD'],['Look around','Drag','← →','PgUp PgDn'],['Face objective / zoom','Q','Z'],['Interact or rappel','Hold E'],['Fire / release bow / punch','X','Click'],['Reload / jump','R','Space'],['Run / crouch','Shift','C'],['Camera / dialogue camera','T','B'],['Hold for heat vision on foot','H'],['Subtitles / advance dialogue','V','Enter'],['Pause / mute / fullscreen','P','M','F']]
 const sliders=[['volume','Master volume',0,100],['film','Ambience & local score',0,100],['speech','Local dialogue',0,100],['effects','Game effects',0,100],['quality','Render scale',50,125],['sensitivity','Look sensitivity',30,200]]
 const toggles=[['guide','Objective markers'],['captions','Subtitles'],['names','Speaker names'],['cinema','Dialogue camera'],['assist','Aim assistance'],['easy','Reduced incoming damage'],['third','Third person on foot']]
 const row=(label,value)=>'<div class="row"><span>'+label+'</span>'+value+'</div>'
 panel('settings','<div id="settings"><div class="mast">'+button('back','Back','‹',true)+'</div><h2>Controls & sound</h2>'+sliders.map(([id,label,lo,hi])=>row(label,'<b id="val-'+id+'">'+Math.round(config[id]*100)+'%</b><input type="range" aria-label="'+label+'" id="cfg-'+id+'" min="'+lo+'" max="'+hi+'" value="'+Math.round(config[id]*100)+'">')).join('')+toggles.map(([id,label])=>'<button type="button" id="cfg-'+id+'" class="row"><span>'+label+'</span><b>'+ (config[id]?'On':'Off')+'</b></button>').join('')+binds.map(([label,...buttons])=>row(label,'<span>'+buttons.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span>')).join('')+button('close','Back','‹')+'</div>')
 for(let [id] of sliders)$('cfg-'+id).oninput=e=>{config[id]=+e.target.value/100;txt('val-'+id,e.target.value+'%');remember();if(id==='quality')adjust()}
 for(let [id] of toggles)on('cfg-'+id,()=>{config[id]=!config[id];remember();q('#cfg-'+id+' b').textContent=config[id]?'On':'Off'})
 libraryPanel($('settings'),()=>{if(g)mix.prepare(g)})
 on('back',()=>from==='pause'?pause(true):startMenu());on('close',$('back').onclick)
}
function pause(force=false){
 if(!active()&&!force)return
 panel('pause','<div>'+meta(chapterLabel(g.def)+' &nbsp; / &nbsp; '+g.def.name)+'<h2>Paused</h2><p class="summary">'+g.active.text+'</p><div class="actions">'+button('resume','Resume','▶',true)+button('checkpoint','Retry objective','↻')+button('again','Restart level')+button('settings','Controls & sound','⚙')+button('levels','Level select','≡')+button('menu','Main menu','‹')+'</div></div>')
 on('resume',resume);on('again',()=>play(g.zone));on('checkpoint',()=>play(saved.zone,saved.step));on('settings',()=>settings('pause'))
 on('levels',()=>select('pause'));on('menu',startMenu)
}
function fail(why){
 panel('fail','<div>'+meta(chapterLabel(g.def)+' &nbsp; / &nbsp; '+g.def.name)+'<h2>Try again</h2><p class="summary">'+why+'</p><div class="actions">'+button('retry','Retry objective','↻',true)+button('again','Restart level')+button('levels','Level select','≡')+button('menu','Main menu','‹')+'</div></div>')
 on('retry',()=>play(saved.zone,saved.step));on('again',()=>play(g.zone));on('levels',()=>select('start'));on('menu',startMenu)
}
function finish(){
 let z=g.zone
 if(!completed.includes(z)){completed.push(z);write('completed',completed)}
 const next=sceneOrder[sceneOrder.indexOf(z)+1]
 if(next==='base'){release();mix.pause();mode='transfer';goToBriefing();return}
 if(next){play(next);return}
 saved=null;write('save',null)
 panel('end','<div>'+meta('Extraction &nbsp; / &nbsp; Complete')+'<h2>Out of the jungle</h2><p class="summary">The helicopter has cleared the valley. You can return to any level from the campaign menu.</p><div class="actions">'+button('levels','Level select','≡',true)+button('again','Start from orbit','↻')+button('menu','Main menu','‹')+'</div></div>')
 on('again',()=>play('orbit'));on('levels',()=>select('start'));on('menu',startMenu)
}
function hint(s){note=s;notice=1.41}
function mute(){
 config.quiet=!config.quiet;remember();hint(config.quiet?'Sound off':'Sound on')
 if(active())mix.step(g,.2,true)
 if($('toggleMute'))$('toggleMute').innerHTML='<kbd>M</kbd>Sound '+(config.quiet?'off':'on')
}
function adjust(){
 r.setPixelRatio(config.quality*min(1,Math.sqrt(2210000/(innerHeight*innerWidth))))
 r.setSize(innerWidth,innerHeight)
 if(g){for(let c of [g.cam,g.first,field?.cam])if(c){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}}
}
function render(playMenu=false){
 if(!g)return
 if(g.def.custom){
  if(playMenu&&g.zone==='flight'){
   g.travel=62;g.t=.681;g.frame(0)
   let obj=g.w.bird,ctr=obj.position.clone()
   g.cam.position.copy(ctr).add(V(-9.257,4.6,-9.824))
   g.cam.lookAt(ctr.clone().add(V(2.133,1.51,-1.067)));g.cam.fov=51;g.cam.updateProjectionMatrix();g.cam.updateMatrixWorld(true)
  }else g.frame(0)
  cam=g.cam;cameraType=g.orbit?'orbit':g.showShot?'dialogue':g.external?'chase':'cabin'
 }else{
  cam=field.update();cameraType=field.mode
 }
 if(field?.infrared){
  if(!thermalCamera)thermalCamera=new ThermalCamera()
  thermalCamera.draw(r,g,cam,field)
  cameraType=g.talking?'thermal dialogue':'thermal'
  return
 }
 r.autoClear=false;r.clear();r.render(g.w.scene,cam)
 if(!g.def.custom&&cameraType==='first'&&!g.swim&&!g.finished&&g.p.rope<.08&&g.gun.userData.type!=='none'&&(g.gun.userData.type!=='fists'||g.active.kind==='duel')&&!playMenu){
  r.clearDepth();r.render(g.hands,g.first)
 }
 r.autoClear=true
}
function draw(menu=false){render(menu);if(active())hud()}
function statusKeys(value){
 if(value===keyStrip)return
 keyStrip=value
 $('keys').innerHTML=value.split(',').map(item=>{let [a,b]=item.split('|');return '<span><kbd>'+a+'</kbd>'+b+'</span>'}).join('')
}
function hud(){
 const a=g.active,p=g.p,talk=g.talking,air=g.def.custom,s=dialogue(a,g.voiceTime||0),k=a.kind
 $('hud').classList.toggle('scene',cameraType.endsWith('dialogue'))
 $('hud').classList.toggle('detail',cameraType==='detail')
 $('hud').classList.toggle('closing',!!(g.finished&&(g.home||g.zone==='blast')))
 txt('section',chapterLabel(g.def)+'   /   '+g.def.name+'    ·    '+zero(g.stage+1)+' / '+zero(g.def.steps.length));txt('goal',a.text)
 txt('how',config.guide&&!talk?a.hint||'':'')
 const dest=g.aimAt(),pt=dest.clone().project(cam)
 let x=pt.x,y=pt.y
 if(pt.z>1||pt.z< -1){x=sin(atan2(dest.x-cam.position.x,cam.position.z-dest.z)-p.yaw)>0?5:-5;y=0}
 let edge=abs(x)>.878||abs(y)>.677
 if(edge){let s=max(abs(x)/.878,abs(y)/.677);x/=s;y/=s}
 const distance=g.dist(),ready=air?g.aligned:g.windowOpen||a.r>distance
 let target=$('target')
 target.hidden=!!talk||k==='trace'||!config.guide||g.finished||g.orbit||air&&g.moving&&!g.external||['rope','race'].includes(k)&&distance<1||!isFinite(x+y)
 target.classList.toggle('edge',edge);target.classList.toggle('inRange',!!ready)
 target.style.left=(50+x*50)+'%';target.style.top=(50-y*50)+'%'
 q('#target i').style.transform=edge?'rotate('+(atan2(-y*innerHeight,x*innerWidth)*180/PI+45)+'deg)':'rotate(45deg)'
 q('#target i').style.opacity=!edge&&abs(x)+abs(y)<.071?.31:1
 txt('range',air?g.moving?'Lead':a.actor||'':k==='fight'?g.foes.length+' left':Math.round(cam.position.distanceTo(dest))+' m')
 $('focus').hidden=talk||k==='trace'||g.finished||air&&g.moving
 $('reticle').hidden=!g.canFire||talk||g.finished
 $('reticle').className=g.hit>0?'hit':ready?'wait':''
 const scan=k==='scan'&&p.zoom>.086
 q('canvas').style.filter=scan?'contrast(1.39) brightness(1.29) grayscale(1) sepia(1) hue-rotate(66deg) saturate(3)':'contrast(1.064) saturate(.979)'
 $('optic').hidden=!scan
 $('scope').hidden=air||g.def.gun!=='binos'||p.zoom<.53
 $('impact').style.opacity=clamp((p.damage||0)*.94+(g.exposure||0)*.718)
 txt('subtitle',talk&&config.captions?s.caption:'')
 const unseen=cameraType.endsWith('dialogue')&&(s.speaker==='Hunter'&&a.tag!=='question'||s.speaker==='Dutch'&&g.w.sequence&&['blood','spring'].includes(a.tag))
 const label=talk&&config.names&&config.captions&&s.caption?voiceLabel(s.speaker,unseen):''
 if($('subtitle').dataset.voice!==label)$('subtitle').dataset.voice=label
 txt('statusNote',mix.warning||field?.infrared?mix.warning||'HEAT VISION':g.raceEnd&&!g.finished?'BLAST    '+max(0,g.raceEnd-g.t).toFixed(1)+' s':g.lock?'MOVE   /   LASER LOCK':g.carry?'CARRYING PONCHO':g.mud?'MUD COVER':scan?'NIGHT VISION':'')
 let message=g.label()
 if(!message&&!air&&g.canFire)message=k==='duel'?'X  /  Strike':'X  /  Fire'
 if(!message&&!air&&k==='use')message='Approach and hold E'
 txt('tip',talk?'':notice>0?note:message)
 txt('trip',k==='trace'?'Hunter':air?(g.orbit?'Orbit':g.external?'Formation':'Cabin'):g.swim?'In water':g.leadName)
 $('bars').hidden=air
 q('#bars i').style.width=p.health+'%';q('#bars i').style.background=p.health<30?'#ff5937':'#dfdebb'
 let prog=g.progress||p.charge||g.exposure||0
 $('progress').hidden=!(prog>.004&&prog<1)||talk||g.finished
 q('#progress i').style.width=clamp(prog)*100+'%'
 q('#progress i').style.background=g.exposure>.02?'#ee603c':'#ffdb88'
 const type=k==='trace'?'none':g.gun?.userData.type||'none'
 txt('speedName',air&&g.moving?'Speed':air?'':type==='none'?'':type)
 txt('speed',air?g.moving?Math.round(p.speed*3.6)+' km/h':'':type==='rifle'?zero(p.ammo)+' / 30':type==='bow'||type==='spear'?Math.round(100*p.charge)+'%':'')
 statusKeys(talk?'Enter|Advance dialogue,V|Subtitles,B|Camera':g.orbit?k==='launch'?'Q|Focus,E|Release':'W|Thrust,A D|Steer,Drag|View':air?g.moving?'W|Forward,A D|Steer,T|Camera,Q|Focus':k==='scan'?'Q|Focus,Z|Scope,T|Camera':'Q|Focus,E|Use,Drag|Look,T|Camera':cameraType==='detail'?(a.kind==='use'?'Q|Focus,E|Hold to interact':'Q|Hold focus,Drag|Free look'):k==='trace'?'H|Hold to replay':k==='duel'?'Q|Face hunter,X|Strike,A D|Dodge':g.canFire?(type==='launcher'?'Q|Aim,X|Fire launcher,Z|Zoom':type==='spear'||type==='bow'?'Q|Aim,X|Hold and release,Z|Zoom':'Q|Aim,X|Fire,R|Reload,Shift|Sprint'):k==='quiet'||k==='hide'?'C|Crouch,Q|Focus,WASD|Move':k==='race'||k==='escape'||k==='jump'||k==='chase'?'Shift|Sprint,Q|Focus,Space|Jump':'WASD|Move,Q|Focus,E|Use,T|Camera')
 $('veil').style.background=g.w.afterglow?'#faf2db':'#020303'
 $('veil').style.opacity=g.w.afterglow||max(clamp(1-(g.t-initial)/.478),g.finished?clamp((g.t-g.finishTime-(g.home?3.03:.47))/.735):0)
}

function advance(dt){
 if(!g||!active())return
 field?.reset()
 const elapsed=dt
 if(!manual&&g.talking)dt=mix.dialogueDelta(g,dt)
 let n=Math.ceil(dt*60)
 for(let j=0;j<n;j++){
  if(!active())break
  const d=dt/n;notice-=d
  g.update(d)
  if(!g.finished&&stageStamp!==g.stage)checkpoint()
  if(g.result){
   if(g.result.win)finish()
   else fail(g.result.reason)
   break
  }
 }
 if(active()){mix.step(g,elapsed);draw()}
}
function loop(now){
 const dt=clamp((now-last)/1000,0,.139);last=now
 if(!manual&&active())advance(dt)
 runtime.frame(loop)
}
function override(){
 if(g?.talking)g.freeTalk=true
}
function skip(){
 if(!g?.talking)return
 field?.reset();g.next(true);if(!g.finished)checkpoint()
 mix.step(g,.066,true)
}
runtime.listen(window,'keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 const k=e.code
 if(k==='KeyF'){full();return}
 if(k==='KeyM'){mute();return}
 if(k==='Escape'||k==='KeyP'){
  if(active())pause()
  else if(mode==='pause')resume()
  else if(mode==='settings'||mode==='levels')$('back').click()
  return
 }
 if(!active())return
 if(['Tab','Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','PageUp','PageDown','Enter'].includes(k))e.preventDefault()
 if(k==='Enter'){skip();return}
 if(k==='KeyV'){config.captions=!config.captions;remember();hint(config.captions?'Subtitles on':'Subtitles off');return}
 if(k==='KeyB'){config.cinema=!config.cinema;if(g.talking)g.freeTalk=false;remember();hint(config.cinema?'Dialogue camera on':'Dialogue camera off');return}
 if(k==='KeyT'){
  override()
  if(g.def.custom)g.toggle()
  else{config.third=!config.third;remember();hint(config.third?'Third person':'First person')}
  return
 }
 if(['KeyW','KeyA','KeyS','KeyD','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageDown','PageUp'].includes(k))override()
 g.input(k,true)
})
runtime.listen(window,'keyup',e=>{if(active())g.input(e.code,false)})
runtime.listen(window,'mousedown',e=>{
 if(!active()||e.target!==r?.domElement||![0,2].includes(e.button))return
 drag={x:e.clientX,y:e.clientY,button:e.button}
 if(e.button===2)g.rmb=true
 else if(g.canFire){g.down=true;if(!['bow','spear'].includes(g.gun?.userData.type))g.fireShot()}
 if(g.talking)override()
})
runtime.listen(window,'mousemove',e=>{
 if(!active()||!drag)return
 if(!(e.buttons&(drag.button?2:1))){g.rmb=g.down=false;drag=null;return}
 g.point(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
})
runtime.listen(window,'mouseup',e=>{if(g){if(e.button===0)g.down=false;else g.rmb=false}drag=null})
runtime.listen(window,'contextmenu',e=>{if(active()&&e.target===r?.domElement)e.preventDefault()})
runtime.listen(window,'blur',()=>{if(active()&&!manual)pause()})
runtime.listen(document,'visibilitychange',()=>{if(document.hidden&&active()&&!manual)pause()})
runtime.listen(window,'resize',()=>{if(r&&g){adjust();draw(mode==='start')}})
function speechState(){
 const q=g?.talking?dialogue(g.active,g.voiceTime):null
 return {speaker:q?.speaker||'',voicing:q?.speaking||'',jaw:q?.jaw||0,utterance:q?.j??null,turn:q?.part??0,voiceSeconds:g?.talking?Math.round(g.voiceTime*1000)/1000:0,animated:field?.speakingName||g?.animated||''}
}
window.render_game_to_text=()=>JSON.stringify({mode,...speechState(),...(g?.snapshot()||{}),camera:cameraType,stage:g?.stage,subtitle:$('subtitle').textContent,save:saved?{zone:saved.zone,n:saved.step.stage+1}:null,lock:false,drag:!!drag,media:mix.status})
window.advanceTime=ms=>{manual=true;advance(clamp(ms,0,120000)/1000)}
on('pause',()=>pause())
try{
 r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.19
 r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
 $('view').appendChild(r.domElement)
 if(runtime.direct&&chosen==='afterbriefing'){inBriefing=false;write('briefing',false)}
 if(runtime.direct&&chosen==='afterbriefing'&&!completed.includes('base')){completed.push('base');write('completed',completed)}
 if(runtime.direct&&chosen==='afterbriefing')play('flight')
 else{startMenu();if(chosen==='levels')select('start')}
 T.DefaultLoadingManager.onLoad=()=>{assetsReady=true;if(g){r.shadowMap.needsUpdate=true;draw(mode==='start')}}
 runtime.frame(loop)
}catch(e){
 console.error(e)
 $('panel').textContent='Campaign could not open. Try Chrome or Edge with graphics acceleration. '+e.message
}


return ()=>{
 mode='closed';release();mix.pause()
 for(const t of mix.tracks){t.node.removeAttribute('src');t.node.load()}
 T.DefaultLoadingManager.onLoad=undefined
 if(thermalCamera){thermalCamera.temp.dispose();thermalCamera.m.dispose();dispose(thermalCamera.quad)}
 drop();r?.dispose();r?.forceContextLoss()
}
}
