import type {Group,Vector3} from 'three'
import {clip} from './mesh'
import {imprint} from './fence-light'

const width=576,stride=4

// Sample each cell at 4 by 4 points so even the thinnest cables
// and glazing bars survive the filter. Write opaque members last.
// A longer throw or hazy glass calls for a wider penumbra.
export function roofShadow(frame:Group,sun:Vector3,passes=3,fabric?:{mesh:Group,opacity:number},extraRows=0){
 const height=768+extraRows
 const full=width*stride
 const mask=new Uint8Array(full*height*stride)
 if(fabric)imprint(mask,full,sun,fabric.mesh,false,Math.round(fabric.opacity*255))
 imprint(mask,full,sun,frame)
 const a=new Float32Array(width*height),b=new Float32Array(a.length)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  let covered=0
  for(let k=0;k<stride;k++){
   const n=(j*stride+k)*full+i*stride
   for(let m=0;m<stride;m++)covered+=mask[n+m]
  }
  a[j*width+i]=covered/(stride*stride*255)
 }
 for(let pass=0;pass<passes;pass++){
  for(let i=0;i<a.length;i++){
   const x=i%width
   b[i]=(a[i-(x?1:0)]+a[i]+a[i+(x===width-1?0:1)])/3
  }
  for(let i=0;i<a.length;i++){
   a[i]=(b[i<width?i:i-width]+b[i]+b[i+width>=a.length?i:i+width])/3
  }
 }
 return a
}

export function sampleRoof(grid:Float32Array,x:number,z:number){
 const height=grid.length/width
 const u=clip((x+45)*width/90-.5,0,width-1),v=clip((z+60)*width/90-.5,0,height-1)
 const i=Math.min(width-2,Math.floor(u)),j=Math.min(height-2,Math.floor(v))
 const k=j*width+i,s=u-i,t=v-j
 const v0=grid[k]+s*(grid[k+1]-grid[k])
 const v1=grid[k+width]+s*(grid[k+width+1]-grid[k+width])
 return v0+t*(v1-v0)
}
