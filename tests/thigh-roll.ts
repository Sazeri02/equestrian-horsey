import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {visit,coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {cinematicModel} from '../web/detail'
import {V,withDetail} from '../web/mesh'
import './rig-canvas'

// Count distinct edges piercing non-adjacent triangles at the
// hamstring crease. Ignore contacts within 34 mm on the unposed
// skin so seams and small changes of topology don't bias the count.
function inspection(h:T.SkinnedMesh){
 const {index,attributes:{position:p}}=h.geometry
 const rest=Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
 const posed=rest.map(()=>V())
 const faces:{i:number,j:number,k:number,b:T.Box3,centre:T.Vector3}[]=[]
 const edges:{i:number,j:number,mid:T.Vector3}[]=[]
 const used=new Set<number>()
 for(let n=0;n<index!.count;n+=3){
  const i=index!.getX(n),j=index!.getX(n+1),k=index!.getX(n+2)
  const centre=V().add(rest[i]).add(rest[j]).add(rest[k]).multiplyScalar(1/3)
  if(centre.x>-.57||centre.y<.64||centre.y>1.274||Math.abs(centre.z)<.05)continue
  used.add(i).add(j).add(k)
  faces.push({i,j,k,centre,b:new T.Box3()})
  for(const [a,b] of [[i,j],[j,k],[k,i]])if(a<b)edges.push({i:a,j:b,mid:rest[a].clone().lerp(rest[b],.5)})
 }
 const ray=new T.Ray(),box=new T.Box3(),hit=V(),bins=new Map<number,typeof faces>()
 const cell=(z:number)=>Math.floor(z*80)
 return ()=>{
  bins.clear()
  for(const i of used)h.getVertexPosition(i,posed[i])
  for(const f of faces){
   f.b.makeEmpty().expandByPoint(posed[f.i]).expandByPoint(posed[f.j]).expandByPoint(posed[f.k])
   for(let j=cell(f.b.min.z);j<=cell(f.b.max.z);j++){
    if(!bins.has(j))bins.set(j,[])
    bins.get(j)!.push(f)
   }
  }
  let count=0
  for(const {i,j,mid} of edges){
   box.makeEmpty().expandByPoint(posed[i]).expandByPoint(posed[j])
   ray.origin.copy(posed[i])
   ray.direction.subVectors(posed[j],posed[i])
   const length=ray.direction.length()
   ray.direction.normalize()
   for(let s=cell(box.min.z);s<=cell(box.max.z);s++)for(const f of bins.get(s)??[]){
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

const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=visit(coursesAt(0)[3],0,0,false)
for(const mode of ['Performance','Balanced','Cinematic']){
 const low=mode==='Performance',raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 const actor=withDetail(low,()=>pair(mode==='Cinematic'?cinematicModel(scene):scene,0,0,low,c))
 const ride=new Run(wasm,c,0,0),count=inspection(actor.horse)
 const index=actor.horse.geometry.morphAttributes.position!.findIndex(d=>d.name==='Left thigh roll')
 assert(index>=0)
 let before=0,after=0
 while(ride.s[0]<814){
  const cmd=empty();cmd[6]=0
  if(ride.s[0]<3)cmd[5]=1
  ride.step(cmd)
  const s=ride.s,t=s[0]
  if(![738,742,750,774,786,798,806,814].includes(t))continue
  actor.pose(s,t/120,0,ride.landingAt(s),false,ride.prepared,ride.leanAt(s),ride.lookAt())
  actor.root.updateMatrixWorld(true)
  after+=count()
  actor.horse.morphTargetInfluences!.fill(0,index,index+2)
  before+=count()
 }
 console.log({mode,before,after})
 assert(before>100&&after<before*.12)
}
