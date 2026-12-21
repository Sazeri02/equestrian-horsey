// Test the final world-space triangles after the stone, colour and
// glazing batches have been merged. Each gate has a different centre.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await b.newPage()
 await page.route('**/aisle.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,">'}))
 for(const id of (process.env.SITES||'0,1,2,3,4,5,6,7,8,9').split(',')){
  await page.goto((process.env.BASE||'http://localhost:5173/')+'aisle.html')
  const stats=await page.evaluate(async ([site,low])=>{
   const {architecture}=await import('/web/architecture.ts')
   const {coursesAt,stops}=await import('/content/circuit.ts')
   const {withDetail}=await import('/web/mesh.ts')
   const T=await import('/node_modules/three/build/three.module.js')
   const tri=new T.Triangle(),box=new T.Box3(),bounds=new T.Box3()
   const blocked=[]
   let courses=0,faces=0
   for(const c of coursesAt(site)){
    const sc=new T.Scene(),x=c.g[0].p[0]
    const root=withDetail(low,()=>architecture(sc,site,c.night,x))
    const pieces=[...root.children,...sc.children.filter(o=>o.userData.glazing)]
    box.min.set(x-2.97,.035,60)
    box.max.set(x+2.97,4.468,81.1)
    let errors=0,depth=Infinity
    for(const m of pieces){
     const g=m.geometry,{position:p,normal,color}=g.attributes,idx=g.index.array
     if(color.count!==p.count||normal.count!==p.count)throw Error('Attribute shape')
     if(g.boundingBox&&!g.boundingBox.intersectsBox(box))continue
     for(let j=0;j<idx.length;j+=3){
      tri.a.fromBufferAttribute(p,idx[j])
      tri.b.fromBufferAttribute(p,idx[j+1])
      tri.c.fromBufferAttribute(p,idx[j+2])
      bounds.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
      faces++
      if(!Number.isFinite(bounds.max.y))throw Error('Nonfinite triangle')
      if(!box.intersectsBox(bounds)||!box.intersectsTriangle(tri))continue
      errors++
      depth=Math.min(depth,bounds.min.z-60)
     }
    }
    if(errors)blocked.push([c.id,x,errors,depth])
    courses++
   }
   return {city:stops[site].city,low,courses,faces,blocked}
  },[Number(id),process.env.LOW==='1'])
  console.log(JSON.stringify(stats))
  assert(stats.courses===11&&stats.faces>0)
  assert.deepEqual(stats.blocked,[])
 }
}finally{await b.close()}
