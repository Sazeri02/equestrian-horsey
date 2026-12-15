import * as T from 'three'
import assert from 'node:assert/strict'
import {atmosphere} from '../web/weather'
import {xc,dressage} from '../content/courses'
import {fieldLight} from '../web/stadium-light'

for(const course of [xc,dressage('test','Schooling test')]){
 const sc=new T.Scene(),sky=new T.Group(),fill=new T.HemisphereLight(0xe0eeff,0xffdfbe,1.47)
 const sun=new T.Vector3(19,course.mode===1?21:31,-16)
 sc.add(sky,fill)
 atmosphere(sky,0,false,{sun,late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fog:0xdde4e5},true)
 fieldLight(sc,course,sun)
 const probe=sc.environment
 assert.ok(probe instanceof T.DataTexture)
 assert.equal(probe.mapping,T.EquirectangularReflectionMapping)
 const data=probe.image.data as unknown as Uint16Array
 let highest=0,alignment=0,mean=0
 const read=T.DataUtils.fromHalfFloat
 const dir=new T.Vector3()
 sun.normalize()
 for(let i=0;i<data.length;i+=4){
  const value=read(data[i+1])
  assert.ok(value>0&&value<4&&read(data[i+3])===1)
  mean+=value
  if(value>highest){
   highest=value
   const azimuth=((i/4%256+.5)/256-.5)*2*Math.PI,elevation=((Math.floor(i/1024)+.5)/128-.5)*Math.PI
   dir.set(Math.cos(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.sin(azimuth)*Math.cos(elevation))
   alignment=dir.dot(sun)
  }
 }
 assert.ok(read(data[0])>read(data[2]))
 assert.ok(read(data.at(-2)!)>read(data.at(-4)!))
 assert.ok(alignment>.998&&highest>3)
 assert.equal(fill.intensity,1.47*.74)
 console.log(probe.name,{highest,alignment,mean:mean*4/data.length})
}
