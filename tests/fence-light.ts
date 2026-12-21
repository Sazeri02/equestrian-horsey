import assert from 'node:assert/strict'
import * as T from 'three'
import {daylightAxis} from '../web/mast'
import {followSun} from '../web/sun'
import {imprint,fenceLight,softenImprint,sunWindow} from '../web/fence-light'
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
for(const site of [0,1,2,3,4,5,6,9]){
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
// Paris. The sun crosses from the opposite corner of the glass roof.
// The landing moves the imprint into a different row of the texture.
const glass=fenceLight(scene,key,5)!
const readGlass=()=>new Uint8Array(glass.map.image.data)
const initial=readGlass(),high=sample(2-1.5*12/32,1+1.5*14/32)
assert.deepEqual(Array.from({length:7},(_,i)=>initial[high+(i-3)*width]),[0,64,191,255,191,64,0])
assert(initial[high-width]>0||initial[high+width]>0)
assert(initial[high-4*width]===0&&initial[high+4*width]===0)
rail.position.set(0,resting.y,-resting.slide)
glass.update()
assert.equal(readGlass()[high],0)
assert(readGlass()[sample(2,.68)]>40)
rail.position.set(0,1.5,0)
glass.update()
assert.deepEqual(readGlass(),initial)
// No wrap between the two edges of the arena.
const row=new Uint8Array(18*16)
row[9*16-1]=255
softenImprint(row,16,new Uint8Array(row.length))
assert(row[9*16-1]>0&&row[9*16]===0)
assert(Math.abs(row.reduce((a,b)=>a+b,0)-255)<3)
glass.map.dispose()
assert.equal(fenceLight(scene,key,7),undefined)
assert.equal(fenceLight(scene,key,8),undefined)
assert.equal(upright.position.x,-2)
console.log('3840 shadow windows, raised and fallen rails, static support, rewind and indoor exclusions passed')

import {fixedBank} from '../web/fence-light'
import {secondaryBanks} from '../web/crosslight'
// A narrow block at known height, seen from the three real masts.
// The centre ray hits the floor beyond the block, even off centre.
// The moving rail must leave no shadow in this static texture.
const trial=new T.Scene(),fixture=group(trial,17,0,23)
fixture.userData.fence=true
fixture.rotation.y=.71
const sign=box(fixture,0xffffff,1.2,1.42,0,.51,.032,.34)
const pole=group(fixture,0,1.9,0)
pole.userData.jumpingPole=true
box(pole,0xffffff,0,0,0,4,.102,.102)
const centre=sign.getWorldPosition(V()),occupied=new Set<number>()
assert.equal(secondaryBanks.length,3)
for(const light of secondaryBanks){
 fixedBank(trial,light,pixels,width)
 const q=centre.clone().sub(light).multiplyScalar(light.y/(light.y-centre.y)).add(light)
 const k=sample(q.x,q.z)
 occupied.add(k)
 assert.equal(pixels[k],255)
 assert.equal(pixels[sample(centre.x,centre.z)],0)
 const first=pixels.slice()
 pole.position.y=.055
 fixedBank(trial,light,pixels,width)
 assert.deepEqual(pixels,first)
 pole.position.y=1.9
 sign.visible=false
 fixedBank(trial,light,pixels,width)
 assert(!pixels.some(Boolean))
 sign.visible=true
}
assert.equal(occupied.size,3)
console.log('Three finite light positions, fixed geometry, dropped rail exclusion and mask reuse passed')
