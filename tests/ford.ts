import * as T from 'three'
import assert from 'node:assert/strict'
import {xc,terrain} from '../content/courses'
import {fieldTrees} from '../web/groves'
import {fordLight,shimmer} from '../web/ford'

const data=new Uint16Array(256*128*4).fill(T.DataUtils.toHalfFloat(1))
const sky=new T.DataTexture(data,256,128,T.RGBAFormat,T.HalfFloatType)
const trees=fieldTrees()
const maps=xc.g.filter(g=>g.num===11||g.num===26).map(g=>{
 const map=fordLight(sky,g,trees)
 assert.equal(map.mapping,T.EquirectangularReflectionMapping)
 assert.equal(map.colorSpace,T.LinearSRGBColorSpace)
 const pixels=map.image.data as unknown as Uint16Array
 assert.deepEqual(pixels,fordLight(sky,g,trees).image.data)
 let changed=0
 for(let i=0;i<data.length;i+=4){
  assert.equal(pixels[i+3],data[i+3])
  if(pixels[i]===data[i])continue
  changed++
  assert(T.DataUtils.fromHalfFloat(pixels[i])>0)
  assert(i>=data.length*.39&&i<data.length*.88)
 }
 console.log(g.num,changed,'texels changed')
 assert(changed>100)
 return pixels
})
assert.notDeepEqual(maps[0],maps[1])
assert(data.every(v=>v===T.DataUtils.toHalfFloat(1)))
// The narrow cypress on the seam must cover both ends of the map.
const gate=xc.g.find(g=>g.num===11)!
const x=gate.p[0]+7*gate.d[0],z=-gate.p[1]-7*gate.d[1]
const seam=fordLight(sky,gate,[{kind:'cypress',x:x-15,y:terrain(x,-z),z,w:1,h:8,tint:1,yaw:0}])
const m=seam.image.data as unknown as Uint16Array
for(const col of [0,255])assert(m[4*(256*72+col)]<data[0])
for(const [width,height] of [[32,46],[52,72]]){
 const geo=new T.PlaneGeometry(11,14,width,height).rotateX(-Math.PI/2)
 const {position,normal}=geo.attributes,rest=position.array.slice()
 const ripple=shimmer(geo)
 ripple(21441)
 const a=normal.array.slice()
 ripple(21482)
 assert.notDeepEqual(a,normal.array)
 for(let i=0;i<normal.count;i++){
  const v=new T.Vector3().fromBufferAttribute(normal,i)
  assert(v.y>.998&&Math.abs(v.length()-1)<1e-6)
 }
 ripple(21441)
 assert.deepEqual(a,normal.array)
 assert.deepEqual(rest,position.array)
}
