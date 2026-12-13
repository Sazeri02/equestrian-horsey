// Test the built service worker in a disposable origin. Both update fixtures
// retain the production logic. Only the version and the expected digest for
// a single playback asset differ. The final install is the exact build.
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const manifest=JSON.parse(await readFile('dist/manifest.json','utf8'))
const files=new Set(manifest.map(f=>f.id).concat('manifest.json','sw.js'))
const rounds=manifest.find(f=>f.id==='rounds.json')
const oldData=Buffer.from('{"test":"stored playback asset"}')
const digest=b=>createHash('sha256').update(b).digest('hex')
const worker=await readFile('dist/sw.js','utf8')
const current=worker.match(/const version='([a-f0-9]+)'/)[1]
let stage='old'
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost/').pathname
 res.setHeader('Cache-Control','no-store')
 if(path==='/'||path==='/game/probe.html'){
  res.setHeader('Content-Type','text/html')
  res.end('<!doctype html><link rel="icon" href="data:,"><title>Offline fixture</title>')
  return
 }
 const name=path.slice('/game/'.length)
 if(!path.startsWith('/game/')||!files.has(name)){res.writeHead(404);res.end();return}
 const type={html:'text/html',json:'application/json',js:'text/javascript',wasm:'application/wasm',glb:'model/gltf-binary',css:'text/css'}[name.split('.').pop()]
 res.setHeader('Content-Type',type||'application/octet-stream')
 if(name==='sw.js'){
  if(stage==='old')res.end(worker.replace(current,'previous').replace(rounds.sha256,digest(oldData)))
  else if(stage==='broken')res.end(worker.replace(current,'interrupted'))
  else res.end(worker)
 }else if(name==='rounds.json'&&stage!=='actual')res.end(oldData)
 else res.end(await readFile('dist/'+name))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const ctx=await b.newContext(),observer=await ctx.newPage(),p=await ctx.newPage()
 await observer.goto(url)
 await p.goto(url+'/game/probe.html')
 await p.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready})
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 const probe=page=>page.evaluate(async()=>await (await fetch('./rounds.json')).text())
 const keys=()=>observer.evaluate(()=>caches.keys())
 assert.equal(await probe(p),oldData.toString())
 const update=()=>p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.getRegistration()
  const found=new Promise(resolve=>reg.addEventListener('updatefound',()=>{
   const next=reg.installing
   const done=()=>{if(next.state==='redundant'||next.state==='installed')resolve(next.state)}
   done();next.addEventListener('statechange',done)
  },{once:true}))
  await reg.update()
  return Promise.race([found,new Promise((_,reject)=>setTimeout(()=>reject(Error('No update transition')),12000))])
 })
 stage='broken'
 assert.equal(await update(),'redundant')
 assert.equal((await keys()).length,1)
 assert.equal(await probe(p),oldData.toString())
 console.log('Digest mismatch discarded the candidate and kept the original client and cache')
 stage='actual'
 assert.equal(await update(),'installed')
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting)
 assert.equal((await keys()).length,2)
 assert.equal(await probe(p),oldData.toString())
 console.log('New build installed and waiting. Existing session still receives the earlier playback asset')
 await p.close()
 await observer.waitForFunction(async v=>{
  const ids=await caches.keys()
  return ids.length===1&&ids[0].endsWith(v)
 },current)
 const next=await ctx.newPage()
 await ctx.setOffline(true)
 await next.goto(url+'/game/index.html',{waitUntil:'domcontentloaded'})
 assert.equal(digest(await probe(next)),rounds.sha256)
 assert.equal((await keys()).length,1)
 console.log('Offline restart after closing the previous session served the production asset',current)
}finally{await b.close();server.close()}
