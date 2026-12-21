import * as T from 'three'

// Narrow the submitted index range without changing the ground used by
// the riding model, survey cameras or ray tests. Ground meshes are direct
// scene children. They receive shadows but do not cast them.
type Run={box:T.Box3,start:number,end:number}
// Animated batches use conservative world envelopes. A skin's raw
// positions are relative to its joints and cannot be culled directly.
const motionRuns=(g:T.BufferGeometry):Run[]|undefined=>g.userData.flagRuns??g.userData.motionRuns
function strips(source:T.BufferGeometry,court:boolean,step=60){
 const positions=source.attributes.position as T.BufferAttribute,order=source.index!
 const geometry=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))geometry.setAttribute(name,attr)
 // The dressage floor replaces small regions with deformed sand.
 // Keep the original bounding runs even when indices are zeroed out.
 // The replacement patch has its own geometry and stays independent.
 const original=court?source.userData.floorIndex as Uint16Array:undefined
 const data=order.array instanceof Uint32Array?new Uint32Array(order.count):new Uint16Array(order.count)
 const index=new T.BufferAttribute(data,1).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(index)
 source.addEventListener('dispose',()=>geometry.dispose())
 // Keep the original triangle order even at the clipped edges of a ditch.
 // One run usually covers ten adjacent grid squares in a single row.
 // The horizon instead uses a strip of six neighbouring longitudes.
 const envelopes=motionRuns(source)
 const runs:Run[]=envelopes??[],point=new T.Vector3(),world=new T.Box3()
 const visible=new Uint8Array(envelopes?.length??Math.ceil(order.count/step))
 let lastPosition=-1,lastIndex=-1,lastCount=-1
 return (matrix:T.Matrix4,frustum:T.Frustum,sun?:T.Frustum)=>{
  const count=Math.min(order.count,source.drawRange.count)
  const edited=lastIndex!==order.version
  const rebuild=(!court&&edited)||(!envelopes&&lastPosition!==positions.version)||lastCount!==count
  if(rebuild){
   const reference=original??order.array
   const all=new T.Box3()
   if(envelopes)for(const run of envelopes)all.union(run.box)
   else for(let i=0,j=0;i<count;i+=step,j++){
    const end=Math.min(i+step,count)
    const run=runs[j]??={start:i,end,box:new T.Box3()}
    run.end=end
    const b=run.box
    b.makeEmpty()
    for(let n=i;n<end;n++)b.expandByPoint(point.fromBufferAttribute(positions,reference[n]))
    all.union(b)
   }
   if(!envelopes)runs.length=Math.ceil(count/step)
   geometry.boundingBox=all
   geometry.boundingSphere=all.getBoundingSphere(new T.Sphere())
   lastPosition=positions.version;lastCount=count
   visible.fill(2)
  }
  // All tiles are translations. Transform their bounding boxes alone,
  // leaving vertex coordinates and normals identical to the full mesh.
  point.setFromMatrixPosition(matrix)
  const inside=(box:T.Box3)=>{
   world.copy(box).translate(point)
   return frustum.intersectsBox(world)||!!sun?.intersectsBox(world)
  }
  if(!inside(geometry.boundingBox!))return null
  let changed=edited
  lastIndex=order.version
  for(let j=0;j<runs.length;j++){
   const keep=Number(inside(runs[j].box))
   if(visible[j]!==keep){visible[j]=keep;changed=true}
  }
  if(changed){
   // WebGPU promotes short indices at upload. Write through the
   // attribute so subsequent turns update the current array.
   let length=0
   for(let j=0;j<runs.length;j++)if(visible[j]){
    const {start,end}=runs[j]
    index.array.set(order.array.subarray(start,end),length)
    length+=end-start
   }
   geometry.setDrawRange(0,length)
   if(length){
    index.clearUpdateRanges();index.addUpdateRange(0,length);index.needsUpdate=true
   }
  }
  return geometry.drawRange.count?geometry:null
 }
}

export function surfaceView(){
 const cache=new WeakMap<T.BufferGeometry,ReturnType<typeof strips>>()
 const undo:{mesh:T.Mesh,source:T.BufferGeometry}[]=[]
 const clip=new T.Matrix4(),frustum=new T.Frustum()
 function selectMesh(mesh:T.Mesh,matrix:T.Matrix4,step?:number,sun?:T.Frustum){
  const m=matrix.elements
  if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])return
  const source=mesh.geometry as T.BufferGeometry
  if(!source.index||source.drawRange.start)return
  let select=cache.get(source)
  if(!select){select=strips(source,mesh.userData.groundGrid==='court',step);cache.set(source,select)}
  const active=select(matrix,frustum,sun)
  undo.push({mesh,source})
  if(active)mesh.geometry=active
  else mesh.visible=false
 }
 function begin(scene:T.Scene,camera:T.PerspectiveCamera,ground=true,gpu=false){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const obj of scene.children){
   if(!obj.visible)continue
   // Both paths skip off-camera sky and animated batches at all detail
   // levels. Keep the light view for the gallery shadows below.
   if(gpu&&!obj.userData.gallerySeats&&!obj.userData.galleryShell&&!obj.userData.groundGrid&&!obj.userData.horizon&&
     !(obj instanceof T.Mesh&&motionRuns(obj.geometry)))continue
   if(obj.userData.gallerySeats){
    // The roof trusses can cast onto the track even when the roof
    // itself lies outside the lens. Retain the union of both views.
    const lights=scene.children.filter((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight&&o.castShadow)
    if(lights.length!==1)continue
    const lamp=lights[0]
    lamp.updateWorldMatrix(true,false)
    lamp.target.updateWorldMatrix(true,false)
    lamp.shadow.updateMatrices(lamp)
    const sun=lamp.shadow.getFrustum()
    obj.updateWorldMatrix(true,true)
    for(const part of obj.children){
     if(part instanceof T.Mesh&&part.visible)
      selectMesh(part,part.matrixWorld,72,sun)
    }
   }else if(obj.userData.galleryShell){
    // Projected gallery lighting is baked before play. These sections
    // share one large vertex pool. Cull only consecutive groups of
    // triangles on the fixed, non-shadow-casting architectural shell.
    obj.updateWorldMatrix(true,true)
    for(const bay of obj.children){
     if(bay instanceof T.Mesh&&bay.visible&&!bay.castShadow)
      selectMesh(bay,bay.matrixWorld,72)
    }
   }else if(obj.userData.horizon){
    // Use the translated sky group for this camera only. The relay
    // and the main camera have independent views of the same hills.
    obj.updateWorldMatrix(true,true)
    for(const band of obj.children){
     if(band instanceof T.Mesh&&band.visible&&!band.castShadow&&band.userData.meridian)
      selectMesh(band,band.matrixWorld,6*band.userData.meridian)
     else if(band instanceof T.Mesh&&band.visible&&!band.castShadow&&(band.userData.cloudDome||band.userData.treeline))
      selectMesh(band,band.matrixWorld,48)
    }
   }else if(obj instanceof T.Mesh&&!obj.castShadow&&motionRuns(obj.geometry)){
    obj.updateMatrix()
    selectMesh(obj,obj.matrix)
   }else if(ground&&obj instanceof T.Mesh&&!obj.castShadow&&obj.userData.groundGrid){
    obj.updateMatrix()
    selectMesh(obj,obj.matrix)
   }
  }
 }
 function end(){
  for(const {mesh,source} of undo){mesh.geometry=source;mesh.visible=true}
  undo.length=0
 }
 return {begin,end}
}
