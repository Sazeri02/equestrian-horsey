import assert from 'node:assert/strict'
import * as T from 'three'
import {withDetail} from '../web/mesh'
import {gateSteward,stewardPose} from '../web/steward'

for(const low of [true,false]){
 const parent=new T.Group(),pose=withDetail(low,()=>gateSteward(parent))
 const root=parent.getObjectByName('Gate steward')!
 const parts:T.Mesh[]=[]
 root.traverse(o=>{if(o instanceof T.Mesh)parts.push(o)})
 assert.equal(parts.length,6)
 const s=new Float32Array(64),box=new T.Box3()
 s[1]=-30;s[2]=-54
 const sample=(tick:number)=>{
  s[0]=tick;pose(s,-30);parent.updateMatrixWorld(true)
  return parts.map(o=>o.matrixWorld.elements.slice())
 }
 const target=sample(86)
 let last=new T.Vector3(),speed=0,min=Infinity,max=0
 const point=new T.Vector3()
 for(let i=0;i<=480;i++){
  sample(i)
  const hand=root.getObjectByName('Signal hand')!
  point.set(.16,0,0).applyMatrix4(hand.matrixWorld)
  if(i)speed=Math.max(speed,last.distanceTo(point)*120)
  last.copy(point)
  min=Math.min(min,point.y);max=Math.max(max,point.y)
  assert(point.x>1.2&&point.x<2.8)
  if(i%10===0){
   box.setFromObject(root,true)
   assert(box.min.y>=0&&box.max.y<2.28)
  }
 }
 const triangles=parts.reduce((n,m)=>n+m.geometry.index!.count/3,0)
 console.log({low,triangles,speed,min,max})
 assert(max>1.75&&min<1.04&&speed<2.5)
 assert.deepEqual(target,sample(86))
}
const left=stewardPose(30,-4,-8),right=stewardPose(30,4,-8)
assert(left.heading>0&&right.heading<0)
