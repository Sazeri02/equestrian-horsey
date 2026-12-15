import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tour} from '../content/tour'
import {visit,stops,mounts} from '../content/circuit'
import {len,type Course} from '../content/courses'
import {empty,hash} from '../web/sim'
import {Run} from '../web/run'
import {checked,fresh} from '../web/vault'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const routes=new Set<string>(),scores=[]
assert.equal(tour.length,stops.length)
function ride(course:Course,horse:number,rush=false){
 const run=new Run(wasm,course,horse,0)
 let maxX=0,maxY=0
 for(let i=0;i<course.limit*148&&!run.finished;i++){
  const cmd=empty();cmd[6]=0
  if(i<3)cmd[5]=1
  // Keyboard lengthen aid, released in turns. Never change the
  // simulation's speed or trigger a jump directly.
  if(rush||course.mode===3&&horse!==1&&Math.abs(run.s[32])<.25)cmd[2]=1
  run.step(cmd)
  maxX=Math.max(maxX,Math.abs(run.s[1]));maxY=Math.max(maxY,Math.abs(run.s[2]))
 }
 return {run,ride:run.finish(),maxX,maxY}
}
for(const [site,rounds] of tour.entries())for(const [stage,c] of rounds.entries()){
 assert.equal(c.mode,stage?3:0)
 assert.ok(c.g.length-2>=(stage?8:12))
 assert.ok(c.g.some(g=>g.part===2))
 assert.equal(c.route.some(p=>Math.abs(p[0])>42||Math.abs(p[1])>56),false,c.name)
 const shape=JSON.stringify(c.route.map(([x,y])=>[Math.round(x*10),Math.round(y*10)]))
 routes.add(shape)
 for(const [i,g] of c.g.entries()){
  let entries=0,inside=false
  for(const p of c.route){
   const near=len(p,g.p)<g.w/2+3.6
   if(near&&!inside)entries++
   inside=near
  }
  assert.equal(entries,1,c.name+' passes another wing at '+i)
  if(g.part>1)assert.ok(Math.abs(len(g.p,c.g[i-1].p)-11)<.8)
 }
 const times=[]
 for(const [mount] of mounts.entries())for(const sand of [false,true]){
  const course=visit(c,site,mount,sand)
  const {run,ride:r,maxX,maxY}=ride(course,mount%3)
  assert.equal(r.result.status,1,c.id)
  assert.equal(r.result.score,0,c.id)
  assert.equal(run.s[30],c.g.length-2)
  assert.ok(maxX<42&&maxY<56)
  const events=r.events.filter(e=>e.type===4)
  assert.deepEqual(events.map(e=>e.index),c.g.slice(1,-1).map((_,i)=>i+1))
  const saved=checked({...fresh(),rides:[r],best:{[c.id+'-0-1']:r.result.time}}).rides[0]
  assert.equal(hash(saved.c),hash(c));assert.deepEqual(saved.c.circuit,course.circuit)
  const playback=new Run(wasm,saved.c,r.horse,0,0,0,saved)
  playback.seek(r.ticks);assert.deepEqual(playback.s,run.s)
  const mid=events[4].tick
  playback.seek(mid);const pose=playback.s.slice()
  playback.seek(mid+94);playback.seek(mid);assert.deepEqual(playback.s,pose)
  if(mount<3&&!sand)times.push(+r.result.time.toFixed(2))
  else assert.equal(+r.result.time.toFixed(2),times[mount%3])
  if(!mount&&!sand){
   assert.throws(()=>visit(c,(site+1)%10,0,false))
   assert.throws(()=>checked({...fresh(),rides:[{...r,c:{...course,circuit:undefined}}]}))
  }
 }
 const rushed=stage?ride(c,0,true).ride.result:undefined
 if(rushed)assert.ok(rushed.status!==1||rushed.score>0)
 scores.push({venue:stops[site].city,name:c.name,efforts:c.g.length-2,metres:Math.round(c.len),allowed:c.limit,times,rushed})
}
assert.equal(routes.size,20)
console.log(JSON.stringify(scores))
