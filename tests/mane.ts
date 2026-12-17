import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {crest} from '../web/mane'
import {withDetail,V} from '../web/mesh'
import {grooming} from '../web/groom'

for(const low of [true,false]){
 const bytes=readFileSync('public/thalia'+(low?'-lite':'')+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const horse=scene.getObjectByName('Thalia') as T.SkinnedMesh
 // Probe the rest skin under the solid sheet. Use the unskinned source
 // in bind space so a future crest correction is checked against the mesh.
 const skin=new T.Mesh(horse.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster(V(0,2.4,0),V(0,-1,0))
 const palettes=new Set<string>()
 for(const [i] of grooming.entries()){
  const {mane,set}=crest(new T.Group(),horse,false,low,i)
  const layers=mane.children as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>[]
  assert.deepEqual(layers.map(m=>m.name),['Swept mane','Crest filaments'])
  assert.equal(layers.reduce((n,m)=>n+m.geometry.attributes.position.count,0),low?4121:9823)
  assert.equal(layers.reduce((n,m)=>n+m.geometry.index!.count/3,0),low?4584:11304)
  assert.ok(layers[0].material.depthWrite&&!layers[1].material.depthWrite&&!layers[1].castShadow)
  assert.ok(layers[1].material.transparent)
  if(!i){
   const sheet=layers[0].geometry
   const {position:p,uv}=sheet.attributes
   const stride=low?13:19
   const relief=layers[0].material.normalMap!
   assert(relief.generateMipmaps&&relief.minFilter===T.LinearMipmapLinearFilter)
   assert.equal(relief.colorSpace,T.NoColorSpace)
   const {data,width,height}=relief.image as {data:Uint8Array,width:number,height:number}
   let across=0,along=0
   for(let y=1;y<height;y++)for(let x=1;x<width;x++){
    const k=4*(x+y*width)
    assert(Math.abs(Math.hypot(data[k]-128,data[k+1]-128,data[k+2]-128)-127)<1)
    assert(data[k+2]>195)
    across+=Math.abs(data[k]-data[k-4])
    along+=Math.abs(data[k]-data[k-4*width])
   }
   assert(across>width*height*8&&across>along*3)
   const clearance:number[]=[]
   for(let col=0;col<=(low?66:112);col+=3){
    for(let k=col*stride;k<(col+1)*stride;k++){
     const x=p.getX(k),z=p.getZ(k)
     if(x<.55||x>.91||uv.getY(k)<.34||uv.getY(k)>.63)continue
     ray.ray.origin.set(x,2.4,z)
     const hit=ray.intersectObject(skin,false)[0]
     assert(hit)
     clearance.push(p.getY(k)-hit.point.y)
    }
   }
   clearance.sort((a,b)=>a-b)
   const mid=clearance[Math.floor(clearance.length/2)],max=clearance.at(-1)!
   console.log('Clearance',low,clearance.length,clearance[0],mid,max)
   assert(clearance.length>50&&clearance[0]>.003&&mid<.022&&max<.033)
  }
  const peak=layers.map(h=>{
   let at=0,max=0
   for(let ms=-130;ms<=350;ms++){
    set(1,8,.6,ms*.001)
    const weights=h.morphTargetInfluences!
    assert.ok(weights.every(x=>x>=0&&x<=1))
    if(weights[1]>max){at=ms;max=weights[1]}
   }
   return at
  })
  assert.deepEqual(peak,[79,123])
  for(const hair of layers){
   const g=hair.geometry
   assert.equal(hair.skeleton,horse.skeleton)
   const {position:p,skinWeight:w,uv,color}=g.attributes
   if(hair===layers[0])palettes.add(Array.from(color.array.slice(0,3)).join(','))
   if(i)continue
   const a=V(),b=V(),c=V(),ids=g.index!.array
   let roots=0,ends=0,travel=0,minArea=Infinity
   for(let k=0;k<p.count;k++){
    assert.ok(Math.abs(w.getX(k)+w.getY(k)+w.getZ(k)-1)<1e-6)
    assert.ok(uv.getX(k)>=0&&uv.getX(k)<=1&&uv.getY(k)>=0&&uv.getY(k)<=1)
    for(const normal of g.morphAttributes.normal)assert.ok(Number.isFinite(a.fromBufferAttribute(normal,k).length()))
    if(uv.getY(k)===0){
     for(const motion of g.morphAttributes.position)assert.equal(a.fromBufferAttribute(motion,k).length(),0)
     roots++
    }
    if(uv.getY(k)>.89)ends++
   }
   if(hair===layers[0]){
    assert.equal(roots,low?67:113)
    assert.equal(color.itemSize,3)
    assert.ok(Math.max(...Array.from({length:p.count},(_,k)=>uv.getY(k)))<.79)
   }else{
    const {uv1}=g.attributes
    const rows=low?13:19,locks=low?125:202
    assert.equal(roots,2*locks)
    assert.ok(ends>20)
    assert.equal(p.count,2*rows*locks)
    assert.equal(color.itemSize,4)
    const map=hair.material.alphaMap!
    assert.ok(map.channel===1&&map.generateMipmaps)
    const {data,width,height}=map.image as {data:Uint8Array,width:number,height:number}
    for(let y=0;y<height;y++){
     assert.ok(data[4*y*width+1]<8&&data[4*((y+1)*width-1)+1]<8)
     assert.ok(data[4*(y*width+width/2)+1]>70)
    }
    for(let k=0;k<p.count;k+=2*rows){
     for(let j=0;j<rows;j++){
      const left=k+2*j,right=left+1
      const opacity=color.getW(left)
      assert.equal(uv1.getX(left),0);assert.equal(uv1.getX(right),1)
      assert.ok(Math.abs(uv1.getY(left)-j/(rows-1))<1e-6)
      assert.equal(opacity,color.getW(right))
      assert.ok(opacity>=0&&opacity<.95)
      if(j===0)assert(opacity<.06)
      if(j===(low?2:3))assert(opacity>.25)
      if(j===rows-1)assert.equal(opacity,0)
      else if(j===Math.floor(rows*.6))assert.ok(opacity>.33)
      else if(j>rows*.8)assert.ok(opacity<color.getW(left-2))
     }
    }
   }
   const sample=(time:number)=>{
    set(time,8,.7,.079)
    const positions=new Float32Array(p.count*3)
    for(let j=0;j<p.count;j++){
     hair.getVertexPosition(j,a).toArray(positions,j*3)
     travel=Math.max(travel,a.distanceTo(b.fromBufferAttribute(p,j)))
    }
    return positions
   }
   const first=sample(1)
   assert.notDeepEqual(sample(3.7),first)
   assert.deepEqual(sample(1),first)
   if(hair===layers[0])assert.ok(travel>.014&&travel<.023)
   else assert.ok(travel>.025&&travel<.06)
   for(let j=0;j<ids.length;j+=3){
    a.fromArray(first,3*ids[j]);b.fromArray(first,3*ids[j+1]);c.fromArray(first,3*ids[j+2])
    minArea=Math.min(minArea,b.sub(a).cross(c.sub(a)).length()*5e5)
   }
   assert.ok(minArea>0)
   console.log({low,layer:hair.name,vertices:p.count,triangles:ids.length/3,roots,ends,travel,minArea})
  }
 }
 assert.equal(palettes.size,6)
 // The close rolled bundles use one solid draw at both settings.
 for(const [mount] of grooming.entries()){
  for(const dress of [false,true]){
   const braids=withDetail(low,()=>crest(new T.Group(),horse,dress,low,mount,true))
   if(!dress&&mount!==1&&mount!==3){
    assert(braids.mane.getObjectByName('Swept mane'))
    continue
   }
   assert.equal(braids.mane.children.length,1)
   const part=braids.mane.getObjectByName('Button plaits') as T.SkinnedMesh
   assert.equal(part.skeleton,horse.skeleton)
   assert.equal(part.morphTargetInfluences,undefined)
   const {position:p,normal,skinWeight:w}=part.geometry.attributes
   const count=mount===3?12:13,sides=low?5:7,step=(sides+1)*(4+3*(low?11:19))
   assert.equal(p.count,count*step)
   assert(part.geometry.index!.count/3<(low?4584:11304))
   const a=V(),b=V(),c=V()
   let min=Infinity,max=-Infinity
   for(let j=0;j<p.count;j++){
    assert(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)-1)<1e-6)
    assert(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<1e-5)
    if(j%(sides+1)===0){
     for(const attr of [p,normal])assert(a.fromBufferAttribute(attr,j).distanceTo(b.fromBufferAttribute(attr,j+sides))<1e-6)
    }
   }
   for(let i=0;i<count;i++){
    const j=i*step
    a.set(0,0,0)
    for(let l=0;l<sides;l++)a.add(b.fromBufferAttribute(p,j+l))
    a.divideScalar(sides)
    ray.ray.origin.set(a.x,2.4,a.z)
    const hit=ray.intersectObject(skin,false)[0]
    assert(hit)
    const depth=hit.point.y-a.y
    min=Math.min(min,depth);max=Math.max(max,depth)
    assert(depth>.006&&depth<.021)
   }
   // The first ring starts on the +x side of each root.
   assert(a.fromBufferAttribute(normal,0).x>0)
   const ids=part.geometry.index!.array
   for(let i=0;i<ids.length;i+=3){
    a.fromBufferAttribute(p,ids[i]);b.fromBufferAttribute(p,ids[i+1]);c.fromBufferAttribute(p,ids[i+2])
    assert(b.sub(a).cross(c.sub(a)).length()>1e-10)
   }
   if(dress)console.log({low,mount,count,triangles:ids.length/3,min,max})
  }
 }
}
