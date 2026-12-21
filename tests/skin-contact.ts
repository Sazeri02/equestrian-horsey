import * as T from 'three'
import {V} from '../web/mesh'

// Count distinct edges piercing non-adjacent triangles. Ignore
// contacts within 34 mm in the unposed skin so seams and small
// changes in topology don't dominate the sample.
export function crossings(h:T.SkinnedMesh,keep:(p:T.Vector3)=>boolean){
 const {index,attributes:{position:p}}=h.geometry
 const rest=Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
 const posed=rest.map(()=>V())
 const faces:{i:number,j:number,k:number,b:T.Box3,centre:T.Vector3}[]=[]
 const edges:{i:number,j:number,mid:T.Vector3}[]=[]
 const used=new Set<number>()
 for(let n=0;n<index!.count;n+=3){
  const i=index!.getX(n),j=index!.getX(n+1),k=index!.getX(n+2)
  const centre=V().add(rest[i]).add(rest[j]).add(rest[k]).multiplyScalar(1/3)
  if(!keep(centre))continue
  used.add(i).add(j).add(k)
  faces.push({i,j,k,centre,b:new T.Box3()})
  for(const [a,b] of [[i,j],[j,k],[k,i]])if(a<b)edges.push({i:a,j:b,mid:rest[a].clone().lerp(rest[b],.5)})
 }
 const ray=new T.Ray(),box=new T.Box3(),hit=V(),bins=new Map<number,typeof faces>()
 const cell=(z:number)=>Math.floor(z*80)
 return ()=>{
  // Broad phase in 12.5 mm cells. Check each pair just once, in
  // the first overlapping cell in both dimensions.
  bins.clear()
  for(const i of used)h.getVertexPosition(i,posed[i])
  for(const f of faces){
   f.b.makeEmpty().expandByPoint(posed[f.i]).expandByPoint(posed[f.j]).expandByPoint(posed[f.k])
   for(let j=cell(f.b.min.z);j<=cell(f.b.max.z);j++)for(let y=cell(f.b.min.y);y<=cell(f.b.max.y);y++){
    const id=j+256*y
    if(!bins.has(id))bins.set(id,[])
    bins.get(id)!.push(f)
   }
  }
  let count=0
  for(const {i,j,mid} of edges){
   box.makeEmpty().expandByPoint(posed[i]).expandByPoint(posed[j])
   ray.origin.copy(posed[i])
   ray.direction.subVectors(posed[j],posed[i])
   const length=ray.direction.length()
   ray.direction.normalize()
   for(let s=cell(box.min.z);s<=cell(box.max.z);s++)for(let y=cell(box.min.y);y<=cell(box.max.y);y++)for(const f of bins.get(s+256*y)??[]){
    if(y!==Math.max(cell(f.b.min.y),cell(box.min.y)))continue
    if(!box.intersectsBox(f.b)||s!==Math.max(cell(f.b.min.z),cell(box.min.z)))continue
    if(i===f.i||i===f.j||i===f.k||j===f.i||j===f.j||j===f.k||mid.distanceToSquared(f.centre)<.034**2)continue
    if(!ray.intersectTriangle(posed[f.i],posed[f.j],posed[f.k],false,hit))continue
    const d=hit.distanceTo(ray.origin)
    if(d>1e-6&&d<length-1e-6)count++
   }
  }
  return count
 }
}
