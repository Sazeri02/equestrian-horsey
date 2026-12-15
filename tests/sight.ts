import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {aim,newSight,trackSight} from '../web/sight'
import {empty} from '../web/sim'
import {coursesAt,visit,stops} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const probe=newSight()
for(let t=0;t<18;t++)trackSight(probe,.4)
assert(probe[0]>.39&&probe[2]<.2)
let count=0,peak=0,eye=0,left=0,right=0,checked=0
for(const [site,stop] of stops.entries()){
 const course=visit(coursesAt(site)[3],site,0,stop.sand)
 const zones=paceSections(course),run=new Run(wasm,course,0,0)
 const values=[run.lookAt()]
 const examples:number[][]=[]
 while(!run.finished&&run.s[0]<course.limit*132){
  const cmd=empty();cmd[6]=0
  if(run.s[0]<3)cmd[5]=1
  cmd[2]=Number(zones[run.j]===Pace.Extend)
  run.step(cmd)
  const a=run.lookAt(),prev=values[values.length-1]
  assert(Math.abs(a.head)<.491&&Math.abs(a.eye)<.491)
  peak=Math.max(peak,Math.abs(a.head-prev.head))
  eye=Math.max(eye,Math.abs(a.eye-prev.eye))
  if(a.head<-.29)left++
  if(a.head>.29)right++
  if(!site&&Math.abs(a.head)>.25&&Math.abs(run.leanAt())<.055&&(!examples.length||run.s[0]-examples.at(-1)![0]>200)){
   examples.push([run.s[0],run.s[24],+a.head.toFixed(3),+a.eye.toFixed(3),+run.s[19].toFixed(2)])
  }
  const mid=run.s.slice();mid[0]-=.5
  assert(Math.abs(run.lookAt(mid).head-(a.head+prev.head)/2)<1e-9)
  values.push(a);count++
 }
 const rec=run.finish()
 assert.equal(rec.result.score,0)
 assert.equal(rec.result.status,1)
 if(!site)console.log('Athens',JSON.stringify(examples.slice(0,14)))
 const replay=new Run(wasm,course,0,0,0,0,rec)
 replay.seek(rec.ticks)
 for(let tick=rec.ticks;tick>=0;tick-=179){
  replay.seek(tick)
  assert.deepEqual(replay.lookAt(),values[tick]);checked++
 }
 const s=run.s.slice()
 s[29]=0;s[25]=0;s[4]=6;s[3]=0;s[24]=1
 s[1]=course.g[1].p[0]-10;s[2]=course.g[1].p[1]-10
 assert(aim(course,s)>0)
 s[1]+=20;assert(aim(course,s)<0)
 s[4]=0;assert.equal(Math.abs(aim(course,s)),0)
}
assert(peak<=.016001&&eye<=.048001&&left>1000&&right>1000)
console.log({count,checked,left,right,peak,eye})
