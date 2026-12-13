// Independent stride sweep. Compare the loaded hind foot on the last
// ground tick and the launch tick as well as the takeoff decision.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Sim,empty,nearest,followLine} from '../../web/sim'
import {schooling,suggested} from '../../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const path=suggested(schooling,false)
for(const [from,to] of [[16,11],[13,9],[10,7],[8,5]]){
 let jumps=0,missing=0,suspended=0,noPrior=0,peakX=0,peakY=0,shortest=Infinity,drift=0,gap=0
 for(let horse=0;horse<3;horse++)for(let help=0;help<3;help++)for(let i=-26;i<=26;i++){
  const a=new Sim(wasm,schooling,horse,0,0,13),b=new Sim(wasm,schooling,horse,0,0,14)
  const lastBeat=[-1000,-1000,-1000,-1000]
  const s=b.state
  let j=0,last=0
  for(let k=0;k<7800&&!s[29];k++){
   const c=empty()
   c[6]=help
   if(k===0||k===152||k===345)c[5]=1
   if(s[20]>0&&s[21]<from&&s[21]>to)c[2]=i/26
   if(help&&s[20]>0&&s[21]<5.4&&s[20]!==last){c[5]|=8;last=s[20]}
   j=nearest(path,s[1],s[2],j)
   c[0]=Math.round(followLine(s,path,j)*1000)/1000
   const mask=s[15],x=s[48],y=s[49],z=s[56],w=s[57],before=s[19]
   const u=s[1],v=s[2],angle=s[3],left=s[50],right=s[58]
   const expected:string[]=[]
   a.step(c,e=>{if(e.type!==1)expected.push(JSON.stringify(e))})
   b.step(c,e=>{
    if(e.type===1&&s[6]===3){
     shortest=Math.min(shortest,e.tick-lastBeat[e.limb])
     lastBeat[e.limb]=e.tick
    }
    if(e.type!==1)assert.equal(JSON.stringify(e),expected.shift(),'Different decision')
    if(e.type===3){
     jumps++
     if(!(a.state[15]&5))missing++
     if(!a.state[15])suspended++
     if(!(s[15]&mask&5))noPrior++
     for(const f of [0,2])if(s[15]&mask&(1<<f)){
      const X=f?z:x,Z=f?right:left,p=48+4*f
      const du=s[1]+Math.sin(s[3])*s[p]+Math.cos(s[3])*s[p+2]-u-Math.sin(angle)*X-Math.cos(angle)*Z
      const dv=s[2]+Math.cos(s[3])*s[p]-Math.sin(s[3])*s[p+2]-v-Math.cos(angle)*X+Math.sin(angle)*Z
      drift=Math.max(drift,Math.hypot(du,dv))
      gap=Math.max(gap,Math.abs(s[p+1]))
     }
    }
   })
   assert.equal(expected.length,0)
   if(s[6]===3&&before<0&&s[19]<0&&s[21]<10){
    peakX=Math.max(peakX,Math.abs(s[48]-x),Math.abs(s[56]-z))
    peakY=Math.max(peakY,Math.abs(s[49]-y),Math.abs(s[57]-w))
   }
  }
  assert.equal(s[29],1)
  assert.deepEqual(s.slice(26,31),a.state.slice(26,31))
 }
 console.log({from,to,jumps,missing,suspended,noPrior,drift,gap,peakX,peakY,shortest})
 assert.equal(jumps,3816)
 assert.equal(noPrior,0)
 assert.ok(gap<.0005&&drift<.00001&&peakX<.112&&peakY<.048&&shortest>=47)
}
