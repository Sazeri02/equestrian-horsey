// Verify both corners, full closure and the moving lid edges on both rigs.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const data=await p.evaluate(async()=>{
  const {eyeUnit}=await import('/web/features.ts')
  const {Group,Vector3}=await import('/node_modules/three/build/three.module.js')
  const upper=new Vector3(),lower=new Vector3()
  let samples=0,gap=0,inversion=0,minDepth=Infinity
  for(let mount=0;mount<6;mount++)for(const side of [-1,1])for(const low of [true,false]){
   const root=new Group(),blink=eyeUnit(root,side,low,mount)
   const [lens,top,bottom]=root.children[0].children
   const columns=lens.geometry.attributes.position.count/(low?9:19)
   for(let k=0;k<=100;k++){
    blink(k/100)
    for(let i=0;i<columns;i++){
     top.getVertexPosition(i,upper)
     bottom.getVertexPosition(i,lower)
     if(k===100||i===0||i===columns-1)gap=Math.max(gap,upper.distanceTo(lower))
     inversion=Math.max(inversion,lower.y-upper.y)
     for(const v of [upper,lower]){
      const surface=.019-.013*(v.x/.042)**2-.009*(v.y/.027)**2
      minDepth=Math.min(minDepth,v.z*side-surface)
     }
     samples++
    }
   }
  }
  return {samples,gap,inversion,minDepth}
 })
 console.log(data)
 assert(data.gap<1e-7&&data.inversion<1e-7&&data.minDepth>.0006)
}finally{await browser.close()}
