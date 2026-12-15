import {strict as assert} from 'node:assert'
import {stops} from '../content/circuit'
import {mowing} from '../web/mowing'
const plans=new Set()
for(let i=0;i<stops.length;i++){
 const cut=mowing(i),{x,z,rate,strength,nap}=cut
 assert(Math.abs(x*x+z*z-1)<1e-10)
 const width=Math.PI/rate
 assert(width>=3&&width<6&&strength>0&&strength<.17)
 plans.add([x,z,width].join())
 let dark=0,light=0
 for(let u=-44;u<=44;u++)for(let v=-59;v<=59;v++){
  const n=nap(u,v)
  assert(Math.abs(n+nap(u-z*width,v+x*width))<1e-10)
  assert(Math.abs(n-nap(u+x*30,v+z*30))<1e-10)
  if(n>.9)light++
  if(n<-.9)dark++
 }
 assert(Math.min(light,dark)>3000)
}
assert.equal(plans.size,stops.length)
console.log(plans.size,'venues with reversible passes and distinct cuts')
