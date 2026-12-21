import {projectedRoof} from './arena-light'
import {fenceLight} from './fence-light'
import {DataTexture,LinearFilter,Mesh,MeshStandardMaterial,MeshLambertMaterial,RedFormat,Vector2,type DirectionalLight,type Scene,type Group} from 'three'
import {NodeMaterial,type WebGPURenderer} from 'three/webgpu'
import {cameraPosition,mix,output,smoothstep,positionWorld,texture,uniform,vec2,vec3,vec4} from 'three/tsl'
import {canopySunLoss,backlitGrass,coverMap,coveredFloor,exposedLeaf,tipLight} from './cover'

// Use the footprint already present in the ground colours. Project
// moving points along the light ray so the edge reaches the rider and
// horse at different times, even in the middle of a jump.
// The venue owns this light. A development reload can give the WebGPU
// entry point a different constructor from the one that made the scene.
export function shelter(renderer:WebGPURenderer,scene:Scene,root:Group,sun:DirectionalLight,site:number){
 const {pixels,width,height}=coverMap(site,false)
 const map=new DataTexture(pixels,width,height,RedFormat)
 map.minFilter=map.magFilter=LinearFilter;map.needsUpdate=true
 const slope=uniform(new Vector2())
 const ground=positionWorld.xz.sub(slope.mul(positionWorld.y.max(0)))
 const amount=texture(map,ground.div(vec2(90,120)).add(.5)).r
 const tint=mix(vec3(1),vec3(.61,.744,.952),amount)
 const shadow=amount.mul(.97).oneMinus()
 const shade=fenceLight(scene,sun,site)
 // The turf is already darkened at its roots. Suppress the moving
 // shadow under the same cover as the soil, retaining shoe contact.
 const tips=(scene.getObjectByName('Cut grass') as Mesh|undefined)?.material
 const floor=scene.getObjectByName('Competition surface') as Mesh
 const warm=floor.userData.groundGrid!=='court'&&backlitGrass(site,false)
 // Scale the key's existing shadow term. A compressed leaf loses its
 // backlight as the tip folds against the ground.
 function transmission(blade:boolean){
   const eye=cameraPosition.sub(positionWorld).normalize()
   const facing=eye.xz.dot(slope).negate().div(slope.dot(slope).add(.04).sqrt()).max(0)
   const rim=facing.mul(facing).mul(eye.y.abs().oneMinus()).mul(amount.oneMinus())
   const gain=blade?rim.mul(smoothstep(...exposedLeaf,positionWorld.y)):rim
   const light=vec3(...tipLight).mul(gain).add(1)
   return projectedRoof(site)?light.mul(amount.mul(canopySunLoss).oneMinus()):light
 }
 if(tips instanceof NodeMaterial){
  const light=warm?transmission(true):null
  tips.receivedShadowNode=(incoming=vec3(1))=>{
   const direct=mix(incoming,vec3(1),amount.mul(.86))
   return light?direct.mul(light):direct
  }
 }
 if(floor.material instanceof NodeMaterial){
  if(projectedRoof(site)&&floor.material.colorNode){
   const [r,g,b]=coveredFloor(floor.userData.groundGrid==='court')
   const colour=vec3(floor.material.colorNode)
   floor.material.colorNode=colour.mul(mix(vec3(1),vec3(r,g,b),amount))
  }
  // The cast shadow fades as the roof takes away the direct sun.
  const lit=vec3(1)
  let receive=(incoming=lit)=>mix(incoming,lit,amount.mul(.86))
  if(shade){
   const p=vec3(positionWorld.xz,1)
   const a=uniform(shade.frame.right).xyz.dot(p).abs()
   const b=uniform(shade.frame.up).xyz.dot(p).abs()
   const transition=smoothstep(.76,.98,a.max(b))
   const far=texture(shade.map,positionWorld.xz.div(vec2(90,120)).add(.5)).r.oneMinus()
   receive=(incoming=lit)=>mix(mix(incoming,vec3(far),transition),lit,amount.mul(.86))
  }
  if(warm){
   const light=transmission(false)
   floor.material.receivedShadowNode=(incoming=lit)=>receive(incoming).mul(light)
  }else floor.material.receivedShadowNode=receive
 }
 const adapted=new Map<MeshStandardMaterial|MeshLambertMaterial|NodeMaterial,NodeMaterial>()
 for(const target of scene.children){
  if(target!==root&&!target.userData.fence&&target.name!=='Flower border')continue
  target.traverse(o=>{
   if(!(o instanceof Mesh))return
   const source=o.material
   if(!(source instanceof MeshStandardMaterial||source instanceof MeshLambertMaterial||source instanceof NodeMaterial))return
   let mat=adapted.get(source)
   if(!mat){
    const node=renderer.library.fromMaterial(source)
    if(!(node instanceof NodeMaterial))return
    // Preserve local visor occlusion, animated uniforms, rig attributes
    // and the existing material maps. Only reweight direct sunlight.
    const direct=vec3(1)
    const previous=node.receivedShadowNode as ((n:typeof direct)=>typeof direct)|null
    node.receivedShadowNode=(incoming=direct)=>(previous?previous(incoming):incoming).mul(shadow)
    // The eye has its own directional reflections and lid occlusion.
    const shaded=node.outputNode?vec4(node.outputNode):output
    node.outputNode=vec4(shaded.rgb.mul(tint),shaded.a)
    adapted.set(source,node)
    mat=node
   }
   o.material=mat
  })
 }
 const update=()=>{
  shade?.update()
  const p=sun.position,q=sun.target.position
  slope.value.set(p.x-q.x,p.z-q.z).multiplyScalar(1/Math.max(.1,p.y-q.y))
 }
 return {update,release(){shade?.map.dispose();map.dispose()}}
}
