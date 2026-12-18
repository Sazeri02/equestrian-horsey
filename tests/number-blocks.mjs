import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/numbers.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'numbers.html')
 const report=await page.evaluate(async()=>{
  const {obstacle}=await import('/web/venue.ts')
  const {coursesAt,visit}=await import('/content/circuit.ts')
  const {label}=await import('/content/courses.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const seen=new Set()
  let total=0,gap=Infinity
  for(const low of [true,false])for(const site of [0,1])for(const course of coursesAt(site)){
   const c=visit(course,site,0,low,low&&!site)
   for(const [i,g] of c.g.entries()){
    if(g.k!==1)continue
    const name='Fence number '+label(g)
    const {local}=withDetail(low,()=>obstacle(new T.Scene(),c,g,i,low))
    const sign=local.getObjectByName(name)
    if(site){
     if(sign||local.userData.numberFoot)throw Error('Non-Athens '+name)
     continue
    }
    if(!sign||sign.position.distanceTo(local.userData.numberFoot)>1e-5)throw Error(name)
    const geo=sign.geometry
    geo.computeBoundingBox()
    const b=geo.boundingBox.clone().translate(sign.position)
    if(b.min.x-g.w/2<.50||b.min.y!==0||b.max.y>.6)throw Error('Extent '+name)
    const p=new T.Vector3(),n=new T.Vector3(),matrix=new T.Matrix4()
    local.updateWorldMatrix(true,true)
    const inverse=local.matrixWorld.clone().invert()
    local.traverse(o=>{
     if(!o.isMesh||o===sign)return
     matrix.multiplyMatrices(inverse,o.matrixWorld)
     const v=o.geometry.attributes.position
     for(let i=0;i<v.count;i++){
      p.fromBufferAttribute(v,i).applyMatrix4(matrix)
      if(p.x<b.min.x||p.x>b.max.x||p.y>b.max.y)continue
      if(p.z>=b.min.z)throw Error('Overlap '+[name,c.id,low,p.toArray()])
      gap=Math.min(gap,b.min.z-p.z)
     }
    })
    const {normal,uv}=geo.attributes
    if(normal.array.some(v=>!Number.isFinite(v))||geo.index.count!==516)throw Error('Geometry '+name)
    for(let i=0;i<4;i++){
     const face=i*8+3*32
     const a=i*Math.PI/2
     if(n.fromBufferAttribute(normal,face).dot(new T.Vector3(Math.sin(a),0,Math.cos(a)))<.96)throw Error('Winding '+name)
     if(uv.getX(face)!==0||uv.getX(face+1)!==1||uv.getY(face)!==0||uv.getY(face+2)!==1)throw Error('Orientation '+name)
    }
    seen.add(label(g))
    total++
   }
  }
  return {total,gap,labels:[...seen]}
 })
 console.log(report)
 assert.deepEqual(errors,[])
 assert(report.gap>.005&&report.total>200&&report.labels.some(k=>k.endsWith('C')))
}finally{await browser.close()}
