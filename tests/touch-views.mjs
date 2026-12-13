import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='../touch952/angles/'
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const all=[]
 for(const [label,base] of [['prior',process.env.BEFORE||'http://127.0.0.1:5372/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const p=await b.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/fraction.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await p.goto(base+'fraction.html')
  await p.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
   const {schooling}=await import('/content/courses.ts'),{PoseBuffer}=await import('/web/pose.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas)
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const lessons=await (await fetch('/rounds.json')).json()
   view.prepare(schooling,0,false)
   window.shoot=async (id,i)=>{
    const data=lessons.find(r=>r.id===id)
    data.c=schooling;data.version=14
    const run=new Run(wasm,schooling,0,data.help,0,0,data)
    const buf=new PoseBuffer(),start=data.events.find(e=>e.type===12).tick
    run.seek(start-1)
    view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
    const alpha=(i-1)/4
    if(i){buf.previous.set(run.s);run.step(new Float32Array(9))}
    const s=i?buf.sample(run.s,alpha):run.s
    view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/120,s[0]/120,7,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
    const arm=view.actor.limbs[0]
    return {id,i,tick:s[0],mask:s[15],glove:arm.hand.position.toArray(),elbow:arm.sleeve.position.toArray(),backend:view.backend,width:canvas.width,height:canvas.height,jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
   }
  })
  for(const id of ['balanced','deep']){
   for(let i=0;i<6;i++){
    const {jpg,...row}=await p.evaluate(([id,i])=>window.shoot(id,i),[id,i])
    const name=label+'-'+id+i
    writeFileSync(folder+name+'.jpg',Buffer.from(jpg,'base64'))
    all.push({label,...row})
    assert.equal(row.tick,(id==='balanced'?874:877)+Math.max(0,i-1)/4)
    console.log(name,row.tick,row.width,row.height)
   }
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
 for(let i=0;i<12;i++)if([0,5].includes(i%6)){
  for(const key of ['tick','mask','glove','elbow'])assert.deepEqual(all[i][key],all[i+12][key])
 }
 writeFileSync('evidence/checks/frames952.json',JSON.stringify(all,null,2)+'\n')
}finally{await b.close()}
