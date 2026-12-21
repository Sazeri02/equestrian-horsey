import {Mesh,MeshStandardMaterial,MeshLambertMaterial,type Data3DTexture,type Group,type Material} from 'three'
import {MeshStandardNodeMaterial,MeshLambertNodeMaterial,type WebGPURenderer} from 'three/webgpu'
import {positionWorld,normalWorld,texture3D,vec3,float,step} from 'three/tsl'
import {start,extent,stride,ny,decode} from './riding-light'

export function receiveGPU(renderer:WebGPURenderer,root:Group,map:Data3DTexture){
 const point=positionWorld.sub(vec3(start)).mul(.5).clamp(0,vec3(extent)).add(.5)
 const channel=step(vec3(0),normalWorld.negate()).add(vec3(0,2,4))
 const sample=(axis:typeof channel.x)=>texture3D(map,point.add(vec3(0,axis.mul(ny),0)).div(vec3(stride)),float(0)).rgb
 const weight=normalWorld.mul(normalWorld)
 const light=sample(channel.x).mul(weight.x).add(sample(channel.y).mul(weight.y)).add(sample(channel.z).mul(weight.z)).mul(decode)
 const altered=new Map<Material,Material>(),restore:(()=>void)[]=[]
 root.traverse(o=>{
  if(!(o instanceof Mesh))return
  const source=o.material
  if(!(source instanceof MeshStandardMaterial||source instanceof MeshLambertMaterial||
       source instanceof MeshStandardNodeMaterial||source instanceof MeshLambertNodeMaterial))return
  const previous=altered.get(source)
  if(previous){o.material=previous;return}
  const node=renderer.library.fromMaterial(source)
  if(!(node instanceof MeshStandardNodeMaterial||node instanceof MeshLambertNodeMaterial))return
  const setup=node.setupLightingModel
  const make=node.setupLightingModel.bind(node)
  const target:{setupLightingModel:()=>ReturnType<typeof setup>}=node
  target.setupLightingModel=()=>{
   const model=make(),indirect=model.indirect.bind(model)
   model.indirect=builder=>{
    indirect(builder)
    const lightTerms=builder.getContext().reflectedLight as {indirectDiffuse:typeof normalWorld}
    lightTerms.indirectDiffuse.mulAssign(light)
   }
   return model
  }
  restore.push(()=>{node.setupLightingModel=setup})
  altered.set(source,node)
  o.material=node
 })
 return ()=>{for(const release of restore)release()}
}
