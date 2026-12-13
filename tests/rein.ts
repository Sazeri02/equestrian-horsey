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
