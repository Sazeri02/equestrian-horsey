// Inspect the actual transformed geometry at representative moments along
// each approach, including the protruding programme, binoculars and camera.
import assert from 'node:assert/strict'
import * as T from 'three'
import {xc} from '../content/courses'
import {fieldAudience,ropeOffset} from '../web/banks'

for(const low of [false,true]){
 const scene=new T.Scene(),update=fieldAudience(scene,xc,low)
 const meshes=scene.children as T.InstancedMesh[]
 const matrix=new T.Matrix4(),point=new T.Vector3(),state=new Float32Array(100)
 const data=new Set<ArrayBufferLike>()
 for(const m of meshes){
  const geo=m.geometry
  for(const attr of Object.values(geo.attributes))data.add(attr.array.buffer)
  if(geo.index)data.add(geo.index.array.buffer)
  data.add(m.instanceMatrix.array.buffer)
 }
 let checks=0,min=Infinity,largest=0
 for(const g of xc.g.filter(q=>q.k&&!q.alt)){
  const rope=ropeOffset(xc,g)
  for(let i=0;i<13;i++){
   const dist=i*2.5-15
   state[0]=g.num*1800+i*30
   state[1]=g.p[0]+g.d[0]*dist
   state[2]=g.p[1]+g.d[1]*dist
   update(state)
   for(const m of meshes){
    if(!m.visible)continue
    if(m.instanceColor)data.add(m.instanceColor.array.buffer)
    const vertices=m.geometry.getAttribute('position')
    for(let j=0;j<m.count;j++){
     m.getMatrixAt(j,matrix)
     const dx=matrix.elements[12]-g.p[0],dz=matrix.elements[14]+g.p[1]
     const f=dx*g.d[0]-dz*g.d[1]
     if(f<-19.2||f>24||Math.abs(dx*g.d[1]+dz*g.d[0])>20)continue
     let local=Infinity
     for(let k=0;k<vertices.count;k++){
      point.fromBufferAttribute(vertices,k).applyMatrix4(matrix)
      const across=(point.x-g.p[0])*g.d[1]+(point.z+g.p[1])*g.d[0]
      local=Math.min(local,Math.abs(across)-rope)
      checks++
     }
     largest=Math.max(largest,vertices.count)
     min=Math.min(min,local)
     assert.ok(local>.12,'Spectator geometry overlaps the bank at '+g.num+' '+m.name+' '+local)
    }
   }
  }
 }
 assert.ok(checks>1e6)
 console.log(low?'Performance':'Full','checks',checks,'minimum distance outside rope in m',min,'largest part in vertices',largest,'unique geometry and instance attribute bytes',Array.from(data).reduce((n,b)=>n+b.byteLength,0))
}
