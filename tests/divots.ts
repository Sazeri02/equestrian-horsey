import assert from 'node:assert/strict'
import {priorStrides,divots} from '../web/divots'
import {coursesAt,visit} from '../content/circuit'
import {schooling} from '../content/courses'

let count=0,gap=Infinity,furthest=0
for(let site=0;site<10;site++)for(const c of coursesAt(site)){
 const fences=c.g.filter(g=>g.k)
 let n=0
 priorStrides(c,21337+211*site,(x,z,fx,fz,landing,depth,drag)=>{
  const g=fences[Math.floor(n/136)]
  const [a,b]=g.d,s=(x-g.p[0])*a-(z+g.p[1])*b
  const beyond=landing?s-g.l:-s
  assert.equal(landing,n%8>=4)
  assert.ok(beyond>.35&&beyond<5.2)
  assert.ok(Math.abs(Math.hypot(fx,fz)-1)<1e-5&&fx*a-fz*b>.95)
  assert.ok(depth>0&&depth<1&&drag>=.03&&drag<.22)
  gap=Math.min(gap,beyond);furthest=Math.max(furthest,beyond)
  n++
 })
 assert.equal(n,fences.length*136)
 count+=n
}
console.log({count,gap,furthest})
for(const sand of [true,false])for(const density of [12,20]){
 const c=visit(schooling,0,0,sand)
 const w=90*density,h=120*density,seed=21337
 const make=(sign:number)=>{
  const data=new Uint8ClampedArray(w*h*4).fill(117)
  divots(data,w,h,c,seed,sand,{x:sign*19,y:30,z:-sign*16})
  return data
 }
 const a=make(1),b=make(-1)
 assert.deepEqual(a,make(1))
 let changed=0,directional=0,low=255,high=0
 for(let i=0;i<a.length;i+=4){
  if(a[i]===117&&a[i+1]===117&&a[i+2]===117)continue
  changed++
  if(a[i]!==b[i])directional++
  assert.equal(a[i+3],117)
  if(sand)assert.ok(a[i]===a[i+1]&&a[i+1]===a[i+2])
  else assert.ok(a[i]>=a[i+1])
  low=Math.min(low,a[i+1]);high=Math.max(high,a[i])
 }
 console.log({sand,density,changed,directional,low,high})
 assert.ok(changed>300*density&&changed<.025*w*h&&directional>.52*changed)
 if(sand){
  // Even overlapping cuts stay above damp sand and below a dry rim.
  assert.ok(low>=Math.round(.56*117)&&high<=Math.round(1.34*117))
 }
 assert.ok(low<87&&high>132)
}
