// Exercise the actual animated meshes and both signs of the rail release
// signal. The contact fixture separately checks how the simulation emits it.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/wing-rails.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body></body></html>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'wing-rails.html')
 const results=await page.evaluate(async()=>{
  const {fenceDepth}=await import('/web/fence-depth.ts')
  const {obstacle}=await import('/web/venue.ts')
  const {wingStyle}=await import('/web/wings.ts')
  const {stops,coursesAt,visit}=await import('/content/circuit.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const {Scene}=await import('/node_modules/three/build/three.module.js')
  const report={}
  for(const low of [true,false])for(let site=0;site<stops.length;site++)for(const course of coursesAt(site)){
   const c=visit(course,site,0,stops[site].sand)
   for(const [i,g] of c.g.entries()){
    if(g.k!==1)continue
    const design=wingStyle(c,g)||'style-'+g.style
    const key=[design,low?'compact':'full',g.l?'spread':'vertical'].join('/')
    if(report[key])continue
    const o=withDetail(low,()=>obstacle(new Scene(),c,g,i,low))
    if(o.parts.length!==(g.l?2:1))throw Error(key+' pole count')
    // The first child holds the merged, rigid obstacle parts. Check
    // occlusion separately from moving rails and from the venue lighting.
    const batch=o.local.children[0].children[0].geometry
    const geo=batch.clone()
    if(design==='aqueduct'){
     if(o.range)throw Error(key+' separate stone supports')
    }else{
     if(!o.range)throw Error(key+' missing hardware')
     o.range(4,420)
     const all=batch.index.count
     if(batch.drawRange.count!==all)throw Error(key+' missing sockets')
     o.range(70,420)
     const far=batch.drawRange.count
     if(far<=0||far>=all||(all-far)%(low?6:90))throw Error(key+' invalid range')
     const pos=batch.attributes.position
     for(let j=far;j<all;j++){
      const k=batch.index.getX(j),offset=Math.abs(pos.getX(k))-g.w/2
      const z=pos.getZ(k)
      if(offset<.08599||offset>.08701||Math.min(Math.abs(z-.03),Math.abs(z+g.l-.03))>.016)throw Error(key+' non-slot culled')
     }
     o.range(70,4100)
     if(batch.drawRange.count!==all)throw Error(key+' zoom did not restore slots')
     o.range(70,420)
     if(batch.drawRange.count!==far)throw Error(key+' unstable range')
     o.range(4,420)
    }
    const sample=geo.attributes.color.array
    const positions=geo.attributes.position.array.slice(),normals=geo.attributes.normal.array.slice()
    sample.fill(1)
    fenceDepth(geo)
    let contact=0,open=0
    for(let j=0;j<sample.length;j+=3){
     const r=sample[j],b=sample[j+2]
     if(!(r>.29&&r<=sample[j+1]&&sample[j+1]<=b&&b<=1))throw Error(key+' invalid tint')
     if(r<.8)contact++
     if(r===1)open++
    }
    if(!contact||!open)throw Error(key+' uniform occlusion')
    const before=sample.slice()
    sample.fill(1)
    fenceDepth(geo)
    if(!sample.every((v,j)=>v===before[j])||
       !positions.every((v,j)=>v===geo.attributes.position.array[j])||
       !normals.every((v,j)=>v===geo.attributes.normal.array[j]))throw Error(key+' static geometry changed')
    geo.dispose()
    const state=new Float32Array(64+c.g.length)
    const stable=()=>o.local.children.filter(p=>!o.parts.includes(p)).map(p=>p.matrixWorld.elements.join(',')).join('|')
    o.local.updateMatrixWorld(true)
    const fixed=stable()
    for(let plane=0;plane<o.parts.length;plane++){
     const sample=t=>{
      state[0]=t;state[64+i]=t>=121?(plane?121:-121):0
      o.update(state);o.local.updateMatrixWorld(true)
      if(stable()!==fixed)throw Error(key+' wing moved with rail')
      return o.parts.map(r=>[r.position.y,r.position.z,r.rotation.z])
     }
     const initial=sample(120),moving=sample(141),rest=sample(258),again=sample(120)
     if(JSON.stringify(initial)!==JSON.stringify(again))throw Error(key+' seek failed')
     for(const [j,[y,z]] of initial.entries()){
      const expected=g.h-(!j&&g.l?.11:0)
      if(Math.abs(y-expected)>1e-5||Math.abs(z+j*g.l)>1e-5)throw Error(key+' wrong original height')
      if(j===plane){
       if(!(moving[j][0]<y&&moving[j][0]>.055&&moving[j][1]<z&&Math.abs(rest[j][0]-.055)<1e-5))throw Error(key+' drop')
      }else if(moving[j][0]!==y||rest[j][0]!==y)throw Error(key+' other rail moved')
     }
    }
    report[key]=o.parts.length
   }
  }
  return report
 })
 assert.deepEqual(errors,[])
 const expected=['athens','cable','alpine','iron','villa','glass','harbour','crescent','hall','royal','aqueduct','ionic','lattice','meander','drachma','pegasus','span','courtyard','caique','island','pergola','anthemion','style-0','style-3','style-4','style-5','style-6']
 for(const detail of ['compact','full']){
  const keys=Object.keys(results).filter(s=>s.split('/')[1]===detail)
  assert.deepEqual(new Set(keys.map(s=>s.split('/')[0])),new Set(expected))
 }
 assert.ok(Object.values(results).includes(2))
 console.log(Object.keys(results).length,'assemblies',Object.values(results).reduce((a,b)=>a+b,0),'independent pole drops and reverse seeks. All wings stationary.')
}finally{await browser.close()}
