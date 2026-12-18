import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pair} from '../web/pair'
import {schooling,xc,ring,dressage,terrain} from '../content/courses'
import {Run} from '../web/run'
import {empty,Sim} from '../web/sim'
import {V,clip} from '../web/mesh'
const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
const loader=new GLTFLoader()
const [full,compact]=await Promise.all(['thalia','thalia-lite'].map(n=>loader.loadAsync('/'+n+'.glb')))
type Peak={value:number,tick:number,leg:number}
function probe(horse:T.SkinnedMesh){
 const geom=horse.geometry,positions=geom.getAttribute('position'),index=geom.index!
 const edges:number[]=[],length:number[]=[],sampled=new Map<number,number>(),points:T.Vector3[]=[]
 const vec=(i:number)=>V().fromBufferAttribute(positions,i)
 function slot(i:number){
  if(!sampled.has(i)){sampled.set(i,points.length);points.push(V())}
  return sampled.get(i)!
 }
 for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
  const a=index.getX(i+j),b=index.getX(i+(j+1)%3)
  if(a>b)continue
  const p=vec(a),q=vec(b),l=p.distanceTo(q)
  if(l<.009||p.y>1.38||p.y<.13||Math.abs(p.x)<.29||Math.abs(p.z)<.076)continue
  edges.push(slot(a),slot(b));length.push(l)
 }
 return ()=>{
  sampled.forEach((k,i)=>horse.getVertexPosition(i,points[k]))
  const ratios=length.map((l,k)=>points[edges[2*k]].distanceTo(points[edges[2*k+1]])/l).sort((a,b)=>a-b)
  return {sampled:ratios.length,min:ratios[0],max:ratios.at(-1)!,q01:ratios[Math.floor(.01*ratios.length)],q99:ratios[Math.floor(.99*ratios.length)],tails:ratios.filter(d=>d<.5||d>1.5).length/ratios.length}
 }
}
async function inspect(id:string,low=false){
 const course=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
 const data=await (await fetch('./traces/'+id+'.json')).json();data.c=course
 const ride=new Run(wasm,course,0,data.help,0,0,data),actor=pair((low?compact:full).scene,0,course.mode,low,course)
 const peak:Record<string,Peak>={},samples:unknown[]=[],skins:unknown[]=[]
 const strain=probe(actor.horse),prev:T.Vector3[]=[],directions:T.Quaternion[]=[]
 const prior=new Map<string,T.Vector3>()
 const s=ride.s,first=id==='xc'?20500:id==='c'?2200:0
 const end=Math.min(ride.rec.ticks,first+(id==='school'?6000:id==='test'?2400:1800))
 ride.seek(first)
 let tick=first
 function take(label:string,v:number,i:number){
  if(!Number.isFinite(v))throw Error('Nonfinite '+label+' at '+tick)
  if(!(label in peak)||peak[label].value<v)peak[label]={value:v,tick,leg:i}
 }
 for(;tick<=end&&!ride.finished;tick++){
  actor.pose(s,s[0]/120,0,ride.landingAt())
  const snapshot:number[][]=[]
  const motion=(label:string,v:T.Vector3)=>{
   if(prior.has(label))take(label,v.distanceTo(prior.get(label)!),-1)
   prior.set(label,v.clone())
  }
  motion('hipMotion',actor.torso.position)
  for(const [i,leg] of actor.limbs.entries()){
   for(const [name,obj,len] of [['thigh',leg.thigh,.489],['shin',leg.shin,.457],['arm',leg.arm,.304],['sleeve',leg.sleeve,.284]] as const)
    take(name+'Stretch',Math.abs(obj.scale.y-len),i)
  }
  motion('tailTip',actor.tail.ends[4].clone().applyMatrix4(actor.bones[0].matrix))
  motion('helmet',actor.face.position)
  motion('headMotion',V(.029,.631,0).applyQuaternion(actor.torso.quaternion).add(actor.torso.position))
  motion('gripMotion',actor.limbs[0].hand.position)
  motion('mouthMotion',V(1.377,1.507,-.109).applyMatrix4(actor.head.matrix))
  motion('crestMotion',V(1.032,2.047,0).applyMatrix4(actor.head.matrix))
  if(s[0]>first&&s[19]>=0){
   const shoulder=actor.limbs[1].arm.position.clone()
   const local=shoulder.applyMatrix4(actor.bones[1].matrix.clone().invert())
   take('shoulderDepth',Math.max(0,1.52+.626*(local.x-.41)-local.y),1)
  }
  for(let i=0;i<4;i++){
   const side=i<2?-1:1,fore=i%2,z=.167*side,scope=fore?'fore':'hind'
   const H=fore?V(.569,1.238,z):V(-.691,1.338,z)
   const A=fore?V(.442,.965,z):V(-.48,.943,z)
   const B=fore?V(.62,.544,z):V(-.858,.575,z)
   const C=fore?V(.62,.178,z):V(-.784,.178,z)
   const m=actor.bones.slice(3+4*i,7+4*i).map(b=>b.matrix)
   const pts=[H,A,B,C].map((p,k)=>p.clone().applyMatrix4(m[k]))
   const slip=pts[0].distanceTo(H.clone().applyMatrix4(actor.bones[0].matrix))
   take(scope+'Socket',slip,i)
   for(let j=0;j<3;j++){
    const error=pts[j+1].distanceTo([A,B,C][j].clone().applyMatrix4(m[j]))
    take(scope+['Upper','Knee','Ankle'][j],error,i)
    const q=new T.Quaternion().setFromRotationMatrix(m[j]).normalize(),k=3*i+j
    if(prev[k]){
     take(scope+'Step'+j,pts[j].distanceTo(prev[k]),i)
     take(scope+'Rotation'+j,q.angleTo(directions[k])*180/Math.PI,i)
    }
    prev[k]=pts[j];directions[k]=q
   }
   // The last skin bone flexes at the pastern under load. Measure
   // contact on the rigid shoe, in its own local coordinates.
   const shoe=actor.feet[i].matrix
   const foot=V().applyMatrix4(shoe)
   const flat=V(s[48+4*i],s[49+4*i],s[50+4*i])
   if(fore&&course.mode===2&&s[4]>6.6&&flat.x<.56&&s[51+4*i]<.79){
    // During breakover compare the outer toe to the pre-roll terrain
    // plane. The sole centre is expected to move upwards off the ground.
    const sn=Math.sin(s[3]),cs=Math.cos(s[3])
    const h=(x:number,z:number)=>terrain(s[1]+sn*x+cs*z,s[2]+cs*x-sn*z)
    const {x,z:side}=flat
    const influence=clip(1-Math.max(0,flat.y+s[33]-h(x,side))/.14)
    const pitch=Math.atan2(h(x+.084,side)-h(x-.084,side),.168)*influence-s[51+4*i]
    const bank=Math.atan2(h(x,side-.07)-h(x,side+.07),.14)*influence
    const expected=V(.078,0,0).applyAxisAngle(V(0,0,1),pitch).applyAxisAngle(V(1,0,0),bank).add(flat)
    const point=V(.078,0,0).applyMatrix4(shoe)
    take('sole',point.distanceTo(expected),i)
   }else take('sole',foot.distanceTo(flat),i)
   snapshot.push(pts.flatMap(p=>p.toArray()))
  }
  if(id==='school'&&tick>=595&&tick<=765){
   samples.push({tick,at:s[19],height:s[16],points:snapshot,bones:tick%5?undefined:actor.bones.map(b=>b.matrix.toArray())})
   if(!(tick%5)){
    actor.root.updateMatrixWorld(true)
    const out=strain()
    skins.push({tick,...out})
    take('stretch99',out.q99,0);take('compressed01',1-out.q01,0);take('strainFraction',out.tails,0)
   }
  }
  ride.step(empty())
 }
 return {id,low,first,end,peak,samples,skins}
}
Object.assign(window,{inspect})

// Track the rendered upper hind segments for every release in five routes.
// Use the same model and activation times for the two simulation revisions.
async function releases(id:string,version:number){
 const course=id==='c'?ring[2]:id==='xc'||id==='return'?xc:schooling
 const data=await (await fetch('./traces/'+id+'.json')).json()
 data.version=version;data.c=course
 const ride=new Run(wasm,course,0,data.help,0,0,data),actor=pair(full.scene,0,course.mode,false,course)
 const rows=[]
 for(const {tick} of data.events.filter((e:{type:number})=>e.type===3)){
  ride.seek(tick-1)
  const joints=[actor.bones[3],actor.bones[11]]
  let previous:T.Quaternion[]=[],peak=0,first=0,at=tick,side=0
  for(let j=-1;j<=15;j++){
   actor.pose(ride.s)
   if(j===0&&ride.s[19]<0)throw Error('Missing takeoff at '+tick)
   const current=joints.map(b=>new T.Quaternion().setFromRotationMatrix(b.matrix).normalize())
   if(j>=0)current.forEach((q,i)=>{
    const degrees=q.angleTo(previous[i])*180/Math.PI
    if(j===0)first=Math.max(first,degrees)
    if(degrees>peak){peak=degrees;at=tick+j;side=i}
   })
   previous=current
   ride.step(empty())
  }
  rows.push({id,tick,first,peak,at,side})
 }
 return rows
}
Object.assign(window,{releases})

// CPU only. Batch timings avoid mistaking the browser's reduced-resolution
// clock for a measurement of a single sub-millisecond simulation tick.
async function cost(low:boolean){
 const rec=await (await fetch('./traces/school.json')).json()
 rec.c=schooling
 const rider=pair((low?compact:full).scene,0,0,low)
 const run=new Run(wasm,schooling,0,rec.help,0,0,rec),states=[]
 for(let i=0;i<1280;i++){
  run.step(empty())
  states.push(run.s.slice())
 }
 const animate=(s:Float32Array)=>{
  rider.pose(s);rider.root.updateMatrixWorld(true);rider.horse.skeleton.update()
 }
 for(let i=0;i<240;i++)animate(states[i])
 const timings={pose:numberList(),sim:numberList()}
 const simulation=new Sim(wasm,{...xc,spawn:[13,28],yaw:0})
 const save=simulation.snapshot()
 const inputs=states.slice(0,1024).map((_,i)=>{
  const v=empty()
  if(i<3)v[5]=1
  if(i>220)v[0]=.73
  return v
 })
 const noop=()=>{}
 for(let group=0;group<80;group++){
  const start=performance.now()
  for(let j=0;j<16;j++)animate(states[group*16+j])
  timings.pose.push((performance.now()-start)/16)
  const before=performance.now()
  for(const a of inputs)simulation.step(a,noop)
  timings.sim.push((performance.now()-before)/inputs.length)
  if(simulation.state[0]!==1024||simulation.state[29])throw Error("Incomplete simulation batch")
  simulation.restore(save)
 }
 return timings
}
function numberList(){return [] as number[]}
Object.assign(window,{cost})
