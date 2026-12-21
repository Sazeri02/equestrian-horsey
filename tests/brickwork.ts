import assert from 'node:assert/strict'
import * as T from 'three'
import {masonry,brickwork} from '../web/masonry'
import {boundaryHouse,ironStand} from '../web/boundary-house'
import {group,V,bake,withDetail} from '../web/mesh'
import {galleryShade} from '../web/gallery-shade'

const a=brickwork(),b=brickwork()
for(const key of ['normalMap','map'] as const){
 const tile=a[key],tex=tile.image.data!
 assert.deepEqual(b[key].image.data,tex)
 assert.equal(tile.wrapS,T.RepeatWrapping)
 assert.equal(tile.wrapT,T.RepeatWrapping)
 let tilted=0
 for(let i=0;i<tex.length;i+=4){
  assert.equal(tex[i+3],255)
  if(key==='map')continue
  const h=Math.hypot(tex[i]-127.5,tex[i+1]-127.5,tex[i+2]-127.5)/127.5
  assert(Math.abs(h-1)<.007)
  if(tex[i+2]<244)tilted++
 }
 if(key==='normalMap')assert(tilted>10000)
}
for(const low of [false,true])withDetail(low,()=>{
 const root=new T.Group(),work=masonry()
 // Turn the wall through a quarter turn before merging the bricks.
 const g=group(root,-45,0,0)
 g.rotation.y=Math.PI/2
 boundaryHouse(g,60,true,1,work)
 ironStand(g,0x184d38,0xefb958)
 const samples:T.Vector3[]=[]
 g.traverse(o=>{
  if(o.userData.glazed&&o.position.y>7)samples.push(o.getWorldPosition(V()))
 })
 assert.equal(samples.length,80)
 bake(root,true,44);work.finish(root)
 galleryShade([root],V(1,4,.8),true,false,low)
 const walls=root.children.filter(m=>m.userData.masonry) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
 assert(walls.length>1)
 for(const m of walls){
  assert(m.material.map&&m.material.normalMap)
  assert(m.geometry.attributes.color.array.every(Number.isFinite))
 }
 const ray=new T.Raycaster()
 function hits(v:T.Vector3){
  ray.set(v.clone().add(V(4,0,0)),V(-1,0,0))
  return ray.intersectObjects(walls,false).length
 }
 for(const point of samples){
  assert(!hits(point),'Lost a window under the brickwork')
  for(const j of [-1,1])assert(hits(point.clone().add(V(0,0,1.18))),'Open jamb')
 }
 console.log({low,windows:samples.length,sections:walls.length})
})
