// Compare the two physics revisions on identical controls, including the
// turn after the ditch, both lines and the two archived cross-country rides.
import {strict as assert} from 'node:assert'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Run} from '../web/run'
import {empty,Sim} from '../web/sim'
import {singles,linked} from '../content/field'
import {xc,terrain} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const pair=(c:typeof xc,horse:number)=>[8,9].map(rev=>new Sim(wasm,c,horse,0,0,rev))
const height=(s:Float32Array)=>Math.min(...[48,56].map(j=>s[33]+s[j+1]-terrain(s[1]+Math.sin(s[3])*s[j]+Math.cos(s[3])*s[j+2],s[2]+Math.cos(s[3])*s[j]-Math.sin(s[3])*s[j+2])))
let total=0,base=0,trial=0,rides=0,steps=0,lost=0
for(const pace of [.12,0,-.18])for(let horse=0;horse<3;horse++){
 let old=0,now=0,count=0
 for(const c of [...singles,...linked])for(const wide of c.g.some(g=>g.alt)?[true,false]:[false]){
  const guide=new Run(wasm,c,horse,0)
  guide.rec.wide=wide
  const previous=new Sim(wasm,c,horse,0,0,8)
  const ev=[[],[]] as number[][][]
  rides++
  for(let i=0;i<c.limit*220&&!guide.finished;i++){
   steps++
   const cmd=empty();cmd[6]=0;cmd[1]=pace;if(i<4)cmd[5]=1
   let jump=-1
   // Run applies the line aid to cmd in place before the second simulation reads it.
   for(const [j,r] of [guide,previous].entries()){
    r.step(cmd,e=>{if(!j&&e.type===3)jump=e.index;if(e.type!==1)ev[j].push([e.tick,e.type,e.index,e.value,e.limb,e.plane,e.u,e.v])})
   }
   const a=previous.state,b=guide.s
   if(a[20]!==b[20]||a[21]!==b[21]||a[22]!==b[22]||a[23]!==b[23]||a[29]!==b[29])throw Error('Fence cue or status changed '+c.id+' '+i)
   if(Math.abs(b[38])>.09001||b[6]>=3&&Math.abs(b[4]-b[9]*b[10])>.00001)throw Error('Cadence or stride mismatch '+c.id+' '+i)
   if(jump>=0){
    count++
    if(a[15]&5)old++
    if(b[15]&5)now++
    else if(a[15]&5)lost++
    if(!(b[15]&5)||Math.abs(height(b))>.001)throw Error('Unsupported '+[c.id,horse,pace,wide,c.g[jump].num,i+1,b[15],height(b)])
   }
  }
  assert.deepEqual(ev[0],ev[1],c.id+' changed an event other than hoof contact')
  assert.deepEqual(previous.state.slice(26,31),guide.s.slice(26,31))
  assert.equal(guide.s[29],1)
  assert.equal(guide.rec.version,15)
 }
 console.log({horse,pace,count,old,now})
 total+=count;base+=old;trial+=now
}
console.log({rides,steps,total,base,trial,lost})
assert.deepEqual({rides,total,base,trial,lost},{rides:459,total:738,base:581,trial:738,lost:0})
for(const help of [1,2]){
 let asks=0,clear=0,missed=0,denied=0
 const support=[0,0]
 for(let horse=0;horse<3;horse++)for(const n of [1,4,8,11,20,26,35])for(const timing of [0,6,7.5]){
  const c=singles[n-1],sims=pair(c,horse)
  const ev=[[],[]] as number[][][]
  let sent=false
  for(let t=0;t<2100&&!sims[1].state[29]&&!deniedAtGate();t++){
   const cmd=empty();cmd[6]=help
   if(t<4)cmd[5]=1
   if(timing&&!sent&&sims[1].state[21]<timing){cmd[5]=8;sent=true;asks++}
   for(const [j,r] of sims.entries()){
    r.step(cmd,e=>{
     if(e.type===3&&r.state[15]&5)support[j]++
     if(e.type!==1)ev[j].push([e.type,e.tick,e.index,e.value,e.limb,e.plane,e.u,e.v])
    })
   }
   if(Math.abs(sims[1].state[38])>(help===2?.03201:.09001))throw Error('Exceeded assist budget')
  }
  function deniedAtGate(){return ev[1].at(-1)?.[0]===7}
  assert.deepEqual(ev[0],ev[1],c.id+' manual outcome changed')
  if(!timing){assert.ok(deniedAtGate()&&!ev[1].some(e=>e[0]===3));denied++}
  else if(sims[1].state[29]===1)clear++
  else missed++
 }
 console.log({help,asks,clear,missed,denied,support})
 assert.equal(asks,42);assert.equal(clear,42);assert.equal(denied,21)
}
const traces=[]
for(const key of ['xc','return']){
 const data=JSON.parse(readFileSync('tests/traces/'+key+'.json','utf8'))
 const events:number[][][]=[],lines=[]
 for(const version of [8,9]){
  const run=new Run(wasm,xc,0,data.help,0,0,{...data,c:xc,version}),s=run.s
  const row:number[][]=[],film=[]
  let last=0,count=0,support=0
  while(!run.finished&&s[0]<data.ticks){
   run.step(empty(),e=>{
    if(e.type!==1)row.push([e.type,e.tick,e.index,e.value,e.limb,e.plane,e.u,e.v])
    if(e.type===3){count++;if(s[15]&5)support++}
   })
   if(s[15]&5)last=s[0]
   if(key==='xc'&&s[0]>=39902&&s[0]<=39997)film.push({tick:s[0],height:Math.round(height(s)*10000)/10,mask:s[15],gap:s[0]-last,rate:s[10],stride:s[9],phase:s[7]})
  }
  console.log(key,{version,count,support,events:row.length,time:s[26],penalty:s[27]},...(film.length?[film[44]]:[]))
  assert.equal(count,35)
  if(version===9)assert.equal(support,35)
  events.push(row);lines.push(film)
 }
 assert.deepEqual(events[0],events[1])
 if(key==='xc')traces.push(...lines)
}
if(process.argv.includes('--record')){
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/stride923.json',JSON.stringify(traces))
}
