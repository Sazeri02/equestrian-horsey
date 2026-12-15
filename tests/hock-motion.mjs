// Compare the three solves on the same saved input at every tick of the fold.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async limit=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const {landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  for(let site=0;site<limit;site++){
   const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
   const guide=new Run(wasm,c,site%3,0),zones=paceSections(c)
   const actor=pair(model,site%3,c.mode,site%2===1,c)
   while(!guide.finished&&guide.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[guide.j]===Pace.Extend)
    if(guide.s[0]<3)cmd[5]=1
    if(site%2===1&&guide.s[0]===180)cmd[5]=16
    guide.step(cmd)
   }
   const rec=guide.finish()
   if(rec.result.score||rec.result.status!==1)throw Error('Guide failed '+site)
   for(const version of [15,16,17]){
    const run=new Run(wasm,c,site%3,0,0,0,{...rec,version})
    let count=0,bunched=0,raised=0,closest=2,smallest=180,step=0,delta=0,gap=0,stretch=0
    const prev=[]
    let late=0,lateCount=0,lateSum=0
    while(!run.finished&&run.s[0]<rec.ticks){
     run.step(empty())
     const s=run.s
     if(s[19]<.26)continue
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(),version)
     for(const i of [0,2]){
      const bind=landmarks(i)
      const pts=bind.map((q,j)=>q.clone().applyMatrix4(actor.bones[3+4*i+Math.min(j,3)].matrix))
      const [hip,stifle,hock,,toe]=pts
      const span=hock.distanceTo(hip)
      const angle=hip.clone().sub(stifle).angleTo(hock.clone().sub(stifle))*180/Math.PI
      if(s[19]<=.94){
       count++
       if(span<.33)bunched++
       if(hock.y>=hip.y)raised++
       closest=Math.min(closest,span)
       smallest=Math.min(smallest,angle)
      }
      gap=Math.max(gap,toe.distanceTo(toe.clone().fromArray(s,48+4*i)))
      for(let j=1;j<4;j++){
       const length=bind
       stretch=Math.max(stretch,Math.abs(pts[j].distanceTo(pts[j-1])-length[j].distanceTo(length[j-1])))
      }
      const last=prev[i],v=last&&last.t+1===s[0]?hock.clone().sub(last.hock):null
      if(v){
       if(s[19]<=.94){
        step=Math.max(step,v.length())
        if(last.v)delta=Math.max(delta,last.v.distanceTo(v))
       }
       if(last.v&&s[19]>.84){
        const change=last.v.distanceTo(v)
        late=Math.max(late,change)
        lateCount++;lateSum+=change*change
       }
      }
      prev[i]={t:s[0],v,hock}
     }
    }
    results.push({site,version,count,bunched,raised,closest,smallest,step,delta,gap,stretch,late,lateCount,lateSum})
   }
  }
  return results
 },Number(process.env.SITES||10))
 console.table(data)
 for(const version of [15,16,17]){
  const rows=data.filter(r=>r.version===version)
  const sum=k=>rows.reduce((n,r)=>n+r[k],0)
  console.log({version,count:sum('count'),bunched:sum('bunched'),raised:sum('raised'),lateCount:sum('lateCount'),rms:Math.sqrt(sum('lateSum')/sum('lateCount')),max:Math.max(...rows.map(r=>r.late))})
 }
 for(let i=0;i<data.length;i+=3){
  const a=data[i],v=data[i+1],w=data[i+2]
  assert.equal(w.lateCount,v.lateCount)
  assert.ok(w.late<v.late&&w.lateSum<v.lateSum)
  assert.ok(w.gap<1e-6&&w.stretch<1e-6)
  assert.equal(w.bunched,v.bunched)
  assert.equal(a.count,v.count)
  assert.ok(v.gap<1e-6&&v.stretch<1e-6)
  assert.ok(v.bunched<=a.bunched&&v.closest>=a.closest-1e-6)
 }
}finally{await b.close()}
