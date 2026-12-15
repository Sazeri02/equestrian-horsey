import assert from 'node:assert/strict'
import * as T from 'three'
import {joinedInstances,seat} from '../web/batches'

// Compare every corner in submission order, including coincident points
// at creases, tilted non-uniform scale normals and mirrored UV seams.
let corners=0
for(const shape of [seat(true),seat(false),seat(true,true),new T.BoxGeometry(),new T.DodecahedronGeometry(1),new T.PlaneGeometry(.21,.26).rotateX(-Math.PI/2)]){
 const live=shape instanceof T.PlaneGeometry||!shape.index
 const maps=shape instanceof T.PlaneGeometry
 const mat=new T.MeshLambertMaterial({vertexColors:!!shape.attributes.color})
 if(maps)mat.map=new T.Texture()
 if(live){
  mat.onBeforeCompile=shader=>{shader.fragmentShader+='\n// stream shading'}
  mat.customProgramCacheKey=()=>'stream shading'
 }
 if(!shape.index){
  const colors=new Float32Array(shape.attributes.position.count*3).map((_,i)=>.4+.48*Math.sin(i*.19)**2)
  shape.setAttribute('color',new T.BufferAttribute(colors,3))
  mat.vertexColors=true
 }
 const m=new T.InstancedMesh(shape,mat,7)
 m.frustumCulled=!live;m.receiveShadow=live;m.name=maps?'Soil':'Block'
 const matrix=new T.Matrix4()
 function reset(n:number){
  m.count=n
  for(let i=0;i<n;i++){
   matrix.makeRotationFromEuler(new T.Euler(.25*i,.47*n,-.26*i)).scale(new T.Vector3(1+i*.3,i===2?.001:.9,1.045)).setPosition(i*2,3-i,2*i+n)
   m.setMatrixAt(i,matrix)
   if(!maps)m.setColorAt(i,new T.Color(.15+.1*i,.1*n,.43))
  }
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
 reset(live?0:7)
 const {mesh,write}=joinedInstances(m,live)
 const g=mesh.geometry,unit=shape.index?.count??shape.attributes.position.count
 assert.equal(mesh.receiveShadow,live)
 assert.equal(mesh.material.onBeforeCompile,mat.onBeforeCompile)
 assert.equal(mesh.material.customProgramCacheKey(),mat.customProgramCacheKey())
 assert.equal(mesh.frustumCulled,!live)
 assert.equal(mesh.name,m.name)
 if(!live)assert.deepEqual(g.boundingSphere,m.boundingSphere)
 const buf=g.attributes.position.array
 for(const n of live?[0,7,4,0,2,7]:[7]){
  if(live)reset(n)
  write()
  assert.equal(g.drawRange.count,n*unit)
  assert.equal(mesh.visible,n>0)
  assert.equal(buf,g.attributes.position.array)
  const revision=(g.attributes.position as T.BufferAttribute).version
  write()
  assert.equal((g.attributes.position as T.BufferAttribute).version,revision)
  for(let i=0;i<n;i++){
   m.getMatrixAt(i,matrix)
   const tint=new T.Color()
   if(m.instanceColor)m.getColorAt(i,tint)
   const normal=new T.Matrix3().getNormalMatrix(matrix)
   for(let j=0;j<unit;j++){
    const s=shape.index?.getX(j)??j,k=unit*i+j,v=g.index?.getX(k)??k
    const xyz=(a:T.BufferGeometry,which:string,n:number)=>new T.Vector3().fromBufferAttribute(a.attributes[which],n)
    const p=xyz(shape,'position',s).applyMatrix4(matrix)
    const d=xyz(shape,'normal',s).applyNormalMatrix(normal)
    assert.ok(p.distanceTo(xyz(g,'position',v))<2e-6,'Transformed corner moved')
    assert.ok(d.distanceTo(xyz(g,'normal',v).normalize())<2e-6,'Light direction changed')
    if(maps){
     for(const key of ['getX','getY'] as const)assert.equal(g.attributes.uv[key](v),shape.attributes.uv[key](s))
    }else{
     const c=new T.Vector3(tint.r,tint.g,tint.b)
     if(shape.attributes.color)c.multiply(xyz(shape,'color',s))
     assert.ok(c.distanceTo(xyz(g,'color',v))<2e-6,'Linear colour mismatch')
    }
    corners++
   }
  }
 }
}
console.log(corners,'ordered vertices match. Bounds, triangle order, inverse-transpose normals, colour, UV, buffer reuse and empty/rewind transitions passed.')
