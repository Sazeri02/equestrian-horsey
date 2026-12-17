import assert from 'node:assert/strict'
import {harrow} from '../web/harrow'
import {noise} from '../web/weather'
const angles=new Set<number>(),tones=new Set<number>()
for(let i=0;i<10;i++){
 const plan=harrow(i),repeat=harrow(i)
 const {x,z,frequency,width,tracks}=plan
 assert.ok(Math.abs(x*x+z*z-1)<1e-10)
 assert.ok(width>2&&width<3.3&&frequency>=50&&frequency<80)
 angles.add(x);tones.add(plan.red+256*plan.green+65536*plan.blue)
 const random=noise(i*211+21337)
 let peak=0,step=0
 for(let k=0;k<=16000;k++){
  const u=44*Math.cos(k*.0591),v=59*Math.sin(k*.114)
  const a=random(u*.23,v*.23),b=random(u*1.8,v*1.8),c=random(u*6.5,v*6.5)
  const l=tracks(u,v,a,b,c,0)
  assert.equal(l,repeat.tracks(u,v,a,b,c,0))
  assert.ok(Math.abs(l*.07-tracks(u,v,a,b,c,1))<1e-9)
  peak=Math.max(peak,Math.abs(l))
  step=Math.max(step,Math.abs(l-tracks(u+.002,v+.002,a,b,c,0)))
 }
 assert.ok(peak>.082&&peak<.11&&step<.006)
 console.log(i,{peak,step})
}
assert.equal(angles.size,10)
assert.equal(tones.size,10)

// The displaced survey grid may bend, but must never reverse. Bound
// the largest singular value of each displacement derivative for every
// possible phase. The cosine multipliers can only reduce these norms.
import {bends} from '../web/footing-scans'
let distortion=0
for(const {x,y,u,v,amount} of bends){
 const sum=x*x+y*y+u*u+v*v,det=x*v-y*u
 distortion+=Math.abs(amount)*Math.sqrt((sum+Math.sqrt(sum*sum-4*det*det))*.5)
}
assert(distortion<.45)
for(const [tile,extent] of [[2.6,90],[3.35,120]]){
 for(const side of [0,1]){
  let sq=0,n=0
  for(let i=0;i<extent*4;i++)for(let j=0;j<extent*4;j+=7){
   const offset=(step:number)=>bends.reduce(([du,dv],{x,y,u,v,amount})=>{
    const a=i*.25/tile+step*side,b=j*.25/tile+step*(1-side)
    return [du+amount*Math.sin(x*a+y*b),dv+amount*Math.sin(u*a+v*b)]
   },[0,0])
   const [a,b]=offset(0),[c,d]=offset(1)
   sq+=(a-c)**2+(b-d)**2
   n++
  }
  const rms=Math.sqrt(sq/n)
  console.log({tile,side,rms,distortion})
  assert(rms>.15&&rms<.29)
 }
}

import {sandTraffic} from '../web/harrow'
import {coursesAt,visit} from '../content/circuit'
for(let site=0;site<10;site++){
 const course=visit(coursesAt(site)[3],site,0,true)
 const {w,h,pixels,wear}=sandTraffic(course)
 assert.deepEqual(pixels,sandTraffic(visit(coursesAt(site)[3],site,3,true)).pixels)
 assert.equal(w,361)
 assert.equal(h,481)
 let disturbed=0,clear=0,count=0
 for(const g of course.g){
  if(!g.k)continue
  const read=(u:number)=>wear(g.p[0]+g.d[0]*u,-g.p[1]-g.d[1]*u)
  disturbed+=read(g.l+2.35)+read(-2)
  clear+=read(.5*g.l)
  count++
 }
 assert.ok(disturbed/(2*count)>.74&&clear/count<.28)
 // World +z points down the data texture. The two ends of the ring
 // must sample the same texels in the baked colour and both shaders.
 for(let j=0;j<h-1;j+=17)for(let i=0;i<w-1;i+=19){
  const x=i*.25-45,z=j*.25-60
  const u=(4*x+180.5)/361,v=(4*z+240.5)/481
  assert.ok(Math.abs(wear(x,z)-pixels[Math.floor(v*h)*w+Math.floor(u*w)]/255)<1e-6)
 }
 console.log(site,count,disturbed/(2*count),clear/count)
}
