import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt} from '../content/circuit'
import {wingStyle} from '../web/wings'
import {aegean} from '../web/aegean'
import {bake,withDetail} from '../web/mesh'
import {fall,polePose} from '../web/impacts'

for(const low of [true,false])withDetail(low,()=>{
 let rays=0,planes=0,gap=Infinity,triangles=0
 const seen=new Set<string>()
 for(const c of coursesAt(0))for(const g of c.g){
  if(wingStyle(c,g)!=='athens')continue
  const key=[g.h,g.w,g.l].join('/')
  if(seen.has(key))continue
  seen.add(key)
  const root=new T.Group(),top=Math.max(1.55,g.h+.44)
  aegean(root,top,low)
  bake(root,true)
  assert.equal(root.children.length,1)
  const geo=(root.children[0] as T.Mesh).geometry
  const bounds=new T.Box3().setFromObject(root)
  triangles=Math.max(triangles,geo.index!.count/3)
  assert(bounds.max.x<1.2&&bounds.min.y>=-.0001&&bounds.max.y<=top)
  // At every angle the pole projects at most its half diagonal.
  const reach=Math.hypot(g.w/2+.081,.051)-g.w/2
  assert(bounds.min.x-reach>.012)
  for(let j=0;j<(g.l?2:1);j++){
   const arc=fall(g,j)
   for(let i=0;i<=240;i++){
    const {tilt}=polePose(arc,i/240)
    const x=(g.w/2+.081)*Math.cos(tilt)+.051*Math.abs(Math.sin(tilt))
    gap=Math.min(g.w/2+bounds.min.x-x,gap)
   }
   planes++
  }
  for(const s of [-1,1]){
   const probe=new T.Raycaster(),q=new T.Vector3(),dir=new T.Vector3(0,0,-s)
   function depth(x:number,y:number){
    probe.set(q.set(x,y,s),dir)
    rays++
    const hit=probe.intersectObject(root,true)[0]
    return hit?s*hit.point.z:0
   }
   const centre=.611,foot=top*.325
   // Follow a continuous inlay across the entire arch on each face.
   for(let i=0;i<=80;i++){
    const a=Math.PI*i/80
    const z=depth(centre+.41*Math.cos(a),foot+(top-.104-foot)*Math.sin(a))
    assert(z>.13&&z<.149)
   }
   assert(depth(.62,1.08)===0)
   assert(depth(.48,.515)===0)
   assert(depth(.602,.74)>.087)
   assert(depth(.72,.48)>.078)
   assert(depth(.56,.175)>.06)
  }
 }
 console.log({low,planes,gap,rays,triangles})
 assert(planes>4&&gap>.012&&triangles<(low?1600:7200))
})
