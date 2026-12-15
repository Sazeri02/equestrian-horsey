// Run against Vite. Check the actual composited display on a round trip.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.route('**/results.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Timing end</title>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'results.html')
 const rows=await p.evaluate(async()=>{
  const {results}=await import('/web/lamps.ts'),{schooling}=await import('/content/courses.ts')
  const {Group}=await import('/node_modules/three/build/three.module.js')
  const rows=[]
  for(const night of [false,true]){
   const g=new Group(),draw=results(g,{...schooling,night})
   const tex=g.getObjectByName('Athens results').material.map,ctx=tex.image.getContext('2d')
   const paint=ctx.fillText.bind(ctx)
   let labels=[]
   ctx.fillText=(...args)=>{labels.push(args[0]);paint(...args)}
   const sample=(...args)=>{
    labels=[]
    const before=tex.version
    draw(...args)
    const bytes=ctx.getImageData(0,0,640,312).data
    let hash=1
    for(const v of bytes)hash=Math.imul(hash^v,16777619)
    return {labels,hash,uploads:tex.version-before}
   }
   const clock=['0:03.22','0','GRE   124   Elena Vardis','NEXT   1']
   rows.push([sample(...clock),sample(...clock),sample('0:04.31','4',clock[2],'NEXT 2'),sample('FINAL','2',clock[2],'CHAMPIONSHIP'),sample(...clock)])
  }
  return rows
 })
 for(const [start,idle,rail,final,replay] of rows){
  assert.deepEqual(replay,start)
  assert.equal(idle.uploads,0)
  assert.equal(idle.hash,start.hash)
  assert.equal(start.uploads,1)
  assert(start.labels.includes('TIME ALLOWED 0:55.00')&&start.labels.includes('276 M'))
  assert(rail.labels.includes('4')&&rail.labels.includes('NEXT 2'))
  assert(final.labels.includes('PLACE')&&!final.labels.includes('FAULTS'))
  assert.equal(new Set([start.hash,rail.hash,final.hash]).size,3)
 }
 assert.notEqual(rows[0][0].hash,rows[1][0].hash)
 console.log('Day and night, clock, rail, place, no duplicate upload and exact rewind passed')
}finally{await b.close()}
