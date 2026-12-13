// Reproduce the late-request sweep and retain the final approach of each
// unsupported effort. Read the state before and after the launch transition.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {linked} from '../content/field'
import {suggested,terrain} from '../content/courses'
import {empty,Sim,nearest,followLine} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let attempts=0,refusals=0,efforts=0,unsupported=0,suspended=0
const histogram=new Map<number,number>()
console.log('sector,line,horse,paceChangeM,pace,jumpRequestM,launchTick,phase,requestAgeTicks,hindGapTicks,contacts,lowestHindMm')
for(const ask of [7.2,6.8,5.2,4.6,4]){
 for(const c of linked.filter(c=>['sector4','sector33'].includes(c.id)))for(const wide of c.id==='sector4'?[true,false]:[false]){
  const line=suggested(c,wide)
  for(let horse=0;horse<3;horse++)for(const shift of [10,12,14,16,18,20,22,24,26,28])for(const pace of [.32,-.32]){
   const sim=new Sim(wasm,c,horse,0,0,12),s=sim.state
   const target=c.id==='sector4'?5:33
   let k=0,last=-1,asked=-1,hind=-1
   attempts++
   for(let t=0;t<1500&&!s[29];t++){
    const cmd=empty()
    cmd[6]=2
    if(t<4)cmd[5]=1
    if(s[21]<shift)cmd[1]=pace
    k=nearest(line,s[1],s[2],k)
    cmd[0]=Math.round(followLine(s,line,k)*1000)/1000
    if(s[20]>0&&s[21]<(c.g[s[20]].num===target?ask:6.8)&&s[20]!==last){
     cmd[5]|=8;last=s[20];asked=t+1
    }
    let action=0
    sim.step(cmd,e=>{
     if((e.type===3||e.type===7)&&c.g[e.index]?.num===target)action=e.type
    })
    if(s[15]&5)hind=s[0]
    if(!action)continue
    if(action===7){refusals++;break}
    efforts++
    if(!(s[15]&5)){
     unsupported++
     if(!s[15])suspended++
     const gap=s[0]-hind
     histogram.set(gap,(histogram.get(gap)||0)+1)
     const above=[48,56].map(i=>{
      const u=s[1]+Math.sin(s[3])*s[i]+Math.cos(s[3])*s[i+2]
      const v=s[2]+Math.cos(s[3])*s[i]-Math.sin(s[3])*s[i+2]
      return s[33]+s[i+1]-terrain(u,v)
     })
     console.log([c.id,wide?'wide':'direct',['Thalia','Orion','Sienna'][horse],shift,pace,ask,s[0],s[7].toFixed(4),s[0]-asked,gap,s[15],(1000*Math.min(...above)).toFixed(2)].join(','))
    }
    break
   }
  }
 }
}
console.error({attempts,refusals,efforts,unsupported,suspended,histogram})
assert.deepEqual({attempts,refusals,efforts,unsupported,suspended},{attempts:900,refusals:30,efforts:870,unsupported:20,suspended:11})
