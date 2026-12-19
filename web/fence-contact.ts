import * as T from 'three'
import {fenceFeet} from './fence-depth'

// Diffuse occlusion right at the foot. The live and distant key shadows
// already project the poles and wings along the sun, including under the
// pavilion. Keep this short, directionless contact on shaded ground too.
export function fenceContact(scene:T.Scene,data:Uint8ClampedArray,w:number,h:number){
 const density=w/90,reach=.26,span=reach*density,scale=255/(span*span)
 // The footing is opaque. Temporarily store the shortest squared distance
 // in alpha so overlapping timber, pots and signs attenuate only once.
 // Track runs of 32 pixels so neither an extra full image nor an
 // arena-sized walk is needed to resolve the short contact bands.
 const touched=new Uint8Array(Math.ceil(w*h/32))
 function stamp(x:number,z:number,gap:number,radius=0){
  const cx=(x+45)*density-.5,cz=(z+60)*density-.5
  const r=radius*density,bound=r+span
  const first=Math.max(0,Math.ceil(cx-bound)),end=Math.min(w-1,Math.floor(cx+bound))
  const height=gap*gap*density*density
  for(let j=Math.max(0,Math.ceil(cz-bound));j<h&&j<=cz+bound;j++){
   const v=j-cz,r2=v*v+height
   if(r2>=bound*bound)continue
   for(let i=first,k=(j*w+first)*4+3;i<=end;i++,k+=4){
    const u=i-cx,s=u*u+r2
    const d2=((r?Math.max(0,Math.sqrt(s)-r)**2:s)*scale)|0
    if(d2>=data[k])continue
    touched[k>>>7]=1
    data[k]=d2
   }
  }
 }
 scene.traverseVisible(o=>{
  const feet=o instanceof T.Mesh?fenceFeet.get(o.geometry):undefined
  const bed=o instanceof T.Mesh&&o.name==='Flower border'
  const number:T.Vector3|undefined=o.userData.numberFoot
  const pots:T.Vector3[]|undefined=o.parent?.userData.fence?undefined:o.userData.planters
  if(!feet&&!bed&&!number&&!pots)return
  o.updateWorldMatrix(true,false)
  const e=o.matrixWorld.elements
  function point(x:number,z:number,gap=0,radius=0){
   stamp(e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14],gap,radius)
  }
  if(feet)for(let i=0;i<feet.length;i+=3)point(feet[i],feet[i+2],feet[i+1])
  // Free-standing beds and number cases live outside the wing batch.
  // Include the area behind the rims for the low-resolution mip levels.
  if(bed)point(0,0,0,o.scale.x*(o.geometry.userData.timber?.745:1.15))
  if(pots)for(const {x,z} of pots)point(x,z,0,.15)
  if(number)point(number.x,number.z,0,.323)
  if(number)for(const side of [-1,1])for(let i=-9;i<=9;i++){
   point(number.x+side*.323,number.z+i*.03)
   point(number.x+i*.03,number.z+side*.323)
  }
 })
 for(let i=0;i<touched.length;i++)if(touched[i]){
  const end=Math.min(data.length,(i+1)*128)
  for(let k=i*128;k<end;k+=4)if(data[k+3]<255){
   const d=data[k+3]/255,t=1-d
   const light=1-.41*t*t/(1+98*reach*reach*d)
   data[k]*=light;data[k+1]*=light;data[k+2]*=light
   data[k+3]=255
  }
 }
}
