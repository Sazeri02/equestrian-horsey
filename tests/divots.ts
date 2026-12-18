import assert from 'node:assert/strict'
import {priorStrides,divots,canterTracks} from '../web/divots'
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

// A constant-radius bend in the x,z plane. On a clockwise arc the
// two longer outside slides should be on the larger circle, including
// when the guide points are closer together.
for(const dir of [-1,1])for(const n of [55,213]){
 const r=14
 const route=Array.from({length:n+1},(_,i):[number,number]=>{
  const t=Math.PI*i/n
  return [r*Math.cos(t),-dir*r*Math.sin(t)]
 })
 const slides:number[][]=[[],[]]
 canterTracks({...schooling,route,g:[]},21337,(x,z,a,b,fore,depth,drag)=>{
  const d=Math.hypot(x,z)
  assert.ok(Math.abs(d-r)<3)
  assert.ok(dir*(x*b-z*a)/d>.94)
  slides[Number(d>r)].push(drag)
 })
 const mean=(a:number[])=>a.reduce((s,t)=>s+t,0)/a.length
 const total=slides.flat().length
 console.log({dir,n,total,inner:mean(slides[0]),outer:mean(slides[1])})
 assert(total>680&&total<880&&mean(slides[1])>mean(slides[0])+.006)
}

let tracks=0
for(let site=0;site<10;site++){
 const c=visit(coursesAt(site)[3],site,0,true)
 let count=0
 canterTracks(c,21337+211*site,(x,z,a,b,fore,depth,drag)=>{
  assert.ok(Math.abs(x)<=44.7&&Math.abs(z)<=59.7)
  assert.ok(Math.abs(Math.hypot(a,b)-1)<1e-6)
  assert.ok(drag>.03&&drag<.222&&depth>0&&depth<1)
  for(const g of c.g)if(g.k){
   const dx=x-g.p[0],dz=z+g.p[1]
   const along=dx*g.d[0]-dz*g.d[1],side=dx*g.d[1]+dz*g.d[0]
   assert.ok(along<=-4.8||along>=g.l+4.8||Math.abs(side)>=g.w/2+1)
  }
  count++
 })
 assert(count>1500)
 tracks+=count
}
console.log('Canter tracks away from fences',tracks)

// Repeat the same fence line until the old grass marks overlap heavily.
// Compacted ground still receives light. Broken roots warm the edge.
for(const density of [12,20]){
 const w=90*density,h=120*density
 const c=visit(schooling,0,0,false)
 const g=c.g.find(g=>g.k)!
 const repeated={...c,g:Array.from({length:16},()=>g),route:[]}
 const a=new Uint8ClampedArray(w*h*4)
 for(let i=0;i<a.length;i+=4){
  a[i]=93;a[i+1]=124;a[i+2]=26;a[i+3]=255
 }
 divots(a,w,h,repeated,21337,false,{x:34,y:13,z:32})
 let yellow=0,green=0,min=255,max=0
 for(let i=0;i<a.length;i+=4){
  const v=a[i+1]
  if(v===124&&a[i]===93)continue
  assert.equal(a[i+3],255)
  if(a[i]>v+8)yellow++
  if(a[i]<v)green++
  min=Math.min(min,v);max=Math.max(max,v)
 }
 console.log('Repeated turf',{density,min,max,yellow,green})
 assert.ok(min>=68&&max<=164&&yellow>density&&green>density)
}
