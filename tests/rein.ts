import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {hangingRein,leatherLength,spans} from '../web/rein'

const first=new Vector3(1.24,1.67,-.105)
let count=0,worst=0
for(const maxDrop of [.17,.193,.219])for(const forward of [.32,.54,.71])for(const height of [1.6,1.9,2.12]){
 const grip=new Vector3(forward,height,-.23)
 const {x,y,z}=grip.clone().sub(first),bow=-.147
 const mirror=(v:Vector3)=>new Vector3(v.x,v.y,-v.z)
 let previous=0
 for(let step=0;step<500;step++){
  const paid=.68+step*.0015
  const sag=hangingRein(first,grip,bow,paid,maxDrop)
  assert.ok(sag>=.025&&sag<=maxDrop&&sag>=previous)
  assert.equal(sag,hangingRein(mirror(first),mirror(grip),-bow,paid,maxDrop))
  if(step)worst=Math.max(worst,sag-previous)
  previous=sag
  let distance=0,last=first
  for(let i=1;i<=spans;i++){
   const t=i/spans,arc=Math.sin(Math.PI*t)
   const point=first.clone().lerp(grip,t).add(new Vector3(0,-sag*arc,bow*arc))
   distance+=point.distanceTo(last)
   last=point
  }
  assert.ok(Math.abs(leatherLength(x,y,z,bow,sag)-distance)<1e-12)
  count++
 }
}
assert.ok(worst<.003)
console.log(count,'rein curves. Symmetric contact, monotone release, length matches mesh spans. Largest sag change for 1.5 mm payout (mm)',1000*worst)

import {reinWave} from '../web/rein'
let travel=0,step=0,stretch=0
for(const speed of [5,7,9])for(const sag of [.025,.07,.11,.15,.219]){
 const base=leatherLength(-.85,.23,-.1,-.15,sag)
 for(let k=-9;k<=66;k++){
  let length=0,last=0
  for(let i=0;i<=spans;i++){
   const t=i/spans,sec=k/120
   const dy=reinWave(t,sec,sag,speed)
   if(!i||i===spans||sag===.025||sec<=-.05||sec>=.52)assert.equal(dy,0)
   travel=Math.max(travel,Math.abs(dy))
   step=Math.max(step,Math.abs(dy-reinWave(t,sec-1/120,sag,speed)))
   if(i){
    const arc=Math.sin(t*Math.PI)-Math.sin((t-1/spans)*Math.PI)
    length+=Math.hypot(.85/spans,.23/spans-sag*arc-dy+last,-.1/spans-.15*arc)
   }
   last=dy
  }
  stretch=Math.max(stretch,Math.abs(length-base))
 }
}
console.log({travel,step,stretch})
assert.ok(travel>.008&&travel<.019&&step<.005&&stretch<.005)
for(const sec of [-.051,-.049,-.03,0,.08,.18,.27,.45,.519,.521]){
 for(const t of [.05,.3,.65,.95]){
  const wave=reinWave(t,sec,.13,8)
  assert.ok(Math.abs(wave-reinWave(t,sec+.0001,.13,8))<.000055)
  assert.ok(Math.abs(wave-reinWave(t,sec-.0001,.13,8))<.000055)
 }
}

import {canterLength,followBit} from '../web/rein'
import {carriageHeight} from '../web/carriage'
for(let mount=0;mount<6;mount++)for(const speed of [4,6,9])for(const turn of [-.85,0,.85]){
 const height=carriageHeight(mount)
 const paid=canterLength(height,speed,.3,turn,-1)
 assert.equal(paid,canterLength(height,speed,.3,-turn,1))
 assert(paid>canterLength(height,speed,1,turn,-1))
 const bit=new Vector3(1.32,1.47+height,-.109)
 const mirror=(v:Vector3)=>new Vector3(v.x,v.y,-v.z)
 let last:Vector3|undefined
 for(let i=0;i<=300;i++){
  const initial=new Vector3(.31+i*.001,1.82,-.231),hand=initial.clone()
  followBit(bit,hand,-.131,paid,0)
  assert.deepEqual(hand,initial)
  const other=mirror(hand)
  followBit(bit,hand,-.131,paid,1)
  followBit(mirror(bit),other,.131,paid,1)
  assert.deepEqual(hand,mirror(other))
  assert.equal(hand.z,initial.z)
  assert(hand.distanceTo(initial)<=.090)
  const error=(pt:Vector3)=>Math.abs(leatherLength(pt.x-bit.x,pt.y-bit.y,pt.z-bit.z,-.131,.055)-paid)
  assert(error(hand)<=error(initial)+1e-12)
  if(last)assert(hand.distanceTo(last)<.0011)
  last=hand
 }
}
