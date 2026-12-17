import assert from 'node:assert/strict'
import {landingInclination,landingRelease,wristTravel} from '../web/back'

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

// Check the joint limit used at a stadium rail throughout the descent.
// Keep some flexion at the elbow even when reaching down a long neck.
let extension=0,velocity=0
for(const flight of [.76,.84,.925,1.05])for(const launch of [4,6.5,8.5]){
 const travel=(t:number)=>landingRelease(t,landingInclination(t,flight,launch,false))
 for(const t of [-.295,-.056,.012,.196]){
  const h=1e-6
  assert(Math.abs(travel(t+h)-2*travel(t)+travel(t-h))/h<.00002)
 }
 assert.equal(travel(0),travel(.01))
 for(let i=-400;i<=300;i++){
  const t=i*.001,delta=travel(t),a=landingInclination(t,flight,launch,false)
  assert(delta>=0&&delta<=.2*a)
  if(t<=-.295||t>=.196)assert.equal(delta,0)
  const d=travel(t+.001)-delta
  if(t<0)assert(d>=0)
  else assert(d<=0)
  extension=Math.max(extension,delta)
  velocity=Math.max(velocity,Math.abs(d)*1000)
 }
}
console.log('Extra reach allowed in metres and peak rate',extension,velocity)
assert(extension>.06&&extension<.07&&velocity<.85)

// Sample the entire displayed interval, including a nearly exhausted
// last airborne step. A rewind uses the same fractional time.
for(const over of [0,.1,.49,.71,.98,.999]){
 const flight=(112-over)/120
 const travel=(u:number)=>{
  const seconds=(u>=0?u:u< -1?u+over:u*(1-over))/120
  return wristTravel(800+u,flight,seconds)??{x:0,y:0}
 }
 for(let i=-6;i<=5;i++){
  const a=travel(i),b=travel(i+1)
  if(Math.abs(i)>=5)assert(Math.hypot(a.x,a.y)<1e-12)
  for(let k=0;k<100;k++){
   const q=k/100,w=travel(i+q)
   assert(Math.hypot(w.x,w.y)<.020)
   for(const axis of ['x','y'] as const)assert(Math.abs(w[axis]-(a[axis]*(1-q)+b[axis]*q))<1e-10,JSON.stringify({i,q,w,a,b,over}))
  }
 }
}
