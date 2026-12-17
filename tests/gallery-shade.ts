import * as T from 'three'
import assert from 'node:assert/strict'
import {galleryShade} from '../web/gallery-shade'
import {box,bake} from '../web/mesh'

// The same sections share vertices. Check a point below the roof, a
// sunlit point, the top of the roof, and exactly one application of tint.
function build(low:boolean,split:boolean){
 const room=new T.Group(),shell=new T.Group()
 box(room,0xffffff,-4,4,0,1,1,1)
 box(room,0xffffff,7,4,0,1,1,1)
 box(shell,0xffffff,-4,8,0,7,.4,9)
 bake(room,true,split?4:0);bake(shell,true,split?4:0)
 const mesh=room.children[0] as T.Mesh
 const points=mesh.geometry.attributes.position
 const prior=points.array.slice()
 const {stats,map,cover}=galleryShade([room,shell],new T.Vector3(1,7,1),false,false,low)
 assert.deepEqual(points.array,prior)
 assert.equal(cover(-4,5,0),1)
 assert.equal(cover(7,5,0),0)
 assert.equal(cover(-4,9,0),0)
 assert.equal(cover(-504,5,0),0)
 let previous=1,blend=0
 for(let i=0;i<=100;i++){
  const value=cover(-2+i*.03,5,0)
  assert.ok(value>=0&&value<=1&&value<=previous+1e-6)
  if(value>0&&value<1)blend++
  previous=value
 }
 assert.ok(blend>2&&previous===0)
 assert.equal(stats.vertices,72)
 const colors=mesh.geometry.attributes.color,n=mesh.geometry.attributes.normal
 for(let i=0;i<points.count;i++){
  const c=colors.getX(i)
  assert.ok(c>=.69&&c<=1)
  if(n.getY(i)===1)assert.equal(c,points.getX(i)<0?Math.fround(.84):1)
 }
 const resolution=low?1024:1536
 assert.equal(stats.size,resolution)
 assert.equal(map.image.data.length,resolution*resolution*2)
 const pixel=(x:number,y:number)=>{
  const k=(Math.floor(y*resolution)*resolution+Math.floor(x*resolution))*2
  return map.image.data[k]+map.image.data[k+1]/256-128
 }
 // The scene origin misses the roof. No wrap-around at the far corner.
 assert.equal(pixel(0,0),-128)
 let releases=0
 map.addEventListener('dispose',()=>releases++)
 mesh.material.dispose()
 assert.equal(releases,1)
 return colors.array
}
for(const low of [false,true])assert.deepEqual(build(low,true),build(low,false))
console.log('Gallery roof, open apron, shared attributes and disposal passed at both resolutions')
