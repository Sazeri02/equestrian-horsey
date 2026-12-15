// Compare actual skinned hind legs against the swept edges of the tail
// at 120 Hz across both Masters film clips and the following strides. A side view hides depth.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await page.waitForFunction(()=>!!window.inspect)
 const samples=await page.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V}=await import('/web/mesh.ts')
  const {Ray,Box3}=await import('/node_modules/three/build/three.module.js')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=await new GLTFLoader().loadAsync('/thalia-lite.glb'),rows=[]
  for(const [site,mount,index] of [[0,3,2],[6,0,3]]){
   const c=visit(coursesAt(site)[0],site,mount,!!site)
   const run=new Run(wasm,c,mount%3,0)
   while(!run.finished&&run.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(run.s[0]<3)cmd[5]=1
    run.step(cmd)
   }
   const rec=run.finish(),take=rec.events.find(e=>e.type===3&&e.index===index).tick
   const ride=new Run(wasm,c,mount%3,0,0,0,rec)
   const actor=pair(model.scene,mount%3,0,true,c)
   const {horse,tail}=actor,g=horse.geometry,tri=g.index.array,p=g.attributes.position
   const vertices=Array.from({length:p.count},()=>V()),legs=[]
   for(let j=0;j<tri.length;j+=3){
    const a=tri[j],b=tri[j+1],c=tri[j+2]
    if(p.getX(a)>-.21||p.getY(a)>1.08)continue
    legs.push({a,b,c,bounds:new Box3()})
   }
   const ray=new Ray(),hit=V(),to=V(),end=V()
   const hair=tail.mesh.geometry.attributes.position,n=hair.count/tail.ends.length
   for(let frame=0;frame<500;frame++){
    const tick=take-108+frame
    ride.seek(tick)
    actor.pose(ride.s,tick/120,0,ride.landingAt(),false,ride.prepared,ride.leanAt())
    actor.root.updateMatrixWorld(true)
    for(let j=0;j<p.count;j++)horse.getVertexPosition(j,vertices[j])
    for(const {a,b,c,bounds} of legs)bounds.makeEmpty().expandByPoint(vertices[a]).expandByPoint(vertices[b]).expandByPoint(vertices[c])
    let cuts=0
    for(let i=0;i<hair.count;i++){
     if(i%n<3)continue
     ray.origin.fromBufferAttribute(hair,i-3).applyMatrix4(actor.bones[0].matrix)
     end.fromBufferAttribute(hair,i).applyMatrix4(actor.bones[0].matrix)
     const len=ray.origin.distanceToSquared(end)
     ray.direction.subVectors(end,ray.origin).normalize()
     const lo=to.copy(end).min(ray.origin),hi=end.max(ray.origin)
     for(const {a,b,c,bounds:{min,max}} of legs){
      if(hi.x<min.x||lo.x>max.x||hi.y<min.y||lo.y>max.y||hi.z<min.z||lo.z>max.z)continue
      if(ray.intersectTriangle(vertices[a],vertices[b],vertices[c],false,hit)&&hit.distanceToSquared(ray.origin)<len)cuts++
     }
    }
    rows.push({site,frame,tick,cuts})
   }
  }
  return rows
 })
 console.log(samples.length,'poses',samples.filter(x=>x.cuts!==0))
 assert.equal(samples.length,1000)
 assert.equal(samples.filter(x=>x.cuts).length,0)
}finally{await browser.close()}
