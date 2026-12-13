// Fixture B diagnostic. Characterise the position of the hind feet when
// the effort starts, including takeoffs triggered during suspension.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {xc,schooling,ring,terrain} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync(process.env.PROBE_WASM||'public/ride.wasm'))
const record:{key:string,tick:number,number:number,mask:number,clear:number,at:number,highest:number,feet:{t:number,mask:number,toe:number[]}[]}[]=[]
for(const [key,c] of [['school',schooling],['contact',schooling],['c',ring[2]],['xc',xc],['return',xc]] as const){
 const d=JSON.parse(readFileSync('tests/traces/'+key+'.json','utf8'))
 const run=new Run(wasm,c,0,d.help,0,0,{...d,c})
 const s=run.s
 const rows=[]
 for(const {tick,index} of d.events.filter((e:{type:number})=>e.type===3)){
  run.seek(tick-64)
  let last=-Infinity,at=0,mask=0,clear=0,highest=0
  const feet=[]
  for(let t=tick-64;t<=tick+18;t++){
   if(t>tick-64)run.step(empty())
   assert.equal(s[0],t,'Short replay '+key+' '+tick)
   const ground=(j:number)=>c.mode===2?terrain(s[1]+Math.sin(s[3])*s[j]+Math.cos(s[3])*s[j+2],s[2]+Math.cos(s[3])*s[j]-Math.sin(s[3])*s[j+2]):0
   const toe=[48,56].map(j=>s[j+1]+s[33]-ground(j))
   if(s[15]&5)last=t
   if(t===tick){
    assert.ok(s[19]>=0&&s[19]<.02,'Unexpected departure '+key+' '+tick)
    mask=s[15]
    clear=Math.min(...toe)
    at=t-last
   }
   if(t>=tick){
    highest=Math.max(highest,Math.min(...toe))
    feet.push({t,mask:s[15],toe})
   }
  }
  assert.ok(Number.isFinite(at),'Missing hind support in approach to '+key+' '+tick)
  rows.push({key,tick,number:c.g[index].num,mask,clear,at,highest,feet})
 }
 record.push(...rows)
 const counts=rows.map(x=>x.at)
 console.log(key,rows.length,'efforts, hind support at commitment',rows.filter(x=>!x.at).length,'no hoof support',rows.filter(x=>!x.mask).length,'ticks since last hind support',Math.min(...counts),Math.max(...counts),'largest low hind toe gap at launch in mm',Math.round(1000*Math.max(...rows.map(x=>x.clear))))
}
assert.equal(record.length,100,'Missing takeoff in five input streams')
const field=record.find(r=>r.key==='xc'&&r.tick===39946)!
console.log('Fence 20, last hind support',field.at,'ticks before commitment, mask',field.mask,'hind heights in mm',field.feet.filter((_,i)=>i%3===0).map(f=>f.toe.map(x=>Math.round(1000*x))))
mkdirSync('../review',{recursive:true})
writeFileSync('../review/'+(process.env.PROBE_WASM?'trial-support922':'launch-support922')+'.json',JSON.stringify(record))
