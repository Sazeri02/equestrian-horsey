// A rider opens the canter eight metres from the first fence at Olive grove.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {ring} from '../../content/courses'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const run=new Run(wasm,ring[0],1,0)
let aid=0
for(let tick=1;tick<=585;tick++){
 const c=empty()
 if(tick<=3)c[5]=1
 c[6]=0
 c[1]=run.s[20]>0&&run.s[21]<8?1:.7
 if(c[1]===1&&!aid)aid=tick
 run.step(c)
}
const {steps,events,hash,version}=run.rec
const data=JSON.stringify({steps,events,hash,version,ticks:585})
if(process.argv.includes('--write'))writeFileSync('public/extension.json',data)
assert.equal(readFileSync('public/extension.json','utf8'),data,'Rebuild the gallop replay with --write')
assert.equal(aid,355)
assert.deepEqual(events.map(e=>[e.type,e.tick]),[[2,222],[3,425],[4,476],[12,527]])
console.log(aid,events.map(e=>[e.type,e.index,e.tick,e.value]))
for(const revision of [14,15,16,17,18,19,20,21]){
 const r=new Run(wasm,ring[0],1,0,0,0,{...run.rec,ticks:585,version:revision})
 const s=r.s
 let prev=-1
 for(let tick=365;tick<465;tick++){
  r.seek(tick)
  if(tick===368)assert.equal(s[6],4)
  if(tick===425)assert.equal(s[15],revision===14?0:1)
  if(tick>=420&&tick<429&&revision>=15)assert.ok(s[15]&1)
  if(s[15]!==prev||tick===425||tick===368)console.log(revision,tick,s[15],s[4],s[6],s[49],s[57])
  prev=s[15]
 }
}
