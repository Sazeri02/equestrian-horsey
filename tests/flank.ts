// Isolate corrective motion from the limb chain. Compare the same directed
// edges on either flank while the breath and stride waves sweep the ribs.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {drivers} from '../web/muscle'
const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
const {skeleton,geometry}=horse,{position:p,skinIndex:ids,skinWeight:w}=geometry.attributes
const move=drivers(skeleton)!
const index=geometry.index!.array
const affected=new Set<number>(),edges:number[]=[]
const within=(i:number)=>p.getX(i)>-.59&&p.getX(i)<-.21&&p.getY(i)>.99&&p.getY(i)<1.41&&Math.abs(p.getZ(i))>.21
for(let j=0;j<index.length;j++){
 const a=index[j],b=index[j%3===2?j-2:j+1]
 if(a>=b||!within(a)||!within(b))continue
 affected.add(a);affected.add(b);edges.push(a,b)
}
const offsets=new Float64Array(p.count*3)
const max=[0,0],peak=[0,0],jumps=[0,0]
for(const b of skeleton.bones)b.matrix.identity()
for(let n=0;n<64;n++){
 const phase=n*Math.PI/32
 move(Math.sin(phase),.3,.14,1,n/60,phase,1)
 for(const i of affected){
  const j=i*3
  offsets[j]=offsets[j+1]=offsets[j+2]=0
  for(let k=i*4;k<i*4+4;k++){
   const m=skeleton.bones[ids.array[k]].matrix.elements
   for(let h=0;h<3;h++)offsets[j+h]+=1000*m[12+h]*w.array[k]
  }
  const side=Number(p.getZ(i)>0)
  peak[side]=Math.max(peak[side],Math.hypot(offsets[j],offsets[j+1],offsets[j+2]))
 }
 for(let j=0;j<edges.length;j+=2){
  const a=3*edges[j],b=3*edges[j+1],side=Number(p.getZ(edges[j])>0)
  const d=Math.hypot(offsets[a]-offsets[b],offsets[a+1]-offsets[b+1],offsets[a+2]-offsets[b+2])
  max[side]=Math.max(max[side],d)
  if(d>4)jumps[side]++
 }
}
console.log({vertices:affected.size,edges:edges.length/2,max,peak,jumps})
assert(affected.size>1000&&peak.every(x=>x>4))
assert(max.every(x=>x<7)&&jumps[0]+jumps[1]<900)
