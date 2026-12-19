import {strict as assert} from 'node:assert'
import {RedFormat,RGBAFormat,RepeatWrapping,LinearMipmapLinearFilter} from 'three'
import {grainSlope,litterTile,litterMap} from '../web/litter'

for(const sand of [false,true]){
 const map=litterMap(sand),copy=litterMap(sand)
 const values=litterTile(sand),data=map.image.data as Uint8Array
 assert.notEqual(copy,map)
 assert.equal(data,copy.image.data)
 assert.equal(map.format,RGBAFormat)
 assert.equal(data.length,4*values.length)
 let xsum=0,zsum=0,max=0,variance=0
 const angle=Math.atan2(1.04,1.69),c=Math.cos(angle),s=Math.sin(angle)
 const code=(v:number)=>Math.max(1,Math.min(255,Math.round(v)+128))
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const at=(x:number,y:number)=>values[((x+512)%512)+512*((y+512)%512)]
  const u=at(x+1,y)-at(x-1,y),v=at(x,y+1)-at(x,y-1)
  const i=4*(512*y+x)
  assert.equal(data[i],at(x,y))
  assert.equal(data[i+1],code(u*c+v*s))
  assert.equal(data[i+2],code(v*c-u*s))
  assert.equal(data[i+3],255)
  const dx=grainSlope(sand)*(data[i+1]-128)/255
  const dz=grainSlope(sand)*(data[i+2]-128)/255
  const q=dx*dx+dz*dz
  xsum+=dx;zsum+=dz;max=Math.max(max,q);variance+=q
 }
 const rms=Math.sqrt(variance/values.length)
 console.log({sand,rms,maxSlope:Math.sqrt(max),meanX:xsum/values.length,meanZ:zsum/values.length})
 assert(Math.sqrt(max)<.81&&rms>.10&&rms<.30)
 assert(Math.abs(xsum)/values.length<.001&&Math.abs(zsum)/values.length<.001)
 assert.equal(map.wrapS,RepeatWrapping);assert.equal(map.wrapT,RepeatWrapping)
 assert(map.generateMipmaps&&map.minFilter===LinearMipmapLinearFilter)
 let sum=0,power=0,edge=0,texture=0
 for(let j=0;j<values.length;j++){
  const v=values[j],x=j%512
  sum+=v;power+=v*v
  if(x===0)edge+=Math.abs(v-values[j+511])
  else texture+=Math.abs(v-values[j-1])
 }
 const mean=sum/values.length,sigma=Math.sqrt(power/values.length-mean**2)
 const seam=edge*511/texture
 console.log({sand,mean,sigma,seam})
 assert(mean>124&&mean<132&&sigma>18&&sigma<45)
 assert(seam>.68&&seam<1.32)
 map.dispose();copy.dispose()
}

const fine=litterMap(false),short=litterMap(false,true)
assert.equal(short.image.width,256)
assert.equal(short.image.height,256)
assert.equal(short.image.data,litterMap(false,true).image.data)
assert.equal(short.anisotropy,1)
assert.equal(short.minFilter,LinearMipmapLinearFilter)
assert.ok(short.generateMipmaps)
assert.equal(short.format,RedFormat)
const a=litterTile(false),b=short.image.data as Uint8Array
for(let i=0;i<b.length;i++){
 const k=2*(i%256+512*Math.floor(i/256))
 assert.equal(b[i],Math.round((a[k]+a[k+1]+a[k+512]+a[k+513])/4))
}
fine.dispose();short.dispose()
