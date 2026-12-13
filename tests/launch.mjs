import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>!!window.frame)
 mkdirSync('../review',{recursive:true})
 const report=[]
 for(const revision of [6,7]){
  let last
  for(const t of [2784,2785,2786,2787,2790,2796]){
   const f=await p.evaluate(([t,r])=>window.frame('c',t,9,false,r),[t,revision])
   assert.equal(f.revision,revision)
   await p.screenshot({path:'../review/night-'+revision+'-'+t+'.jpg',quality:95})
   if(t===2786){
    const dx=f.lh-last
    console.log('Night left hind local x step, revision',revision,dx)
    if(revision===6)assert.ok(dx>.19)
    else{
     // This hoof is already in swing. Test the change of velocity
     // against the two adjacent intervals instead of treating it as planted.
     const incoming=last-report.at(-2).lh
     assert.ok(Math.abs(dx-incoming)<.02,'Step changed abruptly at release')
     assert.ok(Math.abs(dx)<Math.abs(incoming),'Release exceeded incoming swing')
    }
   }
   if(t===2787&&revision===7){
    const outgoing=f.lh-last,atRelease=last-report.at(-2).lh
    assert.ok(Math.abs(outgoing-atRelease)<.02,'Second step changed abruptly')
   }
   last=f.lh
   report.push(f)
  }
 }
 writeFileSync('../review/night-steps.json',JSON.stringify(report,null,2))
 assert.deepEqual(errors,[])
}finally{await b.close()}
