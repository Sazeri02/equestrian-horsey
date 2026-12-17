import * as T from 'three'
import assert from 'node:assert/strict'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'
import {throat} from '../web/throat'
import {peakShade} from '../web/peak'
import {daylight} from '../web/daylight'

for(const covered of [false,true])for(const low of [false,true]){
 const scene=new T.Scene(),sun=new T.DirectionalLight(),face=new T.Group()
 sun.castShadow=true
 const rider=new T.Group(),torso=new T.Group()
 scene.add(sun,rider);rider.add(face,torso)
 const pose=throat(rider,1,low)
 const neck=rider.getObjectByName('Rider neck') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const toHead=neck.userData.toHead
 for(const turn of [0,-.32,.49,0]){
  face.position.set(.029,.631+turn*.04,0)
  face.rotation.set(turn*.17,turn,.13+turn*.37)
  pose(face,torso,new T.Matrix4())
  assert.equal(toHead,neck.userData.toHead)
  face.updateMatrix()
  const point=new T.Vector3(-.016,-.09,.046)
  assert.ok(point.clone().applyMatrix4(face.matrix).applyMatrix4(toHead).distanceTo(point)<1e-9)
 }
 withDetail(low,()=>portrait(face,1,low,new T.MeshStandardMaterial(),false))
 const mats=['Complexion','Left eyelids','Right eyelids'].map(name=>
  (face.getObjectByName(name) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material)
 mats.push(neck.material)
 if(covered)for(const mat of new Set(mats)){
  const old=mat.onBeforeCompile
  mat.onBeforeCompile=(shader,r)=>{
   old.call(mat,shader,r)
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',
    T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=canopy;'))
  }
 }
 peakShade(face)
 const restore=daylight(scene)
 for(const mat of mats){
  const shader={...T.ShaderLib.standard,uniforms:{}} as T.WebGLProgramParametersWithUniforms
  mat.onBeforeCompile(shader,{} as T.WebGLRenderer)
  assert.equal(shader.fragmentShader.includes('directLight.color*=canopy;'),covered)
  if(mat===neck.material){
   assert.equal(shader.uniforms.toHead.value,toHead)
   assert.ok(shader.vertexShader.includes('toHead*vec4(transformed,1.)'))
   assert.ok(shader.fragmentShader.includes('ray=mat3(toHead)*ray'))
   assert.ok(shader.fragmentShader.includes('smoothstep(-.141,-.093,peakPoint.y)'))
  }else assert.ok(shader.vertexShader.includes('peakPoint=transformed;'))
  assert.equal(shader.fragmentShader.match(/float peakLight\(/g)?.length,1)
  assert.ok(shader.fragmentShader.includes('peakLight(directLight.direction,'))
  assert.ok(shader.fragmentShader.includes('getShadow( directionalShadowMap[ i ]'))
  assert.ok(shader.fragmentShader.includes('sampler2DShadow sunDepth'))
  assert.ok(mat.customProgramCacheKey().includes('-peak'))
 }
 restore?.()
}
