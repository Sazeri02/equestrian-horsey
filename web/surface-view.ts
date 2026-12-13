import * as T from 'three'

// Narrow the submitted index range without changing the ground used by
// the riding model, survey cameras or ray tests. Ground meshes are direct
// scene children. They receive shadows but do not cast them.
function strips(source:T.BufferGeometry,court:boolean){
 const positions=source.attributes.position as T.BufferAttribute,order=source.index!
 const geometry=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))geometry.setAttribute(name,attr)
 // The dressage floor replaces small regions with deformed sand.
 // Keep the original bounding runs even when indices are zeroed out.
 // The replacement patch has its own geometry and stays independent.
 const reference=court?source.userData.floorIndex as Uint16Array:order.array
 const data=new Uint16Array(order.count)
 const index=new T.BufferAttribute(data,1).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(index)
 source.addEventListener('dispose',()=>geometry.dispose())
 // Keep the original triangle order even at the clipped edges of a ditch.
 // One run usually covers ten adjacent grid squares in a single row.
 const step=60
 const bounds:T.Box3[]=[],point=new T.Vector3(),world=new T.Box3()
 const visible=new Uint8Array(Math.ceil(order.count/step))
 let lastPosition=-1,lastIndex=-1,lastCount=-1
 return (matrix:T.Matrix4,frustum:T.Frustum)=>{
  const count=Math.min(order.count,source.drawRange.count)
  const edited=lastIndex!==order.version
  const rebuild=(!court&&edited)||lastPosition!==positions.version||lastCount!==count
  if(rebuild){
   const all=new T.Box3()
   for(let i=0,j=0;i<count;i+=step,j++){
    const b=bounds[j]??=new T.Box3()
    b.makeEmpty()
    for(let n=i;n<Math.min(count,i+step);n++)b.expandByPoint(point.fromBufferAttribute(positions,reference[n]))
    all.union(b)
   }
   geometry.boundingBox=all
   geometry.boundingSphere=all.getBoundingSphere(new T.Sphere())
   lastPosition=positions.version;lastCount=count
   visible.fill(2)
  }
  // All tiles are translations. Transform their bounding boxes alone,
  // leaving vertex coordinates and normals identical to the full mesh.
  point.setFromMatrixPosition(matrix)
  if(!frustum.intersectsBox(world.copy(geometry.boundingBox!).translate(point)))return null
  let changed=edited
  lastIndex=order.version
  for(let i=0,j=0;i<count;i+=step,j++){
   const keep=Number(frustum.intersectsBox(world.copy(bounds[j]).translate(point)))
   if(visible[j]!==keep){visible[j]=keep;changed=true}
  }
  if(changed){
   let length=0
   for(let i=0,j=0;i<count;i+=step,j++)if(visible[j]){
    const end=Math.min(i+step,count)
    data.set(order.array.subarray(i,end),length)
    length+=end-i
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
 function begin(scene:T.Scene,camera:T.PerspectiveCamera){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const mesh of scene.children){
   if(!mesh.visible||!(mesh instanceof T.Mesh)||mesh.castShadow||!mesh.userData.groundGrid)continue
   mesh.updateMatrix()
   const m=mesh.matrix.elements
   if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])continue
   const source=mesh.geometry as T.BufferGeometry
   if(!source.index||source.drawRange.start||source.attributes.position.count>65535)continue
   let select=cache.get(source)
   if(!select){select=strips(source,mesh.userData.groundGrid==='court');cache.set(source,select)}
   const active=select(mesh.matrix,frustum)
   undo.push({mesh,source})
   if(active)mesh.geometry=active
   else mesh.visible=false
  }
 }
 function end(){
  for(const {mesh,source} of undo){mesh.geometry=source;mesh.visible=true}
  undo.length=0
 }
 return {begin,end}
}
