import {strict as assert} from 'node:assert'
import * as T from 'three'
import {surfaceView} from '../web/surface-view'
import {rollingField} from '../web/ground'
import {xc} from '../content/courses'

const scene=new T.Scene(),view=surfaceView(),camera=new T.PerspectiveCamera(47,16/9,.04,900)
const p=new T.Vector3(),box=new T.Box3(),frustum=new T.Frustum(),clip=new T.Matrix4()
let cases=0,excluded=0,kept=0
function check(){
 const before=scene.children.filter(o=>o.visible) as T.Mesh<T.BufferGeometry>[]
 const originals=before.map(m=>m.geometry)
 view.begin(scene,camera)
 try{
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const [i,m] of before.entries()){
   const source=originals[i],index=source.index!,active=m.geometry.index!,xyz=source.attributes.position
   const count=Math.min(index.count,source.drawRange.count)
   let found=0
   for(let j=0;j<count;j+=3){
    if(m.visible&&found<m.geometry.drawRange.count&&active.getX(found)===index.getX(j)&&active.getX(found+1)===index.getX(j+1)&&active.getX(found+2)===index.getX(j+2)){
     found+=3;kept++;continue
    }
    box.makeEmpty()
    for(let k=0;k<3;k++)box.expandByPoint(p.fromBufferAttribute(xyz,index.getX(j+k)).applyMatrix4(m.matrix))
    assert.ok(!frustum.intersectsBox(box)||box.min.equals(box.max),'Visible triangle missing at '+cases+' tile '+i+' index '+j)
    excluded++
   }
   if(m.visible)assert.equal(found,m.geometry.drawRange.count,'New or reordered triangles')
  }
 }finally{view.end()}
 for(const [i,m] of before.entries()){
  assert.ok(m.visible&&m.geometry===originals[i],'Ground not restored after rendering')
 }
 cases++
}
const sand=new T.PlaneGeometry(40,80,100,200).rotateX(-Math.PI/2)
sand.userData.floorIndex=sand.index!.array.slice()
const floor=new T.Mesh(sand)
floor.userData.groundGrid='court'
scene.add(floor)
for(const width of [.54,1,2.4]){
 camera.aspect=width;camera.updateProjectionMatrix()
 for(const a of [0,1,3.15,0]){
  camera.position.set(-12,2.2,10);camera.lookAt(-12+Math.sin(a),2,10-Math.cos(a))
  const data=sand.index!
  data.array.set(sand.userData.floorIndex)
  if(a===0)data.array.fill(0,37440,38040)
  data.needsUpdate=true
  check()
 }
}
scene.clear()
const update=rollingField(scene,xc,new T.Texture(),true)
const s=new Float32Array(100)
const ditches=xc.g.filter(g=>g.k===6)
for(const g of [...ditches,xc.g[0],...ditches.slice().reverse()]){
 s[1]=g.p[0];s[2]=g.p[1];s[24]=xc.g.indexOf(g)
 update(s)
 for(const a of [0,.67,3.17]){
  camera.position.set(s[1]+7*Math.sin(a),2,-s[2]+7*Math.cos(a))
  camera.lookAt(s[1],0,-s[2])
  check()
 }
}
assert.ok(excluded>kept&&kept>10000)
console.log('Surface visibility and restoration passed', {cases,excluded,kept})

// Look away from a shadow caster. Keep the light's view, then move
// the light out and back while holding the eye still.
for(const gpu of [false,true]){
 const scene=new T.Scene(),view=surfaceView(),group=new T.Group()
 group.userData.gallerySeats=true
 const slab=new T.Mesh(new T.BoxGeometry(2,2,2))
 slab.position.set(0,1,24);slab.castShadow=true
 const source=slab.geometry
 group.add(slab)
 const sun=new T.DirectionalLight()
 sun.castShadow=true
 const cam=new T.PerspectiveCamera(40,1,.05,100)
 if(gpu)for(const lens of [cam,sun.shadow.camera]){
  lens.coordinateSystem=T.WebGPUCoordinateSystem
  lens.updateProjectionMatrix()
 }
 scene.add(sun,sun.target,group)
 const aim=(z:number)=>{
  sun.position.set(0,15,z+4)
  sun.target.position.set(0,0,z)
  view.begin(scene,cam,true,gpu)
  const visible=slab.visible&&slab.geometry.drawRange.count>0
  view.end()
  assert(slab.visible&&slab.geometry===source)
  return visible
 }
 assert(aim(24))
 assert(!aim(-12))
 assert(aim(24))
 group.rotation.y=.4
 assert(aim(-12),'Rotated groups use the original geometry')
}

// WebGPU may promote each short array on a different pass. Turn,
// edit the tile, then return after both uploads. Check the live array.
{
 scene.clear()
 const grid=new T.PlaneGeometry(30,30,60,60).rotateX(-Math.PI/2)
 const patch=new T.Mesh(grid)
 patch.userData.groundGrid=true
 scene.add(patch)
 camera.coordinateSystem=T.WebGPUCoordinateSystem
 camera.aspect=1;camera.updateProjectionMatrix()
 for(const yaw of [0,1,2,0,3,0]){
  camera.position.set(0,2,0)
  camera.lookAt(10*Math.sin(yaw),0,10*Math.cos(yaw))
  if(yaw===1){
   const idx=grid.index!
   idx.array=new Uint32Array(idx.array)
   idx.array.reverse()
   idx.needsUpdate=true
  }
  view.begin(scene,camera,true,true)
  const active=patch.geometry.index!
  if(active.array instanceof Uint16Array)active.array=new Uint32Array(active.array)
  view.end()
  check()
 }
}
