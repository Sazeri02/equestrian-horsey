import {strict as ok} from 'node:assert'
import {readFileSync,writeFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {programs,advance,create,placeOf,order} from '../web/competition'
import {checked,fresh} from '../web/vault'
import {len} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const p of programs){
 let state=create(p.id,0)
 const disk=fresh()
 const summary:string[]=[]
 let sealed=''
 for(const c of p.stages){
  ok.equal(state.ended,false,'Qualified through '+p.id+' '+c.id)
  const run=new Run(wasm,c,state.horse,0,state.fatigue)
  run.follow=true
  const s=run.s,j=run.judge
  for(let i=0;i<120*(j?480:c.limit*2)&&!run.finished;i++){
   const cmd=empty()
   cmd[6]=0
   if(j){
    const m=j.m
    if(s[5]<m.gait)cmd[5]=1
    else if(s[5]>m.gait)cmd[5]=2
    if(m.special>0&&m.special<=3)cmd[7]=m.special
    if(m.special===7)cmd[3]=1
    if(j.still&&j.hold>=360)cmd[5]|=8
    if(!j.still&&j.moves[j.index+1]?.gait===0&&len(m.path.at(-1)!,[s[1],s[2]])<1.52)cmd[5]=4
   }else{
    if(i<(c.mode===2?4:3))cmd[5]=1
    if(c.mode===2)cmd[1]=.12
   }
   run.step(cmd)
  }
  const ride=run.finish()
  ok.equal(ride.result.status,1,'Must complete '+c.name)
  advance(state,ride.result,s[12])
  disk.rides.unshift(ride);disk.session=state
  const loaded=checked(JSON.parse(JSON.stringify(disk)))
  state=loaded.session!
  if(p.id==='event'&&state.stage===3)sealed=JSON.stringify(state.teams)
  if(p.id==='event'&&state.stage===4)ok.equal(JSON.stringify(state.teams),sealed)
  const recorded=loaded.rides[0]
  const replay=new Run(wasm,recorded.c,recorded.horse,recorded.help,recorded.fatigue,recorded.start,recorded)
  replay.seek(ride.ticks)
  ok.deepEqual(replay.s,run.s,c.name+' restored final frame')
  ok.deepEqual(replay.judge?.marks||[],ride.marks)
  summary.push(c.id+' '+ride.result.time.toFixed(2)+'s ['+ride.result.score.toFixed(3)+']')
 }
 ok.ok(state.ended&&state.reason==='Championship complete')
 if(p.id==='event'&&process.argv.includes('--fixture'))writeFileSync('../campaign-example.json',JSON.stringify({session:state,best:{},version:2,rides:[]}))
 const player=state.field.find(r=>r.player)!
 console.log(p.id+' · '+summary.join(', ')+' · place '+placeOf(state,order(state),player)+' · '+state.reason)
}
