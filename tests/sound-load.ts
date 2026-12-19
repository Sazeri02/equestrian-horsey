import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ArenaAudio} from '../web/audio'
import {fieldAudio} from '../web/fieldAudio'
import type {Hit} from '../web/impacts'
const mixer=new ArenaAudio()
const a={createBuffer(c:number,n:number){const pcm=new Float32Array(n);return {getChannelData:()=>pcm}}} as any
const wav=Uint8Array.from(readFileSync('public/sound/stride.wav'))
const source=fieldAudio(wav.buffer)
let done!:(value:Response)=>void
globalThis.fetch=()=>new Promise<Response>(ok=>{done=ok})
const pending=mixer.loadField()
const played:{h:Hit,b:AudioBuffer,x:Float32Array}[]=[]
let peak=0
for(const kind of ['grass','sand','earth','scuff','breath','leather','buckle'] as const){
 const step=kind==='grass'||kind==='sand'||kind==='earth'
 for(let variant=0;variant<(step||kind==='scuff'?4:1);variant++)for(let sample=0;sample<(step?16:kind==='breath'?8:6);sample++){
  const h:Hit={kind,sample,light:variant>=2,turf:kind==='scuff'&&variant%2===1,limb:step?variant%2:0,pan:0,tick:1,rate:1,level:1}
  const b=mixer.buffer(a,h),x=b.getChannelData(0)
  assert.equal(mixer.buffer(a,h),b)
  assert.ok(x[0]===0&&x.at(-1)===0)
  for(const f of x)peak=Math.max(peak,Math.abs(f))
  played.push({h,b,x:x.slice()})
 }
}
assert.ok(peak<.951)
done(new Response(wav))
await pending
const same=(x:Float32Array,y:Float32Array)=>x.length===y.length&&x.every((v,i)=>v===y[i])
for(const {h,b,x} of played){
 const loaded=mixer.buffer(a,h)
 assert.ok(loaded!==b&&loaded===mixer.buffer(a,h))
 assert.ok(same(loaded.getChannelData(0),source(h)))
 assert.ok(same(b.getChannelData(0),x))
}
console.log({calls:played.length,distinctCached:new Set(played.map(p=>p.b)).size,peak})
