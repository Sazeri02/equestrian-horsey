import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:680,height:384}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/gallery.html')
 await page.waitForFunction(()=>!!window.frame)
 const last=new Map()
 for(const low of [false,true,false,true]){
  const {png,textures,programs,triangles}=await page.evaluate(async low=>{
   const info=await window.frame('school',716,3,low,15)
   return {...info,png:document.getElementById('arena').toDataURL().split(',')[1]}
  },low)
  const sha=createHash('sha256').update(Buffer.from(png,'base64')).digest('hex')
  console.log({low,textures,programs,triangles,sha})
  if(last.has(low))assert.equal(last.get(low),sha)
  last.set(low,sha)
 }
 assert.equal(last.size,2)
 assert.notEqual(last.get(true),last.get(false))
 assert.deepEqual(errors,[])
 console.log('Both detail modes restored byte-identical PNGs across switches')
}finally{await browser.close()}
