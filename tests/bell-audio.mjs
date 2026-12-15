import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://127.0.0.1:5330/')+'tests/rig.html')
 const chunks=await p.evaluate(async()=>{
  const {ArenaAudio}=await import('/web/audio.ts')
  const out=[]
  for(const type of [2,9])for(const muted of [false,true]){
   const a=new OfflineAudioContext(1,86400,48000)
   const game=new ArenaAudio()
   game.a=a
   // Offline rendering starts suspended. Exercise the live event path.
   Object.defineProperty(a,'state',{get:()=> 'running'})
   const bus=a.createGain()
   bus.gain.value=muted?0:1
   game.channels.bell=bus
   bus.connect(a.destination)
   game.location={finish:()=>a.createBufferSource()}
   const s=new Float32Array(128)
   game.play({type,tick:1},{mode:0,g:[]},s)
   const buffer=await a.startRendering()
   const pcm=buffer.getChannelData(0)
   if(muted){
    if(!pcm.every(x=>x===0))throw Error('Bell mute leaked')
   }else out.push(Array.from(pcm))
  }
  return out
 })
 const data=Float32Array.from(chunks.flat())
 assert.equal(data.length,172800)
 for(const a of chunks)assert.ok(a.some(x=>Math.abs(x)>.025))
 assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.22))
 writeFileSync(process.env.OUT||'../bell.f32',Buffer.from(data.buffer))
}finally{await browser.close()}
