// Measure poll, bit and torso relative to the support sequence.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out=process.env.REACH||'../approach920',base=process.env.BASE||'http://localhost:5173/'
const film=process.argv.includes('--film'),check=process.argv.includes('--check')
mkdirSync(out,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/reach.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto(base+'reach.html')
 const report=await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {gameView}=await import('/web/scene.ts'),{V}=await import('/web/mesh.ts')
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
  const advance=ride(),rows=[],a=view.actor
  for(let tick=344;tick<=630;tick++){
   const run=advance(tick),s=run.s
   a.pose(s,tick/120,0,run.landingAt())
   const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
   const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
   const back=V(.575,1.46,0).applyMatrix4(a.bones[0].matrix)
   rows.push({tick,bit,poll,back,nose:Math.atan2(bit.x-poll.x,poll.y-bit.y)*180/Math.PI,
    lean:-a.torso.rotation.z*180/Math.PI,pose:Array.from(s)})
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
 const stride=report.filter(r=>r.tick>=394&&r.tick<=467)
 const high=stride.reduce((a,b)=>a.poll.y>b.poll.y?a:b)
 const low=stride.reduce((a,b)=>a.poll.y<b.poll.y?a:b)
 console.log('Poll maxima and minima',...[high,low].map(r=>[r.tick,r.pose[7],r.poll.y,r.pose[15]]))
 for(const key of ['nose','lean'])console.log(key,...[Math.min,Math.max].map(f=>f(...stride.map(q=>q[key]))))
 if(check){
  assert.equal(high.pose[15],1)
  assert.equal(low.pose[15],8)
  assert.ok(high.poll.y-low.poll.y>.07&&high.poll.y-low.poll.y<.105)
  assert.ok(stride.every(r=>r.nose>13&&r.nose<20&&r.lean>7&&r.lean<12))
 }
 if(film||process.argv.includes('--probe')){
  const ticks=film?Array.from({length:70},(_,i)=>344+4*i):[380,400,420,440,460,480,500]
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
