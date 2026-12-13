import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const tag=process.env.VERSION||'096',movie=process.argv.includes('--film'),simple=process.argv.includes('--measure')
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:960,height:540}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
for(const d of ['../review','../footage','../salute-frames'])mkdirSync(d,{recursive:true})
try{
 await page.route('**/handoff.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 // Supply identical halt inputs to the older renderer when comparing releases.
 if(tag==='095')await page.route('**/rounds.json',r=>r.fulfill({path:'public/rounds.json',contentType:'application/json'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'handoff.html')
 const result=await page.evaluate(async tag=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling,dressage}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const legacy=tag==='095'
  const saluteAt=legacy?()=>0:(await import('/web/grip.ts')).saluteAt
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const court=dressage('test','Schooling test'),traces={}
  for(const id of ['test','school']){
   const r=id==='test'?(await (await fetch('/rounds.json')).json()).find(q=>q.id==='salute')??await (await fetch('/tests/traces/test.json')).json():await (await fetch('/tests/traces/'+id+'.json')).json()
   r.c=id==='school'?schooling:court
   traces[id]=new Run(wasm,r.c,0,r.help,0,0,r)
  }
  const run=traces.test,when=run.rec.marks[1].tick
  function set(tick,id='test',low=false){
   const r=traces[id]
   view.prepare(r.rec.c,0,low);r.seek(tick)
   const s=r.s,j=r.judge
   const a=!j?0:legacy?Number(j.still&&j.m.special!==1&&j.hold>280):saluteAt(s[0],j.saluteTick,j.done)
   view.actor.pose(s,tick/120,a);view.actor.root.updateMatrixWorld(true)
   return a
  }
  window.draw=(tick,cam=0,low=false)=>{
   const id=cam>=2?'school':'test',s=traces[id].s,a=set(tick,id,low)
   view.land.update(s)
   const rider=view.actor
   const point=(x,y,z)=>V(x,y,z).applyMatrix4(rider.root.matrixWorld)
   const lens=new PerspectiveCamera(26,16/9,.01,1500)
   const centre=cam===0?V(.083,1.925,0):cam===1?V(.335,1.902,.02):rider.limbs[1].hand.position.clone()
   const eye=centre.clone().add([V(1.21,.33,2.78),V(.51,.41,1.48),V(.175,.083,.46),V(.061,.48,1.98)][cam])
   lens.position.copy(point(...eye.toArray()))
   lens.lookAt(point(...centre.toArray()))
   view.r.render(view.scene,lens)
   return {tick,cam,low,a,score:traces[id].score,image:canvas.toDataURL('image/jpeg',.976).split(',')[1]}
  }
  if(legacy)return {when}
  const diagnostics=[]
  for(const low of [false,true]){
   let stretch=0,pressure=0,snap=0,reinGap=0,loose=0,left=0,right=0,open=0,curl=0
   const previous=[null,null],poses=[],tape=new Map()
   for(let t=when-12;t<=when+196;t++){
    const a=set(t,'test',low)
    const {limbs,reins}=view.actor
    const row={t,a,hands:[],ends:[]}
    for(const [j,{hand,glove,arm,sleeve}] of limbs.entries()){
     if(previous[j])snap=Math.max(snap,previous[j].distanceTo(hand.position))
     previous[j]=hand.position.clone()
     row.hands.push(hand.position.toArray())
     stretch=Math.max(stretch,Math.abs(arm.scale.y-.304),Math.abs(sleeve.scale.y-.284))
     for(const [k,q] of glove.chains.entries()){
      for(let n=0;n<3;n++)pressure=Math.max(pressure,Math.abs(q[n].distanceTo(q[n+1])-glove.lengths[k][n]))
      if(k===1&&j===1){
       const span=q[0].distanceTo(q[3])
       if(!a)curl=Math.max(curl,span)
       if(a===1)open=span
      }
     }
     for(const [n,strap] of reins[j].entries()){
      const p=strap.leather.geometry.getAttribute('position')
      const end=V()
      for(let i=p.count-6;i<p.count;i++)end.add(V().fromBufferAttribute(p,i))
      end.multiplyScalar(1/6)
      row.ends.push(end.toArray())
      reinGap=Math.max(reinGap,end.distanceTo(strap.last))
      loose=Math.max(loose,Math.min(...limbs.map(l=>end.distanceTo(l.hand.position))))
      if(!n&&j===1){
       if(a===1)left=Math.max(left,end.distanceTo(limbs[0].hand.position))
       if(a===0)right=Math.max(right,end.distanceTo(limbs[1].hand.position))
      }
     }
    }
    if((t-when)%12===0)poses.push(row)
    if([when-1,when+34,when+82,when+144].includes(t))tape.set(t,JSON.stringify([row.hands,row.ends,limbs[1].glove.chains]))
   }
   const before=run.score
   for(const [t,expected] of [...tape].reverse()){
    set(t,'test',low)
    const {limbs,reins}=view.actor
    const ends=reins.flat().map(strap=>{
     const p=strap.leather.geometry.getAttribute('position'),v=V()
     for(let i=p.count-6;i<p.count;i++)v.add(V().fromBufferAttribute(p,i))
     return v.multiplyScalar(1/6).toArray()
    })
    if(JSON.stringify([limbs.map(l=>l.hand.position.toArray()),ends,limbs[1].glove.chains])!==expected)throw Error('Seek mismatch '+t)
   }
   set(when+196,'test',low)
   const after=run.score
   diagnostics.push({low,before,after,stretch,pressure,loose,reinGap,left,right,snap,curl,open,poses})
  }
  return {when,diagnostics}
 },tag)
 const photos=[]
 if(!simple){
  for(const [name,t,cam,low=false] of [['fist',617,2],['release',678,2],['wrist',723,3],['waiting',1709,0],['exchange',1743,1],['bow',1800,0],['palm',1800,1],['recover',1875,0],['compact',1800,0,true]]){
   const {image,...rec}=await page.evaluate(args=>window.draw(...args),[t,cam,low])
   assert.ok(image.length>20000,'Blank image '+name)
   writeFileSync('../review/hand-'+tag+'-'+name+'.jpg',Buffer.from(image,'base64'))
   photos.push({name,...rec})
   console.log(name,rec.a)
  }
 }
 writeFileSync('../review/hand-'+tag+'.json',JSON.stringify({...result,photos},null,2))
 for(const {poses,...r} of result.diagnostics||[]){
  console.log(r)
  assert.equal(r.before,r.after)
  assert.ok(r.stretch<1e-6&&r.pressure<1e-7,'Limb length')
  assert.ok(r.reinGap<1e-6&&r.left<1e-6&&r.right<1e-6,'Rein attachment')
  assert.ok(r.snap<.048&&r.loose<.04,'Handoff continuity')
  assert.ok(r.open>.075&&r.curl<.048,'Finger opening')
 }
 if(movie){
  for(let i=0;i<48;i++){
   const {image}=await page.evaluate(t=>window.draw(t),1690+i*5)
   writeFileSync('../salute-frames/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(image,'base64'))
  }
  execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i','../salute-frames/%04d.jpg','-frames:v','48','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../footage/salute.mp4'])
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
