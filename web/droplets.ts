import * as T from 'three'
import {clip,rand} from './mesh'

// A hoof pushes out a low crown of water, then throws a thinner fan
// backwards. Use the same flight time on replay and during live contact.
export function droplets(low:boolean,brightness=1){
 const geo=new T.IcosahedronGeometry(1,0),pos=geo.getAttribute('position'),rgba=[]
 for(let i=0;i<pos.count;i++){
  const up=.5+.5*pos.getY(i)
  rgba.push(.55+.45*up,.83+.17*up,1,.18+.8*up*up)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true})
 const mesh=new T.InstancedMesh(geo,mat,low?256:512)
 mesh.name='Water spray'
 mesh.renderOrder=4
 mesh.frustumCulled=false
 mesh.count=0
 mesh.visible=false
 type Drop={x:number,y:number,z:number,t:number,dx:number,dy:number,dz:number,size:number,shine:number}
 const drops:Drop[]=[]
 const tint=new T.Color(),m=new T.Matrix4(),s=new T.Vector3(),q=new T.Quaternion()
 const up=new T.Vector3(0,1,0),axis=new T.Vector3(),p=new T.Vector3()
 function strike(x:number,y:number,z:number,dir:number,tick:number,limb:number,speed:number,edge=false){
  const r=rand(Math.imul(tick*13+limb+1,2654435761))
  const force=(.36+.64*clip(speed/7))*(edge?.61:1)
  const count=Math.round((low?64:115)*force)
  const u=Math.sin(dir),v=-Math.cos(dir)
  if(drops.length+count>mesh.instanceMatrix.count)drops.splice(0,drops.length+count-mesh.instanceMatrix.count)
  for(let i=0;i<count;i++){
   const a=2*Math.PI*(i+r())/count,dx=Math.cos(a),dz=Math.sin(a)
   const fan=r()<.38
   const radial=force*(.36+r()*(fan?.95:1.85)),drag=force*(fan?.58+r()*1.35:.31)
   drops.push({x:x+.064*dx,y,z:z+.064*dz,t:tick+2*r(),
    dx:dx*radial-u*drag,dy:force*(.6+r()*(fan?2.96:1.12)),dz:dz*radial-v*drag,
    size:(.004+.012*r()**2)*(low?1.23:1),shine:.62+1.07*r()})
  }
 }
 function draw(tick:number){
  let n=0
  for(const d of drops){
   const t=(tick-d.t)/120
   if(t<=0||t>=d.dy/4.905)continue
   const h=t*(d.dy-4.905*t),vy=d.dy-9.81*t
   const radius=d.size*clip(h/.028)
   // Align the short exposure streak with the instantaneous velocity.
   axis.set(d.dx,vy,d.dz)
   s.set(radius,radius+.004*axis.length()*clip(h/.028),radius)
   q.setFromUnitVectors(up,axis.normalize())
   p.set(d.x+d.dx*t,d.y+h,d.z+d.dz*t)
   mesh.setMatrixAt(n,m.compose(p,q,s))
   mesh.setColorAt(n++,tint.setScalar(d.shine*brightness))
  }
  mesh.visible=n>0
  mesh.count=n
  if(n){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true}
 }
 function clear(){drops.length=0;mesh.count=0;mesh.visible=false}
 return {mesh,strike,draw,clear}
}
