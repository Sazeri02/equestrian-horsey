import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await b.newPage({viewport:{width:680,height:384}})
const errors=[]
page.on('pageerror',e=>{errors.push(e);console.log(e.message)})
const prefix=process.argv.includes('--baseline')?'baseline':'performance'
try {
 await page.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await page.waitForFunction(()=>!!window.frame)
 const p=await page.evaluate(()=>window.perf(true))
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/'+prefix+'.json',JSON.stringify(p,null,2))
 const sorted=p.times.filter((_,i)=>i%13!==0).sort((a,b)=>a-b)
 console.log(prefix,'WebGL 2, 680 x 384, nearest-rank p50 p95 p99 ms',...[.5,.95,.99].map(x=>sorted[Math.ceil(x*sorted.length)-1].toFixed(1)))
 console.log(p.data.map(x=>[x.calls,x.triangles,x.programs,x.geometries,x.textures]))
 if(!process.argv.includes('--baseline')){
   const stats=[]
   for(const i of [0,1,2,3])for(const [id,tick] of [['school',665],['test',4150],['c',2732],['xc',21388]]){
    const data=await page.evaluate(([id,tick])=>window.frame(id,tick,0,true),[id,tick])
    stats.push([id,data.geometries,data.textures,data.programs])
    if(i===1)await page.screenshot({path:'../review/low-'+id+'.jpg',quality:92})
    console.log(i,...stats.at(-1))
   }
   for(let j=0;j<4;j++)for(let k=1;k<4;k++)assert.ok(stats[12+j][k]<=stats[4+j][k]+1,'Renderer resource count increased: '+stats[12+j])
   console.log('Resource counts settled over four passes')
 }
 assert.equal(errors.length,0)
}finally{await b.close()}
