import * as T from 'three'
import assert from 'node:assert/strict'
import {collectingLane,collectingRing} from '../web/collecting-ring'
import {enclosure} from '../web/perimeter'
import {intro,ring,schooling} from '../content/courses'
import {coursesAt} from '../content/circuit'
import {terraces,type Patron} from '../web/terrace'

let clearance=Infinity,count=0,smallest=Infinity
for(const c of [intro,schooling,...ring,...coursesAt(0)]){
 const entry=c.g[0].p[0]
 const cast:Patron[]=[]
 for(const low of [false,true]){
  const crowd:Patron[]=[]
  for(const {start,finish} of enclosure(2,entry)){
   const root=new T.Group()
   root.rotation.y=Math.PI;root.position.z=60
   const before=crowd.length
   collectingRing(root,start,finish,low,c.night,crowd)
   const visitors=crowd.slice(before)
   assert(visitors.length>2,'Empty platform '+c.id)
   const box=new T.Box3().setFromObject(root)
   assert(box.min.z>63.74&&box.max.z<70)
   assert(box.min.x>=-finish&&box.max.x<=-start)
   clearance=Math.min(clearance,Math.max(box.min.x-entry,entry-box.max.x))
   root.updateMatrixWorld(true)
   for(const p of visitors){
    const ray=new T.Raycaster(new T.Vector3(p.x,p.y+.08,p.z),new T.Vector3(0,-1,0))
    assert(Math.abs(ray.intersectObject(root)[0].distance-.08)<1e-5)
    assert.equal(p.rise,.46)
    for(const other of visitors)if(other!==p)smallest=Math.min(smallest,Math.hypot(p.x-other.x,p.z-other.z))
   }
   count++
  }
  if(low)assert.deepEqual(crowd,cast)
  else cast.push(...crowd)
  if(c.id===schooling.id){
   const scene=new T.Scene()
   terraces(scene,c,low,[],crowd)
   const group=scene.getObjectByName('Collecting ring guests') as T.Mesh
   assert.equal(group.userData.patrons,crowd.length)
   const g=group.geometry
   assert([...g.attributes.position.array].every(Number.isFinite))
   assert([...g.attributes.attention.array].some(x=>x!==0))
   assert(g.index!.count<60000)
  }
 }
 console.log(c.id,entry,cast.length)
}
assert(clearance>4.28&&smallest>.64)
console.log({count,clearance,smallest})

for(const low of [false,true]){
 const g=new T.Group()
 collectingLane(g,low)
 for(const m of g.children){
  const b=new T.Box3().setFromObject(m)
  if(b.max.y>.05&&b.max.z>-27.5)assert(b.max.x< -2.72||b.min.x>2.72)
 }
}
