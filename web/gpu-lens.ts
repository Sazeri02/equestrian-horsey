import {PostProcessing,NodeUpdateType,type WebGPURenderer} from 'three/webgpu'
import {Fn,If,float,mix,pass,screenCoordinate,screenSize,smoothstep,uniform,vec2,vec4} from 'three/tsl'
import type {PerspectiveCamera,Scene,Vector2} from 'three'

// Only attach a second pass to cinematic cameras with a moving
// background. Use the already resolved linear colour, with sample
// zero of the multisampled depth texture as the silhouette test.
export function lens(renderer:WebGPURenderer,scene:Scene,camera:PerspectiveCamera){
 const capture=pass(scene,camera,{samples:4})
 // A seek, resize or camera change can require two draws in one RAF.
 capture.updateBeforeType=NodeUpdateType.RENDER
 const colour=capture.getTextureNode(),depth=capture.getTextureNode('depth')
 const plane=uniform(1),scale=uniform(1),near=uniform(camera.near),far=uniform(camera.far)
 // Both filters share a single multisampled render target. Construct
 // each shader only if its camera is actually used.
 function build(portrait:boolean){
  const shade=Fn(()=>{
   const at=screenCoordinate.floor()
   const distance=(p:typeof at)=>near.mul(far).div(far.sub(depth.load(p).r.mul(far.sub(near))))
   const centre=colour.load(at).rgb.toVar()
   const result=centre.mul(1).toVar()
   const radius=plane.div(distance(at)).oneMinus().mul(scale).clamp(0,portrait?5.6:5).toVar()
   If(radius.greaterThan(.5),()=>{
    const sum=centre.mul(1).toVar(),weight=float(1).toVar()
    const gather=(x:number,y:number,k:ReturnType<typeof float>)=>{
     const p=at.add(vec2(x,y)).clamp(0,screenSize.sub(1))
     const w=k.mul(smoothstep(plane,plane.add(portrait?.42:1.48),distance(p)))
     sum.addAssign(colour.load(p).rgb.mul(w))
     weight.addAssign(w)
    }
    if(portrait){
     for(let i=0;i<36;i++){
      const k=(i+.5)/36,a=Math.PI/8+i*2.39996323
      const x=Math.round(Math.cos(a)*k*5.6),y=Math.round(Math.sin(a)*k*5.6)
      if(!x&&!y)continue
      const t=float(x*x+y*y).div(radius.mul(radius))
      gather(x,y,smoothstep(.02,1.22,t).oneMinus().mul(.24+k))
     }
    }else for(let i=1;i<=5;i++){
     const k=radius.add(.5-i).clamp()
     gather(i,0,k);gather(-i,0,k)
    }
    result.assign(mix(centre,sum.div(weight),smoothstep(.5,1.65,radius)))
   })
   return vec4(result,1)
  })
  return new PostProcessing(renderer,shade())
 }
 let close:PostProcessing|undefined,track:PostProcessing|undefined
 return {
  render(span:number,pan?:Vector2){
   const m=camera.projectionMatrix.elements
   near.value=camera.near;far.value=camera.far
   plane.value=pan?pan.x:span+.32
   scale.value=pan?.y?(.25*m[0]*pan.y*renderer.domElement.width/pan.x):Math.min(5.6,.00365*m[5]*renderer.domElement.height)
   const post=pan?(track??=build(false)):(close??=build(true))
   post.render()
  },
  dispose(){track?.dispose();close?.dispose();capture.dispose()}
 }
}
