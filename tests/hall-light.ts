import assert from 'node:assert/strict'
import * as T from 'three'
import {hallLight,hallRadiance} from '../web/hall-light'
import {fieldLight} from '../web/stadium-light'
import {coursesAt,visit} from '../content/circuit'
for(const glass of [false,true]){
 const tex=hallLight(glass),data=hallRadiance(glass)
 assert.equal(tex,hallLight(glass))
 assert.deepEqual(tex.image.data,data)
 assert.equal(tex.mapping,T.EquirectangularReflectionMapping)
 assert.equal(tex.colorSpace,T.LinearSRGBColorSpace)
 const {fromHalfFloat:read}=T.DataUtils
 let top=0,peak=0,bright=0,base=0
 for(let i=0;i<data.length;i+=4){
  const v=read(data[i+1])
  assert.ok(v>0&&v<16)
  assert.equal(read(data[i+3]),1)
  if(i>=data.length/2)top+=v
  else base+=v
  peak=Math.max(peak,v)
  if(v>4)bright++
 }
 assert.ok(top>base*2)
 assert.ok(bright>50&&bright<data.length/16)
 const site=glass?5:8,course=visit(coursesAt(site)[3],site,2,true)
 const scene=new T.Scene(),fill=new T.HemisphereLight()
 scene.add(fill)
 fieldLight(scene,course,new T.Vector3())
 assert.equal(scene.environment,tex)
 assert.ok(fill.intensity>0&&fill.intensity<1)
 assert.ok(scene.environmentIntensity<.5)
 console.log(tex.name,'peak green',peak,'bright samples',bright,'upper/lower',top/base)
}
assert.notEqual(hallLight(true),hallLight(false))
