import {strict as assert} from 'node:assert'
import {stops} from '../content/circuit'
import {mowing,rollPattern} from '../web/mowing'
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
for(let i=0;i<stops.length;i++){
 const {tone}=rollPattern(i,false),lit=rollPattern(i,true)
 let sum=0,sum2=0,worst=0,k=0
 for(let x=-43;x<=43;x+=.75)for(let z=-58;z<=58;z+=.75){
  const value=tone(x,z,0,0,.2)
  assert(Math.abs(lit.tone(x,z,0,0,.2)-.56*value)<1e-10)
  assert(Math.abs(tone(x,z,1,0,.2)-.08*value)<1e-10)
  assert(Math.abs(tone(x,z,0,1,.2)-.24*value)<1e-10)
  sum+=value
  sum2+=value*value
  worst=Math.max(worst,Math.abs(value))
  k++
 }
 assert(Math.abs(sum/k)<.01)
 assert(worst<.16)
 assert(Math.sqrt(sum2/k)>.029)
}
console.log('All ten fields retain balanced colour with less contrast on worn, dark and perimeter grass')
