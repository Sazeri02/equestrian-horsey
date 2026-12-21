import * as T from 'three'
import {clip,V} from './mesh'

// Correct the skin around the stifle as the femur rotates relative
// to the back and the hock folds up. Read both angles from the IK
// chain, so the same pose gets the same shape after a replay seek.
export function stifleReach(spine:T.Matrix4,upper:T.Matrix4,lower:T.Matrix4){
 const turn=(a:number[],b:number[])=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
 return Math.tanh(1.4*(turn(spine.elements,upper.elements)+.27*turn(upper.elements,lower.elements)))
}

// Rest-space displacements in mm, fitted to 60 schooling poses.
// Five stations along each axis and two depths, inside and outside.
const gains=[
 -12.000,-8.517,0.194,-11.918,-3.993,0.009,12.000,3.115,0.294,12.000,5.349,-5.266,
 9.823,4.711,7.305,9.052,4.955,-12.000,1.569,-1.254,1.221,3.814,-3.109,-6.532,
 0.153,-0.306,-0.042,1.184,-2.195,-1.321,-10.167,-3.598,3.099,-9.452,2.728,-5.931,
 12.000,-2.025,-6.660,3.302,2.222,-3.059,-3.356,-2.155,-2.948,-11.196,-2.479,-4.201,
 -0.296,-0.679,-0.519,-1.120,-4.847,-3.911,0.012,-0.150,-0.071,-0.076,-2.278,-1.195,
 -12.000,-8.521,-1.275,-12.000,-4.565,4.656,9.244,12.000,5.698,-8.599,12.000,-0.739,
 -1.625,5.489,-1.587,-11.762,-0.598,1.359,-0.409,-0.223,-0.782,-4.608,-3.318,-0.440,
 -0.083,-0.059,-0.028,-1.683,-1.045,-0.204,-0.036,-3.644,-2.571,-2.467,-8.826,10.342,
 12.000,12.000,-0.289,3.007,-6.216,12.000,0.485,3.357,-1.702,-8.907,-3.632,0.646,
 -0.298,0.294,-0.547,-3.142,0.915,-1.895,-0.050,0.065,-0.039,-0.911,0.813,-0.247,
 1.367,-12.000,-1.175,2.614,-12.000,3.164,-12.000,-12.000,-7.839,-10.681,-12.000,-2.228,
 -7.035,-1.397,-6.244,-9.081,-1.239,-10.727,-0.076,0.436,-0.768,1.269,2.706,-2.470,
 0.061,0.069,-0.005,0.969,0.883,0.313,
]

// Outer hamstring over the folded tibia. The samples are ordered
// from the rear of the leg forwards, low to high, then inside out.
// Millimetres per unit of the existing signed IK response.
const slide=[
 0.967,2.473,-6.116,-2.829,1.782,1.409,7.729,-9.674,-0.124,-7.531,-6.375,6.317,
 30.044,-21.823,-0.668,2.025,2.749,-15.264,21.545,-13.555,-1.011,10.392,-2.178,-13.866,
 -0.987,-14.678,-5.192,5.144,2.059,5.835,6.118,-31.540,-9.576,-4.061,5.834,0.328,
 -1.351,0.043,-16.614,-7.286,9.832,-39.705,1.687,1.609,-7.573,5.723,5.242,-21.380,
 -30.458,8.045,6.389,-11.620,11.210,8.092,1.400,-19.742,5.419,1.413,14.515,9.400,
 4.553,-0.395,-10.116,2.321,13.515,-19.707,3.022,1.317,-5.439,6.294,2.823,-13.654,
]
// Compact inside thigh in mm per unit of signed IK response.
// Four longitudinal stations, each with three heights, mirrored across Z.
const seam=[
 -0.207,-2.961,-7.0,-7.0,1.453,2.44,-0.14,0.007,0.414,
 -4.215,5.476,0.088,-6.325,-3.294,-1.703,0.049,-0.841,-1.018,
 -7.0,-7.0,7.0,0.178,2.752,-0.842,0.19,-0.064,-0.857,
 -0.903,-0.156,2.361,7.0,7.0,-7.0,0.582,0.789,-0.778,
]
// Detailed hind leg. Rest positions in metres, then local movement
// in millimetres per unit of signed fold. Mirror across the midline.
const tuck=[
 // The first twelve centres address the tighter fold as hind support
 // moves back. Each component is bounded to 1.8 mm.
 [-0.827,0.83,0.153,-1.8,-1.8,0.136],
 [-0.545,0.831,0.101,-1.56,1.8,-1.782],
 [-0.813,0.853,0.151,-0.618,0.885,1.646],
 [-0.631,0.86,0.083,-0.156,0.608,1.8],
 [-0.813,0.831,0.144,1.8,-1.8,-1.8],
 [-0.828,0.871,0.187,1.8,0.475,1.093],
 [-0.583,0.879,0.083,-0.465,0.916,1.8],
 [-0.817,0.869,0.187,-0.972,-1.8,-1.8],
 [-0.794,0.841,0.141,1.8,1.584,1.8],
 [-0.784,0.838,0.136,1.28,0.914,1.8],
 [-0.782,0.872,0.143,1.8,1.8,1.145],
 [-0.79,0.86,0.192,-1.424,0.528,-1.079],
 [-0.818,0.85,0.155,3.4,0.346,0.268],
 [-0.785,0.87,0.14,-2.108,-0.84,-3.4],
 [-0.812,0.875,0.19,1.597,-3.4,0.074],
 [-0.856,0.88,0.185,0.6,3.4,2.263],
 [-0.798,0.814,0.15,3.4,-3.25,-2.979],
 [-0.801,0.856,0.143,-2.141,2.568,-3.4],
 [-0.834,0.837,0.158,-0.034,3.4,3.4],
 [-0.542,0.825,0.105,-1.378,3.4,-0.271],
 [-0.576,0.875,0.083,-0.906,2.337,1.732],
 [-0.812,0.858,0.151,3.4,-3.4,-3.4],
 [-0.791,0.88,0.141,-2.043,-3.4,-3.4],
]
// Under the forward edge of the thigh, the skin meets the flank
// as the hind hoof travels back. Keep this local to the two detailed
// meshes. These samples use the same units and falloff as tuck.
const flank=[
 [-0.419,0.826,0.118,3.5,-3.5,-3.5],
 [-0.405,0.822,0.133,2.892,-1.5,1.605],
 [-0.43,0.83,0.148,3.1,-3.5,-3.5],
 [-0.408,0.848,0.12,-3.5,2.545,3.5],
 [-0.439,0.842,0.105,2.207,-3.5,-3.5],
]
// The skin over the back of the thigh travels with the hock.
// Millimetres per unit of signed fold at two longitudinal stations,
// each with four heights and two depths. Fit the coarse mesh separately.
const broadSweep=[
 9.73,1.015,2.286,2.018,4.702,0.25,11.098,-8.742,-1.361,0.753,2.284,-1.457,
 -0.257,-3.759,-0.546,-4.705,6.719,0.361,3.026,-4.031,1.214,4.388,-2.124,-1.446,
 8.656,12.3,-3.694,-1.531,10.543,2.268,12.3,-4.04,2.256,1.667,3.39,0.254,
 1.38,-6.713,-1.066,-6.932,5.367,2.726,-0.596,-2.172,-0.423,-2.545,1.887,-0.415,
]
const compactSweep=[
 6.48,0.828,-0.777,3.371,1.221,-2.103,6.48,-6.48,-0.65,4.12,-4.047,-2.152,
 0.462,-6.48,-4.321,-2.361,-1.112,-3.593,0.931,-2.955,-0.826,1.085,-0.164,-1.037,
 6.48,6.48,-3.173,5.825,6.48,-3.278,6.48,-5.857,1.82,6.48,2.859,3.782,
 1.131,-6.48,-0.977,-4.208,1.121,4.441,-1.219,-2.067,-0.383,-2.367,2.679,0.675,
]
// The gaskin lengthens along the back of the folded stifle. Distribute
// the shear between the upper tibia and the thigh, clear of the hock.
// Four longitudinal samples, four heights and two depths, in mm.
const gaskin=[
 -1.686,-0.695,-0.167,-1.763,-0.481,-0.075,-1.914,0.37,-0.248,-1.592,0.526,0.28,
 0.743,-0.267,-0.351,0.38,-0.678,0.5,-0.152,-0.655,-0.476,-1.094,-1.1,-0.188,
 -1.751,-0.324,-0.019,-1.72,-0.087,-0.12,-1.718,0.531,0.152,-0.994,0.63,-0.096,
 1.523,0.117,0.151,1.004,-0.033,-0.019,1.006,-0.185,0.04,-0.146,-0.377,-0.285,
 -1.956,-0.617,-0.344,-1.869,-0.686,0.597,-2.0,-0.487,-0.285,-2.0,-0.474,0.525,
 -0.847,0.169,0.137,-1.156,-0.05,0.101,0.379,0.103,0.395,-0.819,-0.333,-0.162,
 -0.462,-0.418,-0.128,-0.316,-0.478,0.253,-2.0,-1.263,-0.147,-2.0,-1.377,0.392,
 -2.0,-0.038,0.652,-2.0,-0.049,0.033,-2.0,0.684,1.354,-2.0,0.566,-0.402,
]
const ease=(u:number)=>{const t=clip(u);return t*t*(3-2*t)}
function profile(x:number,y:number,z:number,v:T.Vector3,low:boolean){
 const a=Math.abs(z)
 const mask=ease((x+1.01)/.13)*ease((-.216-x)/.12)*ease((y-.65)/.117)*ease((1.37-y)/.18)*ease((a-.03)/.065)
 let dx=0,dy=0,dz=0,k=0
 const inside=Math.exp(-(((a-.11)/.117)**2))
 const outside=Math.exp(-(((a-.24)/.117)**2))
 for(let i=0;i<5;i++){
  const gate=mask*Math.exp(-(((x+.89-i*.14)/.127)**2))
  for(let j=0;j<5;j++){
   const w=gate*Math.exp(-(((y-.738-j*.128)/.117)**2))
   dx+=w*(inside*gains[k]+outside*gains[k+3])
   dy+=w*(inside*gains[k+1]+outside*gains[k+4])
   dz+=w*(inside*gains[k+2]+outside*gains[k+5])
   k+=6
  }
 }
 // Follow the rotation of the upper leg with the outer
 // hamstrings. Fade before the channel between the legs
 // to avoid compressing the inside during a deep tuck.
 const lip=ease((x+1.05)/.089)*ease((-.672-x)/.151)*ease((a-.137)/.123)
 const round=lip*Math.exp(-(((y-.96)/.135)**2+((x+.934)/.147)**2))
 const slope=lip*Math.exp(-(((y-1.075)/.112)**2+((x+.947)/.104)**2))
 const weight=.75
 dx+=weight*(28*round+9*slope)
 dy+=weight*11*round
 dz-=weight*(6*round+4*slope)
 // Lift the point under the rump during tuck. Stop before the
 // inside of the leg, the tail root and the hock. The coarser
 // topology needs a wider untouched strip along the inner seam.
 const patch=ease((x+1.05)/.081)*ease((-.664-x)/.1)*ease((y-.816)/.102)*ease((1.22-y)/.137)*(low?ease((a-.17)/.074):ease((a-.12)/.082))
 if(patch){
  const near=Math.exp(-(((a-.183)/.113)**2)),far=Math.exp(-(((a-.279)/.113)**2))
  k=0
  for(let i=0;i<3;i++){
   const row=patch*Math.exp(-(((x+.96-.11*i)/.095)**2))
   for(let j=0;j<4;j++){
    const w=row*Math.exp(-(((y-.823-.102*j)/.093)**2))
    dx+=w*(near*slide[k]+far*slide[k+3])
    dy+=w*(near*slide[k+1]+far*slide[k+4])
    dz+=w*(near*slide[k+2]+far*slide[k+5])
    k+=6
   }
  }
 }
 if(low){
  const blend=ease((x+1)/.14)*ease((-.435-x)/.12)*ease((y-.803)/.044)*ease((1.11-y)/.13)
   *ease((a-.03)/.078)*ease((.264-a)/.086)
  if(blend){
   k=0
   for(const cx of [-.842,-.743,-.644,-.545])for(const cy of [.836,.921,1.015]){
    const f=blend*Math.exp(-(((x-cx)/.085)**2+((y-cy)/.066)**2))
    dx+=f*seam[k++];dy+=f*seam[k++];dz+=f*seam[k++]
   }
  }
 }else if(x>-1&&x<-.43&&y>.81&&y<1.04&&a<.27){
  const weight=ease((x+1)/.08)*ease((-.43-x)/.08)*ease((y-.81)/.025)*ease((1.04-y)/.09)
   *ease((a-.03)/.046)*ease((.27-a)/.044)
  for(const [cx,cy,cz,u,v,w] of tuck){
   const f=weight*Math.exp(-(((x-cx)/.026)**2+((y-cy)/.026)**2+((a-cz)/.026)**2))
   dx+=f*u;dy+=f*v;dz+=f*w
  }
 }
 if(!low&&x>-.506&&x<-.306&&y>.785&&y<.926&&a>.035&&a<.223){
  const weight=ease((x+.506)/.054)*ease((-.306-x)/.066)*ease((y-.785)/.029)*ease((.926-y)/.054)
   *ease((a-.035)/.052)*ease((.223-a)/.051)
  for(const [cx,cy,cz,u,v,w] of flank){
   const f=weight*Math.exp(-(((x-cx)/.026)**2+((y-cy)/.026)**2+((a-cz)/.026)**2))
   dx+=f*u;dy+=f*v;dz+=f*w
  }
 }
 if(x<-.823&&y>.825&&y<1.239&&a>.06&&a<.343){
  const sweep=low?compactSweep:broadSweep
  const lip=ease((x+1.05)/.039)*ease((-.823-x)/.093)*ease((y-.825)/.104)*ease((1.239-y)/.116)
   *ease((a-.06)/.073)*ease((.343-a)/.076)
  const near=Math.exp(-(((a-.139)/.114)**2)),far=Math.exp(-(((a-.237)/.114)**2))
  k=0
  for(const cx of [-1.01,-.915]){
   const row=lip*Math.exp(-(((x-cx)/.096)**2))
   for(const cy of [.883,.966,1.067,1.16]){
    const f=row*Math.exp(-(((y-cy)/.105)**2))
    dx+=f*(near*sweep[k]+far*sweep[k+3])
    dy+=f*(near*sweep[k+1]+far*sweep[k+4])
    dz+=f*(near*sweep[k+2]+far*sweep[k+5])
    k+=6
   }
  }
 }
 if(x>-.977&&x<-.402&&y>.631&&y<.88){
  const gate=ease((x+.977)/.116)*ease((-.402-x)/.113)*ease((y-.631)/.056)*ease((.88-y)/.063)*ease((a-.027)/.058)
  const inLeg=Math.exp(-(((a-.108)/.087)**2)),outLeg=Math.exp(-(((a-.197)/.087)**2))
  k=0
  for(const cx of [-.825,-.76,-.661,-.564]){
   const row=gate*Math.exp(-(((x-cx)/.081)**2))
   for(const cy of [.68,.735,.785,.835]){
    const w=row*Math.exp(-(((y-cy)/.059)**2))
    dx+=w*(inLeg*gaskin[k]+outLeg*gaskin[k+3])
    dy+=w*(inLeg*gaskin[k+1]+outLeg*gaskin[k+4])
    dz+=w*(inLeg*gaskin[k+2]+outLeg*gaskin[k+5])
    k+=6
   }
  }
 }
 return v.set(dx,dy,Math.sign(z)*dz).multiplyScalar(.001)
}

// Skin and guard hair sample the same smooth field. No changes to
// skeleton matrices, the leg below the hock or the shoe.
export function stifle(mesh:T.SkinnedMesh,low=false){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const pos=g.morphAttributes.position??=[],norm=g.morphAttributes.normal??=[]
 const offset=pos.length
 const left=[new T.BufferAttribute(new Float32Array(3*p.count),3),new T.BufferAttribute(new Float32Array(3*p.count),3)]
 const right=left.map(a=>a.clone())
 const normal=V(),d=V(),dn=V(),e=.0005
 const h=(a:number,b:number,c:number)=>normal.dot(profile(a,b,c,d,low))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=-1.05||x>=-.216||y<=.631||y>=1.37||Math.abs(z)<=.03)continue
  const [positions,normals]=z<0?left:right
  profile(x,y,z,d,low).toArray(positions.array,3*i)
  normal.fromBufferAttribute(n,i).normalize()
  dn.set(h(x-e,y,z)-h(x+e,y,z),h(x,y-e,z)-h(x,y+e,z),h(x,y,z-e)-h(x,y,z+e))
  dn.multiplyScalar(.5/e).projectOnPlane(normal).toArray(normals.array,3*i)
 }
 pos.push(left[0],right[0])
 norm.push(left[1],right[1])
 mesh.updateMorphTargets()
 return (side:number,value:number)=>{mesh.morphTargetInfluences![offset+(side>0?1:0)]=value}
}
