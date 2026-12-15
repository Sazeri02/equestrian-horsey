import assert from 'node:assert/strict'
import * as T from 'three'
import {terraces,type Patron} from '../web/terrace'
import {schooling} from '../content/courses'
import {withDetail} from '../web/mesh'

// Two banks containing every style of spectator. Exercise the actual
// range selector with a parented camera and the same zoom as a replay.
const people:Patron[]=Array.from({length:16},(_,i)=>({
 x:i%8-3.5,y:i<8?0:3,z:i<8?0:-6,yaw:0,size:1,width:1,
 kind:i%8,shirt:i%3,phase:i,lean:.1,shade:1,row:i<8?0:7
}))
for(const low of [true,false]){
 const sc=new T.Scene()
 withDetail(low,()=>terraces(sc,schooling,low,[{x:0,z:0,people}]))
 const camera=new T.PerspectiveCamera(47,16/9,.04,1800)
 const dolly=new T.Group()
 dolly.add(camera)
 for(const name of ['front','rear']){
  const m=sc.getObjectByName('Tier '+name) as T.Mesh
  assert.equal(m.userData.patrons,8)
  const g=m.geometry,index=g.index!
  const choose=(x:number,z:number,zoom=1,height=384)=>{
   dolly.position.set(x,2,z)
   dolly.updateMatrixWorld(true)
   camera.zoom=zoom;camera.updateProjectionMatrix()
   const r={domElement:{height}} as T.WebGLRenderer
   m.onBeforeRender(r,sc,camera,g,m.material as T.Material,new T.Group())
   return {...g.drawRange}
  }
  const near=choose(0,9),far=choose(0,40),tiny=choose(0,100)
  if(!low){assert.deepEqual(far,near);assert.deepEqual(tiny,near);continue}
  assert.ok(far.count>0&&far.count<near.count*.5)
  assert.equal(near.start,0)
  assert.equal(far.start,near.count)
  assert.equal(far.start+far.count,tiny.start)
  const profile=choose(100,6)
  assert.equal(tiny.start+tiny.count,profile.start)
  assert.equal(profile.start+profile.count,index.count)
  assert(profile.count<near.count*.55&&profile.count>far.count)
  assert(tiny.count>0&&tiny.count<far.count*.76)
  assert.deepEqual(choose(0,100,1,1000),far)
  assert.deepEqual(choose(25,6),near,'Oblique view lost side detail')
  assert.deepEqual(choose(-100,6),profile)
  assert.deepEqual(choose(100,6,4),near)
  assert.deepEqual(choose(0,-90),near,'Back of tier lost detail')
  assert.deepEqual(choose(0,60,4),near,'Zoom did not restore original shapes')
  assert.deepEqual(choose(0,60,1,1440),near,'Large canvas needs original faces')
  assert.deepEqual(choose(0,40),far,'Seek changed the active range')
  const p=g.attributes.position
  for(const range of [far,tiny,profile]){
  const seats=new Set<number>()
  for(let i=range.start;i<range.start+range.count;i++){
   const j=index.getX(i)
   assert.ok(j>=0&&j<p.count)
   seats.add(Math.round(p.getX(j)+3.5))
  }
  assert.equal(seats.size,8,'A distant occupant disappeared')
  }
  console.log(name,near.count/3,far.count/3,tiny.count/3,'triangles for eight patrons')
 }
}
console.log('Near, far, zoom, reverse, oblique, high resolution and full detail passed')
