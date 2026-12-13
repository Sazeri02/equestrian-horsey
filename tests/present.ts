import assert from 'node:assert/strict'
import type {Renderer} from '../web/render'
import {firstView} from '../web/present'
const sample={}
let contextLost=false,missing=false,deleted=0,state=0,flushed=0
const gl={
 SYNC_GPU_COMMANDS_COMPLETE:10,CONDITION_SATISFIED:1,ALREADY_SIGNALED:2,WAIT_FAILED:3,
 flush(){flushed++},
 fenceSync(condition:number,flags:number){assert.equal(condition,10);assert.equal(flags,0);return missing?null:sample},
 isContextLost:()=>contextLost,
 clientWaitSync(sync:object,flags:number,timeout:number){assert.equal(sync,sample);assert.equal(flags,0);assert.equal(timeout,0);return state},
 deleteSync(sync:object){assert.equal(sync,sample);deleted++}
}
const renderer={getContext:()=>gl} as unknown as Renderer
for(const result of [1,2,3,0]){
 state=0;contextLost=false
 const gate=firstView(renderer)
 assert.equal(gate.poll(),'pending')
 state=result;contextLost=!result
 assert.equal(gate.poll(),state===1||state===2?'ready':'failed')
 gate.dispose();gate.dispose()
}
assert.equal(deleted,4)
const cancelled=firstView(renderer)
cancelled.dispose()
assert.equal(deleted,5)
missing=true
const empty=firstView(renderer)
assert.equal(empty.poll(),'failed')
empty.dispose();assert.equal(deleted,5);assert.equal(flushed,6)
const clock=Object.getOwnPropertyDescriptor(globalThis,'performance')!
try{
 let t=400
 Object.defineProperty(globalThis,'performance',{value:{now:()=>t},configurable:true})
 const stuck=firstView({waitForGPU:()=>new Promise(()=>{})} as unknown as Renderer)
 t+=20000
 assert.equal(stuck.poll(),'pending')
 t+=1
 assert.equal(stuck.poll(),'failed')
 stuck.dispose()
}finally{Object.defineProperty(globalThis,'performance',clock)}
for(const accept of [true,false]){
 const work=firstView({waitForGPU:()=>accept?Promise.resolve():Promise.reject(Error('Device lost'))} as unknown as Renderer)
 assert.equal(work.poll(),'pending');await Promise.resolve()
 assert.equal(work.poll(),accept?'ready':'failed')
 work.dispose()
}
console.log('Simulated first view checks passed for pending, both valid syncs, rejection, lost context, missing sync, timeout, cancellation and both device promise outcomes')
