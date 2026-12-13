import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await browser.newPage({viewport:{width:960,height:540}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
const tag=process.env.VERSION||'current'
const shots=[['halt','school',0,15],['face','school',673,15],['side','school',675,14],['compress','school',625,14],['elbow','school',682,17],['iron','school',716,16],['back','school',723,18],['court','test',4150,14],['country','xc',21360,18],['vest','xc',21488,14],['night','c',2801,14],['compact','school',675,14,true]]
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>typeof window.frame==='function')
 const out={}
 mkdirSync('../review',{recursive:true})
 for(const [name,id,tick,cam,compact=false] of [shots[7],shots[2],shots[6],shots[9],shots[0]]){
  const info=await p.evaluate(args=>window.frame(...args),[id,tick,cam,compact])
  assert.equal(info.horseTriangles,compact?18000:80000)
  await p.screenshot({path:'../fitting/athlete-'+tag+'-'+name+'.jpg',quality:96})
  out[name]={id,tick,cam,compact,info}
  console.log(name,id,tick,info.calls,info.triangles)
 }
 writeFileSync('../fitting/athlete-'+tag+'.json',JSON.stringify(out,null,2))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
