// Run against the Vite development server. Inspect the same jump at all ten sites and the Athens night vertical.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../wing-shots'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[],records=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics=gl')
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,stops}=await import('/content/circuit.ts'),T=await import('/node_modules/three/build/three.module.js')
  const {schooling,ring}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rounds=await (await fetch('/rounds.json')).json()
  const night=await (await fetch('/tests/traces/c.json')).json()
  let c,run
  window.prepare=(site,evening=false)=>{
   c=evening?ring[2]:visit(schooling,site,0,stops[site].sand)
   const data=structuredClone(evening?night:rounds[0])
   data.c=c;data.version=evening?15:14
   run=new Run(wasm,c,0,data.help,0,0,data)
   view.prepare(c,0,!rich,rich)
  }
  window.frame=(num,tick,side)=>{
   const g=c.g.find(g=>g.num===num)
   const [a,b]=g.d,[x,v]=g.p
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,side===3?0:3,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   if(side!==3){
    const lens=new T.PerspectiveCamera(side===1?29:27,16/9,.05,1800)
    const point=(u,y,z)=>new T.Vector3(x+u*b-z*a,y,-v+u*a+z*b)
    lens.position.copy(side===1?point(6.09,1.48,7.61):side===2?point(-3.5,1.53,-9.96):point(-2.8,1.32,10.35))
    lens.lookAt(point(0,side===1?1.61:1.06,-.23))
    view.land.relay?.update(view.r,view.actor.root,view.actor.rider,s[0],s[17],lens)
    view.r.render(view.scene,lens)
   }
   let hash=2166136261
   for(const n of new Uint8Array(s.buffer,s.byteOffset,s.byteLength))hash=Math.imul(hash^n,16777619)
   const jpg=canvas.toDataURL('image/jpeg',.96).split(',')[1]
   return {num,tick,side,style:g.style,hash:hash>>>0,pose:s[15],bones:view.actor.horse.skeleton.bones.length,jpg}
  }
 },rich)
 const prep=(site,evening=false)=>p.evaluate(args=>window.prepare(...args),[site,evening])
 async function shot(name,...args){
  const {jpg,...row}=await p.evaluate(args=>window.frame(...args),args)
  assert.deepEqual(errors,[])
  assert.equal(row.bones,rich?205:21)
  writeFileSync(root+'/'+name+'.jpg',Buffer.from(jpg,'base64'))
  console.log(name,row.hash,row.pose)
  records.push({name,...row})
  return row
 }
 await prep(0)
 await shot('city-0',1,399,0)
 await shot('wave',1,685,1)
 await shot('tower',3,1374,0)
 await shot('lattice',3,1640,1)
 await shot('turn',1,512,3)
 await prep(0,true)
 await shot('silver',4,2600,0)
 await shot('reverse',4,2600,2)
 for(const tick of [2814,2842,2870])await shot('jump-'+tick,4,tick,1)
 if(!process.env.ATHENS)for(let site=1;site<10;site++){
  await prep(site)
  const {hash}=await shot('city-'+site,1,399,0)
  assert.equal(hash,records[0].hash)
 }
 assert.deepEqual(errors,[])
 writeFileSync(root+'/wings.json',JSON.stringify(records,null,2))
}finally{await b.close()}
