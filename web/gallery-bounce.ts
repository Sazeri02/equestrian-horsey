import {ridingLight,type FootLight,type Path} from './riding-light'
import * as T from 'three'
import {floorFill} from './ground-light'

// One metre cells. Geometry baked by mesh.bake is already in arena
// coordinates. The guard band exceeds the maximum horizontal ray length.
const height=56,span=22

// Cosine-weighted hemisphere rays starting at cell centres. The DDA
// visits each crossed voxel, including the short crossings near corners.
// Translation invariance lets every probe share the same traversal.
function hemisphere(axis:number,count:number,row:number){
 const layer=row*row
 const rays:Path[]=[]
 for(let i=0;i<count;i++){
  const r=Math.sqrt((i+.5)/count),a=i*2.399963229728653+.441
  const d=[r*Math.cos(a),r*Math.sin(a)]
  d.splice(axis>>1,0,Math.sqrt(1-r*r)*(axis%2?-1:1))
  const step=d.map(v=>1/Math.abs(v))
  const next=step.map(t=>.5*t)
  const pitch=d.map((v,j)=>Math.sign(v)*[1,layer,row][j])
  const offsets=[],weights=[]
  let cell=0
  for(;;){
   const j=next[0]<next[1]?(next[0]<next[2]?0:2):(next[1]<next[2]?1:2)
   const t=next[j]
   if(t>=span)break
   next[j]+=step[j]
   cell+=pitch[j]
   offsets.push(cell)
   const w=1-t/span
   weights.push(w*w*(3-2*w))
  }
  rays.push({offsets:Int32Array.from(offsets),weights:Float32Array.from(weights)})
 }
 return rays
}
function grid(row:number){
 const layer=row*row,half=row/2,limit=half-span-2
 const address=(x:number,y:number,z:number)=>x+half+row*(z+half)+y*layer
 const kernels=[12,28].map(n=>Array.from({length:6},(_,j)=>hemisphere(j,n,row)))
 return {address,limit,kernels,layer,row}
}
// The last roof on the quay can reach 122 m from the riding origin.
// Reserve space for its entire hemisphere without wrapping across rows.
const arena=grid(256),waterfront=grid(304)
type Visibility=(x:number,y:number,z:number)=>number
type Lighting={site:number,sand:boolean,low:boolean,late:boolean,night:boolean,soft:boolean,sun:T.Vector3,cover:Visibility}

// Diffuse transport on the static arena, evaluated once at course load.
// Store linear outgoing light at the first opaque surface. Glass, people,
// seats that move and the pair are deliberately excluded from the grid.
export function galleryBounce(roots:T.Group[],light:Lighting,footing?:FootLight){
 const {low,late,night,soft,site,sand,cover}=light
 const {address,limit,kernels,layer,row}=site===6?waterfront:arena
 const sun=light.sun.clone().normalize(),rays=kernels[low?0:1]
 const volume=new Uint32Array(layer*height)
 const skyKey=new T.Color(late?0xffcd90:night?0xdce9ff:0xfff1df)
 const floor=floorFill(site,sand,late)
 const pack=(r:number,g:number,b:number)=>0x1000000|(Math.min(255,r*192+.5)<<16)|(Math.min(255,g*192+.5)<<8)|Math.min(255,b*192+.5)
 const parts:T.BufferGeometry[]=[]
 const pools=new Map<T.BufferGeometry['attributes'][string],T.BufferGeometry>()
 for(const root of roots)for(const o of root.children){
  if(!(o instanceof T.Mesh)||!o.geometry.index)continue
  const g=o.geometry as T.BufferGeometry
  if(!g.attributes.normal||!g.attributes.color)continue
  parts.push(g)
  pools.set(g.attributes.color,g)
 }
 let occupied=0,faces=0
 // Project along the largest normal component. Test cell centres against
 // the triangle and interpolate the depth in its plane. Sub-cell trim
 // receives indirect light but does not seal the air between balusters.
 const va=new T.Vector3(),vb=va.clone(),vc=va.clone(),n=va.clone()
 const point=[0,0,0]
 for(const g of parts){
  const {position:p,color:c}=g.attributes,idx=g.index!.array
  for(let j=0;j<idx.length;j+=3){
   const i=idx[j],l=idx[j+1],m=idx[j+2]
   va.fromBufferAttribute(p,i)
   vb.fromBufferAttribute(p,l).sub(va)
   vc.fromBufferAttribute(p,m).sub(va)
   n.crossVectors(vb,vc)
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z)
   const k=ax>ay?(ax>az?0:2):(ay>az?1:2)
   const area=n.getComponent(k)
   if(Math.abs(area)<.52)continue
   const u=(k+1)%3,v=(k+2)%3
   const x=va.getComponent(u),y=va.getComponent(v),h=va.getComponent(k)
   const bx=vb.getComponent(u),by=vb.getComponent(v),bh=vb.getComponent(k)
   const cx=vc.getComponent(u),cy=vc.getComponent(v),ch=vc.getComponent(k)
   const x0=Math.ceil(x+Math.min(0,bx,cx)-.5),x1=Math.floor(x+Math.max(0,bx,cx)-.5)
   const y0=Math.ceil(y+Math.min(0,by,cy)-.5),y1=Math.floor(y+Math.max(0,by,cy)-.5)
   const incidence=Math.max(0,n.normalize().dot(sun))
   const key=(night?.43:soft?.74:1.28)*incidence
   const fill=night?.21:.28+.12*n.y
   const red=(c.getX(i)+c.getX(l)+c.getX(m))/3
   const green=(c.getY(i)+c.getY(l)+c.getY(m))/3
   const blue=(c.getZ(i)+c.getZ(l)+c.getZ(m))/3
   faces++
   for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){
    const s=((a+.5-x)*cy-(b+.5-y)*cx)/area
    const t=((b+.5-y)*bx-(a+.5-x)*by)/area
    if(s<0||t<0||s+t>1)continue
    point[u]=a;point[v]=b;point[k]=Math.floor(h+s*bh+t*ch)
    const [X,Y,Z]=point
    if(Y<0||Y>=height||Math.abs(X)>limit||Math.abs(Z)>limit)continue
    const id=address(X,Y,Z)
    const beam=key>0?key*(1-cover(X+.5,Y+.5,Z+.5)):0
    const rgb=pack(red*(fill+beam*skyKey.r),green*(fill+beam*skyKey.g),blue*(fill+beam*skyKey.b))
    if(!volume[id])occupied++
    // Thin double-sided panels can occupy a single voxel. Keep the
    // lit side consistently, independent of section submission order.
    if(rgb>volume[id])volume[id]=rgb
   }
  }
 }
 const cache=new Map<number,number>()
 let hits=0,paths=0,vertices=0
 const floorLight=night?.37:late?.64:.79
 const ground=pack(floor.r*floorLight,floor.g*floorLight,floor.b*floorLight)
 function gather(origin:number,axis:number){
  const key=origin*6+axis
  const known=cache.get(key)
  if(known!==undefined)return known
  let ao=0,r=0,g=0,b=0
  const samples=rays[axis]
  paths+=samples.length
  for(const ray of samples){
   for(let i=0;i<ray.offsets.length;i++){
    const cell=origin+ray.offsets[i]
    if(cell>=volume.length)break
    const value=cell<0?ground:volume[cell]
    if(!value)continue
    const w=ray.weights[i]
    ao+=w
    r+=w*((value>>16)&255)
    g+=w*((value>>8)&255)
    b+=w*(value&255)
    hits++
    break
   }
  }
  // Replace the obscured fraction of the sky with first-bounce
  // radiance. Keep a small multiple-scattering floor in deep alcoves.
  const inv=1/samples.length
  const open=1-.87*ao*inv,scale=inv*.91/192
  const rgb=pack(open+scale*r,open+scale*g,open+scale*b)
  cache.set(key,rgb)
  return rgb
 }
 const tint=new T.Vector3()
 function accumulate(origin:number,normal:number,axis:number){
  const weight=normal*normal
  if(weight<.025){tint.addScalar(weight);return}
  const f=gather(origin,axis+Number(normal<0))
  tint.x+=weight*((f>>16)&255)/192
  tint.y+=weight*((f>>8)&255)/192
  tint.z+=weight*(f&255)/192
 }
 for(const g of pools.values()){
  const {position:p,normal,color}=g.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(Math.abs(x)>limit-1||Math.abs(z)>limit-1||y>=height-2||y<-.25)continue
   n.fromBufferAttribute(normal,i).normalize()
   if(n.lengthSq()<.5)continue
   const origin=address(Math.floor(x+1.05*n.x),Math.max(0,Math.floor(y+1.05*n.y)),Math.floor(z+1.05*n.z))
   tint.setScalar(0)
   accumulate(origin,n.x,0);accumulate(origin,n.y,2);accumulate(origin,n.z,4)
   // Bake the fraction of local diffuse lighting which is indirect.
   // Strong direct light should still wash out much of the occlusion.
   const direct=night?0:Math.max(0,n.dot(sun))*(1-cover(x,y,z))
   const mix=(night?.66:.78)/(1+(soft?1.2:2.8)*direct)
   color.setXYZ(i,color.getX(i)*(1+mix*(tint.x-1)),color.getY(i)*(1+mix*(tint.y-1)),color.getZ(i)*(1+mix*(tint.z-1)))
   vertices++
  }
  color.needsUpdate=true
 }
 const stats={faces,occupied,vertices,probes:cache.size,paths,hits}
 for(const root of roots)root.userData.bounce=stats
 const indirect=footing?ridingLight(volume,row,kernels[1],footing,span):undefined
 return {...stats,indirect}
}
