import type {BufferGeometry} from 'three'

// Sparse samples of the underside, in the same local frame as the batch.
// The ground bake only needs the lowest occupied cell in each column.
export const fenceFeet=new WeakMap<BufferGeometry,Float32Array>()

// Short-range occlusion between fixed panels, mouldings, rails and feet.
// Work in the merged fence's local coordinates before its course rotation.
// The falling poles are separate children and never enter the grid.
export function fenceDepth(g:BufferGeometry){
 const {position,normal,color}=g.attributes
 const indices=g.index!.array
 const x=position.array,y=normal.array,c=color.array
 g.computeBoundingBox()
 const {min,max}=g.boundingBox!
 const scale=32
 const W=Math.ceil((max.x-min.x)*scale)+2,H=Math.ceil((max.y-min.y)*scale)+2,D=Math.ceil((max.z-min.z)*scale)+2
 const plane=W*H
 const cells=new Uint8Array(plane*D)
 const ox=1-min.x*scale,oy=1-min.y*scale,oz=1-min.z*scale
 // Sample each triangle along rows starting at the vertex opposite its
 // longest side. Narrow triangles have fewer rows, including long rails.
 for(let j=0;j<indices.length;j+=3){
  let a=indices[j]*3,b=indices[j+1]*3,d=indices[j+2]*3
  const ab=(x[a]-x[b])**2+(x[a+1]-x[b+1])**2+(x[a+2]-x[b+2])**2
  const ad=(x[a]-x[d])**2+(x[a+1]-x[d+1])**2+(x[a+2]-x[d+2])**2
  const bd=(x[b]-x[d])**2+(x[b+1]-x[d+1])**2+(x[b+2]-x[d+2])**2
  if(ab>bd&&ab>=ad){const k=a;a=d;d=k}
  else if(ad>bd){const k=a;a=b;b=k}
  const ax=ox+x[a]*scale,ay=oy+x[a+1]*scale,az=oz+x[a+2]*scale
  const ux=(x[b]-x[a])*scale,uy=(x[b+1]-x[a+1])*scale,uz=(x[b+2]-x[a+2])*scale
  const vx=(x[d]-x[b])*scale,vy=(x[d+1]-x[b+1])*scale,vz=(x[d+2]-x[b+2])*scale
  const span=Math.sqrt(vx*vx+vy*vy+vz*vz)
  if(!span)continue
  const area=Math.sqrt((uy*vz-uz*vy)**2+(uz*vx-ux*vz)**2+(ux*vy-uy*vx)**2)
  const rows=Math.max(1,Math.ceil(area*1.45/span))
  for(let i=0;i<=rows;i++){
   const t=i/rows,cols=Math.max(1,Math.ceil(span*t*1.45))
   const px=ax+t*ux,py=ay+t*uy,pz=az+t*uz
   for(let k=0;k<=cols;k++){
    const f=k*t/cols
    cells[Math.floor(px+f*vx)+W*Math.floor(py+f*vy)+plane*Math.floor(pz+f*vz)]=1
   }
  }
 }
 const feet:number[]=[]
 const top=Math.min(H,Math.ceil(oy+.26*scale))
 for(let z=0;z<D;z++)for(let x=0;x<W;x++){
  const offset=x+z*plane
  for(let y=0;y<top;y++)if(cells[offset+y*W]){
   feet.push((x+.5-ox)/scale,Math.max(0,(y-oy)/scale),(z+.5-oz)/scale)
   break
  }
 }
 fenceFeet.set(g,new Float32Array(feet))
 // Sample the cone in a tangent frame. The first samples are offset
 // more than a cell from the plane to limit self shading on bevels.
 const ring=Math.sqrt(3)*.5
 const cs=[1,.5,-.5,-1,-.5,.5],sn=[0,ring,ring,0,-ring,-ring]
 function blocked(u:number,v:number,w:number){
  if(u<0||v<0||w<0||u>=W||v>=H||w>=D)return 0
  return cells[(u|0)+W*(v|0)+plane*(w|0)]
 }
 for(let i=0;i<x.length;i+=3){
  const px=ox+x[i]*scale,py=oy+x[i+1]*scale,pz=oz+x[i+2]*scale
  const nx=y[i],ny=y[i+1],nz=y[i+2]
  const vertical=Math.abs(ny)>.82
  const r=vertical?Math.sqrt(nx*nx+ny*ny):Math.sqrt(nx*nx+nz*nz)
  if(!r)continue
  const tx=(vertical?-ny:nz)/r,ty=vertical?nx/r:0,tz=vertical?0:-nx/r
  const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx
  let amount=0
  for(let k=0;k<6;k++){
   const u=cs[k]*tx+sn[k]*bx,v=cs[k]*ty+sn[k]*by,w=cs[k]*tz+sn[k]*bz
   const dx=nx*1.68+u*1.94,dy=ny*1.68+v*1.94,dz=nz*1.68+w*1.94
   if(blocked(px+dx,py+dy,pz+dz))amount++
   else if(blocked(px+dx*1.75,py+dy*1.75,pz+dz*1.75))amount+=.61
   else if(blocked(px+dx*2.65,py+dy*2.65,pz+dz*2.65))amount+=.29
  }
  const occlusion=.078*amount+.23*Math.max(0,1-x[i+1]/.18)
  c[i]*=1-occlusion;c[i+1]*=1-.974*occlusion;c[i+2]*=1-.905*occlusion
 }
 color.needsUpdate=true
}
