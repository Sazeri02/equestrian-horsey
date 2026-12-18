import {PostProcessing,NodeUpdateType,type Node,type WebGPURenderer} from 'three/webgpu'
import {Fn,If,float,mix,pass,screenCoordinate,screenSize,smoothstep,uniform,vec2,vec3,vec4} from 'three/tsl'
import {Vector2,type PerspectiveCamera,type Scene} from 'three'

// Share one multisampled colour and depth capture between cameras.
export function lens(renderer:WebGPURenderer,scene:Scene,camera:PerspectiveCamera,panOnly=false){
 const capture=pass(scene,camera,{samples:4})
 // A seek, resize or camera change can require two draws in one RAF.
 capture.updateBeforeType=NodeUpdateType.RENDER
 const colour=capture.getTextureNode(),depth=capture.getTextureNode('depth')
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
   const visibility=float(1).toVar()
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
    visibility.assign(loss.mul(smoothstep(21,46,range).oneMinus()).oneMinus())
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
    return vec4(c,1)
   }
   // Performance and Balanced otherwise present the scene directly.
   // Bypass Cinematic contact shading and highlight compression here.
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
   const m=camera.projectionMatrix.elements
   near.value=camera.near;far.value=camera.far
   plane.value=pan?pan.x:span+.32
   scale.value=pan?.y?(.25*m[0]*pan.y*renderer.domElement.width/pan.x):Math.min(5.6,.00365*m[5]*renderer.domElement.height)
   const {width,height}=renderer.domElement
   stride.value.set(2/(width*m[0]),-2/(height*m[5]))
   origin.value.set((m[8]-1)/m[0],(m[9]+1)/m[5])
   const post=pan?(track??=build('pan')):span?(close??=build('portrait')):(ride??=build('ride'))
   post.render()
  },
  dispose(){ride?.dispose();track?.dispose();close?.dispose();capture.dispose()}
 }
}
