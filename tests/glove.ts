import assert from 'node:assert/strict'
import * as T from 'three'
import {ridingGlove} from '../web/grip'

for(const low of [false,true])for(const side of [-1,1]){
 const root=new T.Group()
 const {pose,chains,lengths,fingers}=ridingGlove(root,side,low,side===1)
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),d=a.clone()
 let min=Infinity,inverted=0,area=Infinity,count=0
 const check=(part:T.Mesh)=>{
  const {position,normal}=part.geometry.attributes,idx=part.geometry.index!.array
  for(let j=0;j<idx.length;j+=3){
   a.fromBufferAttribute(position,idx[j])
   b.fromBufferAttribute(position,idx[j+1])
   c.fromBufferAttribute(position,idx[j+2])
   b.sub(a).cross(c.sub(a))
   const length=b.length()
   area=Math.min(area,length*5e5)
   c.fromBufferAttribute(normal,idx[j])
   c.add(d.fromBufferAttribute(normal,idx[j+1]))
   c.add(d.fromBufferAttribute(normal,idx[j+2]))
   const dot=b.normalize().dot(c.normalize())
   if(dot<0)inverted++
   min=Math.min(min,dot);count++
  }
 }
 check(root.getObjectByName('Glove back') as T.Mesh)
 const sample=(p:number,t:number)=>{
  pose(p,t)
  for(const [i,q] of chains.entries())for(let k=0;k<3;k++)
   assert.ok(Math.abs(q[k].distanceTo(q[k+1])-lengths[i][k])<1e-7)
  check(fingers)
 }
 sample(.47,0)
 const closed=fingers.geometry.attributes.position.array.slice()
 // Compare each distal direction to its closed and open axes. At
 // half transfer the thumb should lead and the little finger trail.
 const directions=(open:number)=>{
  pose(.68,open)
  return chains.map(q=>q[3].clone().sub(q[2]).normalize())
 }
 const start=directions(0),half=directions(.5),end=directions(1)
 const progress=half.map((v,i)=>v.angleTo(start[i])/end[i].angleTo(start[i]))
 assert(progress[4]>progress[0]&&progress[0]>progress[1]&&progress[1]>progress[2]&&progress[2]>progress[3])
 assert(progress[3]>.20&&progress[4]<.80)
 console.log({progress})
 for(let j=0;j<=24;j++){
  sample(j/24,0)
  sample(.68,j/24)
 }
 sample(.47,0)
 assert.deepEqual(fingers.geometry.attributes.position.array,closed)
 console.log({low,side,count,area,inverted,min})
 assert.ok(area>.02&&min>.65&&inverted===0)
}
