import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {fresh,checked} from '../web/vault'
import {hash,empty} from '../web/sim'
import {mounts,stops,coursesAt,visit} from '../content/circuit'
import {sandGrid} from '../web/footing'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let count=0
for(const [site,stop] of stops.entries())for(const [mount] of mounts.entries())for(const sand of [false,true])for(const t of coursesAt(site)){
 const c=visit(t,site,mount,sand)
 assert.equal(hash(c),hash(t))
 assert.ok(c.name.startsWith(stop.city))
 const r=new Run(wasm,c,mount%3,0)
 r.step(empty())
 const ride=r.finish(6)
 const saved={...fresh(),rides:[{...ride,c:{...c,name:'invalid',night:!c.night}}]}
 const roundtrip=checked(saved).rides[0]
 assert.deepEqual(roundtrip.c.circuit,{site,mount,sand})
 assert.equal(roundtrip.c.name,c.name)
 assert.equal(roundtrip.c.night,c.night)
 if(!count){
  assert.throws(()=>checked({...saved,rides:[{...ride,horse:1}]}))
  assert.throws(()=>visit(t,stops.length,mount,sand))
  assert.throws(()=>visit(t,site,-1,sand))
 }
 count++
}
const grid=sandGrid(true)
for(const x of [-44,44])for(const v of [-59,59]){
 grid.add({x,v,dir:0,tick:1,limb:0,speed:6})
 assert.ok(grid.depth(x,v)<0)
}
assert.equal(grid.impressions.length,4)
console.log(count,'Grand Prix entries round-tripped and four sand corners checked')
