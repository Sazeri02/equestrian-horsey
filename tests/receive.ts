import assert from 'node:assert/strict'
import {landingInclination} from '../web/back'

let peak=0,rate=0
for(const xc of [true,false])for(const flight of [.78,.84,.906,.987,1.05])for(const launch of [4,5.5,6.2,7,8.5,10.6]){
 const f=(t:number)=>landingInclination(t,flight,launch,xc)
 assert.equal(f(Infinity),0)
 assert.equal(f(-flight/2),0)
 assert.equal(f(.253),0)
 assert.equal(f(0),f(.01))
 for(const t of [-.44*flight,-.026,.019,.253]){
  const h=.000001
  assert.ok(Math.abs(f(t+h)-2*f(t)+f(t-h))/h<.00003)
 }
 for(let i=-600;i<315;i++){
  const u=i*.001,a=f(u),d=f(u+.001)-a
  if(i<0)assert(d>=0)
  else assert(d<=0)
  peak=Math.max(peak,a)
  rate=Math.max(rate,1000*Math.abs(d))
  assert(a>=0&&a<=(xc?.1475:flight<=.815?.25:.353))
  // The added travel follows the flight duration and launch speed.
  // Check the full curve independently of the tick samples.
  const ease=(u:number)=>{const q=Math.min(1,Math.max(0,u));return q*q*(3-2*q)}
  const speed=ease((launch-5.45)/3.01)
  const old=(xc?.59:1)*(.092+.092*speed+.066*ease((flight-.78)/.234))
  const extra=xc?0:ease((flight-.815)/.148)*(.079+.024*speed)
  assert(Math.abs(f(0)-old-extra)<1e-10)
  assert(a<=landingInclination(u,flight,launch+1,xc))
 }
}
assert(Math.abs(peak-.353)<1e-10&&rate<2.27)
console.log('Landing angle offset and peak speed in radians',peak,rate)
