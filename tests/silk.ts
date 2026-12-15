import assert from 'node:assert/strict'
import * as T from 'three'
import {plume} from '../web/tail'
import {fibres} from '../web/mane'
import {V} from '../web/mesh'

for(let mount=0;mount<6;mount++)for(const low of [false,true]){
 const hair=plume(new T.Group(),low,mount)
 const core=hair.mesh.geometry
 const shell=hair.mesh.getObjectByName('Tail guard hairs') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 // The solid central shaft has a 13–23 mm radius at 25% length.
 // An opacity change must never fatten the central locks.
 hair.set(0,0,0,0,0,0,0)
 const p=core.attributes.position,step=3*(low?14:22)
 // Hair anchors must stay fixed relative to the moving rump when
 // the dock lifts. The 3 vertices of each cross-section can rotate.
 const anchors=()=>hair.ends.map((_,i)=>{
  const v=V()
  for(let j=0;j<3;j++)v.add(V().fromBufferAttribute(p,i*step+j))
  return v.divideScalar(3)
 })
 const rest=anchors()
 const lateral=rest.map(a=>a.z)
 const width=Math.max(...lateral)-Math.min(...lateral)
 assert.ok(width>.13&&width<.145)
 hair.set(3.2,8,1.4,.36,.08,0,0,.035,1,0,V(),.93)
 anchors().forEach((a,i)=>assert.ok(a.distanceTo(rest[i])<.000001))
 hair.set(0,0,0,0,0,0,0)
 for(let i=0;i<(low?32:81);i++){
  const point=(j:number)=>V().fromBufferAttribute(p,i*step+3*(low?3:5)+j)
  const radius=point(0).distanceTo(point(1))/Math.sqrt(3)
  assert.ok(radius>.011&&radius<(low?.068:.039),String(radius))
 }
 if(low){assert.equal(shell,undefined);continue}
 assert(shell&&!shell.castShadow&&!shell.material.depthWrite&&shell.material.transparent&&shell.material.forceSinglePass)
 assert.equal(shell.material.map,fibres)
 const outer=shell.geometry
 assert.equal(core.drawRange.count,81*21*6*3)
 assert.equal(outer.index!.count,35*21*6*3)
 assert.deepEqual(outer.index!.array,core.index!.array.slice(core.drawRange.count))
 for(const field of ['position','normal','uv'])assert.equal(outer.attributes[field],core.attributes[field])
 const {color,position,normal}=outer.attributes
 let min=1,max=0
 for(let i=0;i<color.count;i++){
  min=Math.min(min,color.getW(i));max=Math.max(max,color.getW(i))
 }
 assert.ok(min>.12&&max<.6)
 const pose=(tick:number)=>hair.set(3+tick/120,7.6,2.3+.081*tick,.28,.13,0,0,tick/120,1,.11,V(),.938)
 const frames=new Map()
 for(let tick=-40;tick<=70;tick+=3){
  pose(tick)
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  if(tick%4===0)frames.set(tick,[position.array.slice(),normal.array.slice()])
 }
 for(const [tick,[p,n]] of [...frames.entries()].reverse()){
  pose(tick)
  assert.deepEqual(p,position.array)
  assert.deepEqual(n,normal.array)
 }
 console.log('Tail',mount,core.drawRange.count/3,outer.index!.count/3,'triangles',frames.size,'reverse seeks')
}
