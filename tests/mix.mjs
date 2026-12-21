import {chromium} from 'playwright'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.env.MIX||'../mix'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/traces/intro.json')
 const summaries=[]
 const surfaces=process.argv.includes('--surfaces'),seconds=surfaces?11:6
 const tracks=process.argv.includes('--contact')?[['contact',912]]:surfaces?[['grass',100],['sand',100]]:
  process.argv.includes('--gaits')?['walk','trot','canter','gallop'].map(id=>[id,140]):
  [['contact',912],['school',912],['test',415],['xc',21100]]
 for(const [id,first] of tracks){
  const path=folder+'/'+id
  const {hits}=JSON.parse(readFileSync(path+'.json'))
  const list=hits.filter(h=>h.tick>=first&&h.tick<first+seconds*120)
  const out=await p.evaluate(async({first,list,seconds})=>{
   const {ArenaAudio}=await import('/web/audio.ts')
   const model=new ArenaAudio(),a=new OfflineAudioContext(2,24000*seconds,24000)
   await model.loadField('/sound/stride.wav')
   for(const h of list)model.strike(a,h,model.buffer(a,h),(h.tick-first)/120,a.destination)
   const mix=await a.startRendering(),l=mix.getChannelData(0),r=mix.getChannelData(1)
   const pcm=new Int16Array(l.length*2),bins=[]
   let peak=0,energy=0,mono=0
   for(let i=0;i<l.length;i++){
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
    energy+=.5*(l[i]**2+r[i]**2)
    mono+=((l[i]+r[i])*.5)**2
    pcm[2*i]=Math.round(32767*l[i]);pcm[2*i+1]=Math.round(32767*r[i])
    const j=Math.floor(i/600)
    bins[j]=Math.max(bins[j]||0,Math.abs(l[i]),Math.abs(r[i]))
   }
   let chunk='',arr=new Uint8Array(pcm.buffer)
   for(let i=0;i<arr.length;i+=8192)chunk+=String.fromCharCode(...arr.subarray(i,i+8192))
   return {peak,rms:Math.sqrt(energy/l.length),mono:Math.sqrt(mono/l.length),bins:bins.map(x=>Math.round(100*x)),pcm:btoa(chunk)}
  },{first,list,seconds})
  assert.ok(out.peak<.95&&out.rms>.004&&out.mono>.92*out.rms)
  const data=Buffer.from(out.pcm,'base64'),header=Buffer.alloc(44)
  header.write('RIFF');header.writeUInt32LE(36+data.length,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
  header.writeUInt32LE(24000,24);header.writeUInt32LE(96000,28);header.writeUInt16LE(4,32)
  header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(data.length,40)
  writeFileSync(path+'.wav',Buffer.concat([header,data]))
  const {pcm,...report}=out
  console.log(id,'peak',report.peak,'RMS',report.rms,'mono',report.mono)
  summaries.push({id,first,...report,hits:list})
 }
 writeFileSync(folder+'/listen.json',JSON.stringify(summaries))
}finally{await b.close()}
