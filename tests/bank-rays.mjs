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
    return alpha(Math.floor(128+62*17/25*Math.cos(a)),Math.floor(128+62*Math.sin(a)))
   })
   return {samples,edge:alpha(0,0),write:o.material.depthWrite}
  })
 })
 console.log(rows[0])
 assert.equal(rows.length,4)
 for(const r of rows){
  assert.equal(r.write,false);assert.equal(r.edge,0)
  for(let i=0;i<12;i+=2)assert(r.samples[i]>r.samples[i+1]+25)
 }
}finally{await b.close()}
