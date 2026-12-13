import {fitSkin} from './skin'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {bindMuscles} from './muscle'

// Build once from the shipped full-detail sculpt. The subdivision follows
// the tangent planes at both ends and shares edge indices across patches.
export function cinematicModel(original:T.Group){
 const group=clone(original) as T.Group
 const mesh=group.getObjectByName('Thalia') as T.SkinnedMesh
 const src=mesh.geometry,tri=src.index!.array,g=new T.BufferGeometry()
 const count=src.attributes.position.count,faces=tri.length/3,extra=15000
 const capacity=count+tri.length/2+extra
 const attrs:T.BufferAttribute[]=[]
 for(const [name,a] of Object.entries(src.attributes)){
  const data=new (a.array.constructor as T.TypedArrayConstructor)(capacity*a.itemSize)
  data.set(a.array)
  const attr=new T.BufferAttribute(data,a.itemSize,a.normalized)
  g.setAttribute(name,attr)
  if(name!=='skinIndex'&&name!=='skinWeight')attrs.push(attr)
 }
 const p=g.attributes.position.array,n=g.attributes.normal.array
 const ids=g.attributes.skinIndex.array,w=g.attributes.skinWeight.array
 const blend=new Float64Array(mesh.skeleton.bones.length)
 let next=count
 function midpoint(a:number,b:number,round=true){
  const i=next++
  for(const {itemSize:d,array:v,normalized} of attrs)for(let k=0;k<d;k++){
   const avg=.5*(v[a*d+k]+v[b*d+k])
   v[i*d+k]=normalized?Math.round(avg):avg
  }
  // Merge the joint palettes before truncation. Adjacent vertices
  // can list identical joints in different weight order.
  for(let k=0;k<4;k++){
   blend[ids[4*a+k]]+=w[4*a+k]
   blend[ids[4*b+k]]+=w[4*b+k]
  }
  let sum=0
  for(let k=0;k<4;k++){
   let best=0
   for(let j=1;j<blend.length;j++)if(blend[j]>blend[best])best=j
   if(blend[best]===0)break
   ids[4*i+k]=best;w[4*i+k]=blend[best];sum+=blend[best];blend[best]=0
  }
  blend.fill(0)
  for(let k=0;k<4;k++)w[4*i+k]/=sum
  const u=a*3,v=b*3,t=i*3
  const len=Math.hypot(n[t],n[t+1],n[t+2])||1
  let da=0,db=0
  for(let k=0;k<3;k++){
   const d=p[v+k]-p[u+k]
   da+=d*n[u+k];db+=d*n[v+k];n[t+k]/=len
  }
  if(round)for(let k=0;k<3;k++)p[t+k]+=.0625*(db*n[v+k]-da*n[u+k])
  return i
 }
 const cuts=new Map<number,number>(),mids=new Uint32Array(tri.length)
 const score=new Float64Array(faces),corner=new Uint8Array(faces)
 for(let f=0;f<faces;f++){
  const t=3*f
  for(let k=0;k<3;k++){
   const a=tri[t+k],b=tri[t+(k+1)%3],key=Math.min(a,b)*capacity+Math.max(a,b)
   let m=cuts.get(key)
   if(m===undefined){m=midpoint(a,b);cuts.set(key,m)}
   mids[t+k]=m
  }
  // Each interior edge belongs to one parent face. Prefer long,
  // curved edges at the muzzle and the articulating lower legs.
  for(let k=0;k<3;k++){
   const a=3*mids[t+k],b=3*mids[t+(k+1)%3]
   let length=0,curve=0
   for(let j=0;j<3;j++){length+=(p[a+j]-p[b+j])**2;curve+=(n[a+j]-n[b+j])**2}
   const cost=length*(.33+Math.sqrt(curve))**2*(p[a]>1.06?7:p[a+1]<.68?3:1)
   if(cost>score[f]){score[f]=cost;corner[f]=k}
  }
 }
 const ranking=Uint32Array.from({length:faces},(_,i)=>i).sort((a,b)=>score[b]-score[a])
 const refine=new Uint8Array(faces)
 for(let i=0;i<extra;i++)refine[ranking[i]]=1
 const indices=new Uint32Array(12*faces+6*extra)
 let j=0
 function face(a:number,b:number,c:number){indices[j++]=a;indices[j++]=b;indices[j++]=c}
 for(let f=0;f<faces;f++){
  const t=f*3,r=corner[f],s=(r+1)%3,l=(r+2)%3
  const x=tri[t+r],y=tri[t+s],z=tri[t+l],a=mids[t+r],b=mids[t+s],c=mids[t+l]
  face(x,a,c);face(c,b,z)
  if(refine[f]){
   const d=midpoint(a,b,false)
   face(a,d,c);face(d,b,c);face(b,d,y);face(d,a,y)
  }else{face(a,b,c);face(b,a,y)}
 }
 if(next!==capacity||j!==indices.length)throw Error('Unexpected horse topology')
 g.setIndex(new T.BufferAttribute(indices,1))
 mesh.geometry=g
 fitSkin(g)
 bindMuscles(mesh)
 return group
}
