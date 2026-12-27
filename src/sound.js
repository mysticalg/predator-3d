// Short synthesized effects and procedural environmental noise. Film audio stays in its own media element.
let ctx,master,noise,wind,vol=.68
export function activate(){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=vol;master.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  let d=noise.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  const buf=ctx.createBufferSource();buf.buffer=noise;buf.loop=true
  let lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=550
  wind=ctx.createGain();wind.gain.value=0
  buf.connect(lp).connect(wind).connect(master);buf.start()
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function volume(v){vol=v;if(master)master.gain.setTargetAtTime(v,ctx.currentTime,.03)}
export function ambient(v){if(wind)wind.gain.setTargetAtTime(v,ctx.currentTime,.127)}
function burst(type,f,end,amp,dur,delay=0,pan=0,q=1){
 if(!ctx||ctx.state!=='running')return
 const t=ctx.currentTime+delay,t2=t+dur,g=ctx.createGain(),p=ctx.createStereoPanner()
 let src,ctrl
 if(type==='noise'||type==='low'){
  src=ctx.createBufferSource();src.buffer=noise;src.loop=true
  const filter=ctx.createBiquadFilter();filter.type=type==='noise'?'bandpass':'lowpass';filter.Q.value=q;ctrl=filter.frequency
  src.connect(filter).connect(g)
 }else{src=ctx.createOscillator();src.type=type;ctrl=src.frequency;src.connect(g)}
 ctrl.setValueAtTime(f,t);ctrl.exponentialRampToValueAtTime(end,t2)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t2)
 p.pan.value=Math.min(1,Math.max(-1,pan));g.connect(p).connect(master)
 if(src.buffer)src.start(t,Math.random()*1.8);else src.start(t)
 src.stop(t2+.05)
}
export function sound(kind,pan=0,gain=1){
 const b=(t,a,f,v,d,x=0,q=1)=>burst(t,a,f,v*gain,d,x,pan,q)
 switch(kind){
 case 'step':b('low',257,88,.43,.172);b('noise',1344+Math.random()*1500,630,.165,.236);break
 case 'swim':b('noise',420,1537,.365,.486);b('low',290,175,.51,.31,.065);break
 case 'shot':b('noise',5400,822,.83,.16);b('low',1310,88,1.17,.48);b('sine',171,46,.426,.164);b('low',875,271,.324,.451,.122);break
 case 'reload':b('noise',2600,1133,.339,.124);b('noise',1923,577,.371,.217,.45);b('noise',4925,1952,.35,.125,1.143);b('low',1228,420,.74,.126,1.296);break
 case 'blast':b('low',1777,61,1.72,2.17);b('sine',141,29,.611,.91);b('noise',4538,112,.532,1.59,.144);break
 case 'laser':b('sawtooth',430,1623,.083,.487);b('noise',2181,5647,.16,.581);break
 case 'plasma':b('sawtooth',1178,62,.156,.399);b('noise',5411,213,.622,.75);break
 case 'arrow':b('noise',2855,641,.562,.29);b('triangle',323,94,.192,.139);break
 case 'thud':b('low',412,66,1.31,.383);b('noise',1139,877,.247,.194);break
 case 'wound':b('low',876,92,.856,.53);b('sine',113,47,.413,.475);break
 case 'tick':b('noise',1730,1491,.32,.077);b('sine',892,667,.079,.069);break
 case 'confirm':b('noise',1350,1138,.493,.088);b('triangle',942,961,.123,.154,.08);break
 case 'rotor':b('low',158,66,.631,.143);b('noise',457,206,.16,.117);break
 case 'hunter':for(let i=0;i<10;i++)b('noise',1590-i*41,202+i*27,.739,.11,i*(.049+i*.004),4);break
 case 'bird':b('sine',2759,3592,.023,.228);b('sine',3420,2349,.019,.137,.21);break
 case 'insects':b('noise',4220,4511,.11,.397,0,12);break
 }
}
