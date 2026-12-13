import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {schooling,xc,sector,progressAt,len,length,suggested} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const c of [schooling,sector(10,12,'Water'),sector(22,24,'Split'),xc]){
 for(let horse of [0,1,2]){
  for(let wide of c.g.some(g=>g.alt)?[false,true]:[false]){
   let run=new Run(wasm,c,horse,0)
   run.rec.wide=wide
   const s=run.s
   for(let k=0;k<120*1.55*c.limit&&!run.finished;k++){
    const cmd=empty();cmd[6]=0
    if(k<(c.mode===2?4:3))cmd[5]=1
    if(c.mode===2)cmd[1]=.12
    run.step(cmd)
   }
   const r=run.finish(),passed=r.events.filter(e=>e.type===4)
   const splitIds=c.g.filter(g=>g.alt).map(g=>g.num)
   const expected=c.g.filter(g=>g.k&&!g.alt).map(g=>g.num)
   ok.equal(r.result.status,1,c.id+' should finish with horse '+horse)
   ok.deepEqual(passed.map(e=>c.g[e.index].num),expected,c.id+' credit each question once')
   ok.deepEqual(passed.filter(e=>e.value).map(e=>c.g[e.index].num),wide?splitIds:[],c.id+' chosen routes')
   if(c.mode===2){
    ok.equal(+r.result.score.toFixed(1),+(.4*Math.ceil(Math.max(0,+r.result.time.toFixed(2)-c.limit))).toFixed(1))
    ok.ok(progressAt(c,run.j)>.99)
    ok.ok(!wide||length(run.path,true)>c.len)
   }
   console.log(c.id,horse,wide?'wide':'direct',r.result.status,passed.length,passed.filter(e=>e.value).map(e=>c.g[e.index].num).join(','),r.result.time.toFixed(2),r.result.score.toFixed(1),'+',length(run.path,c.mode===2).toFixed(1),'m',s[24],s[1].toFixed(1),s[2].toFixed(1))
  }
 }
}
