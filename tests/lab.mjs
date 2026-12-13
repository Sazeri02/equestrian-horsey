import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:620}})
p.on('pageerror',e=>console.error(e.message))
const dir='../contact-frames'
mkdirSync(dir,{recursive:true});mkdirSync('../review',{recursive:true});mkdirSync('../footage',{recursive:true})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/lab.html')
 await p.waitForFunction(()=>!!window.study)
 let n=0,max=0,drift=0,leather=0
 const draw=async(tick,cam=0,debug=true)=>p.evaluate(([t,c,d])=>{
  const result=window.study(t,c,d)
  return [result,document.querySelector('#review').toDataURL('image/jpeg',.95).split(',')[1]]
 },[tick,cam,debug])
 for(const [tick,name] of [[139,'transition'],[673,'apex-lab'],[719,'impact'],[1596,'push']]){
  const [first,jpeg]=await draw(tick)
  writeFileSync('../review/'+name+'.jpg',Buffer.from(jpeg,'base64'))
  await draw(2090,1)
  const [second]=await draw(tick)
  assert.deepEqual(first,second,'Pose changed on seek at '+tick)
 }
 console.log('Exact rein, tail, hand, seat and joint samples on repeated seeks')
 for(const [cam,origin,count,markers] of [[0,30,48,true],[0,565,53,true],[1,565,53,false],[2,565,53,false]]){
  for(let i=0;i<count;i++){
   const [s,image]=await draw(origin+i*5,cam,markers)
   leather=Math.max(leather,...s.straps.flatMap(a=>a.slice(0,2)))
   max=Math.max(max,s.error);drift=Math.max(drift,s.drift)
   writeFileSync(dir+'/'+String(n++).padStart(4,'0')+'.jpg',Buffer.from(image,'base64'))
  }
  console.log('Frames',n,'largest error m',max,'maximum anchor drift m',drift)
 }
 console.log('Maximum rein attachment error m',leather)
 assert.ok(max<.0001&&drift<.02&&leather<.001)
}finally{await b.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',dir+'/%04d.jpg','-filter_complex','[0:v]split[fast][slow];[fast]setpts=PTS-STARTPTS[a];[slow]setpts=4*(PTS-STARTPTS)[b];[a][b]concat=n=2:v=1:a=0,fps=24[v]','-map','[v]','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','../footage/contacts.mp4'])
