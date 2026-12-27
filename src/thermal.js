import * as T from 'three'
import {V,C,group,mesh,clamp,mix,sin,cos,abs,PI,ell,stick} from './geom.js'
import {stitch} from './patrol.js'
const heatObjects=3
const clamp01=clamp
const hot=obj=>obj.traverse(o=>{if(o.isMesh&&!o.material?.transparent)o.layers.enable(heatObjects)})
// A second depth-tested pass writes a heat signal into the foreground pixels
// of the same scene. Trees and walls occlude heat sources.
export class ThermalCamera{
 constructor(){
  this.temp=new T.WebGLRenderTarget(16,16,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
  this.m=new T.ShaderMaterial({
   vertexShader:`varying vec3 surface; varying vec3 uvw;
    void main(){
     vec4 p=vec4(position,1.);vec3 n=normal;
     #ifdef USE_INSTANCING
     p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
     #endif
     surface=normalMatrix*n;uvw=p.xyz;
     gl_Position=projectionMatrix*modelViewMatrix*p;
    }`,
   fragmentShader:`varying vec3 surface;varying vec3 uvw;
    void main(){
     vec3 n=normalize(surface);
     float heat=.39+.396*abs(n.z)+.103*n.y+.056*sin(uvw.y*38.)*cos(uvw.x*45.);
     gl_FragColor=vec4(heat,.003,.002,.4);
    }`,
   side:T.DoubleSide,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})
  this.quad=new T.Scene()
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,5);this.camera.position.z=1
  this.pal=new T.ShaderMaterial({uniforms:{img:{value:this.temp.texture},tick:{value:0},red:{value:0},pixel:{value:new T.Vector2()}},depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 point;void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 point;uniform sampler2D img;uniform float tick;uniform float red;uniform vec2 pixel;
   float noise(vec2 p){vec3 a=fract(p.xyx*vec3(.113,.0971,.0911));a+=dot(a,a.yzx+27.901);return fract((a.x+a.y)*a.z);}
   vec3 hue(float t){
    vec3 p=mix(vec3(.004,.002,.018),vec3(.032,.053,.43),smoothstep(.0,.191,t));
    p=mix(p,vec3(.068,.183,.976),smoothstep(.15,.353,t));
    p=mix(p,vec3(.3,.638,.999),smoothstep(.358,.457,t));
    p=mix(p,vec3(.377,.95,.251),smoothstep(.432,.535,t));
    p=mix(p,vec3(.986,.381,.067),smoothstep(.531,.626,t));
    p=mix(p,vec3(.94,.037,.076),smoothstep(.614,.761,t));
    p=mix(p,vec3(.99,.36,.796),smoothstep(.735,.854,t));
    return mix(p,vec3(.878,.788,1.),smoothstep(.866,.971,t));
   }
   float value(vec4 c){return c.a<.71?c.r:clamp(pow(dot(c.rgb,vec3(.24,.62,.14)),.6)*.484,.0,.395);}
   void main(){
    vec2 uv=point+.00041*vec2(sin(tick*6.+point.y*24.),cos(point.x*16.+tick*7.));
    float grit=noise(floor(gl_FragCoord.xy*.673)+floor(tick*12.));
    float t=value(texture2D(img,uv))*.66;
    t+=.085*(value(texture2D(img,uv+vec2(pixel.x,0.)))+value(texture2D(img,uv-vec2(pixel.x,0.)))+value(texture2D(img,uv+vec2(0.,pixel.y)))+value(texture2D(img,uv-vec2(0.,pixel.y))));
    vec3 col=hue(t+(grit-.5)*.064);
    col*=.95+.046*sin(gl_FragCoord.y*3.135)-.79*dot(point-.5,point-.5);
    if(red>.5){
     float r=clamp(t*1.24+(grit-.5)*.071,.01,1.);
     col=mix(vec3(.106,.003,.042),vec3(1.,.115,.212),r*r);
     col*=.872+.117*sin(gl_FragCoord.y*3.142)-.7*dot(point-.5,point-.5);
     gl_FragColor=vec4(col,1.);
     return;
    }
    float x=(point.x-.073)*109.,y=(point.y-.5)*21.;
    if(abs(y)<7.98&&abs(x)<1.05){
     float n=floor(y),phase=floor(tick*2.53);
     float bars=step(abs(fract(y)-.5),.101)*step(abs(x),.35+noise(vec2(n,phase))*.646);
     float cut=step(abs(abs(x)-.315),.093)*step(abs(fract(y)-.42),.217);
     col=mix(col,vec3(.811,.022,.013),max(bars,cut)*.92);
    }
    gl_FragColor=vec4(col,1.);
   }`})
  this.quad.add(new T.Mesh(new T.PlaneGeometry(2,2),this.pal))
 }
 draw(r,g,cam,field){
  const w=g.w,scene=w.scene
  const size=r.getDrawingBufferSize(new T.Vector2())
  this.temp.setSize(Math.round(size.x*.771),Math.round(size.y*.771))
  const original=cam.layers.mask,bg=scene.background,over=scene.overrideMaterial,target=r.getRenderTarget(),old=r.autoClear
  r.autoClear=false
  try{
   r.setRenderTarget(this.temp);r.clear()
   r.render(scene,cam)
   scene.background=null;scene.overrideMaterial=this.m;cam.layers.set(heatObjects)
   r.render(scene,cam)
   this.pal.uniforms.red.value=field.redView?1:0
   this.pal.uniforms.tick.value=g.t;this.pal.uniforms.pixel.value.set(1.7/size.x,1.7/size.y)
   r.setRenderTarget(target);r.clear();r.render(this.quad,this.camera)
  }finally{
   scene.background=bg;scene.overrideMaterial=over;cam.layers.mask=original;r.setRenderTarget(target);r.autoClear=old
  }
 }
}
function hand(w){
 const a=group(w.scene)
 const skin=0x624637
 ell(a,skin,0,0,0,.128,.158,.05)
 for(let i=0;i<5;i++){
  const angle=(i-1.991)*.416,l=i===4?.23:.347-abs(i-2)*.029
  let p=V(.057*(i-2),i===4?-.049:.037,0),q=V(sin(angle)*l,cos(angle)*l,.026)
  let mid=p.clone().lerp(q,.57);mid.z+=.016
  stick(a,skin,p,mid,.04,.029,8);stick(a,skin,mid,q,.031,.021,8)
  ell(a,skin,...q.toArray(),.02,.023,.025)
 }
 stick(a,skin,V(0,-.098,0),V(-.156,-.531,.107),.091,.127)
 stitch(a);hot(a);a.visible=false
 return a
}
export function markHeat(g,heroes){
 for(let a of [...g.w.actors.map(a=>a.obj),...Object.values(heroes)]){
  if(g.zone==='falls'||g.zone==='build'||g.zone==='bow')continue
  hot(a)
 }
 if(g.w.hunter)hot(g.w.hunter)
 if(g.zone==='valley')g.w.thermalHand=hand(g.w)
}
export function heatShot(field){
 const {g,cam,hero}=field,{w,active:a,voiceTime:t,p}=g
 const echo=g.zone==='valley'&&a.tag==='mimic',listen=a.tag==='echo',net=g.zone==='net'&&a.tag==='heat'&&t>5.77&&t<13.118
 if(!echo&&!net&&!listen)return false
 let progress=clamp(t/(a.b-a.a)),at=hero.position.clone().add(V(0,1.044,0))
 field.mode='dialogue';field.infrared=true
 if(w.hunter?.visible){field.showHunter=true;w.hunter.visible=false}
 if(listen){
  const palm=w.thermalHand,d=g.talking?.852+.141*sin(t*1.692):clamp(g.progress+.038)
  hero.visible=false
  cam.position.set(-4.27,6.875,-7.12)
  cam.lookAt(-4.411,5.973,-4.73);cam.fov=46-16*d
  palm.visible=true
  palm.position.copy(cam.position).add(V(.089*cos(g.t*.569),-.21+.138*d,-1.516).applyQuaternion(cam.quaternion))
  palm.rotation.copy(cam.rotation);palm.rotateY(.248+.579*sin(g.t*.81));palm.rotateZ(.453-.285*d)
 }else{
  const person=w.crew.find(a=>a.name===(net?'Anna':'Mac'))?.obj
  let focus=person?.position||hero.position
  const f=net?clamp((t-5.77)/7.25):progress
  const central=net||f>.393&&f<.77
  if(central)at.copy(focus).y+=1.037
  const head=at.clone().add(V(0,.497,0)),up=V(0,1,0)
  const offset=V(-3.13+2.07*f,2.56-.718*f,-3.25+f*.784)
  for(let j of [0,.736,-.812,1.49,-1.679,2.77]){
   const test=at.clone().add(offset.clone().applyAxisAngle(up,j))
   cam.position.copy(test)
   if(field.safe(head,test)&&field.safe(at,test))break
  }
  cam.lookAt(at);cam.fov=42.4-9.9*f
 }
 return true
}
