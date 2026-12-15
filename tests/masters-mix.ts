// Offline contact stem from the two clear Masters runs in tour-film.mjs.
// Keep prior impacts ringing through the cut. Omit the crowd and bell.
import {readFileSync,writeFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Impacts} from '../web/impacts'
import {fieldAudio} from '../web/fieldAudio'
import {rate} from '../web/voices'
import {visit,coursesAt} from '../content/circuit'
import assert from 'node:assert/strict'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const voice=fieldAudio(Uint8Array.from(readFileSync('public/sound/stride.wav')).buffer)
const out=new Float32Array(rate*5*2)
for(const [i,[site,mount,index]] of [[0,3,2],[6,0,3]].entries()){
 const c=visit(coursesAt(site)[process.env.CHALLENGE?3:0],site,mount,!!site)
 const r=new Run(wasm,c,mount%3,0),impacts=new Impacts()
 while(!r.finished&&r.s[0]<c.limit*120){
  const cmd=empty();cmd[6]=0
  if(r.s[0]<3)cmd[5]=1
  r.step(cmd,e=>impacts.event(e,c,r.s))
  impacts.step(c,r.s)
 }
 const rec=r.finish()
 assert.equal(rec.result.status,1)
 assert.equal(rec.result.score,0)
 const take=rec.events.find(e=>e.type===3&&e.index===index)!.tick
 const start=take-108,span=rate*2.5
 console.log(c.name,take,impacts.hits.filter(h=>h.tick>=start&&h.tick<start+300&&['grass','sand'].includes(h.kind)).map(h=>h.tick))
 for(const h of impacts.hits){
  if(h.tick<start-60||h.tick>=start+300)continue
  const mono=voice(h),offset=(h.tick-start)*rate/120
  const angle=(1+h.pan)*Math.PI*.25
  for(let j=Math.max(0,-offset);j<span-offset;j++){
   const t=j*h.rate,k=Math.floor(t)
   if(k+1>=mono.length)break
   const frame=offset+j
   const sample=(mono[k]+(t-k)*(mono[k+1]-mono[k]))*h.level*Math.min(1,frame/240,(span-frame)/240)*3
   out[(i*span+frame)*2]+=sample*Math.cos(angle)
   out[(i*span+frame)*2+1]+=sample*Math.sin(angle)
  }
 }
}
assert(out.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
writeFileSync(process.env.PCM||'../masters.f32',Buffer.from(out.buffer))
