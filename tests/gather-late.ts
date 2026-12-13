// Change the timing of the rider's pace and jump requests independently.
// Monitor physical contact, not just the scoring event at the obstacle.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {linked} from '../content/field'
import {suggested,terrain} from '../content/courses'
import {empty,Sim,nearest,followLine} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const total=[0,0],suspended=[0,0],miss=[0,0],gap=[0,0],step=[0,0],vertical=[0,0],repeat=[Infinity,Infinity]
let runs=0,lost=0,gained=0
for(const ask of [7.2,6.8,5.2,4.6,4]){
 const count=[0,0],unsupported=[0,0]
 for(const c of linked.filter(c=>['sector4','sector33'].includes(c.id)))for(const wide of c.id==='sector4'?[true,false]:[false]){
  const line=suggested(c,wide)
  for(let horse=0;horse<3;horse++)for(const shift of [10,12,14,16,18,20,22,24,26,28])for(const pace of [.32,-.32]){
   const sims=[11,12].map(v=>new Sim(wasm,c,horse,0,0,v))
   const s=sims[0].state,lastHits=sims.map(()=>[-100,-100,-100,-100])
   const target=c.id==='sector4'?5:33
   let k=0,last=-1
   const label=[c.id,wide,horse,shift,pace,ask].join('/')
   runs++
   for(let t=0;t<1500&&!s[29];t++){
    const cmd=empty()
    cmd[6]=2
    if(t<4)cmd[5]=1
    if(s[21]<shift)cmd[1]=pace
    k=nearest(line,s[1],s[2],k)
    cmd[0]=Math.round(followLine(s,line,k)*1000)/1000
    if(s[20]>0&&s[21]<(c.g[s[20]].num===target?ask:6.8)&&s[20]!==last){cmd[5]|=8;last=s[20]}
    let stop=false
    for(let j=0;j<2;j++){
     const a=sims[j].state
     const x=a[48],y=a[49],z=a[56],w=a[57],prev=a[19]
     sims[j].step(cmd,e=>{
      if(e.type===1){
       repeat[j]=Math.min(repeat[j],e.tick-lastHits[j][e.limb])
       lastHits[j][e.limb]=e.tick
      }
      if((e.type===3||e.type===7)&&c.g[e.index]?.num===target)stop=true
     })
     if(a[19]<0&&prev<0&&a[21]<8&&a[6]===4){
      step[j]=Math.max(step[j],Math.abs(x-a[48]),Math.abs(z-a[56]))
      vertical[j]=Math.max(vertical[j],Math.abs(y-a[49]),Math.abs(w-a[57]))
     }
     if(j&&(s[19]!==a[19]||s[28]!==a[28]||s[29]!==a[29]))throw Error('Changed launch or refusal '+label)
    }
    if(stop){
     if(s[19]<0)break
     for(let j=0;j<2;j++){
      const a=sims[j].state
      count[j]++;total[j]++
      if(!a[15])suspended[j]++
      if(!(a[15]&5)){miss[j]++;unsupported[j]++;continue}
      for(const i of [48,56])if(a[15]&(i===48?1:4)){
       const h=a[33]+a[i+1]-terrain(a[1]+Math.sin(a[3])*a[i]+Math.cos(a[3])*a[i+2],a[2]+Math.cos(a[3])*a[i]-Math.sin(a[3])*a[i+2])
       gap[j]=Math.max(gap[j],Math.abs(h))
      }
     }
     if(s[15]&5&&!(sims[1].state[15]&5))lost++
     if(!(s[15]&5)&&sims[1].state[15]&5)gained++
     break
    }
   }
  }
 }
 console.log({ask,count,unsupported})
}
console.log({runs,total,miss,suspended,gap,step,vertical,repeat,lost,gained})
assert.equal(runs,900)
assert.ok(repeat[1]>26&&gap[1]<.001)
assert.ok(miss[1]<miss[0]&&suspended[1]<suspended[0])
assert.deepEqual({total,miss,suspended,lost,gained},{total:[870,870],miss:[115,20],suspended:[56,11],lost:0,gained:95})
assert.ok(step[1]<.1&&vertical[1]<.03,'Hind swing exceeded the movement limit')
