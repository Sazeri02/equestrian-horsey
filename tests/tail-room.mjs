// Sample the rendered strand vertices against the leg axes and the
// narrower interior of the solid hoof wall in its own rotating frame.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const turning=process.argv.includes('--turn')
 const data=await p.evaluate(async turning=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {cinematicModel}=await import('/web/detail.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  const {V}=await import('/web/mesh.ts')
  const rich=cinematicModel(model)
  for(const [mode,asset] of [['Compact',(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene],['Regular',model],['Cinematic',rich]]){
   const low=mode==='Compact'
   const c=visit(coursesAt(0)[3],0,turning?3:0,false,true)
   const run=new Run(wasm,c,0,0)
   const actor=pair(asset,0,c.mode,low,c)
   const {tail,bones}=actor,p=tail.mesh.geometry.attributes.position
   const v=V(),u=V(),w=V(),dir=V()
   const first=turning?2016:400,last=turning?2328:925
   for(let i=1;i<=last;i++){
    const cmd=empty();cmd[6]=0
    if(i<=3)cmd[5]=1
    run.step(cmd)
    if(i<first)continue
    const s=run.s
    actor.pose(s,i/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const back=bones[0].matrix.clone().invert()
    const result={mode,i,arc:+s[19].toFixed(2),inside:0}
    for(let leg=0;leg<2;leg++){
     const index=leg?11:3,z=leg?.167:-.167
     const path=[V(-.48,.943,z),V(-.858,.575,z),V(-.784,.178,z),V(-.71,0,z)]
     path.forEach((q,j)=>q.applyMatrix4(bones[index+Math.min(3,j+1)].matrix).applyMatrix4(back))
     const shoe=actor.feet[leg*2].matrix.clone().invert().multiply(bones[0].matrix)
     for(let k=0;k<p.count;k++){
      v.fromBufferAttribute(p,k).applyMatrix4(shoe)
      if(v.y<.018||v.y>.069)continue
      const t=(v.y-.012)/.092
      if(((v.x+.028*t)/(.08-.037*t))**2+(v.z/(.057-.015*t))**2<1)result.inside++
     }
     for(let j=0;j<3;j++){
      const start=path[j],end=path[j+1]
      dir.subVectors(end,start)
      const length=dir.lengthSq()
      let worst=1,which,hit=0
      for(let k=0;k<p.count;k++){
       v.fromBufferAttribute(p,k)
       const t=Math.max(0,Math.min(1,u.subVectors(v,start).dot(dir)/length))
       const d=w.copy(start).addScaledVector(dir,t).distanceTo(v)
       const clearance=d-[.105-.026*t,.071-.024*t,.056+.031*t][j]
       if(clearance<0)hit++
       if(clearance<worst){worst=clearance;which=k}
      }
      result[leg+'-'+j]=[Math.round(worst*1000),which,hit]
     }
    }
    results.push(result)
   }
  }
  return results
 },turning)
 for(const mode of ['Compact','Regular','Cinematic']){
  const rows=data.filter(r=>r.mode===mode)
  const keys=['0-0','0-1','0-2','1-0','1-1','1-2']
  const inside=rows.filter(r=>r.inside>0).length
  const closest=Math.min(...rows.flatMap(r=>keys.map(k=>r[k][0])))
  const touched=rows.filter(r=>keys.some(k=>r[k][2])).length
  console.log(JSON.stringify({mode,frames:rows.length,touched,closest,inside}))
  assert.equal(rows.length,turning?313:526)
  if(!process.argv.includes('--baseline')){
   assert.equal(inside,0)
   assert.equal(touched,0)
   assert.ok(closest>0)
  }
 }
}finally{await b.close()}
