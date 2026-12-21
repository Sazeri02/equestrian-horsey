import assert from 'node:assert/strict'
import {banks,bridgeAt,lightLevel,lampAt} from '../web/palexpo'
import {bridgeSamples,bridgeFill,bridgeKey,bridgeRim} from '../web/bridge-light'
import {projectBank} from '../web/crosslight'
import {V} from '../web/mesh'
import {Vector2} from 'three'

const hits=new Set<string>(),rows=Array.from({length:21},(_,i)=>bridgeAt(i-10))
const floor=new Vector2(),step=V(),torch=V()
let checks=0,samples=0,max=0,min=9,worst=0
function study(x:number,z:number){
 let n=0,total=0
 const weights=new Map<string,number>()
 bridgeSamples(x,z,(dx,y,dz,w)=>{
  const col=banks.findIndex(b=>Math.abs(b-x-dx)<1e-6),row=rows.findIndex(b=>Math.abs(b-z-dz)<1e-6)
  assert(col>=0&&row>=0&&y===lightLevel&&w>0)
  const k=col+'/'+row
  assert(!weights.has(k))
  weights.set(k,w);hits.add(k)
  n++;total+=w
  torch.set(dx,y,dz)
  for(const h of [0,.016,1.26,2.51,3.83]){
   step.set(.37,h,-.63)
   projectBank(step,torch,floor)
   if(!h)assert(floor.x===step.x&&floor.y===step.z)
   assert(step.clone().sub(torch).angleTo(V(floor.x,0,floor.y).sub(torch))<1e-7)
   checks++
  }
 })
 worst=Math.max(worst,Math.abs(total-1))
 assert(n>0&&n<=8&&Math.abs(total-1)<1e-10)
 samples++;max=Math.max(n,max);min=Math.min(n,min)
 return weights
}
for(let i=-45;i<=45;i+=.75)for(let j=-74;j<=74;j+=.625)study(i,j)
// No bank may pop on with a nonzero weight at a row boundary.
let jump=0
for(const x of [-24,-.03,0,4.9,24])for(const z of rows.slice(1,-1)){
 const a=study(x-.00001,z-.00001),b=study(x+.00001,z+.00001)
 for(const k of new Set([...a.keys(),...b.keys()]))jump=Math.max(jump,Math.abs((a.get(k)??0)-(b.get(k)??0)))
}
assert(jump<.000003&&hits.size===105)
for(const d of [bridgeKey(),bridgeFill(),bridgeRim()]){
 assert.equal(d.y,lightLevel)
 assert(rows.includes(d.z)&&lampAt(d.x,d.z))
}
console.log({samples,checks,max,min,worst,jump,banks:hits.size})
