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
    let lamps=0
    for(let y=150;y<240;y++)for(let x=454;x<618;x++)if(bytes[(y*640+x)*4]>140)lamps++
    return {labels,hash,lamps,uploads:tex.version-before}
   }
   // Exercise the actual lamps. Check the inner openings at reduced
   // resolution as well as the text drawn around the clock.
   const small=document.createElement('canvas')
   small.width=160;small.height=78
   const miniature=small.getContext('2d')
   const cells=new Set()
   for(let i=0;i<10;i++){
    sample('10:59.0'+i,String(i),'TEST','NEXT 9')
    miniature.drawImage(tex.image,0,0,160,78)
    const pixels=miniature.getImageData(123,38,22,22).data
    cells.add(Array.from(pixels).filter((_,n)=>n%4===0).map(x=>x>118?'*':'.').join(''))
   }
   if(cells.size!==10)throw Error('Ambiguous miniature score')
   const clock=['0:03.22','0','GRE   124   Elena Vardis','NEXT   1']
   const intro=sample('0:00.00','0','ATHENS 2004','MARKOPOULO')
   if(!intro.labels.includes(schooling.name.toUpperCase())||!intro.labels.includes('TIME ALLOWED'))throw Error('No preview')
   const wide=sample('12:59.99','123.4',clock[2],'FINISH')
   if(wide.lamps<1800)throw Error('Lost extended score')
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
  assert(rail.lamps>900&&rail.labels.includes('NEXT 2'))
  assert(final.labels.includes('PLACE')&&!final.labels.includes('FAULTS'))
  assert.equal(new Set([start.hash,rail.hash,final.hash]).size,3)
 }
 assert.notEqual(rows[0][0].hash,rows[1][0].hash)
 console.log('Day and night, clock, rail, place, no duplicate upload and exact rewind passed')
}finally{await b.close()}
