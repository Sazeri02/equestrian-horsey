import assert from 'node:assert/strict'
import * as T from 'three'
import {planting} from '../web/bank'
import {garden} from '../web/park'
import {treeShape} from '../web/groves'

const plan=garden(0)
assert.equal(plan.length,244)
const vector=new T.Vector3(),matrix=new T.Matrix4()
for(const low of [true,false]){
 // Check the actual tips of the transplanted trees on each side of
 // the timing end, including the banks where the two walls meet.
 let slope=0,strip=0,triangles=0,wood=0,highest=0
 for(const kind of ['scrub','olive','pine','cypress'] as const){
  const plants=plan.filter(p=>p.kind===kind)
  const count=kind==='scrub'||kind==='cypress'?1:3
  for(let j=0;j<count;j++){
   const {geo,wind}=treeShape(kind,low,4+j*43,true)
   const pos=geo.attributes.position
   // The trunk and all the new secondary shoots use the solid bark
   // corner of the atlas. Sprays each use two textured triangles.
   const index=geo.index!,uv=geo.attributes.uv
   let bark=0
   for(let k=0;k<index.count;k+=3)if(uv.getX(index.getX(k))<.005)bark++
   for(let i=j;i<plants.length;i+=count){
    const {x,y,z,yaw,w,h}=plants[i]
    triangles+=index.count/3;wood+=bark
    if(!y)continue
    const behind=z< -76
    if(behind)strip++
    else slope++
    matrix.makeRotationY(yaw).scale(vector.set(w,h,w)).setPosition(x,y,z)
    for(const tick of [0,239,748]){
     wind(tick)
     for(let k=0;k<pos.count;k++){
      vector.fromBufferAttribute(pos,k).applyMatrix4(matrix)
      if(behind)assert.ok(vector.z< -77.17&&vector.z> -80.2)
      else{
       assert.ok(Math.abs(vector.x)>45&&Math.abs(vector.x)<60.9&&vector.z< -60&&vector.z> -75.95)
       highest=Math.max(highest,vector.y)
      }
     }
    }
   }
  }
 }
 const sprays=(triangles-wood)/2
 console.log({low,slope,strip,triangles,wood,sprays,highest})
 assert.equal(slope,32);assert.equal(strip,8)
 assert.equal(wood,low?21056:61178)
 assert.equal(sprays,low?5068:16374)
 assert.ok(highest>10&&highest<14)

 const group=new T.Group()
 planting(group,low)
 const plants=(group.children.at(-1) as T.Mesh).geometry
 const p=plants.attributes.position
 assert.equal(plants.index!.count/3,low?14944:28440)
 // At half-metre intervals, measure the upper edge of the two long
 // beds and check for shoots trailing over the retaining wall.
 for(const side of [-1,1]){
  const top=Array(35).fill(0)
  let tips=0
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   assert.ok(x> -46.06&&x<45.06&&y>2.15&&y<7.31&&z> -72.65&&z< -63.68)
   const j=Math.floor((x*side-14.4)*2)
   if(j<0||j>=top.length||Math.abs(z+72)>1)continue
   top[j]=Math.max(top[j],y-5.78)
   if(z> -71.28&&y<5.72)tips++
  }
  const min=Math.min(...top),max=Math.max(...top)
  console.log({side,min,max,tips})
  assert.ok(min>.15&&max>1&&max-min>.5&&tips>10)
 }
}
