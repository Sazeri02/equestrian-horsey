// Rebuild the built-in field replay from a fixed set of Expert aids.
// Run with npx tsx tests/orion.ts --write to replace the packaged take.
import {readFileSync,writeFileSync} from 'node:fs'
import {gatherRide} from './gather-ride'
import assert from 'node:assert/strict'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const ride=gatherRide(wasm,12,1,0,true,4)
const {steps,events,ticks,hash,result,version}=ride.rec
const file='public/orion.json'
const text=JSON.stringify({steps,events,ticks,hash,result,version})
if(process.argv.includes('--write'))writeFileSync(file,text)
assert.equal(readFileSync(file,'utf8'),text,'Stale Ditch and fork replay')
assert.ok(events.some(e=>e.tick===1073&&e.type===3))
for(const [tick,mask] of [[1029,8],[1030,0],[1014,10],[1029,8]]){
 ride.seek(tick)
 assert.equal(ride.s[15],mask,'Support at '+tick)
}
console.log('Orion, wide line at fence 5',steps.length,'changes',events.length,'events',ticks,'ticks',hash,result)
