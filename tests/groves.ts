import assert from 'node:assert/strict'
import * as T from 'three'
import {planting,treeShape} from '../web/groves'
import {shore,wakes} from '../web/shallows'
import {wet} from '../web/venue'
import {xc,suggested,terrain} from '../content/courses'
import {singles,linked} from '../content/field'
import {audience,ropeOffset} from '../web/banks'
const sites=planting()
assert.deepEqual(planting(),sites)
const counts=Object.fromEntries(['pine','olive','scrub','cypress'].map(k=>[k,sites.filter(p=>p.kind===k).length]))
for(const n of Object.values(counts))assert.ok(n>100)
console.log('Reproduced common planting coordinates and tint',sites.length,counts)
const key=(u:number,v:number)=>Math.floor(u/20)*1000+Math.floor(v/20)
const cells=new Map<number,typeof sites>()
for(const p of sites){
 const i=key(p.x,p.z)
 if(!cells.has(i))cells.set(i,[])
 cells.get(i)!.push(p)
 assert.equal(p.y,terrain(p.x,-p.z))
}
function distance(x:number,z:number){
 let d=Infinity
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const list=cells.get(key(x,z)+1000*a+b)
  if(list)for(const p of list)d=Math.min(d,Math.hypot(x-p.x,z-p.z)-p.w)
 }
 return d
}
let n=0,margin=Infinity,people=Infinity,rope=Infinity
for(const c of [xc,...singles,...linked]){
 for(const route of [c.route,suggested(c,true)])for(const [x,v] of route){
  const d=distance(x,-v)
  assert(d>4.65,c.name+' at '+x+' '+v+' margin '+d)
  margin=Math.min(margin,d);n++
 }
}
for(const p of audience(xc))people=Math.min(people,distance(p.x,p.z))
for(const g of xc.g.filter(g=>g.k&&!g.alt))for(let f=-19.2;f<=24;f+=.1)for(const side of [-1,1]){
 const a=side*ropeOffset(xc,g)
 rope=Math.min(rope,distance(g.p[0]+f*g.d[0]+a*g.d[1],-g.p[1]-f*g.d[1]+a*g.d[0]))
}
console.log('Plant centre minus width margin in metres for',n,'direct and wide samples, spectators, ropes',margin,people,rope)
assert(people>1.19&&rope>.5)
for(const kind of ['olive','pine','scrub','cypress'] as const)for(const low of [false,true])for(let v=0;v<2;v++){
 const {geo,wind}=treeShape(kind,low,v),p=geo.getAttribute('position')
 wind(992);const prior=p.array.slice()
 wind(1067);assert.notDeepEqual(p.array,prior)
 wind(992);assert.deepEqual(p.array,prior)
 assert.ok(p.array.every(Number.isFinite)&&Math.max(...geo.index!.array)<p.count)
}
console.log('Sixteen foliage meshes, returning to an earlier wind phase exactly')
for(const g of xc.g.filter(g=>g.num===11||g.num===26)){
 for(const low of [false,true]){
  const o=new T.Group()
  o.position.y=terrain(...g.p)
  shore(o,g,low)
  const geo=(o.children[0] as T.Mesh).geometry
  const a=geo.getAttribute('position')
  assert(a.array.every(Number.isFinite))
  let inside=Infinity
  for(let i=0;i<a.count;i++)inside=Math.min(inside,Math.abs(a.getX(i)))
  console.log('Question',g.num,low?'Performance':'Full','nearest shoreline vertex m',inside,'triangles',geo.index!.count/3)
  assert(inside>4)
 }
 const at=(a:number,f:number)=>wet(xc,g.p[0]+a*g.d[1]+f*g.d[0],g.p[1]-a*g.d[0]+f*g.d[1])
 assert(at(0,.01)&&at(0,13.99)&&!at(0,-.01)&&!at(0,14.01)&&!at(5.6,7)&&!at(-5.6,7))
}
const scene=new T.Scene(),wake=wakes(scene)
const ring=scene.children[0] as T.Mesh
function sample(t:number){
 wake.update(t)
 const {position,color}=ring.geometry.attributes
 const n=ring.geometry.drawRange.count/18*4
 return [position.array.slice(0,3*n),color.array.slice(0,4*n)]
}
wake.add(3,6,.7,100)
const first=sample(112)
assert(ring.visible)
const radius=(arr:ArrayLike<number>)=>Math.hypot(arr[0]-3,arr[2]-6)
assert(radius(sample(164)[0])>radius(first[0]))
sample(188);assert(!ring.visible)
wake.clear();wake.add(3,6,.7,100)
assert.deepEqual(sample(112),first)
wake.clear();assert(!ring.visible)
console.log('Water boundary, expansion, 88 tick lifetime, seek and reset passed')

// Record where the compiled engine actually placed each foot across both
// water entries. Compare continuous playback with a 90-tick reconstruction.
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {readFileSync} from 'node:fs'
const code=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const trace=JSON.parse(readFileSync('tests/traces/xc.json','utf8'))
trace.c=xc
const run=new Run(code,xc,0,trace.help,0,0,trace)
const pass=(end:number,history:number)=>{
 const steps:[number,number,number,number][]=[]
 wake.clear();run.seek(end-history)
 while(run.s[0]<end&&!run.finished){
  run.step(empty(),e=>{
   if(e.type!==1||!wet(xc,e.u,e.v))return
   wake.add(e.u,-e.v,run.s[3],e.tick)
   steps.push([e.tick,e.limb,e.u,e.v])
  })
  wake.update(run.s[0])
 }
 assert.equal(run.s[0],end)
 return {steps,points:sample(end)}
}
for(const [num,end] of [[11,21488],[26,53144]]){
 const flight=pass(end,600),reset=pass(end,90)
 assert(flight.steps.length>0&&flight.points[0].length>0,'No wet footprints at '+num)
 assert.deepEqual(reset.points,flight.points)
 const q=xc.g.find(g=>g.num===num)!
 for(const [tick,limb,x,v] of flight.steps){
  const forward=(x-q.p[0])*q.d[0]+(v-q.p[1])*q.d[1]
  const across=(x-q.p[0])*q.d[1]-(v-q.p[1])*q.d[0]
  assert(0<=forward&&forward<14&&Math.abs(across)<5.5,'Outside measured water '+num+' at '+tick+' limb '+limb)
 }
 const exit=pass(end+400,600)
 assert(exit.steps.length>=4&&new Set(exit.steps.map(e=>e[1])).size===4)
 assert.equal(exit.points[0].length,0)
 console.log('WebAssembly fence',num,'contact ticks',exit.steps.map(e=>e[0]).join(', '),'and reconstruction at',end,'matched')
}
for(const low of [true,false])for(const park of [true,false]){
 const {geo,wind}=treeShape('cypress',low,park?4:0,park)
 const p=geo.attributes.position
 assert(geo.index!.count/3<=(low?92:162))
 for(const tick of [0,75,600,9831]){
  wind(tick)
  // Keep the upper leader tapered from all directions. Check the broadest
  // foliage against the same clearance envelope as the planting survey.
  let tip=0,mid=0,wide=0
  for(let i=0;i<p.count;i++){
   const d=Math.hypot(p.getX(i),p.getZ(i))
   if(p.getY(i)>.91)tip=Math.max(d,tip)
   if(p.getY(i)>.35&&p.getY(i)<.7)mid=Math.max(d,mid)
   wide=Math.max(d,wide)
  }
  assert(tip>0&&tip<mid*.78&&mid>.55&&wide<1.32,[tip,mid,wide].join())
 }
}
