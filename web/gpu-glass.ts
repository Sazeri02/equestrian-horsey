// The TSL graph reads the same preorder tree as the WebGL material.
// Keep each dependent load behind its parent test. There is no sampler
// filtering on addresses, vertex coordinates or radiance payloads.
import {MeshBasicNodeMaterial,type Node} from 'three/webgpu'
import {Break,Fn,If,Loop,asin,atan,attribute,cameraPosition,float,int,ivec2,mix,normalGeometry,positionGeometry,reflect,smoothstep,step,texture,textureLoad,uv,vec2,vec3} from 'three/tsl'
import type {GlassShader} from './looking-glass'
import {rayBudget,rowWidth} from './mirror-tree'

export const glassGPU:GlassShader=(pane,{tree,dome,map,indoor,night})=>{
 const m=new MeshBasicNodeMaterial()
 const read=(id:Node)=>textureLoad(tree,ivec2(int(id).mod(rowWidth),int(id).div(rowWidth)))
 const view=cameraPosition.sub(positionGeometry)
 const d=reflect(view.negate(),normalGeometry).normalize()
 const skyUV=vec2(atan(d.z,d.x.negate()).mul(.15915494),asin(d.y.clamp(0,1)).mul(.63661977))
 const sky=indoor?vec3(.072,.083,.102):texture(dome,skyUV,1.65).rgb
 const ray=Fn(()=>{
  const bounce=mix(vec3(.107,.102,.078),sky,smoothstep(-.048,.052,d.y)).toVar()
  const inv=step(vec3(0),d).mul(2).sub(1).div(d.abs().max(vec3(.000001))).toVar()
  const best=float(260).toVar(),at=int(0).toVar()
  Loop(rayBudget,()=>{
   If(at.lessThan(0),()=>{Break()})
   const lo=read(at).toVar(),hi=read(at.add(1)).toVar()
   const a=lo.xyz.sub(positionGeometry).mul(inv).toVar(),b=hi.xyz.sub(positionGeometry).mul(inv).toVar()
   const entry=a.min(b).toVar(),leave=a.max(b).toVar()
   const start=entry.x.max(entry.y).max(entry.z).max(.032)
   const end=leave.x.min(leave.y).min(leave.z).min(best)
   const inside=end.greaterThanEqual(start).toVar()
   If(inside.and(hi.w.greaterThan(0)),()=>{
    const first=int(hi.w)
    const base=read(first).toVar(),e=read(first.add(1)).toVar(),f=read(first.add(2)).toVar()
    const h=d.cross(f.xyz).toVar(),s=positionGeometry.sub(base.xyz).toVar(),q=s.cross(e.xyz).toVar()
    const det=e.xyz.dot(h).toVar()
    const hit=vec3(s.dot(h),d.dot(q),f.xyz.dot(q)).div(det.abs().lessThan(.000001).select(1,det)).toVar()
    const valid=det.abs().greaterThan(.000001).and(hit.x.min(hit.y).greaterThanEqual(-.00001)).and(hit.x.add(hit.y).lessThanEqual(1.00001))
    If(valid.and(hit.z.greaterThan(.032)).and(hit.z.lessThan(best)),()=>{
     best.assign(hit.z)
     bounce.assign(vec3(base.w,e.w,f.w))
    })
   })
   at.assign(inside.and(hi.w.equal(0)).select(at.add(2),int(lo.w)))
  })
  return bounce
 })()
 const fresnel=view.normalize().dot(normalGeometry).clamp(0,1).oneMinus().pow(4)
 const original=texture(map,uv()).rgb.mul(attribute('color','vec3'))
 const clear=!Array.isArray(pane.material)&&pane.material.transparent
 if(clear){
  m.transparent=true;m.depthWrite=false
  m.opacityNode=fresnel.mul(.741).add(.146)
 }
 m.colorNode=mix(original,ray.mul(vec3(.82,.96,1.03)),clear?float(.786):fresnel.mul(.5).add(night?.13:.214))
 m.addEventListener('dispose',()=>map.dispose())
 pane.material=m
}
