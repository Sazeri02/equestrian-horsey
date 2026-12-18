import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SkinnedMesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {lay,polish} from '../web/polish'
import {definition} from '../web/guard'

for(const compact of [true,false]){
 const file=readFileSync(compact?'public/thalia-lite.glb':'public/thalia.glb')
 const model=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 const source=(model.scene.getObjectByName('Thalia') as SkinnedMesh).geometry
 for(let i=0;i<6;i++){
  const base=mountBody(source.clone(),i)
  const geo=compact?base:definition(base)
  const p=geo.attributes.position,prior=p.array.slice()
  polish(geo)
  const band=geo.attributes.polish
  let high=0,low=0,neck=0,shoulder=0,hip=0
  for(let j=0;j<p.count;j++){
   const a=band.getX(j),x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   assert.ok(a>=-.46&&a<=1&&Math.abs(a-lay(x,y,-z))<1e-6)
   if(y<.78||x>1.145||x>-.32&&x<.285)assert.equal(a,0)
   if(a>.58){high++;if(x<0)hip++;else if(y<1.46)shoulder++;else neck++}
   if(a<-.05)low++
  }
  assert.deepEqual(p.array,prior)
  assert.ok(Math.min(hip,shoulder,neck,low)>30)
  console.log(compact,i,high,low,hip,shoulder,neck)
 }
 assert.equal(source.attributes.polish,undefined)
}
