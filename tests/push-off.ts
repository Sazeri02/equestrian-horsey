// Build Thalia's lesson from a deterministic Expert ride. Keep the earlier
// simulation available for comparison with the same recorded steering.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gatherRide} from './gather-ride'
import {terrain} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const takes=[12,13].map(v=>gatherRide(wasm,v,0,.48,true,4,27,7.1))
const {steps,events,ticks,hash,result,version}=takes[1].rec
assert.deepEqual(takes[0].rec.steps,steps)
assert.deepEqual(takes[0].rec.events,events)
assert.equal(ticks,4365)
assert.equal(steps.find(q=>q.tick>800&&q.input[5]&8)?.tick,1018)
assert.equal(events.find(e=>e.type===3&&e.tick>800)?.tick,1050)
const data=JSON.stringify({steps,events,ticks,hash,result,version})
if(process.argv.includes('--write'))writeFileSync('public/thalia.json',data)
assert.equal(readFileSync('public/thalia.json','utf8'),data,'Thalia ride needs a refresh')
const paths=takes.map(r=>{
 const path=[]
 for(let tick=1006;tick<1102;tick++){
  r.seek(tick)
  const s=r.s
  const height=[48,56].map(i=>1000*(s[33]+s[i+1]-terrain(s[1]+Math.sin(s[3])*s[i]+Math.cos(s[3])*s[i+2],s[2]+Math.cos(s[3])*s[i]-Math.sin(s[3])*s[i+2])))
  path.push({tick,mask:s[15],height,distance:s[21],speed:s[4],digest:Array.from(s)})
 }
 for(const i of [79,44,41,50,43,12,44,0]){
  r.seek(path[i].tick)
  assert.deepEqual(Array.from(r.s),path[i].digest,'Reverse seek at '+path[i].tick)
 }
 return path.map(({digest,...row})=>row)
})
assert.equal(paths[0][44].mask,0)
assert.ok(Math.min(...paths[0][44].height)>148.5)
assert.equal(paths[1][44].mask,1)
assert.ok(Math.abs(paths[1][44].height[0])<.5)
assert.deepEqual(paths[1].slice(42,51).map(q=>q.mask),[8,1,1,1,1,1,1,1,0])
console.log('Thalia, fence 5. Inputs, judging events and seeks matched.',result,paths.map(seq=>seq[44]))
if(process.argv.includes('--record')){
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/push928.json',JSON.stringify(paths))
}
