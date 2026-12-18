import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {SkinnedMesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {definition} from '../web/guard'
import {cinematicModel} from '../web/detail'
import {softenWithers} from '../web/withers'
import {shelterCoat} from '../web/saddlecloth'

for(const compact of [true,false]){
 const file=readFileSync(compact?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 for(const model of compact?[scene]:[scene,cinematicModel(scene)]){
  const mesh=model.getObjectByName('Thalia') as SkinnedMesh
  const src=mesh.geometry
  const source=src.attributes._hide.array.slice()
  for(let mount=0;mount<6;mount++){
   const g=definition(mountBody(src.clone(),mount),compact)
   if(compact)softenWithers(g)
   const {position:p,_hide:h}=g.attributes
   const old=g.clone()
   shelterCoat(g)
   const prev=old.attributes._hide
   let left=0,right=0,dock=0
   for(let i=0;i<p.count;i++){
    const a=h.getX(i),b=prev.getX(i)
    assert.ok(a<=b&&a>=b*.14)
    for(let k=1;k<4;k++)assert.equal(h.getComponent(i,k),prev.getComponent(i,k))
    if(a===b)continue
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    assert.ok(y>=1.04&&x<.51&&y<1.8)
    if(x<-.75){
     assert.ok(Math.abs(z)<.28)
     if(b-a>.45)dock++
    }else{
     assert.ok(x>-.55&&y>1.05)
     if(b-a>.25){if(z>0)left++;else right++}
    }
   }
   for(const key of Object.keys(g.attributes))if(key!=='_hide')
    assert.deepEqual(g.attributes[key].array,old.attributes[key].array)
   assert.deepEqual(g.index!.array,old.index!.array)
   assert.deepEqual(src.attributes._hide.array,source)
   console.log(p.count,mesh.skeleton.bones.length,mount,left,right,dock)
   assert.ok(Math.min(left,right,dock)>10)
  }
 }
}
