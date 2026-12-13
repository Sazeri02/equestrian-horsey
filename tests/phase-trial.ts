import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {xc} from '../content/courses'
const a=new WebAssembly.Module(readFileSync('public/ride.wasm')),b=new WebAssembly.Module(readFileSync(process.env.PROBE_WASM!))
for(const key of ['xc','return']){
 const data=JSON.parse(readFileSync('tests/traces/'+key+'.json','utf8'))
 const tracks:number[][][]=[]
 for(const m of [a,b]){
  const r=new Run(m,xc,0,data.help,0,0,{...data,c:xc})
  const events:number[][]=[]
  for(let t=0;t<data.ticks&&!r.finished;t++)r.step(empty(),e=>{if(e.type!==1)events.push([e.type,e.index,e.tick,e.limb,e.plane,e.value,e.u,e.v])})
  console.log(key,r.s[0],r.s[26],r.s[27],r.s[29],events.length)
  tracks.push(events)
 }
 assert.deepEqual(tracks[0],tracks[1],key+' event stream other than hoof contact changed')
 const different=tracks[0].filter((e,i)=>JSON.stringify(e)!==JSON.stringify(tracks[1][i]))
 console.log('First discrepancies',different.length,different.slice(0,3))
}
