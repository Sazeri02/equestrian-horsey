import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:600}})
 p.setDefaultTimeout(20000)
 let notes=[]
 p.on('pageerror',e=>{notes.push(e.message);console.log('ERROR',e.message)})
 p.on('console',m=>{if(m.type()!=='debug'&&notes.length<10){console.log(m.type(),m.text().slice(0,500));if(m.type()==='error')notes.push(m.text())}})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'?graphics=gpu')
 await p.locator('.home').waitFor()
 console.log('GPU',await p.locator('#arena').evaluate(c=>!!c.getContext('webgpu')))
 await p.screenshot({path:'../gpu.png'})
 await p.locator('[data-act="ride"]').click({force:true})
 await p.locator('[data-act="start"]').click({force:true})
 await p.locator('.hud').waitFor();await p.waitForTimeout(1200);await p.screenshot({path:'../gpu-ride.png'})
 console.log('Errors',notes.length)
}finally{await b.close()}
