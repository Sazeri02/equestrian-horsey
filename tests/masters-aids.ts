import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {finals} from '../content/masters'
import {Run} from '../web/run'
import {empty,nearest,followLine} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
// Feed steering and explicit button requests through the normal Club and
// Expert inputs. Deterministic line following is confined to this fixture.
for(const distance of [5.45,6.5])for(const help of [1,2])for(const horse of [0,1,2]){
 let clean=0,completed=0,missed=0,late=0
 for(const c of finals)for(const omit of [false,true]){
  const r=new Run(wasm,c,horse,help),s=r.s
  let j=0,asked=0
  while(!r.finished&&s[0]<c.limit*130&&(!omit||!r.rec.events.some(e=>e.type===7))){
   const cmd=empty();cmd[6]=help
   if(s[0]<3)cmd[5]=1
   j=nearest(c.route,s[1],s[2],j)
   cmd[0]=Math.round(1000*followLine(s,c.route,j))/1000
   if(!omit&&s[20]===s[24]&&s[20]>asked&&s[21]<distance){
    asked=s[20];cmd[5]|=8
    if(s[21]<4)late++
   }
   r.step(cmd)
  }
  if(omit){
   if(r.rec.events.some(e=>e.type===7&&e.index===1))missed++
  }else{
   if(s[29]===1)completed++
   if(s[29]===1&&!r.score)clean++
  }
 }
 console.log({distance,help,horse,clean,completed,missed,late})
 assert.equal(missed,10)
 assert.equal(completed,10)
 if(distance===5.45){assert.equal(clean,10);assert.equal(late,0)}
}
