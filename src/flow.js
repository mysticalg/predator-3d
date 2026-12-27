import * as T from 'three'
import {V,C,mesh,mat,geo,group,seed,PI,sin,cos,abs,clamp} from './geom.js'
// More lateral samples around the valley floor. The water and the flight path share a spline.
export function streambed(w,t,river,home){
 const matFlow=new T.ShaderMaterial({
  uniforms:{phase:{value:0},ash:{value:home?1:0},fogTone:{value:w.scene.fog.color}},
  vertexShader:`varying vec3 wp;
   void main(){vec4 x=modelMatrix*vec4(position,1.);wp=x.xyz;gl_Position=projectionMatrix*viewMatrix*x;}`,
  fragmentShader:`varying vec3 wp;uniform float phase;uniform float ash;uniform vec3 fogTone;
   float hash(vec2 x){vec3 g=fract(x.xyx*vec3(.1031,.11369,.13787));g+=dot(g,g.yzx+19.19);return fract((g.x+g.y)*g.z);}
   float n(vec2 x){vec2 f=fract(x);x=floor(x);f=f*f*(3.-2.*f);
    return mix(mix(hash(x),hash(x+vec2(1,0)),f.x),mix(hash(x+vec2(0,1)),hash(x+vec2(1,1)),f.x),f.y);}
   void main(){
    float z=wp.z,c=9.41*sin(z*.0183)-8.4*cos(z*.0354)+5.7*cos(z*.00788);
    float x=wp.x-c;
    vec2 uv=vec2(x,z-.93*phase);
    float whorl=n(uv*vec2(.57,.239)),wave=n(uv*vec2(1.531,2.52)+vec2(.21*phase,0.));
    float streak=n(uv*vec2(2.147,.117)-whorl*.891);
    float ripple=sin(uv.x*4.+uv.y*2.39+whorl*3.)*.037+wave*.18;
    vec3 eye=normalize(cameraPosition-wp);
    float falloff=pow(clamp(1.-eye.y+ripple-.079,0.,1.),3.61);
    float skyray=clamp(.145+falloff*.77+.45*whorl+.23*ripple-.33*abs(x)*.219,0.,1.);
    vec3 bed=mix(vec3(.011,.027,.027),vec3(.053,.098,.087),whorl);
    vec3 sky=mix(vec3(.271,.396,.439),vec3(.436,.371,.269),ash);
    vec3 col=mix(bed,sky,skyray*.855);
    float foam=smoothstep(.746,.952,whorl*.38+streak*.51+wave*.351)*smoothstep(1.55,3.614,abs(x));
    float sun=pow(max(0.,dot(reflect(-eye,normalize(vec3((wave-.5)*.365,1.,(streak-.5)*.291))),normalize(vec3(-.38,.38,-1.)))),57.);
    col+=vec3(.76,.792,.67)*(foam*.65+sun*1.14);
    float d=distance(cameraPosition,wp);
    col=mix(col,fogTone,1.-exp(-.0000779*d*d));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const surface=mesh(t,new T.PlaneGeometry(100,1500),matFlow,0,-1.74,-610)
 surface.rotation.x=-PI/2
 let stone=geo('river-stone',()=>new T.DodecahedronGeometry(1,0))
 let stones=new T.InstancedMesh(stone,mat(0x484943,{roughness:.53}),810)
 let rnd=seed(79212),dummy=new T.Object3D()
 for(let i=0;i<stones.count;i++){
  let z=71-1241*rnd(),sign=rnd()<.5?1:-1
  let x=river(z)+sign*(3.381+rnd()*1.675)
  let h=.076+rnd()*.561
  dummy.position.set(x,-1.691-h*.18,z);dummy.scale.set(h,h*(.377+rnd()*.553),h*(1.08+rnd()))
  dummy.rotation.set(.198*rnd(),rnd()*PI,.419*rnd());dummy.updateMatrix()
  stones.setMatrixAt(i,dummy.matrix)
 }
 t.add(stones)
 w.updates.push(time=>matFlow.uniforms.phase.value=time)
}
