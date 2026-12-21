import {HalfFloatType,NodeMaterial,QuadMesh,RenderTarget,type WebGPURenderer} from 'three/webgpu'
import {Fn,screenCoordinate,texture,uniform,vec2,vec3,vec4} from 'three/tsl'
import {Vector2} from 'three'
import {floor,roll,limit,taps} from './halation'

export const excess=Fn(([c]:[ReturnType<typeof vec3>])=>{
 const peak=c.r.max(c.g).max(c.b).toVar()
 const v=peak.sub(floor).max(0).toVar()
 return c.mul(v.mul(v.div(v.add(roll))).min(limit).div(peak.max(.00001)))
})

export function radiance(src:ReturnType<typeof texture>){
 const surface=()=>new RenderTarget(1,1,{depthBuffer:false,type:HalfFloatType})
 const a=surface(),b=surface()
 const extent=uniform(new Vector2()),last=uniform(new Vector2())
 const pre=new NodeMaterial(),horizontal=new NodeMaterial(),vertical=new NodeMaterial()
 pre.fragmentNode=Fn(()=>{
  const origin=screenCoordinate.floor().mul(4).toVar()
  const sum=vec3(0).toVar()
  for(let x=0;x<4;x++)for(let y=0;y<4;y++){
   const c=src.load(origin.add(vec2(x,y)).min(last)).rgb.clamp(0,65504).toVar()
   sum.addAssign(excess(c))
  }
  return vec4(sum.mul(.0625),1)
 })()
 const filter=(target:RenderTarget,x:number,y:number)=>Fn(()=>{
  const sum=vec3(0).toVar()
  for(const [step,weight] of taps){
   const uv=screenCoordinate.add(vec2(step*x,step*y)).div(extent)
   sum.addAssign(texture(target.texture,uv).rgb.mul(weight))
  }
  return vec4(sum,1)
 })()
 horizontal.fragmentNode=filter(a,1,0)
 vertical.fragmentNode=filter(b,0,1)
 const quad=new QuadMesh(pre)
 return {
  get:()=>texture(a.texture,screenCoordinate.div(extent.mul(4))).rgb,
  render(renderer:WebGPURenderer,width:number,height:number){
   const x=Math.ceil(width/4),y=Math.ceil(height/4),prior=renderer.getRenderTarget()
   extent.value.set(x,y);last.value.set(width-1,height-1)
   a.setSize(x,y);b.setSize(x,y)
   try{
    quad.material=pre
    renderer.setRenderTarget(a);quad.render(renderer)
    quad.material=horizontal
    renderer.setRenderTarget(b);quad.render(renderer)
    quad.material=vertical
    renderer.setRenderTarget(a);quad.render(renderer)
   }finally{renderer.setRenderTarget(prior)}
  },
  dispose(){
   pre.dispose();horizontal.dispose();vertical.dispose()
   a.dispose();b.dispose()
  }
 }
}
