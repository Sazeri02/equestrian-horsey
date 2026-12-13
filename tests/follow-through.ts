// Compare the same commands in the legacy and the new C++ trajectory.
// Use every tick, including the recovery after the 2nd forefoot settles.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {schooling,ring,xc} from '../content/courses'
const module=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const report:object[]=[]
let total=0,samples=0,changed=0
const sides=new Set<number>()
for(const [id,c] of [['school',schooling],['contact',schooling],['c',ring[2]],['xc',xc],['return',xc]] as const){
 const file=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 const replay=(version:number)=>new Run(module,c,0,file.help,0,0,{...file,version,c})
 const earlier=replay(7),now=replay(8)
 const a=earlier.s,s=now.s,points=new Map<number,Float32Array>()
 let count=0,diff=0,last=-1,lead=0,g=-1,first=-1,max=0,at=0,minimum=1e3,foot=-1
 let start=0,next=-1,oldY=0,newY=0
 const side=(state:Float32Array)=>(state[49]+state[57])/2
 for(let n=1;n<=file.ticks;n++){
  const x=s.slice(48,60)
  earlier.step(empty())
  now.step(empty(),e=>{
   if(e.type===3){g=e.index;start=n;lead=s[8];first=-1}
   if(e.type===12){count++;last=n}
  })
  assert.equal(s[0],n)
  samples++
  let delta=false
  for(let j=0;j<128;j++)if(a[j]!==s[j]){
   assert.ok((j>=48&&j<52||j>=56&&j<60)&&c.g[g].k===1,id+' t='+n+' unrelated state changed '+j)
   assert.ok(!(s[15]&(j<52?1:4)),id+' planted hind moved at '+n)
   delta=true
  }
  if(delta)diff++
  if(g<0||c.g[g].k!==1)continue
  if(s[19]>.8&&(s[15]&10)&&first<0){
   first=n;oldY=side(a);newY=side(s);points.set(n,s.slice())
   sides.add(lead)
   foot=s[15]&2?1:3
  }
  if(s[19]>.68||last>=0&&n-last<25){
   for(const j of [48,56]){
    const d=Math.hypot(s[j]-x[j-48]+s[4]/120,s[j+1]-x[j-47],s[j+2]-x[j-46])
    if(d>max){max=d;at=n}
    if(!(s[15]&(j===48?1:4)))minimum=Math.min(minimum,s[j+1])
   }
  }
  if(n===last){
   assert.ok(first>=start&&first<n,id+' first fore contact missing '+n)
   assert.ok((s[15]&10)===10&&!(s[15]&5),id+' incorrect support at '+n)
   const danger=s[44],good=danger<.03
   if(good){
    assert.ok(newY>oldY+.48&&side(s)>.78,id+' insufficient carry at '+n)
    assert.ok(s[48]<-1.39&&s[56]<-1.39,id+' premature forward swing '+n)
   }
   if(id==='contact'&&g===2)assert.equal(newY,oldY,'Lost the low effort on the short approach')
   report.push({id,g,lead,first,last,foot,danger,oldY,newY,x:[s[48],s[56]],y:[s[49],s[57]],previous:side(a)})
   points.set(n,s.slice())
   next=last+13
  }
  if(next===n)points.set(n,s.slice())
 }
 for(const [tick,pose] of [...points].reverse()){
  now.seek(tick)
  assert.deepEqual(s,pose,id+' seeking across recovery at '+tick)
 }
 assert.ok(max<.18&&minimum>=0,id+' abrupt or underground point at '+at)
 console.log(id,count,'efforts, changed ticks',diff,'peak descent and recovery step',max.toFixed(4),'m at',at,'reverse seeks',points.size)
 total+=count;changed+=diff
}
// The five archived input streams use the right lead over the poles.
// Generate a separate schooling ride with a real change on the approach.
const pair=[]
for(const left of [false,true]){
 const run=new Run(module,schooling,0,0),s=run.s
 const arrivals:number[][]=[]
 let first=-1,leg=0
 for(let i=0;i<6600&&!run.finished;i++){
  const input=empty()
  input[6]=0
  if(i<3)input[5]=1
  if(left&&i===180)input[5]=16
  run.step(input,e=>{
   if(e.type===3){first=-1;assert.equal(s[8],left?-1:1);sides.add(s[8])}
   if(e.type===1&&e.limb%2&&s[19]>.8&&first<0){first=e.tick;leg=e.limb}
   if(e.type===12){
    assert.equal(leg,left?3:1,'First forefoot on wrong side')
    assert.ok(first>0&&first<e.tick)
    const sign=left?-1:1
    assert.ok((s[49]-s[57])*sign>.11,'No stagger in the hind pair')
    assert.ok((s[56]-s[48])*sign>.11,'Outside hind under the belly too soon')
    arrivals.push([first,e.tick])
   }
  })
 }
 assert.equal(s[29],1,'Did not finish')
 assert.equal(s[27],0,'Unexpected fault')
 assert.equal(arrivals.length,8)
 pair.push({time:s[26],arrivals})
 console.log(left?'Left':'Right','lead first pair and final time',arrivals[0],s[26])
}
assert.deepEqual(pair[0],pair[1],'Changing the lead altered the contact times')
assert.deepEqual([...sides].sort(),[-1,1])
assert.equal(total,100)
assert.equal(report.length,30)
console.log('Both leads, 100 efforts,',samples,'ticks,',changed,'with changed airborne hind points. Other state fields identical.')
if(process.argv.includes('--save')){
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/follow-through.json',JSON.stringify(report,null,2))
}
