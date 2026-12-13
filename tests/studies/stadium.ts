// Diagnostic only. Compare the packaged simulator with a separately built trial.
// An unsupported takeoff has neither hind foot planted at the launch event.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Sim,empty,nearest,followLine} from '../../web/sim'
import {schooling,suggested} from '../../content/courses'
const baseline=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const trial=process.env.TRIAL?new WebAssembly.Module(readFileSync(process.env.TRIAL)):undefined
const path=suggested(schooling,false)
const extra=process.argv.includes('--extra')
const amounts=extra?[-.94,-.86,-.74,-.57,-.48,-.36,-.17,-.03,.09,.18,.28,.49,.67,.79,.92]:[-.68,0,.35,-.25]
function sweep(wasm:WebAssembly.Module,rev:number){
 const results:string[]=[]
 let starts=0,finished=0,refusals=0,jumps=0,unsupported=0,suspended=0
 let earliest=Infinity,horizontal=0,vertical=0
 for(let horse=0;horse<3;horse++)for(const help of [1,0,2])for(const ask of [5.4,2.25,6.5,4.2])for(const amount of amounts){
  if(help===0&&ask!==5.4)continue
  const sim=new Sim(wasm,schooling,horse,0,0,rev),s=sim.state
  const previous=[-1000,-1000,-1000,-1000]
  starts++
  let last=0,j=0
  for(let k=0;k<7800&&!s[29];k++){
   const c=empty()
   c[6]=help
   if(k===0||k===152||k===345)c[5]=1
   if(s[20]>0&&s[21]<13&&s[21]>9)c[2]=amount
   if(help&&s[20]>0&&s[21]<(s[20]===1?ask:5.4)&&last!==s[20]){c[5]|=8;last=s[20]}
   j=nearest(path,s[1],s[2],j)
   c[0]=Math.round(followLine(s,path,j)*1000)/1000
   const x=s[48],y=s[49],z=s[56],w=s[57],before=s[19]
   sim.step(c,e=>{
    if(e.type===1&&s[6]===3){
     earliest=Math.min(earliest,e.tick-previous[e.limb])
     previous[e.limb]=e.tick
    }
    if(e.type!==1)results.push(JSON.stringify(e))
    if(e.type===7)refusals++
    if(e.type!==3)return
    jumps++
    if(!(s[15]&5))unsupported++
    if(!s[15])suspended++
   })
   if(s[6]===3&&before<0&&s[19]<0&&s[21]<10){
    horizontal=Math.max(horizontal,Math.abs(s[48]-x),Math.abs(s[56]-z))
    vertical=Math.max(vertical,Math.abs(s[49]-y),Math.abs(s[57]-w))
   }
  }
  if(s[29]===1)finished++
  results.push(JSON.stringify([s[0],s[26],s[27],s[28],s[29]]))
 }
 const counts={starts,finished,refusals,jumps,unsupported,suspended}
 console.log({rev,...counts,earliest,horizontal,vertical})
 assert.ok(earliest>=39,'Duplicate canter beat')
 return {results,counts}
}
const a=sweep(baseline,13)
assert.deepEqual(a.counts,extra?
 {starts:405,finished:369,refusals:36,jumps:2952,unsupported:415,suspended:250}:
 {starts:108,finished:98,refusals:10,jumps:784,unsupported:82,suspended:54})
if(trial){
 const b=sweep(trial,14)
 assert.equal(b.results.length,a.results.length)
 for(let i=0;i<a.results.length;i++)assert.equal(b.results[i],a.results[i],'Different competition outcome at event '+i)
 assert.ok(b.counts.unsupported<a.counts.unsupported)
 console.log('All non-footfall events, final clocks, penalties and statuses match.')
}
