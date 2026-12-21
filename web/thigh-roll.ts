// Roll the back of the thigh over the flexed gaskin. The joint
// angles drive the corrective shape independently for each hind leg.
import * as T from 'three'
import {V,clip} from './mesh'

function ease(x:number){
 const u=clip(x)
 return u*u*(3-2*u)
}
export function closure(spine:T.Matrix4,femur:T.Matrix4,tibia:T.Matrix4){
 const a=spine.elements
 const angle=(b:number[])=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
 return 1.37*ease((.52*angle(femur.elements)-angle(tibia.elements)-.24)/1.25)
}

// Millimetres of displacement in bind space, sampled over a 5 x 7 x 3
// grid. The fit penalises edge distortion, gradients between adjacent
// vertices and interpenetration along the normal to the lower leg.
const relief=[
 15.377,1.714,17.074,30.632,-5.616,-1.589,19.959,-2.568,-11.766,
 -2.841,11.870,11.598,-2.173,8.451,-7.928,4.002,13.574,-11.045,
 33.720,1.416,50.665,24.026,-28.632,7.999,45.755,-11.482,-1.400,
 -35.643,90.401,-64.083,-3.217,14.505,-1.845,6.137,2.427,4.351,
 51.177,4.489,13.073,-6.271,24.513,1.998,-2.699,10.426,-7.786,
 -9.150,1.661,-11.103,56.990,79.146,12.778,64.278,20.307,-18.398,
 5.322,4.730,-2.666,19.204,3.859,-11.698,-18.238,-25.770,4.436,
 -0.957,-2.528,3.827,-5.371,-3.139,-2.582,-0.350,1.498,10.282,
 12.676,11.295,14.421,37.442,-59.186,5.243,-0.256,23.035,-14.775,
 7.939,32.320,3.749,-54.815,64.528,-17.364,-12.489,78.480,11.228,
 -22.821,-46.239,15.749,35.776,34.646,5.532,11.866,9.958,-24.540,
 34.764,51.222,25.895,-47.338,-11.336,9.502,-13.475,42.495,8.491,
 17.686,26.473,-16.514,15.368,-35.664,-9.121,11.159,-16.338,-37.856,
 -16.425,-10.150,-10.686,-28.539,25.444,28.966,-4.368,26.325,30.317,
 7.438,0.854,-20.404,3.021,25.857,-6.869,-1.489,-7.553,24.239,
 -28.372,23.242,5.099,30.721,-69.740,-2.549,-11.754,24.597,-2.755,
 -2.305,42.130,2.300,33.577,-69.928,8.318,2.515,10.037,-5.607,
 12.969,-14.537,12.158,-17.000,60.052,-1.106,-13.009,-55.962,13.953,
 19.963,-18.580,-8.076,-12.041,-28.180,21.305,23.791,15.199,-3.875,
 20.338,68.330,-11.309,7.070,-9.942,8.757,14.305,26.327,-39.201,
 -10.823,15.202,-8.995,-2.410,-8.041,23.024,7.702,-8.593,-1.254,
 15.569,-14.174,2.160,2.673,15.106,9.077,20.263,-13.606,-4.934,
 5.954,-3.246,-18.153,-20.680,3.442,5.759,1.408,-5.959,14.501,
 -5.930,15.134,-0.105,-3.683,-46.048,0.869,-3.412,50.489,-7.166,
 -4.435,41.453,0.803,12.379,-9.413,-2.054,22.320,4.238,-16.916,
 -14.167,8.602,-15.002,18.415,-0.769,18.430,-12.503,-5.770,-8.598,
 -3.033,10.886,-0.890,-8.707,-5.021,13.146,-4.017,-3.125,-10.407,
 -1.156,2.807,-1.050,-0.249,-6.588,4.915,-7.209,11.398,5.516,
 1.884,9.410,5.924,-6.514,0.475,-6.498,2.501,5.786,-5.414,
 4.834,-24.396,-3.834,0.578,40.483,14.800,11.124,-28.629,3.205,
 -3.022,-11.550,-17.269,-9.831,1.748,25.521,0.718,-18.851,9.360,
 6.982,-6.378,-2.487,-1.445,-7.960,-8.415,-3.284,-1.841,20.451,
 8.409,-5.373,14.849,12.896,4.507,-18.384,6.282,0.670,18.666,
 0.106,1.872,2.520,-6.187,6.252,0.022,1.800,16.438,15.052,
 0.124,-0.233,0.071,2.826,-3.815,0.442,15.825,14.360,14.940,
]

const levels=[.095,.168,.241],columns=[-.966,-.884,-.802,-.720,-.638],rows=[.707,.781,.855,.929,1.003,1.077,1.151]
function shape(x:number,y:number,z:number,d:T.Vector3){
 const a=Math.abs(z)
 const m=ease((x+1.094)/.092)*ease((-.495-x)/.119)*ease((y-.622)/.09)*ease((1.305-y)/.113)*ease((a-.029)/.058)
 let dx=0,dy=0,dz=0,j=0
 const inner=Math.exp(-(((a-levels[0])/.085)**2))
 const middle=Math.exp(-(((a-levels[1])/.085)**2))
 const outer=Math.exp(-(((a-levels[2])/.085)**2))
 for(const cx of columns){
  const factor=m*Math.exp(-(((x-cx)/.097)**2))
  for(const cy of rows){
   const w=factor*Math.exp(-(((y-cy)/.079)**2))
   dx+=w*(inner*relief[j]+middle*relief[j+3]+outer*relief[j+6])
   dy+=w*(inner*relief[j+1]+middle*relief[j+4]+outer*relief[j+7])
   dz+=w*(inner*relief[j+2]+middle*relief[j+5]+outer*relief[j+8])
   j+=9
  }
 }
 return d.set(dx,dy,dz*Math.sign(z)).multiplyScalar(.001)
}

export function roll(mesh:T.SkinnedMesh){
 return pairedShape(mesh,'thigh roll',shape,(x,y,z)=>x>-1.094&&x<-.495&&y>.622&&y<1.305&&Math.abs(z)>.029)
}

// Use the cofactor of the displacement gradient for the skin normals.
// Sample the same smooth field on each guard hair.
export function pairedShape(mesh:T.SkinnedMesh,label:string,shape:(x:number,y:number,z:number,d:T.Vector3)=>T.Vector3,
 active:(x:number,y:number,z:number)=>boolean,
 soften?:(x:number,y:number,z:number,normal:T.Vector3)=>void){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal
 const pos=g.morphAttributes.position!,norm=g.morphAttributes.normal!,offset=pos.length
 for(let i=0;i<2;i++){
  const shape=new T.BufferAttribute(new Float32Array(p.count*3),3)
  shape.name=(i?'Right ':'Left ')+label
  pos.push(shape)
  norm.push(new T.BufferAttribute(new Float32Array(p.count*3),3))
 }
 const h=.0004,b=V(),dx=V(),dy=V(),dz=V(),normal=V(),q=V()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(!active(x,y,z))continue
  const j=offset+Number(z>0)
  shape(x,y,z,b).toArray(pos[j].array,3*i)
  shape(x+h,y,z,dx).sub(shape(x-h,y,z,b)).multiplyScalar(.5/h);dx.x++
  shape(x,y+h,z,dy).sub(shape(x,y-h,z,b)).multiplyScalar(.5/h);dy.y++
  shape(x,y,z+h,dz).sub(shape(x,y,z-h,b)).multiplyScalar(.5/h);dz.z++
  normal.fromBufferAttribute(n,i).normalize()
  q.crossVectors(dy,dz).multiplyScalar(normal.x)
  q.addScaledVector(b.crossVectors(dz,dx),normal.y)
  q.addScaledVector(b.crossVectors(dx,dy),normal.z)
  q.normalize()
  if(soften){
   b.fromBufferAttribute(p,i).add(dx.fromBufferAttribute(pos[j],i))
   soften(b.x,b.y,b.z,q)
   // Keep the interpolated normal clear of zero as the moving
   // sheet takes over from the sharply folded surface beneath it.
   const cosine=q.dot(normal)
   if(cosine<.16){
    q.addScaledVector(normal,-cosine)
    if(q.lengthSq()<.000001)q.copy(normal)
    else q.setLength(.9871).addScaledVector(normal,.16).normalize()
   }
  }
  q.sub(normal).toArray(norm[j].array,3*i)
 }
 mesh.updateMorphTargets()
 return (side:number,value:number)=>{mesh.morphTargetInfluences![offset+Number(side>0)]=value}
}
