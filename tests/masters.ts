import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {finals} from '../content/masters'
import {visit,mounts,stops,coursesAt} from '../content/circuit'
import {len} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {checked,fresh} from '../web/vault'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
assert.equal(finals.length,10)
const routes=new Set<string>()
for(const [i,c] of finals.entries()){
 assert.equal(coursesAt(i)[0],c)
 assert(c.len>=600&&c.g.length>=20&&c.g.some(g=>g.k===2))
 assert(c.g.some(g=>g.part===2))
 assert(c.route.every(([x,y])=>Math.abs(x)<=42&&Math.abs(y)<=55))
 routes.add(JSON.stringify(c.route))
 for(const [j,g] of c.g.entries()){
  let near=false,passes=0
  for(const point of c.route){
   const here=len(point,g.p)<g.w*.5+3.6
   if(here&&!near)passes++
   near=here
  }
  assert.equal(passes,1,c.name+' '+j)
  assert(g.part<=3)
  if(g.part>1)assert(Math.abs(len(g.p,c.g[j-1].p)-11)<1e-6)
 }
 const times=[]
 for(const [mount] of mounts.entries())for(const sand of [false,true]){
  const course=visit(c,i,mount,sand)
  const run=new Run(wasm,course,mount%3,0)
  while(!run.finished&&run.s[0]<c.limit*132){
   const command=empty();command[6]=0
   if(run.s[0]<3)command[5]=1
   run.step(command)
   assert(Math.abs(run.s[1])<43&&Math.abs(run.s[2])<=56)
  }
  const ride=run.finish()
  assert.equal(ride.result.status,1,c.name)
  assert.equal(ride.result.score,0,c.name)
  const jumps=ride.events.filter(e=>e.type===4)
  assert.deepEqual(jumps.map(e=>e.index),c.g.slice(1,-1).map((g,j)=>j+1))
  const saved=checked({...fresh(),rides:[ride]}).rides[0]
  const replay=new Run(wasm,saved.c,ride.horse,0,0,0,saved)
  replay.seek(ride.ticks);assert.deepEqual(replay.s,run.s)
  const mid=jumps[9].tick
  replay.seek(mid);const pose=replay.s.slice()
  replay.seek(mid+100);replay.seek(mid);assert.deepEqual(replay.s,pose)
  if(mount<3&&!sand)times.push(ride.result.time)
  else assert.equal(ride.result.time,times[mount%3])
 }
 const rush=new Run(wasm,c,0,0)
 while(!rush.finished&&rush.s[0]<c.limit*250){
  const command=empty();command[6]=0;command[2]=1
  if(rush.s[0]<3)command[5]=1
  rush.step(command)
 }
 const {status,score}=rush.finish().result
 assert(status!==1||score>0)
 console.log(stops[i].city,Math.round(c.len),c.g.length-2,c.limit,times.map(t=>t.toFixed(2)).join('/'),status,score)
}
assert.equal(routes.size,10)
