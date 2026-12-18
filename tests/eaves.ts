import assert from 'node:assert/strict'
import * as T from 'three'
import {withDetail,bake} from '../web/mesh'
import {eaves} from '../web/eaves'

for(const low of [true,false])withDetail(low,()=>{
 const st=new T.Group(),top=1.59+14*.386
 for(let i=-3;i<=3;i++)eaves(st,10.5*i,top,i===-3,i===3)
 // Space for the last two rows, including the aisle railings.
 const audience=new T.Box3(new T.Vector3(-37,0,-15.45),new T.Vector3(37,top+1.32,-13))
 const piers=[]
 for(const piece of st.children){
  const bounds=new T.Box3().setFromObject(piece,true)
  assert.ok(!bounds.intersectsBox(audience))
  assert.ok(bounds.min.z>-16.03&&bounds.max.z< -13.8)
  assert.ok(bounds.min.x> -37&&bounds.max.x<37)
  if(bounds.min.y<top&&bounds.max.y>top+3&&piece.position.z===-15.63)
   piers.push(piece.position.x)
 }
 assert.deepEqual(piers,Array.from({length:15},(_,i)=>(i-7)*5.25))
 bake(st,true,32)
 let triangles=0
 for(const m of st.children){
  assert.ok(m instanceof T.Mesh)
  const g=m.geometry
  assert.ok(g.attributes.position.array.every(Number.isFinite))
  assert.equal(g.attributes.color.count,g.attributes.position.count)
  triangles+=g.index.count/3
 }
 // Account for the 14 cylindrical columns removed from the top rows.
 const previous=14*4*(low?7:12)
 assert.equal(triangles-previous,low?2612:2444)
 console.log({low,piers:piers.length,triangles})
})
