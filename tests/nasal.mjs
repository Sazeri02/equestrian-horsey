// Check the rest and expanded nasal wing, pole, UV seam and fixed edge.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const data=await p.evaluate(async()=>{
  const {nasalWing,muzzle}=await import('/web/features.ts')
  const {Vector3,Group,RepeatWrapping}=await import('/node_modules/three/build/three.module.js')
  const a=new Vector3(),b=a.clone(),c=a.clone(),base=a.clone(),end=a.clone()
  let faces=0,minDot=1,minArea=Infinity,unitError=0,gap=0,edge=0,travel=0
  const tones=new Set()
  const {nose}=muzzle(new Group(),1,false)
  const {normalMap:map,roughnessMap:film,specularIntensityMap}=nose.getObjectByName('Nasal wing').material
  if(film!==specularIntensityMap||[map,film].some(t=>t.wrapS!==RepeatWrapping||!t.generateMipmaps))throw Error('Invalid surface maps')
  const {width,height,data}=map.image
  let normalError=0,rough=0,dry=0,deep=0,minGain=Infinity,maxGain=0
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const k=(j*width+i)*4
   const n=a.fromArray(data,k).addScalar(-128).divideScalar(127)
   normalError=Math.max(normalError,Math.abs(n.length()-1))
   const value=film.image.data[k+1]/255
   if(j===Math.floor(height*.425))rough+=value/width
   if(j===Math.floor(height*.68))dry+=value/width
   if(j<height*.21)deep=Math.max(deep,film.image.data[k+3]/255)
  }
  for(let mount=0;mount<6;mount++)for(const side of [-1,1])for(const low of [true,false]){
   const g=nasalWing(side,low,mount),nx=low?24:72,ny=low?14:38
   const {position:p,normal:n,color}=g.attributes
   const q=g.morphAttributes.position[0],m=g.morphAttributes.normal[0]
   tones.add(a.fromBufferAttribute(color,p.count-1).toArray().join())
   for(let i=0;i<p.count;i++){
    for(const normals of [n,m])unitError=Math.max(unitError,Math.abs(1-a.fromBufferAttribute(normals,i).length()))
    const d=a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,i))
    if(i>=(nx+1)*ny)edge=Math.max(edge,d)
    travel=Math.max(travel,d)
   }
   for(const attr of [p,n,q,m])for(let j=0;j<=ny;j++){
    const k=j*(nx+1)
    gap=Math.max(gap,a.fromBufferAttribute(attr,k).distanceTo(b.fromBufferAttribute(attr,k+nx)))
   }
   // Measure the entrance at the inside of the roll by summing
   // directed triangles around the moving ring, including half breath.
   const first=Math.round(ny/3)*(nx+1)
   let initial=0,last=0
   for(let step=0;step<=8;step++){
    const d=new Vector3()
    const vertex=(v,k)=>v.fromBufferAttribute(p,k).lerp(c.fromBufferAttribute(q,k),step/8)
    for(let j=first;j<first+nx;j++)d.add(vertex(a,j).cross(vertex(b,j+1)))
    const area=d.length()/2
    if(step===0)initial=area
    if(!(area>last))throw Error('Opening narrows when flared')
    last=area
   }
   minGain=Math.min(minGain,last/initial);maxGain=Math.max(maxGain,last/initial)
   const indices=g.index.array
   function face(attr,i,result){
    a.fromBufferAttribute(attr,indices[i])
    b.fromBufferAttribute(attr,indices[i+1]).sub(a)
    c.fromBufferAttribute(attr,indices[i+2]).sub(a)
    result.crossVectors(b,c)
    minArea=Math.min(minArea,result.length()*.5)
    result.normalize()
   }
   for(let i=0;i<indices.length;i+=3){
    face(p,i,base)
    face(q,i,end)
    minDot=Math.min(minDot,base.dot(end))
    faces++
   }
  }
  return {faces,minArea,minDot,unitError,gap,edge,travel,tones:tones.size,normalError,rough,dry,deep,minGain,maxGain}
 })
 console.log(data)
 assert.ok(data.normalError<.007&&data.rough<.46&&data.dry>.58&&data.deep<.03)
 assert.ok(data.minGain>1.2&&data.maxGain<1.6)
 assert.equal(data.tones,6)
 assert.equal(data.faces,12*(24*27+72*75))
 assert.ok(data.gap<1e-8&&data.edge===0&&data.unitError<1e-6)
 assert.ok(data.minArea>1e-10&&data.minDot>0)
 assert.ok(data.travel>.005&&data.travel<.014)
}finally{await browser.close()}
