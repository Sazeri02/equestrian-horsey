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
 const palettes=new Set<string>()
 for(const [i] of grooming.entries()){
  const {mane,set}=crest(new T.Group(),horse,false,low,i)
  assert.equal(mane.children.length,1)
  const hair=mane.children[0] as T.SkinnedMesh,g=hair.geometry
  assert.equal(hair.skeleton,horse.skeleton)
  const {position:p,skinWeight:w,uv,color}=g.attributes
  palettes.add(Array.from(color.array.slice(0,3)).join(','))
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
  assert.ok(roots>250&&ends>20)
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
  console.log({low,vertices:p.count,triangles:ids.length/3,roots,ends,travel,minArea})
 }
 assert.equal(palettes.size,6)
 const braids=withDetail(low,()=>crest(new T.Group(),horse,true,low))
 assert.equal(braids.mane.children.length,2)
 for(const part of braids.mane.children as T.SkinnedMesh[]){
  assert.equal(part.skeleton,horse.skeleton)
  assert.equal(part.morphTargetInfluences,undefined)
 }
}
