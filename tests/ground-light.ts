import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {floorFill,sandPlate} from '../web/ground-light'
for(const late of [false,true]){
 const name=late?'stadium_01':'orlando_stadium'
 const file=readFileSync('public/light/'+name+'_1k.hdr')
 const {width,height,data}=new HDRLoader().parse(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
 const original=data.slice()
 const source=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
 source.flipY=true;source.mapping=T.EquirectangularReflectionMapping
 source.colorSpace=T.LinearSRGBColorSpace;source.name=name
 const result=sandPlate(source,late)
 assert.equal(result.flipY,true)
 assert.equal(result.name,name)
 assert.equal(result.mapping,source.mapping)
 assert.equal(result.colorSpace,source.colorSpace)
 const next=result.image.data as unknown as Uint16Array
 assert.deepEqual(data,original)
 assert.deepEqual(next.subarray(0,width*height*2),original.subarray(0,width*height*2))
 const sum=[0,0,0]
 let count=0
 for(let i=width*height*.625*4;i<data.length;i+=4){
  const [r,g,b,a]=[0,1,2,3].map(c=>T.DataUtils.fromHalfFloat(next[i+c]))
  assert.ok(a===1&&b>0&&r>g&&g>b&&r<1.8)
  sum[0]+=r;sum[1]+=g;sum[2]+=b
  count++
 }
 console.log(name,count,'sand samples, average RGB',sum.map(x=>(x/count).toFixed(3)))
}
const samples=new Set()
for(const i of [0,1,2,3,4,6,9]){
 const late=[2,4,9].includes(i)
 const sand=floorFill(i,true,late),grass=floorFill(i,false,late)
 assert.ok(sand.r>sand.g&&sand.g>sand.b&&grass.g>grass.r&&grass.r>grass.b)
 assert.ok(sand.r>grass.r&&sand.b>grass.b)
 samples.add(sand.getHex())
}
assert.equal(samples.size,7)
