import assert from 'node:assert/strict'
import * as T from 'three'
import {pearlCanopy,pearlPoint} from '../web/pearl'
import {lightBank} from '../web/floodlights'
import {V,bake,group,withDetail} from '../web/mesh'
import './rig-canvas'

for(const low of [false,true])withDetail(low,()=>{
 const sc=new T.Scene(),shell=group(sc),track=group(sc)
 const towers:T.Box3[]=[]
 for(const x of [-50,50])for(const z of [-57,57]){
  const lamps=new T.Scene(),tower=group(lamps)
  lightBank(lamps,tower,x,z)
  // Exclude the screen-space flare. Include all 18 lenses and the frame.
  const bank=new T.Box3().setFromObject(tower,true)
  bank.union(new T.Box3().setFromObject(lamps.getObjectByName('Floodlights')!,true))
  towers.push(bank.expandByScalar(.25))
 }
 const ray=new T.Raycaster()
 let checked=0,seams=0,bays=0
 const start:T.Vector3[][]=[],end:T.Vector3[][]=[]
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,w=side%2?60:45,d=105-w
  const g=group(shell,-d*Math.sin(a),0,-d*Math.cos(a))
  g.rotation.y=a
  const edge=group(track)
  edge.position.copy(g.position)
  edge.rotation.copy(g.rotation)
  pearlCanopy(g,edge,w)
  const cloth=g.children.filter(o=>o.name==='Pearl sail')
  const points=(o:T.Object3D,last:number)=>{
   const p=(o as T.Mesh).geometry.attributes.position
   return Array.from({length:7},(_,i)=>g.localToWorld(V().fromBufferAttribute(p,last+i)))
  }
  start.push(points(cloth[0],0))
  end.push(points(cloth.at(-1)!,42))
  g.updateMatrixWorld(true)
  for(const [i,panel] of cloth.entries()){
   bays++
   for(let x=0;x<6;x++)for(let j=0;j<6;j++){
    const p=g.localToWorld(pearlPoint(w,i+(x+.5)/6,1.88+(j+.5)*20.29/6))
    ray.set(p.clone().setY(0),V(0,1))
    const lower=ray.intersectObject(panel)[0]?.point.y
    ray.set(p.clone().setY(32),V(0,-1))
    const upper=ray.intersectObject(panel)[0]?.point.y
    assert.ok(lower>14&&upper<27&&Math.abs(upper-lower-.12)<.00001)
    checked++
   }
  }
 }
 for(let i=0;i<4;i++)for(let k=0;k<7;k++){
  assert.ok(end[i][k].distanceTo(start[(i+3)%4][k])<.00001)
  seams++
 }
 let triangles=0
 for(const r of [shell,track]){
  bake(r,true)
  const geo=(r.children[0] as T.Mesh).geometry
  const tri=new T.Triangle(),p=geo.attributes.position,idx=geo.index!
  for(let k=0;k<idx.count;k+=3){
   tri.setFromAttributeAndIndices(p,idx.getX(k),idx.getX(k+1),idx.getX(k+2))
   assert.ok(tri.getArea()>1e-7)
   for(const bank of towers)assert.ok(!bank.intersectsTriangle(tri))
   triangles++
  }
 }
 assert.equal(bays,94)
 console.log({low,bays,checked,seams,triangles})
})
