import assert from 'node:assert/strict'
import * as T from 'three'
import {fineDust,grit} from '../web/grit'

const m=new T.MeshStandardMaterial()
fineDust(m)
const normals=m.normalMap!,shade=m.aoMap!
const {dust,grit:rgb}=grit()
assert.deepEqual(dust,shade.image.data)
assert.deepEqual(rgb,normals.image.data)
for(const map of [normals,shade]){
 assert.equal(map.wrapS,T.RepeatWrapping)
 assert.equal(map.wrapT,T.RepeatWrapping)
 assert.ok(map.generateMipmaps&&map.repeat.y>4&&map.repeat.x>4)
}
const n=normals.image.width
let max=0,shadeSum=0,light=0,pit=0,flat=0,bent=0
for(let i=0;i<dust.length;i++){
 const x=rgb[4*i]-128,y=rgb[4*i+1]-128,z=rgb[4*i+2]-128
 max=Math.max(max,Math.abs(Math.hypot(x,y,z)/127-1))
 assert.ok(z>0)
 if(z>=125)flat++
 if(z<=118)bent++
 if(dust[i]>248)light++
 if(dust[i]<182)pit++
 shadeSum+=dust[i]
}
assert.ok(max<.015&&light>30000&&pit>8000&&bent>18000&&flat>25000)
console.log({n,max,light,pit,sun:shadeSum/(255*n*n),flat,bent})
for(const horizontal of [true,false]){
 let inner=0,seam=0
 for(let x=0;x<n;x++)for(let y=0;y<n;y++){
  const i=x*n+y,j=horizontal?x*n+(y+1)%n:((x+1)%n)*n+y
  const step=Math.abs(dust[i]-dust[j])+Math.abs(rgb[i*4]-rgb[j*4])+Math.abs(rgb[4*i+1]-rgb[4*j+1])
  if((horizontal?y:x)===n-1)seam+=step
  else inner+=step
 }
 const ratio=(n-1)*seam/inner
 console.log({horizontal,ratio})
 assert.ok(ratio>.86&&ratio<1.14)
}
let released=0
for(const map of [normals,shade])map.addEventListener('dispose',()=>released++)
m.dispose()
assert.equal(released,2)
