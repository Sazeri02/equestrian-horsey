import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {visit,coursesAt} from '../content/circuit'
import {empty} from '../web/sim'
import {Run} from '../web/run'
import {PoseBuffer} from '../web/pose'

// Reach both leads in the first Athens combination. Include ordinary
// canter wraps before asking for each change on the landing stride.
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const run=new Run(wasm,visit(coursesAt(0)[3],0,0,false),0,0)
const motion=new PoseBuffer(),before=motion.previous,now=run.s
let regular=0,changes=0
for(let tick=1;tick<=890;tick++){
 const cmd=empty();cmd[6]=0
 if(tick<=3)cmd[5]=1
 if(tick===638||tick===839)cmd[5]=16
 before.set(now);run.step(cmd)
 if(now[6]!==3||before[6]!==3||now[19]>=0||before[19]>=0||before[7]<=now[7])continue
 const change=now[8]!==before[8]
 if(change)changes++;else regular++
 const keep=now.slice(),previous=before.slice()
 for(let i=0;i<16;i++){
  const a=i/16,p=motion.sample(now,a)
  const phase=before[7]+a*(1-before[7]+now[7])
  assert(Math.abs(p[7]-phase%1)<1e-6)
  assert.equal(p[8],phase<1?before[8]:now[8])
  for(const field of [15,27,46])assert.equal(p[field],now[field])
 }
 assert.equal(motion.sample(now,1),now)
 assert.deepEqual(before,previous);assert.deepEqual(now,keep)
 if(change){
  // A reset may still look like a wrap. Reject a jump that cannot
  // fit one tick at the stated cadence, or that changes gait.
  for(const reset of [7,6]){
   const jump=now.slice();jump[reset]=reset===7?.48:2
   const pose=motion.sample(jump,.25)
   assert.equal(pose[7],jump[7]);assert.equal(pose[8],jump[8])
  }
 }
}
assert(regular>=2);assert.equal(changes,2)
console.log('Grounded canter wraps',{regular,changes})
