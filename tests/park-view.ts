import assert from 'node:assert/strict'
import * as T from 'three'
import {park} from '../web/park'

// Only the leaf atlas needs a canvas. Use the actual trees and wind.
const paint=new Proxy({},{get:()=>()=>{}})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})}})
for(const low of [true,false]){
 const scene=new T.Scene(),tick=new Float32Array(1)
 let calls=0
 scene.onBeforeRender=()=>{calls++}
 const wind=park(scene,0,low,false)!
 scene.updateMatrixWorld()
 const batches=scene.children.map(obj=>{
  assert(obj instanceof T.InstancedMesh&&!obj.castShadow)
  return {obj,n:obj.count,matrices:obj.instanceMatrix.array.slice(),rgb:obj.instanceColor!.array.slice()}
 })
 const key=new T.MeshBasicMaterial(),m=new T.Matrix4(),box=new T.Box3()
 const frustum=new T.Frustum()
 const select=(camera:T.Camera)=>{
  camera.updateMatrixWorld()
  const n=calls
  Reflect.apply(scene.onBeforeRender,scene,[null,scene,camera,null])
  assert.equal(calls,n+1)
 }
 const versions=()=>batches.map(({obj})=>[obj.count,obj.instanceMatrix.version,obj.instanceColor!.version])
 let submitted=0,total=0
 function check(camera:T.Camera,time:number){
  tick[0]=time;wind(tick)
  select(camera)
  const before=versions()
  select(camera)
  assert.deepEqual(versions(),before,'Unchanged selection uploaded again')
  frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const {obj,n,matrices,rgb} of batches){
   const g=obj.geometry
   g.computeBoundingBox()
   let j=0
   for(let i=0;i<n;i++){
    const present=j<obj.count&&obj.instanceMatrix.array[j*16+12]===matrices[i*16+12]&&obj.instanceMatrix.array[j*16+14]===matrices[i*16+14]
    if(!present){
     // A rejected tree's entire wind-deformed envelope must be outside.
     box.copy(g.boundingBox!).applyMatrix4(m.fromArray(matrices,16*i))
     assert(!frustum.intersectsBox(box),obj.name+' missing at '+time)
     continue
    }
    for(let k=0;k<16;k++)assert.equal(obj.instanceMatrix.array[16*j+k],matrices[16*i+k])
    for(let k=0;k<3;k++)assert.equal(obj.instanceColor!.array[3*j+k],rgb[3*i+k])
    j++
   }
   assert.equal(j,obj.count,'Stale or duplicated instance')
   if(obj.count)assert(frustum.intersectsObject(obj),'Cached sphere clipped a turned view')
   total+=n*g.index!.count/3;submitted+=j*g.index!.count/3
  }
 }
 const camera=new T.PerspectiveCamera(47,16/9,.04,1800)
 for(const system of [T.WebGLCoordinateSystem,T.WebGPUCoordinateSystem]){
  camera.coordinateSystem=system
  camera.updateProjectionMatrix()
  camera.position.set(-12,3.2,21)
  for(const a of [0,.31,1.57,Math.PI,4.8,0]){
   camera.lookAt(-12+Math.sin(a),2.97,21-Math.cos(a))
   check(camera,Math.floor(525+a*513))
  }
  // A nested shadow render must not overwrite the pending colour pass.
  const before=versions()
  scene.overrideMaterial=key
  select(new T.OrthographicCamera())
  scene.overrideMaterial=null
  assert.deepEqual(versions(),before)
  camera.lookAt(-12,50,21)
  check(camera,150)
  assert(batches.every(({obj})=>!obj.count))
  camera.lookAt(-12,2.97,20)
  check(camera,525)
  assert.deepEqual(versions().map(v=>v[0]),before.map(v=>v[0]))
 }
 assert(submitted<total*.5)
 console.log({low,total,submitted})
 // A wide survey after the empty and narrow views recovers every tree.
 const survey=new T.OrthographicCamera(-250,250,250,-250,.1,800)
 survey.position.set(0,260,0);survey.lookAt(0,0,0)
 check(survey,108)
 for(const {obj,n} of batches)assert.equal(obj.count,n)
}
