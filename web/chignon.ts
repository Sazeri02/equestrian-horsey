import * as T from 'three'
import {V,mesh,rand,clip} from './mesh'

const {PI,cos,sin}=Math
const anchor=V(-.114,-.015,0),axes=V(.037,.034,.048)

// Project the hair envelope on the normal at the top of the stock.
// Keep the head in balance over the moving collar as the hip closes.
// Soft positive part over 14 mm so entering the influence is C1.
export function extendNeck(face:T.Group,torso:T.Group,thoracic:T.Matrix4){
 const axis=V(0,1,0).transformDirection(thoracic).applyQuaternion(torso.quaternion)
 const rim=V(.016,.514,0).applyMatrix4(thoracic).applyQuaternion(torso.quaternion).add(torso.position)
 const centre=anchor.clone().applyQuaternion(face.quaternion).add(face.position)
 const radius=axis.clone().applyQuaternion(face.quaternion.clone().invert()).multiply(axes).length()
 const deficit=radius+.003-centre.sub(rim).dot(axis)
 const distance=deficit<-.007?0:deficit>.007?deficit:(deficit+.007)**2/.028
 face.position.addScaledVector(axis,distance)
 return distance
}

// The texture follows the turn of the bun. Sample an irregular band of
// fibre colours at several widths. Carry the pattern across the seam.
function strands(hair:number,which:number,low:boolean){
 const random=rand(515+which),tint=new T.Color(hair)
 const w=low?256:1024,h=w/8,texels=new Uint8Array(w*h*4)
 const band=(n:number)=>{
  const noise=Array.from({length:n},()=>random()*2-1)
  return (t:number)=>{
   const p=t*n+2*n,a=Math.floor(p),u=p-a
   return noise[a%n]+(noise[(a+1)%n]-noise[a%n])*u*u*(3-2*u)
  }
 }
 const lock=band(23),curl=band(14),body=band(106),fibre=band(743),fine=band(516)
 const shade=new T.Color()
 for(let j=0;j<h;j++){
  const v=(j+.5)/h
  for(let i=0;i<w;i++){
   const u=(i+.5)/w
   const a=u+.007*sin(10*v+curl(u)*1.4)+.012*curl(u)
   const thread=fibre(a)+.6*fine(u+.003*sin(8*v+3*curl(u))+.005*v)
   const tone=1.22+.35*lock(u)+.35*body(a)+.61*thread+.11*random()
   shade.copy(tint).multiplyScalar(clip(tone,.27,2.6)*(.58+.49*sin(PI*v))).convertLinearToSRGB()
   const k=(j*w+i)*4
   texels[k]=255*shade.r;texels[k+1]=255*shade.g;texels[k+2]=255*shade.b;texels[k+3]=255
  }
 }
 const map=new T.DataTexture(texels,w,h)
 map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}
export function chignon(face:T.Group,hair:number,which:number,low:boolean){
 const rows=low?12:38,cols=low?32:108
 const p=[],uv=[],index=[]
 for(let j=0;j<=rows;j++){
  const v=j/rows,b=.007+(PI-.014)*v
  for(let i=0;i<=cols;i++){
   const u=i/cols,t=2*PI*u
   const a=t+3.3*v+.36*sin(PI*v)+.23*which
   const roll=.024*cos(7*t+.57*sin(4*t))+.012*sin(13*t+.9*v)+.009*cos(19*t)
   const profile=1+roll*sin(b)
   const x=cos(b)*profile+.155*Math.exp(-(((1-v)/.098)**2))
   const r=sin(b)*profile
   p.push(anchor.x+axes.x*x,anchor.y+axes.y*r*cos(a),axes.z*r*sin(a))
   uv.push(u,v)
   const k=j*(cols+1)+i
   if(i&&j)index.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const n=g.attributes.normal,v=V()
 for(let j=0;j<=rows;j++){
  const k=j*(cols+1)
  v.fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,k+cols)).normalize()
  for(const i of [k,k+cols])n.setXYZ(i,v.x,v.y,v.z)
 }
 const map=strands(hair,which,low)
 const m=new T.MeshStandardMaterial({map,roughness:.6})
 mesh(face,g,m).name='Coiled hair'
}
