// Run from the repository root against the current Vite server.
// Transform every lock endpoint to course coordinates, including the
// pitch, roll and elevation of the horse on cross-country terrain.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const revision=process.argv.includes("--current")?15:8
 const results=await p.evaluate(async revision=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {schooling,xc,ring,dressage,terrain}=await import('/content/courses.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rows=[],input=new Float32Array(9)
  for(const low of [false,true]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,c,start,end] of [['school',schooling,0,840],['contact',schooling,1215,1350],['c',ring[2],2730,2940],['xc',xc,20500,22300],['test',dressage('test','Schooling test'),0,4220]]){
    const data=await (await fetch('/tests/traces/'+id+'.json')).json();data.c=c;data.version=revision
    const run=new Run(wasm,c,0,data.help,0,0,data),actor=pair(model.scene,0,c.mode,low,c),s=run.s
    const row={id,revision,low,min:Infinity,count:0}
    run.seek(start)
    for(let t=start;t<=end;t++){
     if(s[0]!==t)throw Error('Short trace '+id)
     actor.pose(s,t/120,0,run.landingAt())
     actor.tail.mesh.updateWorldMatrix(true,false)
     const world=actor.tail.mesh.matrixWorld
     for(const [lock,tip] of actor.tail.ends.entries()){
      const q=tip.clone().applyMatrix4(world)
      const gap=q.y-(c===xc?terrain(q.x,-q.z):0)
      if(!Number.isFinite(gap))throw Error('Invalid gap '+id+' '+t)
      row.count++
      if(gap<row.min)Object.assign(row,{min:gap,lock,t})
     }
     if(t<end)run.step(input)
    }
    rows.push(row)
   }
  }
  return rows
 },revision)
 console.log(JSON.stringify(results,null,2))
 for(const row of results)assert.ok(row.min>=0,'Below ground '+row.id+' tick '+row.t+' lock '+row.lock)
}finally{await browser.close()}
