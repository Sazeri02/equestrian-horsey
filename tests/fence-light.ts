import assert from 'node:assert/strict'
import * as T from 'three'
import {daylightAxis} from '../web/mast'
import {followSun} from '../web/sun'
import {imprint,fenceLight,sunWindow} from '../web/fence-light'
import {box,group,V} from '../web/mesh'
import {fall,polePose} from '../web/impacts'
import {schooling} from '../content/courses'

const scene=new T.Scene(),f=group(scene,2,0,1)
f.userData.fence=true
const rail=group(f,0,1.5,0)
rail.userData.jumpingPole=true
box(rail,0xffffff,0,0,0,4,.102,.102)
const upright=box(f,0xffffff,-2,.8,0,.15,1.6,.16)
const key=new T.DirectionalLight()
const sun=daylightAxis(0)
for(const site of [0,1,2,3,4,6,9]){
 const direction=daylightAxis(site)
 const follow=followSun(key,direction.y,direction)
 const frame=sunWindow(key)
 for(const span of [14,11]){
  Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
  key.shadow.camera.updateProjectionMatrix()
  for(let i=0;i<240;i++){
   follow(Math.sin(i*.1)*39,0,Math.cos(i*.08)*54)
   frame.update()
   key.updateMatrixWorld();key.target.updateMatrixWorld();key.shadow.updateMatrices(key)
   const test=V(28,0,-35),expected=test.clone().applyMatrix4(key.shadow.matrix)
   for(const [row,value] of [[frame.right,expected.x],[frame.up,expected.y]] as const){
    assert.ok(Math.abs(row.x*test.x+row.y*test.z+row.z-(2*value-1))<1e-8)
   }
  }
 }
}
const width=1440
const pixels=new Uint8Array(width*1920)
const sample=(x:number,z:number)=>Math.floor((60+z)*16)*width+Math.floor((45+x)*16)
imprint(pixels,width,sun,rail)
assert.equal(pixels[sample(2-1.5*19/31,1+1.5*16/31)],255)
assert.equal(pixels[sample(2,1)],0)
const mask=fenceLight(scene,key,0)!
const bytes=()=>new Uint8Array(mask.map.image.data)
const before=bytes()
assert.ok(before[sample(0,1)])
const drop=fall(schooling.g[1],0)
const resting=polePose(drop,2)
rail.position.set(0,resting.y,-resting.slide)
mask.update()
const after=bytes()
assert.ok(after[sample(0,1)])
assert.equal(after[sample(2,1.77)],0)
assert.ok(after[sample(2,.68)])
const rev=mask.map.version
mask.update()
assert.equal(mask.map.version,rev)
rail.position.set(0,.34,-.25)
rail.rotation.z=.28
mask.update()
assert.deepEqual(bytes(),before)
assert.equal(rail.rotation.z,.28)
rail.rotation.z=0
rail.position.set(0,1.5,0)
mask.update()
assert.deepEqual(bytes(),before)
assert.equal(fenceLight(scene,key,5),undefined)
assert.equal(fenceLight(scene,key,7),undefined)
assert.equal(fenceLight(scene,key,8),undefined)
assert.equal(upright.position.x,-2)
console.log('3360 shadow windows, raised and fallen rails, static support, rewind and indoor exclusions passed')
