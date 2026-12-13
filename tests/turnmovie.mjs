import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='../turn-motion'
for(const f of [dir,'../review','../footage'])mkdirSync(f,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const frames=[]
try{
 const p=await b.newPage({viewport:{width:768,height:432}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/balance.html')
 await p.waitForFunction(()=>!!window.still)
 for(const [hill,left,angle] of [[false,false,0],[true,true,1]]){
  for(let i=0;i<72;i++){
   const tick=135+i*5
   const [r,image]=await p.evaluate(args=>{
    const r=window.still(...args)
    return [r,document.querySelector('#arena').toDataURL('image/jpeg',.96).split(',')[1]]
   },[hill,left,tick,angle])
   if(tick>275){
    assert.equal(r.lead,left?-1:1)
    assert.ok(r.bank*r.lead>4)
   }
   writeFileSync(dir+'/'+String(frames.length).padStart(4,'0')+'.jpg',Buffer.from(image,'base64'))
   frames.push({hill,left,angle,...r})
   if(frames.length%24===0)console.log(frames.length,'frames',r)
  }
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
writeFileSync('../review/turn-motion.json',JSON.stringify(frames,null,2))
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',dir+'/%04d.jpg','-frames:v','144','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','../footage/turns.mp4'])
