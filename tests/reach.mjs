// Compare posed limbs and actual buffer positions, including delayed tail response.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out=process.env.REACH||'../reach',base=process.env.BASE||'http://localhost:5173/'
const film=process.argv.includes('--film'),check=process.argv.includes('--check')
mkdirSync(out,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/reach.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto(base+'reach.html')
 const report=await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {gameView}=await import('/web/scene.ts'),{V}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json();data.c=schooling
  const view=await gameView(canvas)
  view.prepare(schooling,0,false)
  function ride(){
   const run=new Run(wasm,schooling,0,data.help,0,0,data)
   view.reset();view.land.clear()
   return tick=>{
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    if(tick!==s[0])throw Error('Wrong sample')
    return run
   }
  }
  const advance=ride(),rows=[],a=view.actor,reference=new Map()
  const pos=a.tail.mesh.geometry.getAttribute('position')
  const n=pos.count/(3*a.tail.ends.length)
  const degrees=(v,w)=>Math.atan2(v.y-w.y,w.x-v.x)*180/Math.PI
  let prev
  for(let tick=564;tick<=840;tick++){
   const run=advance(tick),s=run.s
   a.pose(s,tick/120,0,run.landingAt())
   if([615,646,705,735,747].includes(tick))reference.set(tick,pos.array.slice())
   const tip=V(),dock=V(),back=a.bones[0].matrix
   let length=0
   for(let j=0;j<n;j++){
    const pt=V().fromBufferAttribute(pos,j*3).applyMatrix4(back)
    if(j)length+=pt.distanceTo(tip)
    else dock.copy(pt)
    tip.copy(pt)
   }
   const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
   const neck=V(.575,1.46,0).applyMatrix4(back)
   const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
   const legs=[1,3].map(i=>{
    const [,e,k,f]=landmarks(i).slice(0,4).map((v,j)=>v.applyMatrix4(a.bones[3+i*4+j].matrix))
    return {reach:degrees(e,k),cannon:degrees(k,f),gap:Math.hypot(bit.x-k.x,bit.y-k.y),sole:s[49+i*4]}
   })
   rows.push({tick,phase:s[19],legs,neck:-degrees(neck,poll),tail:tip.y-dock.y,side:tip.z-dock.z,length,step:prev?prev.distanceTo(tip):0,tipError:tip.distanceTo(a.tail.ends[0].clone().applyMatrix4(back)),pose:Array.from(s)})
   prev=tip.clone()
  }
  const seek=new Run(wasm,schooling,0,data.help,0,0,data)
  for(const tick of [747,615,735,705,646,735]){
   seek.seek(tick);a.pose(seek.s,tick/120,0,seek.landingAt())
   if(!reference.get(tick).every((v,i)=>pos.array[i]===v))throw Error('Tail differs after seek to '+tick)
  }
  let next
  window.renderJump=(tick,cam,first)=>{
   if(first)next=ride()
   const run=next(tick),s=run.s
   view.land.board((Math.floor(s[26]*100)/100).toFixed(2),String(run.score.toFixed(1)),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/30,tick/120,cam,false,6.1,47,0,0,run.landingAt())
   return canvas.toDataURL('image/jpeg',.966).split(',')[1]
  }
  return rows
 })
 writeFileSync(out+'/reach.json',JSON.stringify(report))
 const row=t=>report[t-564],peak=k=>Math.max(...report.map(r=>r[k]))
 for(let t=670;t<=760;t+=5){
  const r=row(t)
  console.log(t,'neck',Math.round(r.neck),'fore',...r.legs.map(l=>Math.round(l.reach)),'gap',r.legs[1].gap.toFixed(2),'lift',r.tail.toFixed(2),'side',r.side.toFixed(2))
 }
 console.log('Maximum step, tip error, length',peak('step'),peak('tipError'),peak('length'))
 if(check){
  assert.ok(peak('step')<.115&&peak('tipError')<1e-5)
  assert.ok(row(675).neck<24&&row(695).legs[1].reach>0&&row(710).legs[1].reach>18)
  assert.ok(peak('tail')>-.65&&peak('tail')<-.2&&row(810).tail<-1)
 }
 if(film||process.argv.includes('--probe')){
  const ticks=film?Array.from({length:70},(_,i)=>564+4*i):[640,676,696,708,720,740,760]
  for(const cam of [3,0]){
   mkdirSync(out+'/'+cam,{recursive:true})
   for(const [i,t] of ticks.entries()){
    const jpg=await p.evaluate(args=>window.renderJump(...args),[t,cam,!i])
    writeFileSync(out+'/'+cam+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(cam,ticks.length)
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
