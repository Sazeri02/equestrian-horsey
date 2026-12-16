import assert from 'node:assert/strict'
import * as T from 'three'
import {forelock} from '../web/headstall'
import {grooming} from '../web/groom'

for(const low of [true,false])for(const dress of [true,false]){
 const dyes=new Set<string>()
 let minArea=Infinity,maxTravel=0
 for(const [mount] of grooming.entries()){
  const root=new T.Group()
  const set=forelock(root,low,dress,mount)
  let strands=0
  for(const soft of [false,true]){
   const h=root.getObjectByName(soft?'Forelock tips':'Forelock') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
   assert.equal(h.material.depthWrite,!soft)
   assert.equal(h.material.transparent,soft)
   assert.equal(h.castShadow,!soft)
   if(soft)assert.equal(h.material.alphaMap!.channel,1)
   const g=h.geometry,{position,normal,color}=g.attributes
   const a=new T.Vector3(),b=a.clone(),c=a.clone()
   if(!soft)dyes.add(Array.from(color.array.slice(0,3)).join(','))
   const total=low?46:129,base=Math.ceil(total*.21),count=soft?total-base:base
   strands+=count
   const rows=position.count/(2*count)
   assert.equal(color.itemSize,4)
   assert.equal(g.index!.count,count*(rows-1)*6)
   assert.equal(g.attributes.uv1.count,position.count)
   let left=0,right=0
   assert.equal(rows,low?13:21)
   for(let i=0;i<position.count;i++){
    const travel=a.fromBufferAttribute(g.morphAttributes.position[0],i).length()
    const skew=b.fromBufferAttribute(g.morphAttributes.position[1],i)
    if(i%(rows*2)<2){assert.equal(travel,0);assert.equal(skew.length(),0)}
    if(i%(rows*2)>=2*rows-2)assert.equal(color.getW(i),soft?0:1)
    left=Math.min(left,skew.z);right=Math.max(right,skew.z)
    maxTravel=Math.max(maxTravel,travel)
    assert.ok(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<1e-5)
   }
   if(soft)assert.ok(left<0&&right>0)
   for(let j=0;j<=100;j++){
    set(j*.063,11,Math.sin(j),j*.005-.13)
    const gain=h.morphTargetInfluences![0]
    assert.ok(gain>=0&&gain<=1)
    assert.ok(Math.abs(h.morphTargetInfluences![1])<1)
   }
   for(const gain of [0,1])for(const shift of [-1,0,1]){
    h.morphTargetInfluences![1]=shift
    h.morphTargetInfluences![0]=gain
    for(let j=0;j<g.index!.count;j+=3){
     h.getVertexPosition(g.index!.getX(j),a)
     h.getVertexPosition(g.index!.getX(j+1),b)
     h.getVertexPosition(g.index!.getX(j+2),c)
     minArea=Math.min(minArea,b.sub(a).cross(c.sub(a)).length()*5e5)
    }
   }
  }
  assert.equal(strands,low?46:129)
 }
 assert.ok(minArea>0&&maxTravel>0&&maxTravel<(dress?.004:.021))
 assert.equal(dyes.size,6)
 console.log('Forelock',{low,dress,minArea,maxTravel})
}
