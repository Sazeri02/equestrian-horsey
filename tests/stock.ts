import * as T from 'three'
import {tailoring} from '../web/stock'
import {material,bake,withDetail} from '../web/mesh'
import {riderBack} from '../web/back'
import assert from 'node:assert/strict'

for(const low of [false,true])for(const xc of [false,true])for(const tone of [0x12284d,0x822733,0x164744]){
 const coat=new T.Group()
 withDetail(low,()=>tailoring(coat,material(tone,.86),material(0xf9f5e6,.84),material(0xe3b878,.25,.72),xc,low))
 bake(coat)
 const back=riderBack(coat)
 function sample(lower:number,upper:number){
  back.align(lower,upper)
  back.dress()
  return coat.children.map(obj=>{
   const g=(obj as T.Mesh).geometry as T.BufferGeometry
   const p=g.attributes.position,n=g.attributes.normal
   assert.equal(p.count,n.count)
   assert.ok(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite))
   const a=new T.Vector3(),b=a.clone(),c=a.clone()
   const idx=g.index!.array
   for(let j=0;j<idx.length;j+=3){
    a.fromBufferAttribute(p,idx[j]);b.fromBufferAttribute(p,idx[j+1]);c.fromBufferAttribute(p,idx[j+2])
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20)
   }
   return p.array.slice()
  })
 }
 const quiet=sample(0,0)
 assert.notDeepEqual(quiet,sample(.12,-.153))
 sample(-.08,.036)
 assert.deepEqual(quiet,sample(0,0))
}
console.log('Three jacket colours, two detail tiers, eventing and formal collars, panel area, forward bend and repeat pose passed')
