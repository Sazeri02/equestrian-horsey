import {strict as assert} from 'node:assert'
import {RepeatWrapping,LinearMipmapLinearFilter} from 'three'
import {litterTile,litterMap} from '../web/litter'

for(const sand of [false,true]){
 const map=litterMap(sand),copy=litterMap(sand)
 const values=map.image.data as Uint8Array
 assert.notEqual(copy,map)
 assert.equal(values,copy.image.data)
 assert.deepEqual(values,litterTile(sand))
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
const a=fine.image.data as Uint8Array,b=short.image.data as Uint8Array
for(let i=0;i<b.length;i++){
 const k=2*(i%256+512*Math.floor(i/256))
 assert.equal(b[i],Math.round((a[k]+a[k+1]+a[k+512]+a[k+513])/4))
}
fine.dispose();short.dispose()
