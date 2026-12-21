import * as T from 'three'
import {clip,rand} from './mesh'
import type {Print} from './divots'
import {test} from '../content/tests'

// Sample previous rounds in metres of travel, independent of how the
// movement's path was tessellated. The horse's centre tracks a little
// inside the boards. Pair diagonal prints in trot, stagger walk and
// lengthen the leading step in canter. These are all older impressions.
export function previousTests(stamp:Print){
 const r=rand(672311)
 for(const id of ['test','gp','test','special','event','gp','test']){
  const width=.87+r()*.07,span=.955+r()*.023,phase=r()*6.283
  let travelled=0,next=.47*r(),step=0
  for(const {gait,path,special,lead} of test(id)){
   if(!gait)continue
   const stride=(gait===1?1.68:gait===2?special===6?3.12:special===2?1.44:2.42:3.41)*(.94+.12*r())
   for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i]
    const dx=(c-a)*width,dz=(b-d)*span,len=Math.hypot(dx,dz)
    if(len<1e-6)continue
    const u=dx/len,v=dz/len
    while(next<travelled+len){
     const k=step%4,fore=k%2===0
     const side=(k===0||k===3?1:-1)*(lead||1)
     const drift=.234*Math.sin(next*.28+phase)+.146*Math.cos(next*.126-phase)
     const offset=drift+side*(.147+.072*r())
     const along=next-travelled+(r()-.5)*.071
     const x=a*width+u*along-v*offset,z=(30-b)*span+v*along+u*offset
     if(Math.abs(x)<9.84&&Math.abs(z)<29.84)
      stamp(x,z,u,v,fore,.155+.342*r(),.014+.054*r())
     step++
     const beat=gait===2?fore?.024:.476:gait===1?.25:[.16,.21,.105,.525][k]
     next+=stride*beat*(.94+.12*r())
    }
    travelled+=len
   }
  }
 }
}

// Pressure is quantised before sampling so the shader and the albedo
// lose their rake lines at the same places. Coordinates are relative to X.
export function courtTraffic(){
 const w=161,h=321,pixels=new Uint8Array(w*h),marks=new Float32Array(w*h)
 previousTests((x,z,fx,fz,fore,depth)=>{
  const u=4*x+80,v=4*z+160
  for(let j=Math.ceil(v-4);j<=v+4;j++)for(let i=Math.ceil(u-4);i<=u+4;i++){
   const dx=i-u,dz=j-v
   const along=fx*dx+fz*dz,across=fx*dz-fz*dx
   marks[j*w+i]+=depth*Math.exp(-.203*along*along-.392*across*across)
  }
 })
 for(let i=0;i<marks.length;i++)pixels[i]=Math.round(255*(1-Math.exp(-.86*marks[i])))
 function wear(x:number,z:number){
  const a=clip(4*x+80,0,w-1.001),b=clip(4*z+160,0,h-1.001)
  const u=a%1,v=b%1,i=Math.floor(a)+w*Math.floor(b)
  return ((1-v)*((1-u)*pixels[i]+u*pixels[i+1])+v*((1-u)*pixels[i+w]+u*pixels[i+1+w]))/255
 }
 return {w,h,pixels,wear}
}

// The local shadow camera covers only 28 metres. Project the static
// architecture and boundary onto the entire 40 by 80 metre apron.
// UVs here follow the canvas, with the first row at C (world z = -70).
// A second, vertical projection of the lowest 28 cm estimates occlusion
// under the boards, feet, planters and the steps of the judging boxes.
export function courtShadow(scene:T.Scene,sun:T.Vector3,w:number,h:number){
 const {min,max,floor,ceil,abs}=Math
 const sx=w/40,sz=h/80
 const cast=new Uint8Array(w*h),contact=new Uint8Array(w*h)
 const dx=-sun.x/sun.y,dz=-sun.z/sun.y
 function raster(out:Uint8Array,x:number,y:number,u:number,v:number,a:number,b:number,value:number){
  const top=max(0,ceil(min(y,v,b))),bottom=min(h-1,floor(max(y,v,b)))
  if(top>bottom)return
  const left=max(0,ceil(min(x,u,a))),right=min(w-1,floor(max(x,u,a)))
  if(left>right)return
  u-=x;v-=y;a-=x;b-=y
  const det=u*b-v*a
  if(abs(det)<1e-7)return
  const du=b/det,dv=-v/det
  for(let j=top;j<=bottom;j++){
   let f=((left-x)*b-(j-y)*a)/det,g=(u*(j-y)-v*(left-x))/det
   for(let i=left,k=j*w+left;i<=right;i++,k++,f+=du,g+=dv)
    if(f>=-1e-6&&g>=-1e-6&&f+g<=1.000001)out[k]=max(value,out[k])
  }
 }
 const p=new T.Vector3()
 const transformed=new Map<T.BufferAttribute|T.InterleavedBufferAttribute,Float32Array>()
 const draw=(o:T.Object3D)=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.BufferGeometry,vertex=g.attributes.position
  let q=transformed.get(vertex)
  // Sections of the main grandstand use identical world coordinates.
  // Other objects can share a primitive but have their own transform.
  if(!q||!o.parent?.userData.gallerySeats){
   q=new Float32Array(vertex.count*5)
   if(o.parent?.userData.gallerySeats)transformed.set(vertex,q)
   for(let i=0;i<vertex.count;i++){
    p.fromBufferAttribute(vertex,i).applyMatrix4(o.matrixWorld)
    const k=i*5
    q[k]=(p.x+20)*sx-.5;q[k+1]=(p.z+70)*sz-.5
    q[k+2]=q[k]+dx*p.y*sx;q[k+3]=q[k+1]+dz*p.y*sz;q[k+4]=p.y
   }
  }
  const ix=g.index?.array,count=ix?.length??vertex.count
  for(let i=0;i<count;i+=3){
   const a=(ix?ix[i]:i)*5,b=(ix?ix[i+1]:i+1)*5,c=(ix?ix[i+2]:i+2)*5
   const top=max(q[a+4],q[b+4],q[c+4]),bottom=min(q[a+4],q[b+4],q[c+4])
   if(top<=0)continue
   raster(cast,q[a+2],q[a+3],q[b+2],q[b+3],q[c+2],q[c+3],min(255,1+floor(top*10)))
   if(top<=.28)raster(contact,q[a],q[a+1],q[b],q[b+1],q[c],q[c+1],255*clip(1-bottom/.28))
  }
 }
 for(const root of scene.children)if(root.userData.gallerySeats||root.userData.courtCaster){
  root.updateWorldMatrix(true,true)
  root.traverse(draw)
 }
 // A broad penumbra on high roof projections, a narrow one under the
 // boards. Box filters run in linear time even on the largest atlas.
 const temp=new Uint8Array(w*h)
 function soften(input:Uint8Array,r:number){
  const span=2*r+1
  for(let j=0;j<h;j++){
   const base=j*w
   let sum=0
   for(let i=-r;i<w;i++){
    if(i+r<w)sum+=input[base+i+r]
    if(i>r)sum-=input[base+i-r-1]
    if(i>=0)temp[base+i]=Math.round(sum/span)
   }
  }
  for(let i=0;i<w;i++){
   let sum=0
   for(let j=-r;j<h;j++){
    if(j+r<h)sum+=temp[i+w*(j+r)]
    if(j>r)sum-=temp[i+w*(j-r-1)]
    if(j>=0)input[i+j*w]=Math.round(sum/span)
   }
  }
 }
 const roof=new Uint8Array(w*h)
 for(let i=0;i<cast.length;i++){
  if(cast[i]>38)roof[i]=255
  cast[i]=cast[i]&&cast[i]<=38?255:0
 }
 soften(roof,Math.max(1,Math.round(sx*.103)))
 soften(contact,Math.max(1,Math.round(sx*.093)))
 soften(contact,Math.max(1,Math.round(sx*.073)))
 for(let i=0;i<cast.length;i++)cast[i]=min(255,cast[i]+roof[i])
 return {cast,contact}
}
