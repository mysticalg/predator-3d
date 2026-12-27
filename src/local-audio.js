// Optional recordings are read from files chosen in this tab. Only the cue
// names used by the campaign are accepted. Object URLs expire when detached.
import route from './route.json'
import clips from './level-voices.json'

const expected=new Set(['air-room','campfire-room','forest-room','insects-room','river-room'])
const roles=new Map()
for(const z of Object.values(route)){
 expected.add(z.zone)
 for(const step of z.steps)if(step.lines){
  expected.add(z.zone+'-voice')
  for(const [,,,id] of step.lines)roles.set(id,step.turns.filter(t=>step.lines[t[3]][3]===id).length)
 }
}
const coast=['main','porch','steps','hut','turn','leave']
let pack=null,files=new Map(),revision=0
export const localPack=()=>pack
export const localCue=name=>files.get(name)||null
function audio(s){
 if(typeof s!=='string'||s.length<128||s.length>12000000||/[^A-Za-z0-9+/=]/.test(s))throw Error('Invalid audio in briefing.p87')
 return s
}
function text(s){
 if(typeof s!=='string'||s.length>512||s.includes('<')||s.includes('>'))throw Error('Invalid captions in briefing.p87')
 return s
}
async function readBriefing(file){
 if(file.size>16000000)throw Error('Unexpected briefing file size')
 const f=JSON.parse(await file.text())
 if(f?.format!=='local-game-1')throw Error('Unrecognised briefing.p87')
 const cueAudio={},captions={}
 for(const k of coast)cueAudio[k]=audio(f.cueAudio?.[k])
 for(const [id,n] of roles){
  const s=text(f.captions?.[id])
  if(s.split('  –  ').length!==n)throw Error('Incompatible dialogue version')
  captions[id]=s
 }
 const briefing=clips.map((c,i)=>c.c.map((_,j)=>text(f.briefing?.[i]?.[j])))
 return {lines:audio(f.lines),cueAudio,captions,briefing}
}
function release(){
 for(const url of files.values())URL.revokeObjectURL(url)
 files.clear();pack=null
}
export function libraryPanel(container,changed){
 const box=document.createElement('section')
 box.className='library'
 box.innerHTML='<div class="meta gold">Local recordings · Optional</div><div id="sound-status" role="status"></div><div class="libraryButtons"><button id="choose-folder" type="button">Choose cues folder</button><button type="button" id="detach">Disconnect</button></div><input type="file" multiple webkitdirectory hidden aria-label="Local cues folder"><small>Files stay on this device. Select the folder again after reloading the page.</small>'
 const status=box.querySelector('#sound-status'),input=box.querySelector('input'),clear=box.querySelector('#detach'),choose=box.querySelector('#choose-folder')
 function show(error){
  status.dataset.ready=String(!!(files.size||pack))
  status.textContent=error||(!files.size&&!pack?'The game includes captions, effects and ambient sound. Select your local cues folder to add recorded audio.':(files.size?files.size+' of '+expected.size+' campaign tracks connected. ':'No campaign tracks. ')+(pack?'Briefing and matching captions connected.':'Add briefing.p87 for Level 01 and matching captions.'))
  clear.hidden=!files.size&&!pack
  choose.disabled=false
 }
 show()
 choose.onclick=()=>input.click()
 clear.onclick=()=>{revision++;release();show();changed()}
 input.onchange=async()=>{
  if(!input.files.length)return
  const request=++revision
  try{
   choose.disabled=true
   status.textContent='Checking local cues…'
   const local=new Map()
   let overlay=null
   for(const file of input.files){
    if(file.webkitRelativePath&&file.webkitRelativePath.split('/').length!==2)continue
    const name=file.name.toLowerCase()
    if(name==='briefing.p87')overlay=file
    else if(name.endsWith('.mp3')&&expected.has(name.slice(0,-4))&&file.size>0)local.set(name.slice(0,-4),file)
   }
   if(!local.size&&!overlay)throw Error('No recognised cues. Choose the cues folder inside the game folder.')
   const next=overlay?await readBriefing(overlay):null
   if(request!==revision||!box.isConnected)return
   release();pack=next
   for(const [name,file] of local)files.set(name,URL.createObjectURL(file))
   changed();show()
  }catch(e){show(e instanceof SyntaxError?'Unable to read briefing.p87.':e.message)}
  finally{input.value=''}
 }
 container.querySelector('h2').after(box)
}
