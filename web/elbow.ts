import * as T from 'three'
import {clip,V} from './mesh'

// Thorax-relative protraction and elbow angle together describe the
// stretch below the upper arm better than shoulder travel on its own.
// Use the actual IK solve so both leads, terrain and rewinds agree.
export function armReach(spine:T.Matrix4,upper:T.Matrix4,lower:T.Matrix4){
 const turn=(a:number[],b:number[])=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
 return Math.tanh(1.32*(turn(spine.elements,upper.elements)+.38*turn(upper.elements,lower.elements)))
}

// Rest-space displacement vectors in millimetres. One mirrored field
// fitted to 60 schooling poses. X stations 36, 48, 60 and 72 cm, with
// four heights at each and inside/outside samples at each height.
const gains=[
 5.665,1.018,2.685,0.387,6.244,-9.955,10.885,-14.0,11.498,-1.141,-10.889,0.771,
 0.784,-9.559,5.316,1.267,-10.513,2.854,-0.315,-0.312,0.058,-3.86,-2.506,-1.789,
 -14.0,-6.92,4.141,0.472,-2.091,-14.0,-6.499,-14.0,-12.799,-8.931,-12.023,-2.812,
 0.572,-12.731,3.491,-9.995,-8.256,5.234,-0.675,-0.32,0.302,-8.462,-2.037,0.567,
 -5.955,4.72,5.516,4.694,-1.62,-8.519,-1.41,-0.748,2.387,-8.788,-0.558,5.286,
 3.291,-0.832,4.31,-8.767,-0.873,9.079,-0.144,0.035,0.874,-3.849,0.315,3.635,
 0.843,-1.377,-1.853,3.338,-1.493,-3.228,-7.921,0.151,-4.532,-2.401,1.246,1.397,
 -2.651,-4.029,5.146,0.776,-2.661,8.733,-0.503,-0.277,2.021,0.569,0.725,4.23,
]

const ease=(u:number)=>{const t=clip(u);return t*t*(3-2*t)}
function profile(x:number,y:number,z:number,v:T.Vector3){
 const a=Math.abs(z)
 const mask=ease((x-.225)/.129)*ease((.782-x)/.132)*ease((y-.71)/.14)*ease((1.19-y)/.113)*ease((a-.03)/.072)
 let dx=0,dy=0,dz=0,k=0
 const inside=Math.exp(-(((a-.105)/.115)**2))
 const outside=Math.exp(-(((a-.236)/.115)**2))
 for(let i=0;i<4;i++){
  const gate=mask*Math.exp(-(((x-.36-i*.12)/.103)**2))
  for(let j=0;j<4;j++){
   const w=gate*Math.exp(-(((y-.805-j*.112)/.096)**2))
   dx+=w*(inside*gains[k]+outside*gains[k+3])
   dy+=w*(inside*gains[k+1]+outside*gains[k+4])
   dz+=w*(inside*gains[k+2]+outside*gains[k+5])
   k+=6
  }
 }
 return v.set(dx,dy,Math.sign(z)*dz).multiplyScalar(.001)
}

// Skin and guard hair sample the same smooth field. No changes to
// skeleton matrices, the supported leg below the knee or the shoe.
export function elbow(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const pos=g.morphAttributes.position??=[],norm=g.morphAttributes.normal??=[]
 const offset=pos.length
 const left=[new T.BufferAttribute(new Float32Array(3*p.count),3),new T.BufferAttribute(new Float32Array(3*p.count),3)]
 const right=left.map(a=>a.clone())
 const normal=V(),d=V(),dn=V(),e=.0005
 const h=(a:number,b:number,c:number)=>normal.dot(profile(a,b,c,d))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=.225||x>=.782||y<=.71||y>=1.19||Math.abs(z)<=.03)continue
  const [positions,normals]=z<0?left:right
  profile(x,y,z,d).toArray(positions.array,3*i)
  normal.fromBufferAttribute(n,i).normalize()
  dn.set(h(x-e,y,z)-h(x+e,y,z),h(x,y-e,z)-h(x,y+e,z),h(x,y,z-e)-h(x,y,z+e))
  dn.multiplyScalar(.5/e).projectOnPlane(normal).toArray(normals.array,3*i)
 }
 pos.push(left[0],right[0])
 norm.push(left[1],right[1])
 mesh.updateMorphTargets()
 return (side:number,value:number)=>{mesh.morphTargetInfluences![offset+(side>0?1:0)]=value}
}
