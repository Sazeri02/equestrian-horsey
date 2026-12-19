import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
// A disposable origin serves only this build. First truncate a response,
// then corrupt an asset while keeping HTTP 200, then supply a healthy copy.
const manifest=JSON.parse(await readFile('dist/manifest.json','utf8'))
const files=new Set(manifest.map(e=>e.id).concat('manifest.json','sw.js'))
const types={js:'text/javascript',css:'text/css',json:'application/json',html:'text/html',wasm:'application/wasm',glb:'model/gltf-binary',woff2:'font/woff2'}
let fault='cut'
const server=createServer(async(req,res)=>{
 const id=new URL(req.url,'http://localhost/').pathname.slice(1)||'index.html'
 if(!files.has(id)){res.writeHead(404);res.end();return}
 const data=await readFile('dist/'+id)
 res.writeHead(200,{'Content-Type':types[id.split('.').at(-1)]||'text/plain','Content-Length':data.length,'Cache-Control':'no-store'})
 if(id==='rounds.json'&&fault==='cut'){res.write(data.subarray(0,64));res.destroy();return}
 if(id==='rounds.json'&&fault==='wrong')data[0]^=1
 res.end(data)
})
server.listen(0,'127.0.0.1');await once(server,'listening')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:960,height:600}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.locator('.home').waitFor({timeout:150000})
 await click('full')
 await p.waitForFunction(()=>!!document.fullscreenElement)
 await p.evaluate(()=>document.exitFullscreen())
 await p.waitForFunction(()=>!document.fullscreenElement)
 console.log('Entered fullscreen and exited')
 await click('settings');await click('tab3')
 for(const failure of ['cut','wrong','healthy']){
  fault=failure
  await click('offline')
  const good=fault==='healthy'
  // The game allows 90 seconds to install and 35 to verify the active
  // worker. Allow the application to report either outcome on slow hosts.
  await p.waitForFunction(g=>document.getElementById('pack')?.textContent.includes(g?'verified':'failed'),good,{timeout:132000})
  const stored=await p.evaluate(()=>caches.keys())
  assert.equal(stored.length,good?1:0)
  console.log(failure,'cached packs',stored.length,await p.locator('#pack').innerText())
 }
 await p.context().setOffline(true)
 await p.reload();await p.locator('.home').waitFor({timeout:150000})
 console.log('Restarted offline after two failed installations')
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
