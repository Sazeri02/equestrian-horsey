// Replay the same stretch with and without the space bus. Compare
// the dry ground track separately from the event-driven audience.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 p.on('console',m=>{if(m.text().startsWith('event'))console.log(m.text())})
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.evaluate(()=>history.replaceState(null,'','/'))
 const clips=await p.evaluate(async()=>{
  const {ArenaAudio}=await import('/web/audio.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts'),{empty}=await import('/web/sim.ts')
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const clips=[]
  for(const mode of ['all','feet','audience','hoof','scuff','tack']){
   const a=new OfflineAudioContext(1,120000,48000),game=new ArenaAudio()
   const r=new Run(wasm,schooling,0,data.help,0,0,data),s=r.s
   game.a=a
   await game.loadField()
   Object.defineProperty(a,'state',{get:()=> 'running'})
   Object.defineProperty(a,'currentTime',{get:()=>Math.max(0,(s[0]-600)/120)})
   game.send=a.createGain()
   const strike=game.strike.bind(game)
   game.strike=(a,h,b,t,d)=>{
    if(mode==='all')console.log('event',h.tick,h.limb,h.kind,h.level,h.sample)
    const layer=h.kind==='grass'?'hoof':h.kind==='scuff'?'scuff':'tack'
    if(['all','feet','audience',layer].includes(mode))strike(a,h,b,t,d)
   }
   let state=262
   Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
   game.noise=a.createBuffer(1,48000,48000)
   const noise=game.noise.getChannelData(0)
   for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
   for(const k of ['horse','ground','space','bell','cue']){
    const bus=game.channels[k]=a.createGain()
    bus.gain.value=mode==='all'||(mode==='audience')===(k==='space')?1:0
    bus.connect(a.destination)
   }
   r.seek(600)
   while(s[0]<900&&!r.finished){
    r.step(empty(),e=>game.play(e,schooling,s))
    game.impacts.step(schooling,s)
    game.flush(s[0],schooling)
   }
   clips.push(Array.from((await a.startRendering()).getChannelData(0)))
  }
  return clips
 })
 const [all,feet,space]=clips
 assert(all.some(v=>Math.abs(v)>.01))
 if(!process.argv.includes("--baseline"))assert.ok(space.every(x=>x===0),"Spurious audience burst on landing")
 assert(all.every((v,i)=>Math.abs(v-feet[i]-space[i])<.00001))
 const rms=v=>Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length)
 console.log('Overall, foot and audience RMS',clips.map(rms))
 writeFileSync(process.env.OUT||'../landing.f32',Buffer.from(Float32Array.from(clips.flat()).buffer))
}finally{await b.close()}
