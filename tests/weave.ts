import assert from 'node:assert/strict'
import * as T from 'three'
import {twill,broadcloth} from '../web/weave'

for(const panel of ['back','sleeve','tails'] as const){
 const source=twill(panel),{width,height,data,shade}=source
 assert.equal(twill(panel),source)
 assert.equal(data.length,4*width*height)
 let strong=0,sum=0,sumY=0,least=1,error=0,shadow=0
 for(let i=0;i<data.length;i+=4){
  const x=data[i]/127.5-1,y=data[i+1]/127.5-1,z=data[i+2]/127.5-1
  error=Math.max(error,Math.abs(Math.hypot(x,y,z)-1))
  assert.equal(data[i+3],255)
  if(z<.985)strong++
  if(shade[i/4]>20)shadow++
  assert(shade[i/4]<=64)
  sum+=x;sumY+=y
  least=Math.min(z,least)
 }
 // The weave may skew diagonally but must not tilt the distant
 // surface. Ridges stay in the positive tangent hemisphere.
 const tilt=Math.hypot(sum,sumY)/(width*height)
 console.log({panel,strong,shadow,least,error,tilt})
 assert(tilt<.003&&error<.007&&least>.39)
 if(panel!=='sleeve')assert(strong>150&&shadow>200)
 const base=new T.Color(0x12284d)
 const ink=new T.DataTexture()
 const a=broadcloth(panel,base,ink),b=broadcloth(panel,base,ink)
 assert(a.normalMap?.generateMipmaps&&a.sheen>0)
 assert.notEqual(a.normalMap,b.normalMap)
 assert.equal(a.normalMap.image.data,b.normalMap!.image.data)
 let count=0
 a.normalMap.addEventListener('dispose',()=>count++)
 b.dispose();assert.equal(count,0)
 a.dispose();assert.equal(count,1)
}
