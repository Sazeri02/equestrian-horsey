import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {guard,definition} from '../web/guard'
import {mountBody} from '../web/conformation'
import {respiration} from '../web/ribcage'
import {hinge} from '../web/pelvis'
import {blades} from '../web/scapula'

const data=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
const source=horse.geometry
const p=new T.Vector3(),q=p.clone(),n=p.clone()
let rootsTested=0,maxGap=0,error=0,peak=0
for(let mount=0;mount<6;mount++){
 const g=horse.geometry=definition(mountBody(source,mount).clone())
 const {hair,roots}=guard(horse,new T.Color(),p)
 function setup(mesh:T.SkinnedMesh){
  const rotate=hinge(mesh),slide=blades(mesh),draw=respiration(mesh)
  return (v:number)=>{
   rotate(new T.Vector3(.033,-.016,.022));slide(-1,.32);slide(1,.57)
   draw(v)
   assert.deepEqual(mesh.morphTargetInfluences,[.033,-.016,.022,.32,.57,v])
  }
 }
 const body=setup(horse),strands=setup(hair)
 const {position:pos,normal}=g.attributes
 const d=g.morphAttributes.position!.at(-1)!,dn=g.morphAttributes.normal!.at(-1)!
 for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i)
  const f=Math.exp(-(((p.x+.05)/.53)**2+((p.y-1.16)/.38)**2))
  q.fromBufferAttribute(d,i)
  peak=Math.max(peak,q.length())
  error=Math.max(error,q.distanceTo(p.set(0,-.003*f,.019*f*p.z)))
  n.fromBufferAttribute(normal,i)
  q.fromBufferAttribute(dn,i)
  assert.ok(Math.abs(n.dot(q))<1e-6&&q.length()<.05)
 }
 for(const v of [0,-1,.66,1,-.28,0]){
  body(v);strands(v)
  for(let j=0;j<roots.length;j++){
   maxGap=Math.max(maxGap,horse.getVertexPosition(roots[j],p).distanceTo(hair.getVertexPosition(j*3,q)))
   rootsTested++
  }
 }
 hair.removeFromParent()
}
console.log({rootsTested,maxGap,error,peak})
assert.ok(maxGap<1e-6&&error<1e-8&&peak>.006&&peak<.01)
