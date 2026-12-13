// Saved schooling, rail fault, night round, both country lines and dressage.
// The comparison stops immediately if either version moves a loaded foot,
// changes an event, or alters a state field outside the early foreleg fold.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import type {RideEvent} from '../web/sim'
import {schooling,ring,xc,dressage} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let ticks=0,total=0,changed=0
const leads=new Set<number>()
const left=new Run(wasm,schooling,0,0)
for(let i=0;i<6600&&!left.finished;i++){
 const input=empty()
 input[6]=0
 if(i<3)input[5]=1
 if(i===180)input[5]=16
 left.step(input)
}
assert.ok(left.finished)
const change=left.finish()
for(const [id,c] of [['left',schooling],['school',schooling],['contact',schooling],['c',ring[2]],['xc',xc],['return',xc],['test',dressage('test','Schooling test')]] as const){
 const file=id==='left'?change:JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 const [prior,current]=[10,11].map(version=>new Run(wasm,c,0,file.help,0,0,{...file,version,c}))
 const events:RideEvent[][]=[[],[]]
 let n=0,efforts=0,at=0,peak=0
 for(let t=1;t<=file.ticks;t++){
  prior.step(empty(),e=>events[0].push(e))
  current.step(empty(),e=>{
   events[1].push(e)
   if(e.type===3){
    if(id==='left')assert.equal(current.s[8],-1)
    efforts++;leads.add(current.s[8])
   }
  })
  ticks++
  const a=prior.s,b=current.s
  assert.equal(b[0],t)
  let touched=false
  for(let i=0;i<128;i++)if(a[i]!==b[i]){
   const limb=Math.floor((i-48)/4)
   assert.ok((limb===1||limb===3)&&b[19]>=0&&b[19]<.29,id+' t='+t+' state field '+i)
   assert.equal(b[15]&(1<<limb),0,'Moved a supporting foot')
   touched=true
   if(i%4===1&&Math.abs(a[i]-b[i])>peak){at=t;peak=Math.abs(a[i]-b[i])}
  }
  if(touched)n++
 }
 assert.deepEqual(events[1],events[0],id+' event sequence')
 assert.ok(current.finished&&prior.finished)
 if(current.judge)assert.equal(current.score,prior.score)
 else assert.equal(current.s[29],1)
 console.log(id,{efforts,events:events[1].length,changedTicks:n,peakVerticalDifference:peak,at,penalties:current.s[27]})
 total+=efforts
 changed+=n
}
assert.equal(leads.size,2)
assert.equal(total,108)
assert.ok(changed>0)
console.log({total,ticks,changed,leads:[...leads]})
