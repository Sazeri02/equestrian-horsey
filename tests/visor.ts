import {Group,Mesh,MeshStandardMaterial} from 'three'
import assert from 'node:assert/strict'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'
for(const low of [false,true])for(const rider of [0,1,2]){
 const face=new Group()
 const express=withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),false))
 const eyes=['Left eyelids','Right eyelids'].map(k=>(face.getObjectByName(k) as Mesh).geometry)
 const rows=low?12:24,cols=low?22:48
 const close=(Math.PI*2-1.41-rider)/1.327
 const aperture=()=>{
  const g=eyes[0].attributes.position,start=(cols/2)*(rows+1)
  return (g.getY(start+2*rows/3)-g.getY(start+rows/6))*1000
 }
 express(0,0,0)
 const rest=aperture()
 const capture=()=>eyes.flatMap(g=>['position','normal','color'].map(k=>g.attributes[k].array.slice()))
 const initial=capture()
 express(close,0,0)
 const shut=aperture()
 assert(rest>8&&shut<.4)
 express(0,0,1)
 const fold=aperture()
 assert(fold<rest&&fold>7)
 express(close-31/120,-1,.72)
 let maxStep=0
 for(let i=-30;i<=30;i++){
  const before=aperture()
  express(close+i/120,i/30,.72)
  maxStep=Math.max(maxStep,Math.abs(aperture()-before))
  for(const g of eyes){
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
   for(let j=0;j<=cols;j++)for(let k=0;k<rows;k++){
    const n=j*(rows+1)+k,p=g.attributes.position
    assert(p.getY(n+1)>p.getY(n))
   }
  }
 }
 express(0,0,0);assert.deepEqual(capture(),initial)
 express(0,1,0);const right=capture()
 express(0,-1,0);const left=capture()
 for(const i of [0,3]){
  assert.deepEqual(right[i],left[i]);assert.notDeepEqual(right[i+2],left[i+2])
 }
 console.log(JSON.stringify({low,rider,rest,shut,fold,maxStep,frames:61}))
}
