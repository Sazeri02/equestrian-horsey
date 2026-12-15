import assert from 'node:assert/strict'
import {balance,turnAids} from '../web/equitation'
import {V} from '../web/mesh'

const degrees=(r:number)=>180*r/Math.PI
const pivot=V(0,.52,0)
let poses=0
for(const speed of [0,1.7,3.5,4.5,5.5,6,7.7,10.5]){
 for(const air of [0,.33,.67,1]){
  let prev=0
  for(let tick=0;tick<=120;tick++){
   const turn=tick/100,base=balance(speed,turn,0,air,0)
   const opposite=balance(speed,-turn,0,air,0)
   assert.equal(base.roll+opposite.roll,0)
   assert.ok(base.roll>=prev&&degrees(base.roll)<13.2)
   assert.ok(base.shoulder>=0&&base.shoulder<=base.roll)
   assert.ok(base.roll<=Math.atan(speed*turn/9.81))
   assert.ok(pivot.clone().applyMatrix4(base.matrix).distanceTo(pivot)<1e-9)
   assert.ok(balance(speed,turn,0,air,1).roll<=base.roll)
   if(speed<=3.5)assert.ok(Math.abs(base.roll-.17*Math.tanh(2.65*(speed*turn/9.81))*(1-.86*air))<1e-10)
   prev=base.roll
   poses++
  }
 }
}
const roll=degrees(balance(6,.724,0,0,0).roll)
assert.ok(roll>10&&roll<11)
console.log({poses,roll})

for(const side of [-1,1]){
 const neutral=turnAids(side,0,1)
 for(let i=1;i<=1000;i++){
  const bend=side*i/1000
  const lead=turnAids(side,bend,1),guard=turnAids(-side,bend,1)
  assert.deepEqual(lead,turnAids(-side,-bend,1))
  assert.deepEqual(turnAids(side,bend,0),neutral)
  assert(lead.handOut>0&&lead.handOut<.052&&guard.handOut===0)
  assert(guard.heelForward<0&&guard.heelForward>-.071)
  assert(lead.handForward>guard.handForward)
  assert(lead.handOut>turnAids(side,bend-side*.001,1).handOut)
  assert(Math.abs(guard.heelForward-2*turnAids(-side,bend,.5).heelForward)<1e-10)
 }
}
