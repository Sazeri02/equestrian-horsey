// A stackless binary tree over the large triangles in the stands. All
// points, face normals and lighting are already in arena coordinates.
// Build once after baking the daylight and the first diffuse bounce.
import * as T from 'three'

type Face={centre:T.Vector3,low:T.Vector3,high:T.Vector3,a:T.Vector3,u:T.Vector3,v:T.Vector3,tint:T.Color}
type Light={sun:T.Vector3,night:boolean,late:boolean,soft:boolean}
export const rowWidth=1024
export const rayBudget=512

// A long roof beam can cross many bays. Sorting by its midpoint alone
// makes both subtrees nearly as wide as the arena. Use binned surface
// area costs to isolate broad spans from rows of shorter surfaces.
function partitioner(faces:Face[]){
 const bins=12
 const bounds=Array.from({length:bins},()=>new T.Box3())
 const n=new Int32Array(bins),tail=new Float64Array(bins)
 const extent=new T.Box3(),span=new T.Vector3()
 function area(){
  extent.getSize(span)
  return span.x*span.y+span.x*span.z+span.y*span.z
 }
 return (start:number,count:number)=>{
  if(count===2)return 1
  const stop=start+count
  let cost=Infinity,chosen=-1,plane=0
  const centres=new T.Box3()
  for(let i=start;i<stop;i++)centres.expandByPoint(faces[i].centre)
  for(let axis=0;axis<3;axis++){
   const first=centres.min.getComponent(axis),length=centres.max.getComponent(axis)-first
   if(length<.001)continue
   for(const b of bounds)b.makeEmpty()
   n.fill(0)
   const scale=bins/length
   for(let i=start;i<stop;i++){
    const f=faces[i]
    const id=Math.min(bins-1,Math.floor((f.centre.getComponent(axis)-first)*scale))
    n[id]++
    bounds[id].expandByPoint(f.low).expandByPoint(f.high)
   }
   extent.makeEmpty()
   let size=0
   for(let i=bins-1;i>0;i--){
    extent.union(bounds[i])
    size+=n[i];tail[i]=size*area()
   }
   extent.makeEmpty()
   size=0
   for(let i=0;i<bins-1;i++){
    if(!n[i])continue
    extent.union(bounds[i])
    size+=n[i]
    const candidate=area()*size+tail[i+1]
    if(candidate<cost){
     cost=candidate;chosen=axis;plane=first+(i+1)/scale
    }
   }
  }
  if(chosen<0)return count>>1
  let left=start
  for(let i=start;i<stop;i++)if(faces[i].centre.getComponent(chosen)<plane){
   const f=faces[i];faces[i]=faces[left];faces[left++]=f
  }
  return left>start&&left<stop?left-start:count>>1
 }
}

export function mirrorTree(roots:T.Group[],light:Light){
 const sun=light.sun.clone().normalize(),faces:Face[]=[]
 const key=new T.Color(light.night?0xdce5ff:light.late?0xffbf79:0xffedd4)
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone(),u=a.clone(),v=a.clone()
 const faceColor=new T.Color()
 for(const root of roots)for(const part of root.children){
  if(!(part instanceof T.Mesh))continue
  const geo=part.geometry as T.BufferGeometry
  const {position:p,color:t}=geo.attributes,indices=geo.index?.array
  if(!indices||!t)continue
  for(let j=0;j<indices.length;j+=3){
   const i=indices[j],k=indices[j+1],l=indices[j+2]
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l)
   if(Math.max(a.y,b.y,c.y)<1)continue
   u.subVectors(b,a);v.subVectors(c,a)
   n.crossVectors(u,v)
   // Treat the smallest rails, individual seat legs and tiny trim as
   // below the angular resolution of a reflection from across the ring.
   if(n.lengthSq()<.64)continue
   // Minimum altitude of about 25 cm also excludes long narrow rods.
   if(n.lengthSq()<.065*Math.max(u.lengthSq(),v.lengthSq(),b.distanceToSquared(c)))continue
   n.normalize()
   const beam=(light.night?.6:light.soft?.5:light.late?1.12:1.28)*Math.max(0,n.dot(sun))
   const fill=light.night?.25:.39+.127*n.y
   faceColor.setRGB((t.getX(i)+t.getX(k)+t.getX(l))/3,(t.getY(i)+t.getY(k)+t.getY(l))/3,(t.getZ(i)+t.getZ(k)+t.getZ(l))/3)
   const low=a.clone().min(b).min(c),high=a.clone().max(b).max(c)
   faces.push({a:a.clone(),u:u.clone(),v:v.clone(),low,high,
    centre:low.clone().lerp(high,.5),
    // The luminous diffuser in front of each lamp has its own
    // radiance, even when the steel housing behind it is in shadow.
    tint:root.userData.galleryLamps?faceColor.clone().multiplyScalar(3.45):key.clone().multiplyScalar(beam).addScalar(fill).multiply(faceColor)})
  }
 }
 if(!faces.length)return
 // Two RGBA texels for each node. The fourth components encode the
 // escape address and the leaf payload (or zero for an internal node).
 // Descending to the first child is always a two-texel step.
 const payload=2*(2*faces.length-1),size=payload+3*faces.length
 const rows=Math.ceil(size/rowWidth)
 const data=new Float32Array(rows*rowWidth*4)
 let cursor=0,depth=0
 const low=new T.Vector3(),high=new T.Vector3()
 const divide=partitioner(faces)
 const emit=(start:number,count:number,level:number)=>{
  const node=cursor
  cursor+=2
  depth=Math.max(depth,level)
  low.setScalar(Infinity);high.setScalar(-Infinity)
  for(let j=start;j<start+count;j++){
   low.min(faces[j].low);high.max(faces[j].high)
  }
  low.addScalar(-.002).toArray(data,4*node)
  high.addScalar(.002).toArray(data,4*node+4)
  if(count===1){
   const id=payload+3*start,f=faces[start]
   data[4*node+7]=id
   f.a.toArray(data,id*4);data[id*4+3]=f.tint.r
   f.u.toArray(data,id*4+4);data[id*4+7]=f.tint.g
   f.v.toArray(data,id*4+8);data[id*4+11]=f.tint.b
  }else{
   const left=level>=30?count>>1:divide(start,count)
   emit(start,left,level+1)
   emit(start+left,count-left,level+1)
  }
  data[4*node+3]=cursor===payload?-1:cursor
 }
 emit(0,faces.length,1)
 const texture=new T.DataTexture(data,rowWidth,rows,T.RGBAFormat,T.FloatType)
 texture.name='Gallery triangle tree'
 texture.needsUpdate=true
 return {texture,depth,faces:faces.length,nodes:cursor/2}
}
