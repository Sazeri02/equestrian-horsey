import assert from 'node:assert/strict'
import * as T from 'three'
import {daylight} from '../web/daylight'
import {grassShadow} from '../web/sun'

// Exercise every binary 4x4 comparison pattern and phases around the seam.
const phases=[0,1e-6,.1875,.5,.8,1-1e-6]
let worst=0,count=0
const weights=(f:number)=>[1-f,1,1,f]
const filtered=(f:number)=>{
 const a=2-f,b=1+f,lo=1/a,hi=f/b
 return [a*(1-lo),a*lo,b*(1-hi),b*hi]
}
for(const u of phases)for(const v of phases){
 const x=weights(u),y=weights(v),p=filtered(u),q=filtered(v)
 for(let mask=0;mask<65536;mask++){
  let prior=0,now=0
  for(let k=0;k<16;k++)if(mask&(1<<k)){
   prior+=x[k%4]*y[k>>2]
   now+=p[k%4]*q[k>>2]
  }
  worst=Math.max(worst,Math.abs(prior-now)/9)
  count++
 }
}
assert.ok(worst<1e-14,'Bilinear shadow weights changed')
const scene=new T.Scene()
const sun=new T.DirectionalLight()
scene.add(sun)
assert.equal(daylight(scene),undefined)
sun.castShadow=true
const ground=new T.MeshLambertMaterial(),leather=new T.MeshStandardMaterial()
grassShadow(ground)
const basic=new T.MeshBasicMaterial()
const geo=new T.BoxGeometry()
for(const m of [ground,leather,leather,basic])scene.add(new T.Mesh(geo,m))
const originals=[ground,leather,basic].map(m=>[m.onBeforeCompile,m.customProgramCacheKey])
for(let cycle=0;cycle<4;cycle++){
 const restore=daylight(scene)
 assert.ok(restore)
 const shadow=sun.shadow
 const depth=shadow.map?.depthTexture
 assert.ok(depth)
 assert.equal(depth.compareFunction,T.LessEqualCompare)
 assert.equal(depth.minFilter,T.LinearFilter)
 assert.equal(depth.magFilter,T.LinearFilter)
 assert.equal(daylight(scene),undefined,'Do not wrap the same shadow twice')
 for(const m of [ground,leather]){
  const shader={fragmentShader:'#include <shadowmap_pars_fragment>',uniforms:{} as Record<string,{value:unknown}>}
  m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0],{} as T.WebGLRenderer)
  assert.equal(shader.uniforms.sunDepth.value,depth)
  assert.equal(shader.fragmentShader.match(/texture\(sunDepth/g)?.length,m===ground?1:4)
 }
 assert.equal(basic.onBeforeCompile,originals[2][0])
 restore()
 assert.deepEqual([ground,leather,basic].map(m=>[m.onBeforeCompile,m.customProgramCacheKey]),originals)
 shadow.dispose();shadow.map=null
}
console.log('Soft shadow weights, turf, shared material restoration and four scene cycles passed',{count,worst})
