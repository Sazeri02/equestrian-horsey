// Run against the Vite development server. Use the same jump for each coat.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../circuit-shots'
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
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.prepare=(site,mount,sand)=>{
   const c=visit(schooling,site,mount,sand)
   view.prepare(c,mount%3,!rich,rich)
   view.reset();view.land.clear()
   const panes=view.scene.getObjectByName('Gallery glazing')
   const trees=view.scene.children.filter(o=>o.name.startsWith('Park · '))
   if(!panes?.material.map||!panes.geometry.index.count)throw Error('Missing glazing')
   if(Boolean(trees.length)===[5,8].includes(site))throw Error('Wrong tree layout')
   if(!view.scene.getObjectByName(stops[site].name)||!!view.land.court!==sand)throw Error('Missing arena or wrong surface')
  }
  window.shoot=(tick,cam)=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   const t=performance.now()
   view.draw(s,1/120,s[0]/120,cam>=97?0:cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   if(cam>=97){
    const camera=new T.PerspectiveCamera(58,16/9,.12,1800)
    camera.position.set(36,6,46);camera.lookAt(-19,7,-26)
    if(cam===98){
     camera.position.set(-37,1.9,-45);camera.lookAt(46,6,-3)
     camera.fov=34;camera.updateProjectionMatrix()
    }else if(cam===97){
     camera.position.set(14,2,-9);camera.lookAt(-2,4.6,67)
     camera.fov=25;camera.updateProjectionMatrix()
    }
    view.r.render(view.scene,camera)
   }
   const jpg=canvas.toDataURL('image/jpeg',.96).split(',')[1]
   const h=view.actor.horse,info=view.r.info
   return {tick,cam,mask:s[15],bones:h.skeleton.bones.length,pose:h.skeleton.bones.map(b=>b.matrixWorld.elements),triangles:h.geometry.index.count/3,backend:view.backend,ms:performance.now()-t,programs:info.programs.length,jpg}
  }
 },rich)
 for(const site of (process.env.SITES||"0,1,2,3,4,5,6,7,8,9").split(",").map(Number)){
  const mount=(site+3)%6,sand=(site>=5)!==Boolean(process.env.SWAP)
  await p.evaluate(args=>window.prepare(...args),[site,mount,sand])
  for(const cam of process.env.SWAP?[99,5]:site===0?[99,98,97,5,0]:site===5||site===8?[99,5,0,4]:[99,5,0]){
   const {jpg,...row}=await p.evaluate(args=>window.shoot(...args),[748,cam])
   assert.deepEqual(errors,[])
   assert.equal(row.bones,rich?205:21)
   assert.equal(row.triangles,rich?350000:18000)
   const name=[site,mount,cam].join('-')
   writeFileSync(root+'/'+name+'.jpg',Buffer.from(jpg,'base64'))
   records.push({name,site,mount,sand,...row})
   console.log(name,row.triangles,Math.round(row.ms))
  }
 }
 writeFileSync(root+'/shots.json',JSON.stringify(records))
}finally{await b.close()}
