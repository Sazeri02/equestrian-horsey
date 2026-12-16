import * as T from 'three'
import {Gate} from '../content/courses'

// Preserve every outside fragment of a triangle as it crosses the four
// sides of a flagged ditch. Work in the same (right, forward) frame as
// the judge. This works for the translucent path and for solid ground,
// including WebGPU, without a material-specific discard or stencil pass.
export function trenchCutter(geo:T.BufferGeometry,reserve:number){
 const count=geo.attributes.position.count
 const original=geo.index!
 const initial=new Uint16Array(original.count+reserve*3)
 if(count+reserve>=65536)throw Error('Field mesh exceeds 16-bit index range')
 const index=new T.BufferAttribute(initial,1)
 initial.set(original.array);geo.setIndex(index);geo.setDrawRange(0,original.count)
 const attrs=Object.entries(geo.attributes).map(([key,old])=>{
  const a=new T.BufferAttribute(new Float32Array((count+reserve)*old.itemSize),old.itemSize)
  a.array.set(old.array)
  geo.setAttribute(key,a)
  return a
 })
 const p=geo.attributes.position
 let wasCut=false
 return function cut(ditches:Gate[],x=0,z=0){
  // WebGPU replaces the original 16-bit array at first upload. Each
  // subsequent tile must edit the live storage, including on reset.
  const extra=index.array
  if(!ditches.length){
   if(wasCut){
    extra.set(original.array);index.needsUpdate=true
    geo.setDrawRange(0,original.count);wasCut=false
   }
   return
  }
  // Work buffers remain resident. Reusing a tile restores its original
  // grid before cutting the new footprint, including after a turn back.
  let k=count,n=0
  const edge=(a:number,b:number,t:number)=>{
   if(k>=count+reserve)throw Error('Trench edge buffer full')
   for(const attr of attrs){
    const len=attr.itemSize,data=attr.array
    for(let j=0;j<len;j++){
     const start=data[a*len+j]
     data[k*len+j]=start+t*(data[b*len+j]-start)
    }
   }
   return k++
  }
  const emit=(poly:number[])=>{
   for(let i=1;i+1<poly.length;i++){
    if(n+3>extra.length)throw Error('Trench index buffer full')
    extra[n++]=poly[0];extra[n++]=poly[i];extra[n++]=poly[i+1]
   }
  }
  for(let i=0;i<original.count;i+=3){
   const a=original.getX(i),b=original.getX(i+1),c=original.getX(i+2)
   let cropped=false
   // Ditches are separated by hundreds of metres. A field triangle
   // fits within one 7 m grid square at the coarsest resolution.
   for(const g of ditches){
    const u=g.p[0]-x,v=-g.p[1]-z
    if(Math.abs(p.getX(a)-u)>12||Math.abs(p.getZ(a)-v)>12)continue
    const [dx,dv]=g.d
    const distance=(id:number,j:number)=>{
     const X=p.getX(id)-u,Z=p.getZ(id)-v
     return j<2?g.w/2+(j?1:-1)*(X*dv+Z*dx):j===2?X*dx-Z*dv:g.l-X*dx+Z*dv
    }
    if([0,1,2,3].some(j=>Math.max(distance(a,j),distance(b,j),distance(c,j))<=0))continue
    cropped=true
    let poly=[a,b,c]
    for(let j=0;j<4&&poly.length;j++){
     const inside:number[]=[],outside:number[]=[]
     for(let l=0;l<poly.length;l++){
      const f=poly[l],t=poly[(l+1)%poly.length],r=distance(f,j),s=distance(t,j)
      if(r>=0)inside.push(f)
      if(r<=0)outside.push(f)
      if(r*s<0){
       const q=edge(f,t,r/(r-s));inside.push(q);outside.push(q)
      }
     }
     emit(outside)
     poly=inside
    }
    break
   }
   if(!cropped){extra[n++]=a;extra[n++]=b;extra[n++]=c}
  }
  geo.setDrawRange(0,n)
  index.needsUpdate=true
  for(const a of attrs)a.needsUpdate=true
  wasCut=true
 }
}
