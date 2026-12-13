import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const base=process.env.BASE||'http://localhost:5173/',before=process.argv.includes('--before')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const prefix=before?'grove-092-':'grove-current-'
const views=[['approach',21190,0],['splash',21488,3],['meadow',28480,2],['fork',49286,1],['second',52880,0],['shallows',53144,3],['olives',60840,5],['compact-bank',21488,3,true]]
const log={}
mkdirSync('../review',{recursive:true})
try{
 await page.goto(base+'tests/gallery.html')
 await page.waitForFunction(()=>typeof window.frame==='function')
 for(const [name,tick,cam,low=false] of [...views,...views.slice(1,2),views[5]]){
  const data=await page.evaluate(v=>window.frame('xc',...v),[tick,cam,low])
  assert.equal(data.status,0)
  assert.equal(data.revision,7)
  const bytes=await page.screenshot({type:'jpeg',quality:95})
  const hash=createHash('sha256').update(bytes).digest('hex')
  if(log[name]){
   assert.equal(hash,log[name].hash,'The image changed after returning to '+name)
   console.log('Revisited',name,'after seeking and switching detail, image bytes matched')
  }else{
   writeFileSync('../review/'+prefix+name+'.jpg',bytes)
   log[name]={...data,cam,hash}
   console.log(name,tick,cam,data.triangles,data.calls)
  }
 }
 assert.deepEqual(errors,[])
 writeFileSync('../review/'+prefix+'study.json',JSON.stringify(log,null,2))
}finally{await browser.close()}
