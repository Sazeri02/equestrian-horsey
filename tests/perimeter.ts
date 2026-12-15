import assert from 'node:assert/strict'
import {enclosure,cloth,pennant,flagUV} from '../web/perimeter'
import {response} from '../web/terrace'
import {schooling,intro,ring} from '../content/courses'

for(const course of [intro,schooling,...ring]){
 const entry=course.g[0].p[0]
 let length=0
 for(let side=0;side<4;side++){
  const runs=enclosure(side,entry)
  assert.equal(runs.length,side===2?2:1)
  for(const s of runs){
   assert.ok(s.finish>s.start&&s.pitch>0)
   assert.ok(Math.abs(s.pitch*s.count-(s.finish-s.start))<1e-8)
   length+=s.finish-s.start
   if(side===2){
    assert.ok(s.finish<=-entry-2.8||s.start>=-entry+2.8,'Gate covered')
    for(const x of [s.start,s.finish])assert.ok(Math.abs(-x-entry)>=2.8-1e-6)
   }
  }
 }
 assert.ok(Math.abs(length-414.4)<1e-6)
}
let deflection=0,travel=0
for(let t=0;t<1080;t++){
 const sec=t/120,phase=3.81
 for(const u of [0,1])for(const v of [0,1]){
  const pin=cloth(u,v,phase,sec)
  assert.equal(Math.abs(pin.sag)+Math.abs(pin.z),0)
  assert.deepEqual(pennant(0,v,phase,sec),{x:0,y:1.04*v,z:0})
 }
 for(let i=0;i<=10;i++)for(let j=0;j<=4;j++){
  const pos=cloth(i/10,j/4,phase,sec)
  deflection=Math.max(deflection,Math.abs(pos.z))
  assert.ok(pos.z>-.025&&pos.z<.14,'Fabric passed through backing or rail')
  assert.ok(pos.sag>=0&&pos.sag<.09)
 }
 const edge=pennant(1,.5,phase,sec)
 travel=Math.max(travel,Math.abs(edge.z-pennant(1,.5,phase,0).z))
}
assert.ok(deflection>.068&&travel>.24)
const first=(d:number)=>Array.from({length:240},(_,t)=>response(t/120,d,0)).findIndex(a=>a>0)
assert.ok(first(18)>0&&first(18)<first(40)&&first(40)<first(62))
assert.equal(response(-1,4,1),0)
assert.equal(response(6,20,1),0)
assert.equal(response(Infinity,Infinity,1),0)
console.log('Perimeter 414.4 m plus 5.6 m open gate, fixed corners, wind, cloth depth, rail reaction onset at ticks',first(18),first(40),first(62),'max cloth depth (m)',deflection.toFixed(4))

for(let k=0;k<18;k++){
 for(const u of [0,.5,1])for(const v of [0,.5,1]){
  const [x,y]=flagUV(k,u,v)
  assert.ok(Math.abs(x*768-128*(k%6)-16-96*u)<1e-6)
  assert.ok(Math.abs((1-y)*384-128*Math.floor(k/6)-16-96*(1-v))<1e-6)
 }
}
