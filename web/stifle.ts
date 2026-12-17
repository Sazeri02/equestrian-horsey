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
 -0.891,0.853,-5.054,-3.479,-1.027,-0.373,8.138,-5.397,-1.878,-6.256,-9.985,1.750,
 22.191,-12.305,-0.634,5.348,-5.165,-13.302,11.965,-7.851,-1.082,9.765,-5.142,-9.564,
 1.823,-9.662,-2.045,-0.808,-4.571,1.567,7.752,-13.690,-4.767,-4.444,-7.678,-1.913,
 0.268,-0.508,-9.194,-6.130,4.412,-23.373,1.079,0.542,-5.188,2.172,2.447,-14.946,
 -14.209,-0.090,5.709,-6.417,1.468,4.743,-1.736,-6.269,6.860,0.351,3.963,4.394,
 2.421,0.750,-4.161,4.213,7.134,-12.386,1.237,0.297,-2.835,3.307,0.367,-7.972,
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
  if(x<=-1.05||x>=-.216||y<=.65||y>=1.37||Math.abs(z)<=.03)continue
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
