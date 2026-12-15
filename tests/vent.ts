import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {skirt} from '../web/apparel'

for(const outfit of ['jump','dress','xc']){
 const jacket=new Group(),torso=new Group()
 const hem=skirt(jacket,new MeshStandardMaterial(),outfit==='dress',outfit==='xc')
 const pos=(jacket.children[0] as Mesh).geometry.attributes.position
 function sample(flow:number,phase:number,time:number,lift:number,load:number){
  for(const side of [-1,1])hem(-.8,side,new Vector3(0,0,.092*side),new Vector3(.32,-.28,.24*side),torso,flow,phase,time,lift,load)
  return Array.from(pos.array)
 }
 const rest=sample(0,0,0,0,0)
 const crest=sample(1,.32,.7,1,0)
 const swing=sample(1,2.33,.8,0,0)
 const strike=sample(1,2.33,.8,0,1)
 assert.deepEqual(crest,sample(1,.32,.7,1,0))
 assert.deepEqual(rest,sample(0,1.2,17,0,0))
 if(outfit!=='jump'){
  for(const pose of [crest,swing,strike])assert.deepEqual(pose,rest)
  continue
 }
 for(const i of [0,pos.count/2]){
  const k=3*i,back=k+15*31*3
  assert.deepEqual(crest.slice(k,k+93),rest.slice(k,k+93))
  assert.ok(crest[back+1]-rest[back+1]>.022)
  assert.ok(swing[back+1]-strike[back+1]>.005)
  assert.ok(crest.every(Number.isFinite))
 }
 for(const pose of [rest,crest,swing,strike])for(let row=0;row<11;row++){
  const left=row*31*3+2,right=left+pos.count/2*3
  assert.ok(pose[left]>pose[right],'Upper back opened at row '+row)
 }
}
console.log('Coat vent, shoulder of seam, airflow, lift, compression and seeking passed')
