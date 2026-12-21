import {complexionBase} from './dermis'
import {jawTransition} from './mandible'
import * as T from 'three'
import {V,mesh} from './mesh'

// The lower neck sits inside the stock. The nape follows the skull
// behind the ear, with a shallow throat below the jaw. Use a constant
// ring index so changing the rider's gaze never twists the surface.
export function throat(rider:T.Group,which:number,low:boolean){
 const sides=low?22:72,rings=low?10:36
 const g=new T.BufferGeometry(),indices:number[]=[]
 const positions=new T.BufferAttribute(new Float32Array((rings+1)*sides*3),3)
 const colors=new T.BufferAttribute(new Float32Array(positions.array.length),3)
 const lower: T.Vector3[]=[],upper: T.Vector3[]=[],angles:number[]=[]
 const complexion=new T.Color(complexionBase[which])
 for(let j=0;j<=rings;j++){
  const v=j/rings
  for(let i=0;i<sides;i++){
   const a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a)
   // Paired sternocleidomastoid muscles run from behind the jaw to
   // the front of the collar. The hollow beside them catches shade.
   const axis=1.04+v*.94
   const angle=Math.acos(c)
   const tendon=Math.exp(-(((angle-axis)/.218)**2))
   const hollow=Math.exp(-(((angle-axis+.29)/.21)**2))
   const h=1+Math.sin(v*Math.PI)*(-.12+.069*tendon-.031*hollow)
   lower.push(V(.013+.068*c*h,.47,.067*s*h))
   upper.push(V(-.026+.054*c*h,-.024-.014*c,.051*s*h))
   angles.push(c)
   const k=j*sides+i,l=j*sides+(i+1)%sides
   if(j)indices.push(k-sides,k,l,l,l-sides,k-sides)
   // Separate the soft shade of the jaw from occlusion by the collar.
   // A bright latitude around the whole neck read as a ridge in profile.
   const throat=.5+.5*c
   const jaw=Math.exp(-(((v-.7)/.335)**2))
   const shade=.19*Math.exp(-(((v-.18)/.129)**2))
   const tone=(.917-(.142+.171*throat)*jaw-shade)*(1+.037*tendon-.079*hollow-.083*throat)
   colors.setXYZ(k,complexion.r*tone,complexion.g*tone*.96,complexion.b*tone*.93)
  }
 }
 g.setIndex(indices)
 g.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',colors)
 const neck=mesh(rider,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.61}))
 neck.frustumCulled=false;neck.name='Rider neck';neck.userData.sides=sides
 // Neck vertices are in rider space. Both renderers use this
 // rigid transform for the moving helmet shadow below the jaw.
 const toHead=new T.Matrix4()
 neck.userData.toHead=toHead
 const shade=jawTransition(which,g)
 const a=V(),b=V(),lean=V(),axis=V(0,1,0)
 return (face:T.Group,torso:T.Group,thoracic:T.Matrix4)=>{
  lean.copy(axis).applyQuaternion(torso.quaternion).sub(axis)
  for(let k=0;k<positions.count;k++){
   const t=Math.floor(k/sides)/rings
   a.copy(lower[k]).applyMatrix4(thoracic).applyQuaternion(torso.quaternion).add(torso.position)
   b.copy(upper[k]).applyQuaternion(face.quaternion).add(face.position)
   a.lerp(b,t).addScaledVector(lean,.039*t*(1-t))
   a.x+=.004*angles[k]*Math.sin(Math.PI*t)
   positions.setXYZ(k,a.x,a.y,a.z)
  }
  positions.needsUpdate=true
  g.computeVertexNormals()
  toHead.makeRotationFromQuaternion(face.quaternion).setPosition(face.position).invert()
  shade(face)
 }
}
