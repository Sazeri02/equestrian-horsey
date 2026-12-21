// A camera below the jump sees the mounted pair through the pool's
// footprint. The asymmetric near plane is the waterline itself. Its
// corners always land on the same four texels, including on camera cuts.
import * as T from 'three'
import type {Renderer} from './render'

type Pool=T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>

export function poolCamera(camera:T.PerspectiveCamera,pool:Pool,eye:T.Vector3){
 const {width,height}=pool.geometry.parameters
 const local=pool.worldToLocal(eye.clone())
 const depth=local.y-.068
 if(depth<.035)return false
 camera.position.copy(pool.localToWorld(local.clone().setY(.068-depth)))
 pool.getWorldQuaternion(camera.quaternion)
 camera.rotateX(Math.PI/2)
 camera.near=depth
 camera.far=depth+8
 camera.projectionMatrix.makePerspective(-width/2-local.x,width/2-local.x,
  height/2-local.z,-height/2-local.z,depth,depth+8,camera.coordinateSystem)
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 camera.updateMatrixWorld()
 return true
}

export function waterMirror(sc:T.Scene,key:T.DirectionalLight,actor:T.Group,rider:T.Group){
 const pools:Pool[]=[]
 sc.traverse(o=>{if(o.name==='Open water'&&o instanceof T.Mesh)pools.push(o as Pool)})
 if(!pools.length)return
 const feed=new T.Scene(),camera=new T.PerspectiveCamera()
 const sun=new T.DirectionalLight(key.color,key.intensity)
 feed.add(sun,sun.target,new T.HemisphereLight(0xe0edff,0xbca588,1.45))
 const frustum=new T.Frustum(),clip=new T.Matrix4()
 const reflected=new T.Frustum(),body=new T.Sphere(new T.Vector3(),3.6)
 const surfaces=pools.map(pool=>{
  const {position,normal}=pool.geometry.attributes
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  geometry.setIndex(pool.geometry.index)
  const uv=new T.BufferAttribute(new Float32Array(position.count*2),2).setUsage(T.DynamicDrawUsage)
  const colour=new T.BufferAttribute(new Float32Array(position.count*4),4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('uv',uv)
  geometry.setAttribute('color',colour)
  const target=new T.WebGLRenderTarget(384,256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const material=new T.MeshBasicMaterial({map:target.texture,vertexColors:true,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const image=new T.Mesh(geometry,material)
  image.name='Water reflection'
  image.renderOrder=pool.renderOrder+1
  image.visible=false
  pool.add(image)
  const bank=pool.parent?.getObjectByName('Water banks') as T.Mesh|undefined
  const copy=bank?.clone(false)
  if(copy&&bank){
   bank.updateWorldMatrix(true,false)
   copy.matrixAutoUpdate=false
   copy.matrix.copy(bank.matrixWorld)
   copy.morphTargetInfluences=bank.morphTargetInfluences
  }
  const {width,height}=pool.geometry.parameters
  function scatter(eye:T.Vector3,flip:boolean){
   const e=pool.worldToLocal(eye.clone())
   for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),y=position.getY(i)
    const dx=e.x-x,dy=e.y-y,dz=e.z-z
    const nx=normal.getX(i),nz=normal.getZ(i)
    const cos=Math.min(1,Math.max(0,(dx*nx+dy*normal.getY(i)+dz*nz)/Math.hypot(dx,dy,dz)))
    const weight=.25+.65*(1-cos)**4
    // Wind and hoof ripples perturb the lookup on both axes. Limit
    // horizontal shifts at grazing incidence to keep the edges dry.
    const sway=Math.min(1.15,.55/Math.max(.15,cos))
    const u=x+nx*sway,v=z+nz*sway
    uv.setXY(i,.5+u/width,.5+(flip?-v:v)/height)
    colour.setXYZW(i,.74,.91,1,weight)
   }
   uv.needsUpdate=colour.needsUpdate=true
  }
  return {pool,image,copy,target,scatter}
 })
 function update(r:Renderer,lens:T.PerspectiveCamera){
  lens.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse),lens.coordinateSystem)
  for(const {pool,image,copy,target,scatter} of surfaces){
   image.visible=false
   pool.updateWorldMatrix(true,false)
   camera.coordinateSystem=r.coordinateSystem
   if(!frustum.intersectsObject(pool)||!poolCamera(camera,pool,lens.position))continue
   if(r.getRenderTarget())continue
   scatter(lens.position,r.coordinateSystem===T.WebGPUCoordinateSystem)
   sun.position.copy(key.position)
   sun.target.position.copy(key.target.position)
   // The pond is often in view at the far end of the course. Skip
   // the full skinned draw outside its reflected frustum. Keep the
   // banks moving even before the horse reaches the approach.
   reflected.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
   body.center.copy(actor.position)
   body.center.y+=1.68
   const mounted=actor.visible&&reflected.intersectsSphere(body)
   const parent=actor.parent!,visible=rider.visible
   const clear=r.getClearColor(Object.assign(new T.Color(),{a:0})),alpha=r.getClearAlpha()
   try{
    if(r instanceof T.WebGLRenderer)r.info.render.frame++
    if(copy)feed.add(copy)
    if(mounted){feed.add(actor);rider.visible=true}
    r.setRenderTarget(target)
    r.setClearColor(0,0)
    r.render(feed,camera)
    image.visible=true
   }finally{
    r.setClearColor(clear,alpha)
    r.setRenderTarget(null)
    if(mounted){parent.add(actor);rider.visible=visible}
    if(copy)feed.remove(copy)
   }
  }
 }
 return {update,dispose(){for(const {target} of surfaces)target.dispose()}}
}
