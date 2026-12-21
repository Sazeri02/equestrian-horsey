// Hash the exposed 512-byte state at every simulation tick. Compare the
// compatibility branch with archived output of the original v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17 and v18 binaries.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {empty,Sim} from '../web/sim'
import {Run} from '../web/run'
import {schooling,ring,xc,dressage} from '../content/courses'
const file='tests/traces/revision-five.json'
const v18file='tests/traces/revision-eighteen.json',ref18=process.env.ARCHIVED_V18
const v18=ref18?{}:JSON.parse(readFileSync(v18file,'utf8'))
const v17file='tests/traces/revision-seventeen.json',ref17=process.env.ARCHIVED_V17
const v17=ref17?{}:JSON.parse(readFileSync(v17file,'utf8'))
const v16file='tests/traces/revision-sixteen.json',ref16=process.env.ARCHIVED_V16
const v16=ref16?{}:JSON.parse(readFileSync(v16file,'utf8'))
const v15file='tests/traces/revision-fifteen.json',ref15=process.env.ARCHIVED_V15
const v15=ref15?{}:JSON.parse(readFileSync(v15file,'utf8'))
const v14file='tests/traces/revision-fourteen.json',ref14=process.env.ARCHIVED_V14
const v13file='tests/traces/revision-thirteen.json',ref13=process.env.ARCHIVED_V13
const v12file='tests/traces/revision-twelve.json',ref12=process.env.ARCHIVED_V12
const v14=ref14?{}:JSON.parse(readFileSync(v14file,'utf8'))
const v13=ref13?{}:JSON.parse(readFileSync(v13file,'utf8'))
const v12=ref12?{}:JSON.parse(readFileSync(v12file,'utf8'))
const v11file='tests/traces/revision-eleven.json',ref11=process.env.ARCHIVED_V11
const v11=ref11?{}:JSON.parse(readFileSync(v11file,'utf8'))
const v10file='tests/traces/revision-ten.json',ref10=process.env.ARCHIVED_V10
const v10=ref10?{}:JSON.parse(readFileSync(v10file,'utf8'))
const nine='tests/traces/revision-nine.json',ref9=process.env.ARCHIVED_V9
const v9=ref9?{}:JSON.parse(readFileSync(nine,'utf8'))
const eight='tests/traces/revision-eight.json',ref8=process.env.ARCHIVED_V8
const v8=ref8?{}:JSON.parse(readFileSync(eight,'utf8'))
const seven='tests/traces/revision-seven.json',ref7=process.env.ARCHIVED_V7
const v7=ref7?{}:JSON.parse(readFileSync(seven,'utf8'))
const ref=process.env.ARCHIVED_V5
const six='tests/traces/revision-six.json',ref6=process.env.ARCHIVED_V6
const v6=ref6?{}:JSON.parse(readFileSync(six,'utf8'))
const prior=ref?{}:JSON.parse(readFileSync(file,'utf8'))
const bytes=readFileSync(ref18||ref17||ref16||ref15||ref14||ref13||ref12||ref11||ref10||ref9||ref8||ref7||ref6||ref||'public/ride.wasm'),wasm=new WebAssembly.Module(bytes)
if(ref18)v18.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref17)v17.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref16)v16.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref15)v15.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref14)v14.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref13)v13.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref12)v12.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref11)v11.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref10)v10.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref9)v9.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref8)v8.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref7)v7.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref6)v6.sha256=createHash('sha256').update(bytes).digest('hex')
if(ref)prior.sha256=createHash('sha256').update(bytes).digest('hex')
for(const [id,c] of [['school',schooling],['contact',schooling],['xc',xc],['c',ring[2]],['test',dressage('test','Schooling test')],['return',xc]] as const){
 const saved=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 saved.c=c
 for(const v of ref18?[18]:ref17?[17]:ref16?[16]:ref15?[15]:ref14?[14]:ref13?[13]:ref12?[12]:ref11?[11]:ref10?[10]:ref9?[9]:ref8?[8]:ref7?[7]:ref6?[6]:ref?[5]:[5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]){
  saved.version=v
  const r=new Run(wasm,c,0,saved.help,0,0,saved),h=createHash('sha256')
  const near:number[]=[],previous=[-100,-100,-100,-100]
  let lastLanding=-1e4,short=1e6,when=0
  let worst=0,night=0,releases=0,whenWorst=0
  let priorPosition:number[][]=[],max=0
  while(!r.finished&&r.s[0]<saved.ticks){
   const u0=r.s[48],u1=r.s[56],before=r.s[19]
   r.step(empty(),e=>{
    if(e.type===12)lastLanding=e.tick
    if(e.type!==1)return
    if(e.limb===3&&e.tick>22110&&e.tick<22180)near.push(e.tick)
    const gap=e.tick-previous[e.limb]
    if(previous[e.limb]>0&&e.tick-lastLanding<45&&gap<short){short=gap;when=e.tick}
    previous[e.limb]=e.tick
   })
   if(before<0&&r.s[19]>=0){
    const step=Math.max(Math.abs(r.s[48]-u0),Math.abs(r.s[56]-u1))
    releases++
    if(step>worst){worst=step;whenWorst=r.s[0]}
    if(id==='c'&&r.s[0]===2786)night=step
   }
   h.update(r.s)
   if(id==='xc'&&r.s[0]>22015&&r.s[0]<22180){
    const s=r.s
    for(let j=0;j<4;j++){
     const x=s[48+4*j],y=s[49+4*j],z=s[50+4*j],si=Math.sin(s[3]),co=Math.cos(s[3])
     const pt=[s[1]+si*x+co*z,s[33]+y,s[2]+co*x-si*z]
     if(priorPosition[j])max=Math.max(max,Math.hypot(...pt.map((v,k)=>v-priorPosition[j][k])))
     priorPosition[j]=pt
    }
   }
  }
  assert.equal(r.s[0],saved.ticks,id+' v'+v+' duration')
  const hash=h.digest('hex')
  if(v===5){
   if(ref)prior[id]=hash
   else assert.equal(hash,prior[id],id+' differs from the v5 reference')
  }
  if(v===6){
   if(ref6)v6[id]=hash
   else assert.equal(hash,v6[id],id+' differs from the v6 reference')
  }
  if(releases)console.log('Revision',v,id,'releases',releases,'peak hind x step m',worst,'at',whenWorst,...(night?['night at 2786',night]:[]))
  if(v===7){
   if(ref7)v7[id]=hash
   else assert.equal(hash,v7[id],id+' differs from the v7 reference')
  }
  if(v===8){
   if(ref8)v8[id]=hash
   else assert.equal(hash,v8[id],id+' differs from the v8 reference')
  }
  if(v===18){
   if(ref18)v18[id]=hash
   else assert.equal(hash,v18[id],id+' differs from the v18 reference')
  }
  if(v===17){
   if(ref17)v17[id]=hash
   else assert.equal(hash,v17[id],id+' differs from the v17 reference')
  }
  if(v===16){
   if(ref16)v16[id]=hash
   else assert.equal(hash,v16[id],id+' differs from the v16 reference')
  }
  if(v===15){
   if(ref15)v15[id]=hash
   else assert.equal(hash,v15[id],id+' differs from the v15 reference')
  }
  if(v===14){
   if(ref14)v14[id]=hash
   else assert.equal(hash,v14[id],id+' differs from the v14 reference')
  }
  if(v===13){
   if(ref13)v13[id]=hash
   else assert.equal(hash,v13[id],id+' differs from the v13 reference')
  }
  if(v===12){
   if(ref12)v12[id]=hash
   else assert.equal(hash,v12[id],id+' differs from the v12 reference')
  }
  if(v===11){
   if(ref11)v11[id]=hash
   else assert.equal(hash,v11[id],id+' differs from the v11 reference')
  }
  if(v===10){
   if(ref10)v10[id]=hash
   else assert.equal(hash,v10[id],id+' differs from the v10 reference')
  }
  if(v===9){
   if(ref9)v9[id]=hash
   else assert.equal(hash,v9[id],id+' differs from the v9 reference')
  }
  if(v>=7){
   assert.ok(worst<.105,'Abrupt hind translation at '+id+' '+whenWorst)
   if(id==='c')assert.ok(night>0&&night<.065,'Night release was not continuous')
  }
  if(id==='xc'&&v>=6){
   assert.deepEqual(near,[22141],'Duplicate leading fore strike at the thirteenth field effort')
   assert.ok(max<.18,'Abrupt sole translation at 13')
   assert.ok(short>28,'Short landing interval at '+when)
  }
  console.log('Revision',v,id,r.s[0],hash.slice(0,12),...(when?['shortest landing repeat',short,'tick',when]:[]),...(id==='xc'?['RF at 13',near,'largest sole step m',max]:[]))
 }
}
if(ref18)writeFileSync(v18file,JSON.stringify(v18,null,2)+'\n')
else if(ref17)writeFileSync(v17file,JSON.stringify(v17,null,2)+'\n')
else if(ref16)writeFileSync(v16file,JSON.stringify(v16,null,2)+'\n')
else if(ref15)writeFileSync(v15file,JSON.stringify(v15,null,2)+'\n')
else if(ref14)writeFileSync(v14file,JSON.stringify(v14,null,2)+'\n')
else if(ref13)writeFileSync(v13file,JSON.stringify(v13,null,2)+'\n')
else if(ref12)writeFileSync(v12file,JSON.stringify(v12,null,2)+'\n')
else if(ref11)writeFileSync(v11file,JSON.stringify(v11,null,2)+'\n')
else if(ref10)writeFileSync(v10file,JSON.stringify(v10,null,2)+'\n')
else if(ref9)writeFileSync(nine,JSON.stringify(v9,null,2)+'\n')
else if(ref8)writeFileSync(eight,JSON.stringify(v8,null,2)+'\n')
else if(ref7)writeFileSync(seven,JSON.stringify(v7,null,2)+'\n')
else if(ref6)writeFileSync(six,JSON.stringify(v6,null,2)+'\n')
else if(ref)writeFileSync(file,JSON.stringify(prior,null,2)+'\n')
else{
 const old=new Sim(wasm,xc,0,0,0,5),now=new Sim(wasm,xc)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,18).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(old.snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,6).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,7).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,8).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,9).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,12).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,11).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,10).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,13).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,14).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,17).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,16).snapshot()),/Incompatible ride/)
 assert.throws(()=>now.restore(new Sim(wasm,xc,0,0,0,15).snapshot()),/Incompatible ride/)
 console.log('V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17 and V18 inputs reproduce archived state digests and cross-revision snapshot rejected')
}
