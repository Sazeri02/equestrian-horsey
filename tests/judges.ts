import {strict as assert} from 'node:assert'
import * as T from 'three'
import {judgesBoxes} from '../web/officials'
import {bake,withDetail} from '../web/mesh'
import {galleryBounce} from '../web/gallery-bounce'
import {galleryShade} from '../web/gallery-shade'
import {daylightAxis} from '../web/mast'
import {courtFlags} from '../web/perimeter'
import {dressage} from '../content/courses'

const ctx=new Proxy({},{get:()=>()=>{}})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx})}})
for(const low of [true,false]){
 const structure=new T.Group(),sun=daylightAxis(0,true)
 withDetail(low,()=>judgesBoxes(structure,low))
 assert.equal(structure.children.length,3)
 for(const house of structure.children){
  const bounds=new T.Box3().setFromObject(house)
  assert.ok(bounds.max.z< -62.75&&bounds.min.z> -68.4)
  assert.ok(bounds.min.y>=-1e-6&&bounds.min.y<.005&&bounds.max.y>3.04)
  assert.equal(house.children.filter(o=>o.name==='Scoring desk').length,2)
 }
 bake(structure,true,32)
 const {stats,cover}=galleryShade([structure],sun,false,false,low)
 const bounce=galleryBounce([structure],{site:0,sand:true,low,late:false,night:false,soft:false,sun,cover})
 assert.ok(cover(0,1.68,-65)>.65)
 assert.ok(cover(0,.05,-60)===0)
 assert.ok(stats.sheltered>0&&bounce.hits>0&&bounce.occupied>0)
 console.log({low,triangles:stats.triangles,shade:stats.sheltered,paths:bounce.paths,hits:bounce.hits})
 const scene=new T.Scene()
 const posts=[new T.Vector3(21.5,5.052,-20),new T.Vector3(-21.5,5.052,-40)]
 const fly=courtFlags(scene,dressage('test','Test'),low,posts)
 const p=(scene.getObjectByName('Crest flags') as T.Mesh).geometry.attributes.position
 const cols=low?6:10,rows=low?6:12
 assert.equal(p.count,(cols+1)*(rows+1)*2)
 let stored
 for(const tick of [221,605,221]){
  fly(tick)
  let k=0
  for(const post of posts)for(let j=0;j<=rows;j++){
   let prev=new T.Vector3()
   for(let i=0;i<=cols;i++){
    const q=new T.Vector3().fromBufferAttribute(p,k++)
    if(i===0)assert.ok(q.distanceTo(post.clone().add(new T.Vector3(0,1.6*1.49/2.44*j/rows,0)))<1e-5)
    else assert.ok(q.distanceTo(prev)<1.6/cols+.00001&&q.distanceTo(prev)>1.47/cols)
    prev=q
   }
  }
  if(!stored)stored=p.array.slice()
  else if(tick===221)assert.deepEqual(stored,p.array)
  else assert.notDeepEqual(stored,p.array)
 }
}
