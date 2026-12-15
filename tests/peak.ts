import * as T from 'three'
import assert from 'node:assert/strict'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'
import {peakShade} from '../web/peak'
import {daylight} from '../web/daylight'

for(const covered of [false,true])for(const low of [false,true]){
 const scene=new T.Scene(),sun=new T.DirectionalLight(),face=new T.Group()
 sun.castShadow=true
 scene.add(sun,face)
 withDetail(low,()=>portrait(face,1,low,new T.MeshStandardMaterial(),false))
 const mats=['Complexion','Left eyelids','Right eyelids'].map(name=>
  (face.getObjectByName(name) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material)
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
  assert.ok(shader.vertexShader.includes('peakPoint=transformed;'))
  assert.equal(shader.fragmentShader.match(/float peakLight\(/g)?.length,1)
  assert.ok(shader.fragmentShader.includes('peakLight(directLight.direction,'))
  assert.ok(shader.fragmentShader.includes('getShadow( directionalShadowMap[ i ]'))
  assert.ok(shader.fragmentShader.includes('sampler2DShadow sunDepth'))
  assert.ok(mat.customProgramCacheKey().includes('-peak'))
 }
 restore?.()
}
