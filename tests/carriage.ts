import assert from 'node:assert/strict'
import {mounts} from '../content/circuit'
import {carriageOffset} from '../web/carriage'

const tau=2*Math.PI,zero={nod:0,jaw:0,yaw:0}
const signatures=new Set<string>(),bends=new Set<number>()
for(const [mount] of mounts.entries()){
 const get=(phase:number,arc=-1,landing=Infinity,bend=.8)=>carriageOffset(mount,phase,1,0,1,bend,arc,landing)
 const stride=[]
 for(let i=0;i<120;i++){
  const phase=tau*i/120
  const a=get(phase),b=get(phase+tau)
  assert.ok(Math.abs(a.nod-b.nod)<1e-12)
  assert.ok(Math.abs(a.nod)<.12&&Math.abs(a.jaw)<.13&&Math.abs(a.yaw)<.04)
  assert.equal(a.yaw+get(phase,-1,Infinity,-.8).yaw,0)
  assert.deepEqual(a,get(phase,0))
  assert.deepEqual(a,get(phase,-1,.42))
  for(const arc of [.232,.46,.88,1])assert.deepEqual(get(phase,arc),zero)
  assert.deepEqual(get(phase,-1,0),zero)
  assert.deepEqual(carriageOffset(mount,phase,0,1,0,.7,-1,Infinity),zero)
  if(!mount)assert.deepEqual(a,zero)
  stride.push(.19*Math.cos(phase-1.15)+a.nod)
 }
 bends.add(get(1).yaw)
 const range=Math.max(...stride)-Math.min(...stride)
 assert.ok(range>.29&&range<.49)
 signatures.add(range.toFixed(2))
}
assert.equal(signatures.size,mounts.length)
assert.equal(bends.size,mounts.length)
console.log('Distinct canter ranges and mirrored turns for',mounts.length,'mounts')
