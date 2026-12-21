import assert from 'node:assert/strict'
import * as T from 'three'
import {group,V} from '../web/mesh'
import {earth} from '../web/perimeter'
import {dates} from '../web/dates'

for(const low of [false,true]){
 const sc=new T.Scene(),soil=group(sc)
 for(const side of [0,1,3]){
  const a=side*Math.PI/2,d=side?45:60,w=105-d
  const g=group(soil,-d*Math.sin(a),0,-d*Math.cos(a))
  g.rotation.y=a
  earth(g,-w-15.7,w+15.7,6.96,low,new T.Texture())
 }
 const move=dates(sc,soil,low)
 const plants=sc.children.filter((o):o is T.Mesh=>o instanceof T.Mesh&&o.name==='Date palms')
 assert.equal(plants.length,4)
 const sample=(tick:number)=>{
  move(tick)
  return plants.map(o=>o.morphTargetInfluences!.slice())
 }
 const first=sample(720)
 assert.notDeepEqual(sample(765),first)
 assert.deepEqual(sample(720),first)
 const ray=new T.Raycaster(),stem=new T.Raycaster()
 let hits=0,triangles=0
 for(const [i,palm] of plants.entries()){
  const side=i<2?-1:1,end=i%2?1:-1
  const geo=palm.geometry,p=geo.attributes.position
  triangles+=geo.index!.count/3
  const q=V()
  for(let k=0;k<p.count;k++){
   palm.getVertexPosition(k,q)
   assert.ok(side*q.x>45&&end*q.z>59.8&&q.y<15)
  }
  for(const [u,v] of [[4.7,7.7],[10.43,9.55],[8.82,3.32],[5.94,12.21]]){
   ray.set(V(side*(45+u),16,end*(60+v)),V(0,-1))
   const root=ray.intersectObject(soil,true)[0].point
   for(const y of [-.05,.06])for(let j=0;j<4;j++){
    const angle=j*Math.PI/2
    stem.set(root.clone().setY(root.y+y),V(Math.cos(angle),0,Math.sin(angle)))
    const distance=stem.intersectObject(palm,false)[0]?.distance
    assert.ok(distance>.12&&distance<.34)
    hits++
   }
  }
 }
 console.log({low,hits,triangles})
}
