import assert from 'node:assert/strict'
import {sward,canopyStrength,grassLight} from '../web/sward'
import {coursesAt,visit} from '../content/circuit'
const colours=new Set<string>()
let total=0
for(let site=0;site<10;site++){
 let worn=0,rest=0,land=0,beneath=0,marks=0,route=0,open=0,peak=0
 for(const course of coursesAt(site)){
  const c=visit(course,site,0,false),s=sward(c),again=sward(visit(course,site,5,false))
  colours.add([s.red,s.green,s.blue].join('/'))
  total++
  for(const [x,v] of c.route){
   const value=s.wear(x,-v)
   assert.equal(value,again.wear(x,-v))
   assert.ok(value>-.6&&value<4)
   worn+=value;route++
   peak=Math.max(peak,Math.abs(value-s.wear(x+.002,.002-v)))
  }
  for(let x=-34;x<=34;x+=2)for(let z=-50;z<=50;z+=2){
   rest+=s.wear(x,z);open++
  }
  for(const g of c.g){
   if(!g.k)continue
   const [x,v]=g.p,[a,b]=g.d
   const at=(t:number)=>s.wear(x+t*a,-v-t*b)
   land+=at(2.35+g.l)
   beneath+=at(.5*g.l)
   marks++
  }
  for(const [x,z] of [[45,60],[-45,-60],[46,-61],[-50,77]])assert.ok(Number.isFinite(s.wear(x,z)))
 }
 const lane=worn/route-rest/open,reception=(land-beneath)/marks
 console.log(site,marks,lane.toFixed(3),reception.toFixed(3),peak.toFixed(4))
 assert.ok(lane>.05&&lane<.4&&reception>.45&&reception<1.5&&peak<.02)
}
assert.equal(colours.size,10)
console.log(total,'courses')

import {arenaLight} from '../web/arena-light'
import {stops} from '../content/circuit'
let shaded=0,lit=0
for(const [site,venue] of stops.entries()){
 assert.equal(canopyStrength(site,true),0)
 const factor=canopyStrength(site,false)
 if(venue.scene==='hall'||venue.scene==='glass')assert.equal(factor,0)
 const light=arenaLight(site,false)
 for(let z=-60;z<=60;z++)for(let x=-45;x<=45;x++){
  const l=light(x,z),weight=Math.min(1,Math.max(0,(1-l)*factor))
  const [r,g,b]=grassLight(l,factor)
  assert.ok(r>0&&b>0&&g>0)
  if(weight>0){
   assert.ok(r<g&&g<b)
   shaded++
  }else if(l===1){
   assert.ok(r===1&&g===1&&b===1)
   lit++
  }
 }
}
console.log({shaded,lit})
assert.ok(shaded>1000&&lit>40000)

// A left bend pushes the outside shoe to the rider's right (+x
// on an approach along +v). Reverse the heading to check the sign.
import {turnScuff} from '../web/sward'
import type {P} from '../content/courses'
assert.equal(turnScuff(0,0,1,1),0)
assert.equal(turnScuff(0,.35,0,.77),0)
assert.ok(turnScuff(0,.65,-.064,.65)>.8)
assert.ok(turnScuff(0,.65,.064,.65)<-.8)
assert.equal(turnScuff(0,1,-.019,1),0)
const bend=Array.from({length:41},(_,j):P=>{
 const a=(j-20)*.06
 return [8*(Math.cos(a)-1),8*Math.sin(a)]
})
const course=visit(coursesAt(0)[3],0,0,false)
const field=(route:P[])=>sward({...course,route,g:[]})
const left=field(bend),straight=field(bend.map((_,j)=>[0,(j-20)*.48]))
assert.ok(left.wear(.45,0)>straight.wear(.45,0)+.09)
assert.ok(left.wear(-1.5,0)<straight.wear(-1.5,0)+.04)
