import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Count the scene resources allocated by ordinary game construction. Do
// this separately from the timing runs. These figures are not driver memory.
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 await p.route('**/resource-inspector.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body><canvas></canvas>'}))
 await p.goto(base+'resource-inspector.html')
 const results=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {xc,schooling,ring,dressage}=await import('/content/courses.ts')
  const {Sim}=await import('/web/sim.ts')
  const game=await gameView(document.querySelector('canvas'))
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const list=[]
  for(const low of [false,true])for(const c of [schooling,dressage('test','Court'),ring[2],xc]){
   game.prepare(c,0,low)
   const sim=new Sim(wasm,c)
   game.actor.pose(sim.state)
   game.land.update(sim.state)
   const arrays=new Set(),textures=new Set(),skeletons=new Set(),geos=new Set(),mats=new Set()
   let shadow=0,instance=0
   function capture(a){const x=a?.array||a?.data?.array;if(x)arrays.add(x.buffer)}
   game.scene.traverse(m=>{
    if(m.isDirectionalLight&&m.castShadow)shadow+=m.shadow.mapSize.x*m.shadow.mapSize.y*8
    if(m.geometry)geos.add(m.geometry)
    if(m.material)for(const a of Array.isArray(m.material)?m.material:[m.material])mats.add(a)
    if(m.skeleton)skeletons.add(m.skeleton)
    if(m.instanceMatrix){
     instance+=m.instanceMatrix.array.byteLength+(m.instanceColor?.array.byteLength||0)
     capture(m.instanceMatrix);capture(m.instanceColor)
    }
   })
   for(const g of geos){
    capture(g.index)
    Object.values(g.attributes).forEach(capture)
    Object.values(g.morphAttributes).flat().forEach(capture)
   }
   for(const m of mats)for(const t of Object.values(m))if(t?.isTexture)textures.add(t)
   let mapBytes=0,baseBytes=0
   for(const t of textures){
    let w=t.image.width,h=t.image.height
    baseBytes+=4*w*h
    mapBytes+=4*w*h
    if(t.generateMipmaps)while(w>1||h>1){
     w=Math.max(1,w>>1);h=Math.max(1,h>>1);mapBytes+=4*w*h
    }
   }
   const geometryBytes=Array.from(arrays).reduce((v,a)=>v+a.byteLength,0)
   const stateBytes=Array.from(skeletons).reduce((v,a)=>v+a.boneMatrices.byteLength,0)
   list.push({id:c.id,low,geometryCount:geos.size,geometryBytes,instanceSubset:instance,materialCount:mats.size,mapCount:textures.size,baseBytes,mapBytes,shadow,stateBytes})
  }
  return {backend:game.backend,gpu:game.gpu,list}
 })
 assert.equal(results.backend,'WebGL 2')
 for(const r of results.list){
  assert.ok(r.geometryBytes>0&&r.mapBytes>=r.baseBytes&&r.shadow>0&&r.stateBytes>0)
  console.log(r.id,r.low?'Compact':'Full','geometry, mapped RGBA incl mips, estimated shadow bytes',r.geometryBytes,r.mapBytes,r.shadow)
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/resources.json',JSON.stringify(results,null,2))
}finally{await b.close()}
