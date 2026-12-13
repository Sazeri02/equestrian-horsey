import assert from 'node:assert/strict'
import {stand,standLens,cycleCamera} from '../web/grandstand'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty,angle} from '../web/sim'
import {schooling,ring} from '../content/courses'
import {Vector3,PerspectiveCamera} from 'three'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const camera=new PerspectiveCamera(33,680/384,.04,1800)
const shots:{id:string,t:number,lead:number,arc:number,h:number,turn:number,feet:Vector3[]}[]=[]
for(const id of ['school','contact','c','left']){
 const data=JSON.parse(readFileSync('tests/traces/'+(id==='left'?'school':id)+'.json','utf8'))
 data.c=id==='c'?ring[2]:schooling
 data.version=15
 const run=id==='left'?new Run(wasm,schooling,0,0):new Run(wasm,data.c,0,data.help,0,0,data)
 const s=run.s
 let yaw=s[3]
 for(let t=0;t<=data.ticks;t++){
  if(t){const e=empty();e[6]=0;if(t<=3)e[5]=1;if(t===181)e[5]=16;run.step(e)}
  yaw+=angle(s[3]-yaw)*(1-Math.exp(-10/120))
  if(s[19]<.46||s[19]>.99)continue
  shots.push({id,t,lead:s[8],arc:s[19],h:s[17],turn:yaw-s[3],feet:[48,52,56,60].map(i=>new Vector3(s[i],s[i+1],s[i+2]))})
 }
}
function project(high:boolean,aspect=680/384,inset=0){
 const out=[]
 for(const p of shots){
  const a=p.turn
  const place=(d:number,h:number,z=0)=>new Vector3(Math.cos(a)*d-Math.sin(a)*z,h,Math.cos(a)*z+Math.sin(a)*d)
  camera.position.copy(place(high?stand.ahead:1,(high?stand.up:1.25)+.41*p.h,high?stand.side:6.4))
  camera.lookAt(place(high?stand.focus:.19,1.26+.74*p.h))
  camera.aspect=aspect
  camera.fov=high?standLens(aspect,inset):33
  if(inset)camera.setViewOffset(aspect*384,384,0,inset*192,aspect*384,384)
  else camera.clearViewOffset()
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const uv=p.feet.map(f=>{
   const q=f.clone().project(camera)
   if(high)assert.ok(Math.abs(q.x)<1&&q.y<1&&q.y>2*inset-1,'Hoof out of frame '+p.id+' '+p.t)
   return q.multiply(new Vector3(aspect*192,192,0))
  })
  out.push({lead:p.lead,t:p.t,arc:p.arc,h:uv[0].distanceTo(uv[2]),f:uv[1].distanceTo(uv[3])})
 }
 return out
}
// A 13 px centre gap is a useful flag for close overlap at this scale.
// The actual image also depends on hoof rotation, leg shape and occluders.
const before=project(false),after=project(true)
assert.equal(before.length,2042)
for(const lead of [-1,1]){
 const counts=(rows:typeof before)=>{
  const group=rows.filter(r=>r.lead===lead)
  return {samples:group.length,hind:group.filter(r=>r.h<13).length,fore:group.filter(r=>r.f<13).length}
 }
 const old=counts(before),now=counts(after)
 console.log(lead<0?'Left':'Right',{trackside:old,grandstand:now})
 assert.ok(now.samples>400&&now.hind<=old.hind*.15&&now.fore<old.fore*.15)
}
for(const aspect of [375/790,1,16/9,844/390]){
 for(const inset of [0,.29,.52])project(true,aspect,inset)
}
for(const replay of [true,false]){
 let camera=0
 for(const expected of (replay?[1,2,3,4,5,6,7,0]:[1,2,3,4,5,7,0])){
  camera=cycleCamera(camera,replay)
  assert.equal(camera,expected)
 }
}
console.log('All four hoof centres in frame for 12 aspect and transport combinations. Both camera cycles passed.')
