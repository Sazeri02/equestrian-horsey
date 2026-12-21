import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {empty,Sim} from '../web/sim'
import {schooling} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const straight={...schooling,spawn:[0,-28] as [number,number],yaw:0,
 g:schooling.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]] as [number,number]}))}
for(const [version,shift] of [[17,.095],[18,.045]])for(const gait of [0,1,2,3,4]){
 const horse=gait===4?1:0
 const prior=new Sim(wasm,straight,horse,0,0,version),current=new Sim(wasm,straight,horse)
 const a=prior.state,b=current.state
 let strikes=0,loaded=0
 const planted=new Map<number,number>()
 for(let step=0;step<700;step++){
  const input=empty()
  if(gait===4)input[1]=1
  if(step<=Math.min(3,gait))input[5]=1
  const hits=new Map<number,number>()
  if(step){
   prior.step(input,e=>{if(e.type===1)hits.set(e.limb,e.v)})
   current.step(input,e=>{
    if(e.type!==1)return
    const expected=hits.get(e.limb)
    assert.ok(expected!==undefined)
    assert.ok(Math.abs(e.v-expected+(e.limb%2?0:shift))<.00001)
    hits.delete(e.limb)
    if(!(e.limb%2))strikes++
   })
  }
  assert.equal(hits.size,0)
  assert.equal(a[15],b[15])
  assert.equal(a[4],b[4])
  for(let j=0;j<4;j++){
   const x=48+4*j
   if(!(b[15]&(1<<j))){planted.delete(j);continue}
   if(j%2){assert.equal(a[x],b[x]);continue}
   assert.ok(Math.abs(b[x]-a[x]+shift)<.00001)
   assert.equal(b[x+1],0)
   const world=b[2]+b[x]
   assert.ok(Math.abs((planted.get(j)??world)-world)<.00001)
   planted.set(j,world)
   loaded++
  }
 }
 assert.equal(b[6],gait)
 assert.ok(loaded>100&&(!gait||strikes>3))
 console.log({version,gait,loaded,strikes})
}
