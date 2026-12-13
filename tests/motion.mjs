import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir=process.env.FRAMES||'../frames'
const base=process.env.BASE||'http://localhost:5173/'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await b.newPage({viewport:{width:960,height:540}})
page.on('pageerror',err=>console.error(err))
mkdirSync(dir,{recursive:true})
mkdirSync('../footage',{recursive:true})
try{
 await page.goto(base+'tests/gallery.html')
 await page.waitForFunction(()=>!!window.frame)
 let n=0
 for (const name of ['school','contact']){
   for(let i=0;i<90;i++){
     const tick=1072+i*4
     const data=await page.evaluate(async([name,tick])=>{
       await window.frame(name,tick,3)
       return document.getElementById('arena').toDataURL('image/jpeg',.95).split(',')[1]
     },[name,tick])
     writeFileSync(dir+'/'+String(n++).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
     if(i%15===0)console.log(name,tick,n)
   }
 }
}finally{await b.close()}
// Ticks are 1/120 s. Playback at 15 fps shows both three-second sequences at half speed.
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','15','-i',dir+'/%04d.jpg','-frames:v','180','-vcodec','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','../footage/school.mp4'])
console.log('180 frames, Trackside camera, clean then contact, 0.5× playback')
