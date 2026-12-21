import assert from 'node:assert/strict'
import * as T from 'three'
import {ridingGlove} from '../web/grip'
import {hides} from '../web/glove-leather'

const {normal,leather}=hides()
let peak=0
for(let k=0;k<normal.length;k+=4){
 peak=Math.max(peak,Math.abs(Math.hypot(normal[k]-128,normal[k+1]-128,normal[k+2]-128)/127-1))
 assert.ok(normal[k+2]>127)
 assert.equal(leather[k+3],255)
}
assert.ok(peak<.015)
for(const dress of [true,false])for(const side of [-1,1]){
 const root=new T.Group()
 const {fingers,pose}=ridingGlove(root,side,false,dress)
 const palm=root.getObjectByName('Glove back') as T.Mesh
 assert.equal(palm.material,fingers.material)
 const leather=fingers.material as T.MeshStandardMaterial
 assert.ok(leather.map&&leather.normalMap)
 const map=leather.map.image
 let min=Infinity,total=0
 for(const obj of [palm,fingers]){
  const geo=obj.geometry
  const uv=geo.getAttribute('uv')!
  const first=uv.array.slice()
  for(let i=0;i<uv.count;i++){
   const x=uv.getX(i)*map.width,y=uv.getY(i)*map.height
   assert.ok(obj===palm?x>165&&x<505:x>5&&x<155)
   assert.ok(y>4&&y<507)
  }
  for(let i=0;i<geo.index!.count;i+=3){
   const [a,b,c]=[0,1,2].map(j=>geo.index!.getX(i+j))
   const size=(uv.getX(b)-uv.getX(a))*(uv.getY(c)-uv.getY(a))-(uv.getX(c)-uv.getX(a))*(uv.getY(b)-uv.getY(a))
   min=Math.min(min,Math.abs(size)*map.width*map.height/2)
   total++
  }
  for(let j=0;j<16;j++){
   pose(j/15,0);pose(.75,j/15)
   assert.deepEqual(uv.array,first)
  }
 }
 assert.ok(min>.06)
 console.log({dress,side,total,min,peak})
}
