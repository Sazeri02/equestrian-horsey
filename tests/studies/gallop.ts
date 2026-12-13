// A fixed ride drives both simulators. Compare every competition event,
// including the order and timing of any refusals and rail contacts.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Sim,empty,nearest,followLine} from '../../web/sim'
import {ring,suggested} from '../../content/courses'
const baseline=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const trial=process.env.TRIAL?new WebAssembly.Module(readFileSync(process.env.TRIAL)):baseline
const grid=process.argv.includes('--grid')
for(const test of grid?['.55','.7','.8','.88']:['all','extended','transition']){
 const late=grid||test==='transition',extended=test!=='all'
 let changedContacts=0,shifted=0,delta=0
 const amounts=grid?Array.from({length:39},(_,i)=>4.5+i*.25):late?Array.from({length:14},(_,i)=>i+5):extended?Array.from({length:31},(_,i)=>1-i*.005):[0,-.5,.5,1,-1]
 let jumps=0,missing=0,unsupported=0,noPrior=0,finished=0,starts=0,gallop=0
 let highest=0,peakX=0,peakY=0,priorX=0,priorY=0,shortest=Infinity,drift=0,gap=0
 for(const course of ring)for(const horse of extended?[1]:[0,1,2])for(const pace of amounts){
  const path=suggested(course,false)
  const a=new Sim(baseline,course,horse,0,0,14),b=new Sim(trial,course,horse,0,0,15)
  const s=b.state,p=a.state,previous=[-1000,-1000,-1000,-1000]
  starts++
  const expected:string[]=[]
  let j=0
  for(let t=0;t<course.limit*240&&!p[29];t++){
   const c=empty()
   c[6]=0;c[1]=late?(p[20]>0&&p[21]<pace?1:(grid?Number(test):.7)):pace
   if(t<3)c[5]=1
   j=nearest(path,p[1],p[2],j)
   c[0]=Math.round(followLine(p,path,j)*1000)/1000
   const mask=s[15],x=s[48],y=s[49],z=s[56],w=s[57],before=s[19]
   const x0=p[48],y0=p[49],z0=p[56],w0=p[57]
   const u=s[1],v=s[2],angle=s[3],left=s[50],right=s[58]
   a.step(c,e=>{if(e.type!==1)expected.push(JSON.stringify(e))})
   b.step(c,e=>{
    if(e.type===1){
     if(s[6]===4)shortest=Math.min(shortest,e.tick-previous[e.limb])
     previous[e.limb]=e.tick
    }else{
     const source=expected.shift()
     if(process.env.TRIAL&&late&&source&&JSON.stringify(e)!==source){
      const event=JSON.parse(source)
      if(e.type===5&&event.value!==e.value){
       delta=Math.max(delta,Math.abs(event.value-e.value))
       changedContacts++
       event.value=e.value
      }
      if(event.tick!==e.tick){
       assert.ok([5,6].includes(e.type))
       assert.equal(e.tick-event.tick,1)
       shifted++
       event.tick=e.tick
      }
      assert.deepEqual(e,event)
     }else assert.equal(JSON.stringify(e),source,'Different decision for '+course.id+' at '+t)
    }
    if(e.type!==3)return
    jumps++
    if(p[6]===4)gallop++
    if(!(p[15]&5)){
     missing++
     assert.equal(p[6],4)
     highest=Math.max(highest,Math.min(p[49],p[57])+p[33])
    }
    if(!(s[15]&5))unsupported++
    if(!(s[15]&mask&5))noPrior++
    for(const f of [0,2])if(s[15]&mask&(1<<f)){
     const X=f?z:x,Z=f?right:left,k=48+4*f
     const du=s[1]+Math.sin(s[3])*s[k]+Math.cos(s[3])*s[k+2]-u-Math.sin(angle)*X-Math.cos(angle)*Z
     const dv=s[2]+Math.cos(s[3])*s[k]-Math.sin(s[3])*s[k+2]-v-Math.cos(angle)*X+Math.sin(angle)*Z
     drift=Math.max(drift,Math.hypot(du,dv))
     gap=Math.max(gap,Math.abs(s[k+1]+s[33]))
    }
   })

   if(s[6]===4&&before<0&&s[19]<0&&s[21]<10&&s[20]>0){
    peakX=Math.max(peakX,Math.abs(s[48]-x),Math.abs(s[56]-z))
    peakY=Math.max(peakY,Math.abs(s[49]-y),Math.abs(s[57]-w))
    priorX=Math.max(priorX,Math.abs(p[48]-x0),Math.abs(p[56]-z0))
    priorY=Math.max(priorY,Math.abs(p[49]-y0),Math.abs(p[57]-w0))
   }
  }
  assert.equal(expected.length,0)
  assert.deepEqual(s.slice(26,31),p.slice(26,31))
  if(p[29]===1)finished++
 }
 console.log({test,shifted,changedContacts,delta,starts,finished,jumps,gallop,missing,highest,unsupported,noPrior,drift,gap,priorX,priorY,peakX,peakY,shortest})
 if(grid){
  assert.equal(starts,234)
  assert.equal(jumps,2886)
  assert.equal(finished,starts)
  assert.equal(noPrior,0,'Hind support missing at a gait change')
  assert.ok(shortest>=36&&peakX<.096&&peakY<.062)
  assert.ok(gap<.0005&&drift<.00001)
  continue
 }
 assert.deepEqual([starts,finished,jumps,missing],late?[84,84,1036,372]:extended?[186,186,2294,489]:[90,78,1022,22])
 if(!process.env.TRIAL){
  assert.equal(noPrior,0,'Each takeoff needs support on the previous tick and at launch')
  assert.ok(shortest>=36&&peakX<.096&&peakY<.062,'Abrupt foot movement or repeated strike')
  assert.ok(gap<.0005&&drift<.00001,'Hind anchor moved during takeoff')
 }else{
  assert.equal(noPrior,late?59:0)
  assert.equal(shifted,late?2:0)
  assert.ok(delta<.001)
  assert.ok(shortest>=(late?35:40))
  assert.ok(gap<.0005&&drift<.00001)
 }
}
