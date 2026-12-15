import assert from 'node:assert/strict'
import {openingAt} from '../web/back'
const prior=(arc:number)=>{
 const t=Math.min(1,Math.max(0,(arc-.536)/.445))
 return t*t*(3-2*t)
}
let peak=0,early=0
for(let i=0;i<=10000;i++){
 const t=i/10000,value=openingAt(t)
 if(t<=.448||t>=.848)assert.equal(value,prior(t))
 assert(value>=0&&value<=1)
 if(i){
  const speed=(value-openingAt((i-1)/10000))*10000
  peak=Math.max(peak,speed)
  assert(speed>=0)
 }
 early=Math.max(early,value-prior(t))
}
for(const t of [.448,.70,.848,.981]){
 const h=1e-6
 assert(Math.abs(openingAt(t+h)-2*openingAt(t)+openingAt(t-h))/h<.00005)
}
console.log({peak,early})
assert(peak<3.02&&early<.12&&early>.06)
