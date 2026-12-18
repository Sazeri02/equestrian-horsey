import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const rows=await p.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {lightBank}=await import('/web/floodlights.ts')
  const scene=new T.Scene(),tower=new T.Group()
  scene.add(tower)
  for(const x of [-50,50])for(const z of [-57,57])lightBank(scene,tower,x,z)
  return scene.children.filter(o=>o.name==='Bank glow').map(o=>{
   const c=o.material.map.image,p=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   const alpha=(x,y)=>p[4*(y*c.width+x)+3]
   const samples=Array.from({length:12},(_,j)=>{
    const a=j*Math.PI/6
    return alpha(Math.floor(128+32*17/25*Math.cos(a)),Math.floor(128+32*Math.sin(a)))
   })
   // Sample the transverse falloff between rays in world units.
   const mist=[3,6,10,15,21,22.1].map(m=>alpha(128,Math.min(255,Math.floor(128+256*m/o.scale.y))))
   return {samples,mist,edge:alpha(0,0),write:o.material.depthWrite}
  })
 })
 console.log(rows[0])
 assert.equal(rows.length,4)
 for(const r of rows){
  assert.equal(r.write,false);assert.equal(r.edge,0)
  assert.ok(r.mist[2]>15&&r.mist[2]<48&&r.mist[3]>4)
  assert.ok(r.mist[5]===0)
  for(let i=1;i<5;i++)assert.ok(r.mist[i]<r.mist[i-1])
  for(let i=0;i<12;i+=2)assert(r.samples[i]>r.samples[i+1]+25)
 }
}finally{await b.close()}
