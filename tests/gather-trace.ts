import {gatherRide} from './gather-ride'
import {terrain} from '../content/courses'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const trials:[number,number,boolean,number,number][]=[
 [2,-.32,true,4,1209],[2,-.18,true,4,1206],[1,0,true,4,1073],[0,.32,false,4,1062],
 [1,-.32,false,4,1097],[1,.32,false,33,675],[2,.32,false,33,711]]
mkdirSync('../review',{recursive:true})
const rows=trials.map(([horse,pace,wide,sector,tick])=>{
 const traces=[11,12].map(version=>{
  const ride=gatherRide(wasm,version,horse,pace,wide,sector)
  assert.ok(ride.rec.events.some(e=>e.type===3&&e.tick===tick))
  const frames=[]
  for(let t=tick-44;t<=tick+51;t++){
   ride.seek(t)
   const s=ride.s
   assert.equal(s[0],t)
   const height=Math.min(...[48,56].map(i=>s[33]+s[i+1]-terrain(s[1]+Math.sin(s[3])*s[i]+Math.cos(s[3])*s[i+2],s[2]+Math.cos(s[3])*s[i]-Math.sin(s[3])*s[i+2])))
   frames.push({tick:t,mask:s[15],phase:s[7],rate:s[10],stride:s[9],height:Math.round(height*10000)/10})
  }
  return frames
 })
 assert.equal(traces[0][44].mask&5,0)
 assert.ok(traces[1][44].mask&5)
 const masks=traces.map(seq=>seq.map((v,i)=>!i||seq[i-1].mask!==v.mask?i+'='+v.mask:'').filter(Boolean))
 console.log(tick,traces.map(seq=>[seq[44].height,seq[44].stride,seq[44].rate]),masks)
 return {horse,pace,wide,sector,tick,traces}
})
writeFileSync('../review/gather926.json',JSON.stringify(rows))
