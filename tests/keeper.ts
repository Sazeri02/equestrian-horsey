import * as T from 'three'
import assert from 'node:assert/strict'
import {withDetail} from '../web/mesh'
import {reinEnd} from '../web/keeper'

for(const low of [true,false])for(const side of [-1,1]){
 const parent=new T.Group()
 const fit=withDetail(low,()=>reinEnd(parent,side,low))
 const holder=parent.children[0]
 assert.equal(holder.children.length,1)
 const g=(holder.children[0] as T.Mesh).geometry
 const mid=((low?3:6)+2)*8
 const {position,normal}=g.attributes
 assert.ok(normal.getX(mid)<-.75)
 assert.ok(position.getX(mid+3)<-.005,'Wire clearance')
 const a=new T.Vector3(.002,.05,side*.06)
 const visit=(i:number)=>{
  const b=new T.Vector3(-.11,.022*Math.sin(i*.1),side*.014*Math.cos(i*.2)).add(a)
  fit(a,b)
  assert.ok(holder.position.equals(a))
  assert.ok(new T.Vector3(1,0,0).applyQuaternion(holder.quaternion).distanceTo(b.sub(a).normalize())<1e-8)
  return holder.quaternion.clone()
 }
 const turns=Array.from({length:300},(_,i)=>visit(i))
 for(let i=299;i>=0;i--)assert.ok(turns[i].equals(visit(i)))
 console.log({low,side,vertices:position.count,triangles:g.index!.count/3})
}
