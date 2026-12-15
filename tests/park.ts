import assert from 'node:assert/strict'
import {garden} from '../web/park'
import {treeShape} from '../web/groves'
import {seatLight} from '../web/arena-light'
import {stops} from '../content/circuit'
const outdoor=new Set<string>()
for(const [site,stop] of stops.entries()){
 const plan=garden(site)
 assert.deepEqual(garden(site),plan)
 if(['glass','hall'].includes(stop.scene)){
  assert.equal(plan.length,0)
  continue
 }
 assert.ok(plan.length>=95)
 assert.equal(plan.filter(p=>p.kind==='scrub').length,68)
 outdoor.add(JSON.stringify(plan))
 for(const {x,z,w,h} of plan){
  assert.ok(Math.abs(x)-w>45||Math.abs(z)-w>60)
  assert.ok(h>0&&w>0)
 }
 for(const kind of new Set(plan.map(p=>p.kind)))for(const low of [true,false]){
  const {geo,wind}=treeShape(kind,low,site+4,true)
  const p=geo.attributes.position
  wind(748);const before=p.array.slice()
  wind(978);assert.notDeepEqual(p.array,before)
  wind(748);assert.deepEqual(p.array,before)
 }
}
assert.equal(outdoor.size,8)
const sun={x:19,y:31,z:-16}
assert.equal(seatLight('athens',3,50,8,sun,false),1)
assert.ok(seatLight('athens',3,0,8,sun,false)<.5)
assert.equal(seatLight('athens',3,0,8,sun,true),1)
const aachen={x:-14,y:39,z:12}
assert.ok(seatLight('cable',3,2,0,aachen,false)>seatLight('cable',3,2,11,aachen,false))
console.log('Eight outdoor parks, two clear halls, repeatable wind and canopy shade')
