import assert from 'node:assert/strict'
import {competitionBell} from '../web/bell'
for(const rate of [22050,44100,48000,96000]){
 const start=competitionBell(rate,false),end=competitionBell(rate,true)
 assert.notDeepEqual(start,end)
 for(const [finish,data] of [[false,start],[true,end]] as const){
  assert.deepEqual(data,competitionBell(rate,finish))
  assert.equal(data.length,Math.ceil(rate*1.65))
  assert.ok(data[0]===0&&data.at(-1)===0)
  assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.19))
  const rms=(at:number)=>Math.sqrt(data.slice(Math.round(rate*at),Math.round(rate*(at+.1))).reduce((s,x)=>s+x*x,0)/(.1*rate))
  assert(rms(0)>.018&&rms(.3)>.002&&rms(.3)<rms(0)&&rms(1.5)<.00012)
 }
}
