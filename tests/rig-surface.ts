import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cinematicModel} from '../web/detail'
import * as T from 'three'
const raw=readFileSync('public/thalia.glb')
const base=(await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')).scene
const start=performance.now(),full=cinematicModel(base),ms=performance.now()-start
const horse=(a:T.Group)=>a.getObjectByName('Thalia') as T.SkinnedMesh
const {geometry:g,skeleton:s}=horse(full)
assert.equal(horse(base).skeleton.bones.length,21)
const {skinIndex:ids,skinWeight:w,position:p}=g.attributes
const stats=s.bones.map(b=>({name:b.name,verts:0,max:0,total:0}))
let error=0
for(let i=0;i<p.count;i++){
 let sum=0
 for(let j=4*i;j<4*i+4;j++){
  const b=stats[ids.array[j]],v=w.array[j]
  assert(v>=0&&v<=1)
  if(v){b.verts++;b.max=Math.max(v,b.max);b.total+=v;sum+=v}
 }
 error=Math.max(error,Math.abs(sum-1))
}
const index=g.index!.array
const seen=new Set<number>()
const a=new T.Vector3(),b=a.clone(),c=a.clone()
let area=Infinity
for(let i=0;i<index.length;i+=3){
 a.fromBufferAttribute(p,index[i]);b.fromBufferAttribute(p,index[i+1]);c.fromBufferAttribute(p,index[i+2])
 area=Math.min(area,b.sub(a).cross(c.sub(a)).length()*500000)
 for(let j=0;j<3;j++){
  const u=index[i+j],v=index[i+(j+1)%3],key=u*p.count+v
  assert(!seen.has(key));seen.add(key)
 }
}
for(const key of seen)assert(seen.has((key%p.count)*p.count+Math.floor(key/p.count)))
console.log(JSON.stringify({vertices:p.count,triangles:index.length/3,bones:s.bones.length,ms,error,minAreaMM2:area,edges:seen.size/2,stats}))
assert.equal(p.count,175002);assert.equal(index.length,1050000);assert.equal(s.bones.length,205)
assert(error<1e-6&&area>0)
for(const row of stats)assert(row.max>.01&&row.verts>10,row.name)
