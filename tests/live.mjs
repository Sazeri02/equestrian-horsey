import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
// Wall-clock browser output. Preserve repeated frames and elapsed time even on
// a slow machine. No game state injection, scripted camera or input playback.
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const field=['water','bank','ditch','timber'].find(x=>process.argv.includes('--'+x))
const expert=field==='timber'&&process.argv.includes('--expert')
const stadium=process.argv.includes('--stadium')
const stand=process.argv.includes('--grandstand')
const side=stand||process.argv.includes('--trackside')
const file=stand?'live-grandstand':field==='timber'?'live-timber':side?'live-trackside':stadium?'live-stadium':field?'live-'+field:'live'
const size={width:960,height:540}
const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version
const shotName=id=>'../'+id+version.replace(/^0[.]/,'').replaceAll('.','')+'.png'
const ctx=await browser.newContext({viewport:size,recordVideo:{dir:'../live-recordings',size}})
try{
 const page=await ctx.newPage(),video=page.video(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const click=id=>page.locator('[data-act="'+id+'"]').first().click({force:true})
 // Mirror the real output bus to a recorder in this test page only. No
 // microphone permission, synthetic sound replacement or game clock edits.
 await page.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(destination,...args){
   const result=connect.call(this,destination,...args)
   if(destination===this.context.destination&&!window.saveMix){
    const stream=this.context.createMediaStreamDestination()
    connect.call(this,stream)
    const rec=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'})
    const chunks=[]
    rec.ondataavailable=e=>chunks.push(e.data)
    rec.start(250)
    window.saveMix=()=>new Promise(resolve=>{
     rec.onstop=()=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.readAsDataURL(new Blob(chunks,{type:rec.mimeType}))
     }
     rec.stop()
    })
   }
   return result
  }
 })
 await page.goto(process.env.BASE||'http://localhost:4173/')
 await page.waitForSelector('.home')
 await page.evaluate(()=>document.fonts.ready)
 if(field){
  await click('train');await click('field');await click(field==='timber'?'region5':field==='ditch'?'region1':'region3')
  await click(field==='timber'?'single19':field==='ditch'?'single3':field==='bank'?'single9':'single10')
 }else{await click('ride');if(stadium)await click('quick0')}
 await click(expert?'help2':'help0')
 const start=Date.now()
 await click(stadium?'warm':'start');await page.waitForSelector('#hud')
 const canvas=await page.evaluate(()=>{
  const c=document.getElementById('arena')
  return [c.width,c.height]
 })
 await page.evaluate(()=>{
  let then=0
  window.intervals=[]
  function sample(t){
   if(then)window.intervals.push(t-then)
   then=t
   if(document.getElementById('hud'))requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
 })
 if(side){
  await page.waitForFunction(()=>!document.getElementById('preparing'))
  for(let i=0;i<(stand?6:3);i++)await page.keyboard.press('c')
 }
 for(let i=0;i<(field?4:3);i++){
  await page.keyboard.press('w')
  if(stadium&&i===0){
   await page.waitForFunction(()=>!document.getElementById('preparing'))
   await page.waitForTimeout(1600)
   await page.screenshot({path:shotName('walk')})
  }
 }
 if(side){
  await page.waitForFunction(()=>document.getElementById('clock')?.textContent.startsWith('0:02'))
  await page.screenshot({path:shotName(field==='timber'?'timber':'side')})
 }
 if(expert){
  // At 9.5 m/s the first 39 m of the timed 46 m approach take 4.1 s.
  await page.waitForFunction(()=>Number(document.getElementById('clock')?.textContent.split(':')[1])>=3.94)
  console.log('Expert effort request from keyboard at',await page.locator('#clock').innerText())
  await page.keyboard.press('Space')
 }
 if(stadium){
  await page.keyboard.press('x')
  for(const [id,seconds] of [['approach',3],['bend',14],['return',27]]){
   await page.waitForFunction(n=>{const t=document.getElementById('clock')?.textContent||'';return Number(t.split(':')[1])>=n},seconds,{timeout:60000})
   await page.screenshot({path:shotName(id)})
  }
 }
 await page.locator(field?'[data-act="practicebrief"]':'[data-act="last"]').waitFor({timeout:60000})
 const timeToSheet=Date.now()-start
 const sheet=await page.locator('main').innerText()
 if(stadium){console.log('Schooling sheet',sheet.slice(0,260));await page.screenshot({path:shotName('sheet')})}
 if(field==='timber'){
  assert.match(sheet,/FENCE 20/i)
  if(expert)assert.match(sheet,/Expert/i)
  console.log('Field school',sheet.slice(0,225))
  await page.screenshot({path:shotName('timber-sheet')})
 }
 assert.match(sheet,/CLEAR ROUND/)
 await page.waitForTimeout(1100)
 const data=await page.evaluate(()=>window.intervals)
 const sorted=[...data].sort((a,b)=>a-b)
 const result={browser:browser.version(),size,canvas,timeToSheet,samples:data.length,intervals:[.5,.95,.99,1].map(q=>Math.round(10*sorted[Math.ceil(q*data.length)-1])/10)}
 console.log(JSON.stringify(result))
 assert.ok(data.length>2)
 assert.deepEqual(errors,[])
 mkdirSync('../review',{recursive:true});mkdirSync('../footage',{recursive:true})
 writeFileSync('../review/'+file+'.json',JSON.stringify({...result,data},null,2))
 const audio=await page.evaluate(()=>window.saveMix())
 const mix='../live-recordings/'+file+'-audio.webm'
 writeFileSync(mix,Buffer.from(audio,'base64'))
 await ctx.close()
 const filename=await video.path()
 const duration=file=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}).trim()
 // Browser MediaRecorder WebM may omit duration. Decode the mix once.
 const wav='../live-recordings/'+file+'-audio.wav'
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',mix,'-ar','48000',wav])
 const samples=execFileSync('ffmpeg',['-loglevel','error','-i',wav,'-f','s16le','-ac','1','-ar','8000','-'],{maxBuffer:8e6})
 let sq=0,peak=0
 for(let i=0;i<samples.length;i+=2){
   const v=samples.readInt16LE(i)/32768
   peak=Math.max(peak,Math.abs(v));sq+=v*v
 }
 assert.ok(peak>.01,'No usable signal on game output')
 const rms=Math.sqrt(sq*2/samples.length)
 const offset=Math.max(0,duration(filename)-duration(wav))
 console.log('Video s',duration(filename),'game audio s',duration(wav),'estimated start offset s',offset,'mono peak',peak.toFixed(4),'RMS',rms.toFixed(4))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',filename,'-itsoffset',offset.toFixed(3),'-i',wav,'-map','0:v','-map','1:a','-c:a','aac','-b:a','144k','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','../footage/'+file+'.mp4'])
 console.log('Wall-clock capture saved. Timing includes capture overhead and startup.')
}finally{await ctx.close();await browser.close()}
