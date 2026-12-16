import {strict as check} from 'node:assert'
import * as T from 'three'
import {Gate,terrain,xc} from '../content/courses'
import {singles,linked} from '../content/field'
import {fixedFence,joinery,groundAt} from '../web/woodwork'
import {rollingField} from '../web/ground'
import {fieldPath,trackWear} from '../web/dryfield'
import {trenchCutter} from '../web/excavate'

const ray=new T.Raycaster()
const paper=new T.MeshBasicMaterial({side:T.DoubleSide})
function depth(meshes:T.Object3D[],x:number,z:number){
 ray.set(new T.Vector3(x,15,z),new T.Vector3(0,-1,0))
 return ray.intersectObjects(meshes,false)[0]?.point.y
}
const coord=(g:Gate,x:number,z:number)=>[g.p[0]+g.d[1]*x-g.d[0]*z,-g.p[1]+g.d[0]*x+g.d[1]*z] as const
const cuts=xc.g.filter(g=>g.k===6)
check.equal(cuts.length,3)
const paths=[xc,...linked,...singles].filter(c=>c.g.some(g=>g.k===6))
let trailTest=0,holes=0
for(const c of paths){
 const shape=fieldPath(c)
 const path=new T.Mesh(shape,paper)
 for(const g of c.g.filter(g=>g.k===6)){
  for(const side of [-1,1])for(const t of [-.32,0,.32]){
   const z=side<0?-g.l+.05:-.05
   const hit=(q:number)=>depth([path],...coord(g,t*g.w,q))
   check.equal(hit(z),undefined,c.id+' trail spans gap '+g.num)
   check.notEqual(hit(z+side*.12),undefined,c.id+' trail missing outside gap '+g.num)
   trailTest+=2
  }
 }
}
function area(geo:T.BufferGeometry){
 const p=geo.attributes.position,index=geo.index!
 let value=0
 for(let i=0;i<geo.drawRange.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
  value+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getX(c)-p.getX(a))*(p.getZ(b)-p.getZ(a)))*.5
 }
 return value
}
// Rotate a ditch over the corner shared by four streamed terrain cells.
// Check both detail levels and coarse neighbours. Then release and reuse.
let worst=0,areaChecks=0
for(const n of [20,60,100]){
 const plane=new T.PlaneGeometry(140,140,n,n)
 plane.rotateX(-Math.PI/2);plane.translate(70,0,70)
 const cut=trenchCutter(plane,320)
 // WebGPU promotes the uploaded 16-bit index attribute in place.
 if(n===60)plane.index!.array=new Uint32Array(plane.index!.array)
 for(const angle of [0,.57,1.04,1.68,2.8,3.4,5.2]){
  const g:Gate={...cuts[0],p:[0,0],d:[Math.sin(angle),Math.cos(angle)]}
  let extracted=0
  for(const x of [-140,0])for(const z of [-140,0]){
   cut([g],x,z)
   extracted+=19600-area(plane)
   cut([],x,z)
   check.ok(Math.abs(area(plane)-19600)<1e-4)
  }
  worst=Math.max(worst,Math.abs(extracted-g.w*g.l))
  areaChecks++
 }
}
check(worst<.0002,'bad area difference '+worst)
console.log('Path rays',trailTest,'through',paths.length,'full, sector and individual routes. Corner cuts',areaChecks,'worst area error m²',worst)
for(const low of [false,true]){
 let max=0,total=0,smallest=Infinity,largest=-Infinity,peaks=0,shapes=0,banks=0,brush=0,timber=0,ditches=0
 const all=xc.g.filter(g=>g.k>=3)
 for(const g of all){
  const group=new T.Group(),move=fixedFence(group,g,low,paper),obj=group.children[0] as T.Mesh
  const geom=obj.geometry,p=geom.attributes.position
  check.ok(p.array.every(Number.isFinite)&&geom.index!.array.every(i=>i<p.count))
  check.deepEqual(p.array,joinery(g,low).attributes.position.array)
  const n=geom.userData.flagStart*3,rest=p.array.slice(0,n)
  move(777);const flag=p.array.slice(n)
  move(824);check.notDeepEqual(p.array.slice(n),flag)
  move(777);check.deepEqual(p.array.slice(n),flag)
  check.deepEqual(rest,p.array.slice(0,n))
  let triangles=geom.index!.count/3
  total+=triangles;max=Math.max(max,triangles);shapes++
  if(g.k===3||g.k===4){
   if(g.k===3)timber++;else banks++
   for(let l=0;l<2;l++)for(let i=-4;i<=4;i++){
    const x=g.w*i*.096,z=l?-g.l+.00001:-.00001
    const limit=g.h-(l?0:.11)
    const y=depth([obj],x,z)
    check.ok(y!==undefined&&Math.abs(y-limit)<.0001,'top edge '+g.num+' '+y+' '+limit)
    peaks++
   }
   // Check all downhill sides retain fill, with no daylight below a face.
   for(let i=-4;i<=4;i++){
    const x=g.w*i*.108,z=-g.l/2
    ray.set(new T.Vector3(x,groundAt(g,x,z)+.019,1),new T.Vector3(0,0,-1))
    check.ok(ray.intersectObject(obj).length>0,'floating fence '+g.num)
   }
  }else if(g.k===6){
   ditches++
   for(let i=-4;i<=4;i++)for(let j=1;j<8;j++){
    const x=i*g.w*.103,z=-j*g.l/8
    const y=depth([obj],x,z)
    check.ok(y!==undefined)
    const delta=groundAt(g,x,z)-y
    smallest=Math.min(smallest,delta);largest=Math.max(largest,delta)
    check.ok(delta>.07&&delta<.4)
   }
  }else{
   brush++
   let foliage=0,highest=0
   for(let i=0;i<geom.userData.flagStart;i++){
    if(Math.abs(p.getX(i))<g.w*.4&&p.getY(i)>g.h-.2){
     foliage++
     highest=Math.max(highest,p.getY(i))
    }
   }
   check.ok(foliage>60&&highest<=g.h+.001&&highest>g.h-.075)
  }
 }
 check.equal(shapes,38)
 const sc=new T.Scene(),move=rollingField(sc,xc,new T.Texture(),low)
 const s=new Float32Array(100)
 for(const g of [...cuts,...cuts.slice().reverse()]){
  s[24]=xc.g.indexOf(g);s[1]=g.p[0];s[2]=g.p[1];move(s);sc.updateMatrixWorld(true)
  const meshes=sc.children.filter(o=>o.visible)
  for(const x of [-2.33,-1.35,.12,1.51,2.3])for(const z of [.05,-.05,-.79,-1.55,-1.66]){
   const [u,v]=coord(g,x,z)
   const y=depth(meshes,u,v)
   if(z>0||z<-g.l)check.ok(y!==undefined&&Math.abs(y-terrain(u,-v))<.012)
   else check.equal(y,undefined,'Ditch closed at '+g.num+' '+x+' '+z)
   holes++
  }
 }
 console.log({low,shapes,timber,banks,brush,ditches,peaks,total,max,smallest,largest})
}
for(const g of xc.g.filter(g=>g.num===11||g.num===26)){
 const wear=trackWear(xc)
 check(wear(g.p).shade<.75)
 check(wear([g.p[0]-g.d[0]*18,g.p[1]-g.d[1]*18]).shade>.89)
}
console.log('Terrain rays on outward and return passes',holes,'wet entries and dry rises checked')
