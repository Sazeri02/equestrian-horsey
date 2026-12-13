import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const film=process.argv.includes('--film')
const folder='../review/country-'+(process.env.VERSION||'current')
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await b.newPage({viewport:film?{width:864,height:486}:{width:1120,height:630}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.route('**/field-study.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'field-study.html')
 await page.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts'),{gameView}=await import('/web/scene.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {xc,terrain}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/xc.json')).json();data.c=xc
  const run=new Run(wasm,xc,0,data.help,0,0,data),view=await gameView(canvas)
  const lens=new PerspectiveCamera(36,16/9,.03,1600)
  let last=-1
  window.take=([num,delay,cam,low=false])=>{
   const i=xc.g.findIndex(g=>g.num===num),g=xc.g[i],s=run.s
   const t=data.events.find(e=>e.type===12&&e.index===i).tick+delay
   if(last!==cam||s[0]>t||t-s[0]>30){
    view.prepare(xc,0,low);view.reset()
    run.seek(t-90)
    if(cam===3)view.rotate(-.095,0)
    last=cam
   }
   while(s[0]<t&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   if(cam>=0)view.draw(s,1/24,t/120,cam,false,6.1,47,0,0,run.landingAt())
   else{
    view.actor.pose(s,t/120,0,run.landingAt());view.land.update(s)
    const set=(vec,x,y,z)=>vec.set(g.p[0]+g.d[1]*x-g.d[0]*z,terrain(...g.p)+y,-g.p[1]+g.d[0]*x+g.d[1]*z)
    const target=lens.position.clone(),ditch=g.k===6
    const d=cam===-2?-1:1
    set(lens.position,3.05,ditch?2.32:1.64,d*5.45)
    set(target,num===5?.61:.14,ditch?.18:.74,-g.l*.5)
    lens.lookAt(target)
    view.r.render(view.scene,lens)
   }
   return {jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1],tick:s[0],expected:t,cam,num,low,status:s[29],backend:view.backend,calls:view.r.info.render.calls,triangles:view.r.info.render.triangles}
  }
 })
 let report=[]
 const samples=film?Array.from({length:144},(_,i)=>[i<72?10:4,(i%72)*5-280,i<72?0:1,String(i).padStart(4,'0')]):
 [[1,-160,-1,'brush'],[2,-160,-1,'timber'],[4,-190,-1,'ditch'],[5,-154,-1,'narrow'],[10,-145,-1,'bank'],[10,-8,3,'landing'],[11,-150,-1,'water'],[10,-92,0,'follow'],[4,-76,1,'line'],[13,-138,-1,'compact',true]]
 for(const [num,delay,cam,name,low=false] of samples){
  const {jpg,...data}=await page.evaluate(a=>window.take(a),[num,delay,cam,low])
  assert.equal(data.tick,data.expected);assert.equal(data.status,0)
  writeFileSync(folder+'/'+name+'.jpg',Buffer.from(jpg,'base64'))
  report.push({name,...data})
  if(!film||report.length%12===0)console.log(name,data.tick,data.calls,data.triangles)
 }
 assert.deepEqual(errors,[])
 writeFileSync(folder+(film?'/movie.json':'/photos.json'),JSON.stringify(report,null,2))
}finally{await b.close()}
if(film)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',folder+'/%04d.jpg','-frames:v','144','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',folder+'/country.mp4'])
