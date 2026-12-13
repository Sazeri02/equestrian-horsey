import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Impression} from '../web/footing'
import {pressAt,shearAt} from '../web/turf'
import {schooling,ring} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const [id,c] of [['school',schooling],['contact',schooling],['c',ring[2]]] as const){
 const r=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'));r.c=c
 const run=new Run(wasm,c,0,r.help,0,0,r)
 const contacts:Impression[]=[],landings:number[]=[],masks=[0]
 while(!run.finished&&run.s[0]<r.ticks){
  run.step(empty(),e=>{
   if(e.type===12)landings.push(e.tick)
   if(e.type!==1)return
   const m=e.impression!
   assert.ok(m)
   assert.equal(run.s[15]&(1<<m.limb),1<<m.limb)
   assert.ok(run.s[49+4*e.limb]<.001,'Impression in flight')
   contacts.push(m)
  })
  masks.push(run.s[15])
 }
 for(const m of contacts){
  assert.equal(pressAt(m,m.tick-1),0)
  assert.ok(pressAt(m,m.tick)>.5)
  if(m.off){
   assert.ok(m.off>m.tick)
   assert.ok(masks[m.off-1]&(1<<m.limb))
   assert.equal(masks[m.off]&(1<<m.limb),0)
   assert.ok(pressAt(m,m.off+600)<pressAt(m,m.off))
   assert.equal(shearAt(m,m.off-1),0)
   assert.equal(shearAt(m,m.off+400),shearAt(m,m.off+8))
   if(m.limb%2)assert.equal(shearAt(m,m.off+500),0)
  }
 }
 for(const tick of landings)assert.ok(contacts.some(m=>m.landing&&Math.abs(m.tick-tick)<25),'No landing pressure near '+tick)
 const checksum=(m:Impression,t:number)=>[m.x,m.v,m.tick,m.dir,pressAt(m,t),shearAt(m,t)]
 const replay=new Run(wasm,c,0,r.help,0,0,r)
 for(const t of [r.ticks,150,676,732,1441,629,1199,722,723,724,760,r.ticks]){
  if(t>r.ticks)continue
  replay.seek(t)
  const a:number[][]=[]
  replay.restoreFooting(m=>a.push(checksum(m,t)))
  assert.deepEqual(a,contacts.filter(m=>m.tick<=t).map(m=>checksum(m,t)))
 }
 console.log(id,r.ticks,'ticks',contacts.length,'contacts',landings.length,'jumps',contacts.filter(m=>m.landing).length,'landing strokes',contacts.filter(m=>shearAt(m,r.ticks)>0).length,'hind scuffs')
}
