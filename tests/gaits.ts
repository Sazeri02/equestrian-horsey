import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Sim,empty,gait} from '../web/sim'
import {schooling,xc,dressage} from '../content/courses'
import {Impacts} from '../web/impacts'
import assert from 'node:assert/strict'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const dir=process.env.MIX||'../gaits'
mkdirSync(dir,{recursive:true})
for(const [id,c,g] of [['walk',schooling,1],['trot',dressage('test','Test'),2],['canter',schooling,3],['gallop',xc,4]] as const){
 // Offset the gates to leave an uninterrupted straight for each gait.
 const sim=new Sim(wasm,{...c,g:c.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-28],yaw:0}),s=sim.state,model=new Impacts()
 const contacts:number[][]=[]
 for(let i=0;i<860;i++){
  const cmd=empty()
  if(i<g)cmd[5]=1
  sim.step(cmd,e=>{
   if(e.type===1)contacts.push([e.tick,e.limb])
   model.event(e,c,s)
  })
  model.step(c,s)
 }
 const hits=model.hits
 assert.deepEqual(hits.filter(h=>['grass','earth','water','sand'].includes(h.kind)).map(h=>[h.tick,h.limb]),contacts)
 console.log(id,gait[s[6]],s[4],contacts.length,hits.slice(-3).map(h=>h.kind))
 assert.equal(s[6],g)
 writeFileSync(dir+'/'+id+'.json',JSON.stringify({hits,contacts}))
}
