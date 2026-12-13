import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const tag=process.env.VERSION||'096'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:960,height:540}})
 await page.route('**/tier.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'tier.html')
 const reports=await page.evaluate(async tag=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling,ring,dressage}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const records=[]
  for(const [id,c] of [['school',schooling],['test',dressage('test','Dressage')],['c',ring[2]]]){
   const rec=await (await fetch('/tests/traces/'+id+'.json')).json()
   rec.c=c
   const run=new Run(wasm,c,0,rec.help,0,0,rec)
   const W=id==='test'?20:45,Z=id==='test'?-30:0
   for(const low of [false,true]){
    view.prepare(c,0,low)
    const groups=view.scene.children.filter(o=>o.name.startsWith('Tier '))
    const blocks=view.scene.children.filter(o=>o.name.startsWith('Terrace '))
    let maxNear=0,minNear=Infinity
    const total=groups.reduce((a,b)=>a+b.userData.patrons,0)
    function place(x,z,t){
     const s=run.s.slice()
     s[0]=t;s[1]=x;s[2]=-z
     view.land.update(s)
     const visible=groups.reduce((a,b)=>a+(b.visible?b.userData.patrons:0),0)
     const counts=['legs','body','head'].map(k=>blocks.filter(o=>o.name.endsWith(k)).reduce((a,b)=>a+b.count,0))
     if(counts.some(v=>v+visible!==total))throw Error('Lost or doubled spectators')
     minNear=Math.min(minNear,counts[0]);maxNear=Math.max(maxNear,counts[0])
     return blocks.filter(o=>o.count).flatMap(o=>[o.name,o.count,...o.instanceMatrix.array.slice(0,o.count*16)])
    }
    if(tag!=='095'){
     const before=place(-W+1,Z,600)
     for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++)place(i*(W-1)/5,Z+j*(id==='test'?39:59)/6,600+j)
     const after=place(-W+1,Z,600)
     if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Crowd changed after seek')
     const next=place(-W+1,Z,750)
     if(before.every((n,i)=>n===next[i]))throw Error('No idle motion')
     if(maxNear<8||!total)throw Error('No near spectators')
    }
    records.push({id,low,total,minNear,maxNear})
   }
  }
  window.take=(key,id,low)=>{
   const W=id==='test'?20:45,Z=id==='test'?-30:0
   const c=id==='test'?dressage('test','Dressage'):id==='c'?ring[2]:schooling
   view.prepare(c,0,low)
   const run=new Run(wasm,c,0,0)
   const s=run.s.slice();s[0]=590;s[1]=-W+1.1;s[2]=-Z-2.1
   view.actor.root.visible=false;view.land.update(s)
   const eye=key==='roof'?V(-W+12,2.9,Z+13):key==='rows'?V(-W+3,2.46,Z-2.77):V(-W+.63,2.62,Z-1.24)
   const aim=key==='roof'?V(-W-5,5.1,Z):key==='rows'?V(-W-6.46,3.6,Z-.64):V(-W-4,2.617,Z-2.12)
   const fov=key==='roof'?37:key==='rows'?30:23
   const lens=new PerspectiveCamera(fov,16/9,.015,1500)
   lens.position.copy(eye);lens.lookAt(aim)
   view.r.render(view.scene,lens)
   return {key,id,low,eye:eye.toArray(),aim:aim.toArray(),fov,tick:590,renderer:view.backend,image:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
  return records
 },tag)
 console.log(reports)
 mkdirSync('../review',{recursive:true})
 const photos=[]
 for(const [name,key,id,low] of [['front','front','school',false],['rows','rows','school',false],['roof','roof','school',false],['compact','front','school',true],['evening','rows','c',false],['sand','rows','test',false]]){
  const {image,...r}=await page.evaluate(a=>window.take(...a),[key,id,low])
  assert.ok(image.length>20000)
  writeFileSync('../review/tier-'+tag+'-'+name+'.jpg',Buffer.from(image,'base64'))
  photos.push({...r,name});console.log(name)
 }
 for(let i=0;i<6;i+=2)assert.equal(reports[i].total,reports[i+1].total)
 writeFileSync('../review/tier-'+tag+'.json',JSON.stringify({reports,photos},null,2))
}finally{await b.close()}
