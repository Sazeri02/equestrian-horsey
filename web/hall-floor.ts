import * as T from 'three'
import {V,clip} from './mesh'
import {spans,softenImprint} from './fence-light'
import {banks,beamPitch,bridgeAt,lightLevel} from './palexpo'
import {bridgeSamples} from './bridge-light'

// Per-axis weights for each optical row and column. A bank can only
// shadow a point within its own support. The segment between them
// remains in the same rectangle, so reject distant fences early.
function strip(n:number,at:(i:number)=>number,emit:(p:number,add:(k:number,w:number)=>void)=>void){
 const data=new Map<number,{start:number,end:number,values:Float32Array}>()
 for(let i=0;i<n;i++){
  emit(at(i),(k,w)=>{
   if(w<1e-8)return
   let row=data.get(k)
   if(!row){
    row={start:i,end:i+1,values:new Float32Array(n)}
    data.set(k,row)
   }
   row.values[i]+=w
   row.end=i+1
  })
 }
 return data
}

// All lamp panels are the same height. Transform each vertex and
// compute the perspective ratio once. Preserve the order of the two
// floating-point operations when evaluating each lighting position.
function prepare(part:T.Object3D,width:number){
 const p=V(),density=width/90
 const draws:((data:Uint8Array,light:T.Vector3)=>void)[]=[]
 const box=new T.Box3()
 part.traverseVisible(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow||o instanceof T.InstancedMesh)return
  const g=o.geometry as T.BufferGeometry,v=g.attributes.position
  const X=new Float32Array(v.count),Y=new Float32Array(v.count)
  const pos=new Float64Array(v.count*3)
  for(let i=0;i<v.count;i++){
   p.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld)
   box.expandByPoint(p)
   const h=Math.max(0,p.y)
   pos[i*3]=p.x
   pos[i*3+1]=p.z
   pos[i*3+2]=h/Math.max(1,lightLevel-h)
  }
  draws.push((data,light)=>{
   for(let j=0,i=0;j<pos.length;j+=3,i++){
    const x=pos[j],z=pos[j+1],k=pos[j+2]
    X[i]=(x+(x-light.x)*k+45)*density-.5
    Y[i]=(z+(z-light.z)*k+60)*density-.5
   }
   spans(data,width,g,X,Y)
  })
 })
 return {box,draws}
}

// Every fixed surface casts into an individual coverage mask per
// source. Count a light as blocked only once even when the pot, wing
// and number board overlap. Moving rails stay in the live shadow map.
export function bridgeMask(scene:T.Scene,width:number){
 const h=width*4/3,scale=90/width
 const columns=strip(width,i=>(i+.5)*scale-45,(p,add)=>{
  bridgeSamples(p,0,(x,y,z,w)=>add(Math.round((p+x)/24),w))
 })
 const rows=strip(h,i=>(i+.5)*scale-60,(p,add)=>{
  bridgeSamples(0,p,(x,y,z,w)=>add(Math.round((p+z)/beamPitch),w))
 })
 const faces:ReturnType<typeof prepare>[]=[]
 for(const fence of scene.children)if(fence.visible&&fence.userData.fence){
  fence.updateWorldMatrix(true,true)
  for(const part of fence.children)if(part.visible&&!part.userData.jumpingPole){
   const group=prepare(part,width)
   if(group.draws.length)faces.push(group)
  }
 }
 const cells=width*h,shade=new Float32Array(cells),mask=new Uint8Array(cells)
 const light=V()
 let projections=0,sources=0
 for(const [i,col] of columns)for(const [j,row] of rows){
  const x0=col.start*scale-45,x1=col.end*scale-45,z0=row.start*scale-60,z1=row.end*scale-60
  light.set(banks[i+2],lightLevel,bridgeAt(j))
  let active=false
  for(const {draws,box} of faces){
   if(box.min.x>Math.max(x1,light.x)||box.max.x<Math.min(x0,light.x)||
      box.min.z>Math.max(z1,light.z)||box.max.z<Math.min(z0,light.z))continue
   if(!active){
    mask.fill(0,width*row.start,width*row.end)
    active=true;sources++
   }
   for(const draw of draws)draw(mask,light)
   projections++
  }
  if(!active)continue
  for(let k=row.start;k<row.end;k++){
   const v=row.values[k],base=k*width
   for(let u=col.start;u<col.end;u++)if(mask[base+u])shade[base+u]+=v*col.values[u]
  }
 }
 for(let i=0;i<cells;i++)mask[i]=Math.round(255*clip(shade[i]))
 return {mask,sources,projections}
}

export function bridgeFooting(scene:T.Scene,ctx:CanvasRenderingContext2D,low:boolean){
 const w=low?720:1080,h=w*4/3
 const {mask}=bridgeMask(scene,w)
 const scratch=new Uint8Array(mask.length)
 softenImprint(mask,w,scratch)
 if(!low)softenImprint(mask,w,scratch)
 const cloth=document.createElement('canvas')
 cloth.width=w;cloth.height=h
 const paper=cloth.getContext('2d')!,pixels=paper.createImageData(w,h)
 for(let i=0;i<mask.length;i++){
  pixels.data[i*4]=19;pixels.data[i*4+1]=25;pixels.data[i*4+2]=34;pixels.data[i*4+3]=mask[i]
 }
 paper.putImageData(pixels,0,0)
 ctx.save()
 ctx.globalAlpha=.29
 ctx.drawImage(cloth,0,0,ctx.canvas.width,ctx.canvas.height)
 ctx.restore()
}
