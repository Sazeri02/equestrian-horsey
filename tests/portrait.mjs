import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='../portrait-frames'
for(const folder of [dir,'../review','../footage'])mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html?graphics=gl')
 await p.waitForFunction(()=>!!window.portrait)
 const f=await p.evaluate(()=>window.frame('school',0,6,false))
 assert.equal(f.horseTriangles,80000)
 const draw=i=>p.evaluate(i=>window.portrait(i),i)
 const closed=await draw(55)
 const open=await draw(0)
 assert.deepEqual(open.blend,[0,0,0,0])
 assert.equal(closed.blend.length,4)
 assert.ok(closed.blend.every(v=>v>.97),'Incomplete lid closure '+closed.blend)
 const again=await draw(55)
 assert.deepEqual(closed.body,again.body)
 assert.deepEqual(closed.blend,again.blend)
 assert.notDeepEqual(open.body,closed.body)
 for(const [name,sample] of [['awake',open],['blink',closed]])writeFileSync('../review/'+name+'.jpg',Buffer.from(sample.data,'base64'))
 console.log(f.gpu,'WebGL 2',f.horseTriangles,'triangles. All four lids close and recur on seek.',closed.blend)
 const timeline=[]
 for(let i=0;i<96;i++){
  const {data,blend,body}=await draw(i)
  assert.ok(body.every(Number.isFinite))
  assert.ok(blend.every(v=>v>=0&&v<=1))
  timeline.push({frame:i,closure:blend[0],head:body})
  writeFileSync(dir+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  if(i%24===23)console.log(i+1,'frames')
 }
 assert.deepEqual(errors,[])
 writeFileSync('../review/portrait.json',JSON.stringify(timeline,null,2))
}finally{await b.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',dir+'/%04d.jpg','-frames:v','96','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','../footage/portrait.mp4'])
