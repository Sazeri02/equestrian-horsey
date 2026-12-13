import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Ghost,personal,keepBest,splitSheet} from '../web/field'
import {checked,fresh} from '../web/vault'
import {singles,linked} from '../content/field'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let count=0
for(const c of [...singles,...linked]){
 for(let horse=0;horse<3;horse++){
  for(const wide of (c.g.some(g=>g.alt)?[true,false]:[false])){
   const run=new Run(wasm,c,horse,0)
   run.rec.wide=wide
   for(let i=0;i<c.limit*220&&!run.finished;i++){
    const cmd=empty();cmd[6]=0;cmd[1]=.12
    if(i<4)cmd[5]=1
    run.step(cmd)
   }
   const ride=run.finish()
   const efforts=ride.events.filter(e=>e.type===4)
   const tag=[c.id,horse,wide].join('/')
   ok.equal(ride.result.status,1,tag+' did not finish')
   ok.equal(ride.result.score,0,tag+' incurred penalties')
   ok.deepEqual(efforts.map(e=>c.g[e.index].num),c.g.filter(g=>g.k&&!g.alt).map(g=>g.num),tag+' missed an effort')
   ok.equal(efforts.some(e=>!!e.value),wide,tag+' took the wrong flags')
   const rows=splitSheet(ride)
   ok.equal(rows.length,1)
   ok.ok(rows[0].pace>420&&rows[0].pace<680&&rows[0].load!>0,tag+' split inconsistent')
   if(c.id==='field5'&&!wide&&horse===0){
    const disk=fresh()
    keepBest(disk,ride)
    const retained=personal(checked(JSON.parse(JSON.stringify(disk))),c)!
    ok.equal(retained.ticks,ride.ticks)
    const ghost=new Ghost(wasm,retained)
    const ref=new Run(wasm,c,0,0,0,0,ride)
    ok.equal(ghost.at(-1),undefined)
    const sim=run.sim.snapshot()
    for(const elapsed of [1,3,2.5,4,ride.result.time]){
     ref.seek(Math.round(ghost.start+120*elapsed));ok.deepEqual(ghost.at(elapsed),ref.s)
    }
    ok.deepEqual(sim,run.sim.snapshot())
    ok.equal(ghost.at(ride.result.time+1),undefined)
    keepBest(disk,{...ride,result:{...ride.result,status:6,time:.1}})
    ok.equal(disk.pacers![0].ticks,ride.ticks)
    ok.equal(disk.pacers!.length,1)
    ok.throws(()=>checked({...disk,pacers:[ride,ride]}))
    ok.throws(()=>checked({...disk,pacers:[{...ride,events:ride.events.map(e=>({...e,workload:2}))}]}))
    console.log('Ghost matched five independent seeks and left scoring memory intact')
   }
   count++
  }
 }
}
console.log('Field lines',count)
