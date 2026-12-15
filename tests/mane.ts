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
   assert.ok(roots>55&&ends>20)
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
   assert.ok(travel>.02&&travel<.06)
   for(let j=0;j<ids.length;j+=3){
    a.fromArray(first,3*ids[j]);b.fromArray(first,3*ids[j+1]);c.fromArray(first,3*ids[j+2])
    minArea=Math.min(minArea,b.sub(a).cross(c.sub(a)).length()*5e5)
   }
   assert.ok(minArea>0)
   console.log({low,layer:hair.name,vertices:p.count,triangles:ids.length/3,roots,ends,travel,minArea})
  }
 }
 assert.equal(palettes.size,6)
 const braids=withDetail(low,()=>crest(new T.Group(),horse,true,low))
 assert.equal(braids.mane.children.length,2)
 for(const part of braids.mane.children as T.SkinnedMesh[]){
  assert.equal(part.skeleton,horse.skeleton)
  assert.equal(part.morphTargetInfluences,undefined)
 }
}
