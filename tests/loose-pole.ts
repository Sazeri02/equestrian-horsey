import {strict as assert} from 'node:assert'
import {readFileSync,writeFileSync} from 'node:fs'
import {schooling} from '../content/courses'
import {coursesAt} from '../content/circuit'
import {dislodge} from '../web/rail-motion'
import {Impacts} from '../web/impacts'
import {Run} from '../web/run'
import {empty} from '../web/sim'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const course=schooling
const data=JSON.parse(readFileSync('tests/traces/contact.json','utf8'))
data.c=course
const run=new Run(wasm,course,0,data.help,0,0,data)
const s=run.s
const audio=new Impacts()
let touch=0
while(!run.finished&&s[0]<data.ticks){
 run.step(empty(),e=>{
  audio.event(e,course,s)
  if(e.type===5&&e.index===2)touch=e.tick
 })
 audio.step(course,s,run.rails)
}
if(process.env.MIX)writeFileSync(process.env.MIX+'/contact.json',JSON.stringify({hits:audio.hits}))
assert.equal(touch,1271)
const drop=run.rails.get(touch)!
assert.ok(drop&&drop.hit.forward>0&&Math.abs(drop.hit.offset)<2)
const ticks=audio.hits.filter(h=>h.kind==='pole').map(h=>h.tick)
assert.deepEqual(ticks,drop.sounds.map(t=>touch+t.age))
console.log('Contact trace',drop.hit,drop.sounds)
for(const delta of [103,0,20,-1,32,70,240,12,1]){
 run.seek(touch+delta)
 assert.equal(s[66],delta<0?0:touch)
 if(delta<0)continue
 const copy=new Run(wasm,course,0,data.help,0,0,data)
 copy.seek(touch+delta)
 const other=copy.rails.get(touch)!
 assert.deepEqual(other.hit,drop.hit)
 assert.deepEqual(other.sounds,drop.sounds)
 for(let k=0;k<3;k++)assert.deepEqual(other.at((delta+.4*k)/120),drop.at((delta+.4*k)/120))
}
const tested=new Set<string>()
let trials=0,slowest=0,minGround=Infinity,minGap=Infinity
for(let site=0;site<10;site++)for(const c of coursesAt(site))for(const g of c.g){
 if(g.k!==1)continue
 const key=[g.h,g.w,g.l].join(',')
 if(tested.has(key))continue
 tested.add(key)
 const half=g.w/2+.081
 for(let plane=0;plane<=(g.l?1:0);plane++)for(const side of [0,.34,1])for(const hard of [false,true]){
  const hit={offset:side*g.w*.5,forward:hard?12:3.4,down:hard?8:-1.2,depth:hard?.22:.032}
  const turf=dislodge(g,plane,hit,false)
  const sand=dislodge(g,plane,hit,true)
  const mirror=dislodge(g,plane,{...hit,offset:-hit.offset},false)
  assert.equal(turf.at(0).y,g.h-(!plane&&g.l?.11:0))
  assert.ok(turf.at(2).slide>sand.at(2).slide)
  for(const f of [turf,sand]){
   assert.ok(f.sounds.length&&f.sounds[0].age>0)
   assert.ok(f.sounds.every(s=>s.age<=120))
   assert.ok(f.at(2).y===.055&&f.at(2).tilt===0)
   assert.deepEqual(f.at(2),f.at(3))
   slowest=Math.max(slowest,f.duration)
   let slide=0
   for(let i=0;i<=960;i++){
    const t=i/600,q=f.at(t)
    assert.ok(q.slide>=slide-1e-8)
    slide=q.slide
    const lower=q.y-half*Math.abs(Math.sin(q.tilt))
    minGround=Math.min(minGround,lower-.055)
    assert.ok(lower>=.055-1e-8)
    if(f===turf){
     const other=mirror.at(t)
     assert.ok(Math.abs(q.y-other.y)<1e-6&&Math.abs(q.tilt+other.tilt)<1e-6)
     assert.ok(Math.abs(q.yaw+other.yaw)<1e-6)
    }
    // At the height of the lower fixed pole, the trailing end of
    // the loose one must have cleared it by two painted radii.
    const away=q.slide-half*Math.abs(Math.sin(q.yaw))+.045
    const up=Math.max(0,lower-f.at(0).y+.305)
    minGap=Math.min(minGap,Math.hypot(up,away)-.102)
   }
   trials++
  }
 }
}
console.log({trials,dimensions:tested.size,minGround,minGap,slowest})
assert.ok(trials>=100&&minGap>0)
