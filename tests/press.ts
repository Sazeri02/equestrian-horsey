import assert from 'node:assert/strict'
import * as T from 'three'
import {photographers} from '../web/press'
import {withDetail} from '../web/mesh'
import {handFlags} from '../web/hand-flags'
import {terraces,type Patron} from '../web/terrace'
import {schooling} from '../content/courses'

for(const low of [true,false])withDetail(low,()=>{
 const sc=new T.Scene(),update=photographers(sc)
 const lenses=sc.children.filter(m=>m.name==='Long lens')
 assert.equal(lenses.length,18)
 const state=new Float32Array(100)
 const bounds=new T.Box3(),direction=new T.Vector3(),target=new T.Vector3()
 for(const x of [-44,0,44])for(const z of [-59,0,59]){
  state[1]=x;state[2]=-z;state[17]=z<0?1.5:0
  update(state)
  for(const m of lenses){
   bounds.setFromObject(m,true)
   const extent=[Math.abs(bounds.min.x),Math.abs(bounds.max.x)]
   assert.ok(Math.min(...extent)>45.25&&Math.max(...extent)<47.88,'Lens left the paved area')
   m.getWorldDirection(direction)
   target.set(x,m.position.y,z).sub(m.position).normalize()
   const aim=direction.dot(target)
   assert.ok(aim>.9)
   if(!x&&!z)assert.ok(aim>.99999)
  }
 }
 const people:Patron[]=Array.from({length:4},(_,k)=>({
  x:k*2,y:3,z:-5,yaw:0,size:.95,width:1,kind:k,shirt:0,phase:k,lean:.2,shade:1,row:7,team:k
 }))
 const stands=[{x:0,z:-5,people}]
 terraces(sc,schooling,low,stands)
 const waving=handFlags(sc,stands,schooling)!
 const flags=sc.getObjectByName('Hand flags') as T.Mesh
 assert.equal(flags.userData.count,4)
 const p=flags.geometry.attributes.position
 for(const tick of [0,123,531,750,2000,0]){
  state[0]=tick;waving(state)
  let i=0
  for(const person of people){
   const bounds=flags.geometry.userData.flagRuns[person.team!]
   assert.equal(bounds.start,6*i/4)
   const grip=person.grip!
   assert.ok(grip)
   for(let j=0;j<8;j++){
    const distance=direction.fromBufferAttribute(p,i+j).distanceTo(grip)
    assert.ok(Math.abs(distance-(j%4<2?.09:.86))<.001)
   }
   const cols=person.team===3?18:14,rows=person.team===3?6:person.team===2?9:3
   const span=person.team===3?.755+.126*Math.sin(3*person.phase):.464
   const read=(j:number)=>new T.Vector3().fromBufferAttribute(p,j)
   for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){
    const j=i+8+4*(x*rows+y)
    for(let k=0;k<2;k++){
     const len=read(j+2*k).distanceTo(read(j+2*k+1))
     assert.ok(Math.abs(len-span/cols)<.000005)
     if(x)assert.deepEqual(read(j+2*k),read(j+2*k+1-4*rows))
     if(y)assert.deepEqual(read(j+k),read(j+k-2))
    }
   }
   const end=i+8+cols*4*rows
   for(;i<end;i++)assert.ok(bounds.box.containsPoint(read(i)))
   assert.equal(bounds.end,6*i/4)
  }
  assert.equal(p.count,i)
 }
 state[0]=610;state[65]=500;waving(state)
 const copy=p.array.slice()
 state[0]=738;waving(state)
 assert.notDeepEqual(p.array,copy)
 state[0]=610;state[65]=0;waving(state)
 assert.notDeepEqual(p.array,copy)
 state[65]=-500;waving(state)
 assert.deepEqual(p.array,copy)
 console.log(low?'Performance':'Full','18 tracked lenses in bounds, four flags anchored with exact seams')
})
