import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {xc,suggested} from '../content/courses'
import {singles,linked} from '../content/field'
import {Impacts,wet} from '../web/impacts'
import {margin} from '../web/verge'
import {fieldAudio} from '../web/fieldAudio'

const bank=fieldAudio(Uint8Array.from(readFileSync('public/sound/stride.wav')).buffer)
const bins=[0,0,0,0,0],s=new Float32Array(160)
let water=0,checks=0
for(const course of [xc,...singles,...linked]){
 const room=margin(course)
 const fx=new Impacts()
 function contact(u:number,v:number,centre=false){
  s[0]+=18;s[4]=8;s[15]=4
  const mix=Math.round(4*room(u,v))
  if(centre)assert.equal(mix,0)
  fx.hits.length=0
  fx.event({tick:s[0],type:1,index:0,value:8,limb:2,plane:0,u,v},course,s)
  s[0]+=7;s[15]=0;s[1]=u+6;s[2]=v
  fx.step(course,s)
  const [h]=fx.hits,brush=fx.hits.find(x=>x.kind==='scuff')
  if(wet(course,u,v)){
   assert.equal(h.kind,'water')
   assert.equal(brush,undefined)
   water++
   return
  }
  assert.equal(h.kind,mix===4?'grass':'earth')
  assert.ok(brush)
  assert.equal(brush.turf,mix===4)
  const fraction=mix===4?0:mix/4
  for(const hit of [h,brush]){
   assert.equal(hit.grassMix||0,fraction)
   if(fraction&&bins[mix]===0){
    const sound=bank(hit),dry=bank({...hit,grassMix:0})
    const leaf=bank({...hit,grassMix:0,kind:hit===h?'grass':'scuff',turf:true})
    assert.equal(sound.length,Math.max(dry.length,leaf.length))
    for(let i=0;i<sound.length;i++){
     assert.ok(Math.abs(sound[i]-(dry[i]||0)*(1-fraction)-(leaf[i]||0)*fraction)<1e-6)
     checks++
    }
   }
  }
  bins[mix]++
 }
 for(const line of [course.route,suggested(course,true)]){
  for(let i=1;i<line.length;i+=19){
   const [x,v]=line[i]
   contact(x,v,true)
   for(let j=-6;j<=6;j+=.15)contact(x+j,v)
  }
 }
}
assert.ok(water>0&&bins.every(n=>n>10)&&checks>25000)
console.log({water,bins,checks})
