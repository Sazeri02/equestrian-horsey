import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {challenges} from '../content/challenge'
import {visit,mounts,stops,coursesAt} from '../content/circuit'
import {len} from '../content/courses'
import {Run} from '../web/run'
import {paceSections,Pace,goldTime} from '../content/pace'
import {empty,nearest,followLine} from '../web/sim'
import {checked,fresh} from '../web/vault'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
assert.equal(challenges.length,10)
const routes=new Set<string>()
for(const [i,c] of challenges.entries()){
 assert.equal(coursesAt(i)[3],c)
 assert(c.len>=830&&c.g.length>=23&&c.g.some(g=>g.k===2))
 assert(c.g.some(g=>g.part===3))
 const zones=paceSections(c)
 assert(zones.includes(Pace.Extend)&&zones.includes(Pace.Settle))
 const gaps=new Set<number>()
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
  if(g.part>1){
   const gap=len(g.p,c.g[j-1].p)
   assert(gap>=8.999&&gap<=12.001)
   gaps.add(Math.round(gap))
  }
 }
 assert(gaps.size>=2)
 const times=[]
 for(const [mount] of mounts.entries())for(const sand of [false,true]){
  const course=visit(c,i,mount,sand)
  const run=new Run(wasm,course,mount%3,0)
  while(!run.finished&&run.s[0]<c.limit*132){
   const command=empty();command[6]=0
   if(run.s[0]<3)command[5]=1
   command[2]=Number(zones[run.j]===Pace.Extend)
   run.step(command)
   assert(Math.abs(run.s[1])<43&&Math.abs(run.s[2])<=56)
  }
  const ride=run.finish()
  assert.equal(ride.result.status,1,c.name)
  assert.equal(ride.result.score,0,c.name)
  assert(ride.result.time<=goldTime(course,mount%3))
  const jumps=ride.events.filter(e=>e.type===4)
  assert.deepEqual(jumps.map(e=>e.index),c.g.slice(1,-1).map((g,j)=>j+1))
  const key=course.id+'m'+mount+'-0-1'
  const data=checked({...fresh(),rides:[ride],best:{[key]:ride.result.time}})
  assert.equal(data.best[key],ride.result.time)
  const saved=data.rides[0]
  const replay=new Run(wasm,saved.c,ride.horse,0,0,0,saved)
  replay.seek(ride.ticks);assert.deepEqual(replay.s,run.s)
  const mid=jumps[9].tick
  replay.seek(mid);const pose=replay.s.slice()
  replay.seek(mid+100);replay.seek(mid);assert.deepEqual(replay.s,pose)
  if(mount<3&&!sand)times.push(ride.result.time)
  else assert.equal(ride.result.time,times[mount%3])
 }
 // Exercise manual requests at A and at singles. Let the simulation
 // handle B and C. Steering is deterministic for repeatable comparisons.
 for(const horse of [0,1,2])for(const style of ['steady','rush','omit','club','expert']){
  const help=style==='expert'?2:1
  const run=new Run(wasm,c,horse,help),s=run.s,history:number[]=[]
  let j=0,asked=0
  while(!run.finished&&s[0]<c.limit*132&&!s[28]){
   const cmd=empty();cmd[6]=help
   if(s[0]<3)cmd[5]=1
   j=nearest(c.route,s[1],s[2],j)
   cmd[0]=Math.round(1000*followLine(s,c.route,j))/1000
   history.push(zones[run.j])
   const delayed=history[history.length-1-(style==='club'?36:18)]
   cmd[2]=Number(style==='rush'||(style!=='steady'&&delayed===Pace.Extend))
   if(style!=='omit'&&s[20]===s[24]&&s[20]>asked&&s[21]<4.7&&c.g[s[20]].part<2){
    asked=s[20];cmd[5]|=8
   }
   run.step(cmd)
  }
  const target=goldTime(c,horse),context=c.name+' '+style+' '+horse
  if(style==='omit')assert(run.rec.events.some(e=>e.type===7&&e.index===1),context)
  else if(style==='rush')assert(s[28]||s[27]>0||s[29]>1,context)
  else{
   assert.equal(s[29],1,context)
   if(style==='steady')assert(s[26]>target,context)
   else assert(!s[27]&&s[26]<=target,context)
  }
 }
 console.log(stops[i].city,Math.round(c.len),c.g.length-2,c.limit,times.map(t=>t.toFixed(2)).join('/'))
}
assert.equal(routes.size,10)

// Each delay applies to both the pace and effort commands. Use the
// Club prompt threshold and the same airborne suppression as the HUD.
for(const delay of [12,24,36,42]){
 let wins=0,clean=0,req=0,ref=0
 const bad=[]
 for(const c of challenges)for(const h of [0,1,2]){
  const r=new Run(wasm,c,h,1),s=r.s,history:number[]=[]
  const zones=paceSections(c)
  r.follow=true
  let asked=0,at=-1
  while(!r.finished&&s[0]<c.limit*140&&!s[28]){
   const cmd=empty();cmd[6]=1
   if(s[0]<3)cmd[5]=1
   history.push(s[19]<0?zones[r.j]:0)
   if(history[history.length-1-delay]===Pace.Extend)cmd[2]=1
   if(s[20]===s[24]&&s[20]>asked&&s[21]<=5.8&&c.g[s[20]].part<2){
    asked=s[20];at=s[0]+delay
   }
   if(at===s[0]){cmd[5]|=8;req++}
   r.step(cmd)
  }
  if(s[29]===1&&!s[27]){
   clean++
   if(s[26]<=goldTime(c,h))wins++
  }else bad.push([c.id,h,s[27]])
  if(s[28])ref++
 }
 console.log({delay,req,ref,clean,wins,bad})
 assert.equal(ref,0)
 assert.equal(wins,30)
 assert.equal(req,challenges.reduce((n,c)=>n+3*c.g.filter(g=>g.k&&g.part<2).length,0))
}
