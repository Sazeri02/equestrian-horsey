import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pair} from '../web/pair'
import {schooling,xc,ring,dressage} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {V} from '../web/mesh'

const loader=new GLTFLoader(),wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
const models=await Promise.all(['/thalia.glb','/thalia-lite.glb'].map(p=>loader.loadAsync(p)))
const angles=(p:T.Vector3,a:T.Vector3,b:T.Vector3)=>a.clone().sub(p).angleTo(b.clone().sub(p))*180/Math.PI

// Sample both actual surfaces in boot-local space. All points are carried by
// the same rigid foot transform. Include the earlier shoe for a matched test.
function gap(shoe:T.Group){
 shoe.updateMatrixWorld(true)
 const old=shoe.children.length>2,sole=shoe.children[old?1:0],tread=shoe.children[old?4:1]
 const values=[]
 for(const x of [.086,.099,.112])for(const z of [-.028,0,.028]){
  const lower=new T.Raycaster(V(x,-.2,z),V(0,1,0)).intersectObject(sole,true)[0]
  const upper=new T.Raycaster(V(x,-.036,z),V(0,-1,0)).intersectObject(tread,true)[0]
  if(!lower||!upper)throw Error('Open sole at '+x+', '+z)
  values.push(1000*(lower.point.y-upper.point.y))
 }
 return values
}
async function measure(id:string,low:boolean){
 const course=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
 const data=await (await fetch('./traces/'+id+'.json')).json();data.c=course
 const ride=new Run(wasm,course,0,data.help,0,0,data)
 const actor=pair(models[+low].scene,0,course.mode,low,course)
 const contacts=actor.limbs.flatMap(l=>gap(l.shoe))
 const first=id==='xc'?20500:id==='c'?2200:0
 const last=Math.min(ride.rec.ticks-1,first+(id==='school'?5767:id==='test'?2400:1800))
 const poses=[],samples=new Map<number,number[]>()
 const summary:Record<string,{min:number,max:number,minAt:number,maxAt:number}>={}
 let tick=0,count=0
 const take=(key:string,val:number)=>{
  if(!Number.isFinite(val))throw Error('Invalid '+key+' at '+tick)
  const rec=summary[key]??={min:val,max:val,minAt:tick,maxAt:tick}
  if(rec.min>val){rec.min=val;rec.minAt=tick}
  if(rec.max<val){rec.max=val;rec.maxAt=tick}
 }
 const snapshot=()=>{
  const trace=[...actor.face.position.toArray(),...actor.torso.position.toArray()]
  actor.rider.traverse(o=>{
   if(o instanceof T.Mesh&&o.name.includes('garment'))trace.push(...o.geometry.attributes.position.array)
  })
  return trace
 }
 ride.seek(first)
 const marked=id==='school'?[0,433,625,675,716,723,1270,1292,1306]:[first,first+664,first+1555]
 let prev:number[]=[]
 for(tick=first;tick<=last&&!ride.finished;tick++){
  const s=ride.s
  actor.pose(s,s[0]/120,0,ride.landingAt());count++
  const back=actor.bones[0].matrix.clone().invert()
  // The static top of the centre seat is at 1.614 + .059 m. This
  // measures the pelvis reference height, not cloth or tissue pressure.
  const seat=actor.torso.position.clone().applyMatrix4(back)
  const hipAbove=1000*(seat.y-1.673)
  const head=actor.face.position.clone().applyMatrix4(back)
  take('hipAbove',hipAbove)
  for(const [i,l] of actor.limbs.entries()){
   const knee=angles(l.shin.position,l.thigh.position,l.shoe.position)
   const elbow=angles(l.sleeve.position,l.arm.position,l.hand.position)
   const ankle=l.shoe.position.clone().applyMatrix4(back)
   const eye=l.shoe.children.length>2?V(.098,.062,.069*(i?1:-1)):V(.15,.086,0)
   const target=eye.applyQuaternion(l.shoe.quaternion).add(l.shoe.position)
   const tip=V(0,l.leather.scale.y,0).applyQuaternion(l.leather.quaternion).add(l.leather.position)
   const error=1000*target.distanceTo(tip)
   const extension=1000*l.hand.position.distanceTo(actor.reins[i][0].first)
   take('leatherEnd',error);take('handToBit',extension);take('knee',knee);take('elbow',elbow)
   take('ankleHeight',ankle.y)
   // Pitch towards the toe measured in shoe coordinates.
   const localShin=l.shin.position.clone().sub(l.shoe.position).applyQuaternion(l.shoe.quaternion.clone().invert())
   take('shank',Math.atan2(localShin.x,localShin.y))
   take('heelAngle',l.shoe.rotation.z*180/Math.PI)
   if(marked.includes(tick))poses.push({tick,i,hipAbove,knee,elbow,ankle:ankle.toArray(),head:head.toArray(),extension})
  }
  const now=snapshot()
  if(prev.length) {
   let max=0
   for(let j=6;j<now.length;j+=3)max=Math.max(max,(now[j]-prev[j])**2+(now[j+1]-prev[j+1])**2+(now[j+2]-prev[j+2])**2)
   take('clothMotion',Math.sqrt(max))
  }
  if(marked.includes(tick))samples.set(tick,now)
  prev=now
  ride.step(empty())
 }
 for(const [t,earlier] of [...samples].reverse()){
  ride.seek(t);actor.pose(ride.s,t/120,0,ride.landingAt())
  const now=snapshot()
  if(earlier.some((v,j)=>now[j]!==v))throw Error('Rewind mismatch at '+t)
 }
 return {id,low,count,contacts,poses,summary,scalars:prev.length,rewinds:samples.size}
}
Object.assign(window,{measure})
