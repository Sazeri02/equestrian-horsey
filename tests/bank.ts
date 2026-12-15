import * as T from 'three'
import assert from 'node:assert/strict'
import {bake} from '../web/mesh'
import {earth} from '../web/perimeter'
import {planting,stairways} from '../web/bank'
for(const low of [true,false]){
 const ground=new T.Group()
 earth(ground,-33.7,60.7,6.96,low,new T.Texture(),true)
 const ray=new T.Raycaster()
 let clearance=10
 for(const stair of stairways)for(let i=0;i<32;i++){
  for(const x of [-1.67,-.74,0,.74,1.67])for(const offset of [-.19,0,.19]){
   const z=3.14+i*.401+offset
   ray.set(new T.Vector3(stair+x,12,-z),new T.Vector3(0,-1,0))
   const hit=ray.intersectObject(ground)[0]
   assert.ok(hit)
   const margin=(i+1)*7.11/32-hit.point.y
   assert.ok(margin>.025,`${stair} step ${i} at ${x} / ${z} = ${margin}`)
   clearance=Math.min(clearance,margin)
  }
 }
 const plants=new T.Group()
 planting(plants,low)
 const foliage=(plants.children.at(-1) as T.Mesh).geometry
 const {position,normal,color}=foliage.attributes
 for(const attr of [position,normal,color])assert.ok(attr.array.every(Number.isFinite))
 let top=0
 for(let i=0;i<position.count;i++){
  const x=position.getX(i)
  for(const stair of stairways)assert.ok(Math.abs(x-stair)>1.83)
  if(position.getY(i)>6.37&&normal.getY(i)>.4)top++
 }
 assert.ok(top>500)
 bake(plants,true,28)
 const count=plants.children.reduce((n,o)=>n+(o as T.Mesh).geometry.index!.count/3,0)
 assert.ok(count<40000)
 console.log({low,clearance,count,top})
}
