import {PostProcessing,NodeUpdateType,type Node,type WebGPURenderer} from 'three/webgpu'
import {airSteps,airScale,type Airlight} from './airlight'
import {azimuth,distances,slices} from './indirect'
import {spread} from './halation'
import {radiance,excess} from './gpu-glow'
import {Fn,If,Loop,texture,texture3D,float,cos,sin,mix,pass,screenCoordinate,screenSize,smoothstep,uniform,vec2,vec3,vec4} from 'three/tsl'
import {Matrix4,Vector2,type PerspectiveCamera,type Scene} from 'three'

// Share one multisampled colour and depth capture between cameras.
export function lens(renderer:WebGPURenderer,scene:Scene,camera:PerspectiveCamera,panOnly=false){
 const capture=pass(scene,camera,{samples:4})
 // A seek, resize or camera change can require two draws in one RAF.
 capture.updateBeforeType=NodeUpdateType.RENDER
 // The highlight extraction pass requests the scene draw once. Read
 // its attachments directly in the final pass, without a second draw.
 const glow=panOnly?undefined:radiance(capture.getTextureNode())
 const colour=glow?texture(capture.getTexture('output')):capture.getTextureNode()
 const depth=glow?texture(capture.getTexture('depth')):capture.getTextureNode('depth')
 const air:Airlight|undefined=panOnly?undefined:scene.userData.airlight
 const eye=uniform(new Matrix4())
 const plane=uniform(1),scale=uniform(1),near=uniform(camera.near),far=uniform(camera.far)
 // Vertical view offsets are used during replay. WebGPU counts rows
 // from the top, so convert the pixel centres before unprojection.
 const stride=uniform(new Vector2()),origin=uniform(new Vector2())
 function build(mode:'portrait'|'pan'|'ride'){
  const portrait=mode==='portrait'
  const shade=Fn(()=>{
   const at=screenCoordinate.floor()
   const distance=(p:typeof at)=>near.mul(far).div(far.sub(depth.load(p).r.mul(far.sub(near))))
   const centre=colour.load(at).rgb.toVar()
   const range=distance(at).toVar()
   const visibility=vec3(1).toVar()
   if(!panOnly)If(range.lessThan(46).and(at.x.min(at.y).greaterThan(0)).and(screenSize.x.sub(at.x).min(screenSize.y.sub(at.y)).greaterThan(1)),()=>{
    const slope=at.add(.5).mul(stride).add(origin).toVar()
    // Measure each ray relative to the centre. Subtract depths before
    // multiplying by slope to retain precision at distance.
    const ray=(delta:Node)=>{
     const p=at.add(delta).clamp(0,screenSize.sub(1))
     const z=distance(p).toVar(),dz=z.sub(range).toVar()
     return vec3(slope.mul(dz).add(p.sub(at).mul(stride).mul(z)),dz.negate())
    }
    const tangent=(x:number,y:number)=>{
     const a=ray(vec2(x,y)).toVar(),b=ray(vec2(-x,-y)).toVar()
     return a.z.abs().lessThan(b.z.abs()).select(a,b.negate())
    }
    // Use the neighbour on this surface at depth discontinuities.
    const n=tangent(1,0).cross(tangent(0,-1)).normalize().toVar()
    const radius=float(.18).div(stride.x.mul(range)).clamp(3,42).toVar()
    const bias=range.mul(.00031).max(.0014).toVar()
    const sum=float(0).toVar()
    for(let i=0;i<10;i++){
     const angle=.2914568+i*2.39996323
     const ring=radius.mul((.1*i+.065)**2).max(1)
     const offset=vec2(Math.cos(angle),Math.sin(angle)).mul(ring).round().toVar()
     for(const step of [offset,offset.negate()]){
      const v=ray(step).toVar(),squared=v.dot(v).toVar()
      const horizon=n.dot(v).sub(bias).div(squared.add(1e-7).sqrt()).sub(.075).max(0)
      sum.addAssign(horizon.mul(smoothstep(.006,.084,squared).oneMinus()))
     }
    }
    const loss=sum.mul(.145).min(.59).mul(smoothstep(0,.78,sum))
    visibility.assign(vec3(loss.mul(smoothstep(21,46,range).oneMinus()).oneMinus()))
    // Match the GL horizon integral. WebGPU texel rows increase down.
    If(range.lessThan(32),()=>{
     const density=float(1).div(stride.x.mul(range)).min(112).toVar()
     const flux=vec3(0).toVar()
     const cell=vec2(at.x,screenSize.y.sub(at.y).sub(1)).mod(4)
     const phase=cell.dot(vec2(.4375,.1875)).fract().toVar()
     Loop(slices,({i})=>{
      const phi=float(i).add(phase).mul(2*Math.PI/slices).add(azimuth)
      const radial=phase.mul(7).add(float(i).mul(.375)).fract().mul(.42).add(.79)
      const axis=vec2(cos(phi),sin(phi).negate()).mul(radial).toVar()
      const horizon=float(0).toVar()
      for(const metres of distances){
       const delta=axis.mul(density).mul(metres).round().toVar()
       const dest=at.add(delta).toVar()
       const inside=dest.x.min(dest.y).greaterThanEqual(0).and(dest.x.lessThan(screenSize.x)).and(dest.y.lessThan(screenSize.y))
       If(inside,()=>{
        const path=ray(delta).toVar(),d2=path.dot(path).toVar()
        const tilt=n.dot(path).sub(range.mul(.00065).max(.003)).div(d2.add(1e-7).sqrt())
        const bound=tilt.sub(.095).max(0).mul(smoothstep(.18,2.56,d2).oneMinus()).toVar()
        const weight=bound.sub(horizon).max(0).toVar()
        horizon.assign(horizon.max(bound))
        If(weight.greaterThan(0),()=>{
         const incident=colour.load(dest).rgb.clamp(0,1.35)
         flux.addAssign(incident.mul(.68).sub(.58).mul(weight))
        })
       })
      }
     })
     visibility.mulAssign(flux.mul(smoothstep(16,32,range).oneMinus().div(slices)).add(1))
    })
   })
   // Match the WebGL 2 floating-point display curve. Preserve linear
   // light across the blur kernel and compress only once per pixel.
   function display(linear:typeof centre){
    const c=linear.clamp(0,65504).toVar()
    const peak=c.r.max(c.g).max(c.b).toVar()
    If(peak.greaterThan(.59),()=>{
     const x=peak.sub(.59).div(.41).toVar()
     const white=x.mul(.41).div(x.mul(x).add(1).sqrt()).add(.59).toVar()
     const saturation=peak.sub(white).mul(.20).add(1).reciprocal()
     c.assign(mix(vec3(white),c.mul(white.div(peak)),saturation))
    })
    if(air){
     const slope=at.add(.5).mul(stride).add(origin)
     const path=eye.mul(vec4(slope,-1,0)).xyz.mul(range).toVar()
     const span=path.length().toVar()
     const ray=path.div(span.max(.0001)).toVar()
     const length=span.min(144).div(airSteps).toVar()
     const start=eye.mul(vec4(0,0,0,1)).xyz.mul(uniform(airScale)).add(vec3(.5,0,.5)).toVar()
     const stepUV=ray.mul(length).mul(uniform(airScale)).toVar()
     // Match WebGL's lower-left 4 by 4 lattice after the Y flip.
     const xy=vec2(at.x,screenSize.y.sub(at.y).sub(1)).add(.5)
     const jitter=xy.mod(4).dot(vec2(.25,.5625)).fract().toVar()
     if(air.towers){
      const towers=uniform(air.towers)
      const energy=vec4(0).toVar(),moment=vec4(0).toVar()
      Loop(airSteps,({i})=>{
       const t=float(i).add(jitter)
       const e=texture3D(air.field,start.add(stepUV.mul(t)),float(0)).toVar()
       energy.addAssign(e.mul(e))
       moment.addAssign(e.mul(e).mul(t))
      })
      // Mean position of the lit volume on each of the four beams.
      const offset=uniform(air.origin).sub(eye.mul(vec4(0,0,0,1)).xyz)
      const t=moment.mul(length).div(energy.max(.00001)).toVar()
      const x=vec4(-1,-1,1,1).mul(towers.x).add(offset.x).sub(t.mul(ray.x)).toVar()
      const z=vec4(-1,1,-1,1).mul(towers.z).add(offset.z).sub(t.mul(ray.z)).toVar()
      const y=vec4(towers.y.add(offset.y)).sub(t.mul(ray.y)).toVar()
      const a=x.mul(ray.x).add(y.mul(ray.y)).add(z.mul(ray.z)).div(x.mul(x).add(y.mul(y)).add(z.mul(z)).add(4).sqrt())
      const phase=vec4(1.36).sub(a.mul(1.2)).pow(-1.5).mul(.288).add(.55)
      const light=energy.mul(phase).div(airSteps).toVar()
      const total=vec3(1,.84,.62).mul(light.x.add(light.y)).add(vec3(.70,.88,1).mul(light.z.add(light.w)))
      const opacity=length.mul(-air.extinction*airSteps).exp().oneMinus()
      c.assign(mix(c,uniform(air.diffuse).add(uniform(air.direct).mul(total)),opacity))
     }else{
      const density=vec2(0).toVar()
      Loop(airSteps,({i})=>{
       const uvw=start.add(stepUV.mul(float(i).add(jitter)))
       density.addAssign(texture3D(air.field,uvw,float(0)).rg)
      })
      const cosine=ray.dot(uniform(air.sun)).clamp(-1,1)
      const phase=float(1.36).sub(cosine.mul(1.2)).pow(-1.5).mul(.2176).add(.56)
      const opacity=length.mul(density.y).mul(-air.extinction).exp().oneMinus()
      const scatter=uniform(air.direct).mul(phase).mul(density.x.div(density.y.max(.0001))).add(uniform(air.diffuse))
      c.assign(mix(c,scatter,opacity))
     }
    }
    return vec4(c,1)
   }
   // Performance and Balanced otherwise present the scene directly.
   // Bypass Cinematic contact shading and highlight compression here.
   if(glow){
    const c=centre.clamp(0,65504).toVar()
    centre.addAssign(glow.get().sub(excess(c)).mul(spread))
   }
   if(!panOnly)centre.mulAssign(visibility)
   if(mode==='ride')return display(centre)
   const result=centre.mul(1).toVar()
   const radius=plane.div(range).oneMinus().mul(scale).clamp(0,portrait?5.6:5).toVar()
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
   return panOnly?vec4(result,1):display(result)
  })
  return new PostProcessing(renderer,shade())
 }
 let ride:PostProcessing|undefined,close:PostProcessing|undefined,track:PostProcessing|undefined
 return {
  render(span:number,pan?:Vector2){
   if(air){
    camera.updateWorldMatrix(true,false)
    eye.value.copy(camera.matrixWorld)
   }
   const m=camera.projectionMatrix.elements
   near.value=camera.near;far.value=camera.far
   plane.value=pan?pan.x:span+.32
   scale.value=pan?.y?(.25*m[0]*pan.y*renderer.domElement.width/pan.x):Math.min(5.6,.00365*m[5]*renderer.domElement.height)
   const {width,height}=renderer.domElement
   stride.value.set(2/(width*m[0]),-2/(height*m[5]))
   origin.value.set((m[8]-1)/m[0],(m[9]+1)/m[5])
   const post=pan?(track??=build('pan')):span?(close??=build('portrait')):(ride??=build('ride'))
   glow?.render(renderer,width,height)
   post.render()
  },
  dispose(){glow?.dispose();ride?.dispose();track?.dispose();close?.dispose();capture.dispose()}
 }
}
