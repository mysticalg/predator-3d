// Four subdivisions per original edge. Shared edges share the same sample,
// including when the jaw and eyelids move. No external skin textures are used.
let topology
export function refined(tri){
 if(topology)return topology
 let faces=tri,edges=[]
 for(let pass=0;pass<2;pass++){
  const midpoint=new Map(),out=[]
  function split(a,b){
   const key=a<b?a*65536+b:b*65536+a
   if(!midpoint.has(key)){
    midpoint.set(key,468+edges.length/2)
    edges.push(a,b)
   }
   return midpoint.get(key)
  }
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   const p=split(a,b),q=split(b,c),r=split(c,a)
   out.push(a,p,r,b,q,p,c,r,q,p,q,r)
  }
  faces=out
 }
 return topology={faces,edges}
}

export function paintMesh(T,g,data,source){
 const {faces,edges}=refined(data.tri),n=g.attributes.position.count
 const total=n+edges.length/2
 const actual=i=>i<468?i:n+i-468
 const triangles=faces.map(actual).concat(Array.from(g.index.array.subarray(data.tri.length)))
 const positions=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage)
 const fade=new Float32Array(total),normal=new Float32Array(total*3),ink=new Float32Array(total*3)
 positions.array.set(g.attributes.position.array)
 fade.set(g.attributes.fade.array)
 normal.set(g.attributes.normal.array)
 const c=new T.Color(),pairs=new Uint16Array(edges.length)
 for(let i=0;i<edges.length;i++)pairs[i]=actual(edges[i])
 for(let i=0;i<source.paint.length;i++){
  const code=source.paint[i]
  c.setRGB((code>>11)/31,((code>>5)&63)/63,(code&31)/31,T.SRGBColorSpace).toArray(ink,actual(i)*3)
 }
 for(let i=468;i<n;i++){
  const rim=data.edge[(i-468)%data.edge.length]*3
  ink.set(ink.subarray(rim,rim+3),i*3)
 }
 for(let i=0;i<pairs.length;i+=2){
  const k=n+i/2,l=pairs[i],r=pairs[i+1]
  fade[k]=(fade[l]+fade[r])*.5
  for(let j=0;j<3;j++)normal[k*3+j]=(normal[l*3+j]+normal[r*3+j])*.5
 }
 g.setIndex(triangles)
 g.setAttribute('position',positions)
 g.setAttribute('normal',new T.BufferAttribute(normal,3))
 g.setAttribute('fade',new T.BufferAttribute(fade,1))
 g.setAttribute('color',new T.BufferAttribute(ink,3))
 g.normalizeNormals()
 const animate=()=>{
  const p=positions.array
  for(let i=0,dest=n*3;i<pairs.length;i+=2,dest+=3){
   const l=pairs[i]*3,r=pairs[i+1]*3
   p[dest]=(p[l]+p[r])*.5
   p[dest+1]=(p[l+1]+p[r+1])*.5
   p[dest+2]=(p[l+2]+p[r+2])*.5
  }
  positions.needsUpdate=true
 }
 animate()
 return {positions,animate}
}
