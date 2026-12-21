import assert from 'node:assert/strict'
import * as T from 'three'
import {portrait} from '../web/portrait'
import {webbing} from '../web/webbing'
import {withDetail,V} from '../web/mesh'
import {shape} from '../web/mandible'

// Inspect the outer face of the chin strap. The back can compress the
// skin, but neither edge should disappear when the rider exhales.
const point=V(),normal=V(),nearest=V(),offset=V(),tri=new T.Triangle()
let samples=0
for(const low of [false,true])for(let rider=0;rider<3;rider++){
 const face=new T.Group()
 withDetail(low,()=>portrait(face,rider,low,new T.MeshStandardMaterial(),false))
 const skin=face.getObjectByName('Complexion') as T.Mesh
 const index=skin.geometry.index!,positions=skin.geometry.attributes.position
 const straps=[-1,1].map(side=>webbing(side,low,true,rider).attributes.position)
 const cols=low?8:13,n=low?17:64
 const points=Array.from({length:positions.count},()=>V())
 let minimum=Infinity,maximum=0,negative=0,worst=0
 for(const [focus,exhale] of [[0,0],[1,0],[0,1]]){
  skin.morphTargetInfluences![0]=focus
  skin.morphTargetInfluences![1]=exhale
  points.forEach((p,i)=>skin.getVertexPosition(i,p))
  const cells=new Map<number,number[]>()
  const row=(y:number)=>Math.floor(y/.005)
  for(let i=0;i<index.count;i+=3){
   const a=points[index.getX(i)],b=points[index.getX(i+1)],c=points[index.getX(i+2)]
   if(Math.max(a.x,b.x,c.x)<.005||Math.min(a.y,b.y,c.y)>-.04)continue
   for(let r=row(Math.min(a.y,b.y,c.y))-2;r<=row(Math.max(a.y,b.y,c.y))+2;r++){
    if(!cells.has(r))cells.set(r,[])
    cells.get(r)!.push(i)
   }
  }
  for(const p of straps)for(let j=Math.ceil(.56*n);j<=n;j++)for(let k=0;k<=(low?1:6);k++){
   point.fromBufferAttribute(p,j*cols+k)
   let distance=Infinity,gap=0
   for(const i of cells.get(row(point.y))!){
    tri.a.copy(points[index.getX(i)])
    tri.b.copy(points[index.getX(i+1)])
    tri.c.copy(points[index.getX(i+2)])
    if(Math.abs(point.z-tri.a.z)>.02||Math.abs(point.x-tri.a.x)>.02)continue
    tri.closestPointToPoint(point,nearest)
    const d=offset.copy(point).sub(nearest).length()
    if(d>=distance)continue
    distance=d
    gap=Math.sign(tri.getNormal(normal).dot(offset))*d
   }
   assert(Number.isFinite(distance))
   if(gap<0)negative++
   if(minimum>gap){minimum=gap;worst=j}
   maximum=Math.max(maximum,gap)
   samples++
  }
 }
 assert.equal(negative,0)
 assert(minimum>.00085&&maximum<.0059)
 console.log({low,rider,minimum,maximum,negative,worst})
}
for(const h of [-.064,-.084]){
 const [a,b,c]=[0,1,2].map(r=>2*shape(h,r)[1])
 assert(b>a+.006&&a>c+.005)
}
console.log('Webbing samples',samples)
