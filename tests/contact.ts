import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Sim,empty} from '../web/sim'
import {schooling,xc,dressage,terrain} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync(process.env.WASM||'public/ride.wasm'))
const log=JSON.parse(readFileSync("tests/traces/school.json","utf8"));let step=0,active=empty()
// A section clear of the start box and all jumping questions.
const hillside={...xc,spawn:[13,28] as [number,number],yaw:0}
for(let [name,c,count] of [['school',schooling,5750],['right',hillside,2750],['left',hillside,2750],['straight',xc,1100],['court',dressage('test','A'),820],['gallop',xc,1800],['slope',hillside,900]] as const){
 const sim=new Sim(wasm,c),s=sim.state
 const a:number[][]=[],prior:number[][]=[],drift:number[]=[],contact=[-1000,-1000,-1000,-1000]
 let mask=0,sweep=0,when=0,gap=Infinity,landings=0,groundError=0
 const turn=name==='right'?1:name==='left'?-1:0
 for(let i=0;i<count;i++){
  let cmd=empty()
  if(name!=='slope'&&(i<3||name==='gallop'&&i===3))cmd[5]=1
  if(turn<0&&i===160)cmd[5]=16
  if(turn&&i>200)cmd[0]=.73*turn
  if(name==='court'&&i===460)cmd[5]=4
  if(name==='school'){
   const rec=log.steps[step]
   if(rec?.tick===i+1){active=rec.input;step++}
   cmd=active
  }
  sim.step(cmd,e=>{
   if(e.type===12)landings++
   if(e.type!==1)return
   gap=Math.min(gap,i-contact[e.limb]);contact[e.limb]=i
  })
  if(s[29])break
  for(let j=0;j<4;j++){
   const ix=48+4*j,x=s[ix],z=s[ix+2],cx=Math.sin(s[3]),cz=Math.cos(s[3])
   const pt=[s[1]+cx*x+cz*z,s[33]+s[ix+1],s[2]+cz*x-cx*z]
   const dist=(p:number[])=>Math.hypot(...pt.map((v,i)=>v-p[i]))
   if(s[15]&(1<<j)){
    if(mask&(1<<j))drift.push(dist(a[j]))
    else a[j]=pt
    if(c.mode===2)groundError=Math.max(groundError,Math.abs(pt[1]-terrain(pt[0],pt[2])))
   }
   if(prior[j]&&dist(prior[j])>sweep){sweep=dist(prior[j]);when=i+1}
   prior[j]=pt
  }
  mask=s[15]
  if(turn&&i>300)assert.equal(s[8],turn,name+' canter changed lead')
  if(name==='slope')assert.equal(mask,15,'Lost standing support on slope')
 }
 drift.sort((a,b)=>a-b)
 console.log(name,'ticks',s[0],'anchor drift cm [95%,99%,max]',...[.95,.99,.99999].map(v=>(100*drift[Math.floor(drift.length*v)]).toFixed(4)),'largest step m',sweep.toFixed(4),'tick',when,'shortest step interval ticks',gap,'turns',(s[3]/(2*Math.PI)).toFixed(2),'max terrain error mm',(1000*groundError).toFixed(3))
 if(!process.env.WASM){
  assert.ok(drift.length>250&&drift.at(-1)!<.02,name+' lost its stance anchor')
  assert.ok(sweep<.18,name+' discontinuous swing on tick '+when)
  assert.ok(gap>=15,name+' double beat, gap '+gap)
  assert.ok(groundError<.001,name+' hovering on terrain')
  if(turn)assert.ok(turn*s[3]>4*Math.PI&&s[0]===count,name+' did not complete two circles')
  if(name==='school')assert.equal(landings,8,'Did not land all eight efforts')
  if(name==='court')assert.ok(!s[6]&&mask===15,'Incomplete halt')
  if(name==='slope')assert.ok(Math.abs(s[49]-s[53])>.01,'Slope was too flat')
 }
}
