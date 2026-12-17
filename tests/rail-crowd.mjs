import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/spectators.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'spectators.html')
 const data=await page.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const r=await (await fetch('/tests/traces/contact.json')).json()
  r.c=schooling
  const run=new Run(wasm,schooling,0,r.help,0,0,r)
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const data=[]
  for(const low of [true,false]){
   view.prepare(schooling,0,low)
   const groups=view.scene.children.filter(o=>o.name==='Tier front')
   const cloth=view.scene.getObjectByName('Tied perimeter panels'),flags=view.scene.getObjectByName('Crest flags'),railFlags=view.scene.getObjectByName('Rail flags')
   const hash=arrays=>{
    let value=2166136261
    for(const a of arrays)for(const n of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))value=Math.imul(value^n,16777619)
    return value>>>0
   }
   const compare=t=>{
    run.seek(t)
    const s=run.s
    view.land.update(s)
    const coords=m=>m.geometry.attributes.position.array
    return {tick:t,penalty:s[27],rail:s[66],drape:hash([coords(railFlags)]),flags:hash([coords(flags)]),cloth:hash([coords(cloth)]),
     blocks:groups.map(o=>hash([coords(o)])),actor:hash([s])}
   }
   const serie=[1270,1290,1310,1330,1350,1390,1430,1470,1570,1700,1350,1310,1270].map(compare)
   const stats=serie.map(d=>({...d,changed:d.blocks.filter((v,i)=>v!==serie[0].blocks[i]).length}))
   const out={low,panels:cloth.userData.pieces,flags:flags.userData.pieces,stats}
   data.push(out)
   if(low)continue
   // A fixed witness camera looking along the closest section. No state changes.
   const lens=new PerspectiveCamera(18,16/9,.04,1000)
   lens.position.set(-31,2.12,-6);lens.lookAt(-50,2.93,-3)
   view.actor.root.visible=false
   for(const t of [1270,1341]){
    compare(t)
    view.r.render(view.scene,lens)
    out['shot'+t]=canvas.toDataURL('image/jpeg',.965).split(',')[1]
   }
  }
  return data
 })
 const folder='../review/stadium-'+(process.env.VERSION||'913')
 mkdirSync(folder,{recursive:true})
 for(const {low,panels,flags,stats} of data){
  console.log({low,panels,flags},stats.map(s=>[s.tick,s.changed]))
  assert.ok(panels>=46&&flags>30)
  assert.equal(stats[0].rail,0)
  assert.equal(stats[1].rail,1271)
  assert.equal(stats[1].penalty,0)
  assert.equal(stats[2].penalty,4)
  assert.ok(stats[3].changed>0)
  assert.ok(stats[5].changed>stats[3].changed)
  assert.equal(stats[9].changed,0)
  assert.deepEqual(stats[10],stats[4])
  assert.deepEqual(stats[11],stats[2])
  assert.deepEqual(stats[12],stats[0])
  assert.notEqual(stats[0].flags,stats[3].flags)
  assert.notEqual(stats[0].drape,stats[3].drape)
  assert.notEqual(stats[0].cloth,stats[3].cloth)
 }
 for(const t of [1270,1341]){
  writeFileSync(folder+'/reaction-'+t+'.jpg',Buffer.from(data[1]['shot'+t],'base64'))
  delete data[1]['shot'+t]
 }
 assert.equal(errors.length,0)
 assert.deepEqual(data[0].stats.map(s=>s.actor),data[1].stats.map(s=>s.actor))
 writeFileSync(folder+'/reaction.json',JSON.stringify(data,null,2))
 console.log('Rail release, delayed crowd response, return to rest, wind, replay restoration and identical state across both detail levels passed.')
}finally{await browser.close()}
