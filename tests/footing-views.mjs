// Render one clear ride on both surfaces with the in-game cameras at 24 fps.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../footing-views'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.text().startsWith('Grass '))console.log(m.text());if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics=gl')
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   const ride=new Run(wasm,c,mount%3,0)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,mount%3,0,0,0,rec)
   view.prepare(c,mount%3,!rich,rich)
   view.reset();view.land.clear()
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   if(ground.userData.scan!==(sand?'dense_sand':'grass_ground')||!ground.normalMap)throw Error('Missing scan')
   if(sand&&view.scene.getObjectByName('Pressed sand').material!==ground)throw Error('Mismatched sand relief')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/24,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const grass=view.land.turfLayer?.clumps
   if(grass){
    const {count,instanceMatrix:{array:m,count:cap}}=grass
    let far=0
    for(let i=0;i<count;i++)far=Math.max(far,Math.hypot(m[16*i+12]-s[1],m[16*i+14]+s[2]))
    if(count>cap||!(far>4.5&&far<6))throw Error('Invalid grass coverage '+[far,count,cap])
    console.log('Grass',tick,count,cap,far.toFixed(3),count*grass.geometry.attributes.position.count/3)
   }
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  }
 },rich)
 for(const sand of [false,true]){
  const take=await p.evaluate(args=>window.prepare(...args),[0,3,sand,2])
  for(const [name,d,cam] of [['approach',-31,0],['track',26,3],['foot',66,6],['landing',96,6],['turn',192,0]]){
   const jpg=await p.evaluate(args=>window.frame(...args),[take+d,cam])
   assert.deepEqual(errors,[])
   const label=(sand?'sand':'grass')+'-'+name
   writeFileSync(root+'/'+label+'.jpg',Buffer.from(jpg,'base64'))
   console.log(label,take+d)
  }
 }
}finally{await b.close()}
