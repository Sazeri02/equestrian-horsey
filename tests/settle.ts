import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {landingFlex} from '../web/back'
import {ring,schooling,xc,dressage} from '../content/courses'

async function test(){
 const wasm=await WebAssembly.compile(readFileSync('public/ride.wasm'))
 let ticks=0,checks=0,peak=0,moving=0,peakFlex=0
 for(const [id,course] of [['school',schooling],['c',ring[2]],['contact',schooling],['return',xc],['xc',xc],['test',dressage('test','Schooling test')]] as const){
  const data=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
  data.c=course;data.version=15
  const run=new Run(wasm,course,0,data.help,0,0,data)
  const bank=[0],fraction=run.s.slice()
  let demand=0,tilt=0
  while(!run.finished&&run.s[0]<data.ticks){
   run.step(empty())
   const t=run.s[0]
   demand+=.38*(run.s[32]-demand)
   tilt+=.38*(demand-tilt)
   assert.equal(run.leanAt(),tilt)
   if(run.s[4]>=4.32)moving=Math.max(moving,Math.abs(tilt-run.s[32]))
   peak=Math.max(peak,Math.abs(tilt-run.s[32]))
   bank.push(tilt)
   ticks++
  }
  for(let t=bank.length-1;t>=1;t-=57){
   run.seek(t)
   assert.equal(run.leanAt(),bank[t])
   fraction[0]=t-.5
   assert.ok(Math.abs(run.leanAt(fraction)-.5*(bank[t-1]+bank[t]))<1e-12)
   checks++
  }
  run.seek(0)
  assert.equal(run.leanAt(),0)
 }
 assert.ok(ticks>160000&&peak>0&&peak<.3&&moving<.2)
 for(let j=0;j<1000;j++){
  const duration=(94+j/1000)/120
  const over=Math.ceil(duration*120)-duration*120
  let sum=0
  for(let n=-3;n<=2;n++){
   const incoming=n<0?(n+over)/120:n/120
   const pad=landingFlex(650+n,duration,incoming)
   assert.ok(pad>=0&&pad<=.005201)
   sum+=pad
   peakFlex=Math.max(peakFlex,pad)
  }
  assert.ok(Math.abs(sum-.0052)<1e-10)
  // The clock clamps to zero on the partially presented landing tick.
  for(let i=1;i<32;i++){
   const a=i/32
   const desired=.0052*((1-a)*over+a*(1-over))
   assert.ok(Math.abs(landingFlex(649+a,duration,0)-desired)<1e-10)
  }
 }
 assert.equal(landingFlex(1,1,Infinity),0)
 console.log(ticks,'turn samples,',checks,'reverse seeks and half ticks. Peak turn lag in radians/s',peak,'at canter speed or faster',moving)
 console.log('1000 flight fractions, 31000 interpolation checks. Maximum extra clearance in mm',peakFlex*1000)
}
test().catch(e=>{console.error(e);process.exitCode=1})
