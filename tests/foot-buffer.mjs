import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/traces/intro.json')
 const result=await page.evaluate(async()=>{
  const {ArenaAudio}=await import('/web/audio.ts')
  const a=new OfflineAudioContext(2,24000,24000)
  const mixer=new ArenaAudio()
  const old=mixer.buffer(a,{kind:'grass',limb:1,sample:0})
  await mixer.loadField('/sound/stride.wav')
  const seen=new Set()
  let bytes=0
  for(const kind of ['grass','sand','earth'])for(const light of [false,true])for(let sample=0;sample<16;sample++){
   const foot=limb=>mixer.buffer(a,{kind,sample,light,limb})
   const first=foot(3),other=foot(0)
   if(first!==foot(1)||other!==foot(2)||first===other||first===old||other===old)throw Error('Hoof buffer alias')
   for(const b of [first,other]){
    bytes+=b.length*4
    seen.add(b)
   }
  }
  return {count:seen.size,bytes}
 })
 console.log(result)
 assert.equal(result.count,192)
}finally{await browser.close()}
