// Derive launch and receiving loads independently at the 120 Hz samples
// and the positions in between. No change to the collision trajectory.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {xc} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {PoseBuffer} from '../web/pose'
import {fieldLoad} from '../web/field-load'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const blend=new PoseBuffer()
let jumps=0,landings=0,samples=0,maxHeight=0,maxAngle=0,boundary=0,seat=0
for(const id of ['xc','return']){
 const data=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 const run=new Run(wasm,xc,0,data.help,0,0,{...data,c:xc,version:21})
 const s=run.s
 for(const {tick,type} of data.events.filter(e=>e.type===3||e.type===12)){
  run.seek(tick-10)
  const probe=(v:Float32Array)=>fieldLoad(v,run.landingAt(v),run.prepared,xc.g[v[20]])
  let prev=probe(s)
  for(let j=-9;j<=9;j++){
   blend.previous.set(s)
   run.step(empty())
   assert.equal(s[0],tick+j)
   const keep=s.slice()
   for(let k=0;k<=8;k++){
    const v=blend.sample(s,k/8)
    const next=probe(v)
    if(!k){
     boundary=Math.max(boundary,Math.abs((prev?.height||0)-(next?.height||0)),Math.abs((prev?.angle||0)-(next?.angle||0)))
    }
    prev=next
    if(!next)continue
    assert.equal(next.takingOff,type===3)
    assert(j>=-6&&j<=6)
    samples++
    maxHeight=Math.max(maxHeight,Math.abs(next.height))
    maxAngle=Math.max(maxAngle,Math.abs(next.angle))
    seat=Math.max(seat,Math.abs(next.seat))
   }
   if(j===0){
    const load=probe(s)!
    if(type===3){assert(load.takingOff&&load.angle>0);jumps++}
    else{assert(!load.takingOff&&load.angle<0);landings++}
   }
   assert.deepEqual(s,keep)
  }
 }
}
console.log({jumps,landings,samples,boundary,maxHeight,maxAngle,seat})
assert(jumps===70&&landings===70&&samples>9000)
assert(boundary<.0001&&maxHeight<.043&&maxAngle<.046&&seat<.016)
