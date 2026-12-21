import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {strict as assert} from 'node:assert'
import {sigma} from '../web/diffusion'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'

// A thin turn in a cheek should spread light in the direction of
// curvature. Compare the moment approximation with brute force surface
// integration over the bridge, nose, lips and cheek at oblique angles.
const point=new Vector3(),normal=new Vector3(),key=new Vector3()
for(const low of [false,true])for(const rider of [0,1,2]){
 const face=new Group()
 withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),false))
 const g=(face.getObjectByName('Complexion') as Mesh).geometry
 const {position:p,normal:n,skinMean:m,skinSpread:s,skinCross:c}=g.attributes
 const idx=g.index!.array,cols=low?78:154,rows=low?67:121
 const samples=[]
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],d=idx[i+2]
  point.fromBufferAttribute(p,a)
  if(point.x<.046||point.y<-.08||point.y>.017)continue
  const q=new Vector3().fromBufferAttribute(p,b),r=new Vector3().fromBufferAttribute(p,d)
  const centre=point.clone().add(q).add(r).multiplyScalar(1/3)
  const area=q.sub(point).cross(r.sub(point)).length()
  const axis=new Vector3().fromBufferAttribute(n,a)
   .add(normal.fromBufferAttribute(n,b)).add(normal.fromBufferAttribute(n,d)).normalize()
  samples.push({centre,area,axis})
 }
 let raw=0,estimate=0,rays=0,max=0
 const delta=new Vector3(),diag=new Vector3(),mix=new Vector3()
 for(let row=1;row<rows;row+=low?2:4)for(const column of [0,1,-2,4,-6,8,-13,16]){
  const j=row*cols+(Math.round(column*cols/78)+cols)%cols
  point.fromBufferAttribute(p,j)
  if(point.y>0||point.y<-.06||point.x<.066)continue
  normal.fromBufferAttribute(n,j)
  delta.fromBufferAttribute(m,j).multiplyScalar(2)
  diag.fromBufferAttribute(s,j)
  mix.fromBufferAttribute(c,j)
  const points=samples.filter(({centre})=>centre.distanceTo(point)<.009)
   .map(({centre,area,axis})=>({weight:area*Math.exp(-.5*centre.distanceToSquared(point)/sigma**2),axis}))
  const total=points.reduce((v,s)=>v+s.weight,0)
  assert(total>0)
  for(let k=0;k<21;k++){
   key.set(Math.cos(k*.29),.81*Math.sin(k*2.89),Math.sin(k*.29)).normalize()
   const integrated=points.reduce((v,s)=>v+s.weight*Math.max(0,key.dot(s.axis)),0)/total
   const {x,y,z}=key
   const variance=x*x*diag.x+y*y*diag.y+z*z*diag.z+2*(x*y*mix.x+y*z*mix.y+z*x*mix.z)
   assert(variance>-.00008)
   const local=key.dot(normal),d=local+delta.dot(key),h=Math.sqrt(Math.max(1e-7,3*variance))
   const approx=Math.max(d,0)+Math.max(0,h-Math.abs(d))**2/(4*h)
   estimate+=(integrated-approx)**2
   raw+=(integrated-Math.max(0,local))**2
   max=Math.max(max,Math.abs(integrated-approx))
   rays++
  }
 }
 const rms=Math.sqrt(estimate/rays),before=Math.sqrt(raw/rays)
 console.log({rider,low,rays,before,rms,max})
 assert(rays>1800&&rms<before*.2&&rms<.014&&max<.09)
}
