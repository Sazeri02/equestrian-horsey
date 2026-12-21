// Measure the tree actually used in the stadium, including its terraced
// seating. Count links followed by a sample of reflection rays from
// camera positions across the riding surface and above the stands.
import * as T from 'three'
import {schooling} from '../content/courses'
import {stops,visit} from '../content/circuit'
import {venue,illumination} from '../web/venue'
import {mirrorTree,rayBudget} from '../web/mirror-tree'

export function paths(site:number){
 const scene=new T.Scene(),c=visit(schooling,site,0,stops[site].sand)
 venue(scene,c,false)
 const roots=scene.children.filter((o):o is T.Group=>!!(o.userData.galleryShell||o.userData.gallerySeats||o.userData.galleryLamps))
 const start=performance.now()
 const tree=mirrorTree(roots,{...illumination(c),night:c.night})!
 const ms=performance.now()-start
 const data=tree.texture.image.data
 const bounds=new T.Box3(),ray=new T.Ray(),p=new T.Vector3(),n=p.clone()
 const a=p.clone(),b=p.clone(),d=p.clone()
 const counts:number[]=[]
 let hits=0,checks=0,truncated=0,errors=0
 for(const pane of scene.children){
  if(!(pane instanceof T.Mesh)||!pane.userData.glazing)continue
  const {position,normal}=pane.geometry.attributes
  for(let i=0;i<position.count;i+=4)for(const [x,y,z] of [[0,2.4,0],[-32,2.1,5],[36,3,29],[0,8,-52],[-34,13,48]]){
   n.fromBufferAttribute(normal,i)
   ray.origin.fromBufferAttribute(position,i).lerp(p.fromBufferAttribute(position,i+2),.469)
   ray.direction.copy(ray.origin).sub(p.set(x,y,z)).normalize()
   if(ray.direction.dot(n)>=0)continue
   ray.direction.reflect(n)
   let idx=0,best=260,steps=0,record=260
   const test=(address:number,limit:number)=>{
    const off=4*address
    a.fromArray(data,off)
    b.fromArray(data,off+4).add(a);d.fromArray(data,off+8).add(a)
    if(!ray.intersectTriangle(a,b,d,false,p))return limit
    const distance=p.distanceTo(ray.origin)
    return distance>.032&&distance<limit?distance:limit
   }
   while(idx>=0){
    if(steps===rayBudget){truncated++;record=best}
    if(++steps>tree.nodes)throw Error('Tree cycle')
    bounds.min.fromArray(data,4*idx);bounds.max.fromArray(data,4*idx+4)
    const next=data[4*idx+3],leaf=data[4*idx+7]
    if(bounds.containsPoint(ray.origin)||(ray.intersectBox(bounds,p)&&p.distanceTo(ray.origin)<=best)){
     if(!leaf){idx+=2;continue}
     best=test(leaf,best)
    }
    idx=next
   }
   if(steps>rayBudget&&best!==record)errors++
   if(best<260)hits++
   // Compare traversal against exhaustive triangle intersection.
   if(counts.length%113===0){
    let reference=260
    for(let j=0;j<tree.faces;j++)reference=test(2*tree.nodes+j*3,reference)
    if(Math.abs(best-reference)>.0002)throw Error('Incorrect escape address')
    checks++
   }
   counts.push(steps)
  }
 }
 counts.sort((a,b)=>a-b)
 return {site,ms:Math.round(ms),faces:tree.faces,kib:data.byteLength/1024,rays:counts.length,checks,hits,
  p50:counts[counts.length>>1],p95:counts[Math.floor(.95*counts.length)],max:counts.at(-1),truncated,errors}
}
