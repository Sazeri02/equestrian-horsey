import {strict as ok} from 'node:assert'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Run} from '../web/run'
import {empty,Sim,hash} from '../web/sim'
import {schooling,intro,ring,length,xc,dressage,len} from '../content/courses'
import {scoreMark,pct,test} from '../content/tests'
import {advance,create,convert,teamSheet,programs,order} from '../web/competition'
import {checked,fresh} from '../web/vault'
import {Input,defaults} from '../web/controls'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const trace=process.argv.includes('--traces')
if(trace)mkdirSync('tests/traces',{recursive:true})
ok(Math.abs(length(xc.route,true)-5570)<.01,'A: cross-country length')
ok(Math.abs(length(schooling.route)-(182+30*Math.PI))<.01,'A: schooling length')
ok.equal(schooling.g.length,10)
ok.equal(schooling.g[7].p[1]-schooling.g[6].p[1],10.8)
ok.deepEqual(schooling.g.slice(1,-1).map(g=>g.h),[.8,.9,.95,.95,1,.85,.9,1])
ok(Math.abs(Math.hypot(20,60)-63.246)<.001)
ok(Math.abs(length(test('test').find(m=>m.name.includes('circle'))!.path)-62.832)<.012)
const input=new Input(defaults,()=>{},()=>{})
for(let i=0;i<3;i++){input.press('up',true);input.press('up',false)}
ok.deepEqual([0,1,2,3].map(()=>input.read(0)[5]),[1,1,1,0])
console.log('A — dimensions, schooling effort spacing, dressage circle and 3D track passed')
const sim=new Sim(wasm,intro)
ok.equal(sim.state.byteLength,512)
ok.equal(sim.input.byteLength,36)
ok.equal(sim.events.length,24*8)
ok.deepEqual(Array.from(sim.state.slice(0,4)),[0,-30,-54,0])
let drift:number[]=[],anchor:number[][]=[]
for(let i=0;i<120*4;i++){
 let c=empty();if(i<3)c[5]=1;sim.step(c,()=>{})
 let s=sim.state
 for(let j=0;j<4;j++){
  let p=[s[1]+s[50+4*j],s[2]+s[48+4*j]]
  if(s[15]&(1<<j)){
   if(s[0]>240&&anchor[j])drift.push(Math.hypot(p[0]-anchor[j][0],p[1]-anchor[j][1]))
   else anchor[j]=p
  }else anchor[j]=null
 }
}
drift.sort((a,b)=>a-b)
ok(drift[Math.floor(.95*drift.length)]<.02)
console.log('B — straight canter loaded sole p95',drift[Math.floor(.95*drift.length)].toFixed(5),'m from',drift.length,'samples')
function trial(c=schooling,touch=false){
 let run=new Run(wasm,c,0,touch?1:0),s=run.s,requested=-1
 run.follow=true
 for(let i=0;i<120*c.limit*1.2&&!run.finished;i++){
  let cmd=empty()
  cmd[6]=touch?1:0
  if(i<3||c.mode===2&&i===3)cmd[5]=1
  if(touch&&s[20]>0&&s[21]<(s[20]===2?7.55:5.4)&&requested!==s[20]){requested=s[20];cmd[5]|=8}
  if(c.mode===2||c.mode===3)cmd[1]=.12
  run.step(cmd)
 }
 let r=run.finish()
 ok.equal(s[29],1,c.id+' finish')
 ok.equal(s[30],c.g.filter(g=>g.k&&!g.alt).length,c.id+' efforts')
 if(!touch)ok.equal(r.result.score,0,c.id+' should be clean')
 else{
  const drops=r.events.filter(e=>e.type===6)
  ok.equal(drops.length,1);ok.equal(drops[0].index,2);ok.equal(drops[0].limb,0);ok.equal(drops[0].plane,1);ok.equal(s[27],4)
 }
 if(trace&&(c===schooling||c===intro||c.id==='c'||c===xc)){
  writeFileSync('tests/traces/'+(touch?'contact':c.id)+'.json',JSON.stringify({...r,id:c.id,time:0,c:c.id}))
 }
 let replay=new Run(wasm,c,0,r.help,0,0,r)
 for(let rate of [30,60,90,120]){
  replay.seek(0);let frames=0
  while(!replay.finished&&frames++<c.limit*rate*1.2){
   let goal=Math.floor(frames*120/rate)
   while(replay.s[0]<goal&&!replay.finished)replay.step(empty())
  }
  ok.deepEqual(replay.s,s,c.id+' replay at '+rate)
 }
 let mid=r.events.find(e=>e.type===(touch?5:3))!.tick
 replay.seek(mid);const snapshot=replay.s.slice()
 replay.seek(mid+86);replay.seek(mid)
 ok.deepEqual(replay.s,snapshot,'exact contact pose')
 console.log(c.id+(touch?' back rail':''),'•',s[30],'efforts •',s[26].toFixed(2),'s •',s[27],'penalties')
 return r
}
const ride=trial()
trial(schooling,true);trial(intro);for(let c of [...ring,xc])trial(c)
console.log('C/D — identical replay states at 30, 60, 90 and 120 Hz, including reverse seek')
for(let id of ['test','event','gp','special','music']){
 let run=new Run(wasm,dressage(id,id),0,1);run.follow=true;let j=run.judge!,s=run.s
 for(let i=0;i<120*500&&!run.finished;i++){
  const c=empty(),a=j.m
  if(s[5]<a.gait)c[5]|=1
  else if(s[5]>a.gait)c[5]|=2
  if(a.special>0&&a.special<=3)c[7]=a.special
  if(a.special===7)c[3]=1
  if(j.still&&j.hold>=360)c[5]|=8
  if(!j.still&&j.moves[j.index+1]?.gait===0&&len(a.path.at(-1)!,[s[1],s[2]])<1.52)c[5]=4
  run.step(c)
 }
 ok(j.done,id+' final salute');ok(j.score>45&&j.score<=100)
 if(id==='gp')ok(Math.abs(s[26]-340)<10)
 if(id==='special')ok(Math.abs(s[26]-420)<12)
 if(id==='music')ok(s[26]>=330&&s[26]<=360)
 let r=run.finish(),replay=new Run(wasm,r.c,0,1,0,0,r)
 replay.seek(r.ticks);ok.deepEqual(replay.judge!.marks,r.marks,'test sheet consistency')
 if(trace&&id==='test')writeFileSync('tests/traces/test.json',JSON.stringify({...r,id,time:0,c:id}))
 console.log(id,'•',j.index,'movements •',s[26].toFixed(1),'s •',j.score.toFixed(3)+'%')
}
const m=test('test')[0],a=scoreMark(m,[1,0,1,1,1],1),b=scoreMark(m,[.6,1,1,1,1],1)
ok(a.mark<b.mark);ok.equal(scoreMark(m,[1,1,1,1,1],1,true).mark,0)
ok.equal(pct([{...a,mark:8,coef:2},{...b,mark:5,coef:1}]),70);ok.equal(convert(72),42)
for(let program of programs){
 let q=create(program.id,0),sealed=''
 for(let c of program.stages){
  advance(q,{status:1,score:c.mode===1?93:0,time:50},.1)
  if(q.id==='event'&&q.stage===3)sealed=JSON.stringify(q.teams)
  if(q.id==='event'&&q.stage===4)ok.equal(JSON.stringify(q.teams),sealed)
  if(q.id==='jump'&&q.stage===3)ok.equal(q.field.filter(r=>!r.out).length,45)
 }
 ok(q.ended);ok.equal(q.reason,'Championship complete')
}
let q=create('team',0),p=q.field.find(r=>r.player)!
p.total=100;ok(teamSheet(q.field).find(t=>t.team===p.team)!.drop.includes(p.name))
q.field.filter(r=>r.team===p.team).slice(0,2).forEach(r=>r.out=true)
ok.equal(teamSheet(q.field).find(t=>t.team===p.team)!.total,99999)
ok.equal(checked({...fresh(),version:1}).version,2)
ok.throws(()=>checked(null));ok.throws(()=>checked({...fresh(),rides:[{...ride,hash:-1}]}))
console.log('E/F/G — weighted marks, qualification, team drops, frozen team places, import version and content checks passed')
