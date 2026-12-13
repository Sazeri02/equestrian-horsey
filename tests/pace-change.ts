// Repeat the same bend at fence 33, changing only where the rider adds pace.
import {readFileSync} from 'node:fs'
import {Sim,empty,nearest,followLine} from '../web/sim'
import {suggested} from '../content/courses'
import {linked} from '../content/field'
const m=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=linked.find(c=>c.id==='sector33')!
const line=suggested(c,false)
for(let horse=0;horse<3;horse++)for(const change of [null,28,26,24,22,21,20,18,16,14,12,10]){
 const sims=[9,10].map(v=>new Sim(m,c,horse,0,0,v))
 let k=0,last=-1
 const s=sims[0].state
 for(let t=0;t<1200;t++){
  const cmd=empty()
  cmd[6]=2
  if(t<4)cmd[5]=1
  if(change&&s[21]<change)cmd[1]=.32
  k=nearest(line,s[1],s[2],k)
  cmd[0]=Math.round(followLine(s,line,k)*1000)/1000
  if(s[20]>0&&s[21]<6.8&&s[20]!==last){cmd[5]|=8;last=s[20]}
  let jump=false
  for(const r of sims)r.step(cmd,e=>{if(e.type===3)jump=true})
  if(jump){console.log(horse,change,s[0],...sims.flatMap(r=>[r.state[7].toFixed(3),r.state[15],r.state[11].toFixed(2)]));break}
 }
}
