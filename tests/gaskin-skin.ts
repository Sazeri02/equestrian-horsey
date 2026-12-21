import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SkinnedMesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {definition} from '../web/guard'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {stifle} from '../web/stifle'
import {tendons} from '../web/tendons'

// Bound the fold on the tibia independently of the thigh above it.
const delta=new Vector3(),dn=delta.clone()
for(const low of [true,false]){
 const bytes=readFileSync('public/'+(low?'thalia-lite':'thalia')+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 for(const model of low?[scene]:[scene,cinematicModel(scene)]){
  const horse=model.getObjectByName('Thalia') as SkinnedMesh
  const source=horse.geometry
  for(let m=0;m<6;m++){
   const g=mountBody(source,m)
   tendons(g)
   horse.geometry=definition(g,low)
   const set=stifle(horse,low),p=g.attributes.position
   set(-1,.23);set(1,-.7)
   assert.deepEqual(horse.morphTargetInfluences,[.23,-.7])
   const moves=g.morphAttributes.position,turns=g.morphAttributes.normal
   let peak=0,rotation=0
   const changed=[0,0]
   for(let i=0;i<p.count;i++){
    if(p.getY(i)>.78||p.getX(i)>-.29)continue
    const side=Number(p.getZ(i)>0)
    assert.equal(delta.fromBufferAttribute(moves[1-side],i).lengthSq(),0)
    assert.equal(dn.fromBufferAttribute(turns[1-side],i).lengthSq(),0)
    delta.fromBufferAttribute(moves[side],i)
    dn.fromBufferAttribute(turns[side],i)
    if(p.getY(i)<=.631)assert.equal(delta.lengthSq()+dn.lengthSq(),0)
    if(delta.length()>.001)changed[side]++
    peak=Math.max(peak,delta.length())
    rotation=Math.max(rotation,dn.length())
   }
   console.log(m,p.count,changed,peak,rotation)
   assert.ok(Math.min(...changed)>10&&peak<.028&&rotation<.54)
  }
 }
}
