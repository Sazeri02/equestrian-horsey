import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:620}})
p.on('pageerror',e=>console.error(e.message))
const dir=process.env.FRAMES||'../review'
mkdirSync(dir,{recursive:true})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/lab.html')
 await p.waitForFunction(()=>!!window.study)
 for(const tick of [580,610,625,635,645,655,675,685,700,715,725,750]){
  const jpeg=await p.evaluate(t=>{
   window.study(t,0,false)
   return document.getElementById('review').toDataURL('image/jpeg',.95).split(',')[1]
  },tick)
  writeFileSync(dir+'/stride-'+tick+'.jpg',Buffer.from(jpeg,'base64'))
 }
}finally{await b.close()}
