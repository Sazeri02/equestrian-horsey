import * as T from 'three'
import {V,clip,mesh,material,group,loft,bake,curve} from './mesh'

export function ramp(t:number,a:number,b:number){
 const u=clip((t-a)/(b-a))
 return u*u*(3-2*u)
}
// A finished test has no future simulation samples. The live closing bow
// runs after the result is saved. Seeking to a final mark shows its held pose.
export function saluteAt(tick:number,accepted:number,finished=false){
 if(accepted<0||tick<accepted)return 0
 if(finished&&tick===accepted)return 1
 const elapsed=tick-accepted
 return ramp(elapsed,0,77)*(1-ramp(elapsed,114,192))
}

// X follows the wrist toward the knuckles, Y points up the stack of
// fingers and the back of the glove faces outward along signed Z.
export function ridingGlove(hand:T.Group,side:number,low:boolean,dress:boolean){
 const tint=dress?0xeee9df:0x302526
 const leather=material(tint,.53)
 const palm=group(hand)
 const base=loft(palm,leather,[
  [-.067,.021,.012,0,0],[-.056,.033,.024,0,0],[-.05,.036,.026,0,0],
  [-.044,.034,.025,0,0],[-.028,.036,.024,0,0],[-.009,.041,.023,0,.002*side],
  [.011,.042,.021,0,.005*side],[.023,.038,.018,-.002,.008*side],[.032,.027,.01,-.004,.01*side],
  [.036,.004,.003,0,.01*side]
 ],low?9:16)
 base.rotation.z=-Math.PI/2
 const piping=dress?0xc4bca9:0x4e3b35
 if(!low){
  for(const y of [-.016,0,.016]){
   curve(palm,piping,[[-.035,y*.61,.023*side],[-.012,y*.85,.024*side],[.012,y,.025*side],[.022,y*1.12,.022*side]],.00088,8,4)
  }
  curve(palm,piping,[[-.043,-.031,.011*side],[-.045,-.019,.022*side],[-.045,.004,.0255*side],[-.045,.018,.023*side],[-.043,.03,.013*side]],.0017,12,5)
 }
 bake(palm,true)
 const geo=new T.BufferGeometry(),sides=low?6:9
 const tri:number[]=[],colors:number[]=[],dye=new T.Color(tint)
 // Store three bone lengths per digit and round the fingertips with a cap.
 const profile=[[0,1],[.58,.97],[.88,.949],[1,1.03],[1.19,.964],[1.86,.882],[2,.914],[2.24,.854],[2.76,.77],[2.94,.55],[3,.015]]
 const count=profile.length
 const pos=new T.BufferAttribute(new Float32Array(5*count*sides*3),3).setUsage(T.DynamicDrawUsage)
 for(let f=0;f<5;f++)for(let r=0;r<count;r++)for(let j=0;j<sides;j++){
  const a=(f*count+r)*sides+j,b=(f*count+r)*sides+(j+1)%sides
  if(r)tri.push(a-sides,b,a,b,a-sides,b-sides)
  const k=(r===2||r===5?.79:r===3||r===6?1.07:1)*(j===0?.84:1)
  colors.push(dye.r*k,dye.g*k,dye.b*k)
 }
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(tri)
 const fingers=mesh(hand,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.55}))
 fingers.name=side===1?'Right glove':'Left glove'
 fingers.frustumCulled=false
 const chains=Array.from({length:5},()=>[V(),V(),V(),V()])
 const lengths=[[.034,.022,.019],[.036,.024,.02],[.033,.023,.018],[.027,.018,.016],[.028,.024,.019]]
 const radii=[.0106,.0107,.0103,.009,.0129]
 const tangents=[V(),V(),V()],axis=V(),dir=V(),u=V(),v=V(),p=V()
 const ring=Array.from({length:sides},(_,j)=>[Math.cos(j*Math.PI*2/sides),Math.sin(j*Math.PI*2/sides)])
 function pose(pressure:number,open:number){
  let slot=0
  for(let f=0;f<5;f++){
   const q=chains[f],thumb=f===4,flex=clip(pressure+.018*f)
   if(thumb)q[0].set(-.023,.014,-.009*side)
   else q[0].set(.017-(f===3?.008:0),.030-f*.020,.014*side)
   for(let j=0;j<3;j++){
    const a=thumb?[-.29,-.065,.73][j]:[.37+.24*flex,1.64+.43*flex,2.94+.47*flex][j]
    const angle=a*(1-open)+open*(thumb?-.56+j*.15:.044+j*.089)
    const rise=thumb?(.63-.29*j)*(1-.41*open):(.013+(1.4-f)*(.019+.041*open))
    tangents[j].set(Math.cos(angle),rise,-side*Math.sin(angle)).normalize()
    if(thumb)tangents[j].z*=-1
    q[j+1].copy(q[j]).addScaledVector(tangents[j],lengths[f][j])
   }
   axis.set(0,1,0)
   for(const [s,r] of profile){
    const k=Math.min(2,Math.floor(s)),a=s-k
    p.lerpVectors(q[k],q[k+1],a)
    dir.copy(tangents[k])
    if(k>0&&a<.36)dir.lerp(tangents[k-1],.5*(1-a/.36))
    if(k<2&&a>.64)dir.lerp(tangents[k+1],.5*(a-.64)/.36)
    dir.normalize()
    v.crossVectors(dir,axis).normalize();u.crossVectors(v,dir)
    for(const [x,y] of ring){
     const R=r*radii[f],dx=R*x,dy=R*y
     pos.setXYZ(slot++,p.x+u.x*dx+v.x*dy,p.y+u.y*dx+v.y*dy,p.z+u.z*dx+v.z*dy)
    }
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return {pose,chains,lengths,fingers}
}
