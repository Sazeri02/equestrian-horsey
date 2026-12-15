import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {walkingRein,leatherLength} from '../web/rein'

let span=0,worstStep=0,minSag=Infinity,maxSag=0,count=0
for(const side of [-1,1])for(let i=0;i<=20;i++){
 const bow=side*.131,collect=i/20
 let last=0,shortest=Infinity,longest=0
 for(let j=0;j<120;j++){
  const phase=j*Math.PI/60
  const first=new Vector3(1.333-.009*Math.cos(phase),1.5+.069*Math.cos(phase),.109*side)
  const hand=new Vector3(.406-.028*Math.cos(phase)-.035*collect,1.819-.021*Math.cos(phase),.209*side)
  const sag=walkingRein(first,hand,bow,collect)
  assert.ok(sag>=.025&&sag<=.197)
  if(j)worstStep=Math.max(worstStep,Math.abs(sag-last))
  last=sag
  const {x,y,z}=hand.sub(first)
  const length=leatherLength(x,y,z,bow,sag)
  shortest=Math.min(length,shortest);longest=Math.max(length,longest)
  count++
 }
 if(!i)span=Math.max(span,longest-shortest)
 minSag=Math.min(minSag,last);maxSag=Math.max(maxSag,last)
}
assert.ok(span<.002&&worstStep<.004&&maxSag-minSag>.065)
console.log({count,span,worstStep,minSag,maxSag})
