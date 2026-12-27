import * as T from 'three'
import {V,C,group,flat,mat,mesh,cyl,stick,box,ell,glow,rope,batch,PI,TAU,sin,cos,mix,clamp,geo,seed,max,min} from './geom.js'
const metal=0x536272,ink=0x1f2c38,steel=0x8b9da3
export function orbitScene(w){
 const {scene,lightMap:L}=w,r=seed(804)
 scene.background=C(0x010308)
 const sun=new T.DirectionalLight(0xdbf4ff,3.841);sun.position.set(-15,6,-2);scene.add(sun,new T.HemisphereLight(0x9cb8d1,0x44699a,1.14))
 for(let k=0;k<3;k++){
  const pos=[],colors=[]
  for(let i=0;i<[15700,2310,386][k];i++){
   let a=TAU*r(),b=Math.acos(r()*2-1),d=494+r()*421
   let pt=V(sin(a)*sin(b),cos(b),cos(a)*sin(b)).multiplyScalar(d)
   pos.push(...pt.toArray());let c=C([0xd6e4ff,0xfff1cb,0xa6bff6][Math.floor(3*r())]).multiplyScalar((.11+k*.17)+r()*.56)
   colors.push(...c.toArray())
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  scene.add(new T.Points(g,new T.PointsMaterial({size:[.77,1.15,1.67][k],sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.825})))
 }
 const earth=group(scene,0,-212,-248);earth.rotation.z=.249
 const world=new T.ShaderMaterial({
  vertexShader:`varying vec3 g;varying vec3 rel;varying vec3 n;
   void main(){g=normalize(position);vec4 w=modelMatrix*vec4(position,1.);rel=cameraPosition-w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 g;varying vec3 rel;varying vec3 n;
   float h(vec3 a){a=fract(a*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float value(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
   float fb(vec3 p){float a=.53,b=0.;for(int i=0;i<6;i++){b+=a*value(p);a*=.49;p=p.yzx*2.147+vec3(-2.,4.,1.);}return b;}
   void main(){
    vec3 p=normalize(g);float d=fb(p*4.3);float l=smoothstep(.48,.529,d);
    vec3 ocean=vec3(.006,.027,.074),land=vec3(.028,.078,.073);
    vec3 c=mix(ocean,land,l);
    float cloud=fb(vec3(1.01,2.98,1.12)*p*13.+d*3.4);
    c=mix(c,vec3(.35,.46,.67),smoothstep(.43,.741,cloud));
    float light=smoothstep(-.27,.41,dot(normalize(n),normalize(vec3(-.75,.659,-.34))));
    float fres=pow(1.-max(0.,dot(normalize(rel),normalize(n))),2.63);
    c=c*(.023+light*.823)+fres*vec3(.097,.283,.66)*(.294+light);
    c+=smoothstep(.711,.989,fres)*vec3(.233,.38,.643);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 mesh(earth,new T.SphereGeometry(213,124,84),world)
 const air=new T.ShaderMaterial({side:T.BackSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,vertexShader:`varying vec3 n; varying vec3 rel;void main(){vec4 v=modelViewMatrix*vec4(position,1.);rel=normalize(v.xyz);n=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 n;varying vec3 rel;void main(){float p=clamp(dot(normalize(rel),normalize(n))*5.21,0.,1.);gl_FragColor=vec4(.16,.41,1.,p*p*.77);}`})
 mesh(earth,new T.SphereGeometry(216.71,124,84),air)
 w.earth=earth
 const craft=w.craft=group(scene),pod=w.pod=group(scene)
 const nickel=mat(0x718099,{roughness:.338,metalness:.34})
 ell(craft,nickel,0,.14,.013,1.516,.617,2.652,32)
 ell(craft,ink,0,.519,.528,1.27,.524,1.492,24)
 ell(craft,nickel,0,.707,.299,1.206,.473,1.558,24)
 ell(craft,metal,0,-.349,-.103,1.222,.442,1.852,24)
 ell(craft,ink,0,-.66,-.188,.827,.357,1.313,20)
 for(let s of [-1,1]){
  ell(craft,metal,1.367*s,-.249,.354,1.546,.184,1.037,26).rotation.y=s*.325
  ell(craft,steel,2.243*s,-.148,.671,.355,.4,1.212,20)
  ell(craft,ink,2.241*s,-.149,1.299,.331,.349,.756,20)
  stick(craft,metal,V(2.242*s,-.152,1.69),V(2.242*s,-.152,1.947),.391,.317,20)
  for(let j=0;j<5;j++)stick(craft,j%2?ink:steel,V(2.242*s,-.152,.3+j*.16),V(2.242*s,-.152,.357+j*.16),.409,.443,20)
  let exhaust=flat(0xb7faff)
  stick(craft,exhaust,V(2.242*s,-.152,1.978),V(2.242*s,-.152,2.018),.245,.242,18)
  glow(craft,L,0x75dbff,s*2.242,-.151,2.069,1.98,.867)
  for(let i=0;i<12;i++){
   const k=i/11*2.67-.875
   ell(craft,ink,s*1.139*cos(k),.539,.55+1.361*sin(k),.066,.12,.091)
   ell(craft,flat(0xf1c883),s*1.207*cos(k),.545,.551+1.44*sin(k),.026,.036,.029)
  }
  for(let i=0;i<7;i++)box(craft,i%2?steel:ink,s*1.119,-.104,-.988+i*.349,.297,.409,.146,.04,0,s*.253)
  rope(craft,steel,[V(s*.39,.017,-2.069),V(1.378*s,-.024,-1.477),V(2.728*s,-.131,.57)],.051)
 }
 for(let i=0;i<6;i++)ell(craft,metal,0,.887,-.717+i*.246,.58,.288,.08,20)
 batch(craft)
 ell(pod,nickel,0,0,0,.521,.416,.928,22)
 for(let j=0;j<4;j++)stick(pod,ink,V(0,0,-.25+j*.23),V(0,0,-.19+j*.23),.494,.496,18)
 glow(pod,L,0xefa96b,0,0,.889,1.61,.791)
 w.wake=ell(pod,flat(0xfba36e,{transparent:true,opacity:.59,blending:T.AdditiveBlending}),0,0,2.26,.353,.307,2.093,16)
 w.flare=glow(scene,L,0xff9c5c,0,0,0,5,.73)
}
export function flyOrbit(g){
 const {w,stage:s,t,progress,travel,cam,p}=g,c=w.craft,k=w.pod,u=clamp(progress)
 w.earth.rotation.y=.16+t*.00066
 c.position.set(g.lateral*.57+sin(t*.53)*.13,2.61-.017*travel,-.546*travel)
 c.rotation.set(.066+.039*sin(t*.96),.043*cos(t),-g.bank*.425)
 k.visible=w.flare.visible=s>0
 if(s===1){k.position.copy(c.position).add(V(0,-1.18,-.253));w.wake.visible=false;w.flare.visible=false}
 if(s>=2){
  k.position.copy(c.position).add(V(g.lateral*.23,-1.21-19*u-15*u*u,-.36-57*u))
  k.rotation.set(-.524,.031,-.18+u*6.81);w.wake.visible=true
  w.flare.position.copy(k.position);w.flare.material.opacity=.31+u*.48
 }
 const follow=s===2?k:c,center=follow.position
 const base=s===2?V(2.14,2.72,8.38):V(2.63,2.24,10.03)
 if(g.external)base.set(6.48,1.82,7.46)
 cam.position.copy(center).add(base.applyAxisAngle(V(0,1,0),-p.yaw))
 cam.position.y+=p.pitch*5.5
 const target=center.clone().add(V(.2,-.122,-.59))
 cam.lookAt(target);cam.rotateZ(-.21+.19*clamp(t/18));cam.fov=54-p.zoom*18
 g.target.copy(s===1?k.position:stagePoint(center,s))
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
}
const stagePoint=(pos,s)=>pos.clone().add(V(0,s===2?-5:-.86,-26))
