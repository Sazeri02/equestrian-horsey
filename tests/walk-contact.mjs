// Compare the bit, knuckles and midpoints of both reins on an Athens walk.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=process.env.OUT||'../walk-contact'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:648,height:432}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/walk.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'walk.html?graphics=gl')
 const collect=!!process.env.COLLECT
 const series=await p.evaluate(async collect=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false),ride=new Run(wasm,c,0,0)
  for(let tick=0;tick<755;tick++){
   const cmd=empty()
   if(!tick)cmd[5]=1
   if(collect&&tick>=252&&tick<536)cmd[3]=1
   ride.step(cmd)
  }
  const run=new Run(wasm,c,0,0,0,0,ride.finish())
  view.prepare(c,0,false,true,true)
  const {actor,scene,r}=view,root=actor.root
  const sample=()=>{
   const s=run.s
   actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   const lines=actor.reins.map(([{first,last,leather}])=>{
    const p=leather.geometry.attributes.position,v=new T.Vector3(),a=new T.Vector3()
    const centres=Array.from({length:p.count/6},(_,i)=>{
     v.set(0,0,0)
     for(let j=0;j<6;j++)v.add(a.fromBufferAttribute(p,i*6+j))
     return v.clone().multiplyScalar(1/6)
    })
    const error=centres[0].distanceTo(first)+centres.at(-1).distanceTo(last)
    const length=centres.slice(1).reduce((n,p,i)=>n+p.distanceTo(centres[i]),0)
    const sag=.5*(first.y+last.y)-centres[(centres.length-1)/2].y
    return {bit:first.toArray(),grip:last.toArray(),length,sag,error}
   })
   return {tick:s[0],gait:s[6],speed:s[4],phase:s[7],collection:s[13],lines}
  }
  window.shoot=(tick,render)=>{
   run.seek(tick)
   const data=sample()
   if(!render)return data
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.draw(s,1/12,tick/120,3,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   root.updateMatrixWorld(true)
   const lens=new T.PerspectiveCamera(30,1.5,.04,1800)
   lens.position.copy(new T.Vector3(.93,1.68,2.44).applyMatrix4(root.matrixWorld))
   lens.lookAt(new T.Vector3(.82,1.74,0).applyMatrix4(root.matrixWorld))
   r.render(scene,lens)
   return {...data,jpeg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
  return Array.from({length:600},(_,i)=>window.shoot(i+151,false))
 },collect)
 assert.ok(series.every(s=>s.gait===1&&s.lines.every(v=>v.error<1e-6)))
 const limits=series[0].lines.map((_,i)=>{
  const lines=series.map(s=>s.lines[i])
  const span=k=>Math.max(...lines.map(l=>l[k]))-Math.min(...lines.map(l=>l[k]))
  const peak=Math.max(...lines.slice(1).map((l,j)=>Math.abs(l.sag-lines[j].sag)))
  const hold=series.filter(s=>s.collection===(collect?1:0)).map(s=>s.lines[i].length)
  assert.ok(hold.length>=190)
  return {length:span('length'),slack:span('sag'),peak,held:Math.max(...hold)-Math.min(...hold)}
 })
 console.log(limits)
 if(!process.env.BASELINE)for(const {length,slack,peak,held} of limits){
  assert.ok(held<.001)
  if(collect)assert.ok(slack>.085&&peak<.006)
  else assert.ok(length<.001&&slack>.025&&peak<.002)
 }
 writeFileSync(out+'/walk.json',JSON.stringify(series))
 if(!process.env.MEASURE)for(let i=0;i<24;i++){
  const {jpeg,...s}=await p.evaluate(t=>window.shoot(t,true),200+10*i)
  assert.deepEqual(s,series[s.tick-151])
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpeg,'base64'))
 }
 for(const t of [742,252,184,710,673]){
  const s=await p.evaluate(t=>window.shoot(t,false),t)
  assert.deepEqual(s,series[t-151])
 }
 assert.deepEqual(errors,[])
 console.log('600 walking ticks, both reins and reverse seeks passed')
}finally{await b.close()}
