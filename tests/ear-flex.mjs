// With the Vite server running, sample the two extremes as well
// as neutral. Exercise both the opaque shell and its transparent fringe.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const result=await p.evaluate(async()=>{
  const {earUnit}=await import('/web/features.ts')
  const {T:{Group,Vector3}}=await import('/tests/lens-chart.ts')
  const maps=new Map()
  let samples=0,triangles=0,alignment=1,max=0,base=0,tip=1
  const a=new Vector3(),u=a.clone(),v=a.clone(),n=a.clone()
  for(let mount=0;mount<6;mount++)for(const side of [-1,1])for(const low of [true,false]){
   const ear=earUnit(new Group(),side,low,mount)
   const image=ear.children[0].material.map.image
   if(maps.has(side)&&maps.get(side)!==image)throw Error('Ear nap must be shared across mounts')
   maps.set(side,image)
   if(ear.children.length!==(low?1:2))throw Error('Missing hair or skin')
   for(const o of ear.children){
    const g=o.geometry,p=g.attributes.position,idx=g.index.array
    const face=(i,j,k,w)=>{
     o.morphTargetInfluences[0]=w
     o.getVertexPosition(i,a);o.getVertexPosition(j,u);o.getVertexPosition(k,v)
     return u.sub(a).cross(v.sub(a)).normalize()
    }
    for(const w of [-1,-.5,.5,1]){
     o.morphTargetInfluences[0]=w
     for(let k=0;k<p.count;k++){
      const d=o.getVertexPosition(k,a).distanceTo(u.fromBufferAttribute(p,k))
      max=Math.max(max,d)
      if(u.y<=.048)base=Math.max(base,d)
      if(u.y>.188&&Math.abs(w)===1)tip=Math.min(tip,d)
      samples++
     }
     for(let k=0;k<idx.length;k+=3){
      const i=idx[k],j=idx[k+1],l=idx[k+2]
      n.copy(face(i,j,l,0))
      if(n.lengthSq()<.5)continue
      alignment=Math.min(alignment,n.dot(face(i,j,l,w)))
      triangles++
     }
    }
   }
  }
  // Average blocks explicitly so browser resampling choices do not
  // change this check of the lower mips used in the riding camera.
  const [left,right]=[-1,1].map(side=>{
   const pixels=maps.get(side).getContext('2d').getImageData(96,16,192,480).data
   const result=new Float32Array(32*60)
   for(let i=0;i<pixels.length/4;i++){
    result[Math.floor(i/1536)*32+Math.floor(i%192/6)]+=pixels[4*i]/48
   }
   return result
  })
  const difference=left.reduce((sum,x,i)=>sum+Math.abs(x-right[i]),0)/left.length
  return {samples,triangles,alignment,max,base,tip,difference}
 })
 console.log(result)
 assert(result.difference>2&&result.difference<34)
 assert(result.samples>100000&&result.triangles>100000)
 assert(result.base===0&&result.tip>.009&&result.max<.012&&result.alignment>.94)
}finally{await b.close()}
