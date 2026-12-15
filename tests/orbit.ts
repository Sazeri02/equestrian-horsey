import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cinematicModel} from '../web/detail'
import {orbitalHair} from '../web/orbit'
import {mountBody} from '../web/conformation'
import type * as T from 'three'

for(const file of ['thalia-lite','thalia']){
 const raw=readFileSync('public/'+file+'.glb')
 const base=(await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')).scene
 for(const model of file==='thalia'?[base,cinematicModel(base)]:[base]){
  const horse=model.getObjectByName('Thalia') as T.SkinnedMesh
  const src=horse.geometry
  const p=src.attributes.position
  const original=src.attributes.color.array.slice()
  for(let mount=0;mount<6;mount++){
   const g=mount?mountBody(src,mount):src.clone(),c=g.attributes.color
   const before=c.array.slice()
   orbitalHair(g,mount)
   const moved=[0,0]
   for(let i=0;i<p.count;i++){
    const j=i*c.itemSize
    if(before[j]===c.array[j]&&before[j+1]===c.array[j+1]&&before[j+2]===c.array[j+2])continue
    const x=p.getX(i)-1.252,y=p.getY(i)-1.9,z=p.getZ(i)
    assert.ok(Math.abs(z)>.058&&Math.hypot(x,y)<.108)
    const u=x/(x>0?.069:.063),roll=y+.12*x
    assert.ok(Math.hypot(u,roll/(roll>0?.045:.058))>.44)
    for(const v of [c.getX(i),c.getY(i),c.getZ(i)])assert.ok(v>=0&&v<=1)
    moved[Number(z>0)]++
   }
   assert.ok(moved.every(n=>n>8))
   assert.deepEqual(src.attributes.color.array,original)
   console.log(file,horse.skeleton.bones.length,mount,moved)
  }
 }
}
