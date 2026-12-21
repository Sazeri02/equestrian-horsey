import {Data3DTexture,RedFormat,LinearFilter,RepeatWrapping} from 'three'
import {rand} from './mesh'

// The last islands of grey hair follow rounded skin over the quarters,
// the dock and the outside thigh. A wrapping volume means no seams at
// the spine and no stretching near the tail or the edge of a marking.
let volume:Data3DTexture
export function dapples(){
 if(volume)return volume
 const rng=rand(19916),n=96,cells=8,pitch=n/cells
 const data=new Uint8Array(n**3)
 const wrap=(i:number)=>(i+n)%n
 for(let z=0;z<cells;z++)for(let y=0;y<cells;y++)for(let x=0;x<cells;x++){
  const centre=(i:number)=>pitch*(i+.09+.82*rng())
  const u=centre(x),v=centre(y),w=centre(z)
  const size=6.37+4.69*rng(),height=size*(.78+.39*rng()),depth=size*(.76+.4*rng())
  const slope=rng()-.5,tilt=.48*(rng()-.5)
  const light=.51+.49*rng()
  for(let k=Math.ceil(w-depth);k<=w+depth;k++){
   const c=(k-w)/depth
   for(let i=Math.ceil(u-size);i<=u+size;i++){
    const a=(i-u)/size
    const d=1-a*a-c*c
    if(d<=0)continue
    const mid=v+height*(a*slope+c*tilt)
    const delta=Math.sqrt(d)*height
    for(let j=Math.ceil(mid-delta);j<=mid+delta;j++){
     const t=d-((j-mid)/height)**2
     // Overlaps keep the brighter centre and break up the dark rim.
     const pigment=t*(1.52-.52*t)*light
     const index=wrap(i)+n*(wrap(j)+n*wrap(k))
     data[index]=Math.max(data[index],Math.round(255*pigment))
    }
   }
  }
 }
 volume=new Data3DTexture(data,n,n,n)
 volume.name='Silver hair'
 volume.format=RedFormat
 volume.wrapR=volume.wrapS=volume.wrapT=RepeatWrapping
 volume.minFilter=volume.magFilter=LinearFilter
 volume.needsUpdate=true
 return volume
}
