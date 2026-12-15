import * as T from 'three'

// Retain the source attributes and local indices, including UV and normal
// seams and the cutouts at ditches. A section has its own bounds so Three
// can reject it in each camera and shadow frustum. Never split a triangle.
export function sections(g:T.BufferGeometry,metres:number){
 const p=g.attributes.position,index=g.index!
 const limit=Math.min(index.count,g.drawRange.start+g.drawRange.count)
 const cells=new Map<string,{indices:number[],box:T.Box3}>()
 const point=new T.Vector3()
 for(let i=g.drawRange.start;i<limit;i+=3){
  const u=index.getX(i),v=index.getX(i+1),w=index.getX(i+2)
  const key=Math.floor(p.getX(u)/metres)+'/'+Math.floor(p.getZ(u)/metres)
  let cell=cells.get(key)
  if(!cell)cells.set(key,cell={indices:[],box:new T.Box3()})
  cell.indices.push(u,v,w)
  for(let j=i;j<i+3;j++)cell.box.expandByPoint(point.fromBufferAttribute(p,index.getX(j)))
 }
 return Array.from(cells.values(),({indices,box})=>{
  const out=new T.BufferGeometry()
  for(const [key,attr] of Object.entries(g.attributes))out.setAttribute(key,attr)
  out.setIndex(indices)
  out.boundingBox=box
  out.boundingSphere=box.getBoundingSphere(new T.Sphere())
  return out
 })
}

// At riding distance the underside and rear of a stadium seat are
// occluded by the riser. Keep the top, both side walls and the front.
// A separate upright models the backrest.
export function seat(upright:boolean,full=false){
 const box=new T.BoxGeometry()
 const order=box.index!.array
 if(!full)box.setIndex([...order.slice(24,30),...(upright?[]:order.slice(0,18))])
 // Faded top edges pick up more skylight. Keep the front, side and
 // top corners coincident at each seam when the shell narrows.
 const xyz=box.attributes.position
 const tint=new T.BufferAttribute(new Float32Array(xyz.count*3),3)
 for(let i=0;i<xyz.count;i++){
  const top=xyz.getY(i)>0
  const lit=top?(upright?1.48:1.15):.39
  tint.setXYZ(i,lit,lit,top?lit:lit*1.13)
  xyz.setX(i,xyz.getX(i)*(top?.94:.99))
 }
 box.setAttribute('color',tint)
 return box
}

// Software WebGL pays a high fixed cost for each small instance. Write
// the same triangles into one buffer per visible block on those devices.
// The input transforms are rotation * positive XYZ scale, without shear.
export function joinedInstances(source:T.InstancedMesh,stream=false){
 const shape=source.geometry,order=shape.index?.array
 const {position,normal,color,uv}=shape.attributes
 const cap=source.instanceMatrix.count
 const unique:number[]=[],ids:number[]=[],seen=new Map<number,number>()
 for(let j=0;j<(order?.length??position.count);j++){
  const n=order?order[j]:j
  if(!seen.has(n)){seen.set(n,unique.length);unique.push(n)}
  ids.push(seen.get(n)!)
 }
 const span=unique.length,total=cap*span,g=new T.BufferGeometry()
 const attribute=(key:string,dim:number,mutable=true)=>{
  const data=new T.BufferAttribute(new Float32Array(dim*total),dim)
  if(stream&&mutable)data.setUsage(T.DynamicDrawUsage)
  g.setAttribute(key,data)
  return data
 }
 const point=attribute('position',3),axis=attribute('normal',3)
 const tint=color||source.instanceColor?attribute('color',3):null
 const surface=(source.material as T.Material).clone()
 // Material.clone() drops shader callbacks. Preserve the two-sided
 // blade lighting when the software path bakes the fan transforms.
 const original=source.material as T.Material
 surface.onBeforeCompile=original.onBeforeCompile
 surface.customProgramCacheKey=original.customProgramCacheKey
 surface.vertexColors=!!tint
 if(order){
  const index=total>65535?new Uint32Array(cap*ids.length):new Uint16Array(cap*ids.length)
  for(let i=0,k=0;i<cap;i++)for(const n of ids)index[k++]=span*i+n
  g.setIndex(new T.BufferAttribute(index,1))
 }
 if(uv&&'map' in surface&&surface.map){
  const map=attribute('uv',2,false)
  for(let i=0,k=0;i<cap;i++)for(const n of unique)map.setXY(k++,uv.getX(n),uv.getY(n))
 }
 const mesh=new T.Mesh(g,surface)
 mesh.name=source.name
 mesh.userData={...source.userData}
 mesh.receiveShadow=source.receiveShadow;mesh.castShadow=source.castShadow
 mesh.frustumCulled=source.frustumCulled
 mesh.renderOrder=source.renderOrder
 if(mesh.frustumCulled){
  if(!source.boundingSphere)source.computeBoundingSphere()
  g.boundingSphere=source.boundingSphere!.clone()
 }
 let last=-1,lastColour=-1,count=-1
 function write(){
  const inst=source.instanceMatrix,rgb=source.instanceColor
  const next=rgb?.version??0
  mesh.visible=source.visible&&source.count>0
  if(last===inst.version&&lastColour===next&&count===source.count)return
  count=source.count;last=inst.version;lastColour=next
  g.setDrawRange(0,count*ids.length)
  const a=inst.array
  for(let i=0,k=0;i<count;i++){
   const j=i*16,xx=a[j],xy=a[j+1],xz=a[j+2],yx=a[j+4],yy=a[j+5],yz=a[j+6],zx=a[j+8],zy=a[j+9],zz=a[j+10]
   const tx=a[j+12],ty=a[j+13],tz=a[j+14]
   // Same inverse transpose as Three's instancing shader.
   const sx=1/(xx*xx+xy*xy+xz*xz),sy=1/(yx*yx+yy*yy+yz*yz),sz=1/(zx*zx+zy*zy+zz*zz)
   const red=rgb?rgb.getX(i):1,green=rgb?rgb.getY(i):1,blue=rgb?rgb.getZ(i):1
   for(let h=0;h<span;h++,k++){
    const n=unique[h],x=position.getX(n),y=position.getY(n),z=position.getZ(n)
    point.setXYZ(k,xx*x+yx*y+zx*z+tx,xy*x+yy*y+zy*z+ty,xz*x+yz*y+zz*z+tz)
    const u=normal.getX(n)*sx,v=normal.getY(n)*sy,w=normal.getZ(n)*sz
    axis.setXYZ(k,xx*u+yx*v+zx*w,xy*u+yy*v+zy*w,xz*u+yz*v+zz*w)
    if(tint)tint.setXYZ(k,color?red*color.getX(n):red,color?green*color.getY(n):green,color?blue*color.getZ(n):blue)
   }
  }
  if(stream&&count)for(const attr of [point,axis,tint])if(attr){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*span*3);attr.needsUpdate=true
  }
 }
 write()
 return {mesh,write}
}
