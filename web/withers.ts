import * as T from 'three'
import {clip} from './mesh'

// On the coarse sculpt a cluster of long, thin faces meets just
// ahead of the saddle. Even out the specular response in the rest
// frame without moving the skin under the saddle or the crest.
export function softenWithers(g:T.BufferGeometry){
 const {position:p,normal:n}=g.attributes
 const indices=g.index!.array
 const mix=new Float32Array(p.count),sum=new Float32Array(4*p.count)
 const a=new T.Vector3(),b=a.clone(),normal=a.clone()
 const fade=(t:number)=>{const u=clip(t);return u*u*(3-2*u)}
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  if(y<1.39||x<.09||x>.72||y>1.86)continue
  mix[i]=.82*fade((x-.09)/.18)*fade((.72-x)/.2)*fade((y-1.39)/.15)*fade((1.86-y)/.16)
 }
 for(let pass=0;pass<3;pass++){
  sum.fill(0)
  for(let k=0;k<indices.length;k++){
   const i=indices[k]
   if(!mix[i])continue
   const j=indices[k%3===2?k-2:k+1]
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j)
   const d=a.distanceToSquared(b)
   a.fromBufferAttribute(n,i);b.fromBufferAttribute(n,j)
   const w=fade((a.dot(b)-.4)*2)/(.00065+d)
   sum[i*4]+=w*b.x;sum[i*4+1]+=w*b.y;sum[i*4+2]+=w*b.z;sum[i*4+3]+=w
  }
  for(let i=0;i<p.count;i++)if(sum[i*4+3]){
   normal.fromBufferAttribute(n,i).lerp(a.fromArray(sum,4*i).normalize(),mix[i]).normalize()
   n.setXYZ(i,normal.x,normal.y,normal.z)
  }
 }
}
