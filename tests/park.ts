import assert from 'node:assert/strict'
import {canopySun} from '../web/park-light'
import {orchard,garden} from '../web/park'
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

const trees=orchard()
assert.deepEqual(trees,orchard())
for(const p of trees)assert.ok(Math.abs(p.x)-p.w>20||Math.abs(p.z+30)-p.w>40)
const sunlit=canopySun(trees,0,true)
assert.deepEqual(sunlit,canopySun(trees,0,true))
assert.ok([...sunlit.values()].every(a=>a>0&&a<=1))
const shaded=trees.filter(p=>sunlit.get(p)!<.65)
assert.ok(shaded.length>5)
const testTree={...trees[0],kind:'olive' as const,x:0,y:0,z:0,w:2,h:3}
const blocker={...testTree,x:4,z:-3.37,w:4,h:11}
assert.ok(canopySun([testTree,blocker],0,true).get(testTree)!<.4)
assert.equal(canopySun([testTree,{...blocker,x:-4,z:3.37}],0,true).get(testTree),1)
console.log('Dressage windbreaks',trees.length,'trees,',shaded.length,'in partial shade')
