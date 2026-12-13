import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const output='../water-study'
for(const folder of [output,'../footage','../review'])mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:800,height:450}})
const errors=[]
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>typeof window.frame==='function')
 const report=[]
 for(let i=0;i<72;i++){
  const t=21240+i*5
  const f=await p.evaluate(t=>window.frame('xc',t,3,false),t)
  assert.equal(f.status,0);assert.equal(f.horseTriangles,80000)
  report.push(f)
  await p.screenshot({path:output+'/'+String(i).padStart(4,'0')+'.jpg',quality:96})
  if(i%12===11)console.log(i+1,'frames, tick',f.tick)
 }
 assert.deepEqual(errors,[])
 writeFileSync('../review/water-study.json',JSON.stringify(report,null,2))
}finally{await b.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',output+'/%04d.jpg','-frames:v','72','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../footage/water.mp4'])
